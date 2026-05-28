"use client";

import { useEffect, useState } from "react";
import { LuLogIn, LuLogOut } from "react-icons/lu";

export default function CheckInOut() {
  const [open, setOpen] = useState(null);
  const [busy, setBusy] = useState(false);

  async function refresh() {
    try {
      const res = await fetch("/api/attendance");
      const json = await res.json();
      setOpen(json?.data?.openToday || null);
    } catch (e) {
      setOpen(null);
    }
  }

  useEffect(() => {
    refresh();
  }, []);

  async function toggle() {
    setBusy(true);
    try {
      const path = open ? "/api/attendance/checkout" : "/api/attendance/checkin";
      await fetch(path, { method: "POST" });
      await refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      onClick={toggle}
      disabled={busy}
      className="mb-2 flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm text-moss-100 hover:bg-moss-800 disabled:opacity-50"
    >
      {open ? <LuLogOut className="h-4 w-4" /> : <LuLogIn className="h-4 w-4" />}
      {open ? "Check out" : "Check in"}
    </button>
  );
}
