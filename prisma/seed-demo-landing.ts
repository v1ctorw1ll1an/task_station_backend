/**
 * Empresa de DEMONSTRAÇÃO para os prints da landing (taskdy.com.br).
 * Tudo é fictício: nomes, e-mails (@exemplo.com.br), CNPJ e tarefas.
 *
 *   pnpm tsx prisma/seed-demo-landing.ts
 *
 * Login: ana@exemplo.com.br / Demo@12345 (admin da empresa).
 * Só roda em banco local: recusa se DATABASE_URL não apontar para localhost.
 * Se a empresa demo já existir, não faz nada.
 */
import * as crypto from 'crypto';
import * as bcrypt from 'bcryptjs';
import * as dotenv from 'dotenv';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient, TaskPriority } from '../src/generated/prisma/client';

dotenv.config();

const url = process.env.DATABASE_URL as string;
if (!/@(localhost|127\.0\.0\.1)[:/]/.test(url)) {
  console.error('Recusado: seed de demo só roda em banco local.');
  process.exit(1);
}

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: url }) });

const TAX_ID = '98765432000198';
const PASSWORD = 'Demo@12345';
const DAY = 86_400_000;

const PESSOAS = [
  { key: 'ana', name: 'Ana Ribeiro' },
  { key: 'bruno', name: 'Bruno Costa' },
  { key: 'carla', name: 'Carla Mendes' },
  { key: 'diego', name: 'Diego Alves' },
  { key: 'elisa', name: 'Elisa Rocha' },
  { key: 'fabio', name: 'Fábio Nunes' },
] as const;
type Pessoa = (typeof PESSOAS)[number]['key'];

/** YYYY-MM-DD de hoje + offset, no fuso de São Paulo (independe do fuso da máquina). */
function ymdSP(offset: number): string {
  return new Date(Date.now() + offset * DAY).toLocaleDateString('en-CA', {
    timeZone: 'America/Sao_Paulo',
  });
}

/** Prazo de dia inteiro: meia-noite em São Paulo (a convenção do app para "sem horário"). */
function dia(offset: number): Date {
  return new Date(`${ymdSP(offset)}T00:00:00-03:00`);
}

/** Horário de parede em São Paulo. */
function hora(offsetDias: number, h: number, m = 0): Date {
  const hh = String(h).padStart(2, '0');
  const mm = String(m).padStart(2, '0');
  return new Date(`${ymdSP(offsetDias)}T${hh}:${mm}:00-03:00`);
}

type TaskSeed = {
  col: 0 | 1 | 2 | 3;
  title: string;
  description?: string;
  priority?: TaskPriority;
  assignees: Pessoa[];
  labels?: string[];
  due?: number;
  start?: number;
  checklist?: [string, boolean][];
  comments?: [Pessoa, string][];
};

type ProjectSeed = {
  name: string;
  description: string;
  icon: string;
  iconColor: string;
  labels: [string, string][];
  tasks: TaskSeed[];
};

const COLUNAS: { name: string; color: string | null; isDone: boolean }[] = [
  { name: 'A fazer', color: null, isDone: false },
  { name: 'Em andamento', color: '#3b82f6', isDone: false },
  { name: 'Em revisão', color: '#f59e0b', isDone: false },
  { name: 'Concluído', color: '#16a34a', isDone: true },
];

