import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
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

    const attendance = await prisma.dailyAttendance.findUnique({
      where: { id: attendanceId },
      include: { rider: true },
    });

    if (!attendance) {
      return NextResponse.json({ error: "Attendance not found" }, { status: 404 });
    }

    const updated = await prisma.dailyAttendance.update({
      where: { id: attendanceId },
      data: {
        verifiedBy: user.id,
        verifiedStatus: status,
        verifiedAt: new Date(),
        verificationRemarks: remarks || null,
      },
    });

    await prisma.notification.create({
      data: {
        userId: attendance.reportedBy,
        title: status === "VERIFIED" ? "ATTENDANCE VERIFIED" : "ATTENDANCE DISPUTED",
        message:
          status === "VERIFIED"
            ? `Your attendance report for ${attendance.rider.riderCode} — ${attendance.rider.name} has been VERIFIED by Hub Management.`
            : `Your attendance report for ${attendance.rider.riderCode} — ${attendance.rider.name} has been DISPUTED by Hub Management. Remarks: ${remarks || "—"}.`,
      },
    });

    return NextResponse.json(updated);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}