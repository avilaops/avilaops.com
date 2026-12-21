import site from '../../config/site.json';
import { languageLink } from '../lib/i18n';
export { site };
const [primary, ...secondary] = site.name.split(' ');
export const brand = { primary, secondary: secondary.join(' ') };

export const products = [
  {
    name: 'Mail',
    icon: 'Mail',
    href: '/mail/',
    menuDescription: 'E-mail com a sua marca',
    text: 'Sua marca em cada conversa.',
    detail:
      'E-mail profissional com domínio próprio para uma presença mais confiável.',
  },
  {
    name: 'CRM',
    icon: 'Users',
    href: '/crm/',
    menuDescription: 'Relacionamentos que avançam',
    text: 'Nenhuma boa oportunidade perdida.',
    detail: 'Contatos, histórico e próximos passos em um só lugar.',
  },
  {
    name: 'ERP',
    icon: 'Box',
    href: '/erp/',
    menuDescription: 'Uma visão de toda a empresa',
    text: 'A empresa falando a mesma língua.',
    detail: 'Conecte processos e tenha uma visão mais clara da operação.',
  },
  {
    name: 'E-Commerce',
    icon: 'ShoppingBag',
    href: '/lojas/',
    menuDescription: 'Seu próximo canal de vendas',
    text: 'Sua próxima venda começa aqui.',
    detail:
      'Uma experiência de compra com o jeito e a identidade da sua empresa.',
  },
  {
    name: 'CMS',
    icon: 'Code2',
    href: '/cms/',
    menuDescription: 'Conteúdo sob seu controle',
    text: 'Sua presença. Seu conteúdo.',
    detail: 'Uma estrutura para publicar, organizar e evoluir seu site.',
  },
  {
    name: 'TMS',
    icon: 'Truck',
    href: '/tms/',
    menuDescription: 'Logística conectada',
    text: 'Do pedido à próxima entrega.',
    detail:
      'Tecnologia para conectar o transporte ao restante da sua operação.',
  },
] as const;

export const railApplications = [
  ...products.map(({ name, href, icon }) => ({ name, href, icon, image: '' })),
  {
    name: 'EngOps',
    href: '/engops/',
    icon: 'HardHat',
    image: '',
  },
  {
    name: 'ArxisBIM',
    href: 'https://app.arxisbim.com.br/',
    icon: 'Layers3',
    image: '',
  },
  {
    name: 'n8n',
    href: '/n8n/',
    icon: 'Workflow',
    image: '/brand/n8n.svg',
  },
] as const;

export const primaryLinks = [
  { label: 'Soluções', href: '/servicos/' },
  { label: 'Segmentos', href: '/segmentos/' },
  { label: 'Conteúdo', href: '/blog/' },
];

const enHref = (href: string) => languageLink(href, 'en-US').href;
export const englishPrimaryLinks = [
  { label: 'Solutions', href: enHref('/servicos/') },
  { label: 'Industries', href: enHref('/segmentos/') },
  { label: 'Resources', href: enHref('/blog/') },
];
export const englishNavigationGroups = [
  {
    title: 'Products for your operation',
    links: products.map((product, index) => ({
      label: product.name,
      href: enHref(product.href),
      description: [
        'Email with your own domain',
        'Customer relationships that move forward',
        'A clear view of your business',
        'Your next sales channel',
        'Your content under your control',
        'Connected logistics',
      ][index],
    })),
  },
  {
    title: 'From challenge to solution',
    links: [
      {
        label: 'Digital presence',
        href: enHref('/presenca-digital-para-pequenas-empresas/'),
        description: 'Get found. Be remembered.',
      },
      {
        label: 'Automation',
        href: enHref('/automacao-para-pequenas-empresas/'),
        description: 'More time for what matters',
      },
      {
        label: 'WhatsApp',
        href: enHref('/automatizar-whatsapp/'),
        description: 'Customer service with context',
      },
      {
        label: 'Websites and experiences',
        href: enHref('/servicos/'),
        description: 'A presence that fits your company',
      },
      {
        label: 'For your industry',
        href: enHref('/segmentos/'),
        description: 'Technology in your context',
      },
    ],
  },
  {
    title: 'Knowledge for better decisions',
    links: [
      {
        label: 'B2B library',
        href: enHref('/blog/'),
        description: 'Practical guides for running a business',
      },
      {
        label: 'Comparisons',
        href: enHref('/comparativos/'),
        description: 'Make informed choices',
      },
      {
        label: 'Artificial intelligence',
        href: enHref('/guias/ia/'),
        description: 'From possibility to practice',
      },
      {
        label: 'QR Code generator',
        href: enHref('/ferramentas/gerador-qrcode/'),
        description: 'Create and download free QR Codes',
      },
      {
        label: 'Glossary',
        href: enHref('/glossario/'),
        description: 'Technology in plain language',
      },
      {
        label: 'Frequently asked questions',
        href: enHref('/faq/'),
        description: 'Straightforward answers',
      },
    ],
  },
];
export const englishFooterGroups = [
  {
    title: 'Build with us',
    links: [
      { label: 'Solutions', href: enHref('/servicos/') },
      { label: 'Industries', href: enHref('/segmentos/') },
      { label: 'Describe your project', href: enHref('/criar-meu-resumo/') },
      { label: 'Contact', href: enHref('/contato/') },
    ],
  },
  {
    title: 'Make informed decisions',
    links: [
      { label: 'B2B library', href: enHref('/blog/') },
      { label: 'Comparisons', href: enHref('/comparativos/') },
      { label: 'Artificial intelligence', href: enHref('/guias/ia/') },
      { label: 'QR Code generator', href: enHref('/ferramentas/gerador-qrcode/') },
      { label: 'Glossary', href: enHref('/glossario/') },
    ],
  },
  {
    title: 'Transparency',
    links: [
      { label: 'Privacy policy', href: enHref('/politica-de-privacidade/') },
      { label: 'Terms of service', href: enHref('/termos-de-servico/') },
      { label: 'Your data', href: enHref('/exclusao-de-dados/') },
      { label: 'Frequently asked questions', href: enHref('/faq/') },
    ],
  },
];

