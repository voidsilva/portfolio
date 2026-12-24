'use client';

import { useEffect, useState } from 'react';
import { profile } from '@/content/site';
import { CheckIcon } from './icons';

export function CopyEmail() {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
    } catch {
      location.href = `mailto:${profile.email}`; // sem permissão para copiar: abre o e-mail
    }
  };

  return (
    <>
      <button className={copied ? 'btn btn--soft copy is-done' : 'btn btn--soft copy'} type="button" onClick={copy}>
        <span className="copy__a">Copiar e-mail</span>
        <span className="copy__b" aria-hidden="true"><CheckIcon />Copiado</span>
      </button>
      <span className="sr" role="status">{copied ? 'E-mail copiado' : ''}</span>
    </>
  );
}
