import { createHash } from 'node:crypto';

const INLINE = /<script(?![^>]*\ssrc=)(?![^>]*type="application\/(?:ld\+)?json")[^>]*>([\s\S]*?)<\/script>/g;

/** Só rodam os scripts do próprio site e os embutidos cujo conteúdo é exatamente o do build. */
export function buildCsp(html) {
  const hashes = [...html.matchAll(INLINE)].map(([, code]) => `'sha256-${createHash('sha256').update(code).digest('base64')}'`);
  return [
    "default-src 'none'",
    ["script-src 'self'", ...new Set(hashes)].join(' '),
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data:",
    "font-src 'self'",
    "connect-src 'self'",
    "manifest-src 'self'",
    "base-uri 'self'",
    "form-action 'none'",
  ].join('; ');
}

/** O GitHub Pages não deixa configurar cabeçalhos, então a política vai no próprio HTML. */
export function withCsp(html) {
  if (!html.includes('<head>')) throw new Error('HTML sem <head>: não dá para aplicar a política de segurança');
  return html.replace('<head>', () => `<head><meta http-equiv="Content-Security-Policy" content="${buildCsp(html)}"/><meta name="referrer" content="strict-origin-when-cross-origin"/>`);
}
