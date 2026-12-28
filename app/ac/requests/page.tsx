import { getDb } from "@/lib/prisma";
import { connection } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import Link from "next/link";

export default async function ACRequestsPage() {
  await connection();
  const session = await getServerSession(authOptions);
  const agencyId = (session?.user as any)?.agencyId;

  if (!agencyId) return <div className="p-8">No agency assigned.</div>;

  const db = getDb();
  const requests = await db.orm.public.Request
    .where({ agencyId })
    .include("rider")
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
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">My Requests</h1>
          <p className="text-gray-500 mt-1">{requests.length} total requests</p>
        </div>
        <Link
          href="/ac/requests/new"
          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 font-medium"
        >
          + File Request
        </Link>
      </div>

      {requests.length === 0 ? (
        <div className="bg-white rounded-lg shadow p-8 text-center">
          <p className="text-gray-500">No requests yet.</p>
          <Link
            href="/ac/requests/new"
            className="inline-block mt-4 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            File your first request
          </Link>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="text-left px-6 py-3 text-sm font-semibold text-gray-600">Rider</th>
                <th className="text-left px-6 py-3 text-sm font-semibold text-gray-600">Type</th>
                <th className="text-left px-6 py-3 text-sm font-semibold text-gray-600">Date</th>
                <th className="text-left px-6 py-3 text-sm font-semibold text-gray-600">Reason</th>
                <th className="text-left px-6 py-3 text-sm font-semibold text-gray-600">Priority</th>
                <th className="text-left px-6 py-3 text-sm font-semibold text-gray-600">Status</th>
                <th className="text-left px-6 py-3 text-sm font-semibold text-gray-600">Remarks</th>
              </tr>
            </thead>
            <tbody>
              {requests.map((req) => (
                <tr key={req.id} className="border-b hover:bg-gray-50">
                  <td className="px-6 py-4 text-sm text-gray-800 font-medium">
                    {req.rider.riderCode} — {req.rider.name}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">{req.requestType}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">
                    {new Date(req.absenceDate).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600 max-w-xs truncate">
                    {req.reason}
                  </td>
                  <td className="px-6 py-4 text-sm">
                    <span className={"px-2 py-1 rounded-full text-xs font-medium " + (req.priority === "EMERGENCY" ? "bg-red-100 text-red-800" : req.priority === "SUNDAY" ? "bg-purple-100 text-purple-800" : "bg-gray-100 text-gray-800")}>
                      {req.priority}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm">
                    <span className={"px-2 py-1 rounded-full text-xs font-medium " + statusColors[req.status]}>
                      {req.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600 max-w-xs truncate">
                    {req.remarks || "—"}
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
