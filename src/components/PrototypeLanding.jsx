import { useState } from 'react';
import { Check, MessageSquare, LayoutTemplate, MonitorCheck } from 'lucide-react';
import BriefForm from './BriefForm.jsx';
import { briefingTopics } from '../lib/marketing';

export default function PrototypeLanding() {
  const [solution, setSolution] = useState('');
  const topic = briefingTopics.find(item => item.id === solution);
  const steps = [
    [MessageSquare, 'Conte sua ideia', 'Envie o resumo pelo WhatsApp e alinhe o que sua empresa precisa.'],
    [LayoutTemplate, 'Criamos o protótipo', 'Em até 48 horas após o alinhamento do escopo inicial.'],
    [MonitorCheck, 'Conheça sua solução', 'Explore o protótipo navegável antes de decidir contratar.'],
  ];
  const faq = [
    ['O protótipo é realmente gratuito?', 'Sim. A demonstração inicial é gratuita e não exige contratação.'],
    ['Quando começa o prazo de 48 horas?', 'Após o alinhamento do escopo inicial com nossa equipe pelo WhatsApp.'],
    ['O protótipo já é um sistema pronto?', 'Não. É uma demonstração visual e navegável da proposta, sem garantia de integrações, dados reais ou recursos completos de produção.'],
    ['Preciso contratar depois?', 'Não. Se você quiser transformar o protótipo em um sistema, combinaremos escopo, investimento e prazo separadamente.'],
    ['Como ficam os direitos sobre a ideia e o código?', 'Não envie informações confidenciais no formulário. As condições de uso, entrega do código e propriedade intelectual de um eventual projeto serão acordadas em contrato.'],
  ];
  return <div className="prototype-landing">
    <section className="prototype-grid" aria-labelledby="prototype-title">
      <div className="prototype-offer">
        <p className="prototype-kicker">DA SUA IDEIA AO PROTÓTIPO</p>
        <h1 id="prototype-title">Veja sua ideia ganhar vida em até 48 horas.</h1>
        <p className="prototype-description">Conte o que sua empresa precisa e receba uma proposta visual e navegável da sua solução, gratuitamente.</p>
        {topic && solution !== 'orientacao' && <p className="prototype-context">Vamos explorar uma solução de {topic.label} para sua empresa.</p>}
        <ul className="prototype-benefits">
          {['Protótipo personalizado', 'Sem compromisso de contratação', 'Desenvolvido para sua empresa'].map(item => <li key={item}><Check size={19} aria-hidden="true" />{item}</li>)}
        </ul>
        <p className="prototype-condition">O prazo começa após o alinhamento do escopo inicial com nossa equipe.</p>
      </div>
      <div className="prototype-card">
        <h2>Conte sua ideia</h2>
        <BriefForm prototype onSolutionChange={setSolution} />
      </div>
    </section>
    <section className="prototype-process" aria-labelledby="prototype-process-title">
      <h2 id="prototype-process-title">Como funciona?</h2>
      <div className="prototype-steps">{steps.map(([Icon, title, description], index) => <div key={title}><Icon size={26} aria-hidden="true" /><h3>{index + 1}. {title}</h3><p>{description}</p></div>)}</div>
    </section>
    <section className="prototype-faq" aria-labelledby="prototype-faq-title">
      <h2 id="prototype-faq-title">Perguntas frequentes</h2>
      {faq.map(([question, answer]) => <details key={question}><summary>{question}</summary><p>{answer}</p></details>)}
    </section>
  </div>;
}
