import { NextResponse } from "next/server";
import { getDb } from "@/lib/prisma";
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

  const db = getDb();
  const attendances = await (agencyIdParam
    ? db.orm.public.DailyAttendance
        .where((a) => a.date.gte(date))
        .where((a) => a.date.lt(nextDay))
        .where({ agencyId: agencyIdParam })
    : db.orm.public.DailyAttendance
        .where((a) => a.date.gte(date))
        .where((a) => a.date.lt(nextDay))
  )
    .include("rider")
    .include("agency")
    .orderBy((a) => a.rider.riderCode.asc())
    .all();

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

    const db = getDb();

    for (const rec of records) {
      const existing = await db.orm.public.DailyAttendance
        .where({ date: dateObj, riderId: rec.riderId })
        .first();
      if (existing) {
        await db.orm.public.DailyAttendance
          .where({ date: dateObj, riderId: rec.riderId })
          .updateFirst({
            reportedStatus: rec.status,
            reportedRemarks: rec.remarks || null,
            reportedBy: user.id,
            reportedAt: new Date(),
          });
      } else {
        await db.orm.public.DailyAttendance.create({
          date: dateObj,
          riderId: rec.riderId,
          agencyId: user.agencyId,
          reportedBy: user.id,
          reportedStatus: rec.status,
          reportedRemarks: rec.remarks || null,
        });
      }
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
