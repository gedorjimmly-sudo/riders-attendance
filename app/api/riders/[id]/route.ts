import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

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

    // Check if another rider has the same riderCode
    const existing = await prisma.rider.findFirst({
      where: { riderCode, NOT: { id } },
    });
    if (existing) {
      return NextResponse.json({ error: "Rider Code already exists" }, { status: 400 });
    }

    const rider = await prisma.rider.update({
      where: { id },
      data: { riderCode, name, contact, type, agencyId, active },
    });

    return NextResponse.json(rider);
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Failed to update rider" }, { status: 500 });
  }
}