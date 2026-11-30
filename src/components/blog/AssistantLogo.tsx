import React from 'react';
import chatgpt from '../../assets/images/llm/chatgpt.svg';
import gemini from '../../assets/images/llm/gemini.svg';
import claude from '../../assets/images/llm/claude.svg';

/**
 * Isotipos de ChatGPT (OpenAI), Gemini (Google) y Claude (Anthropic), servidos como archivos locales
 * (sin CDN ni dependencias en runtime). Las marcas pertenecen a sus titulares y se usan solo para
 * identificar el destino de cada botón. El nombre accesible lo da el texto del enlace.
 */
const LOGOS: Record<string, string> = { chatgpt, gemini, claude };

export const AssistantLogo: React.FC<{ id: string; className?: string }> = ({ id, className = 'h-6 w-6' }) => (
  <img src={LOGOS[id]} alt="" width={24} height={24} className={className} aria-hidden="true" decoding="async" />
);
