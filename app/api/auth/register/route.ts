import { NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { UserRole, ShopStatus } from "@/types";

const RegisterSchema = z.object({
  name: z.string().min(2, "Magacu waa inuu ka badnaadaa 2 xaraf / Name must be at least 2 characters"),
  email: z.string().email("Fadlan geli email sax ah / Please provide a valid email"),
  phone: z.string().optional(),
  role: z.nativeEnum(UserRole).default(UserRole.Customer),
  // Vendor specific fields
  shopName: z.string().optional(),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const validation = RegisterSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: validation.error.errors[0].message },
        { status: 400 }
      );
    }

    const { name, email, phone, role, shopName } = validation.data;
    const normalizedEmail = email.toLowerCase().trim();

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

    // If registering as a ShopOwner, create both user and initial Shop
    if (role === UserRole.ShopOwner) {
      const shopSlug = (shopName || name)
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "") + "-" + Math.random().toString(36).substring(2, 6);

      const newUser = await prisma.user.create({
        data: {
          name,
          email: normalizedEmail,
          phone: phone || null,
          role: UserRole.ShopOwner,
          isActive: true,
        },
      });

      const shop = await prisma.shop.create({
        data: {
          name: shopName || `${name}'s Shop`,
          slug: shopSlug,
          ownerId: newUser.id,
          phone: phone || "",
          email: normalizedEmail,
          status: ShopStatus.Pending,
        },
      });

      // Link shopId to user
      await prisma.user.update({
        where: { id: newUser.id },
        data: { shopId: shop.id },
      });

      return NextResponse.json({
        success: true,
        message: "Akoonka ganacsadaha waa la abuuray! / Vendor account created successfully!",
        user: { id: newUser.id, email: newUser.email, role: newUser.role, shopId: shop.id },
      });
    }

    // Default Customer creation
    const newUser = await prisma.user.create({
      data: {
        name,
        email: normalizedEmail,
        phone: phone || null,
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
