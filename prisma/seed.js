const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

async function main() {
  const adminEmail = (
    process.env.SEED_ADMIN_EMAIL || "admin@softplix.com"
  ).toLowerCase();
  const adminPass = process.env.SEED_ADMIN_PASSWORD || "ChangeMe123!";

  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      name: "Softplix Admin",
      email: adminEmail,
      role: "admin",
      passwordHash: await bcrypt.hash(adminPass, 10),
    },
  });

  const reps = [
    { name: "Rep One", email: "rep1@softplix.com" },
    { name: "Rep Two", email: "rep2@softplix.com" },
  ];
  for (const r of reps) {
    await prisma.user.upsert({
      where: { email: r.email },
      update: {},
      create: {
        name: r.name,
        email: r.email,
        role: "rep",
        passwordHash: await bcrypt.hash("ChangeMe123!", 10),
      },
    });
  }

  await prisma.user.upsert({
    where: { email: "manager@softplix.com" },
    update: {},
    create: {
      name: "Sales Manager",
      email: "manager@softplix.com",
      role: "manager",
      passwordHash: await bcrypt.hash("ChangeMe123!", 10),
    },
  });

  const templates = [
    {
      name: "Intro - WhatsApp",
      channel: "whatsapp",
      body: "Hi {{teacherName}}, this is {{repName}} from {{company}}. We help coaching institutes like {{coachingName}} run online test series for their {{numStudents}} students. Can I share a quick demo?",
    },
    {
      name: "Demo follow-up - WhatsApp",
      channel: "whatsapp",
      body: "Hi {{teacherName}}, thanks for your time on the demo. Sharing the proposal for {{coachingName}}. Happy to answer any questions.",
    },
    {
      name: "Proposal - Email",
      channel: "email",
      subject: "{{company}} proposal for {{coachingName}}",
      body: "Dear {{teacherName}},\n\nThank you for the conversation. Please find attached our proposal for {{coachingName}} covering the test series platform for your {{numStudents}} students.\n\nRegards,\n{{repName}}\n{{company}}",
    },
    {
      name: "Cold call opener",
      channel: "call",
      body: "Namaste {{teacherName}}, I am {{repName}} from {{company}}. We build online test series systems for coaching institutes. Do you currently run tests online for your students at {{coachingName}}?",
    },
  ];
  for (const t of templates) {
    const exists = await prisma.template.findFirst({ where: { name: t.name } });
    if (!exists) await prisma.template.create({ data: t });
  }

  const plans = [
    { name: "Starter", price: 4999, billingCycle: "monthly" },
    { name: "Growth", price: 12999, billingCycle: "monthly" },
    { name: "Institute", price: 99999, billingCycle: "yearly" },
  ];
  for (const p of plans) {
    const exists = await prisma.plan.findFirst({ where: { name: p.name } });
    if (!exists) await prisma.plan.create({ data: p });
  }

  await prisma.setting.upsert({
    where: { id: 1 },
    update: {},
    create: {
      id: 1,
      data: {
        company: "Softplix",
        phone: "",
        email: adminEmail,
        whatsapp: "",
        primaryColor: "#3f5c2d",
      },
    },
  });

  console.log("Seed complete. Admin:", adminEmail);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
