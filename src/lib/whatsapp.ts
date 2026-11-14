export interface WhatsAppContactOptions {
  language?: string;
  intent?: 'project' | 'partnership';
  subject?: string;
}

const subjects: Record<string, string> = {
  crm: 'CRM',
  erp: 'ERP',
  mail: 'Mail',
  cms: 'CMS',
  tms: 'TMS',
  'e-commerce': 'E-Commerce',
  site: 'site',
  automacao: 'automação e integrações',
};

/** Native contact links work without JavaScript, cookies or a completed form. */
export function whatsappContactHref(
  phone: string,
  options: WhatsAppContactOptions = {},
): string {
  const english = options.language === 'en-US';
  const message =
    options.intent === 'partnership'
      ? english
        ? 'Hello! I represent an agency or consultancy and would like to discuss technical delivery for our projects.'
        : 'Olá! Represento uma agência ou consultoria e quero conversar sobre execução técnica para nossos projetos.'
      : options.subject
        ? english
          ? `Hello! I'd like to discuss ${options.subject} for my business.`
          : `Olá! Quero conversar sobre ${options.subject} para a minha empresa.`
        : english
          ? "Hello! I'd like to discuss custom software development for my business."
          : 'Olá! Quero desenvolver um software sob medida para a minha empresa. Podemos conversar?';
  return `https://wa.me/${phone.replace(/\D/g, '')}?text=${encodeURIComponent(message)}`;
}

export function whatsappContext(
  pathname: string,
  search = '',
): WhatsAppContactOptions {
  const language = /^\/en(?:\/|$)/.test(pathname) ? 'en-US' : 'pt-BR';
  const path = pathname.replace(/^\/en(?=\/|$)/, '').replace(/\/$/, '');
  const requested = new URLSearchParams(search).get('interesse');
  const intent =
    requested === 'parceria' || ['/parceiros', '/partners'].includes(path)
      ? 'partnership'
      : 'project';
  const product = (
    {
      '/lojas': 'e-commerce',
      '/mail': 'mail',
      '/crm': 'crm',
      '/erp': 'erp',
      '/cms': 'cms',
      '/tms': 'tms',
      '/email-profissional': 'mail',
      '/crm-para-pequenas-empresas': 'crm',
      '/automacao-para-pequenas-empresas': 'automacao',
      '/automatizar-minha-empresa': 'automacao',
      '/automatizar-whatsapp': 'automacao',
      '/n8n': 'automacao',
      '/presenca-digital-para-pequenas-empresas': 'site',
      '/site-profissional-vs-instagram': 'site',
    } as Record<string, string>
  )[path];
  const topic = requested && requested in subjects ? requested : product;
  let subject = topic ? subjects[topic] : undefined;
  if (language === 'en-US' && topic === 'site') subject = 'a website';
  if (language === 'en-US' && topic === 'automacao')
    subject = 'automation and integrations';
  return { language, intent, subject };
}
