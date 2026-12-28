import { getDb } from "@/lib/prisma";
import { connection } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import AttendanceForm from "./AttendanceForm";

export default async function ACDailyAttendancePage() {
  await connection();
  const session = await getServerSession(authOptions);
  const agencyId = (session?.user as any)?.agencyId;
  if (!agencyId) return <div className="p-8">No agency assigned.</div>;
  const db = getDb();
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const riders = await db.orm.public.Rider
    .where({ agencyId, active: true })
    .orderBy((r) => r.riderCode.asc())
    .all();
  const existing = await db.orm.public.DailyAttendance
    .where({ agencyId, date: today })
    .all();
  const initialData = riders.map((r) => {
    const found = existing.find((a) => a.riderId === r.id);
    return {
      riderId: r.id,
      riderCode: r.riderCode,
      name: r.name,
      status: found?.reportedStatus || "PRESENT",
      remarks: found?.reportedRemarks || "",
    };
  });
  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold text-gray-800 mb-6">Daily Attendance (Today)</h1>
      <p className="text-gray-500 mb-4">Mark your riders' status. Hub Management will verify.</p>
      <AttendanceForm initialData={initialData} />
    </div>
  );
}
