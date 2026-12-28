import { getDb } from "@/lib/prisma";
import { connection } from "next/server";
import Link from "next/link";

export default async function AgenciesPage() {
  await connection();
  const db = getDb();
  const agencies = await db.orm.public.Agency
    .include("riders", (riders) => riders.count())
    .include("users", (users) => users.count())
    .orderBy((agency) => agency.name.asc())
    .all();

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Agency Management</h1>
          <p className="text-gray-500 mt-1">Manage all partner agencies</p>
        </div>
        <Link
          href="/super/agencies/new"
          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 font-medium"
        >
          + Add Agency
        </Link>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="text-left px-6 py-3 text-sm font-semibold text-gray-600">Agency Name</th>
              <th className="text-left px-6 py-3 text-sm font-semibold text-gray-600">Riders</th>
              <th className="text-left px-6 py-3 text-sm font-semibold text-gray-600">Users</th>
              <th className="text-left px-6 py-3 text-sm font-semibold text-gray-600">Status</th>
              <th className="text-left px-6 py-3 text-sm font-semibold text-gray-600">Actions</th>
            </tr>
          </thead>
          <tbody>
            {agencies.map((agency) => (
              <tr key={agency.id} className="border-b hover:bg-gray-50">
                <td className="px-6 py-4 text-sm text-gray-800 font-medium">{agency.name}</td>
                <td className="px-6 py-4 text-sm text-gray-600">{agency.riders}</td>
                <td className="px-6 py-4 text-sm text-gray-600">{agency.users}</td>
                <td className="px-6 py-4 text-sm">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${agency.active ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}>
                    {agency.active ? "Active" : "Inactive"}
                  </span>
                </td>
                <td className="px-6 py-4 text-sm">
                  <Link
                    href={`/super/agencies/${agency.id}`}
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