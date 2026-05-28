"use client";

import { useEffect, useState } from "react";
import { LuBell, LuBellOff } from "react-icons/lu";

function urlBase64ToUint8Array(base64String) {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const raw = atob(base64);
  const out = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
  return out;
}

export default function PushManager() {
  const [state, setState] = useState("idle");

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!("serviceWorker" in navigator) || !("PushManager" in window)) {
      setState("unsupported");
      return;
    }
    navigator.serviceWorker
      .register("/sw.js")
      .then(async (reg) => {
        const sub = await reg.pushManager.getSubscription();
        setState(sub ? "on" : "off");
      })
      .catch(() => setState("unsupported"));
  }, []);

  async function enable() {
    try {
      const perm = await Notification.requestPermission();
      if (perm !== "granted") {
        setState("denied");
        return;
      }
      const reg = await navigator.serviceWorker.ready;
      const res = await fetch("/api/push/vapid");
      const json = await res.json();
      const key = json?.data?.publicKey;
      if (!key) {
        setState("nokey");
        return;
      }
      const sub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(key),
      });
      await fetch("/api/push/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(sub.toJSON()),
      });
      setState("on");
    } catch (e) {
      setState("error");
    }
  }

  async function disable() {
    try {
      const reg = await navigator.serviceWorker.ready;
      const sub = await reg.pushManager.getSubscription();
      if (sub) {
        await fetch("/api/push/subscribe", {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ endpoint: sub.endpoint }),
        });
        await sub.unsubscribe();
      }
      setState("off");
    } catch (e) {
      setState("error");
    }
  }

  if (state === "unsupported" || state === "idle") return null;

  const labels = {
    on: "Alerts on",
    off: "Enable alerts",
    denied: "Alerts blocked",
    nokey: "Push not set up",
    error: "Retry alerts",
  };
  const on = state === "on";

  return (
    <button
      onClick={on ? disable : enable}
      disabled={state === "denied" || state === "nokey"}
      className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm text-moss-100 hover:bg-moss-800 disabled:opacity-50"
    >
      {on ? <LuBell className="h-4 w-4" /> : <LuBellOff className="h-4 w-4" />}
      {labels[state] || "Enable alerts"}
    </button>
  );
}
