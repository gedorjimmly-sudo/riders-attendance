import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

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

    // Check if another agency has the same name
    const existing = await prisma.agency.findFirst({
      where: { name: name.trim(), NOT: { id } },
    });
    if (existing) {
      return NextResponse.json({ error: "Agency name already exists" }, { status: 400 });
    }

    const agency = await prisma.agency.update({
      where: { id },
      data: { name: name.trim(), active },
    });

    return NextResponse.json(agency);
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Failed to update agency" }, { status: 500 });
  }
}