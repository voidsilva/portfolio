import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { projects } from '@/content/site';
import { projectIdFrom, projectPath } from '@/lib/paths';
import { homeData } from '@/lib/structured-data';
import { buildCsp, withCsp } from '../../scripts/csp.mjs';

describe('endereços dos projetos', () => {
  it('vai e volta', () => {
    for (const { id } of projects) expect(projectIdFrom(projectPath(id))).toBe(id);
    expect(projectIdFrom('/projetos/puxa/')).toBe('puxa');
  });
  it('ignora o que não é projeto', () => {
    for (const path of ['/', '/projetos', '/projetos/', '/projetos/a/b', '/privacidade']) expect(projectIdFrom(path)).toBeNull();
  });
});

describe('dados para o Google', () => {
  it('listam todos os projetos em ordem', () => {
    const list = homeData()['@graph'].find((g) => g['@type'] === 'ItemList');
    expect(list).toMatchObject({ itemListElement: projects.map((p, i) => ({ position: i + 1, item: { name: p.name } })) });
  });
});

describe('política de segurança', () => {
  const hash = (s: string) => `'sha256-${createHash('sha256').update(s).digest('base64')}'`;
  it('libera só o script embutido exato', () => {
    const csp = buildCsp('<script>a()</script><script src="/x.js"></script><script type="application/ld+json">{}</script>');
    expect(csp).toContain(`script-src 'self' ${hash('a()')};`);
  });
  it('entra antes de qualquer script', () => {
    const html = withCsp('<html><head><script>$&()</script></head></html>');
    expect(html.indexOf('Content-Security-Policy')).toBeLessThan(html.indexOf('<script>'));
    expect(html).toContain('<script>$&()</script>');
  });
  it('falha se não houver onde aplicar', () => {
    expect(() => withCsp('<p>oi</p>')).toThrow();
  });
});
