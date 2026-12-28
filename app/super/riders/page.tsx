import { getDb } from "@/lib/prisma";
import { connection } from "next/server";
import Link from "next/link";

export default async function RidersPage() {
  await connection();
  const db = getDb();
  const riders = await db.orm.public.Rider
    .include("agency")
    .orderBy((r) => r.riderCode.asc())
    .all();

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Rider Masterlist</h1>
          <p className="text-gray-500 mt-1">Manage all riders across agencies</p>
        </div>
        <div className="flex gap-2">
          <Link
            href="/super/riders/import"
            className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 font-medium"
          >
            Import CSV
          </Link>
          <Link
            href="/super/riders/new"
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 font-medium"
          >
            + Add Rider
          </Link>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="text-left px-6 py-3 text-sm font-semibold text-gray-600">Driver's ID</th>
              <th className="text-left px-6 py-3 text-sm font-semibold text-gray-600">Rider Name</th>
              <th className="text-left px-6 py-3 text-sm font-semibold text-gray-600">Contact</th>
              <th className="text-left px-6 py-3 text-sm font-semibold text-gray-600">Type</th>
              <th className="text-left px-6 py-3 text-sm font-semibold text-gray-600">Agency</th>
              <th className="text-left px-6 py-3 text-sm font-semibold text-gray-600">Status</th>
              <th className="text-left px-6 py-3 text-sm font-semibold text-gray-600">Actions</th>
            </tr>
          </thead>
          <tbody>
            {riders.map((rider) => (
              <tr key={rider.id} className="border-b hover:bg-gray-50">
                <td className="px-6 py-4 text-sm text-gray-800 font-medium">{rider.riderCode}</td>
                <td className="px-6 py-4 text-sm text-gray-800">{rider.name}</td>
                <td className="px-6 py-4 text-sm text-gray-600">{rider.contact}</td>
                <td className="px-6 py-4 text-sm">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${rider.type === "THREE_WHEEL" ? "bg-orange-100 text-orange-800" : "bg-blue-100 text-blue-800"}`}>
                    {rider.type === "THREE_WHEEL" ? "3WH" : "2WH"}
                  </span>
                </td>
                <td className="px-6 py-4 text-sm text-gray-600">{rider.agency.name}</td>
                <td className="px-6 py-4 text-sm">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${rider.active ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}>
                    {rider.active ? "Active" : "Inactive"}
                  </span>
                </td>
                <td className="px-6 py-4 text-sm">
                  <Link
                    href={`/super/riders/${rider.id}`}
                    className="text-blue-600 hover:underline font-medium"
                  >
                    Edit
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}