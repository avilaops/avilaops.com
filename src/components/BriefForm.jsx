import { useEffect, useId, useState } from 'react';
import { ArrowUpRight, Check, Copy } from 'lucide-react';
import { site } from '../data/site';
import {
  briefingTopics,
  briefingPreset,
  buildBriefingMessage,
} from '../lib/marketing';
export default function BriefForm() {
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
    const text = buildBriefingMessage({
      name: String(data.get('name') ?? ''),
      company: String(data.get('company') ?? ''),
      solution: topic?.label ?? 'Ainda quero entender as possibilidades',
      email: String(data.get('email') ?? ''),
      message: String(data.get('message') ?? ''),
    });
    const url = `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(text)}`;
    setResult({ text, url });
    setCopyStatus('');
    window.open(url, '_blank', 'noopener,noreferrer');
  }
  async function copySummary() {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(result.text);
      setCopyStatus('Resumo copiado.');
    } catch {
      setCopyStatus(
        'Abra a conversa pelo link ou selecione o texto em Revisar resumo.',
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
        Preencha o essencial. Você revisa o resumo no WhatsApp antes de enviar.
      </p>
      <div className="form-grid">
        <label>
          Seu nome
          <input name="name" autoComplete="name" required maxLength={120} />
        </label>
        <label>
          Empresa
          <input
            name="company"
            autoComplete="organization"
            required
            maxLength={160}
          />
        </label>
      </div>
      <label>
        E-mail profissional <span className="optional-field">(opcional)</span>
        <input
          name="email"
          type="email"
          autoComplete="email"
          maxLength={200}
          placeholder="voce@empresa.com.br"
          aria-describedby={helpId}
        />
      </label>
      <p className="field-hint" id={helpId}>
        A conversa continua pelo WhatsApp. Informe o e-mail se quiser incluí-lo
        no resumo.
      </p>
      <label>
        Como podemos ajudar?
        <select
          name="solution"
          required
          value={solution}
          onChange={(event) => setSolution(event.target.value)}
        >
          <option value="" disabled>
            Escolha um ponto de partida
          </option>
          {briefingTopics.map((topic) => (
            <option key={topic.id} value={topic.id}>
              {topic.label}
            </option>
          ))}
        </select>
      </label>
      <label>
        Conte um pouco sobre a sua ideia{' '}
        <span className="optional-field">(opcional)</span>
        <textarea
          name="message"
          rows={4}
          maxLength={3000}
          placeholder="Ex.: recebemos pedidos pelo WhatsApp e precisamos acompanhar cada cliente."
        />
      </label>
      <p className="form-note">
        Ao continuar, suas informações serão incluídas em uma mensagem no
        WhatsApp. Você confere e envia quando quiser.{' '}
        <a href="/politica-de-privacidade/">Política de privacidade</a>.
      </p>
      <button className="button primary" type="submit">
        Continuar pelo WhatsApp <ArrowUpRight size={17} />
      </button>
      {result && (
        <div className="form-follow-up">
          <p className="form-success" role="status">
            <Check size={18} /> Resumo preparado. Confira e envie a mensagem no
            WhatsApp.
          </p>
          <div className="form-fallback-actions">
            <a
              className="button secondary"
              href={result.url}
              target="_blank"
              rel="noopener noreferrer"
            >
              Abrir WhatsApp <ArrowUpRight size={16} />
            </a>
            <button
              className="button secondary"
              type="button"
              onClick={copySummary}
            >
              Copiar resumo <Copy size={15} />
            </button>
          </div>
          <p className="form-copy-status" role="status">
            {copyStatus}
          </p>
          <details className="form-preview">
            <summary>Revisar resumo</summary>
            <pre>{result.text}</pre>
          </details>
        </div>
      )}
    </form>
  );
}
