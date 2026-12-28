import { getDb } from "@/lib/prisma";
import { connection } from "next/server";
import Link from "next/link";

export default async function ApprovalsPage() {
  await connection();
  const db = getDb();
  const pending = await db.orm.public.Request
    .where({ status: "PENDING" })
    .include("rider")
    .include("agency")
    .orderBy([(r) => r.priority.desc(), (r) => r.createdAt.asc()])
    .all();

  const priorityColors: Record<string, string> = {
    EMERGENCY: "bg-red-100 text-red-800",
    SUNDAY: "bg-purple-100 text-purple-800",
    HIGH_VOLUME: "bg-yellow-100 text-yellow-800",
    NORMAL: "bg-gray-100 text-gray-800",
  };

  return (
    <div className="p-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Pending Approvals</h1>
        <p className="text-gray-500 mt-1">{pending.length} request(s) waiting for review</p>
      </div>

      {pending.length === 0 ? (
        <div className="bg-white rounded-lg shadow p-8 text-center">
          <p className="text-gray-500">Walang pending requests. 🎉</p>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="text-left px-6 py-3 text-sm font-semibold text-gray-600">Agency</th>
                <th className="text-left px-6 py-3 text-sm font-semibold text-gray-600">Rider</th>
                <th className="text-left px-6 py-3 text-sm font-semibold text-gray-600">Date</th>
                <th className="text-left px-6 py-3 text-sm font-semibold text-gray-600">Type</th>
                <th className="text-left px-6 py-3 text-sm font-semibold text-gray-600">Reason</th>
                <th className="text-left px-6 py-3 text-sm font-semibold text-gray-600">Priority</th>
                <th className="text-left px-6 py-3 text-sm font-semibold text-gray-600">Action</th>
              </tr>
            </thead>
            <tbody>
              {pending.map((req) => (
                <tr key={req.id} className="border-b hover:bg-gray-50">
                  <td className="px-6 py-4 text-sm text-gray-800 font-medium">{req.agency.name}</td>
                  <td className="px-6 py-4 text-sm text-gray-800">
                    {req.rider.riderCode} — {req.rider.name}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">
                    {new Date(req.absenceDate).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">
                    {req.absenceType === "WHOLE_DAY" ? "Whole Day" : "Half Day"}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600 max-w-xs truncate">{req.reason}</td>
                  <td className="px-6 py-4 text-sm">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${priorityColors[req.priority] || "bg-gray-100"}`}>
                      {req.priority}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm">
                    <Link
                      href={`/hub/approvals/${req.id}`}
                      className="px-3 py-1.5 bg-blue-600 text-white rounded-md hover:bg-blue-700 text-xs font-medium"
                    >
                      Review
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
