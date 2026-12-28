import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const agencies = await prisma.agency.findMany({
    where: { active: true },
    orderBy: { name: "asc" },
  });
  return NextResponse.json(agencies);
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { name } = body;

    if (!name || !name.trim()) {
      return NextResponse.json({ error: "Agency name is required" }, { status: 400 });
    }

    const existing = await prisma.agency.findUnique({ where: { name } });
    if (existing) {
      return NextResponse.json({ error: "Agency name already exists" }, { status: 400 });
    }

    const agency = await prisma.agency.create({
      data: { name: name.trim() },
    });

    return NextResponse.json(agency, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Failed to create agency" }, { status: 500 });
  }
}