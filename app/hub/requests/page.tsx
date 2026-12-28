import { getDb } from "@/lib/prisma";
import { connection } from "next/server";

export default async function HubRequestsPage() {
  await connection();
  const db = getDb();
  const requests = await db.orm.public.Request
    .include("rider")
    .include("agency")
    .include("reviewedBy")
    .orderBy((r) => r.createdAt.desc())
    .all();

  const statusColors: Record<string, string> = {
    PENDING: "bg-orange-100 text-orange-800",
    APPROVED: "bg-green-100 text-green-800",
    DISAPPROVED: "bg-red-100 text-red-800",
    CANCELLED: "bg-gray-100 text-gray-800",
    FOR_REVISION: "bg-blue-100 text-blue-800",
  };

  return (
    <div className="p-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-800">All Requests</h1>
        <p className="text-gray-500 mt-1">{requests.length} total request(s)</p>
      </div>

      {requests.length === 0 ? (
        <div className="bg-white rounded-lg shadow p-8 text-center">
          <p className="text-gray-500">No requests yet.</p>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="text-left px-6 py-3 text-sm font-semibold text-gray-600">Agency</th>
                <th className="text-left px-6 py-3 text-sm font-semibold text-gray-600">Rider</th>
                <th className="text-left px-6 py-3 text-sm font-semibold text-gray-600">Date</th>
                <th className="text-left px-6 py-3 text-sm font-semibold text-gray-600">Reason</th>
                <th className="text-left px-6 py-3 text-sm font-semibold text-gray-600">Status</th>
                <th className="text-left px-6 py-3 text-sm font-semibold text-gray-600">Reviewed By</th>
                <th className="text-left px-6 py-3 text-sm font-semibold text-gray-600">Remarks</th>
              </tr>
            </thead>
            <tbody>
              {requests.map((req) => (
                <tr key={req.id} className="border-b hover:bg-gray-50">
                  <td className="px-6 py-4 text-sm text-gray-800 font-medium">{req.agency.name}</td>
                  <td className="px-6 py-4 text-sm text-gray-800">{req.rider.riderCode} — {req.rider.name}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">
                    {new Date(req.absenceDate).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600 max-w-xs truncate">{req.reason}</td>
                  <td className="px-6 py-4 text-sm">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[req.status]}`}>
                      {req.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">{req.reviewedBy?.name || "—"}</td>
                  <td className="px-6 py-4 text-sm text-gray-600 max-w-xs truncate">{req.remarks || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
