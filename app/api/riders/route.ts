import { NextResponse } from "next/server";
import { getDb } from "@/lib/prisma";

export async function GET() {
  const db = getDb();
  const riders = await db.orm.public.Rider
    .include("agency")
    .orderBy((r) => r.riderCode.asc())
    .all();
  return NextResponse.json(riders);
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { riderCode, name, contact, type, agencyId } = body;

    if (!riderCode || !name || !contact || !type || !agencyId) {
      return NextResponse.json({ error: "All fields are required" }, { status: 400 });
    }

    const db = getDb();
    const existing = await db.orm.public.Rider.where({ riderCode }).first();
    if (existing) {
      return NextResponse.json({ error: "Rider Code already exists" }, { status: 400 });
    }

    const rider = await db.orm.public.Rider.create({
      riderCode, name, contact, type, agencyId,
    });

    return NextResponse.json(rider, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Failed to create rider" }, { status: 500 });
  }
}