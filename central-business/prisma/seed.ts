import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import crypto from "crypto";

const prisma = new PrismaClient();

function randomPassword() {
  return crypto.randomBytes(9).toString("base64url");
}

// Datas e atividades extraídas literalmente do PDF "Onboarding Business 2027"
// (páginas 4 a 7 — calendário mensal). Nada aqui foi inventado.
const calendarEvents: {
  date: string;
  time?: string;
  title: string;
  category: string;
  highlighted?: boolean;
}[] = [
  // Janeiro
  { date: "2027-01-05", time: "19h30", title: "Encontro inaugural Business + Vision Board", category: "Encontro", highlighted: true },
  { date: "2027-01-05", title: "Prazo previsto da Business Box (inscrições até 28/12)", category: "Business Box" },
  { date: "2027-01-06", title: "Liberação do aplicativo Raio-X empresarial", category: "Raio-X", highlighted: true },
  { date: "2027-01-07", title: "Sessões individuais iniciais · 07 a 22/01 (agendamento)", category: "Agendamento" },
  { date: "2027-01-25", time: "9h", title: "Aula inaugural Escola de Excelência", category: "Escola de Excelência", highlighted: true },
  { date: "2027-01-26", time: "19h30", title: "Business Experience · Cerâmica fria", category: "Business Experience", highlighted: true },
  { date: "2027-01-29", time: "14h", title: "Conselho Estratégico", category: "Conselho" },

  // Fevereiro
  { date: "2027-02-01", title: "Acompanhamento individual mensal (após a aula)", category: "Acompanhamento", highlighted: true },
  { date: "2027-02-05", time: "14h", title: "Conselho Estratégico", category: "Conselho" },
  { date: "2027-02-10", time: "19h30", title: "De Empresária para Empresária", category: "Empresária", highlighted: true },
  { date: "2027-02-23", time: "19h30", title: "Business Experience · Desenho e pintura acrílica", category: "Business Experience" },
  { date: "2027-02-24", time: "19h30", title: "De Empresária para Empresária", category: "Empresária" },

  // Março
  { date: "2027-03-01", title: "Acompanhamento individual mensal (após a aula)", category: "Acompanhamento", highlighted: true },
  { date: "2027-03-05", time: "14h", title: "Conselho Estratégico", category: "Conselho" },
  { date: "2027-03-10", time: "19h30", title: "De Empresária para Empresária", category: "Empresária" },
  { date: "2027-03-24", time: "19h30", title: "De Empresária para Empresária", category: "Empresária" },
  { date: "2027-03-30", time: "19h30", title: "Business Experience · Desafio Fitness", category: "Business Experience" },

  // Abril
  { date: "2027-04-02", time: "14h", title: "Conselho Estratégico", category: "Conselho" },
  { date: "2027-04-05", title: "Acompanhamento individual mensal (após a aula)", category: "Acompanhamento" },
  { date: "2027-04-14", time: "19h30", title: "De Empresária para Empresária", category: "Empresária" },
  { date: "2027-04-27", time: "19h30", title: "Business Experience · Pintura de taças + encerramento", category: "Business Experience", highlighted: true },
  { date: "2027-04-30", title: "Devolutiva final individual", category: "Devolutiva", highlighted: true },
];

// Links externos: ficam todos nulos até a administradora configurar de verdade.
const externalLinkKeys: { key: string; label: string }[] = [
  { key: "whatsapp_group", label: "Grupo exclusivo (WhatsApp)" },
  { key: "planner_site", label: "Planner Digital da Diretora — site" },
  { key: "planner_pdf", label: "Planner Digital da Diretora — PDF" },
  { key: "instagram", label: "Instagram (@nasaladadiretora) — acesso ao Clube de Diretores" },
  { key: "welcome_video", label: "Vídeo de boas-vindas (recepção)" },
];

