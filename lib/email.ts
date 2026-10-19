import nodemailer from "nodemailer";
import prisma from "./prisma";

// Gmail SMTP configuration per tech-stack.md §3.1 & plan.md §1.4
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.GMAIL_USER || "noreply.anzaloti@gmail.com",
    pass: process.env.GMAIL_APP_PASSWORD || "",
  },
});

/**
 * Send 6-digit OTP verification email (Bilingual: Somali + English)
 */
export async function sendOtpEmail(toEmail: string, otpCode: string): Promise<boolean> {
  const subject = `Anzaloti — Koodhkaaga Xaqiijinta / Your Verification Code: ${otpCode}`;

  const html = `
    <!DOCTYPE html>
    <html lang="so">
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>Anzaloti OTP</title>
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #F4F5F7; margin: 0; padding: 24px; }
          .container { max-width: 540px; margin: 0 auto; background: #ffffff; border-radius: 14px; border: 1px solid #E6E8EC; overflow: hidden; }
          .header { background: #3B59E4; padding: 28px; text-align: center; }
          .logo { font-size: 26px; font-weight: 800; color: #ffffff; letter-spacing: -0.5px; }
          .tagline { color: rgba(255, 255, 255, 0.85); font-size: 13px; margin-top: 4px; }
          .body { padding: 32px 28px; text-align: center; }
          .title { font-size: 20px; font-weight: 700; color: #02061D; margin-bottom: 12px; }
          .desc { font-size: 14px; line-height: 1.6; color: #6F767E; margin-bottom: 24px; }
          .code-box { background: #F4F5F7; border: 2px dashed #3B59E4; border-radius: 12px; padding: 18px 24px; display: inline-block; margin-bottom: 24px; }
          .code { font-family: 'Courier New', Courier, monospace; font-size: 34px; font-weight: 800; color: #3B59E4; letter-spacing: 6px; }
          .warning { font-size: 12px; color: #FF4747; background: rgba(255, 71, 71, 0.08); padding: 10px 16px; border-radius: 8px; margin-top: 20px; }
          .footer { background: #F4F5F7; padding: 16px; text-align: center; font-size: 12px; color: #6F767E; border-top: 1px solid #E6E8EC; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <div class="logo">Anzaloti</div>
            <div class="tagline">Dunida oo dhan, gacantaada ku jirta.</div>
          </div>
          <div class="body">
            <h2 class="title">Koodhkaaga Gelitaanka / Your Access Code</h2>
            <p class="desc">
              Fadlan isticmaal koodhkan 6-god ah si aad u dhamaystirto gelitaankaaga platform-ka Anzaloti.<br />
              <em>Please use this 6-digit verification code to complete your login to Anzaloti.</em>
            </p>
            <div class="code-box">
              <span class="code">${otpCode}</span>
            </div>
            <p class="desc" style="font-size: 13px; margin-bottom: 0;">
              Koodhkani wuxuu dhacayaa <strong>10 daqiiqo</strong> gudahood.<br />
              <em>This code will expire in <strong>10 minutes</strong>.</em>
            </p>
            <div class="warning">
              Waligaa ha la wadaagin koodhkan qof kale, xataa shaqaalaha Anzaloti.<br />
              <em>Never share this code with anyone, including Anzaloti staff.</em>
            </div>
          </div>
          <div class="footer">
            &copy; ${new Date().getFullYear()} Anzaloti Marketplace. Dhammaan xuquuqaha way dhowran yihiin.
          </div>
        </div>
      </body>
    </html>
  `;

  try {
    // If running in development without valid Gmail App Password, log to console
    if (!process.env.GMAIL_APP_PASSWORD || process.env.GMAIL_APP_PASSWORD === "local_dev_password") {
      console.log(`\n========================================`);
      console.log(`[DEV OTP EMAIL TO: ${toEmail}]`);
      console.log(`CODE: ${otpCode}`);
      console.log(`========================================\n`);

      await prisma.emailLog.create({
        data: {
          to: toEmail,
          subject,
          template: "otp_verification_dev",
          status: "Sent",
        },
      });

      return true;
    }

    const info = await transporter.sendMail({
      from: `"Anzaloti" <${process.env.GMAIL_USER}>`,
      to: toEmail,
      subject,
      html,
    });

    await prisma.emailLog.create({
      data: {
        to: toEmail,
        subject,
        template: "otp_verification",
        status: info.messageId ? "Sent" : "Failed",
      },
    });

    return true;
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error("[Email Error] Failed to send OTP email:", errorMessage);

    await prisma.emailLog.create({
      data: {
        to: toEmail,
        subject,
        template: "otp_verification",
        status: "Failed",
        error: errorMessage,
      },
    });

    return false;
  }
}
