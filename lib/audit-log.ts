import { Prisma, PrismaClient } from "@prisma/client";

export type AuditEventInput = {
  actorId?: string | null;
  actorRole?: string | null;
  action: string;
  entityType: string;
  entityId?: string | null;
  outcome?: string;
  metadata?: Prisma.InputJsonValue;
};

type AuditEventStore = {
  auditEvent: {
    create(args: { data: AuditEventInput }): Promise<unknown>;
  };
};

export class AuditLogError extends Error {
  constructor(message: string, readonly cause?: unknown) {
    super(message);
    this.name = "AuditLogError";
  }
}

let auditClient: PrismaClient | undefined;

function getAuditEventStore(): AuditEventStore {
  const url = process.env.AUDIT_MONGODB_URI;
  if (!url) {
    throw new AuditLogError("AUDIT_MONGODB_URI must be configured for append-only audit logging.");
  }

  if (!auditClient) {
    auditClient = new PrismaClient({ datasources: { db: { url } } });
  }
  const client = auditClient;
  return {
    auditEvent: {
      create: ({ data }) => client.auditEvent.create({ data }),
    },
  };
}

export async function recordAuditEvent(
  event: AuditEventInput,
  store?: AuditEventStore
): Promise<void> {
  try {
    const eventStore = store ?? getAuditEventStore();
    await eventStore.auditEvent.create({
      data: {
        ...event,
        outcome: event.outcome ?? "success",
      },
    });
  } catch (error) {
    if (error instanceof AuditLogError) throw error;
    throw new AuditLogError("Failed to persist the audit event.", error);
  }
}
