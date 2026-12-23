# Paulo Silva · SilvaDev

Meu portfólio, publicado em **[silvadev.xyz](https://silvadev.xyz)**.

Projetos primeiro, em um layout simples e neutro, com tema claro e escuro.

## Stack

- TypeScript + Vite, sem framework de UI
- CSS puro para o visual e as transições
- HTML montado no build (`app/src/render.ts`), então o conteúdo aparece sem esperar JavaScript

## Rodando

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # gera index.html e assets/ na raiz, publicados pelo GitHub Pages
```

## Onde mexer

- Textos, projetos e trajetória: `app/src/data/content.ts`
- Cores, letra e espaçamento: `app/src/styles/site.css`
- Interações: `app/src/main.ts`
