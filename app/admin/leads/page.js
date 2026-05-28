"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Papa from "papaparse";
import { api } from "@/lib/client";
import {
  STAGES,
  STAGE_LABELS,
  STAGE_COLORS,
  SOURCES,
  SOURCE_LABELS,
  STUDENT_BUCKETS,
} from "@/lib/constants";
import { LuPlus, LuUpload, LuSearch, LuPhone, LuArrowUp, LuArrowDown } from "react-icons/lu";

const EMPTY = {
  teacherName: "",
  coachingName: "",
  mobile: "",
  secondaryMobile: "",
  altMobile: "",
  email: "",
  numStudents: 0,
  city: "",
  area: "",
  source: "manual",
};

const COLUMNS = [
  { key: "teacherName", label: "Teacher / Coaching", sortable: true },
  { key: "mobile", label: "Mobile", sortable: false },
  { key: "numStudents", label: "Students", sortable: true },
  { key: "city", label: "City", sortable: false },
  { key: "source", label: "Source", sortable: false },
  { key: "stage", label: "Stage", sortable: false },
  { key: "updatedAt", label: "Updated", sortable: true },
];

export default function LeadsPage() {
  const router = useRouter();
  const [leads, setLeads] = useState([]);
  const [counts, setCounts] = useState({});
  const [reps, setReps] = useState([]);
  const [filters, setFilters] = useState({ q: "", stage: "", source: "", bucket: "" });
  const [sort, setSort] = useState({ key: "updatedAt", dir: "desc" });
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [importMsg, setImportMsg] = useState("");

  const reload = useCallback(async () => {
    const qs = new URLSearchParams();
    Object.entries(filters).forEach(([k, v]) => v && qs.set(k, v));
    qs.set("sort", sort.key);
    qs.set("dir", sort.dir);
    const data = await api(`/api/leads?${qs.toString()}`);
    setLeads(data.leads);
    setCounts(data.counts || {});
  }, [filters, sort]);

  useEffect(() => {
    reload().catch((e) => setErr(e.message));
  }, [reload]);

  useEffect(() => {
    api("/api/users")
      .then((u) => setReps(u.filter((x) => x.role === "rep")))
      .catch(() => {});
  }, []);

  function toggleSort(key) {
    setSort((s) => (s.key === key ? { key, dir: s.dir === "asc" ? "desc" : "asc" } : { key, dir: "asc" }));
  }

  async function createLead() {
    setBusy(true);
    setErr("");
    try {
      await api("/api/leads", { method: "POST", body: JSON.stringify(form) });
      setShowAdd(false);
      setForm(EMPTY);
      reload();
    } catch (e) {
      setErr(e.message);
    } finally {
      setBusy(false);
    }
  }

  function onCsv(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportMsg("Parsing...");
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: async (res) => {
        try {
          const data = await api("/api/leads/import", {
            method: "POST",
            body: JSON.stringify({ rows: res.data }),
          });
          setImportMsg(`Imported ${data.created}, skipped ${data.skipped}`);
          reload();
        } catch (e2) {
          setImportMsg(e2.message);
        }
      },
    });
    e.target.value = "";
  }

  const pills = [{ key: "", label: "All" }, ...STAGES.map((s) => ({ key: s, label: STAGE_LABELS[s] }))];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-semibold">Leads</h1>
          <p className="text-sm text-moss-600">{leads.length} shown</p>
        </div>
        <div className="flex gap-2">
          <label className="btn-ghost cursor-pointer">
            <LuUpload className="h-4 w-4" /> Import CSV
            <input type="file" accept=".csv" className="hidden" onChange={onCsv} />
          </label>
          <button className="btn-primary" onClick={() => setShowAdd(true)}>
            <LuPlus className="h-4 w-4" /> Add lead
          </button>
        </div>
      </div>

      {importMsg && <div className="rounded-xl bg-moss-50 px-4 py-2 text-sm text-moss-700">{importMsg}</div>}
      {err && <div className="rounded-xl bg-rose-50 px-4 py-2 text-sm text-rose-700">{err}</div>}

      <div className="flex flex-wrap gap-2">
        {pills.map((p) => {
          const active = filters.stage === p.key;
          const count = p.key === "" ? counts.all || 0 : counts[p.key] || 0;
          return (
            <button
              key={p.key || "all"}
              onClick={() => setFilters({ ...filters, stage: p.key })}
              className={`badge cursor-pointer border ${
                active
                  ? "border-moss-600 bg-moss-600 text-white"
                  : `border-transparent ${p.key ? STAGE_COLORS[p.key] : "bg-moss-100 text-moss-700"}`
              }`}
            >
              {p.label} <span className="ml-1 opacity-70">{count}</span>
            </button>
          );
        })}
      </div>

      <div className="card flex flex-wrap items-center gap-3 p-4">
        <div className="relative flex-1 min-w-[200px]">
          <LuSearch className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-moss-400" />
          <input
            className="input pl-9"
            placeholder="Search teacher, coaching, mobile, city"
            value={filters.q}
            onChange={(e) => setFilters({ ...filters, q: e.target.value })}
          />
        </div>
        <select
          className="input w-auto"
          value={filters.source}
          onChange={(e) => setFilters({ ...filters, source: e.target.value })}
        >
          <option value="">All sources</option>
          {SOURCES.map((s) => (
            <option key={s} value={s}>
              {SOURCE_LABELS[s]}
            </option>
          ))}
        </select>
        <select
          className="input w-auto"
          value={filters.bucket}
          onChange={(e) => setFilters({ ...filters, bucket: e.target.value })}
        >
          <option value="">All sizes</option>
          {STUDENT_BUCKETS.map((b) => (
            <option key={b.label} value={b.label}>
              {b.label} students
            </option>
          ))}
        </select>
      </div>

      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-moss-50 text-left text-xs uppercase tracking-wide text-moss-600">
            <tr>
              {COLUMNS.map((c) => (
                <th key={c.key} className="px-4 py-3">
                  {c.sortable ? (
                    <button
                      onClick={() => toggleSort(c.key)}
                      className="inline-flex items-center gap-1 uppercase hover:text-moss-800"
                    >
                      {c.label}
                      {sort.key === c.key &&
                        (sort.dir === "asc" ? (
                          <LuArrowUp className="h-3 w-3" />
                        ) : (
                          <LuArrowDown className="h-3 w-3" />
                        ))}
                    </button>
                  ) : (
                    c.label
                  )}
                </th>
              ))}
              <th className="px-4 py-3">Owner</th>
            </tr>
          </thead>
          <tbody>
            {leads.map((l) => (
              <tr
                key={l.id}
                onClick={() => router.push(`/admin/leads/${l.id}`)}
                className="cursor-pointer border-t border-moss-50 hover:bg-moss-50/50"
              >
                <td className="px-4 py-3">
                  <div className="font-medium">{l.teacherName}</div>
                  <div className="text-moss-500">{l.coachingName}</div>
                </td>
                <td className="px-4 py-3">
                  <a
                    href={`tel:${l.mobile}`}
                    onClick={(e) => e.stopPropagation()}
                    className="inline-flex items-center gap-1 text-moss-700 hover:underline"
                  >
                    <LuPhone className="h-3.5 w-3.5" /> {l.mobile}
                  </a>
                </td>
                <td className="px-4 py-3">{l.numStudents}</td>
                <td className="px-4 py-3">{l.city || "-"}</td>
                <td className="px-4 py-3 text-moss-600">{SOURCE_LABELS[l.source]}</td>
                <td className="px-4 py-3">
                  <span className={`badge ${STAGE_COLORS[l.stage]}`}>{STAGE_LABELS[l.stage]}</span>
                </td>
                <td className="px-4 py-3 text-moss-600">
                  {new Date(l.updatedAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short" })}
                </td>
                <td className="px-4 py-3 text-moss-600">{l.assignedTo?.name || "-"}</td>
              </tr>
            ))}
            {leads.length === 0 && (
              <tr>
                <td colSpan={8} className="px-4 py-10 text-center text-moss-500">
                  No leads found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {showAdd && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/40 p-4">
          <div className="card max-h-[90vh] w-full max-w-lg overflow-y-auto p-6">
            <h2 className="mb-4 font-display text-xl font-semibold">Add lead</h2>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Teacher name *">
                <input className="input" value={form.teacherName} onChange={(e) => setForm({ ...form, teacherName: e.target.value })} />
              </Field>
              <Field label="Coaching name *">
                <input className="input" value={form.coachingName} onChange={(e) => setForm({ ...form, coachingName: e.target.value })} />
              </Field>
              <Field label="Mobile (primary) *">
                <input className="input" value={form.mobile} onChange={(e) => setForm({ ...form, mobile: e.target.value })} />
              </Field>
              <Field label="Secondary mobile">
                <input className="input" value={form.secondaryMobile} onChange={(e) => setForm({ ...form, secondaryMobile: e.target.value })} />
              </Field>
              <Field label="Alternate mobile">
                <input className="input" value={form.altMobile} onChange={(e) => setForm({ ...form, altMobile: e.target.value })} />
              </Field>
              <Field label="Email">
                <input className="input" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              </Field>
              <Field label="No. of students">
                <input type="number" className="input" value={form.numStudents} onChange={(e) => setForm({ ...form, numStudents: e.target.value })} />
              </Field>
              <Field label="City">
                <input className="input" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
              </Field>
              <Field label="Area">
                <input className="input" value={form.area} onChange={(e) => setForm({ ...form, area: e.target.value })} />
              </Field>
              <Field label="Source">
                <select className="input" value={form.source} onChange={(e) => setForm({ ...form, source: e.target.value })}>
                  {SOURCES.map((s) => (
                    <option key={s} value={s}>{SOURCE_LABELS[s]}</option>
                  ))}
                </select>
              </Field>
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <button className="btn-ghost" onClick={() => setShowAdd(false)}>Cancel</button>
              <button className="btn-primary" onClick={createLead} disabled={busy}>
                {busy ? "Saving..." : "Save lead"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Field({ label, children }) {
  return (
    <div>
      <label className="label">{label}</label>
      {children}
    </div>
  );
}
