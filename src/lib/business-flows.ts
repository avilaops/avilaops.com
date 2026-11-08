import { topicIcons } from './flow-icons.ts';
type Pair = readonly [string, string];
type Step = readonly [Pair, Pair];
export type FlowTopic = keyof typeof definitions;
const definitions = {
  overview: {
    title: [
      'Da primeira conversa à operação conectada.',
      'From the first conversation to connected operations.',
    ],
    intro: [
      'Veja como a informação pode acompanhar sua empresa, sem se perder entre ferramentas.',
      'See how information can move through your business without getting lost between tools.',
    ],
    steps: [
      [
        ['Seu site', 'Your website'],
        [
          'Uma pessoa encontra sua empresa e envia uma solicitação.',
          'Someone finds your business and sends an enquiry.',
        ],
      ],
      [
        ['CRM', 'CRM'],
        [
          'O contato ganha histórico, contexto e um responsável.',
          'The contact gains history, context and an owner.',
        ],
      ],
      [
        ['n8n', 'n8n'],
        [
          'Regras definidas encaminham as informações entre os sistemas.',
          'Defined rules route information between systems.',
        ],
      ],
      [
        ['ERP', 'ERP'],
        [
          'Dados conferidos dão continuidade à operação.',
          'Validated information keeps operations moving.',
        ],
      ],
      [
        ['Sua equipe', 'Your team'],
        [
          'As pessoas acompanham o processo e tratam as exceções.',
          'People monitor the process and handle exceptions.',
        ],
      ],
    ],
  },
  crm: {
    title: [
      'Um contato. Um caminho claro até a próxima conversa.',
      'One contact. A clear path to the next conversation.',
    ],
    intro: [
      'Visualize um exemplo de acompanhamento comercial, com contexto em cada etapa.',
      'Explore a sales follow-up example with context at every stage.',
    ],
    steps: [
      [
        ['Novo contato', 'New contact'],
        [
          'Receba a solicitação e registre sua origem.',
          'Receive the enquiry and record its source.',
        ],
      ],
      [
        ['Qualificação', 'Qualification'],
        [
          'Entenda a necessidade e defina o responsável.',
          'Understand the need and assign an owner.',
        ],
      ],
      [
        ['Oportunidade', 'Opportunity'],
        [
          'Organize o histórico e a próxima ação no CRM.',
          'Organise the history and next action in CRM.',
        ],
      ],
      [
        ['Proposta', 'Proposal'],
        [
          'Acompanhe o envio e as dúvidas do cliente.',
          'Track the proposal and customer questions.',
        ],
      ],
      [
        ['Continuidade', 'Follow-up'],
        [
          'Registre o resultado e combine o próximo contato.',
          'Record the outcome and agree on the next contact.',
        ],
      ],
    ],
  },
  commerce: {
    title: [
      'Do pedido à entrega, com as etapas à vista.',
      'From order to delivery, with every step in view.',
    ],
    intro: [
      'Um exemplo de como conectar o E-Commerce à rotina da equipe.',
      'An example of connecting E-Commerce with your team’s day-to-day work.',
    ],
    steps: [
      [
        ['Pedido', 'Order'],
        [
          'O cliente escolhe os itens e envia o pedido.',
          'The customer chooses items and places an order.',
        ],
      ],
      [
        ['Conferência', 'Validation'],
        [
          'Confira os dados e a disponibilidade dos produtos.',
          'Check the details and product availability.',
        ],
      ],
      [
        ['Gestão', 'Management'],
        [
          'Encaminhe o pedido conferido para o ERP.',
          'Send the validated order to ERP.',
        ],
      ],
      [
        ['Expedição', 'Fulfillment'],
        [
          'A equipe organiza a separação e o envio.',
          'The team prepares and dispatches the items.',
        ],
      ],
      [
        ['Cliente', 'Customer'],
        [
          'Mantenha o cliente informado sobre os próximos passos.',
          'Keep the customer informed about next steps.',
        ],
      ],
    ],
  },
  erp: {
    title: [
      'Uma venda conectada às próximas decisões.',
      'A sale connected to the decisions that follow.',
    ],
    intro: [
      'Entenda o encadeamento de uma operação de venda, da entrada à conferência.',
      'Understand a sales operation from entry through review.',
    ],
    steps: [
      [
        ['Pedido', 'Order'],
        [
          'Registre os itens, quantidades e dados da venda.',
          'Record the items, quantities and sale details.',
        ],
      ],
      [
        ['Estoque', 'Inventory'],
        [
          'Confira a disponibilidade e as divergências.',
          'Check availability and discrepancies.',
        ],
      ],
      [
        ['Financeiro', 'Finance'],
        [
          'Organize as informações financeiras da operação.',
          'Organise the operation’s financial information.',
        ],
      ],
      [
        ['Execução', 'Execution'],
        [
          'Encaminhe o que foi aprovado para a equipe responsável.',
          'Route approved work to the responsible team.',
        ],
      ],
      [
        ['Conferência', 'Review'],
        [
          'Revise os registros e trate os ajustes necessários.',
          'Review records and handle required adjustments.',
        ],
      ],
    ],
  },
  mail: {
    title: [
      'Toda mensagem merece contexto e continuidade.',
      'Every message deserves context and continuity.',
    ],
    intro: [
      'Veja uma rotina simples de comunicação com o domínio da empresa.',
      'See a simple communication workflow using your business domain.',
    ],
    steps: [
      [
        ['Mensagem', 'Message'],
        [
          'Uma solicitação chega ao e-mail da empresa.',
          'An enquiry arrives at your business email.',
        ],
      ],
      [
        ['Organização', 'Organisation'],
        [
          'Identifique o assunto e a pessoa responsável.',
          'Identify the subject and responsible person.',
        ],
      ],
      [
        ['Resposta', 'Reply'],
        [
          'Responda com os dados necessários para seguir.',
          'Reply with the information needed to move forward.',
        ],
      ],
      [
        ['Histórico', 'History'],
        [
          'Preserve a conversa para futuras consultas.',
          'Keep the conversation for future reference.',
        ],
      ],
      [
        ['Próxima ação', 'Next action'],
        [
          'Combine o retorno ou encaminhe a solicitação.',
          'Agree on a follow-up or route the enquiry.',
        ],
      ],
    ],
  },
  cms: {
    title: [
      'Da ideia à página publicada, com revisão.',
      'From idea to published page, with a review.',
    ],
    intro: [
      'Um caminho editorial para manter o conteúdo claro e organizado.',
      'An editorial workflow to keep content clear and organised.',
    ],
    steps: [
      [
        ['Objetivo', 'Goal'],
        [
          'Defina para quem é a página e o que ela deve comunicar.',
          'Define who the page is for and what it should communicate.',
        ],
      ],
      [
        ['Conteúdo', 'Content'],
        [
          'Prepare os textos, imagens e informações.',
          'Prepare the copy, images and information.',
        ],
      ],
      [
        ['Prévia', 'Preview'],
        [
          'Confira a apresentação antes de publicar.',
          'Check the presentation before publishing.',
        ],
      ],
      [
        ['Revisão', 'Review'],
        [
          'Valide conteúdo, links e próximos passos.',
          'Validate content, links and next steps.',
        ],
      ],
      [
        ['Publicação', 'Publication'],
        [
          'Publique e mantenha as informações atualizadas.',
          'Publish and keep the information up to date.',
        ],
      ],
    ],
  },
  tms: {
    title: [
      'Cada entrega tem um percurso para acompanhar.',
      'Every delivery has a journey to follow.',
    ],
    intro: [
      'Visualize a sequência de uma operação de transporte e seus pontos de conferência.',
      'Explore a transport operation and its review points.',
    ],
    steps: [
      [
        ['Demanda', 'Request'],
        [
          'Reúna os dados da coleta ou entrega.',
          'Gather collection or delivery details.',
        ],
      ],
      [
        ['Planejamento', 'Planning'],
        [
          'Organize a sequência de paradas e responsáveis.',
          'Organise the stops and responsibilities.',
        ],
      ],
      [
        ['Despacho', 'Dispatch'],
        [
          'Confira a carga e registre a saída.',
          'Check the load and record its departure.',
        ],
      ],
      [
        ['Acompanhamento', 'Tracking'],
        [
          'Acompanhe os registros e possíveis ocorrências.',
          'Monitor updates and possible incidents.',
        ],
      ],
      [
        ['Conclusão', 'Completion'],
        [
          'Confira a entrega e os registros da operação.',
          'Review the delivery and operation records.',
        ],
      ],
    ],
  },
  engineering: {
    title: [
      'Da ordem de serviço a um dossiê organizado.',
      'From service order to an organised case file.',
    ],
    intro: [
      'Um exemplo de organização documental para a rotina de engenharia.',
      'A document organisation example for engineering operations.',
    ],
    steps: [
      [
        ['Ordem de serviço', 'Service order'],
        [
          'Confira o escopo, o prazo e os responsáveis.',
          'Check the scope, deadline and owners.',
        ],
      ],
      [
        ['Documentos', 'Documents'],
        [
          'Reúna os arquivos e identifique suas versões.',
          'Gather files and identify their versions.',
        ],
      ],
      [
        ['Revisão', 'Review'],
        [
          'Sinalize pendências e encaminhe para análise.',
          'Flag pending items and send them for review.',
        ],
      ],
      [
        ['Aprovação', 'Approval'],
        [
          'Registre a decisão da pessoa responsável.',
          'Record the responsible person’s decision.',
        ],
      ],
      [
        ['Dossiê', 'Case file'],
        [
          'Mantenha o conjunto de registros disponível para consulta.',
          'Keep the records available for reference.',
        ],
      ],
    ],
  },
  automation: {
    title: [
      'Entenda o fluxo antes de conectar os sistemas.',
      'Understand the workflow before connecting systems.',
    ],
    intro: [
      'Um exemplo de automação com validação, encaminhamento e atenção às exceções.',
      'An automation example with validation, routing and exception handling.',
    ],
    steps: [
      [
        ['Gatilho', 'Trigger'],
        [
          'Um formulário, pedido ou horário inicia o processo.',
          'A form, order or schedule starts the process.',
        ],
      ],
      [
        ['Validação', 'Validation'],
        [
          'Confira os campos necessários e possíveis duplicidades.',
          'Check required fields and possible duplicates.',
        ],
      ],
      [
        ['Integração', 'Integration'],
        [
          'O n8n encaminha os dados conforme as regras definidas.',
          'n8n routes the data according to defined rules.',
        ],
      ],
      [
        ['Revisão humana', 'Human review'],
        [
          'Encaminhe exceções e decisões sensíveis à equipe.',
          'Route exceptions and sensitive decisions to the team.',
        ],
      ],
      [
        ['Registro', 'Record'],
        [
          'Mantenha o resultado disponível para acompanhamento.',
          'Keep the outcome available for monitoring.',
        ],
      ],
    ],
  },
  infrastructure: {
    title: [
      'Uma base para seu endereço funcionar.',
      'A foundation for your online address.',
    ],
    intro: [
      'Entenda a relação entre domínio, DNS, hospedagem e publicação.',
      'Understand how domains, DNS, hosting and publication relate.',
    ],
    steps: [
      [
        ['Domínio', 'Domain'],
        [
          'Defina o endereço que identifica a empresa.',
          'Define the address that identifies your business.',
        ],
      ],
      [
        ['DNS', 'DNS'],
        [
          'Aponte os serviços para os destinos corretos.',
          'Point services to the correct destinations.',
        ],
      ],
      [
        ['Hospedagem', 'Hosting'],
        [
          'Disponibilize os arquivos e a aplicação.',
          'Make the files and application available.',
        ],
      ],
      [
        ['HTTPS', 'HTTPS'],
        [
          'Configure o acesso por uma conexão criptografada.',
          'Configure access over an encrypted connection.',
        ],
      ],
      [
        ['Verificação', 'Verification'],
        [
          'Confira os acessos e as configurações após as mudanças.',
          'Check access and settings after changes.',
        ],
      ],
    ],
  },
} satisfies Record<
  string,
  { title: Pair; intro: Pair; steps: readonly Step[] }
