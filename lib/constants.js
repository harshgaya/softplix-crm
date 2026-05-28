export const STAGES = [
  "new",
  "contacted",
  "interested",
  "demo_scheduled",
  "demo_done",
  "negotiation",
  "trial",
  "onboarded",
  "not_interested",
  "dropped",
  "lost",
];

export const STAGE_LABELS = {
  new: "New",
  contacted: "Contacted",
  interested: "Interested",
  demo_scheduled: "Demo Scheduled",
  demo_done: "Demo Done",
  negotiation: "Negotiation",
  trial: "Trial",
  onboarded: "Onboarded",
  not_interested: "Not Interested",
  dropped: "Dropped",
  lost: "Lost",
};

export const OPEN_STAGES = [
  "new",
  "contacted",
  "interested",
  "demo_scheduled",
  "demo_done",
  "negotiation",
  "trial",
];

export const WON_STAGE = "onboarded";
export const LOST_STAGES = ["not_interested", "dropped", "lost"];

export const STAGE_COLORS = {
  new: "bg-slate-100 text-slate-700",
  contacted: "bg-sky-100 text-sky-700",
  interested: "bg-indigo-100 text-indigo-700",
  demo_scheduled: "bg-amber-100 text-amber-700",
  demo_done: "bg-yellow-100 text-yellow-800",
  negotiation: "bg-orange-100 text-orange-700",
  trial: "bg-violet-100 text-violet-700",
  onboarded: "bg-moss-200 text-moss-800",
  not_interested: "bg-rose-100 text-rose-700",
  dropped: "bg-stone-200 text-stone-600",
  lost: "bg-red-100 text-red-700",
};

export const SOURCES = [
  "meta",
  "google",
  "referral",
  "cold_outreach",
  "website",
  "csv",
  "manual",
];

export const SOURCE_LABELS = {
  meta: "Meta Ads",
  google: "Google Ads",
  referral: "Referral",
  cold_outreach: "Cold Outreach",
  website: "Website",
  csv: "CSV Import",
  manual: "Manual",
};

export const BILLING_CYCLES = ["monthly", "quarterly", "yearly", "one_time"];

export const BILLING_LABELS = {
  monthly: "Monthly",
  quarterly: "Quarterly",
  yearly: "Yearly",
  one_time: "One Time",
};

export const STUDENT_BUCKETS = [
  { label: "0-50", min: 0, max: 50 },
  { label: "51-150", min: 51, max: 150 },
  { label: "151-300", min: 151, max: 300 },
  { label: "300+", min: 301, max: 1000000 },
];

export const ROLES = ["admin", "manager", "rep"];

export const ROLE_LABELS = {
  admin: "Admin",
  manager: "Manager",
  rep: "Rep",
};

export const DOCUMENT_TYPES = ["proposal", "agreement", "invoice", "other"];

export const DOCUMENT_LABELS = {
  proposal: "Proposal",
  agreement: "Agreement",
  invoice: "Invoice",
  other: "Other",
};

export const TEMPLATE_CHANNELS = ["whatsapp", "email", "call"];

export const TEMPLATE_CHANNEL_LABELS = {
  whatsapp: "WhatsApp",
  email: "Email",
  call: "Call script",
};

export const TEMPLATE_PLACEHOLDERS = [
  "{{teacherName}}",
  "{{coachingName}}",
  "{{city}}",
  "{{numStudents}}",
  "{{repName}}",
  "{{company}}",
];

export function fillTemplate(text, vars) {
  if (!text) return "";
  return text.replace(/\{\{(\w+)\}\}/g, (m, key) => {
    const v = vars[key];
    return v === undefined || v === null ? "" : String(v);
  });
}
