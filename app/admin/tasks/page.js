"use client";
import { useEffect, useState } from "react";
import { api, when } from "@/lib/client";

export default function TasksPage() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [dueAt, setDueAt] = useState("");
  const [err, setErr] = useState("");

  function load() {
    api("/api/tasks").then(setTasks).catch((e) => setErr(e.message));
  }
  useEffect(load, []);

  async function add() {
    if (!title.trim()) return;
    await api("/api/tasks", { method: "POST", body: JSON.stringify({ title, dueAt: dueAt || null }) });
    setTitle(""); setDueAt(""); load();
  }
  async function toggle(t) {
    await api(`/api/tasks/${t.id}`, { method: "PATCH", body: JSON.stringify({ status: t.status === "open" ? "done" : "open" }) });
    load();
  }

  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl font-semibold">Tasks</h1>
      {err && <p className="text-rose-600">{err}</p>}
      <div className="card flex flex-wrap gap-2 p-4">
        <input className="input flex-1 min-w-[200px]" placeholder="New task" value={title} onChange={(e) => setTitle(e.target.value)} />
        <input type="datetime-local" className="input w-auto" value={dueAt} onChange={(e) => setDueAt(e.target.value)} />
        <button className="btn-primary" onClick={add}>Add</button>
      </div>
      <div className="card divide-y divide-moss-50">
        {tasks.map((t) => (
          <div key={t.id} className="flex items-center gap-3 px-4 py-3 text-sm">
            <input type="checkbox" checked={t.status === "done"} onChange={() => toggle(t)} className="h-4 w-4 accent-moss-600" />
            <span className={t.status === "done" ? "flex-1 text-moss-400 line-through" : "flex-1"}>{t.title}</span>
            {t.lead && <span className="text-moss-500">{t.lead.teacherName}</span>}
            <span className="text-moss-600">{t.dueAt ? when(t.dueAt) : ""}</span>
          </div>
        ))}
        {tasks.length === 0 && <div className="px-4 py-10 text-center text-moss-500">No tasks.</div>}
      </div>
    </div>
  );
}
