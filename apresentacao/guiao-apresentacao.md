# Guião da Apresentação Final (10 min + 5 min perguntas)

**Datas:** 16 e 17 de dezembro  
**Material a levar:** Postal impresso da Experiência A (em papel mate, de preferência A5) + telemóvel carregado com o link HTTPS do GitHub Pages já aberto.

---

## Estrutura e Tempos (10 minutos exatos)

### 1. O Portefólio: estrutura, design e um projeto à escolha (2 min) — Slides 2 e 3
- **O que mostrar:** Abre `index.html` (deixa passar ou salta a abertura do logótipo) e passa por `Portefólio` e `O Que Fica`.
- **O que dizer:**
  > «O meu portefólio foi construído em HTML semântico e CSS próprio responsivo, com foco na fotografia documental e de rua. Escolhi uma paleta contida em azul-petróleo e bege com tipografia editorial (*Inria Serif* e *Inter*) para que o design dê espaço às fotografias.  
  > O projeto que escolhi destacar é **“O Que Fica”**, uma série a preto e branco sobre as consequências do incêndio de Albergaria-a-Velha — sobre perda, vestígios e resiliência. É a partir da fotografia principal deste projeto que nascem as duas experiências de Realidade Aumentada.»

### 2. Experiência A ao vivo: o impresso mostrado à webcam (3 min) — Slide 4
- **O que fazer:**
  1. Abre `ar-impresso/index.html` no computador.
  2. Mostra o **ecrã de entrada** antes da câmara (explica que pede permissão com clareza e tem opção *Ver sem câmara*).
  3. Clica em **Iniciar experiência (Webcam)**.
  4. Mostra primeiro o estado **À procura**, depois segura o postal impresso diante da webcam até aparecer **Encontrado**.
  5. Mostra o **modelo 3D da ruína** (gerado via Tripo 3D e otimizado em Blender) a emergir do papel com o **fogo animado do spritesheet 5×5**, fumo e brasas + som do crepitar; **clica no ecrã** para soprar uma rajada de vento.
  6. Tapa ou afasta rapidamente o postal para provar o estado **Perdido** (o som reduz e a mira volta).
- *(Plano B se a câmara falhar na sala: usar «Ver sem câmara» ou o vídeo em `media/demo-ar-impresso.mp4`, e voltar a testar no fim da sessão).*

### 3. Experiência B ao vivo: o telemóvel apontado ao ecrã do portefólio (3 min) — Slide 5
- **O que fazer:**
  1. Deixa a fotografia principal de *O Que Fica* visível no ecrã do computador (`index.html`, `pages/ar.html` ou Slide 5).
  2. No **telemóvel** (ligado ao link `https://.../portfolio/ar-ecra/` no GitHub Pages), toca em **Iniciar experiência (Telemóvel)**.
  3. Aponta a câmara traseira do telemóvel ao ecrã do computador até o estado mudar para **Encontrado**.
  4. Inclina ligeiramente o telemóvel para mostrar as **camadas em profundidade 3D** (painéis de bastidores, prisma de luz e partículas em suspensão) e toca nos botões **Bastidores** e **Atmosfera 3D** e no ecrã para pulsar a luz.

### 4. Resposta à pergunta de cada experiência e o que mudaria com mais tempo (2 min) — Slides 6 e 7
- **Pergunta:** *«O que é que isto ganha por estar ancorado neste objeto, que não ganharia num vídeo?»*
  - **Experiência A (Impresso):** «Ancorada no postal físico, a fotografia sai do monitor para as mãos de quem a vê. O fogo e o vento reagem em tempo real ao movimento do papel e à interação do utilizador.»
  - **Experiência B (Ecrã):** «O ecrã do portefólio continua limpo como uma montra fotográfica. O telemóvel funciona como uma lente que revela o que lá não cabe — bastidores, profundidade 3D e som — sem poluir o layout do site.»
- **O que mudaria com mais tempo:**
  1. Compilar as 6 fotografias da série *O Que Fica* num único marcador multi-alvo;
  2. Integrar testemunhos áudio reais gravados em Albergaria-a-Velha;
  3. Incluir um modelo 3D fotogramétrico de um vestígio real recolhido no terreno.

---

## Preparação para as Perguntas (5 min)

- **Porque usaste o mesmo registo fotográfico nas duas experiências?**  
  «Para cumprir literalmente a ideia da proposta: mostrar que o mesmo trabalho vive no papel, no ecrã e na câmara — mudando o suporte físico (postal vs ecrã), a câmara (webcam vs telemóvel) e o conteúdo revelado (fogo/vento vs bastidores/profundidade 3D).»
- **Como foi gerado o som?**  
  «Foi programado 100% em JavaScript com a Web Audio API (ruído filtrado com LFO, estalidos aleatórios e harmónicos suaves), o que evita carregar ficheiros MP3 pesados e permite responder instantaneamente à deteção do alvo e ao toque no ecrã.»
- **Como trataste os erros e dispositivos sem câmara?**  
  «Existe um ecrã prévio à permissão, validação de contexto seguro HTTPS, mensagens específicas para permissão recusada ou câmara ocupada, os três estados visíveis (*À procura*, *Encontrado*, *Perdido*) e o modo interativo *Ver sem câmara* em 3D.»
