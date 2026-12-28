import { getDb } from "@/lib/prisma";
import { connection } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export default async function NotificationsPage() {
  await connection();
  const session = await getServerSession(authOptions);
  const user = session?.user as any;

  if (!user) return <div className="p-8">Please login.</div>;

  const db = getDb();
  const notifications = await db.orm.public.Notification
    .where({ userId: user.id })
    .orderBy((n) => n.createdAt.desc())
    .all();

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold text-gray-800 mb-6">Notifications</h1>
      {notifications.length === 0 ? (
        <div className="bg-white rounded-lg shadow p-8 text-center">
          <p className="text-gray-500">Wala pang notifications.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {notifications.map((n) => (
            <div
              key={n.id}
              className={`border rounded-lg p-4 ${n.read ? "bg-white" : "bg-blue-50 border-blue-300"}`}
            >
              <p className="font-semibold text-gray-800">{n.title}</p>
              <p className="text-gray-600 text-sm mt-1">{n.message}</p>
              <p className="text-gray-400 text-xs mt-2">{new Date(n.createdAt).toLocaleString()}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}