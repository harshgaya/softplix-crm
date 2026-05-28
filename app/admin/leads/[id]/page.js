"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import { api, when, money, fmtBytes } from "@/lib/client";
import {
  STAGES,
  STAGE_LABELS,
  STAGE_COLORS,
  SOURCE_LABELS,
  BILLING_CYCLES,
  BILLING_LABELS,
  DOCUMENT_TYPES,
  DOCUMENT_LABELS,
  TEMPLATE_CHANNEL_LABELS,
  fillTemplate,
} from "@/lib/constants";
import {
  LuPhone,
  LuMessageCircle,
  LuTrash2,
  LuArrowLeft,
  LuMail,
  LuFileText,
  LuUpload,
  LuDownload,
  LuCopy,
} from "react-icons/lu";

export default function LeadDetail() {
  const { id } = useParams();
  const router = useRouter();
  const [lead, setLead] = useState(null);
  const [plans, setPlans] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [note, setNote] = useState("");
  const [err, setErr] = useState("");
  const [showDeal, setShowDeal] = useState(false);
  const [showDemo, setShowDemo] = useState(false);
  const [showTask, setShowTask] = useState(false);
  const [tplChannel, setTplChannel] = useState(null);
  const [deal, setDeal] = useState({ planId: "", amount: 0, billingCycle: "monthly" });
  const [demo, setDemo] = useState({ scheduledAt: "", mode: "online" });
  const [task, setTask] = useState({ title: "", dueAt: "" });
  const [docType, setDocType] = useState("proposal");
  const [uploading, setUploading] = useState(false);

  const load = useCallback(async () => {
    const data = await api(`/api/leads/${id}`);
    setLead(data);
  }, [id]);

  useEffect(() => {
    load().catch((e) => setErr(e.message));
    api("/api/plans").then(setPlans).catch(() => {});
    api("/api/templates").then(setTemplates).catch(() => {});
  }, [load]);

  async function changeStage(stage) {
    await api(`/api/leads/${id}/stage`, { method: "PATCH", body: JSON.stringify({ stage }) });
    load();
  }

  async function addNote() {
    if (!note.trim()) return;
    await api(`/api/leads/${id}/note`, { method: "POST", body: JSON.stringify({ message: note }) });
    setNote("");
    load();
  }

  async function saveDeal() {
    await api("/api/deals", { method: "POST", body: JSON.stringify({ ...deal, leadId: id }) });
    setShowDeal(false);
    load();
  }

  async function saveDemo() {
    await api("/api/demos", { method: "POST", body: JSON.stringify({ ...demo, leadId: id }) });
    setShowDemo(false);
    setDemo({ scheduledAt: "", mode: "online" });
    load();
  }

  async function saveTask() {
    await api("/api/tasks", { method: "POST", body: JSON.stringify({ ...task, leadId: id }) });
    setShowTask(false);
    setTask({ title: "", dueAt: "" });
    load();
  }

  async function remove() {
    if (!confirm("Delete this lead permanently?")) return;
    await api(`/api/leads/${id}`, { method: "DELETE" });
    router.push("/admin/leads");
  }

  async function uploadDoc(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setErr("");
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("type", docType);
      const res = await fetch(`/api/leads/${id}/documents`, { method: "POST", body: fd });
      const json = await res.json();
      if (!res.ok || json.ok === false) throw new Error(json.error || "Upload failed");
      load();
    } catch (e2) {
      setErr(e2.message);
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  async function openDoc(docId) {
    try {
      const { url } = await api(`/api/documents/${docId}`);
      window.open(url, "_blank", "noreferrer");
    } catch (e) {
      setErr(e.message);
    }
  }

  async function deleteDoc(docId) {
    if (!confirm("Delete this document?")) return;
    await api(`/api/documents/${docId}`, { method: "DELETE" });
    load();
  }

  function tplVars() {
    return {
      teacherName: lead.teacherName,
      coachingName: lead.coachingName,
      city: lead.city || "",
      numStudents: lead.numStudents,
      repName: lead.assignedTo?.name || "",
      company: "Softplix",
    };
  }

  function useTemplate(t) {
    const body = fillTemplate(t.body, tplVars());
    const phone = lead.mobile.replace(/\D/g, "");
    if (t.channel === "whatsapp") {
      window.open(`https://wa.me/${phone}?text=${encodeURIComponent(body)}`, "_blank", "noreferrer");
    } else if (t.channel === "email") {
      const subject = fillTemplate(t.subject || "", tplVars());
      window.location.href = `mailto:${lead.email || ""}?subject=${encodeURIComponent(
        subject
      )}&body=${encodeURIComponent(body)}`;
    } else {
      navigator.clipboard?.writeText(body).catch(() => {});
      alert("Call script copied to clipboard:\n\n" + body);
    }
    setTplChannel(null);
  }

  if (err && !lead) return <p className="text-rose-600">{err}</p>;
  if (!lead) return <p className="text-moss-500">Loading...</p>;

  const phones = [
    { label: "Primary", value: lead.mobile },
    { label: "Secondary", value: lead.secondaryMobile },
    { label: "Alternate", value: lead.altMobile },
  ].filter((p) => p.value);

  const channelTemplates = templates.filter((t) => t.channel === tplChannel);

  return (
    <div className="space-y-6">
      <button onClick={() => router.push("/admin/leads")} className="inline-flex items-center gap-1 text-sm text-moss-600 hover:underline">
        <LuArrowLeft className="h-4 w-4" /> Back to leads
      </button>

      {err && <div className="rounded-xl bg-rose-50 px-4 py-2 text-sm text-rose-700">{err}</div>}

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold">{lead.teacherName}</h1>
          <p className="text-moss-600">{lead.coachingName}</p>
          <div className="mt-2 flex flex-wrap gap-2 text-sm text-moss-600">
            <span>{lead.numStudents} students</span>
            <span>-</span>
            <span>{[lead.area, lead.city].filter(Boolean).join(", ") || "No location"}</span>
            <span>-</span>
            <span>{SOURCE_LABELS[lead.source]}</span>
          </div>
          <div className="mt-2 flex flex-wrap gap-3 text-sm">
            {phones.map((p) => (
              <a key={p.label} href={`tel:${p.value}`} className="text-moss-700 hover:underline">
                {p.label}: {p.value}
              </a>
            ))}
            {lead.email && (
              <a href={`mailto:${lead.email}`} className="text-moss-700 hover:underline">
                {lead.email}
              </a>
            )}
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <a href={`tel:${lead.mobile}`} className="btn-ghost"><LuPhone className="h-4 w-4" /> Call</a>
          <button className="btn-ghost" onClick={() => setTplChannel("whatsapp")}>
            <LuMessageCircle className="h-4 w-4" /> WhatsApp
          </button>
          <button className="btn-ghost" onClick={() => setTplChannel("email")} disabled={!lead.email}>
            <LuMail className="h-4 w-4" /> Email
          </button>
          <button className="btn-ghost" onClick={() => setTplChannel("call")}>
            <LuFileText className="h-4 w-4" /> Call script
          </button>
          <button onClick={remove} className="btn-danger"><LuTrash2 className="h-4 w-4" /></button>
        </div>
      </div>

      <div className="card p-5">
        <div className="mb-3 text-sm font-semibold text-moss-700">Stage</div>
        <div className="flex flex-wrap gap-2">
          {STAGES.map((s) => (
            <button
              key={s}
              onClick={() => changeStage(s)}
              className={`badge cursor-pointer border ${
                lead.stage === s ? STAGE_COLORS[s] + " ring-2 ring-moss-400" : "border-moss-200 bg-white text-moss-600 hover:bg-moss-50"
              }`}
            >
              {STAGE_LABELS[s]}
            </button>
          ))}
        </div>
        {lead.stage !== "onboarded" && (
          <button className="btn-primary mt-4" onClick={() => setShowDeal(true)}>
            Convert - record deal
          </button>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold">Demos</h2>
            <button className="btn-ghost py-1.5" onClick={() => setShowDemo(true)}>Schedule</button>
          </div>
          <ul className="space-y-2 text-sm">
            {lead.demos.map((d) => (
              <li key={d.id} className="flex items-center justify-between rounded-lg bg-moss-50 px-3 py-2">
                <span>{when(d.scheduledAt)} - {d.mode}</span>
                <span className="capitalize text-moss-600">{d.status}</span>
              </li>
            ))}
            {lead.demos.length === 0 && <p className="text-moss-500">No demos yet.</p>}
          </ul>
        </div>

        <div className="card p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold">Tasks</h2>
            <button className="btn-ghost py-1.5" onClick={() => setShowTask(true)}>Add task</button>
          </div>
          <ul className="space-y-2 text-sm">
            {lead.tasks.map((t) => (
              <li key={t.id} className="flex items-center justify-between rounded-lg bg-moss-50 px-3 py-2">
                <span>{t.title}</span>
                <span className="text-moss-600">{t.dueAt ? when(t.dueAt) : "-"}</span>
              </li>
            ))}
            {lead.tasks.length === 0 && <p className="text-moss-500">No tasks yet.</p>}
          </ul>
        </div>
      </div>

      <div className="card p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-lg font-semibold">Documents</h2>
          <div className="flex items-center gap-2">
            <select className="input w-auto py-1.5" value={docType} onChange={(e) => setDocType(e.target.value)}>
              {DOCUMENT_TYPES.map((t) => (
                <option key={t} value={t}>{DOCUMENT_LABELS[t]}</option>
              ))}
            </select>
            <label className="btn-ghost cursor-pointer py-1.5">
              <LuUpload className="h-4 w-4" /> {uploading ? "Uploading..." : "Upload"}
              <input type="file" className="hidden" onChange={uploadDoc} disabled={uploading} />
            </label>
          </div>
        </div>
        <ul className="space-y-2 text-sm">
          {(lead.documents || []).map((d) => (
            <li key={d.id} className="flex items-center justify-between rounded-lg bg-moss-50 px-3 py-2">
              <div className="min-w-0">
                <div className="truncate font-medium">{d.name}</div>
                <div className="text-xs text-moss-500">
                  {DOCUMENT_LABELS[d.type]} - {fmtBytes(d.size)} - {d.uploadedBy?.name || "System"}
                </div>
              </div>
              <div className="flex shrink-0 gap-2">
                <button className="btn-ghost py-1.5" onClick={() => openDoc(d.id)}><LuDownload className="h-4 w-4" /></button>
                <button className="btn-danger py-1.5" onClick={() => deleteDoc(d.id)}><LuTrash2 className="h-4 w-4" /></button>
              </div>
            </li>
          ))}
          {(!lead.documents || lead.documents.length === 0) && <p className="text-moss-500">No documents yet.</p>}
        </ul>
      </div>

      {lead.deals.length > 0 && (
        <div className="card p-5">
          <h2 className="mb-3 font-display text-lg font-semibold">Deals</h2>
          <ul className="space-y-2 text-sm">
            {lead.deals.map((d) => (
              <li key={d.id} className="flex items-center justify-between rounded-lg bg-moss-50 px-3 py-2">
                <span>{d.plan?.name || "Custom"} - {BILLING_LABELS[d.billingCycle]}</span>
                <span className="font-medium text-moss-700">{money(d.amount)}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="card p-5">
        <h2 className="mb-3 font-display text-lg font-semibold">Activity</h2>
        <div className="mb-4 flex gap-2">
          <input
            className="input"
            placeholder="Add a note..."
            value={note}
            onChange={(e) => setNote(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addNote()}
          />
          <button className="btn-primary" onClick={addNote}>Add</button>
        </div>
        <ul className="space-y-3">
          {lead.activities.map((a) => (
            <li key={a.id} className="border-l-2 border-moss-200 pl-3 text-sm">
              <div>{a.message}</div>
              <div className="text-xs text-moss-500">
                {a.user?.name || "System"} - {when(a.createdAt)}
              </div>
            </li>
          ))}
        </ul>
      </div>

      {tplChannel && (
        <Modal title={`${TEMPLATE_CHANNEL_LABELS[tplChannel]} templates`} onClose={() => setTplChannel(null)} hideSave>
          {channelTemplates.length === 0 ? (
            <p className="text-sm text-moss-500">
              No {TEMPLATE_CHANNEL_LABELS[tplChannel]} templates yet. A manager can add them under Templates.
            </p>
          ) : (
            <ul className="space-y-2">
              {channelTemplates.map((t) => (
                <li key={t.id} className="rounded-lg border border-moss-100 p-3">
                  <div className="mb-1 font-medium">{t.name}</div>
                  <p className="mb-2 whitespace-pre-wrap text-sm text-moss-600">
                    {fillTemplate(t.body, tplVars())}
                  </p>
                  <button className="btn-primary py-1.5" onClick={() => useTemplate(t)}>
                    {tplChannel === "call" ? <LuCopy className="h-4 w-4" /> : null} Use
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Modal>
      )}

      {showDeal && (
        <Modal title="Record deal" onClose={() => setShowDeal(false)} onSave={saveDeal} saveLabel="Save deal">
          <Field label="Plan">
            <select
              className="input"
              value={deal.planId}
              onChange={(e) => {
                const p = plans.find((x) => x.id === e.target.value);
                setDeal({
                  ...deal,
                  planId: e.target.value,
                  amount: p ? p.price : deal.amount,
                  billingCycle: p ? p.billingCycle : deal.billingCycle,
                });
              }}
            >
              <option value="">Custom (no plan)</option>
              {plans.map((p) => (
                <option key={p.id} value={p.id}>{p.name} - {money(p.price)}</option>
              ))}
            </select>
          </Field>
          <Field label="Amount">
            <input type="number" className="input" value={deal.amount} onChange={(e) => setDeal({ ...deal, amount: e.target.value })} />
          </Field>
          <Field label="Billing cycle">
            <select className="input" value={deal.billingCycle} onChange={(e) => setDeal({ ...deal, billingCycle: e.target.value })}>
              {BILLING_CYCLES.map((b) => (
                <option key={b} value={b}>{BILLING_LABELS[b]}</option>
              ))}
            </select>
          </Field>
        </Modal>
      )}

      {showDemo && (
        <Modal title="Schedule demo" onClose={() => setShowDemo(false)} onSave={saveDemo} saveLabel="Schedule">
          <Field label="Date & time">
            <input type="datetime-local" className="input" value={demo.scheduledAt} onChange={(e) => setDemo({ ...demo, scheduledAt: e.target.value })} />
          </Field>
          <Field label="Mode">
            <select className="input" value={demo.mode} onChange={(e) => setDemo({ ...demo, mode: e.target.value })}>
              <option value="online">Online</option>
              <option value="offline">Offline</option>
            </select>
          </Field>
        </Modal>
      )}

      {showTask && (
        <Modal title="Add task" onClose={() => setShowTask(false)} onSave={saveTask} saveLabel="Add task">
          <Field label="Title">
            <input className="input" value={task.title} onChange={(e) => setTask({ ...task, title: e.target.value })} />
          </Field>
          <Field label="Due">
            <input type="datetime-local" className="input" value={task.dueAt} onChange={(e) => setTask({ ...task, dueAt: e.target.value })} />
          </Field>
        </Modal>
      )}
    </div>
  );
}

function Field({ label, children }) {
  return (
    <div className="mb-4">
      <label className="label">{label}</label>
      {children}
    </div>
  );
}

function Modal({ title, children, onClose, onSave, saveLabel, hideSave }) {
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/40 p-4">
      <div className="card max-h-[90vh] w-full max-w-md overflow-y-auto p-6">
        <h2 className="mb-4 font-display text-xl font-semibold">{title}</h2>
        {children}
        <div className="mt-4 flex justify-end gap-2">
          <button className="btn-ghost" onClick={onClose}>{hideSave ? "Close" : "Cancel"}</button>
          {!hideSave && <button className="btn-primary" onClick={onSave}>{saveLabel}</button>}
        </div>
      </div>
    </div>
  );
}
