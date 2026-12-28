import { getDb } from "@/lib/prisma";
import { connection } from "next/server";

export default async function DiscrepancyReportPage() {
  await connection();
  const db = getDb();
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const nextDay = new Date(today);
  nextDay.setDate(nextDay.getDate() + 1);

  const [attendances, requests] = await Promise.all([
    db.orm.public.DailyAttendance
      .where((a) => a.date.gte(today))
      .where((a) => a.date.lt(nextDay))
      .include("rider")
      .include("agency")
      .all(),
    db.orm.public.Request
      .where((r) => r.absenceDate.gte(today))
      .where((r) => r.absenceDate.lt(nextDay))
      .include("rider")
      .all(),
  ]);

  const discrepancies: any[] = [];

  for (const att of attendances) {
    const reqForRider = requests.find((r) => r.riderId === att.riderId);

    if (att.reportedStatus === "PRESENT" && reqForRider?.status === "APPROVED") {
      discrepancies.push({
        type: "REPORTED PRESENT pero APPROVED ABSENT",
        severity: "HIGH",
        agency: att.agency.name,
        rider: `${att.rider.riderCode} — ${att.rider.name}`,
        message: `AC reported PRESENT, pero may APPROVED absence request (${reqForRider.reason}).`,
      });
    }

    if (att.reportedStatus === "ABSENT" && !reqForRider) {
      discrepancies.push({
        type: "UNAUTHORIZED ABSENCE",
        severity: "HIGH",
        agency: att.agency.name,
        rider: `${att.rider.riderCode} — ${att.rider.name}`,
        message: "AC reported ABSENT, pero WALANG absence request.",
      });
    }

    if (att.reportedStatus === "ABSENT" && reqForRider?.status === "DISAPPROVED") {
      discrepancies.push({
        type: "ABSENT with DISAPPROVED request",
        severity: "MEDIUM",
        agency: att.agency.name,
        rider: `${att.rider.riderCode} — ${att.rider.name}`,
        message: `AC reported ABSENT, pero DISAPPROVED ang request (${reqForRider.remarks || "no remarks"}).`,
      });
    }

    if (att.verifiedStatus === "DISPUTED") {
      discrepancies.push({
        type: "DISPUTED by Hub",
        severity: "MEDIUM",
        agency: att.agency.name,
        rider: `${att.rider.riderCode} — ${att.rider.name}`,
        message: `Hub disputed this report: ${att.verificationRemarks || "—"}`,
      });
    }
  }

  const severityColors: Record<string, string> = {
    HIGH: "bg-red-100 text-red-800 border-red-300",
    MEDIUM: "bg-yellow-100 text-yellow-800 border-yellow-300",
  };

  return (
    <div className="p-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Discrepancy Report</h1>
        <p className="text-gray-500 mt-1">Today: {today.toLocaleDateString()}</p>
      </div>

      {discrepancies.length === 0 ? (
        <div className="bg-green-50 border border-green-200 rounded-lg p-8 text-center">
          <p className="text-green-700 font-medium">🎉 Walang discrepancies ngayon!</p>
          <p className="text-sm text-green-600 mt-1">Lahat ng attendance reports ay tugma sa absence requests.</p>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
            <p className="text-red-800 font-semibold">
              ⚠️ {discrepancies.length} discrepancy(ies) found
            </p>
          </div>

          {discrepancies.map((d, i) => (
            <div key={i} className={`border rounded-lg p-4 ${severityColors[d.severity]}`}>
              <div className="flex justify-between items-start mb-2">
                <div>
                  <p className="font-bold">{d.type}</p>
                  <p className="text-sm">{d.agency} — {d.rider}</p>
                </div>
                <span className="text-xs font-bold px-2 py-1 bg-white rounded">
                  {d.severity}
                </span>
              </div>
              <p className="text-sm mt-2">{d.message}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}