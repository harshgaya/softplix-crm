import { z } from "zod";
import {
  STAGES,
  SOURCES,
  BILLING_CYCLES,
  ROLES,
  TEMPLATE_CHANNELS,
  DOCUMENT_TYPES,
} from "@/lib/constants";

export const leadCreateSchema = z.object({
  teacherName: z.string().min(1, "Teacher name is required"),
  coachingName: z.string().min(1, "Coaching name is required"),
  mobile: z.string().min(6, "Valid mobile is required"),
  secondaryMobile: z.string().optional().nullable(),
  altMobile: z.string().optional().nullable(),
  email: z.string().email().optional().or(z.literal("")).transform((v) => v || null),
  numStudents: z.coerce.number().int().min(0).default(0),
  city: z.string().optional().nullable(),
  area: z.string().optional().nullable(),
  address: z.string().optional().nullable(),
  source: z.enum(SOURCES).default("manual"),
  stage: z.enum(STAGES).default("new"),
  notes: z.string().optional().nullable(),
  assignedToId: z.string().optional().nullable(),
});

export const leadUpdateSchema = leadCreateSchema.partial();

export const demoSchema = z.object({
  leadId: z.string().min(1),
  scheduledAt: z.string().min(1),
  mode: z.enum(["online", "offline"]).default("online"),
  status: z.enum(["scheduled", "done", "no_show", "cancelled"]).default("scheduled"),
  notes: z.string().optional().nullable(),
  assignedToId: z.string().optional().nullable(),
});

export const taskSchema = z.object({
  leadId: z.string().optional().nullable(),
  title: z.string().min(1, "Title is required"),
  dueAt: z.string().optional().nullable(),
  assignedToId: z.string().optional().nullable(),
});

export const dealSchema = z.object({
  leadId: z.string().min(1),
  planId: z.string().optional().nullable(),
  amount: z.coerce.number().int().min(0),
  billingCycle: z.enum(BILLING_CYCLES).default("monthly"),
  startDate: z.string().optional().nullable(),
});

export const planSchema = z.object({
  name: z.string().min(1),
  price: z.coerce.number().int().min(0),
  billingCycle: z.enum(BILLING_CYCLES).default("monthly"),
  active: z.boolean().default(true),
});

export const userSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  password: z.string().min(6).optional(),
  role: z.enum(ROLES).default("rep"),
  active: z.boolean().default(true),
});

export const templateSchema = z.object({
  name: z.string().min(1, "Name is required"),
  channel: z.enum(TEMPLATE_CHANNELS).default("whatsapp"),
  subject: z.string().optional().nullable(),
  body: z.string().min(1, "Body is required"),
});

export const documentMetaSchema = z.object({
  type: z.enum(DOCUMENT_TYPES).default("other"),
  name: z.string().min(1),
});