async function main() {
  // --- usuária administradora ---
  // E-mail e senha nunca ficam fixos no código: vêm de variáveis de ambiente
  // (defina ADMIN_EMAIL/ADMIN_PASSWORD no .env) ou, na ausência delas, uma
  // senha aleatória é gerada e impressa no console a cada execução.
  const adminEmail = process.env.ADMIN_EMAIL ?? "admin@central-business.local";
  const adminPassword = process.env.ADMIN_PASSWORD ?? randomPassword();
  const adminPasswordHash = await bcrypt.hash(adminPassword, 10);

  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      email: adminEmail,
      passwordHash: adminPasswordHash,
      role: "ADMIN",
      name: "Eduarda de Paula",
    },
  });
  console.log("Admin:", admin.email, "(senha provisória:", adminPassword, ")");

  // --- mentorada de teste (para você navegar e validar a experiência) ---
  const menteeEmail = process.env.TEST_MENTEE_EMAIL ?? "mentorada.teste@central-business.local";
  const menteePassword = process.env.TEST_MENTEE_PASSWORD ?? randomPassword();
  const menteePasswordHash = await bcrypt.hash(menteePassword, 10);

  const mentee = await prisma.user.upsert({
    where: { email: menteeEmail },
    update: {},
    create: {
      email: menteeEmail,
      passwordHash: menteePasswordHash,
      role: "MENTEE",
      name: "Mentorada Teste",
      schoolName: "Escola Exemplo",
      cohort: "Turma 01",
    },
  });
  console.log("Mentorada teste:", mentee.email, "(senha provisória:", menteePassword, ")");

  await prisma.onboardingProgress.upsert({
    where: { userId: mentee.id },
    update: {},
    create: { userId: mentee.id },
  });

  await prisma.raioXDiagnostic.upsert({
    where: { userId: mentee.id },
    update: {},
    create: { userId: mentee.id },
  });

  await prisma.individualSession.createMany({
    data: [
      { userId: mentee.id, kind: "DIAGNOSTICO", status: "BLOQUEADO" },
      { userId: mentee.id, kind: "SOB_DEMANDA", status: "BLOQUEADO" },
    ],
    skipDuplicates: true,
  });

  // --- calendário real (jan–abr 2027) ---
  await prisma.calendarEvent.deleteMany({});
  await prisma.calendarEvent.createMany({
    data: calendarEvents.map((e) => ({
      date: new Date(`${e.date}T00:00:00-03:00`),
      time: e.time,
      title: e.title,
      category: e.category,
      highlighted: e.highlighted ?? false,
    })),
  });
  console.log(`Calendário: ${calendarEvents.length} eventos (jan–abr 2027).`);

  // --- links externos (todos em branco até a administradora preencher) ---
  for (const link of externalLinkKeys) {
    await prisma.externalLink.upsert({
      where: { key: link.key },
      update: {},
      create: { key: link.key, label: link.label, url: null },
    });
  }
  console.log(`Links configuráveis criados (em branco): ${externalLinkKeys.map((l) => l.key).join(", ")}`);

  // --- vagas de "De Empresária para Empresária" (datas reais do calendário) ---
  const presentationDates = [
    { date: "2027-02-10T19:30:00-03:00", label: "10/02 · 19h30" },
    { date: "2027-02-24T19:30:00-03:00", label: "24/02 · 19h30" },
    { date: "2027-03-10T19:30:00-03:00", label: "10/03 · 19h30" },
    { date: "2027-03-24T19:30:00-03:00", label: "24/03 · 19h30" },
    { date: "2027-04-14T19:30:00-03:00", label: "14/04 · 19h30" },
  ];
  await prisma.presentationSlot.deleteMany({});
  await prisma.presentationSlot.createMany({
    data: presentationDates.map((d) => ({
      date: new Date(d.date),
      label: d.label,
      capacity: 2,
    })),
  });
  console.log(`Vagas de "De Empresária para Empresária" criadas: ${presentationDates.length}`);

  // --- horários de sessão individual ---
  // Janeiro 15 e 22: primeira sessão (diagnóstico). Abril 9, 16 e 23: segunda
  // sessão (sob demanda — só quem solicitar usa, mas o horário fica reservado).
  const schedulingDays = [
    "2027-01-15",
    "2027-01-22",
    "2027-04-09",
    "2027-04-16",
    "2027-04-23",
  ];
  const schedulingHours = [14, 15, 16, 17];
  const schedulingSlotsData: { date: Date; label: string }[] = [];
  for (const day of schedulingDays) {
    for (const hour of schedulingHours) {
      const slotDate = new Date(`${day}T00:00:00-03:00`);
      slotDate.setHours(hour, 0, 0, 0);
      schedulingSlotsData.push({
        date: slotDate,
        label: `${slotDate.toLocaleDateString("pt-BR")} · ${hour}h`,
      });
    }
  }
  await prisma.schedulingSlot.deleteMany({});
  await prisma.schedulingSlot.createMany({
    data: schedulingSlotsData.map((s) => ({ date: s.date, label: s.label, capacity: 1 })),
  });
  console.log(`Horários de sessão individual criados: ${schedulingSlotsData.length}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
