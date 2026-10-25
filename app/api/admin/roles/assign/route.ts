import { NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { getAuthorizedSession } from "@/lib/api-auth";
import { UserRole } from "@/types";

export const dynamic = "force-dynamic";

const AssignmentSchema = z.object({
  email: z.string().email().transform((email) => email.toLowerCase().trim()),
  roleId: z.string().regex(/^[a-f\d]{24}$/i).nullable(),
}).strict();

export async function PATCH(request: Request) {
  try {
    const auth = await getAuthorizedSession(UserRole.SystemAdmin);
    if ("response" in auth) return auth.response;
    const parsed = AssignmentSchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json({ success: false, error: parsed.error.issues[0].message }, { status: 400 });
    }
    const user = await prisma.user.findUnique({ where: { email: parsed.data.email } });
    if (!user) return NextResponse.json({ success: false, error: "User account not found." }, { status: 404 });
    if (![UserRole.Customer, UserRole.SystemStaff].includes(user.role as UserRole) || !user.isActive) {
      return NextResponse.json({ success: false, error: "An active non-admin account is required for System Staff." }, { status: 409 });
    }
    if (parsed.data.roleId) {
      const role = await prisma.platformStaffRole.findUnique({ where: { id: parsed.data.roleId }, select: { id: true } });
      if (!role) return NextResponse.json({ success: false, error: "Platform staff role not found." }, { status: 404 });
    }
    const updated = await prisma.user.update({
      where: { id: user.id },
      data: {
        role: parsed.data.roleId ? UserRole.SystemStaff : UserRole.Customer,
        platformStaffRoleId: parsed.data.roleId,
        shopId: parsed.data.roleId ? null : user.shopId,
      },
      select: { id: true, email: true, name: true, role: true, platformStaffRoleId: true },
    });
    return NextResponse.json({ success: true, user: updated });
  } catch (error: unknown) {
    console.error("[Platform Staff Assignment Error]:", error);
    return NextResponse.json({ success: false, error: "Failed to update staff assignment." }, { status: 500 });
  }
}
