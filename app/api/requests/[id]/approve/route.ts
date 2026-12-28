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

    const existing = await prisma.request.findUnique({ where: { id } });
    if (!existing || existing.status !== "PENDING") {
      return NextResponse.json({ error: "Request not pending" }, { status: 400 });
    }

    const updated = await prisma.request.update({
      where: { id },
      data: {
        status: "APPROVED",
        reviewedById: user.id,
        reviewedAt: new Date(),
        remarks: remarks || null,
      },
    });

    if (existing.requestType === "PERMANENT_DEACTIVATION") {
      await prisma.rider.update({
        where: { id: existing.riderId },
        data: {
          active: false,
          deactivatedAt: new Date(),
          deactivationType: "PERMANENT",
          deactivationEndDate: null,
        },
      });
    } else if (existing.requestType === "TEMPORARY_DEACTIVATION") {
      await prisma.rider.update({
        where: { id: existing.riderId },
        data: {
          active: false,
          deactivatedAt: new Date(),
          deactivationType: "TEMPORARY",
          deactivationEndDate: existing.endDate,
        },
      });
    } else if (existing.requestType === "REACTIVATION") {
      await prisma.rider.update({
        where: { id: existing.riderId },
        data: {
          active: true,
          deactivatedAt: null,
          deactivationType: null,
          deactivationEndDate: null,
        },
      });
    } else if (existing.requestType === "WHITELISTING") {
      await prisma.rider.update({
        where: { id: existing.riderId },
        data: { whitelisted: true },
      });
    }

    await prisma.auditLog.create({
      data: {
        requestId: id,
        actorId: user.id,
        action: "APPROVED",
        prevStatus: "PENDING",
        newStatus: "APPROVED",
        remarks: remarks || null,
      },
    });

    await prisma.notification.create({
      data: {
        userId: existing.requestedById,
        title: "REQUEST APPROVED",
        message: "Your " + existing.requestType + " request has been APPROVED by Hub Management.",
        requestId: id,
      },
    });

    return NextResponse.json(updated);
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Failed to approve" }, { status: 500 });
  }
}
