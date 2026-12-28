"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import { useEffect, useState, Suspense } from "react";
import NotificationBell from "@/components/NotificationBell";

function ACLayoutInner({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, status } = useSession();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    } else if (session?.user && (session.user as any).role !== "AC") {
      router.push("/login");
    }
  }, [status, session, router]);

  if (status === "loading") {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  const navItems = [
    { href: "/ac/dashboard", label: "Dashboard", icon: "📊" },
    { href: "/ac/requests", label: "My Requests", icon: "📋" },
    { href: "/ac/requests/new", label: "File Absence", icon: "➕" },
    { href: "/ac/riders", label: "My Riders", icon: "🏍️" },
    { href: "/ac/attendance", label: "Daily Attendance", icon: "🕒" },
  ];

  return (
    <div className="min-h-screen flex bg-gray-100">
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside className={"fixed md:static inset-y-0 left-0 z-50 w-64 bg-slate-900 text-white flex flex-col transform transition-transform duration-200 " + (sidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0")}>
        <div className="p-6 border-b border-slate-700 flex justify-between items-start">
          <div>
            <h1 className="text-lg font-bold">Riders Attendance</h1>
            <p className="text-xs text-slate-400 mt-1">Agency Coordinator</p>
          </div>
          <div className="flex items-center gap-2">
            <NotificationBell />
            <button
              onClick={() => setSidebarOpen(false)}
              className="md:hidden text-white p-1"
            >
              ✕
            </button>
          </div>
        </div>

        <nav className="flex-1 p-4 overflow-y-auto">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={"flex items-center gap-3 px-4 py-3 rounded-lg mb-1 transition-colors " + (isActive ? "bg-blue-600 text-white" : "text-slate-300 hover:bg-slate-800")}
              >
                <span>{item.icon}</span>
                <span className="text-sm font-medium">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-700">
          <div className="mb-3">
            <p className="text-sm font-medium">{session?.user?.name}</p>
            <p className="text-xs text-slate-400">{session?.user?.email}</p>
          </div>
          <button
            onClick={() => signOut({ callbackUrl: "/login" })}
            className="w-full px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 text-sm font-medium"
          >
            Logout
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col">
        <header className="md:hidden bg-slate-900 text-white p-4 flex justify-between items-center">
          <button
            onClick={() => setSidebarOpen(true)}
            className="text-2xl"
          >
            ☰
          </button>
          <h1 className="font-bold">Riders Attendance</h1>
          <NotificationBell />
        </header>

        <main className="flex-1 overflow-auto">{children}</main>
      </div>
    </div>
  );
}

export default function ACLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
      <ACLayoutInner>{children}</ACLayoutInner>
    </Suspense>
  );
}
