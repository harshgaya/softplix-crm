import { createClient } from "@supabase/supabase-js";

const URL = process.env.SUPABASE_URL;
const KEY = process.env.SUPABASE_SERVICE_KEY;
const BUCKET = process.env.SUPABASE_BUCKET || "documents";

let client = null;

function getClient() {
  if (!URL || !KEY) return null;
  if (!client) client = createClient(URL, KEY, { auth: { persistSession: false } });
  return client;
}

export function storageReady() {
  return Boolean(URL && KEY);
}

export async function uploadBuffer(path, buffer, contentType) {
  const c = getClient();
  if (!c) throw new Error("Storage not configured. Set SUPABASE_URL and SUPABASE_SERVICE_KEY.");
  const { error } = await c.storage.from(BUCKET).upload(path, buffer, {
    contentType: contentType || "application/octet-stream",
    upsert: false,
  });
  if (error) throw new Error(error.message);
  return path;
}

export async function signedUrl(path, seconds = 3600) {
  const c = getClient();
  if (!c) throw new Error("Storage not configured.");
  const { data, error } = await c.storage.from(BUCKET).createSignedUrl(path, seconds);
  if (error) throw new Error(error.message);
  return data.signedUrl;
}

export async function removeObject(path) {
  const c = getClient();
  if (!c) return;
  await c.storage.from(BUCKET).remove([path]);
}
