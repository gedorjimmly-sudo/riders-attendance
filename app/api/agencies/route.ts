import { NextResponse } from "next/server";
import { getDb } from "@/lib/prisma";

export async function GET() {
  const db = getDb();
  const agencies = await db.orm.public.Agency
    .where({ active: true })
    .orderBy((agency) => agency.name.asc())
    .all();
  return NextResponse.json(agencies);
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { name } = body;

    if (!name || !name.trim()) {
      return NextResponse.json({ error: "Agency name is required" }, { status: 400 });
    }

    const db = getDb();
    const existing = await db.orm.public.Agency.where({ name }).first();
    if (existing) {
      return NextResponse.json({ error: "Agency name already exists" }, { status: 400 });
    }

    const agency = await db.orm.public.Agency.create({
      name: name.trim(),
    });

    return NextResponse.json(agency, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Failed to create agency" }, { status: 500 });
  }
}