const PRODUTO: ProjectSeed[] = [
  {
    name: 'App Mobile',
    description: 'Novo aplicativo de pedidos para clientes',
    icon: 'smartphone',
    iconColor: '#16a34a',
    labels: [
      ['Frontend', '#3b82f6'],
      ['Backend', '#8b5cf6'],
      ['Bug', '#ef4444'],
      ['UX', '#ec4899'],
    ],
    tasks: [
      {
        col: 0,
        title: 'Tela de histórico de pedidos',
        priority: 'medium',
        assignees: ['carla'],
        labels: ['Frontend'],
        due: 6,
      },
      {
        col: 0,
        title: 'Notificação push de pedido entregue',
        priority: 'low',
        assignees: ['diego'],
        labels: ['Backend'],
        due: 9,
      },
      {
        col: 0,
        title: 'Revisar textos da tela de cadastro',
        priority: 'low',
        assignees: ['elisa'],
        labels: ['UX'],
        due: 12,
      },
      {
        col: 0,
        title: 'Modo escuro nas telas de perfil',
        priority: 'medium',
        assignees: [],
        labels: ['Frontend'],
      },
      {
        col: 1,
        title: 'Checkout com Pix',
        description:
          'Gerar o QR Code no fechamento do pedido e confirmar o pagamento automaticamente.\n\n**Critérios de aceite**\n- QR expira em 30 minutos\n- Tela de sucesso após confirmação\n- Pedido cancelado se o Pix vencer',
        priority: 'high',
        assignees: ['bruno', 'diego'],
        labels: ['Backend', 'Frontend'],
        start: -3,
        due: 2,
        checklist: [
          ['Gerar QR Code no fechamento', true],
          ['Webhook de confirmação', true],
          ['Tela de sucesso', false],
          ['Cancelar pedido com Pix vencido', false],
        ],
        comments: [
          ['bruno', 'Webhook de confirmação já está em homologação 🚀'],
          ['ana', '@Diego consegue fechar a tela de sucesso até quinta?'],
          ['diego', 'Consigo sim, subo hoje à tarde para revisão.'],
        ],
      },
      {
        col: 1,
        title: 'Login com Google e Apple',
        priority: 'medium',
        assignees: ['carla'],
        labels: ['Frontend'],
        due: 4,
      },
      {
        col: 1,
        title: 'Crash ao abrir o carrinho vazio',
        priority: 'urgent',
        assignees: ['diego'],
        labels: ['Bug'],
        due: 0,
      },
      {
        col: 2,
        title: 'Onboarding em 3 telas',
        priority: 'medium',
        assignees: ['elisa', 'carla'],
        labels: ['UX'],
        due: 1,
      },
      {
        col: 2,
        title: 'Cálculo de frete por CEP',
        priority: 'high',
        assignees: ['bruno'],
        labels: ['Backend'],
        due: -1,
      },
      {
        col: 3,
        title: 'Protótipo navegável aprovado',
        priority: 'medium',
        assignees: ['elisa'],
        labels: ['UX'],
        due: -6,
      },
      {
        col: 3,
        title: 'Estrutura da API de pedidos',
        priority: 'high',
        assignees: ['bruno'],
        labels: ['Backend'],
        due: -8,
      },
      {
        col: 3,
        title: 'Configurar build nas lojas',
        priority: 'low',
        assignees: ['diego'],
        labels: [],
        due: -4,
      },
    ],
  },
  {
    name: 'Site Institucional',
    description: 'Redesign do site e nova página de planos',
    icon: 'globe',
    iconColor: '#3b82f6',
    labels: [
      ['Conteúdo', '#f59e0b'],
      ['Design', '#ec4899'],
      ['SEO', '#14b8a6'],
    ],
    tasks: [
      {
        col: 0,
        title: 'Página de cases de clientes',
        priority: 'medium',
        assignees: ['fabio'],
        labels: ['Conteúdo'],
        due: 8,
      },
      {
        col: 0,
        title: 'Formulário de contato com reCAPTCHA',
        priority: 'low',
        assignees: ['carla'],
        labels: [],
        due: 10,
      },
      {
        col: 1,
        title: 'Nova home com vídeo',
        description:
          'Home nova com vídeo curto de abertura e chamada para o orçamento.\n\n- Vídeo de até 20 segundos, sem som\n- Botão "Pedir orçamento" visível sem rolar\n- Versão mobile aprovada pelo cliente',
        priority: 'high',
        assignees: ['elisa', 'carla'],
        labels: ['Design'],
        start: -2,
        due: 3,
        checklist: [
          ['Roteiro do vídeo aprovado', true],
          ['Layout desktop', true],
          ['Layout mobile', false],
          ['Publicar em homologação', false],
        ],
        comments: [
          ['elisa', 'Subi o layout desktop. Marina, consegue dar uma olhada até amanhã?'],
          ['carla', 'Vídeo já comprimido, ficou com 2 MB.'],
        ],
      },
      {
        col: 1,
        title: 'Meta tags e sitemap',
        priority: 'medium',
        assignees: ['fabio'],
        labels: ['SEO'],
        due: 5,
      },
      {
        col: 2,
        title: 'Textos da página de planos',
        priority: 'medium',
        assignees: ['fabio', 'ana'],
        labels: ['Conteúdo'],
        due: 1,
      },
      {
        col: 3,
        title: 'Guia de estilo do site',
        priority: 'medium',
        assignees: ['elisa'],
        labels: ['Design'],
        due: -5,
      },
    ],
  },
  {
    name: 'Atendimento',
    description: 'Melhorias no suporte e base de conhecimento',
    icon: 'headphones',
    iconColor: '#f59e0b',
    labels: [
      ['Processo', '#6366f1'],
      ['Cliente', '#10b981'],
    ],
    tasks: [
      {
        col: 0,
        title: 'Artigos da central de ajuda',
        priority: 'low',
        assignees: ['fabio'],
        labels: ['Processo'],
        due: 14,
      },
      {
        col: 1,
        title: 'Responder pesquisa de satisfação',
        priority: 'medium',
        assignees: ['ana'],
        labels: ['Cliente'],
        due: 2,
      },
      {
        col: 1,
        title: 'Treinar equipe no novo fluxo',
        priority: 'high',
        assignees: ['bruno', 'fabio'],
        labels: ['Processo'],
        due: 0,
      },
      {
        col: 3,
        title: 'Mapear dúvidas mais frequentes',
        priority: 'medium',
        assignees: ['fabio'],
        labels: ['Processo'],
        due: -3,
      },
    ],
  },
];

