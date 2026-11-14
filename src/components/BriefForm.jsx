import { useEffect, useId, useState } from 'react';
import { ArrowUpRight, Check, Copy } from 'lucide-react';
import { site } from '../data/site';
import {
  briefingTopics,
  briefingPreset,
  buildBriefingMessage,
} from '../lib/marketing';
export default function BriefForm({ language = 'pt-BR' }) {
  const english = language === 'en-US';
  const text = (pt, en) => (english ? en : pt);
  const topicLabels = {
    software: 'Custom software development',
    parceria: 'Technical delivery partnership',
    site: 'Website and digital presence',
    automacao: 'Automation and integrations',
    crm: 'CRM and customer service',
    erp: 'ERP and management',
    orientacao: 'I would like to explore the possibilities',
  };
  const topicLabel = (topic) =>
    english ? (topicLabels[topic.id] ?? topic.label) : topic.label;
  const [solution, setSolution] = useState('');
  const [result, setResult] = useState(null);
  const [copyStatus, setCopyStatus] = useState('');
  const helpId = useId();
  useEffect(() => {
    setSolution(
      briefingPreset(window.location.search, window.location.pathname),
    );
  }, []);
  function submit(event) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const topic = briefingTopics.find(
      (item) => item.id === data.get('solution'),
    );
    const messageText = buildBriefingMessage(
      {
        name: String(data.get('name') ?? ''),
        company: String(data.get('company') ?? ''),
        solution: topic
          ? topicLabel(topic)
          : text(
              'Ainda quero entender as possibilidades',
              'I would like to explore the possibilities',
            ),
        email: String(data.get('email') ?? ''),
        message: String(data.get('message') ?? ''),
      },
      language,
    );
    const url = `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(messageText)}`;
    setResult({ text: messageText, url });
    setCopyStatus('');
    window.open(url, '_blank', 'noopener,noreferrer');
  }
  async function copySummary() {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(result.text);
      setCopyStatus(text('Resumo copiado.', 'Summary copied.'));
    } catch {
      setCopyStatus(
        text(
          'Abra a conversa pelo link ou selecione o texto em Revisar resumo.',
          'Open the conversation using the link or select the text under Review summary.',
        ),
      );
    }
  }
  return (
    <form
      className="brief-form"
      onSubmit={submit}
      onChange={() => {
        if (result) setResult(null);
        setCopyStatus('');
      }}
    >
      <p className="form-intro">
        {text(
          'Preencha o essencial. Você revisa o resumo no WhatsApp antes de enviar.',
          'Start with the essentials. Review your summary in WhatsApp before sending it.',
        )}
      </p>
      <div className="form-grid">
        <label>
          {text('Seu nome', 'Your name')}
          <input name="name" autoComplete="name" required maxLength={120} />
        </label>
        <label>
          {text('Empresa', 'Company')}
          <input
            name="company"
            autoComplete="organization"
            required
            maxLength={160}
          />
        </label>
      </div>
      <label>
        {text('E-mail profissional', 'Work email')}{' '}
        <span className="optional-field">
          {text('(opcional)', '(optional)')}
        </span>
        <input
          name="email"
          type="email"
          autoComplete="email"
          maxLength={200}
          placeholder={text('voce@empresa.com.br', 'you@company.com')}
          aria-describedby={helpId}
        />
      </label>
      <p className="field-hint" id={helpId}>
        {text(
          'A conversa continua pelo WhatsApp. Informe o e-mail se quiser incluí-lo no resumo.',
          'The conversation continues on WhatsApp. Add your email if you would like to include it in the summary.',
        )}
      </p>
      <label>
        {text('Como podemos ajudar?', 'How can we help?')}
        <select
          name="solution"
          required
          value={solution}
          onChange={(event) => setSolution(event.target.value)}
        >
          <option value="" disabled>
            {text('Escolha um ponto de partida', 'Choose a starting point')}
          </option>
          {briefingTopics.map((topic) => (
            <option key={topic.id} value={topic.id}>
              {topicLabel(topic)}
            </option>
          ))}
        </select>
      </label>
      <label>
        {text(
          'Conte um pouco sobre a sua ideia',
          'Tell us a little about your idea',
        )}{' '}
        <span className="optional-field">
          {text('(opcional)', '(optional)')}
        </span>
        <textarea
          name="message"
          rows={4}
          maxLength={3000}
          placeholder={text(
            'Ex.: recebemos pedidos pelo WhatsApp e precisamos acompanhar cada cliente.',
            'For example: we receive orders on WhatsApp and need to keep track of each customer.',
          )}
        />
      </label>
      <p className="form-note">
        {text(
          'Ao continuar, suas informações serão incluídas em uma mensagem no WhatsApp. Você confere e envia quando quiser.',
          'Continuing prepares a WhatsApp message with your information. Review it and send it when you are ready.',
        )}{' '}
        <a
          href={
            english
              ? '/en/politica-de-privacidade/'
              : '/politica-de-privacidade/'
          }
        >
          {text('Política de privacidade', 'Privacy policy')}
        </a>
        .
      </p>
      <button className="button primary" type="submit">
        {text('Continuar pelo WhatsApp', 'Continue on WhatsApp')}{' '}
        <ArrowUpRight size={17} />
      </button>
      {result && (
        <div className="form-follow-up">
          <p className="form-success" role="status">
            <Check size={18} />{' '}
            {text(
              'Resumo preparado. Confira e envie a mensagem no WhatsApp.',
              'Summary ready. Review and send your message in WhatsApp.',
            )}
          </p>
          <div className="form-fallback-actions">
            <a
              className="button secondary"
              href={result.url}
              target="_blank"
              rel="noopener noreferrer"
            >
              {text('Abrir WhatsApp', 'Open WhatsApp')}{' '}
              <ArrowUpRight size={16} />
            </a>
            <button
              className="button secondary"
              type="button"
              onClick={copySummary}
            >
              {text('Copiar resumo', 'Copy summary')} <Copy size={15} />
            </button>
          </div>
          <p className="form-copy-status" role="status">
            {copyStatus}
          </p>
          <details className="form-preview">
            <summary>{text('Revisar resumo', 'Review summary')}</summary>
            <pre>{result.text}</pre>
          </details>
        </div>
      )}
    </form>
  );
}
