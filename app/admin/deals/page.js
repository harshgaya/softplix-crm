"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api, money, dateOnly } from "@/lib/client";
import { BILLING_LABELS } from "@/lib/constants";

export default function DealsPage() {
  const router = useRouter();
  const [deals, setDeals] = useState([]);
  const [err, setErr] = useState("");

  useEffect(() => {
    api("/api/deals").then(setDeals).catch((e) => setErr(e.message));
  }, []);

  const total = deals.filter((d) => d.status === "active").reduce((s, d) => s + d.amount, 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-3xl font-semibold">Deals</h1>
        <div className="text-right">
          <div className="text-xs uppercase tracking-wide text-moss-500">Active revenue</div>
          <div className="font-display text-2xl font-semibold text-moss-700">{money(total)}</div>
        </div>
      </div>
      {err && <p className="text-rose-600">{err}</p>}
      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-moss-50 text-left text-xs uppercase tracking-wide text-moss-600">
            <tr>
              <th className="px-4 py-3">Lead</th>
              <th className="px-4 py-3">Plan</th>
              <th className="px-4 py-3">Billing</th>
              <th className="px-4 py-3">Amount</th>
              <th className="px-4 py-3">Start</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {deals.map((d) => (
              <tr key={d.id} className="border-t border-moss-50 cursor-pointer hover:bg-moss-50/50" onClick={() => router.push(`/admin/leads/${d.lead.id}`)}>
                <td className="px-4 py-3">{d.lead.teacherName} <span className="text-moss-500">- {d.lead.coachingName}</span></td>
                <td className="px-4 py-3">{d.plan?.name || "Custom"}</td>
                <td className="px-4 py-3">{BILLING_LABELS[d.billingCycle]}</td>
                <td className="px-4 py-3 font-medium">{money(d.amount)}</td>
                <td className="px-4 py-3">{dateOnly(d.startDate)}</td>
                <td className="px-4 py-3 capitalize">{d.status}</td>
              </tr>
            ))}
            {deals.length === 0 && <tr><td colSpan={6} className="px-4 py-10 text-center text-moss-500">No deals yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
