import { prisma } from "@/lib/prisma";
import { connection } from "next/server";
import VerifyForm from "./VerifyForm";

export default async function HubAttendanceVerificationPage() {
  await connection();
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const attendances = await prisma.dailyAttendance.findMany({
    where: { date: today },
    include: { rider: true, agency: true },
    orderBy: { agency: { name: "asc" } },
  });
  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold text-gray-800 mb-6">Verify Daily Attendance</h1>
      <p className="text-gray-500 mb-4">Review and verify reports from Agency Coordinators.</p>
      <VerifyForm attendances={attendances} />
    </div>
  );
}
