"use client";
import { useEffect, useState } from "react";
import { api, money } from "@/lib/client";
import { BILLING_CYCLES, BILLING_LABELS } from "@/lib/constants";

export default function SettingsPage() {
  const [s, setS] = useState(null);
  const [plans, setPlans] = useState([]);
  const [plan, setPlan] = useState({ name: "", price: 0, billingCycle: "monthly" });
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  function loadPlans() {
    api("/api/plans").then(setPlans).catch(() => {});
  }
  useEffect(() => {
    api("/api/settings").then(setS).catch((e) => setErr(e.message));
    loadPlans();
  }, []);

  async function saveSettings() {
    setMsg("");
    try { await api("/api/settings", { method: "PUT", body: JSON.stringify(s) }); setMsg("Saved"); }
    catch (e) { setErr(e.message); }
  }
  async function addPlan() {
    try { await api("/api/plans", { method: "POST", body: JSON.stringify(plan) }); setPlan({ name: "", price: 0, billingCycle: "monthly" }); loadPlans(); }
    catch (e) { setErr(e.message); }
  }
  async function delPlan(id) {
    await api(`/api/plans/${id}`, { method: "DELETE" }); loadPlans();
  }

  if (!s) return <p className="text-moss-500">Loading...</p>;

  return (
    <div className="space-y-8">
      <h1 className="font-display text-3xl font-semibold">Settings</h1>
      {err && <p className="text-rose-600">{err}</p>}
      {msg && <p className="text-moss-700">{msg}</p>}

      <div className="card p-6">
        <h2 className="mb-4 font-display text-lg font-semibold">Branding</h2>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Company"><input className="input" value={s.company || ""} onChange={(e) => setS({ ...s, company: e.target.value })} /></Field>
          <Field label="Phone"><input className="input" value={s.phone || ""} onChange={(e) => setS({ ...s, phone: e.target.value })} /></Field>
          <Field label="Email"><input className="input" value={s.email || ""} onChange={(e) => setS({ ...s, email: e.target.value })} /></Field>
          <Field label="WhatsApp"><input className="input" value={s.whatsapp || ""} onChange={(e) => setS({ ...s, whatsapp: e.target.value })} /></Field>
        </div>
        <button className="btn-primary mt-4" onClick={saveSettings}>Save settings</button>
      </div>

      <div className="card p-6">
        <h2 className="mb-4 font-display text-lg font-semibold">Plans</h2>
        <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <input className="input" placeholder="Plan name" value={plan.name} onChange={(e) => setPlan({ ...plan, name: e.target.value })} />
          <input className="input" type="number" placeholder="Price" value={plan.price} onChange={(e) => setPlan({ ...plan, price: e.target.value })} />
          <select className="input" value={plan.billingCycle} onChange={(e) => setPlan({ ...plan, billingCycle: e.target.value })}>
            {BILLING_CYCLES.map((b) => <option key={b} value={b}>{BILLING_LABELS[b]}</option>)}
          </select>
          <button className="btn-primary" onClick={addPlan}>Add plan</button>
        </div>
        <ul className="space-y-2 text-sm">
          {plans.map((p) => (
            <li key={p.id} className="flex items-center justify-between rounded-lg bg-moss-50 px-3 py-2">
              <span>{p.name} - {money(p.price)} / {BILLING_LABELS[p.billingCycle]}</span>
              <button className="btn-danger py-1" onClick={() => delPlan(p.id)}>Delete</button>
            </li>
          ))}
          {plans.length === 0 && <p className="text-moss-500">No plans yet.</p>}
        </ul>
      </div>
    </div>
  );
}

function Field({ label, children }) {
  return <div><label className="label">{label}</label>{children}</div>;
}
