import { getDb } from "@/lib/prisma";
import { connection } from "next/server";
import VerifyForm from "./VerifyForm";

export default async function HubAttendanceVerificationPage() {
  await connection();
  const db = getDb();
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const attendances = await db.orm.public.DailyAttendance
    .where({ date: today })
    .include("rider")
    .include("agency")
    .orderBy((a) => a.agency.name.asc())
    .all();
  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold text-gray-800 mb-6">Verify Daily Attendance</h1>
      <p className="text-gray-500 mb-4">Review and verify reports from Agency Coordinators.</p>
      <VerifyForm attendances={attendances} />
    </div>
  );
}