>;

export function getBusinessFlow(topic: FlowTopic, english = false) {
  const definition = definitions[topic];
  const language = english ? 1 : 0;
  return {
    topic,
    title: definition.title[language],
    intro: definition.intro[language],
    steps: definition.steps.map(([label, description], i) => ({
      id: `N${i}`,
      icon: topicIcons[topic][i],
      label: label[language],
      description: description[language],
    })),
    decision: topic === 'automation' ? 1 : null,
    edges:
      topic === 'automation'
        ? [
            { from: 0, to: 1, label: '' },
            { from: 1, to: 2, label: english ? 'Valid' : 'Válido' },
            { from: 1, to: 3, label: english ? 'Review' : 'Revisar' },
            { from: 2, to: 4, label: '' },
            { from: 3, to: 4, label: '' },
          ]
        : definition.steps
            .slice(1)
            .map((_, i) => ({ from: i, to: i + 1, label: '' })),
  };
}

const landingTopics: Record<string, FlowTopic> = {
  '/': 'overview',
  '/servicos': 'overview',
  '/segmentos': 'overview',
  '/crm': 'crm',
  '/erp': 'erp',
  '/mail': 'mail',
  '/lojas': 'commerce',
  '/cms': 'cms',
  '/tms': 'tms',
  '/engops': 'engineering',
  '/n8n': 'automation',
  '/comanda-digital': 'commerce',
  '/automacao-para-pequenas-empresas': 'automation',
  '/automatizar-minha-empresa': 'automation',
  '/automatizar-whatsapp': 'automation',
  '/crm-para-pequenas-empresas': 'crm',
  '/email-profissional': 'mail',
  '/dominio-e-hospedagem': 'infrastructure',
  '/presenca-digital-para-pequenas-empresas': 'cms',
  '/jornada': 'cms',
  '/site-profissional-vs-instagram': 'cms',
  '/glossario-automacao': 'automation',
  '/glossario-crm': 'crm',
  '/glossario-funil-de-vendas': 'crm',
  '/glossario-dns': 'infrastructure',
  '/glossario-dominio': 'infrastructure',
  '/glossario-e-mail-profissional': 'mail',
  '/glossario-landing-page': 'cms',
  '/glossario-whatsapp-business-api': 'automation',
};

export function businessFlowTopic(
  path: string,
  kind = 'landing',
): FlowTopic | null {
  const base = path.replace(/^\/en(?=\/|$)/, '').replace(/\/$/, '') || '/';
  if (kind === 'landing') return landingTopics[base] || null;
  if (kind !== 'article') return null;
  if (/crm|funil|proposta|lead|follow-up/.test(base)) return 'crm';
  if (/e-commerce|loja|pedido|estoque|checkout|carrinho/.test(base))
    return 'commerce';
  if (/tms|logistica|logística|frete|entrega/.test(base)) return 'tms';
  if (/automac|automatiz|n8n|integrac/.test(base)) return 'automation';
  if (/e-mail|email|webmail/.test(base)) return 'mail';
  if (/dominio|dns|hospedagem|ssl/.test(base)) return 'infrastructure';
  if (/site|landing-page|cms|presenca-digital/.test(base)) return 'cms';
  return null;
}
