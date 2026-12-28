import { getDb } from "@/lib/prisma";
import { connection } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export default async function ACRidersPage() {
  await connection();
  const session = await getServerSession(authOptions);
  const agencyId = (session?.user as any)?.agencyId;

  if (!agencyId) return <div className="p-8">No agency assigned.</div>;

  const db = getDb();
  const riders = await db.orm.public.Rider
    .where({ agencyId, active: true })
    .orderBy((r) => r.riderCode.asc())
    .all();

  return (
    <div className="p-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-800">My Riders</h1>
        <p className="text-gray-500 mt-1">{riders.length} active riders</p>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="text-left px-6 py-3 text-sm font-semibold text-gray-600">Driver's ID</th>
              <th className="text-left px-6 py-3 text-sm font-semibold text-gray-600">Name</th>
              <th className="text-left px-6 py-3 text-sm font-semibold text-gray-600">Contact</th>
              <th className="text-left px-6 py-3 text-sm font-semibold text-gray-600">Type</th>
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
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}