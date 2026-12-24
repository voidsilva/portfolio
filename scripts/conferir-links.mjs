// Confere se o site e todos os links dos projetos respondem.
import { readFile } from 'node:fs/promises';

const source = await readFile('src/content/site.ts', 'utf8');
const links = [...new Set(source.match(/https:\/\/[^'"`\s]+/g) ?? [])];
if (!links.length) throw new Error('Nenhum link encontrado em src/content/site.ts');

const wait = (ms) => new Promise((done) => setTimeout(done, ms));

/** Três tentativas: serviço gratuito pode estar dormindo na primeira. */
async function check(url) {
  let last = '';
  for (let attempt = 0; attempt < 3; attempt += 1) {
    if (attempt) await wait(10_000);
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(30_000) });
      await res.body?.cancel();
      if (res.ok) return null;
      last = `HTTP ${res.status}`;
    } catch (e) {
      last = e instanceof Error ? e.message : String(e);
    }
  }
  return `${url}: ${last}`;
}

const broken = (await Promise.all(links.map(check))).filter(Boolean);
if (broken.length) {
  console.error(`Fora do ar:\n${broken.join('\n')}`);
  process.exit(1);
}
console.log(`${links.length} links respondendo.`);
