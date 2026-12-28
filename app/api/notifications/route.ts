import { NextResponse } from "next/server";
import { getDb } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function GET() {
  const session = await getServerSession(authOptions);
  const user = session?.user as any;
  if (!user) return NextResponse.json({ notifications: [], unreadCount: 0 });

  const db = getDb();
  const notifications = await db.orm.public.Notification
    .where({ userId: user.id })
    .orderBy((n) => n.createdAt.desc())
    .limit(50)
    .all();

  const unreadCount = notifications.filter((n) => !n.read).length;
  return NextResponse.json({ notifications, unreadCount });
}

export async function PATCH(req: Request) {
  const session = await getServerSession(authOptions);
  const user = session?.user as any;
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const { notificationId, markAll } = body;

  const db = getDb();
  if (markAll) {
    await db.orm.public.Notification
      .where({ userId: user.id, read: false })
      .updateAll({ read: true });
    return NextResponse.json({ success: true });
  }

  if (notificationId) {
    await db.orm.public.Notification
      .where({ id: notificationId })
      .updateFirst({ read: true });
  }

  return NextResponse.json({ success: true });
}