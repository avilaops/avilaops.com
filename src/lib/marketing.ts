export const briefingTopics = [
  { id: 'software', label: 'Software sob medida' },
  { id: 'parceria', label: 'Parceria para execução técnica' },
  { id: 'site', label: 'Site e presença digital' },
  { id: 'automacao', label: 'Automação e integrações' },
  { id: 'crm', label: 'CRM e atendimento' },
  { id: 'erp', label: 'ERP e gestão' },
  { id: 'e-commerce', label: 'E-Commerce' },
  { id: 'mail', label: 'Mail' },
  { id: 'cms', label: 'CMS' },
  { id: 'tms', label: 'TMS' },
  { id: 'orientacao', label: 'Ainda quero entender as possibilidades' },
] as const;

export interface BriefingFields {
  name: string;
  company: string;
  solution: string;
  email?: string;
  message?: string;
}

export function buildBriefingMessage(
  fields: BriefingFields,
  language = 'pt-BR',
): string {
  const english = language === 'en-US';
  const lines = [
    english
      ? `Hello! I'm ${fields.name.trim()} from ${fields.company.trim()}.`
      : `Olá! Sou ${fields.name.trim()}, da empresa ${fields.company.trim()}.`,
    `${english ? 'I need' : 'Preciso de'}: ${fields.solution.trim()}`,
  ];
  if (fields.email?.trim())
    lines.push(`${english ? 'Email' : 'E-mail'}: ${fields.email.trim()}`);
  if (fields.message?.trim()) lines.push('', fields.message.trim());
  return lines.join('\n');
}

export function briefingPreset(search: string, pathname = ''): string {
  const params = new URLSearchParams(search);
  const raw = params.get('solucao') ?? params.get('interesse');
  const requested = raw === 'ecommerce' || raw === 'e-commerce-b2b' ? 'e-commerce' : raw;
  if (requested !== null)
    return briefingTopics.some((topic) => topic.id === requested)
      ? requested
      : '';
  const paths: Record<string, string> = {
    '/mail': 'mail',
    '/cms': 'cms',
    '/crm': 'crm',
    '/erp': 'erp',
    '/lojas': 'e-commerce',
    '/tms': 'tms',
  };
  return paths[pathname.replace(/^\/en(?=\/)/, '').replace(/\/$/, '')] ?? '';
}

const fold = (value: string) =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
const steps = {
  orientacao: {
    title: 'Vamos entender o próximo passo da sua empresa.',
    description:
      'Conte o que você precisa organizar. A equipe continua a conversa pelo WhatsApp.',
    resourceHref: '/servicos/',
    resourceLabel: 'Explorar as soluções',
  },
  crm: {
    title: 'Um próximo passo para acompanhar seus clientes.',
    description:
      'Conheça o CRM ou conte como sua equipe organiza contatos e oportunidades hoje.',
    resourceHref: '/crm/',
    resourceLabel: 'Conhecer o CRM',
  },
  'e-commerce': {
    title: 'Leve essa decisão para a operação da sua loja.',
    description:
      'Conheça o E-Commerce ou descreva como sua empresa quer vender online.',
    resourceHref: '/lojas/',
    resourceLabel: 'Conhecer o E-Commerce',
  },
  mail: {
    title: 'Organize o e-mail profissional da sua empresa.',
    description:
      'Conheça o Mail ou conte o que sua equipe precisa no dia a dia do e-mail.',
    resourceHref: '/mail/',
    resourceLabel: 'Conhecer o Mail',
  },
  automacao: {
    title: 'Escolha uma rotina para simplificar.',
    description:
      'Explore as possibilidades de automação ou descreva uma tarefa que sua equipe repete hoje.',
    resourceHref: '/automacao-para-pequenas-empresas/',
    resourceLabel: 'Explorar automações',
  },
  site: {
    title: 'Defina o próximo passo da sua presença digital.',
    description:
      'Veja como sites e presença digital entram na sua operação ou descreva o projeto que tem em mente.',
    resourceHref: '/presenca-digital-para-pequenas-empresas/',
    resourceLabel: 'Explorar presença digital',
  },
  tms: {
    title: 'Converse sobre a operação de transporte.',
    description:
      'Conheça o TMS ou conte como sua empresa organiza o transporte hoje.',
    resourceHref: '/tms/',
    resourceLabel: 'Conhecer o TMS',
  },
} as const;

export function articleNextStep(title: string, description: string) {
  const heading = fold(title);
  const text = fold(`${title} ${description}`);
  let topic: keyof typeof steps = 'orientacao';
  if (
    !/clonado|golpe|vazamento|\blgpd\b|privacidade|dados pessoais|titular dos dados/.test(
      heading,
    )
  ) {
    if (/\bcrm\b/.test(text)) topic = 'crm';
    else if (/e-commerce|ecommerce|loja virtual|carrinho|checkout/.test(text))
      topic = 'e-commerce';
    else if (/e-?mail|\bspf\b|\bdkim\b|\bdmarc\b/.test(text)) topic = 'mail';
    else if (/\btms\b|roteirizacao|gestao de transporte/.test(text))
      topic = 'tms';
    else if (/automatiz|automacao|integrac|whatsapp/.test(text))
      topic = 'automacao';
    else if (/\bsite\b|landing page|dominio|hospedagem/.test(text))
      topic = 'site';
  }
  return {
    ...steps[topic],
    briefingHref: `/criar-meu-resumo/?interesse=${topic}`,
    topic,
  };
}
