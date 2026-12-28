import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const dateParam = searchParams.get("date");
  const agencyIdParam = searchParams.get("agencyId");

  const date = dateParam ? new Date(dateParam) : new Date();
  date.setHours(0, 0, 0, 0);
  const nextDay = new Date(date);
  nextDay.setDate(nextDay.getDate() + 1);

  const where: any = { date: { gte: date, lt: nextDay } };
  if (agencyIdParam) where.agencyId = agencyIdParam;

  const attendances = await prisma.dailyAttendance.findMany({
    where,
    include: { rider: true, agency: true },
    orderBy: { rider: { riderCode: "asc" } },
  });

  return NextResponse.json(attendances);
}

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    const user = session?.user as any;

    if (!user || user.role !== "AC" || !user.agencyId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { date, records } = body;

    const dateObj = new Date(date);
    dateObj.setHours(0, 0, 0, 0);

    for (const rec of records) {
      await prisma.dailyAttendance.upsert({
        where: { date_riderId: { date: dateObj, riderId: rec.riderId } },
        update: {
          reportedStatus: rec.status,
          reportedRemarks: rec.remarks || null,
          reportedBy: user.id,
          reportedAt: new Date(),
        },
        create: {
          date: dateObj,
          riderId: rec.riderId,
          agencyId: user.agencyId,
          reportedBy: user.id,
          reportedStatus: rec.status,
          reportedRemarks: rec.remarks || null,
        },
      });
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
