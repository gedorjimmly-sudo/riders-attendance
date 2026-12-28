import { getDb } from "@/lib/prisma";
import { connection } from "next/server";

export default async function SuperAdminDashboard() {
  await connection();
  const db = getDb();
  const [totalUsers, totalAgencies, totalRiders, totalRequests, pendingRequests] =
    await Promise.all([
      db.orm.public.User.aggregate((a) => ({ n: a.count() })),
      db.orm.public.Agency.where({ active: true }).aggregate((a) => ({ n: a.count() })),
      db.orm.public.Rider.where({ active: true }).aggregate((a) => ({ n: a.count() })),
      db.orm.public.Request.aggregate((a) => ({ n: a.count() })),
      db.orm.public.Request.where({ status: "PENDING" }).aggregate((a) => ({ n: a.count() })),
    ]).then(([users, agencies, riders, requests, pending]) => [
      users.n,
      agencies.n,
      riders.n,
      requests.n,
      pending.n,
    ]);

  const kpis = [
    { label: "Total Users", value: totalUsers, icon: "👥" },
    { label: "Active Agencies", value: totalAgencies, icon: "🏢" },
    { label: "Total Riders", value: totalRiders, icon: "🏍️" },
    { label: "Total Requests", value: totalRequests, icon: "📋" },
    { label: "Pending Approval", value: pendingRequests, icon: "⏳" },
  ];

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">Dashboard Overview</h1>
        <p className="text-gray-500 mt-1">System-wide statistics and management</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
        {kpis.map((kpi) => (
          <div key={kpi.label} className="bg-white rounded-lg shadow p-5 border-l-4 border-blue-500">
            <div className="flex items-center justify-between mb-2">
              <span className="text-2xl">{kpi.icon}</span>
            </div>
            <p className="text-3xl font-bold text-gray-800">{kpi.value}</p>
            <p className="text-sm text-gray-500 mt-1">{kpi.label}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <a href="/super/users" className="p-4 border border-gray-200 rounded-lg hover:border-blue-500 hover:shadow-md transition">
            <p className="font-medium text-gray-800">Manage Users</p>
            <p className="text-sm text-gray-500 mt-1">Add, edit, or deactivate accounts</p>
          </a>
          <a href="/super/agencies" className="p-4 border border-gray-200 rounded-lg hover:border-blue-500 hover:shadow-md transition">
            <p className="font-medium text-gray-800">Manage Agencies</p>
            <p className="text-sm text-gray-500 mt-1">Add or edit agency details</p>
          </a>
          <a href="/super/riders" className="p-4 border border-gray-200 rounded-lg hover:border-blue-500 hover:shadow-md transition">
            <p className="font-medium text-gray-800">Manage Riders</p>
            <p className="text-sm text-gray-500 mt-1">View and edit rider masterlist</p>
          </a>
        </div>
      </div>
    </div>
  );
}
