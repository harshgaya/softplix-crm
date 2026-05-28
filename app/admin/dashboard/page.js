"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api, money, when } from "@/lib/client";
import { STAGE_LABELS, STAGE_COLORS } from "@/lib/constants";
import { LuUsers, LuTrendingUp, LuHeartHandshake, LuSparkles } from "react-icons/lu";

export default function Dashboard() {
  const [d, setD] = useState(null);
  const [err, setErr] = useState("");

  useEffect(() => {
    api("/api/dashboard").then(setD).catch((e) => setErr(e.message));
  }, []);

  if (err) return <p className="text-rose-600">{err}</p>;
  if (!d) return <p className="text-moss-500">Loading...</p>;

  const stats = [
    { label: "Total Leads", value: d.total, icon: LuUsers },
    { label: "Open Pipeline", value: d.open, icon: LuTrendingUp },
    { label: "Onboarded", value: d.won, icon: LuHeartHandshake },
    { label: "New This Week", value: d.newThisWeek, icon: LuSparkles },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-semibold">Dashboard</h1>
        <p className="text-sm text-moss-600">Your sales pipeline at a glance.</p>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <div key={s.label} className="card p-5">
              <Icon className="mb-3 h-6 w-6 text-moss-500" />
              <div className="font-display text-3xl font-semibold">{s.value}</div>
              <div className="text-sm text-moss-600">{s.label}</div>
            </div>
          );
        })}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="card p-5">
          <div className="text-sm text-moss-600">Active Revenue</div>
          <div className="mt-1 font-display text-3xl font-semibold text-moss-700">
            {money(d.revenue)}
          </div>
        </div>
        <div className="card p-5">
          <div className="text-sm text-moss-600">Conversion Rate</div>
          <div className="mt-1 font-display text-3xl font-semibold text-moss-700">
            {d.conversion}%
          </div>
        </div>
        <div className="card p-5">
          <div className="text-sm text-moss-600">Open Tasks</div>
          <div className="mt-1 font-display text-3xl font-semibold text-moss-700">
            {d.openTasks.length}
          </div>
        </div>
      </div>

      <div className="card p-6">
        <h2 className="mb-4 font-display text-xl font-semibold">Pipeline by stage</h2>
        <div className="flex flex-wrap gap-2">
          {d.stageGroups.map((g) => (
            <span key={g.stage} className={`badge ${STAGE_COLORS[g.stage]}`}>
              {STAGE_LABELS[g.stage]} - {g.count}
            </span>
          ))}
          {d.stageGroups.length === 0 && <p className="text-sm text-moss-500">No leads yet.</p>}
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="card p-6">
          <h2 className="mb-4 font-display text-xl font-semibold">Upcoming demos</h2>
          <ul className="space-y-3">
            {d.upcomingDemos.map((dm) => (
              <li key={dm.id} className="flex items-center justify-between text-sm">
                <span>
                  <span className="font-medium">{dm.lead.teacherName}</span>
                  <span className="text-moss-500"> - {dm.lead.coachingName}</span>
                </span>
                <span className="text-moss-600">{when(dm.scheduledAt)}</span>
              </li>
            ))}
            {d.upcomingDemos.length === 0 && (
              <p className="text-sm text-moss-500">No upcoming demos.</p>
            )}
          </ul>
        </div>
        <div className="card p-6">
          <h2 className="mb-4 font-display text-xl font-semibold">Open tasks</h2>
          <ul className="space-y-3">
            {d.openTasks.map((t) => (
              <li key={t.id} className="flex items-center justify-between text-sm">
                <span className="font-medium">{t.title}</span>
                <span className="text-moss-600">{t.dueAt ? when(t.dueAt) : "No due date"}</span>
              </li>
            ))}
            {d.openTasks.length === 0 && <p className="text-sm text-moss-500">No open tasks.</p>}
          </ul>
        </div>
      </div>

      <Link href="/admin/leads" className="btn-primary inline-flex">
        Go to leads
      </Link>
    </div>
  );
}
