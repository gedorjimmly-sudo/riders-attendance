import { getDb } from "@/lib/prisma";
import { connection } from "next/server";

export default async function AuditLogPage() {
  await connection();
  const db = getDb();
  const logs = await db.orm.public.AuditLog
    .include("actor")
    .include("request", (request) =>
      request.include("rider").include("agency"),
    )
    .orderBy((log) => log.createdAt.desc())
    .limit(200)
    .all();

  const actionColors: Record<string, string> = {
    SUBMITTED: "bg-blue-100 text-blue-800",
    APPROVED: "bg-green-100 text-green-800",
    DISAPPROVED: "bg-red-100 text-red-800",
    CANCELLED: "bg-gray-100 text-gray-800",
  };

  return (
    <div className="p-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Audit Log</h1>
        <p className="text-gray-500 mt-1">{logs.length} recent action(s)</p>
      </div>

      {logs.length === 0 ? (
        <div className="bg-white rounded-lg shadow p-8 text-center">
          <p className="text-gray-500">No audit logs yet.</p>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="text-left px-6 py-3 text-sm font-semibold text-gray-600">Date/Time</th>
                <th className="text-left px-6 py-3 text-sm font-semibold text-gray-600">Actor</th>
                <th className="text-left px-6 py-3 text-sm font-semibold text-gray-600">Action</th>
                <th className="text-left px-6 py-3 text-sm font-semibold text-gray-600">Request</th>
                <th className="text-left px-6 py-3 text-sm font-semibold text-gray-600">Status Change</th>
                <th className="text-left px-6 py-3 text-sm font-semibold text-gray-600">Remarks</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log) => (
                <tr key={log.id} className="border-b hover:bg-gray-50">
                  <td className="px-6 py-4 text-sm text-gray-600">
                    {new Date(log.createdAt).toLocaleString()}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-800 font-medium">
                    {log.actor.name}
                    <span className="block text-xs text-gray-500">{log.actor.email}</span>
                  </td>
                  <td className="px-6 py-4 text-sm">
                    <span className={"px-2 py-1 rounded-full text-xs font-medium " + (actionColors[log.action] || "bg-gray-100 text-gray-800")}>
                      {log.action}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">
                    {log.request ? (
                      <>
                        <span className="font-medium text-gray-800">
                          {log.request.rider.riderCode} — {log.request.rider.name}
                        </span>
                        <span className="block text-xs text-gray-500">
                          {log.request.agency.name} · {log.request.requestType}
                        </span>
                      </>
                    ) : (
                      "—"
                    )}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">
                    {log.prevStatus ? (
                      <span>
                        {log.prevStatus} → {log.newStatus}
                      </span>
                    ) : (
                      <span>{log.newStatus || "—"}</span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600 max-w-xs truncate">
                    {log.remarks || "—"}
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