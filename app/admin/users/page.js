"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/client";

const EMPTY = { name: "", email: "", password: "", role: "rep" };

export default function UsersPage() {
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [err, setErr] = useState("");
  const [msg, setMsg] = useState("");

  function load() {
    api("/api/users").then(setUsers).catch((e) => setErr(e.message));
  }
  useEffect(load, []);

  async function add() {
    setErr(""); setMsg("");
    try {
      await api("/api/users", { method: "POST", body: JSON.stringify(form) });
      setForm(EMPTY); setMsg("User added"); load();
    } catch (e) { setErr(e.message); }
  }
  async function toggle(u) {
    await api(`/api/users/${u.id}`, { method: "PATCH", body: JSON.stringify({ active: !u.active }) });
    load();
  }

  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl font-semibold">Team</h1>
      {err && <p className="text-rose-600">{err}</p>}
      {msg && <p className="text-moss-700">{msg}</p>}

      <div className="card grid grid-cols-2 gap-3 p-4 lg:grid-cols-5">
        <input className="input" placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <input className="input" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <input className="input" placeholder="Password" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        <select className="input" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
          <option value="rep">Rep</option>
          <option value="manager">Manager</option>
          <option value="admin">Admin</option>
        </select>
        <button className="btn-primary" onClick={add}>Add user</button>
      </div>

      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-moss-50 text-left text-xs uppercase tracking-wide text-moss-600">
            <tr><th className="px-4 py-3">Name</th><th className="px-4 py-3">Email</th><th className="px-4 py-3">Role</th><th className="px-4 py-3">Status</th><th className="px-4 py-3"></th></tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className="border-t border-moss-50">
                <td className="px-4 py-3">{u.name}</td>
                <td className="px-4 py-3 text-moss-600">{u.email}</td>
                <td className="px-4 py-3 capitalize">{u.role}</td>
                <td className="px-4 py-3">{u.active ? "Active" : "Inactive"}</td>
                <td className="px-4 py-3 text-right">
                  <button className="btn-ghost py-1.5" onClick={() => toggle(u)}>{u.active ? "Deactivate" : "Activate"}</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
