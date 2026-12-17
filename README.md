# Portefólio — Catarina Pereira Fotografia

Site portefólio desenvolvido no âmbito da unidade curricular de **Produção Multimédia** (CTeSP Design Multimédia e Audiovisuais · Escola Superior de Tecnologia e Gestão · Universidade Politécnica de Portalegre · 2026/27).

Integra **duas experiências de Realidade Aumentada com MindAR + A-Frame** ligadas aos projetos **«O Que Fica»** (Albergaria-a-Velha) e **«Hábitos do Passado»** (lavadouro comunitário), mostrando o trabalho no papel, no ecrã e na câmara.

---

## Estrutura de pastas

```text
portfolio/
├── index.html                  # Página inicial (inclui fotografia-alvo e ligações AR)
├── README.md                   # Documentação do projeto
├── apresentacao/
│   ├── index.html              # Apresentação interativa (4 partes · 10 min)
│   └── guiao-apresentacao.md   # Guião de fala e preparação para perguntas
├── ar-impresso/                # Experiência A (webcam do computador + alvo impresso)
│   ├── index.html
│   └── alvo/
│       ├── alvo-impresso.jpg   # Imagem para imprimir / descarregar
│       └── targets.mind        # Marcador compilado MindAR (2953×1969)
├── ar-ecra/                    # Experiência B (câmara do telemóvel + alvo no ecrã)
│   ├── index.html
│   └── alvo/
│       ├── alvo-ecra.jpg       # Imagem exibida no ecrã do portefólio
│       └── targets.mind        # Marcador compilado MindAR (2953×1969)
├── pages/
│   ├── ar.html                 # Portal das duas experiências AR
│   ├── portfolio.html          # Galeria filtrável por categoria
│   ├── about.html              # Sobre mim e percurso
│   ├── contact.html            # Formulário e mapa
│   └── projects/               # Páginas de projeto (O Que Fica, Ecos do Silêncio, Vestígios de Luz, Hábitos do Passado)
├── css/                        # style.css e responsive.css
├── js/                         # main.js, portfolio.js e ar-common.js
├── lib/                        # Notas sobre A-Frame 1.5.0 e MindAR 1.2.5
├── media/                      # Pasta para os vídeos de demonstração (20 a 50 s)
├── assets/                     # Logótipo, vídeo de abertura e targets.mind original
└── imagens/                    # Fotografias do portefólio
```

---

## A pergunta de cada experiência

> **O que é que isto ganha por estar ancorado neste objeto, que não ganharia num vídeo?**

### Experiência A — O Impresso à Webcam (`ar-impresso/`)
Ao ancorar a experiência num postal ou fotografia impressa que o visitante segura nas mãos diante da webcam, a fotografia deixa de ser um ficheiro fechado dentro do monitor e passa a ser um **objeto físico que traz o portefólio para fora do ecrã**. O visitante aproxima, inclina e orienta o papel em tempo real, vendo as chamas, o fumo e as brasas reagirem ao ângulo do postal e podendo soprar rajadas de vento com um clique — algo que um vídeo passivo nunca reproduz porque não existe relação tátil nem espacial com o impresso.

### Experiência B — O Telemóvel sobre o Ecrã (`ar-ecra/`)
Na Experiência B, o objeto físico é o **próprio ecrã do computador** onde o portefólio exibe a fotografia documental de *«Hábitos do Passado»*. Ao apontar o telemóvel para a fotografia no ecrã, o visitante revela **o que ficou fora do enquadramento**: o lavadouro comunitário completo reconstruído em 3D (modelo Tripo da personagem integrado num tanque de pedra, água, balde e telheiro modelados no Blender), gotículas de água em 3D, painéis editoriais de bastidores e áudio real da lavagem tradicional à mão (`assets/audio/traditional-hand-washing.mp3`), sem poluir o minimalismo da página.

---

## Decisões tomadas

1. **Separação clara entre Experiência A e Experiência B**:
   - **Experiência A (`ar-impresso/`)**: pensada para o computador com webcam e postal impresso de *O Que Fica* (inclui modelo 3D da ruína, fogo 3D em spritesheet 5×5, áudio atmosférico via Web Audio API, botão de impressão `@media print` e download de `.jpg` e `.mind`).
   - **Experiência B (`ar-ecra/`)**: pensada para a câmara traseira do telemóvel apontada à fotografia de *Hábitos do Passado* no ecrã do portefólio, com o lavadouro completo em 3D (`habitos-do-passado.glb`, 4,00 MB), gotículas de água, áudio real de lavagem manual (`traditional-hand-washing.mp3`) e alternância interativa de camadas (*Todas as camadas*, *Modelo 3D e Bastidores*, *Gotículas e Atmosfera*).
2. **Alvo fotográfico único com alto contraste**:
   - A fotografia P&B de *O Que Fica* (`2200×1467 px` na web; compilada em `targets.mind` a `2953×1969 px`) apresenta textura rica, linhas arquitetónicas definidas e contraste elevado, garantindo deteção rápida e estável tanto em papel como em ecrã.
3. **Ecrã de entrada, tratamento de erros e três estados obrigatórios**:
   - Ambas as páginas apresentam um ecrã de entrada antes de solicitar a câmara (`#ar-entry`), mensagens claras caso o acesso seja recusado ou falte HTTPS, uma alternativa imediata **«Ver sem câmara»** e feedback visual contínuo para os três estados: **À procura**, **Encontrado** e **Perdido**.
