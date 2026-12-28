import { getDb } from "@/lib/prisma";
import { connection } from "next/server";

export default async function MonitoringPage() {
  await connection();
  const db = getDb();
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const [totalRiders, approvedToday, pendingToday] = await Promise.all([
    db.orm.public.Rider.where({ active: true }).aggregate((a) => ({ n: a.count() })),
    db.orm.public.Request
      .where((r) => r.absenceDate.gte(today))
      .where((r) => r.absenceDate.lt(tomorrow))
      .where({ status: "APPROVED" })
      .aggregate((a) => ({ n: a.count() })),
    db.orm.public.Request
      .where((r) => r.absenceDate.gte(today))
      .where((r) => r.absenceDate.lt(tomorrow))
      .where({ status: "PENDING" })
      .aggregate((a) => ({ n: a.count() })),
  ]).then(([riders, approved, pending]) => [riders.n, approved.n, pending.n]);

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold text-gray-800 mb-6">Daily Monitoring</h1>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg shadow p-5">
          <p className="text-3xl font-bold">{totalRiders}</p>
          <p className="text-sm text-gray-500 mt-1">Total Active Riders</p>
        </div>
        <div className="bg-white rounded-lg shadow p-5">
          <p className="text-3xl font-bold text-green-600">{approvedToday}</p>
          <p className="text-sm text-gray-500 mt-1">Absent Today (Approved)</p>
        </div>
        <div className="bg-white rounded-lg shadow p-5">
          <p className="text-3xl font-bold text-orange-600">{pendingToday}</p>
          <p className="text-sm text-gray-500 mt-1">Pending Today</p>
        </div>
        <div className="bg-white rounded-lg shadow p-5">
          <p className="text-3xl font-bold text-blue-600">{totalRiders - approvedToday}</p>
          <p className="text-sm text-gray-500 mt-1">Available Manpower</p>
        </div>
      </div>
    </div>
  );
}
