import { NextResponse } from "next/server";
import { getDb } from "@/lib/prisma";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const dateParam = searchParams.get("date");

  const date = dateParam ? new Date(dateParam) : new Date();
  date.setHours(0, 0, 0, 0);
  const nextDay = new Date(date);
  nextDay.setDate(nextDay.getDate() + 1);

  const db = getDb();
  // Get all attendance reports for the date
  const attendances = await db.orm.public.DailyAttendance
    .where((a) => a.date.gte(date))
    .where((a) => a.date.lt(nextDay))
    .include("rider")
    .include("agency")
    .all();

  // Get all approved or pending requests for the date
  const requests = await db.orm.public.Request
    .where((r) => r.absenceDate.gte(date))
    .where((r) => r.absenceDate.lt(nextDay))
    .include("rider")
    .all();

  const discrepancies: any[] = [];

  for (const att of attendances) {
    const reqForRider = requests.find((r) => r.riderId === att.riderId);

    // Case 1: Reported PRESENT but has APPROVED absence
    if (att.reportedStatus === "PRESENT" && reqForRider?.status === "APPROVED") {
      discrepancies.push({
        type: "REPORTED_PRESENT_BUT_APPROVED_ABSENT",
        severity: "HIGH",
        agency: att.agency.name,
        rider: `${att.rider.riderCode} — ${att.rider.name}`,
        reportedStatus: att.reportedStatus,
        requestStatus: reqForRider.status,
        reason: reqForRider.reason,
        message: "AC reported PRESENT, pero may APPROVED absence request.",
      });
    }

    // Case 2: Reported ABSENT but NO approved request (Unauthorized)
    if (att.reportedStatus === "ABSENT" && !reqForRider) {
      discrepancies.push({
        type: "UNAUTHORIZED_ABSENCE",
        severity: "HIGH",
        agency: att.agency.name,
        rider: `${att.rider.riderCode} — ${att.rider.name}`,
        reportedStatus: att.reportedStatus,
        requestStatus: "NONE",
        reason: "—",
        message: "AC reported ABSENT, pero WALANG absence request. Unauthorized absence!",
      });
    }

    // Case 3: Reported ABSENT but request is DISAPPROVED
    if (att.reportedStatus === "ABSENT" && reqForRider?.status === "DISAPPROVED") {
      discrepancies.push({
        type: "ABSENT_WITH_DISAPPROVED_REQUEST",
        severity: "MEDIUM",
        agency: att.agency.name,
        rider: `${att.rider.riderCode} — ${att.rider.name}`,
        reportedStatus: att.reportedStatus,
        requestStatus: reqForRider.status,
        reason: reqForRider.reason,
        message: "AC reported ABSENT, pero DISAPPROVED ang request.",
      });
    }

    // Case 4: Disputed by Hub
    if (att.verifiedStatus === "DISPUTED") {
      discrepancies.push({
        type: "DISPUTED_BY_HUB",
        severity: "MEDIUM",
        agency: att.agency.name,
        rider: `${att.rider.riderCode} — ${att.rider.name}`,
        reportedStatus: att.reportedStatus,
        requestStatus: reqForRider?.status || "NONE",
        reason: att.verificationRemarks || "—",
        message: "Hub disputed this attendance report.",
      });
    }
  }

  return NextResponse.json({
    date: date.toISOString().split("T")[0],
    totalDiscrepancies: discrepancies.length,
    discrepancies,
  });
}