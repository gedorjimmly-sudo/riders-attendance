import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const riders = await prisma.rider.findMany({
    include: { agency: true },
    orderBy: { riderCode: "asc" },
  });
  return NextResponse.json(riders);
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { riderCode, name, contact, type, agencyId } = body;

    if (!riderCode || !name || !contact || !type || !agencyId) {
      return NextResponse.json({ error: "All fields are required" }, { status: 400 });
    }

    const existing = await prisma.rider.findUnique({ where: { riderCode } });
    if (existing) {
      return NextResponse.json({ error: "Rider Code already exists" }, { status: 400 });
    }

    const rider = await prisma.rider.create({
      data: { riderCode, name, contact, type, agencyId },
    });

    return NextResponse.json(rider, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Failed to create rider" }, { status: 500 });
  }
}