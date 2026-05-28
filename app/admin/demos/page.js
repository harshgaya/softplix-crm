"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api, when } from "@/lib/client";

export default function DemosPage() {
  const router = useRouter();
  const [demos, setDemos] = useState([]);
  const [err, setErr] = useState("");

  function load() {
    api("/api/demos").then(setDemos).catch((e) => setErr(e.message));
  }
  useEffect(load, []);

  async function setStatus(id, status) {
    await api(`/api/demos/${id}`, { method: "PATCH", body: JSON.stringify({ status }) });
    load();
  }

  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl font-semibold">Demos</h1>
      {err && <p className="text-rose-600">{err}</p>}
      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-moss-50 text-left text-xs uppercase tracking-wide text-moss-600">
            <tr>
              <th className="px-4 py-3">When</th>
              <th className="px-4 py-3">Lead</th>
              <th className="px-4 py-3">Mode</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {demos.map((d) => (
              <tr key={d.id} className="border-t border-moss-50">
                <td className="px-4 py-3">{when(d.scheduledAt)}</td>
                <td className="px-4 py-3 cursor-pointer hover:underline" onClick={() => router.push(`/admin/leads/${d.lead.id}`)}>
                  {d.lead.teacherName} <span className="text-moss-500">- {d.lead.coachingName}</span>
                </td>
                <td className="px-4 py-3 capitalize">{d.mode}</td>
                <td className="px-4 py-3 capitalize">{d.status}</td>
                <td className="px-4 py-3 text-right">
                  <select className="input w-auto py-1" value={d.status} onChange={(e) => setStatus(d.id, e.target.value)}>
                    <option value="scheduled">Scheduled</option>
                    <option value="done">Done</option>
                    <option value="no_show">No show</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </td>
              </tr>
            ))}
            {demos.length === 0 && <tr><td colSpan={5} className="px-4 py-10 text-center text-moss-500">No demos.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
