# Paulo Silva · SilvaDev

[![Verificar e publicar](https://github.com/voidsilva/portfolio/actions/workflows/ci.yml/badge.svg)](https://github.com/voidsilva/portfolio/actions/workflows/ci.yml)

Meu portfólio, publicado em **[silvadev.xyz](https://silvadev.xyz)**.

## Stack

- Next.js 16 (App Router, exportação estática), React 19 e TypeScript em modo estrito
- Zod valida o conteúdo no build
- Vitest para as regras, Playwright e axe para o site inteiro (computador, celular, sem JavaScript, acessibilidade)
- GitHub Actions verifica cada mudança e só publica se tudo passar

## Rodando

```bash
npm install
npm run dev        # http://localhost:3000
npm run check      # lint, tipos, testes, build e testes no navegador
npm run preview    # serve o build como o GitHub Pages
```

## Onde mexer

| O quê | Onde |
| --- | --- |
| Textos, projetos e trajetória | `src/content/site.ts` |
| Cores, letra e espaçamento | `src/app/globals.css` |
| Componentes | `src/components/` |
| Páginas, metadados, sitemap e robots | `src/app/` |
| Política de segurança (CSP) | `scripts/csp.mjs` |

## Publicação

Todo push na `main` roda a verificação e publica no GitHub Pages. Em **Settings > Pages**, a fonte precisa estar em **GitHub Actions**.
