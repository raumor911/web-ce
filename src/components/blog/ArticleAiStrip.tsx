import React, { useEffect, useId, useState } from 'react';
import { ExternalLink } from 'lucide-react';
import { ASSISTANTS, buildReviewPrompt } from '../../lib/articleContext.mjs';
import { AssistantLogo } from './AssistantLogo';

interface Props {
  title: string;
  canonicalUrl: string;
}

type CopyState = { state: 'idle' } | { state: 'copied' | 'failed'; who: string };

/**
 * Franja «Revisar este post con una IA», bajo el hero del artículo.
 * Cada botón copia (tras el clic del usuario) una pregunta con el título y la URL pública y abre el asistente
 * en otra pestaña. No hay llamadas de red, claves, ni almacenamiento: el texto solo sale si la persona lo pega.
 */
export const ArticleAiStrip: React.FC<Props> = ({ title, canonicalUrl }) => {
  const headingId = useId();
  const [copy, setCopy] = useState<CopyState>({ state: 'idle' });

  useEffect(() => setCopy({ state: 'idle' }), [canonicalUrl]);

  /**
   * Copia dentro del mismo clic, antes de que el navegador abra la pestaña del asistente
   * (al abrirse, la página pierde el foco y Chrome rechaza escrituras posteriores).
   * Se inician los dos métodos a la vez para no depender de uno solo: la API asíncrona
   * (puede estar bloqueada por política del navegador) y execCommand (síncrono).
   */
  const copyPrompt = (who: string) => {
    const text = buildReviewPrompt(title, canonicalUrl);
    let asyncOk: Promise<boolean> = Promise.resolve(false);
    if (navigator.clipboard?.writeText && window.isSecureContext) {
      try {
        asyncOk = navigator.clipboard.writeText(text).then(() => true, () => false);
      } catch {
        asyncOk = Promise.resolve(false);
      }
    }
    let ok = false;
    const active = document.activeElement as HTMLElement | null;
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.cssText = 'position:fixed;top:0;left:0;width:1px;height:1px;opacity:0;pointer-events:none;';
    document.body.appendChild(area);
    try {
      area.select();
      area.setSelectionRange(0, text.length);
      ok = document.execCommand('copy');
    } catch {
      ok = false;
    } finally {
      area.remove();
      active?.focus({ preventScroll: true });
    }
    if (ok) {
      setCopy({ state: 'copied', who });
      return;
    }
    void asyncOk.then((done) => setCopy({ state: done ? 'copied' : 'failed', who }));
  };

  return (
    <section aria-labelledby={headingId} className="ce-ai-strip" data-no-reveal>
      <div className="ce-ai-strip__intro">
        <h2 id={headingId} className="ce-ai-strip__title">Revisar este post con una IA</h2>
      </div>
      <ul className="ce-ai-strip__buttons">
        {ASSISTANTS.map((a) => (
          <li key={a.id}>
            <a
              href={a.url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => copyPrompt(a.name)}
              data-assistant={a.id}
            >
              <AssistantLogo id={a.id} />
              <span>{a.name}</span>
              <ExternalLink className="ce-ai-strip__ext" aria-hidden="true" />
              <span className="sr-only">: copia la pregunta y abre {a.name} en otra pestaña</span>
            </a>
          </li>
        ))}
      </ul>
      {/* La confirmación de copia solo se anuncia a lectores de pantalla; el error sí se muestra. */}
      <p role="status" aria-live="polite" className={copy.state === 'failed' ? 'ce-ai-strip__status' : 'sr-only'}>
        {copy.state === 'copied' && `Pregunta copiada. Pégala en ${copy.who}.`}
        {copy.state === 'failed' &&
          `No se pudo copiar automáticamente. Abrimos ${copy.who}; puedes pedirle que revise este enlace: ${canonicalUrl}`}
      </p>
    </section>
  );
};
