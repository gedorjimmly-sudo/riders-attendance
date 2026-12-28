import { NextResponse } from "next/server";
import { getDb } from "@/lib/prisma";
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

    const db = getDb();
    const existing = await db.orm.public.Request.first({ id });
    if (!existing || existing.status !== "PENDING") {
      return NextResponse.json({ error: "Request not pending" }, { status: 400 });
    }

    const updated = await db.orm.public.Request
      .where({ id })
      .updateFirst({
        status: "APPROVED",
        reviewedById: user.id,
        reviewedAt: new Date(),
        remarks: remarks || null,
      });

    if (existing.requestType === "PERMANENT_DEACTIVATION") {
      await db.orm.public.Rider
        .where({ id: existing.riderId })
        .updateFirst({
          active: false,
          deactivatedAt: new Date(),
          deactivationType: "PERMANENT",
          deactivationEndDate: null,
        });
    } else if (existing.requestType === "TEMPORARY_DEACTIVATION") {
      await db.orm.public.Rider
        .where({ id: existing.riderId })
        .updateFirst({
          active: false,
          deactivatedAt: new Date(),
          deactivationType: "TEMPORARY",
          deactivationEndDate: existing.endDate,
        });
    } else if (existing.requestType === "REACTIVATION") {
      await db.orm.public.Rider
        .where({ id: existing.riderId })
        .updateFirst({
          active: true,
          deactivatedAt: null,
          deactivationType: null,
          deactivationEndDate: null,
        });
    } else if (existing.requestType === "WHITELISTING") {
      await db.orm.public.Rider
        .where({ id: existing.riderId })
        .updateFirst({ whitelisted: true });
    }

    await db.orm.public.AuditLog.create({
      requestId: id,
      actorId: user.id,
      action: "APPROVED",
      prevStatus: "PENDING",
      newStatus: "APPROVED",
      remarks: remarks || null,
    });

    await db.orm.public.Notification.create({
      userId: existing.requestedById,
      title: "REQUEST APPROVED",
      message: "Your " + existing.requestType + " request has been APPROVED by Hub Management.",
      requestId: id,
    });

    return NextResponse.json(updated);
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Failed to approve" }, { status: 500 });
  }
}
