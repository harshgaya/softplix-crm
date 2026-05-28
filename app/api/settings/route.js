import { prisma } from "@/lib/prisma";
import { ok, parseBody, requireSession, requireAdmin } from "@/lib/api";

export const dynamic = "force-dynamic";

const DEFAULTS = {
  company: "Softplix",
  phone: "",
  email: "",
  whatsapp: "",
  primaryColor: "#3f5c2d",
};

export async function GET() {
  const { error } = await requireSession();
  if (error) return error;
  const row = await prisma.setting.findUnique({ where: { id: 1 } });
  return ok(row?.data || DEFAULTS);
}

export async function PUT(req) {
  const { error } = await requireAdmin();
  if (error) return error;
  const body = await parseBody(req);
  const data = { ...DEFAULTS, ...(body || {}) };
  const row = await prisma.setting.upsert({
    where: { id: 1 },
    update: { data },
    create: { id: 1, data },
  });
  return ok(row.data);
}
