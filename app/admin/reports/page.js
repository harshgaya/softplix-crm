"use client";
import { useEffect, useState } from "react";
import { api, money } from "@/lib/client";
import { STAGE_LABELS, SOURCE_LABELS } from "@/lib/constants";

export default function ReportsPage() {
  const [r, setR] = useState(null);
  const [err, setErr] = useState("");
  useEffect(() => {
    api("/api/reports").then(setR).catch((e) => setErr(e.message));
  }, []);
  if (err) return <p className="text-rose-600">{err}</p>;
  if (!r) return <p className="text-moss-500">Loading...</p>;

  const maxStage = Math.max(1, ...r.byStage.map((s) => s.count));

  return (
    <div className="space-y-8">
      <h1 className="font-display text-3xl font-semibold">Reports</h1>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card p-6">
          <h2 className="mb-4 font-display text-lg font-semibold">Funnel by stage</h2>
          <div className="space-y-2">
            {r.byStage.map((s) => (
              <div key={s.stage}>
                <div className="mb-1 flex justify-between text-sm">
                  <span>{STAGE_LABELS[s.stage]}</span>
                  <span className="text-moss-600">{s.count}</span>
                </div>
                <div className="h-2 rounded-full bg-moss-100">
                  <div className="h-2 rounded-full bg-moss-500" style={{ width: `${(s.count / maxStage) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card p-6">
          <h2 className="mb-4 font-display text-lg font-semibold">Leads by source</h2>
          <ul className="space-y-2 text-sm">
            {r.bySource.map((s) => (
              <li key={s.source} className="flex justify-between">
                <span>{SOURCE_LABELS[s.source]}</span>
                <span className="font-medium">{s.count}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="card p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold">Rep performance</h2>
          <div className="text-sm text-moss-600">Total revenue: <span className="font-semibold text-moss-700">{money(r.totalRevenue)}</span></div>
        </div>
        <table className="w-full text-sm">
          <thead className="text-left text-xs uppercase tracking-wide text-moss-500">
            <tr><th className="py-2">Rep</th><th className="py-2">Leads</th><th className="py-2">Revenue</th></tr>
          </thead>
          <tbody>
            {r.reps.map((rep) => (
              <tr key={rep.id} className="border-t border-moss-50">
                <td className="py-2.5">{rep.name}</td>
                <td className="py-2.5">{rep.leads}</td>
                <td className="py-2.5 font-medium">{money(rep.revenue)}</td>
              </tr>
            ))}
            {r.reps.length === 0 && <tr><td colSpan={3} className="py-6 text-center text-moss-500">No reps yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
