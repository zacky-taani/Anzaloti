import nodemailer from "nodemailer";
import prisma from "./prisma";

// Gmail SMTP configuration per tech-stack.md §3.1 & plan.md §1.4
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: { user: process.env.GMAIL_USER || "", pass: process.env.GMAIL_APP_PASSWORD || "" },
  connectionTimeout: 10_000,
  greetingTimeout: 10_000,
  socketTimeout: 15_000,
});

export async function sendLoginLockAlert(to: string) {
  if (!process.env.GMAIL_USER || !process.env.GMAIL_APP_PASSWORD) return;
  try {
    await transporter.sendMail({
      from: `"Anzaloti" <${process.env.GMAIL_USER}>`,
      to,
      subject: "Anzaloti — Security alert / Digniin amni",
      text: "Anzaloti temporarily locked your account for 30 minutes after repeated sign-in failures. If this was not you, review your account security and reset your password. Never share a verification code.\n\nAnzaloti waxay koontadaada xirtay 30 daqiiqo kadib isku dayo gelitaan oo fashilmay. Haddii aadan adigu ahayn, hubi ammaanka koontadaada oo dib u deji furahaaga sirta ah.",
    });
  } catch {
    console.warn("[auth] Gmail SMTP did not accept the security alert.");
  }
}

/**
 * Send 6-digit OTP verification email (Bilingual: Somali + English)
 */
