import prisma from "./prisma";

export interface QueuedEmailJob {
  to: string;
  subject: string;
  template: string;
  sendFn: () => Promise<boolean>;
  retries?: number;
}

/**
 * Async Email Queue Worker (Phase 11.2)
 * Dispatches emails asynchronously without blocking request handlers.
 * Retries failed sends up to 3 times with exponential backoff.
 * Logs all attempts and final statuses to Prisma EmailLog.
 */
class EmailQueueManager {
  private queue: QueuedEmailJob[] = [];
  private processing = false;

  public enqueue(job: QueuedEmailJob): void {
    this.queue.push({ ...job, retries: job.retries ?? 0 });
    // Process asynchronously without waiting
    setImmediate(() => {
      this.processQueue();
    });
  }

  private async processQueue(): Promise<void> {
    if (this.processing || this.queue.length === 0) return;
    this.processing = true;

    while (this.queue.length > 0) {
      const job = this.queue.shift();
      if (!job) break;

      try {
        const success = await job.sendFn();
        if (!success) {
          await this.handleFailure(job, new Error("sendFn returned false"));
        }
      } catch (err: unknown) {
        await this.handleFailure(job, err);
      }
    }

    this.processing = false;
  }

  private async handleFailure(job: QueuedEmailJob, err: unknown): Promise<void> {
    const errorMsg = err instanceof Error ? err.message : "Unknown send error";
    const currentRetries = job.retries || 0;

    if (currentRetries < 3) {
      // Exponential backoff delay (1s, 2s, 4s)
      const delayMs = Math.pow(2, currentRetries) * 1000;
      setTimeout(() => {
        this.enqueue({
          ...job,
          retries: currentRetries + 1,
        });
      }, delayMs);
    } else {
      console.error(`[EmailQueue Final Failure] Failed to send email to ${job.to} after 3 retries:`, errorMsg);
      try {
        await prisma.emailLog.create({
          data: {
            to: job.to,
            subject: job.subject,
            template: job.template,
            status: "Failed",
            error: `Exceeded 3 retries: ${errorMsg}`,
          },
        });
      } catch (dbErr) {
        console.warn("[EmailLog DB Failure]:", dbErr);
      }
    }
  }
}

export const emailQueue = new EmailQueueManager();
