import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { checkIpRateLimit } from "@/lib/auth-security";
import { recordAuditEvent } from "@/lib/audit-log";

const contactSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters long"),
  email: z.string().trim().email("Please provide a valid email address"),
  phone: z.string().trim().optional(),
  subject: z.string().trim().optional(),
  message: z.string().trim().min(10, "Message must be at least 10 characters long"),
});

export async function POST(req: NextRequest) {
  try {
    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      req.headers.get("x-real-ip") ||
      "127.0.0.1";

    // 1. IP Rate Limiting: max 5 messages per 15 minutes
    const rateCheck = checkIpRateLimit(`contact:${ip}`, 5, 15 * 60 * 1000);
    if (!rateCheck.allowed) {
      return NextResponse.json(
        {
          success: false,
          error: `Too many contact requests from this address. Please try again in ${rateCheck.retryAfterSeconds} seconds.`,
        },
        { status: 429 }
      );
    }

    // 2. Validate input
    const body = await req.json();
    const parsed = contactSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: parsed.error.issues[0]?.message || "Invalid contact form submission",
        },
        { status: 400 }
      );
    }

    const { name, email, phone, subject, message } = parsed.data;

    // 3. Record contact inquiry in audit log if available
    try {
      await recordAuditEvent({
        action: "CONTACT_FORM_SUBMISSION",
        entityType: "ContactInquiry",
        actorRole: "Guest",
        outcome: "SUCCESS",
        metadata: {
          name,
          email,
          phone: phone || null,
          subject: subject || "General Inquiry",
          messageSnippet: message.slice(0, 120),
          ip,
        },
      });
    } catch {
      // Audit log fallback shouldn't break the customer submission
    }

    return NextResponse.json({
      success: true,
      message: "Thank you for reaching out to Anzaloti! Our support team has received your message and will respond shortly.",
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: "An unexpected error occurred while submitting your message. Please try again.",
      },
      { status: 500 }
    );
  }
}

