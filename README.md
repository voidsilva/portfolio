# Paulo Silva · SilvaDev

Meu portfólio, publicado em **[silvadev.xyz](https://silvadev.xyz)**.

Os projetos vêm primeiro. No meio da página, a linha que ficou na margem registrando a rolagem de quem visita vira um painel com os dados daquela visita (nada sai do navegador). A trajetória é uma faixa curta perto do fim.

## Stack

- TypeScript + Vite, sem framework de UI
- Lenis para a rolagem suave
- HTML montado no build (`app/src/render.ts`), então o conteúdo aparece sem esperar JavaScript

## Rodando

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # gera index.html e assets/ na raiz, publicados pelo GitHub Pages
```

## Onde mexer

- Textos, trajetória e projetos: `app/src/data/content.ts`
- Fotos: `public/paulo-recorte.webp` (fundo transparente) e `public/paulo-retrato.webp` (demonstração do Ponto Facial)
- Estilo: `app/src/styles/site.css`
- Interações: `app/src/main.ts`
- Linha da margem e painel da visita: `app/src/trace.ts`
- Cores: variáveis no começo de `app/src/styles/site.css`