4. **Carregamento tardio das bibliotecas WebAR e áudio 100% Web Audio API**:
   - `A-Frame 1.5.0` e `MindAR 1.2.5` só são carregados quando o visitante inicia a experiência, mantendo as restantes páginas do portefólio leves.
   - Os sons (vento, fogo a crepitar e ambiente contemplativo) são sintetizados em tempo real via Web Audio API, eliminando ficheiros áudio pesados e garantindo sincronização instantânea com os eventos `targetFound` e `targetLost`.
5. **Correções técnicas aplicadas ao código original**:
   - Removida a pré-abertura duplicada de `getUserMedia` (que causava conflitos de bloqueio de câmara no Windows/Android e forçava a câmara frontal no telemóvel).
   - Substituída a UI fixa global do MindAR (`uiLoading: no; uiScanning: no`) por um HUD interno dentro do palco `.stage`, evitando bloqueios de botões e garantindo transparência WebGL com sobreposição correta de `video` e `canvas`.
   - Adicionada limpeza completa do sistema MindAR (`mindar-image-system.stop()`) ao reiniciar a experiência.

---

## Medições de desempenho

### Peso real dos ficheiros no disco

| Ficheiro / Página | Peso |
|---|---|
| `index.html` | 6,6 KB |
| `pages/ar.html` | 6,2 KB |
| `ar-impresso/index.html` | 14,7 KB |
| `ar-ecra/index.html` | 16,6 KB |
| `css/style.css` + `css/responsive.css` | 16,3 KB |
| `js/main.js` + `js/ar-common.js` | 21,9 KB |
| `assets/models/ruina-o-que-fica.glb` (Tripo 3D → Blender GLB) | 1 982,2 KB (1,94 MB) |
| `assets/models/habitos-do-passado.glb` (Tripo 3D + ambiente Blender GLB) | 4 095,1 KB (4,00 MB) |
| `assets/audio/traditional-hand-washing.mp3` (áudio Experiência B) | 237,6 KB |
| `assets/textures/fogo-sprite-5x5.png` (Spritesheet 5×5) | 305,4 KB |
| `assets/textures/fumo-sprite.png` (Spritesheet de fumo) | 905,8 KB |
| `imagens/pg inicial.jpg` / `alvo-impresso.jpg` / `alvo-ecra.jpg` | 525,3 KB |
| `ar-impresso/alvo/targets.mind` | 1 121,3 KB (1,10 MB) |
| `assets/images/logo.png` | 367,3 KB |
| `assets/videos/logo-intro.mp4` | 35,9 KB |

### Medições em execução (preencher após testar no computador e no telemóvel)

> Nota: ambas as páginas AR mostram automaticamente no canto superior direito do palco o valor medido de **1.º fotograma (ms)** e **FPS** em tempo real.

| Experiência | Dispositivo / Navegador | Tempo até ao 1.º fotograma | FPS médio | Estado |
|---|---|---|---|---|
| Experiência A (Webcam) | *(ex.: Portátil Windows · Chrome)* | `___ ms` | `___ fps` | *(a registar)* |
| Experiência B (Telemóvel) | *(ex.: Telemóvel · Chrome/Safari)* | `___ ms` | `___ fps` | *(a registar)* |

---

## Testes realizados (preencher com os dispositivos finais)

- **Computador / Webcam:** *(ex.: Marca/modelo, sistema operativo, navegador e câmara usada)*
- **Telemóvel:** *(ex.: Marca/modelo, iOS/Android, navegador e condições de luz)*

---

## Créditos de bibliotecas e media

- **A-Frame 1.5.0** — Framework WebXR / 3D para HTML ([aframe.io](https://aframe.io)) — Licença MIT
- **MindAR 1.2.5** (`mindar-image-aframe`) — Biblioteca de Image Tracking WebAR ([hiukim.github.io/mind-ar-js-doc](https://hiukim.github.io/mind-ar-js-doc/)) — Licença MIT
- **Tipografias Google Fonts** — *Inria Serif* e *Inter*
- **Fotografias, logótipo, vídeo de abertura e modelo 3D (Tripo + spritesheets)** — Autoria e preparação por Catarina Pereira (modelo 3D convertido de FBX para GLB otimizado em Blender)
- **Áudio nas experiências AR** — Síntese procedural original via Web Audio API na Experiência A e áudio real de lavagem manual (`assets/audio/traditional-hand-washing.mp3`) na Experiência B

---

## Como testar localmente no VS Code e publicar com GitHub Desktop

### 1. Testar no VS Code
1. Abre a pasta `portfolio` no **Visual Studio Code**.
2. Instala a extensão **Live Server** (Ritwick Dey) e clica em **Go Live** no canto inferior direito.
3. Abre `http://127.0.0.1:5500/` no navegador (em `localhost`, a webcam funciona sem erro de HTTPS).

### 2. Publicar em HTTPS no GitHub Pages (via GitHub Desktop)
1. No **GitHub Desktop**, vai a **File → Add local repository...** e escolhe esta pasta `portfolio` (ou copia todo o conteúdo desta pasta para dentro da pasta do repositório criado no GitHub Desktop).
2. Faz **Commit** das alterações e clica em **Publish repository** (ou **Push origin**) para enviar para o GitHub.
3. No site do GitHub, abre o repositório → **Settings → Pages**.
4. Em **Source**, seleciona **Deploy from a branch**, escolhe o branch `main` e a pasta `/ (root)`, e clica em **Save**.
5. Passados 1–2 minutos, o GitHub disponibiliza o link `https://<teu-utilizador>.github.io/<repositorio>/` pronto para testar a **Experiência B no telemóvel**.
