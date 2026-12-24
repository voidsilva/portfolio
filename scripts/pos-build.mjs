// Aplica a política de segurança em cada página gerada pelo `next build`.
import { glob, readFile, writeFile } from 'node:fs/promises';
import { withCsp } from './csp.mjs';

let pages = 0;
for await (const file of glob('out/**/*.html')) {
  await writeFile(file, withCsp(await readFile(file, 'utf8')));
  pages += 1;
}
if (!pages) throw new Error('Nenhuma página em out/. O build falhou?');
console.log(`Política de segurança aplicada em ${pages} páginas.`);
