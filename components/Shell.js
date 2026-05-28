"use client";

import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { useState } from "react";
import {
  LuLayoutDashboard,
  LuUsers,
  LuCalendarClock,
  LuListTodo,
  LuHeartHandshake,
  LuBarChart3,
  LuUserCog,
  LuSettings,
  LuLogOut,
  LuMenu,
  LuX,
  LuMessageSquare,
  LuClock,
} from "react-icons/lu";
import PushManager from "@/components/PushManager";
import CheckInOut from "@/components/CheckInOut";

const NAV = [
  { href: "/admin/dashboard", label: "Dashboard", icon: LuLayoutDashboard, roles: ["admin", "manager", "rep"] },
  { href: "/admin/leads", label: "Leads", icon: LuUsers, roles: ["admin", "manager", "rep"] },
  { href: "/admin/demos", label: "Demos", icon: LuCalendarClock, roles: ["admin", "manager", "rep"] },
  { href: "/admin/tasks", label: "Tasks", icon: LuListTodo, roles: ["admin", "manager", "rep"] },
  { href: "/admin/deals", label: "Deals", icon: LuHeartHandshake, roles: ["admin", "manager", "rep"] },
  { href: "/admin/templates", label: "Templates", icon: LuMessageSquare, roles: ["admin", "manager"] },
  { href: "/admin/reports", label: "Reports", icon: LuBarChart3, roles: ["admin", "manager"] },
  { href: "/admin/attendance", label: "Attendance", icon: LuClock, roles: ["admin", "manager"] },
  { href: "/admin/users", label: "Team", icon: LuUserCog, roles: ["admin"] },
  { href: "/admin/settings", label: "Settings", icon: LuSettings, roles: ["admin"] },
];

export default function Shell({ user, children }) {
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.replace("/login");
  }

  const nav = NAV.filter((n) => n.roles.includes(user.role));

  return (
    <div className="min-h-screen lg:flex">
      <aside
        className={`${
          open ? "translate-x-0" : "-translate-x-full"
        } fixed inset-y-0 left-0 z-30 w-64 transform border-r border-moss-100 bg-moss-900 text-moss-50 transition-transform lg:static lg:translate-x-0`}
      >
        <div className="flex items-center justify-between px-6 py-6">
          <div>
            <div className="font-display text-2xl font-semibold tracking-tight text-white">
              Softplix
            </div>
            <div className="text-xs uppercase tracking-[0.2em] text-moss-300">Sales CRM</div>
          </div>
          <button className="lg:hidden" onClick={() => setOpen(false)}>
            <LuX className="h-5 w-5" />
          </button>
        </div>
        <nav className="mt-2 space-y-1 px-3 pb-44">
          {nav.map((n) => {
            const Icon = n.icon;
            const active = pathname.startsWith(n.href);
            return (
              <Link
                key={n.href}
                href={n.href}
                onClick={() => setOpen(false)}
                className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm transition ${
                  active ? "bg-moss-600 text-white" : "text-moss-100 hover:bg-moss-800"
                }`}
              >
                <Icon className="h-[18px] w-[18px]" />
                {n.label}
              </Link>
            );
          })}
        </nav>
        <div className="absolute inset-x-0 bottom-0 border-t border-moss-800 p-4">
          <CheckInOut />
          <PushManager />
          <div className="mb-3 mt-2 px-2">
            <div className="text-sm font-medium text-white">{user.name}</div>
            <div className="text-xs capitalize text-moss-300">{user.role}</div>
          </div>
          <button
            onClick={logout}
            className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm text-moss-100 hover:bg-moss-800"
          >
            <LuLogOut className="h-4 w-4" /> Logout
          </button>
        </div>
      </aside>

      {open && (
        <div className="fixed inset-0 z-20 bg-black/30 lg:hidden" onClick={() => setOpen(false)} />
      )}

      <div className="flex-1">
        <header className="sticky top-0 z-10 flex items-center gap-3 border-b border-moss-100 bg-paper/80 px-5 py-3.5 backdrop-blur lg:hidden">
          <button onClick={() => setOpen(true)}>
            <LuMenu className="h-6 w-6 text-moss-800" />
          </button>
          <span className="font-display text-lg font-semibold">Softplix CRM</span>
        </header>
        <main className="mx-auto max-w-7xl px-5 py-8 lg:px-10">{children}</main>
      </div>
    </div>
  );
}
