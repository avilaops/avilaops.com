export const productDemos = {
  erp: {
    'pt-BR': [
      {
        label: "Pedido de venda",
        prompt: "Uma equipe precisa registrar uma venda usando o catálogo e o cadastro de clientes.",
        steps: ["Selecionar cliente","Adicionar produtos","Conferir pedido","Registrar venda"],
        result: "Pedido de venda registrado para acompanhamento.",
      },
      {
        label: "Conferência de estoque",
        prompt: "Antes de negociar uma nova venda, consulte o saldo e as movimentações de um produto.",
        steps: ["Buscar produto","Consultar saldo","Revisar movimentações","Conferir disponibilidade"],
        result: "Saldo e movimentações reunidos para decidir a venda.",
      },
    ],
    'en-US': [
      {
        label: "Sales order",
        prompt: "A team needs to record a sale using its product catalog and customer records.",
        steps: ["Select customer","Add products","Review order","Record sale"],
        result: "Sales order recorded for follow-up.",
      },
      {
        label: "Stock check",
        prompt: "Before negotiating a new sale, check a product’s stock balance and movements.",
        steps: ["Find product","Check stock","Review movements","Confirm availability"],
        result: "Stock balance and movements are ready for review.",
      },
    ],
  },
  lojas: {
    'pt-BR': [
      {
        label: "Novo pedido",
        prompt: "Acompanhe uma compra desde o checkout até a preparação para envio.",
        steps: ["Receber pedido","Conferir pagamento","Consultar estoque","Preparar envio"],
        result: "Pedido conferido e pronto para separação.",
      },
      {
        label: "Produto na vitrine",
        prompt: "Prepare um produto para que o cliente consiga encontrá-lo e comprar.",
        steps: ["Cadastrar produto","Adicionar fotos","Definir preço","Exibir na vitrine"],
        result: "Produto exibido com foto e preço no catálogo.",
      },
    ],
    'en-US': [
      {
        label: "New order",
        prompt: "Follow a purchase from checkout to preparation for dispatch.",
        steps: ["Receive order","Check payment","Check stock","Prepare shipment"],
        result: "Order reviewed and ready for picking.",
      },
      {
        label: "Product listing",
        prompt: "Prepare a product so customers can find it and buy it.",
        steps: ["Create product","Add photos","Set price","Show in store"],
        result: "Product listed with a photo and price.",
      },
    ],
  },
  crm: {
    'pt-BR': [
      {
        label: "Novo contato",
        prompt: "Um cliente chama pelo WhatsApp. Registre o contato e organize o próximo passo da negociação.",
        steps: ["Receber mensagem","Registrar contato","Criar oportunidade","Definir retorno"],
        result: "Oportunidade registrada com contexto para o próximo atendimento.",
      },
      {
        label: "Retomar negociação",
        prompt: "Antes de falar com o cliente, consulte os combinados e atualize a oportunidade.",
        steps: ["Abrir oportunidade","Ler histórico","Registrar conversa","Atualizar etapa"],
        result: "Histórico atualizado para a equipe continuar a negociação.",
      },
    ],
    'en-US': [
      {
        label: "New contact",
        prompt: "A customer reaches out on WhatsApp. Record the contact and set the next step.",
        steps: ["Receive message","Record contact","Create opportunity","Plan follow-up"],
        result: "Opportunity recorded with context for the next conversation.",
      },
      {
        label: "Resume a deal",
        prompt: "Before contacting the customer, review previous notes and update the opportunity.",
        steps: ["Open opportunity","Read history","Record conversation","Update stage"],
        result: "History updated so the team can continue the deal.",
      },
    ],
  },
  tms: {
    'pt-BR': [
      {
        label: "Planejar entrega",
        prompt: "Organize a carga, o veículo e as paradas antes de iniciar uma viagem.",
        steps: ["Cadastrar carga","Selecionar veículo","Organizar paradas","Planejar rota"],
        result: "Viagem organizada para acompanhar do embarque ao destino.",
      },
      {
        label: "Acompanhar viagem",
        prompt: "Consulte as entregas de uma viagem e registre o andamento de cada parada.",
        steps: ["Abrir viagem","Consultar paradas","Atualizar entrega","Conferir status"],
        result: "Status da entrega atualizado para a operação.",
      },
    ],
    'en-US': [
      {
        label: "Plan a delivery",
        prompt: "Organize the load, vehicle and stops before starting a trip.",
        steps: ["Record load","Choose vehicle","Organize stops","Plan route"],
        result: "Trip prepared for tracking from dispatch to destination.",
      },
      {
        label: "Track a trip",
        prompt: "Review the deliveries on a trip and record progress for each stop.",
        steps: ["Open trip","Review stops","Update delivery","Check status"],
        result: "Delivery status updated for the operations team.",
      },
    ],
  },
  engops: {
    'pt-BR': [
      {
        label: "Acompanhar uma OS",
        prompt: "Abra uma ordem de serviço, confira seu prazo e identifique o que precisa ser resolvido.",
        steps: ["Abrir demanda","Conferir prazo","Verificar checklist","Consultar próxima ação"],
        result: "Prazo e pendências da ordem de serviço identificados.",
      },
      {
        label: "Conferir dossiê",
        prompt: "Organize os documentos da ordem de serviço e confira o que falta antes da revisão.",
        steps: ["Abrir dossiê","Anexar documento","Conferir versão","Revisar pendências"],
        result: "Dossiê organizado para a equipe seguir com a revisão.",
      },
    ],
    'en-US': [
      {
        label: "Track a service order",
        prompt: "Open a service order, check its deadline and see what still needs attention.",
        steps: ["Open request","Check deadline","Review checklist","Find next action"],
        result: "The service order deadline and open items are clear.",
      },
      {
        label: "Review case documents",
        prompt: "Organize the service order documents and check what is missing before review.",
        steps: ["Open case file","Attach document","Check version","Review open items"],
        result: "The case file is organized and ready for review.",
      },
    ],
  },
  mail: {
    'pt-BR': [
      {
        label: "Responder a um cliente",
        prompt: "Abra uma mensagem recebida, confira o assunto e responda pelo e-mail da empresa.",
        steps: ["Abrir mensagem","Ler conversa","Escrever resposta","Enviar e-mail"],
        result: "Resposta enviada usando o endereço da empresa.",
      },
      {
        label: "Organizar a caixa",
        prompt: "Localize uma conversa que precisa de atenção e separe-a das demais mensagens.",
        steps: ["Buscar conversa","Abrir mensagem","Mover para pasta","Consultar pasta"],
        result: "Conversa separada para facilitar a consulta depois.",
      },
    ],
    'en-US': [
      {
        label: "Reply to a customer",
        prompt: "Open an incoming message, review it and reply from the company mailbox.",
        steps: ["Open message","Read conversation","Write reply","Send email"],
        result: "Reply sent from the company email address.",
      },
      {
        label: "Organize the inbox",
        prompt: "Find a conversation that needs attention and file it separately.",
        steps: ["Search conversation","Open message","Move to folder","Review folder"],
        result: "Conversation filed for easier retrieval.",
      },
    ],
  },
  cms: {
    'pt-BR': [
      {
        label: "Publicar página",
        prompt: "Monte uma página com blocos, revise o conteúdo e publique quando estiver pronto.",
        steps: ["Criar rascunho","Adicionar blocos","Revisar página","Publicar"],
        result: "Página publicada com o conteúdo revisado.",
      },
      {
        label: "Atualizar conteúdo",
        prompt: "Altere um texto existente e confira como a página fica antes de publicar a atualização.",
        steps: ["Abrir página","Editar conteúdo","Conferir prévia","Publicar atualização"],
        result: "Atualização disponível no site após a revisão.",
      },
    ],
    'en-US': [
      {
        label: "Publish a page",
        prompt: "Build a page with blocks, review its content and publish it when ready.",
        steps: ["Create draft","Add blocks","Review page","Publish"],
        result: "Page published with reviewed content.",
      },
      {
        label: "Update content",
        prompt: "Edit existing copy and preview the page before publishing the update.",
        steps: ["Open page","Edit content","Check preview","Publish update"],
        result: "Reviewed update is available on the website.",
      },
    ],
  },
};

export type DemoProduct = keyof typeof productDemos;
