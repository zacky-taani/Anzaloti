import { NextResponse } from "next/server";
import { z } from "zod";
import bcrypt from "bcryptjs";
import prisma from "@/lib/prisma";
import { UserRole } from "@/types";

const RegisterSchema = z.object({
  name: z.string().min(2, "Magacu waa inuu ka badnaadaa 2 xaraf / Name must be at least 2 characters"),
  email: z.string().email("Fadlan geli email sax ah / Please provide a valid email"),
  password: z.string().min(4, "Password-ku waa inuu ka badnaadaa 4 xaraf / Password must be at least 4 characters").optional(),
  phone: z.string().trim().optional(),
  role: z.nativeEnum(UserRole).default(UserRole.Customer),
  shopName: z.string().trim().optional(),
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

    const { name, email, password, phone, role, shopName } = validation.data;
    const normalizedEmail = email.toLowerCase().trim();
    const normalizedPhone = phone ? phone.trim() : undefined;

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

    // Hash password if provided
    let passwordHash: string | undefined = undefined;
    if (password && password.trim().length > 0) {
      passwordHash = await bcrypt.hash(password.trim(), 10);
    }

    // Create user in MongoDB
    const newUser = await prisma.user.create({
      data: {
        name,
        email: normalizedEmail,
        passwordHash,
        ...(normalizedPhone ? { phone: normalizedPhone } : {}),
        role,
        isActive: true,
      },
    });

    // If Vendor/Shop, create corresponding Shop record in MongoDB
    let createdShop = null;
    if (role === UserRole.ShopOwner && shopName && shopName.trim().length > 0) {
      const slugBase = shopName
        .toLowerCase()
        .replace(/[^a-z0-9]/g, "-")
        .replace(/-+/g, "-")
        .replace(/^-|-$/g, "") || "shop";
      const slug = `${slugBase}-${Date.now().toString().slice(-4)}`;

      createdShop = await prisma.shop.create({
        data: {
          name: shopName.trim(),
          slug,
          ownerId: newUser.id,
          phone: normalizedPhone || "N/A",
          email: normalizedEmail,
          status: "Pending",
          plan: "Starter",
        },
      });

      // Update user with shopId
      await prisma.user.update({
        where: { id: newUser.id },
        data: { shopId: createdShop.id },
      });
    }

    return NextResponse.json({
      success: true,
      message: "Akoonkaaga si guul leh ayaa loo kaydiyay! / Account created and saved successfully in database!",
      user: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
        shopId: createdShop?.id || newUser.shopId,
      },
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Internal server error";
    console.error("[Register Error]:", error);
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
