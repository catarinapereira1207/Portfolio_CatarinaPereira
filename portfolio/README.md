# Portefólio — Catarina Pereira
## Estrutura
- `index.html` + `pages/` (portfolio, about, contact, ar) + `pages/projects/` (3 projetos)
- `css/` = aspeto · `js/main.js` = menu, animações, abertura · `js/portfolio.js` = filtros
- `imagens/` = fotografias · `assets/images/logo.png` = logótipo · `assets/videos/logo-intro.mp4` = abertura
## Realidade aumentada (pages/ar.html)
- Ficheiro da imagem-alvo: `assets/ar/targets.mind` (já está). Foto correspondente: `imagens/experiencia AR.jpg`.
- Tudo o código da AR está dentro de `pages/ar.html` (não precisa de mais ficheiros).
- Funciona com a câmara do telemóvel ou do computador, apontada ao ecrã ou à fotografia impressa.
- Só funciona em HTTPS (ao publicar) ou em localhost (Live Server).
## Testar localmente
VS Code + extensão «Live Server» → «Go Live» a partir da pasta `portfolio`.
## Publicar
Netlify, GitHub Pages ou Vercel (arrastar a pasta). HTTPS é obrigatório para a câmara.
