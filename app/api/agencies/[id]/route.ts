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
    const { name, active } = body;

    if (!name || !name.trim()) {
      return NextResponse.json({ error: "Agency name is required" }, { status: 400 });
    }

    const db = getDb();
    // Check if another agency has the same name
    const existing = await db.orm.public.Agency
      .where((agency) => and(agency.name.eq(name.trim()), agency.id.neq(id)))
      .first();
    if (existing) {
      return NextResponse.json({ error: "Agency name already exists" }, { status: 400 });
    }

    const agency = await db.orm.public.Agency
      .where({ id })
      .updateFirst({ name: name.trim(), active });

    return NextResponse.json(agency);
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Failed to update agency" }, { status: 500 });
  }
}