const MARKETING: ProjectSeed[] = [
  {
    name: 'Campanha de Verão',
    description: 'Lançamento da coleção de verão nas redes',
    icon: 'sun',
    iconColor: '#ef4444',
    labels: [
      ['Redes sociais', '#ec4899'],
      ['Mídia paga', '#8b5cf6'],
    ],
    tasks: [
      {
        col: 0,
        title: 'Roteiro dos vídeos curtos',
        priority: 'medium',
        assignees: ['fabio'],
        labels: ['Redes sociais'],
        due: 5,
      },
      {
        col: 1,
        title: 'Peças para o feed',
        priority: 'high',
        assignees: ['elisa'],
        labels: ['Redes sociais'],
        due: 2,
      },
      {
        col: 1,
        title: 'Público e orçamento dos anúncios',
        priority: 'medium',
        assignees: ['ana'],
        labels: ['Mídia paga'],
        due: 3,
      },
      {
        col: 2,
        title: 'Calendário de posts de dezembro',
        priority: 'medium',
        assignees: ['fabio', 'elisa'],
        labels: ['Redes sociais'],
        due: 1,
      },
      {
        col: 3,
        title: 'Briefing da campanha',
        priority: 'high',
        assignees: ['ana'],
        labels: [],
        due: -7,
      },
    ],
  },
];

