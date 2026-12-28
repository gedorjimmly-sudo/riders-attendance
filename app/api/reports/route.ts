import { NextResponse } from "next/server";
import { getDb } from "@/lib/prisma";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const from = searchParams.get("from");
  const to = searchParams.get("to");

  const fromDate = from ? new Date(from) : new Date();
  fromDate.setHours(0, 0, 0, 0);

  const toDate = to ? new Date(to) : new Date();
  toDate.setHours(23, 59, 59, 999);

  const db = getDb();
  const requests = await db.orm.public.Request
    .where((r) => r.absenceDate.gte(fromDate))
    .where((r) => r.absenceDate.lte(toDate))
    .include("rider")
    .include("agency")
    .include("reviewedBy")
    .orderBy((r) => r.absenceDate.desc())
    .all();

  // Agency performance
  const agencies = await db.orm.public.Agency
    .include("riders", (riders) => riders.count())
    .include("requests", (requests) =>
      requests
        .where((r) => r.absenceDate.gte(fromDate))
        .where((r) => r.absenceDate.lte(toDate)),
    )
    .all();

  const agencyStats = agencies.map((a) => {
    const total = a.requests.length;
    const approved = a.requests.filter((r) => r.status === "APPROVED").length;
    const disapproved = a.requests.filter((r) => r.status === "DISAPPROVED").length;
    const pending = a.requests.filter((r) => r.status === "PENDING").length;
    return {
      agency: a.name,
      totalRiders: a.riders,
      totalRequests: total,
      approved,
      disapproved,
      pending,
      complianceRate: total ? Math.round((approved / total) * 100) : 0,
    };
  }).sort((a, b) => b.complianceRate - a.complianceRate);

  return NextResponse.json({
    from: fromDate.toISOString().split("T")[0],
    to: toDate.toISOString().split("T")[0],
    totalRequests: requests.length,
    requests: requests.map((r) => ({
      id: r.id,
      agency: r.agency.name,
      rider: `${r.rider.riderCode} — ${r.rider.name}`,
      absenceDate: r.absenceDate,
      absenceType: r.absenceType,
      reason: r.reason,
      status: r.status,
      priority: r.priority,
      reviewedBy: r.reviewedBy?.name || "—",
      remarks: r.remarks || "—",
    })),
    agencyStats,
  });
}