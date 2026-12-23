# Paulo Silva · SilvaDev

Meu portfólio, publicado em **[silvadev.xyz](https://silvadev.xyz)**.

Quem eu sou, o que já construí e como falar comigo. Uma família de letra (Archivo) e três cores: papel, petróleo e amarelo. A foto recortada sai de trás do painel, e a seção do Ponto Facial mostra a leitura do rosto acontecendo.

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
