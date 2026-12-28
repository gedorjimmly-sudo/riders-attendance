import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const riderCode = searchParams.get("code");

  if (!riderCode) {
    return NextResponse.json({ error: "Driver ID is required" }, { status: 400 });
  }

  const rider = await prisma.rider.findUnique({
    where: { riderCode },
    include: { agency: true },
  });

  if (!rider) {
    return NextResponse.json({ error: "Rider not found" }, { status: 404 });
  }

  const [requests, attendances] = await Promise.all([
    prisma.request.findMany({
      where: { riderId: rider.id },
      orderBy: { absenceDate: "desc" },
      take: 20,
    }),
    prisma.dailyAttendance.findMany({
      where: { riderId: rider.id },
      orderBy: { date: "desc" },
      take: 10,
    }),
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
