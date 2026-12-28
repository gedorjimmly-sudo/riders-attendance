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

  const headers = ["Agency", "Rider Code", "Rider Name", "Date", "Type", "Reason", "Status", "Priority", "Reviewed By", "Remarks"];
  const rows = requests.map((r) => [
    r.agency.name,
    r.rider.riderCode,
    r.rider.name,
    new Date(r.absenceDate).toLocaleDateString(),
    r.absenceType === "WHOLE_DAY" ? "Whole Day" : "Half Day",
    r.reason,
    r.status,
    r.priority,
    r.reviewedBy?.name || "—",
    r.remarks || "—",
  ]);

  const escape = (val: any) => {
    const s = String(val);
    if (s.includes(",") || s.includes('"') || s.includes("\n")) {
      return `"${s.replace(/"/g, '""')}"`;
    }
    return s;
  };

  const csv = [
    headers.map(escape).join(","),
    ...rows.map((row) => row.map(escape).join(",")),
  ].join("\n");

  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="absence-report-${fromDate.toISOString().split("T")[0]}.csv"`,
    },
  });
}