export async function sendOtpEmail(toEmail: string, otpCode: string, purpose: "login" | "registration" | "password-reset" = "login"): Promise<boolean> {
  const subject = purpose === "registration"
    ? "Anzaloti — Xaqiiji akoonkaaga / Verify your account"
    : purpose === "password-reset"
      ? "Anzaloti — Dib u deji furahaaga / Reset your password"
      : "Anzaloti — Koodhkaaga Gelitaanka / Sign-in code";

  const html = `
    <!DOCTYPE html>
    <html lang="so">
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>Anzaloti OTP</title>
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #F4F5F7; margin: 0; padding: 24px; }
          .container { max-width: 540px; margin: 0 auto; background: #ffffff; border-radius: 14px; border: 1px solid #CCCBD0; overflow: hidden; }
          .header { background: #03045E; padding: 28px; text-align: center; }
          .logo { font-size: 26px; font-weight: 800; color: #ffffff; letter-spacing: -0.5px; }
          .tagline { color: rgba(255, 255, 255, 0.85); font-size: 13px; margin-top: 4px; }
          .body { padding: 32px 28px; text-align: center; }
          .title { font-size: 20px; font-weight: 700; color: #171717; margin-bottom: 12px; }
          .desc { font-size: 14px; line-height: 1.6; color: #6B7280; margin-bottom: 24px; }
          .code-box { background: #EFF4FF; border: 2px dashed #03045E; border-radius: 12px; padding: 18px 24px; display: inline-block; margin-bottom: 24px; }
          .code { font-family: 'Courier New', Courier, monospace; font-size: 34px; font-weight: 800; color: #03045E; letter-spacing: 6px; }
          .warning { font-size: 12px; color: #FF4747; background: rgba(255, 71, 71, 0.08); padding: 10px 16px; border-radius: 8px; margin-top: 20px; }
          .footer { background: #F4F5F7; padding: 16px; text-align: center; font-size: 12px; color: #6B7280; border-top: 1px solid #CCCBD0; }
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
              Fadlan isticmaal koodhkan 6-god ah ee Anzaloti.<br />
              <em>${purpose === "registration" ? "Use this 6-digit code to verify your Anzaloti account." : purpose === "password-reset" ? "Use this 6-digit code to reset your Anzaloti password." : "Use this 6-digit code to sign in to Anzaloti."}</em>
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
    if (!process.env.GMAIL_USER || !process.env.GMAIL_APP_PASSWORD) {
      throw new Error("GMAIL_USER and GMAIL_APP_PASSWORD must be configured to send OTP email.");
    }

    const info = await transporter.sendMail({
      from: `"Anzaloti" <${process.env.GMAIL_USER}>`,
      to: toEmail,
      subject,
      html,
    });

    return info.accepted.length > 0;
  } catch {
    console.error("[auth] Gmail SMTP did not accept the verification message.");
    return false;
  }
}

export async function sendManualPaymentStatusEmail(
  toEmail: string,
  orderNumber: string,
  status: "Confirmed" | "Rejected",
  reason?: string,
): Promise<boolean> {
  const escapeHtml = (value: string) =>
    value.replace(/[&<>"']/g, (character) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    })[character] || character);
  const confirmed = status === "Confirmed";
  const subject = `Anzaloti — Payment ${confirmed ? "confirmed" : "not verified"} for ${orderNumber}`;
  const statusMessage = confirmed
    ? "Your mobile-money payment has been verified. Your order is now being processed."
    : `Your payment could not be verified. ${reason ? `Reason: ${reason}` : "Please contact support if you believe this is an error."}`;
  const html = `
    <div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;padding:24px;color:#171717">
      <h1 style="color:#03045E">Anzaloti</h1>
      <h2>Payment ${confirmed ? "confirmed" : "not verified"}</h2>
      <p>Order: <strong>${escapeHtml(orderNumber)}</strong></p>
      <p>${escapeHtml(statusMessage)}</p>
    </div>`;

  let messageId: string;
  try {
    if (!process.env.GMAIL_USER || !process.env.GMAIL_APP_PASSWORD) {
      throw new Error("GMAIL_USER and GMAIL_APP_PASSWORD must be configured to send payment status email.");
    }
    const info = await transporter.sendMail({
      from: `"Anzaloti" <${process.env.GMAIL_USER}>`,
      to: toEmail,
      subject,
      html,
    });
    messageId = info.messageId;
    if (!messageId) {
      throw new Error("Mail provider did not return a message ID.");
    }
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error("[Email Error] Failed to send payment status email:", errorMessage);
    try {
      await prisma.emailLog.create({
        data: { to: toEmail, subject, template: "manual_payment_status", status: "Failed", error: errorMessage },
      });
    } catch (logError) {
      console.error("[EmailLog DB Failure]:", logError);
    }
    return false;
  }

  try {
    await prisma.emailLog.create({
      data: { to: toEmail, subject, template: "manual_payment_status", status: "Sent" },
    });
  } catch (error) {
    console.error(`[EmailLog DB Failure] Email ${messageId} was sent but its delivery log could not be stored:`, error);
  }
  return true;
}

/**
 * Send request for extra KYC documents email (Bilingual: Somali + English)
 * Matches Phase 2 requirement per tech-stack.md §3.1 & plan.md §2
 */
export async function sendExtraDocumentRequestEmail(
  toEmail: string,
  reason: string,
  deadline: Date
): Promise<boolean> {
  const formattedDate = deadline.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  const subject = `Anzaloti — Dukumentiyo Dheeraad ah ayaa Lagaa Codsaday / Action Required: Additional Documents Requested`;

  const html = `
    <!DOCTYPE html>
    <html lang="so">
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>Anzaloti KYC Document Request</title>
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #F4F5F7; margin: 0; padding: 24px; }
          .container { max-width: 540px; margin: 0 auto; background: #ffffff; border-radius: 14px; border: 1px solid #CCCBD0; overflow: hidden; }
          .header { background: #03045E; padding: 28px; text-align: center; }
          .logo { font-size: 26px; font-weight: 800; color: #ffffff; letter-spacing: -0.5px; }
          .tagline { color: rgba(255, 255, 255, 0.85); font-size: 13px; margin-top: 4px; }
          .body { padding: 32px 28px; text-align: left; }
          .title { font-size: 20px; font-weight: 700; color: #171717; margin-bottom: 12px; }
          .desc { font-size: 14px; line-height: 1.6; color: #6B7280; margin-bottom: 20px; }
          .info-card { background: #EFF4FF; border-left: 4px solid #03045E; border-radius: 8px; padding: 16px 20px; margin-bottom: 24px; }
          .info-label { font-size: 12px; font-weight: 700; color: #03045E; text-transform: uppercase; margin-bottom: 4px; }
          .info-val { font-size: 14px; color: #171717; font-weight: 600; line-height: 1.5; }
          .deadline-box { background: rgba(254, 151, 74, 0.12); border: 1px solid #FE974A; border-radius: 8px; padding: 12px 18px; margin-bottom: 24px; font-size: 13px; color: #171717; }
          .btn-container { text-align: center; margin: 28px 0; }
          .btn { background-color: #03045E; color: #ffffff; text-decoration: none; padding: 12px 28px; border-radius: 10px; font-weight: 700; font-size: 14px; display: inline-block; }
          .footer { background: #F4F5F7; padding: 16px; text-align: center; font-size: 12px; color: #6B7280; border-top: 1px solid #CCCBD0; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <div class="logo">Anzaloti</div>
            <div class="tagline">Dunida oo dhan, gacantaada ku jirta.</div>
          </div>
          <div class="body">
            <h2 class="title">Dukumentiyo Dheeraad ah ayaa Lagaaga Baahan Yahay</h2>
            <p class="desc">
              Kooxda Anzaloti ee Hubinta Dukumentiyada (Trust & Safety) waxay dib u eegis ku sameeyeen codsiga dukaankaaga. Si aan u dhameystirno furitaanka dukaankaaga, fadlan soo gudbi xogta hoos ku xusan.<br /><br />
              <em>Our Trust & Safety team has reviewed your shop registration. To proceed with your verification, please provide the requested information below.</em>
            </p>
            <div class="info-card">
              <div class="info-label">Sababta / Reason for Request:</div>
              <div class="info-val">${reason}</div>
            </div>
            <div class="deadline-box">
              <strong>📅 Waqtiga Ugu Dambeeya / Deadline:</strong> ${formattedDate}
            </div>
            <div class="btn-container">
              <a href="${process.env.NEXTAUTH_URL || "https://anzaloti.com"}/vendor/documents" class="btn">Soo Gudbi Dukumentiyada / Upload Documents</a>
            </div>
            <p class="desc" style="font-size: 12px; margin-top: 24px;">
              Haddii aad qabto wax su'aalo ah, fadlan la xiriir kooxda taageerada ee Anzaloti.<br />
              <em>If you have any questions, please reach out to Anzaloti merchant support.</em>
            </p>
          </div>
          <div class="footer">
            &copy; ${new Date().getFullYear()} Anzaloti Marketplace. Dhammaan xuquuqaha way dhowran yihiin.
          </div>
        </div>
      </body>
    </html>
  `;

  try {
    if (!process.env.GMAIL_APP_PASSWORD || process.env.GMAIL_APP_PASSWORD === "local_dev_password") {
      console.log(`\n========================================`);
      console.log(`[DEV EXTRA DOCS EMAIL TO: ${toEmail}]`);
      console.log(`REASON: ${reason}`);
      console.log(`DEADLINE: ${deadline.toISOString()}`);
      console.log(`========================================\n`);

      await prisma.emailLog.create({
        data: {
          to: toEmail,
          subject,
          template: "extra_docs_request_dev",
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
        template: "extra_docs_request",
        status: info.messageId ? "Sent" : "Failed",
      },
    });

    return true;
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error("[Email Error] Failed to send extra docs email:", errorMessage);

    await prisma.emailLog.create({
      data: {
        to: toEmail,
        subject,
        template: "extra_docs_request",
        status: "Failed",
        error: errorMessage,
      },
    });

    return false;
  }
}

/**
 * Send Order Placed / Confirmation Email (Bilingual)
 */
export async function sendOrderConfirmationEmail(
  toEmail: string,
  orderNumber: string,
  total: number,
  customerName: string
): Promise<boolean> {
  const subject = `Anzaloti — Dalabkaaga #${orderNumber} Waa La Helay / Order Received`;

  const html = `
    <div style="font-family: sans-serif; max-width: 560px; margin: 0 auto; background: #fff; padding: 24px; border: 1px solid #CCCBD0; border-radius: 12px;">
      <h2 style="color: #03045E; margin-top: 0;">Anzaloti Marketplace</h2>
      <h3 style="color: #171717;">Dalabkaaga #${orderNumber} Waa La Diwaangeliyay / Order Confirmed</h3>
      <p style="color: #6B7280; font-size: 14px;">
        Gacaliye/Gacaliso <strong>${customerName}</strong>, dalabkaaga oo dhan <strong>$${total.toFixed(2)}</strong> si guul leh ayaa loo abuuray.
        Fadlan ku dhammaystir lacag-bixinta taleefankaaga gacanta si alaabtaada loogu soo dhiibo gaadhiga.
      </p>
      <div style="background: #EFF4FF; padding: 16px; border-radius: 8px; margin: 20px 0;">
        <span style="font-size: 12px; color: #03045E; font-weight: bold; display: block;">ORDER NUMBER</span>
        <span style="font-size: 20px; font-weight: 800; font-family: monospace; color: #171717;">${orderNumber}</span>
      </div>
      <p style="font-size: 12px; color: #6B7280;">Mahadsanid inaad dooratay suuqa Anzaloti.</p>
    </div>
  `;

  try {
    if (!process.env.GMAIL_APP_PASSWORD || process.env.GMAIL_APP_PASSWORD === "local_dev_password") {
      console.log(`[DEV ORDER CONFIRMATION EMAIL TO: ${toEmail}] Order: ${orderNumber}, Total: $${total}`);
      return true;
    }
    await transporter.sendMail({
      from: `"Anzaloti" <${process.env.GMAIL_USER}>`,
      to: toEmail,
      subject,
      html,
    });
    return true;
  } catch (err) {
    console.warn("[Email Send Warning]:", err);
    return false;
  }
}

/**
 * Send Doorstep OTP Delivery Email (Bilingual)
 */
export async function sendDispatchHandoverOtpEmail(
  toEmail: string,
  orderNumber: string,
  deliveryOtp: string
): Promise<boolean> {
  const subject = `Anzaloti — Dalabkaaga Wadada Buu Ku Jiraa! Koodhkaaga: ${deliveryOtp} / Out for Delivery`;

  const html = `
    <div style="font-family: sans-serif; max-width: 560px; margin: 0 auto; background: #fff; padding: 24px; border: 1px solid #CCCBD0; border-radius: 12px;">
      <h2 style="color: #03045E; margin-top: 0;">Anzaloti-Delivery</h2>
      <h3 style="color: #171717;">Dalabkaaga #${orderNumber} Wadada Buu Ku Jiraa / Out for Delivery</h3>
      <p style="color: #6B7280; font-size: 14px;">
        Dirawalka gaadiidka Anzaloti ayaa kuugu soo wada xirmadaada. Marka uu gurigaaga yimaado, fadlan u sheeg koodhkan 4-ta god ah:
      </p>
      <div style="background: #FFF8EB; border: 2px dashed #FE974A; padding: 18px; text-align: center; border-radius: 8px; margin: 20px 0;">
        <span style="font-size: 12px; color: #FE974A; font-weight: bold; display: block;">DOORSTEP HANDOVER OTP</span>
        <span style="font-size: 32px; font-weight: 800; font-family: monospace; letter-spacing: 6px; color: #171717;">${deliveryOtp}</span>
      </div>
      <p style="font-size: 12px; color: #FF4747; font-weight: bold;">
        DIGNIIN: Ha siinin koodhkan qofna ka hor inta aadan gacanta ku dhigin baakadaada.
      </p>
    </div>
  `;

  try {
    if (!process.env.GMAIL_APP_PASSWORD || process.env.GMAIL_APP_PASSWORD === "local_dev_password") {
      console.log(`[DEV HANDOVER OTP EMAIL TO: ${toEmail}] Order: ${orderNumber}, OTP: ${deliveryOtp}`);
      return true;
    }
    await transporter.sendMail({
      from: `"Anzaloti" <${process.env.GMAIL_USER}>`,
      to: toEmail,
      subject,
      html,
    });
    return true;
  } catch (err) {
    console.warn("[Email Send Warning]:", err);
    return false;
  }
}

/**
 * Send Vendor Payout Settlement Notification Email
 */
export async function sendVendorPayoutNotificationEmail(
  toEmail: string,
  shopName: string,
  netAmount: number,
  batchNumber: string
): Promise<boolean> {
  const subject = `Anzaloti Finance — Lacag-Bixintaada ($${netAmount.toFixed(2)}) Waa La Fuliyay / Payout Settled`;

  const html = `
    <div style="font-family: sans-serif; max-width: 560px; margin: 0 auto; background: #fff; padding: 24px; border: 1px solid #CCCBD0; border-radius: 12px;">
      <h2 style="color: #03045E; margin-top: 0;">Anzaloti Finance</h2>
      <h3 style="color: #171717;">Lacag-Bixinta Dukaanka ${shopName} Waa La Diray / Payout Completed</h3>
      <p style="color: #6B7280; font-size: 14px;">
        Waxaa si guul leh lagugu soo shubay lacagtaada dhan <strong>$${netAmount.toFixed(2)}</strong> (Xirmo: ${batchNumber}).
      </p>
      <div style="background: #ECFFEC; border: 1px solid #34BF87; padding: 16px; border-radius: 8px; margin: 20px 0;">
        <span style="font-size: 12px; color: #34BF87; font-weight: bold; display: block;">AMOUNT SETTLED</span>
        <span style="font-size: 26px; font-weight: 800; color: #171717;">$${netAmount.toFixed(2)}</span>
      </div>
    </div>
  `;

  try {
    if (!process.env.GMAIL_APP_PASSWORD || process.env.GMAIL_APP_PASSWORD === "local_dev_password") {
      console.log(`[DEV PAYOUT EMAIL TO: ${toEmail}] Shop: ${shopName}, Net: $${netAmount}`);
      return true;
    }
    await transporter.sendMail({
      from: `"Anzaloti" <${process.env.GMAIL_USER}>`,
      to: toEmail,
      subject,
      html,
    });
    return true;
  } catch (err) {
    console.warn("[Email Send Warning]:", err);
    return false;
  }
}

/**
 * Send Low Stock Alert Email to Shop Owner & Branch Manager (Analysis.md §7.2 Decision #5)
 */
export async function sendLowStockAlertEmail(
  toEmail: string,
  shopName: string,
  branchName: string,
  items: Array<{ sku: string; productName: string; quantity: number; threshold: number }>
): Promise<boolean> {
  const subject = `Digniin Kaydka Yar / Low Stock Alert — ${shopName} (${branchName})`;

  const itemsHtml = items
    .map(
      (item) => `
      <tr style="border-bottom: 1px solid #CCCBD0;">
        <td style="padding: 10px; font-size: 13px; font-weight: bold; color: #171717;">${item.productName}</td>
        <td style="padding: 10px; font-size: 12px; font-family: monospace; color: #6B7280;">${item.sku}</td>
        <td style="padding: 10px; font-size: 13px; font-weight: bold; color: #FF4747; text-align: center;">${item.quantity}</td>
        <td style="padding: 10px; font-size: 13px; color: #6B7280; text-align: center;">${item.threshold}</td>
      </tr>
    `
    )
    .join("");

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 580px; margin: 0 auto; background: #ffffff; padding: 24px; border: 1px solid #CCCBD0; border-radius: 12px;">
      <div style="background: #03045E; padding: 18px; border-radius: 8px; text-align: center; margin-bottom: 20px;">
        <h2 style="color: #ffffff; margin: 0; font-size: 22px;">Anzaloti Inventory</h2>
      </div>
      <h3 style="color: #171717; margin-top: 0;">Digniin: Alaabooyin Kaydkoodu Hooseeyo / Low Stock Alert</h3>
      <p style="color: #6B7280; font-size: 14px; line-height: 1.5;">
        Dukaanka <strong>${shopName}</strong>, Laanta <strong>${branchName}</strong>, alaabooyinka soo socda ayaa gaadhay ama ka hooseeya xadka kaydka yar (low-stock threshold). Fadlan dib u soo buuxi (Restock).
      </p>
      <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
        <thead>
          <tr style="background: #F4F5F7; text-align: left;">
            <th style="padding: 10px; font-size: 12px; color: #171717;">Alaabta / Product</th>
            <th style="padding: 10px; font-size: 12px; color: #171717;">SKU</th>
            <th style="padding: 10px; font-size: 12px; color: #171717; text-align: center;">Hadda / Qty</th>
            <th style="padding: 10px; font-size: 12px; color: #171717; text-align: center;">Xadka / Min</th>
          </tr>
        </thead>
        <tbody>
          ${itemsHtml}
        </tbody>
      </table>
      <div style="background: #FFF8EB; border: 1px solid #FE974A; padding: 12px; border-radius: 8px; font-size: 12px; color: #171717;">
        Fadlan gal Vendor Hub si aad u diiwaangeliso alaab cusub (Restock) ama uga wareejiso laan kale.
      </div>
    </div>
  `;

  try {
    if (!process.env.GMAIL_APP_PASSWORD || process.env.GMAIL_APP_PASSWORD === "local_dev_password") {
      console.log(`[DEV LOW STOCK EMAIL TO: ${toEmail}] Shop: ${shopName}, Branch: ${branchName}, Items: ${items.length}`);
      await prisma.emailLog.create({
        data: {
          to: toEmail,
          subject,
          template: "low_stock_alert_dev",
          status: "Sent",
        },
      });
      return true;
    }

    await transporter.sendMail({
      from: `"Anzaloti Inventory" <${process.env.GMAIL_USER}>`,
      to: toEmail,
      subject,
      html,
    });

    await prisma.emailLog.create({
      data: {
        to: toEmail,
        subject,
        template: "low_stock_alert",
        status: "Sent",
      },
    });

    return true;
  } catch (err) {
    console.warn("[Low Stock Email Send Warning]:", err);
    return false;
  }
}
