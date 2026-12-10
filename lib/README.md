# Bibliotecas WebAR utilizadas

As experiências utilizam:
- **A-Frame 1.5.0**: https://aframe.io/releases/1.5.0/aframe.min.js (fallback: jsDelivr)
- **MindAR 1.2.5 (Image Tracking)**: https://cdn.jsdelivr.net/npm/mind-ar@1.2.5/dist/mindar-image-aframe.prod.js (fallback: unpkg)

As ligações são carregadas dinamicamente por `js/ar-common.js` apenas quando o visitante inicia a experiência de Realidade Aumentada, mantendo as restantes páginas leves e rápidas.
