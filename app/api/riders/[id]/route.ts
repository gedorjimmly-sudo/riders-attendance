import { NextResponse } from "next/server";
import { getDb } from "@/lib/prisma";
import { and } from "@prisma/orm-postgres/orm-client";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();
    const { riderCode, name, contact, type, agencyId, active } = body;

    if (!riderCode || !name || !contact || !type || !agencyId) {
      return NextResponse.json({ error: "All fields are required" }, { status: 400 });
    }

    const db = getDb();
    // Check if another rider has the same riderCode
    const existing = await db.orm.public.Rider
      .where((rider) => and(rider.riderCode.eq(riderCode), rider.id.neq(id)))
      .first();
    if (existing) {
      return NextResponse.json({ error: "Rider Code already exists" }, { status: 400 });
    }

    const rider = await db.orm.public.Rider
      .where({ id })
      .updateFirst({ riderCode, name, contact, type, agencyId, active });

    return NextResponse.json(rider);
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Failed to update rider" }, { status: 500 });
  }
}