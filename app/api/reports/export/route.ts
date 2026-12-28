import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const from = searchParams.get("from");
  const to = searchParams.get("to");

  const fromDate = from ? new Date(from) : new Date();
  fromDate.setHours(0, 0, 0, 0);

  const toDate = to ? new Date(to) : new Date();
  toDate.setHours(23, 59, 59, 999);

  const requests = await prisma.request.findMany({
    where: { absenceDate: { gte: fromDate, lte: toDate } },
    include: { rider: true, agency: true, reviewedBy: true },
    orderBy: { absenceDate: "desc" },
  });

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