export const navigationGroups = [
  {
    title: 'Produtos para a sua operação',
    links: products.map((p) => ({
      label: p.name,
      href: p.href,
      description: p.menuDescription,
    })),
  },
  {
    title: 'Do desafio à solução',
    links: [
      {
        label: 'Presença digital',
        href: '/presenca-digital-para-pequenas-empresas/',
        description: 'Seja encontrado. Seja lembrado.',
      },
      {
        label: 'Automação',
        href: '/automacao-para-pequenas-empresas/',
        description: 'Mais tempo para o que importa',
      },
      {
        label: 'WhatsApp',
        href: '/automatizar-whatsapp/',
        description: 'Atendimento com contexto',
      },
      {
        label: 'Sites e experiências',
        href: '/servicos/',
        description: 'Uma presença à sua altura',
      },
      {
        label: 'Para o seu segmento',
        href: '/segmentos/',
        description: 'Tecnologia no seu contexto',
      },
    ],
  },
  {
    title: 'Conhecimento para decidir',
    links: [
      {
        label: 'Biblioteca B2B',
        href: '/blog/',
        description: 'Guias práticos para quem empreende',
      },
      {
        label: 'Comparativos',
        href: '/comparativos/',
        description: 'Escolhas bem informadas',
      },
      {
        label: 'Inteligência artificial',
        href: '/guias/ia/',
        description: 'Da possibilidade à prática',
      },
      {
        label: 'Gerador de QR Code',
        href: '/ferramentas/gerador-qrcode/',
        description: 'Crie e baixe códigos grátis',
      },
      {
        label: 'Glossário',
        href: '/glossario/',
        description: 'Tecnologia em bom português',
      },
      {
        label: 'Perguntas frequentes',
        href: '/faq/',
        description: 'Respostas sem rodeios',
      },
    ],
  },
];

export const footerGroups = [
  {
    title: 'Construa com a gente',
    links: [
      { label: 'Soluções', href: '/servicos/' },
      { label: 'Segmentos', href: '/segmentos/' },
      { label: 'Conte sua ideia', href: '/criar-meu-resumo/' },
      { label: 'Contato', href: '/contato/' },
    ],
  },
  {
    title: 'Para decidir melhor',
    links: [
      { label: 'Biblioteca B2B', href: '/blog/' },
      { label: 'Comparativos', href: '/comparativos/' },
      { label: 'Inteligência artificial', href: '/guias/ia/' },
      { label: 'Gerador de QR Code', href: '/ferramentas/gerador-qrcode/' },
      { label: 'Glossário', href: '/glossario/' },
    ],
  },
  {
    title: 'Transparência',
    links: [
      { label: 'Privacidade', href: '/politica-de-privacidade/' },
      { label: 'Termos de serviço', href: '/termos-de-servico/' },
      { label: 'Seus dados', href: '/exclusao-de-dados/' },
      { label: 'Perguntas frequentes', href: '/faq/' },
    ],
  },
];