async function main() {
  if (await prisma.company.findUnique({ where: { taxId: TAX_ID } })) {
    console.log('Empresa demo já existe. Nada a fazer.');
    return;
  }

  const passwordHash = await bcrypt.hash(PASSWORD, 10);
  const users = {} as Record<Pessoa, string>;
  for (const p of PESSOAS) {
    const u = await prisma.user.upsert({
      where: { email: `${p.key}@exemplo.com.br` },
      update: {},
      create: {
        email: `${p.key}@exemplo.com.br`,
        name: p.name,
        passwordHash,
        mustResetPassword: false,
        tutorialSeenAt: new Date(),
      },
    });
    users[p.key] = u.id;
  }
  const ana = users.ana;

  const company = await prisma.company.create({
    data: { legalName: 'Aurora Studio Criativo', taxId: TAX_ID, createdById: ana },
  });
  await prisma.subscription.create({
    data: { companyId: company.id, status: 'trial', purchasedSeats: 6, trialEndsAt: dia(5) },
  });

  await prisma.membership.create({
    data: { userId: ana, resourceType: 'company', resourceId: company.id, role: 'admin' },
  });
  for (const p of PESSOAS.filter((x) => x.key !== 'ana')) {
    await prisma.membership.create({
      data: {
        userId: users[p.key],
        resourceType: 'company',
        resourceId: company.id,
        role: 'member',
      },
    });
  }

  const ids: Record<string, string> = { companyId: '' };
  let pilotTaskId = '';
  let checkoutTaskId = '';
  const runningTasks: { task: string; user: Pessoa; minutes: number }[] = [];

  for (const [wsName, wsDesc, projects, admin] of [
    ['Produto', 'Apps, site e atendimento', PRODUTO, 'bruno'],
    ['Marketing', 'Campanhas e conteúdo', MARKETING, 'fabio'],
  ] as const) {
    const ws = await prisma.workspace.create({
      data: { companyId: company.id, name: wsName, description: wsDesc, createdById: ana },
    });
    if (wsName === 'Produto') ids.workspaceId = ws.id;
    for (const p of PESSOAS) {
      await prisma.membership.create({
        data: {
          userId: users[p.key],
          resourceType: 'workspace',
          resourceId: ws.id,
          role: p.key === admin ? 'workspace_admin' : 'member',
        },
      });
    }

    for (const pr of projects) {
      const project = await prisma.project.create({
        data: {
          workspaceId: ws.id,
          name: pr.name,
          description: pr.description,
          icon: pr.icon,
          iconColor: pr.iconColor,
          createdById: ana,
        },
      });
      if (pr.name === 'App Mobile') ids.projectId = project.id;
      const cols: { id: string }[] = [];
      for (const [i, c] of COLUNAS.entries()) {
        cols.push(
          await prisma.column.create({
            data: {
              projectId: project.id,
              name: c.name,
              color: c.color,
              isDone: c.isDone,
              order: (i + 1) * 1000,
            },
          }),
        );
      }
      const labels: Record<string, string> = {};
      for (const [name, color] of pr.labels) {
        labels[name] = (
          await prisma.label.create({ data: { projectId: project.id, name, color } })
        ).id;
      }

      const orderPorColuna = [0, 0, 0, 0];
      let n = 0;
      for (const t of pr.tasks) {
        n += 1;
        orderPorColuna[t.col] += 1000;
        const task = await prisma.task.create({
          data: {
            projectId: project.id,
            columnId: cols[t.col].id,
            taskNumber: n,
            title: t.title,
            description: t.description ?? null,
            priority: t.priority ?? 'medium',
            order: orderPorColuna[t.col],
            reporterId: ana,
            createdById: ana,
            startDate: t.start !== undefined ? dia(t.start) : null,
            dueDate: t.due !== undefined ? dia(t.due) : null,
            createdAt: new Date(Date.now() - (20 - n) * DAY),
          },
        });
        for (const a of t.assignees) {
          await prisma.taskAssignee.create({ data: { taskId: task.id, userId: users[a] } });
        }
        for (const l of t.labels ?? []) {
          await prisma.taskLabel.create({ data: { taskId: task.id, labelId: labels[l] } });
        }
        for (const [i, [title, completed]] of (t.checklist ?? []).entries()) {
          await prisma.taskChecklist.create({
            data: { taskId: task.id, title, completed, order: (i + 1) * 1000, createdById: ana },
          });
        }
        for (const [i, [who, content]] of (t.comments ?? []).entries()) {
          await prisma.taskComment.create({
            data: {
              taskId: task.id,
              userId: users[who],
              content,
              createdAt: new Date(Date.now() - (t.comments!.length - i) * 3_600_000),
            },
          });
        }
        if (t.title === 'Checkout com Pix') checkoutTaskId = task.id;
        if (t.title === 'Nova home com vídeo') pilotTaskId = task.id;
        if (t.title === 'Crash ao abrir o carrinho vazio')
          runningTasks.push({ task: task.id, user: 'diego', minutes: 47 });
        if (t.title === 'Login com Google e Apple')
          runningTasks.push({ task: task.id, user: 'carla', minutes: 83 });
        if (t.title === 'Treinar equipe no novo fluxo')
          runningTasks.push({ task: task.id, user: 'bruno', minutes: 22 });
        if (t.title === 'Peças para o feed')
          runningTasks.push({ task: task.id, user: 'elisa', minutes: 128 });
      }
      await prisma.project.update({ where: { id: project.id }, data: { taskCounter: n } });
    }

    // Eventos da semana, visíveis para a equipe
    if (wsName === 'Produto') {
      // Dias relativos a hoje: espalha pela semana em horário comercial.
      const eventos: [string, number, number, number, string][] = [
        ['Planejamento da sprint', -2, 10, 90, '#3b82f6'],
        ['Alinhamento com o cliente', -2, 14, 60, '#f59e0b'],
        ['Daily do produto', -1, 10, 30, '#16a34a'],
        ['Revisão de design', -1, 15, 60, '#ec4899'],
        ['Daily do produto', 0, 10, 30, '#16a34a'],
        ['Entrevista com usuários', 0, 13, 90, '#14b8a6'],
        ['Daily do produto', 1, 10, 30, '#16a34a'],
        ['Reunião com cliente', 1, 14, 60, '#f59e0b'],
        ['Demo da sprint', 2, 11, 60, '#8b5cf6'],
        ['Retrospectiva', 2, 16, 60, '#8b5cf6'],
      ];
      for (const [title, d, h, min, color] of eventos) {
        const startsAt = hora(d, h);
        const ev = await prisma.calendarEvent.create({
          data: {
            ownerId: ana,
            companyId: company.id,
            workspaceId: ws.id,
            title,
            color,
            startsAt,
            endsAt: new Date(startsAt.getTime() + min * 60_000),
            visibility: 'shared',
          },
        });
        for (const p of PESSOAS.filter((x) => x.key !== 'ana')) {
          await prisma.calendarEventAttendee.create({
            data: { eventId: ev.id, userId: users[p.key], status: 'accepted' },
          });
        }
      }
    }
  }

  // Sessões de tempo rodando (painel de atividades)
  for (const r of runningTasks) {
    await prisma.taskSession.create({
      data: {
        taskId: r.task,
        userId: users[r.user],
        status: 'running',
        startedAt: new Date(Date.now() - r.minutes * 60_000),
        resumedAt: new Date(Date.now() - r.minutes * 60_000),
      },
    });
  }

  // Convidado externo (link público) na task do site
  const rawToken = crypto.randomBytes(32).toString('base64url');
  const guest = await prisma.taskGuest.create({
    data: {
      taskId: pilotTaskId,
      name: 'Marina (cliente)',
      phoneE164: '+5511900000000',
      email: 'marina@cliente-exemplo.com.br',
      tokenHash: crypto.createHash('sha256').update(rawToken).digest('hex'),
      rawToken,
      invitedById: ana,
      expiresAt: dia(30),
    },
  });
  await prisma.taskComment.create({
    data: {
      taskId: pilotTaskId,
      guestId: guest.id,
      content: 'Adorei o desktop! Só deixaria o botão de orçamento em verde.',
    },
  });

  ids.companyId = company.id;
  ids.checkoutTaskId = checkoutTaskId;
  ids.guestPath = `/public/task/${rawToken}`;
  console.log('Empresa demo criada.');
  console.log(`DEMO_IDS=${JSON.stringify(ids)}`);
  console.log(`COMPANY_ID=${company.id}`);
  console.log(`CHECKOUT_TASK_ID=${checkoutTaskId}`);
  console.log(`GUEST_PATH=/public/task/${rawToken}`);
  console.log(`Login: ana@exemplo.com.br / ${PASSWORD}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => void prisma.$disconnect());
