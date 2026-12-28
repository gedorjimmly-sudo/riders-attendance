import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    const user = session?.user as any;

    if (!user || user.role !== "HUB_ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const { remarks } = await req.json();

    if (!remarks || !remarks.trim()) {
      return NextResponse.json({ error: "Remarks are required for disapproval" }, { status: 400 });
    }

    const existing = await prisma.request.findUnique({ where: { id } });
    if (!existing || existing.status !== "PENDING") {
      return NextResponse.json({ error: "Request not pending" }, { status: 400 });
    }

    const updated = await prisma.request.update({
      where: { id },
      data: {
        status: "DISAPPROVED",
        reviewedById: user.id,
        reviewedAt: new Date(),
        remarks: remarks.trim(),
      },
    });

    await prisma.auditLog.create({
      data: {
        requestId: id,
        actorId: user.id,
        action: "DISAPPROVED",
        prevStatus: "PENDING",
        newStatus: "DISAPPROVED",
        remarks: remarks.trim(),
      },
    });
    await prisma.notification.create({
      data: {
        userId: existing.requestedById,
        title: "ABSENCE REQUEST DISAPPROVED",
        message: `Your absence request for ${existing.absenceDate.toLocaleDateString()} has been DISAPPROVED by Hub Management. Remarks: ${remarks.trim()}. Please coordinate with your rider accordingly.`,
        requestId: id,
      },
    });


    return NextResponse.json(updated);
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Failed to disapprove" }, { status: 500 });
  }
}
