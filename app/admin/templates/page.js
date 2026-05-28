"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/client";
import {
  TEMPLATE_CHANNELS,
  TEMPLATE_CHANNEL_LABELS,
  TEMPLATE_PLACEHOLDERS,
} from "@/lib/constants";
import { LuPlus, LuTrash2, LuPencil } from "react-icons/lu";

const EMPTY = { name: "", channel: "whatsapp", subject: "", body: "" };

export default function TemplatesPage() {
  const [templates, setTemplates] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [editId, setEditId] = useState(null);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  function load() {
    api("/api/templates").then(setTemplates).catch((e) => setErr(e.message));
  }
  useEffect(load, []);

  async function save() {
    setBusy(true);
    setErr("");
    try {
      if (editId) {
        await api(`/api/templates/${editId}`, { method: "PATCH", body: JSON.stringify(form) });
      } else {
        await api("/api/templates", { method: "POST", body: JSON.stringify(form) });
      }
      setForm(EMPTY);
      setEditId(null);
      load();
    } catch (e) {
      setErr(e.message);
    } finally {
      setBusy(false);
    }
  }

  function edit(t) {
    setEditId(t.id);
    setForm({ name: t.name, channel: t.channel, subject: t.subject || "", body: t.body });
  }

  async function remove(id) {
    if (!confirm("Delete this template?")) return;
    await api(`/api/templates/${id}`, { method: "DELETE" });
    if (editId === id) {
      setEditId(null);
      setForm(EMPTY);
    }
    load();
  }

  function insert(ph) {
    setForm((f) => ({ ...f, body: (f.body || "") + ph }));
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-semibold">Templates</h1>
        <p className="text-sm text-moss-600">
          Reusable WhatsApp, email, and call scripts. Reps pick these from a lead.
        </p>
      </div>

      {err && <div className="rounded-xl bg-rose-50 px-4 py-2 text-sm text-rose-700">{err}</div>}

      <div className="card p-5">
        <h2 className="mb-4 font-display text-lg font-semibold">
          {editId ? "Edit template" : "New template"}
        </h2>
        <div className="grid gap-4 lg:grid-cols-2">
          <div>
            <label className="label">Name</label>
            <input
              className="input"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </div>
          <div>
            <label className="label">Channel</label>
            <select
              className="input"
              value={form.channel}
              onChange={(e) => setForm({ ...form, channel: e.target.value })}
            >
              {TEMPLATE_CHANNELS.map((c) => (
                <option key={c} value={c}>
                  {TEMPLATE_CHANNEL_LABELS[c]}
                </option>
              ))}
            </select>
          </div>
        </div>
        {form.channel === "email" && (
          <div className="mt-4">
            <label className="label">Subject</label>
            <input
              className="input"
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
            />
          </div>
        )}
        <div className="mt-4">
          <label className="label">Body</label>
          <textarea
            className="input min-h-[120px]"
            value={form.body}
            onChange={(e) => setForm({ ...form, body: e.target.value })}
          />
          <div className="mt-2 flex flex-wrap gap-2">
            {TEMPLATE_PLACEHOLDERS.map((p) => (
              <button
                key={p}
                onClick={() => insert(p)}
                className="rounded-lg bg-moss-50 px-2 py-1 text-xs text-moss-700 hover:bg-moss-100"
              >
                {p}
              </button>
            ))}
          </div>
        </div>
        <div className="mt-4 flex gap-2">
          <button className="btn-primary" onClick={save} disabled={busy}>
            {busy ? "Saving..." : editId ? "Update" : "Add template"}
          </button>
          {editId && (
            <button
              className="btn-ghost"
              onClick={() => {
                setEditId(null);
                setForm(EMPTY);
              }}
            >
              Cancel
            </button>
          )}
        </div>
      </div>

      <div className="space-y-3">
        {templates.map((t) => (
          <div key={t.id} className="card flex items-start justify-between gap-4 p-4">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-medium">{t.name}</span>
                <span className="badge bg-moss-100 text-moss-700">
                  {TEMPLATE_CHANNEL_LABELS[t.channel]}
                </span>
              </div>
              {t.subject && <div className="text-sm text-moss-600">Subject: {t.subject}</div>}
              <p className="mt-1 whitespace-pre-wrap text-sm text-moss-600">{t.body}</p>
            </div>
            <div className="flex shrink-0 gap-2">
              <button className="btn-ghost py-1.5" onClick={() => edit(t)}>
                <LuPencil className="h-4 w-4" />
              </button>
              <button className="btn-danger py-1.5" onClick={() => remove(t.id)}>
                <LuTrash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
        {templates.length === 0 && (
          <p className="text-sm text-moss-500">No templates yet. Add one above.</p>
        )}
      </div>
    </div>
  );
}
