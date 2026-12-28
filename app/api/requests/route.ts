import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    const user = session?.user as any;

    if (!user || user.role !== "AC" || !user.agencyId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { requestType, riderId, absenceDate, absenceType, reason, isEmergency, effectiveDate, durationDays, contact, plateNumber } = body;

    if (!requestType || !riderId || !reason) {
      return NextResponse.json({ error: "Request type, rider, and reason are required" }, { status: 400 });
    }

    const rider = await prisma.rider.findUnique({ where: { id: riderId } });
    if (!rider || rider.agencyId !== user.agencyId) {
      return NextResponse.json({ error: "Rider not found in your agency" }, { status: 400 });
    }

    let priority: "NORMAL" | "EMERGENCY" | "HIGH_VOLUME" | "SUNDAY" = "NORMAL";
    let absenceDateObj: Date | null = null;
    let effectiveDateObj: Date | null = null;
    let endDateObj: Date | null = null;
    let whitelistData: string | null = null;

    if (requestType === "ABSENCE") {
      if (!absenceDate || !absenceType) {
        return NextResponse.json({ error: "Absence date and type are required" }, { status: 400 });
      }
      absenceDateObj = new Date(absenceDate);
      if (isEmergency) priority = "EMERGENCY";
      else if (absenceDateObj.getDay() === 0) priority = "SUNDAY";

      const existing = await prisma.request.findUnique({
        where: { riderId_absenceDate: { riderId, absenceDate: absenceDateObj } },
      });
      if (existing) {
        return NextResponse.json({ error: "Duplicate request for this rider/date" }, { status: 409 });
      }
    } else if (requestType === "TEMPORARY_DEACTIVATION") {
      if (!effectiveDate || !durationDays) {
        return NextResponse.json({ error: "Start date and duration are required" }, { status: 400 });
      }
      effectiveDateObj = new Date(effectiveDate);
      endDateObj = new Date(effectiveDate);
      endDateObj.setDate(endDateObj.getDate() + durationDays);
    } else if (requestType === "PERMANENT_DEACTIVATION" || requestType === "REACTIVATION") {
      if (!effectiveDate) {
        return NextResponse.json({ error: "Effective date is required" }, { status: 400 });
      }
      effectiveDateObj = new Date(effectiveDate);
    } else if (requestType === "WHITELISTING") {
      whitelistData = JSON.stringify({ contact, plateNumber });
    }

    const request = await prisma.request.create({
      data: {
        agencyId: user.agencyId,
        riderId,
        requestedById: user.id,
        absenceDate: absenceDateObj || new Date(),
        absenceType: absenceType || "WHOLE_DAY",
        reason,
        priority,
        requestType,
        effectiveDate: effectiveDateObj,
        endDate: endDateObj,
        durationDays: durationDays || null,
        whitelistData,
        status: "PENDING",
      },
    });

    await prisma.auditLog.create({
      data: {
        requestId: request.id,
        actorId: user.id,
        action: "SUBMITTED",
        newStatus: "PENDING",
      },
    });

    return NextResponse.json(request, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Failed to submit request" }, { status: 500 });
  }
}
