import site from '../../config/site.json';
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
    href: 'https://engops.avilaops.com/',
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
    href: 'https://n8n.avilaops.com/',
    icon: 'Workflow',
    image: '/brand/n8n.svg',
  },
] as const;

export const primaryLinks = [
  { label: 'Soluções', href: '/servicos/' },
  { label: 'Segmentos', href: '/segmentos/' },
  { label: 'Conteúdo', href: '/blog/' },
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
