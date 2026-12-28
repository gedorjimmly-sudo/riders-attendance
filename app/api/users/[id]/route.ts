import { NextResponse } from "next/server";
import { getDb } from "@/lib/prisma";
import bcrypt from "bcryptjs";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();
    const { name, role, agencyId, active, newPassword } = body;

    if (!name || !role) {
      return NextResponse.json({ error: "Name and role are required" }, { status: 400 });
    }

    const updateData: any = {
      name,
      role,
      agencyId: role === "AC" ? agencyId : null,
      active,
    };

    if (newPassword && newPassword.trim()) {
      updateData.passwordHash = await bcrypt.hash(newPassword, 10);
    }

    const db = getDb();
    const user = await db.orm.public.User
      .where({ id })
      .updateFirst(updateData);

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 500 });
    }

    return NextResponse.json({ id: user.id, email: user.email, name: user.name });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Failed to update user" }, { status: 500 });
  }
}