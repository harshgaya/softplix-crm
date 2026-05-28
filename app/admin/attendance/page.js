"use client";

import { useEffect, useState } from "react";
import { api, when } from "@/lib/client";

function fmtTime(d) {
  if (!d) return "-";
  return new Date(d).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
}

function duration(a, b) {
  if (!a || !b) return "-";
  const ms = new Date(b) - new Date(a);
  const mins = Math.round(ms / 60000);
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

export default function AttendancePage() {
  const [records, setRecords] = useState([]);
  const [err, setErr] = useState("");

  useEffect(() => {
    api("/api/attendance")
      .then((d) => setRecords(d.records || []))
      .catch((e) => setErr(e.message));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-semibold">Attendance</h1>
        <p className="text-sm text-moss-600">Check-in and check-out activity across the team.</p>
      </div>

      {err && <div className="rounded-xl bg-rose-50 px-4 py-2 text-sm text-rose-700">{err}</div>}

      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-moss-50 text-left text-xs uppercase tracking-wide text-moss-600">
            <tr>
              <th className="px-4 py-3">Member</th>
              <th className="px-4 py-3">Day</th>
              <th className="px-4 py-3">Check in</th>
              <th className="px-4 py-3">Check out</th>
              <th className="px-4 py-3">Duration</th>
            </tr>
          </thead>
          <tbody>
            {records.map((r) => (
              <tr key={r.id} className="border-t border-moss-50">
                <td className="px-4 py-3">
                  <div className="font-medium">{r.user?.name}</div>
                  <div className="text-xs capitalize text-moss-500">{r.user?.role}</div>
                </td>
                <td className="px-4 py-3 text-moss-600">{r.day}</td>
                <td className="px-4 py-3">{fmtTime(r.checkInAt)}</td>
                <td className="px-4 py-3">
                  {r.checkOutAt ? (
                    fmtTime(r.checkOutAt)
                  ) : (
                    <span className="badge bg-moss-100 text-moss-700">Active</span>
                  )}
                </td>
                <td className="px-4 py-3 text-moss-600">{duration(r.checkInAt, r.checkOutAt)}</td>
              </tr>
            ))}
            {records.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-moss-500">
                  No attendance records yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
