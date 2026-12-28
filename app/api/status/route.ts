import { NextResponse } from "next/server";
import { getDb } from "@/lib/prisma";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const riderCode = searchParams.get("code");

  if (!riderCode) {
    return NextResponse.json({ error: "Driver ID is required" }, { status: 400 });
  }

  const db = getDb();
  const rider = await db.orm.public.Rider
    .include("agency")
    .where({ riderCode })
    .first();

  if (!rider) {
    return NextResponse.json({ error: "Rider not found" }, { status: 404 });
  }

  const [requests, attendances] = await Promise.all([
    db.orm.public.Request
      .where({ riderId: rider.id })
      .orderBy((r) => r.absenceDate.desc())
      .limit(20)
      .all(),
    db.orm.public.DailyAttendance
      .where({ riderId: rider.id })
      .orderBy((a) => a.date.desc())
      .limit(10)
      .all(),
  ]);

  return NextResponse.json({
    rider: {
      riderCode: rider.riderCode,
      name: rider.name,
      contact: rider.contact,
      type: rider.type,
      agency: rider.agency.name,
      active: rider.active,
      whitelisted: rider.whitelisted,
      deactivatedAt: rider.deactivatedAt,
      deactivationType: rider.deactivationType,
      deactivationEndDate: rider.deactivationEndDate,
    },
    requests: requests.map((r) => ({
      date: r.absenceDate,
      type: r.absenceType,
      requestType: r.requestType,
      reason: r.reason,
      status: r.status,
      remarks: r.remarks,
      effectiveDate: r.effectiveDate,
      endDate: r.endDate,
      durationDays: r.durationDays,
    })),
    attendances: attendances.map((a) => ({
      date: a.date,
      reportedStatus: a.reportedStatus,
      verifiedStatus: a.verifiedStatus,
      reportedRemarks: a.reportedRemarks,
      verificationRemarks: a.verificationRemarks,
    })),
  });
}
