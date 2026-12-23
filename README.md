# Paulo Silva · SilvaDev

Meu portfólio, publicado em **[silvadev.xyz](https://silvadev.xyz)**.

O portão de aço da minha foto virou o site: cada projeto fica atrás de um portão pintado, que sobe conforme a página rola. No fim, o último portão fecha com o meu contato.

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
- Portão (ripas, letreiro, balanço e luz): `app/src/gate.ts`
- Sequência da rolagem: `app/src/street.ts`
- Textura da chapa, tirada da foto: `public/portao.webp`
