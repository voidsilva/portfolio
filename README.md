# Paulo Silva · SilvaDev

Meu portfólio, publicado em **[silvadev.xyz](https://silvadev.xyz)**.

Foco em quem eu sou, no que eu já construí e em como eu trabalho. Sem cena 3D: tipografia, ritmo e microanimações feitas à mão (nome que entra letra por letra, texto que acende com a rolagem, linha do tempo que se desenha, botões magnéticos, cursor com rótulo, prévia de projeto que segue o mouse, tema com transição em círculo).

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
- Foto: troque `public/paulo.webp` (formato retrato, 4:5)
- Estilo: `app/src/styles/site.css`
- Interações: `app/src/main.ts`
