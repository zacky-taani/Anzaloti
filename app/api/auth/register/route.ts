import { NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { UserRole } from "@/types";

const RegisterSchema = z.object({
  name: z.string().min(2, "Magacu waa inuu ka badnaadaa 2 xaraf / Name must be at least 2 characters"),
  email: z.string().email("Fadlan geli email sax ah / Please provide a valid email"),
  phone: z.string().trim().optional(),
  role: z.literal(UserRole.Customer).default(UserRole.Customer),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const validation = RegisterSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: validation.error.issues[0].message },
        { status: 400 }
      );
    }

    const { name, email, phone } = validation.data;
    const normalizedEmail = email.toLowerCase().trim();
    const normalizedPhone = phone || undefined;

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (existingUser) {
      return NextResponse.json(
        {
          success: false,
          error: "Email-kan akoon kale ayaa leh. Fadlan gal / An account with this email already exists. Please log in.",
        },
        { status: 409 }
      );
    }

    const newUser = await prisma.user.create({
      data: {
        name,
        email: normalizedEmail,
        ...(normalizedPhone ? { phone: normalizedPhone } : {}),
        role: UserRole.Customer,
        isActive: true,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Akoonkaaga waa la abuuray! / Customer account created successfully!",
      user: { id: newUser.id, email: newUser.email, role: newUser.role },
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Internal server error";
    console.error("[Register Error]:", error);
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
