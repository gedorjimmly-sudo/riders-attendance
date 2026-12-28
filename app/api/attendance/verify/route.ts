import { NextResponse } from "next/server";
import { getDb } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    const user = session?.user as any;

    if (!user || user.role !== "HUB_ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { attendanceId, status, remarks } = body;

    const db = getDb();
    const attendance = await db.orm.public.DailyAttendance
      .include("rider")
      .first({ id: attendanceId });

    if (!attendance) {
      return NextResponse.json({ error: "Attendance not found" }, { status: 404 });
    }

    const updated = await db.orm.public.DailyAttendance
      .where({ id: attendanceId })
      .updateFirst({
        verifiedBy: user.id,
        verifiedStatus: status,
        verifiedAt: new Date(),
        verificationRemarks: remarks || null,
      });

    await db.orm.public.Notification.create({
      userId: attendance.reportedBy,
      title: status === "VERIFIED" ? "ATTENDANCE VERIFIED" : "ATTENDANCE DISPUTED",
      message:
        status === "VERIFIED"
          ? `Your attendance report for ${attendance.rider.riderCode} — ${attendance.rider.name} has been VERIFIED by Hub Management.`
          : `Your attendance report for ${attendance.rider.riderCode} — ${attendance.rider.name} has been DISPUTED by Hub Management. Remarks: ${remarks || "—"}.`,
    });

    return NextResponse.json(updated);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}