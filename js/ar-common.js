/* ar-common.js — Motor partilhado MindAR + A-Frame + Web Audio + Fogo 3D para Experiência A e B */

window.ARApp = (function () {
  const CDN_AFRAME = [
    "https://aframe.io/releases/1.5.0/aframe.min.js",
    "https://cdn.jsdelivr.net/npm/aframe@1.5.0/dist/aframe-master.min.js",
  ];
  const CDN_MINDAR = [
    "https://cdn.jsdelivr.net/npm/mind-ar@1.2.5/dist/mindar-image-aframe.prod.js",
    "https://unpkg.com/mind-ar@1.2.5/dist/mindar-image-aframe.prod.js",
  ];

  let libsLoaded = false;
  let windFactor = 1;

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const existing = document.querySelector(`script[src="${src}"]`);
      if (existing) {
        resolve();
        return;
      }
      const s = document.createElement("script");
      s.src = src;
      s.onload = resolve;
      s.onerror = () => {
        s.remove();
        reject(new Error("BIBLIOTECA"));
      };
      document.head.appendChild(s);
    });
  }

  async function loadWithFallback(urls) {
    for (const url of urls) {
      try {
        await loadScript(url);
        return;
      } catch {
        // tenta o próximo CDN
      }
    }
    throw new Error("BIBLIOTECA");
  }

  async function ensureLibraries(registerComponents) {
    if (!libsLoaded) {
      if (!window.AFRAME) {
        await loadWithFallback(CDN_AFRAME);
      }
      if (!window.MINDAR || !window.MINDAR.IMAGE) {
        await loadWithFallback(CDN_MINDAR);
      }
      libsLoaded = true;
    }
    registerFogo3D();
    if (typeof registerComponents === "function") {
      registerComponents();
    }
  }

  async function fileExists(url) {
    try {
      const res = await fetch(url, { method: "HEAD" });
      return res.ok;
    } catch {
      return false;
    }
  }

  /* ---------- COMPONENTE A-FRAME: FOGO 3D (SPRITESHEET 5x5 + FUMO + BRASAS + LUZ) ---------- */
  function registerFogo3D() {
    if (!window.AFRAME || AFRAME.components["fogo-3d"]) return;

    AFRAME.registerComponent("fogo-3d", {
      schema: {
        baseUrl: { type: "string", default: "../assets/textures/" },
        scale: { type: "number", default: 1 },
      },
      init() {
        const T = AFRAME.THREE;
        const sc = this.data.scale;
        const root = new T.Group();
        root.scale.set(sc, sc, sc);
        this.el.object3D.add(root);

        // Luz dinâmica de fogo para iluminar o modelo 3D da ruína
        this.fireLight = new T.PointLight(0xff7b29, 2.2, 3.2, 1.5);
        this.fireLight.position.set(0, 0.35, 0.25);
        root.add(this.fireLight);

        // Pontos de fogo distribuídos dentro da ruína 3D
        const flameSpots = [
          { x: -0.22, y: 0.16, z: 0.12, w: 0.28, h: 0.38, speed: 20, offset: 0 },
          { x: 0.0, y: 0.14, z: -0.05, w: 0.34, h: 0.44, speed: 18, offset: 7 },
          { x: 0.22, y: 0.18, z: 0.18, w: 0.26, h: 0.34, speed: 22, offset: 13 },
          { x: -0.14, y: 0.45, z: -0.08, w: 0.22, h: 0.28, speed: 19, offset: 19 },
          { x: 0.15, y: 0.12, z: -0.22, w: 0.3, h: 0.4, speed: 17, offset: 4 },
        ];

        this.flames = [];
        const fireImg = new Image();
        fireImg.onload = () => {
          flameSpots.forEach((sp) => {
            const tex = new T.Texture(fireImg);
            tex.colorSpace = T.SRGBColorSpace;
            tex.wrapS = T.RepeatWrapping;
            tex.wrapT = T.RepeatWrapping;
            tex.repeat.set(1 / 5, 1 / 5);
            tex.needsUpdate = true;

            const mat = new T.MeshBasicMaterial({
              map: tex,
              transparent: true,
              depthWrite: false,
              side: T.DoubleSide,
              blending: T.AdditiveBlending,
              opacity: 0.95,
            });

            // Planos cruzados em 3D (0° e 90°) para dar volume em qualquer ângulo
            const group = new T.Group();
            group.position.set(sp.x, sp.y, sp.z);
            const geo = new T.PlaneGeometry(sp.w, sp.h);
            const p1 = new T.Mesh(geo, mat);
            const p2 = new T.Mesh(geo, mat);
            p2.rotation.y = Math.PI / 2;
            const p3 = new T.Mesh(geo, mat);
            p3.rotation.y = Math.PI / 4;
            group.add(p1, p2, p3);
            root.add(group);

            this.flames.push({
              tex,
              group,
              baseX: sp.x,
              baseY: sp.y,
              frame: sp.offset,
              speed: sp.speed,
            });
          });
        };
        fireImg.src = this.data.baseUrl + "fogo-sprite-5x5.png";

        // Fumo em spritesheet (5 colunas) a subir pelo beco 3D
        this.smokes = [];
        const smokeImg = new Image();
        smokeImg.onload = () => {
          const smokeTextures = Array.from({ length: 5 }, (_, idx) => {
            const t = new T.Texture(smokeImg);
            t.colorSpace = T.SRGBColorSpace;
            t.wrapS = T.RepeatWrapping;
            t.wrapT = T.RepeatWrapping;
            t.repeat.set(1 / 5, 1);
            t.offset.set(idx / 5, 0);
            t.needsUpdate = true;
            return t;
          });

          for (let i = 0; i < 16; i++) {
            const mat = new T.SpriteMaterial({
              map: smokeTextures[i % 5],
              transparent: true,
              depthWrite: false,
              opacity: 0.35,
            });
            const s = new T.Sprite(mat);
            root.add(s);
            const item = {
              s,
              x0: (Math.random() - 0.5) * 0.55,
              y0: 0.12 + Math.random() * 0.12,
              z0: (Math.random() - 0.5) * 0.45,
              life: 2.6 + Math.random() * 2.2,
              age: Math.random() * 3,
              vy: 0.14 + Math.random() * 0.1,
              size: 0.22 + Math.random() * 0.18,
              phase: Math.random() * 6.28,
            };
            this.smokes.push(item);
          }
        };
        smokeImg.src = this.data.baseUrl + "fumo-sprite.png";

        // Brasas luminosas em suspensão
        const c = document.createElement("canvas");
        c.width = c.height = 32;
        const g = c.getContext("2d");
        const r = g.createRadialGradient(16, 16, 0, 16, 16, 16);
        r.addColorStop(0, "rgba(255,230,140,1)");
        r.addColorStop(0.5, "rgba(255,115,20,0.8)");
        r.addColorStop(1, "rgba(255,60,0,0)");
        g.fillStyle = r;
        g.fillRect(0, 0, 32, 32);
        const emberTex = new T.CanvasTexture(c);

        this.embers = Array.from({ length: 32 }, () => {
          const mat = new T.SpriteMaterial({
            map: emberTex,
            transparent: true,
            depthWrite: false,
            blending: T.AdditiveBlending,
          });
          const s = new T.Sprite(mat);
          root.add(s);
          return {
            s,
            x0: (Math.random() - 0.5) * 0.65,
            y0: 0.05 + Math.random() * 0.2,
            z0: (Math.random() - 0.5) * 0.5,
            life: 1.5 + Math.random() * 1.6,
            age: Math.random() * 2,
            vy: 0.2 + Math.random() * 0.25,
            size: 0.015 + Math.random() * 0.02,
            phase: Math.random() * 6.28,
          };
        });
      },
      tick(time, dt) {
        const d = Math.min(dt / 1000, 0.05);
        windFactor += (1 - windFactor) * Math.min(d * 0.9, 1);

        // Atualiza frames 5x5 do fogo
        for (const f of this.flames) {
          f.frame = (f.frame + d * f.speed * (0.85 + windFactor * 0.25)) % 25;
          const idx = Math.floor(f.frame);
          const col = idx % 5;
          const row = Math.floor(idx / 5);
          f.tex.offset.set(col / 5, 1 - (row + 1) / 5);
          f.group.rotation.z = (windFactor - 1) * -0.14 + Math.sin(time * 0.008 + f.baseX * 10) * 0.04;
        }

        // Luz oscilante do fogo
        if (this.fireLight) {
          this.fireLight.intensity =
            1.9 + Math.sin(time * 0.013) * 0.45 + Math.sin(time * 0.031) * 0.25 + (windFactor - 1) * 0.6;
        }

        // Atualiza fumo
        for (const sm of this.smokes) {
          sm.age += d;
          if (sm.age >= sm.life) sm.age = 0;
          const t = sm.age / sm.life;
          sm.s.position.set(
            sm.x0 + Math.sin(sm.phase + sm.age * 2) * 0.04 + (windFactor - 1) * 0.18 * sm.age,
            sm.y0 + sm.vy * sm.age,
            sm.z0,
          );
          const sz = sm.size * (0.7 + t * 1.3);
          sm.s.scale.set(sz, sz * 1.3, 1);
          sm.s.material.opacity = Math.sin(Math.PI * t) * 0.42;
        }

        // Atualiza brasas
        for (const em of this.embers) {
          em.age += d;
          if (em.age >= em.life) em.age = 0;
          const t = em.age / em.life;
          em.s.position.set(
            em.x0 + Math.sin(em.phase + em.age * 4) * 0.035 + (windFactor - 1) * 0.25 * em.age,
            em.y0 + em.vy * em.age,
            em.z0 + Math.cos(em.phase + em.age * 3) * 0.03,
          );
          em.s.scale.set(em.size, em.size, 1);
          em.s.material.opacity = (1 - t) * (0.65 + 0.35 * Math.sin(em.age * 25));
        }
      },
    });
  }

  /* ---------- ÁUDIO SINTETIZADO OU FICHEIRO MP3 (Web Audio API) ---------- */
  function createAudioEngine(mode, audioUrl) {
    const state = {
      ctx: null,
      master: null,
      windGain: null,
      padGain: null,
      fileSrc: null,
      fallbackEl: null,
      timer: null,
      enabled: true,
      targetActive: false,
      stopped: false,
    };

    function start() {
      if (!audioUrl && mode === "none") return;
      state.stopped = false;
      if (state.ctx) {
        if (state.ctx.state === "suspended") state.ctx.resume().catch(() => {});
        return;
      }
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) {
        if (audioUrl) {
          const el = (state.fallbackEl = new Audio(audioUrl));
          el.loop = true;
          el.preload = "auto";
        }
        return;
      }

      const ctx = (state.ctx = new AudioCtx());
      if (ctx.state === "suspended") ctx.resume().catch(() => {});

      const master = (state.master = ctx.createGain());
      master.gain.value = 0;
      master.connect(ctx.destination);

      if (audioUrl) {
        fetch(audioUrl)
          .then((r) => {
            if (!r.ok) throw new Error("AUDIO_FETCH");
            return r.arrayBuffer();
          })
          .then((buf) => ctx.decodeAudioData(buf))
          .then((decoded) => {
            if (state.stopped || !state.ctx || state.ctx !== ctx) return;
            const src = (state.fileSrc = ctx.createBufferSource());
            src.buffer = decoded;
            src.loop = true;
            src.connect(master);
            src.start(0);
            applyVolume();
          })
          .catch(() => {
            if (state.stopped) return;
            const el = (state.fallbackEl = new Audio(audioUrl));
            el.loop = true;
            el.preload = "auto";
            applyVolume();
          });
        return;
      }

      const bufferLen = ctx.sampleRate * 2;
      const noiseBuf = ctx.createBuffer(1, bufferLen, ctx.sampleRate);
      const data = noiseBuf.getChannelData(0);
      for (let i = 0; i < bufferLen; i++) data[i] = Math.random() * 2 - 1;

      // Vento filtrado
      const windSrc = ctx.createBufferSource();
      windSrc.buffer = noiseBuf;
      windSrc.loop = true;
      const windFilter = ctx.createBiquadFilter();
      windFilter.type = "bandpass";
      windFilter.frequency.value = mode === "screen" ? 360 : 450;
      windFilter.Q.value = mode === "screen" ? 0.9 : 0.6;
      const windGain = (state.windGain = ctx.createGain());
      windGain.gain.value = mode === "screen" ? 0.11 : 0.14;

      const lfo = ctx.createOscillator();
      lfo.frequency.value = mode === "screen" ? 0.09 : 0.13;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 0.06;
      lfo.connect(lfoGain);
      lfoGain.connect(windGain.gain);

      windSrc.connect(windFilter);
      windFilter.connect(windGain);
      windGain.connect(master);
      windSrc.start();
      lfo.start();

      if (mode === "fire") {
        const fireSrc = ctx.createBufferSource();
        fireSrc.buffer = noiseBuf;
        fireSrc.loop = true;
        const fireFilter = ctx.createBiquadFilter();
        fireFilter.type = "lowpass";
        fireFilter.frequency.value = 220;
        const fireGain = ctx.createGain();
        fireGain.gain.value = 0.24;
        fireSrc.connect(fireFilter);
        fireFilter.connect(fireGain);
        fireGain.connect(master);
        fireSrc.start();

        state.timer = setInterval(() => {
          if (!state.ctx || state.master.gain.value < 0.04 || Math.random() > 0.65) return;
          const b = ctx.createBufferSource();
          b.buffer = noiseBuf;
          const hp = ctx.createBiquadFilter();
          hp.type = "highpass";
          hp.frequency.value = 1200 + Math.random() * 2500;
          const g = ctx.createGain();
          const t = ctx.currentTime;
          const dur = 0.02 + Math.random() * 0.05;
          g.gain.setValueAtTime(0.45 * Math.random() + 0.15, t);
          g.gain.exponentialRampToValueAtTime(0.001, t + dur);
          b.connect(hp);
          hp.connect(g);
          g.connect(master);
          b.start(t, Math.random(), dur);
        }, 90);
      } else {
        const padGain = (state.padGain = ctx.createGain());
        padGain.gain.value = 0.08;
        const lp = ctx.createBiquadFilter();
        lp.type = "lowpass";
        lp.frequency.value = 420;
        padGain.connect(lp);
        lp.connect(master);

        [110, 164.81, 220].forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          osc.type = idx === 1 ? "triangle" : "sine";
          osc.frequency.value = freq;
          const og = ctx.createGain();
          og.gain.value = idx === 0 ? 0.45 : 0.25;
          osc.connect(og);
          og.connect(padGain);
          osc.start();
        });

        state.timer = setInterval(() => {
          if (!state.ctx || state.master.gain.value < 0.04 || Math.random() > 0.4) return;
          const b = ctx.createBufferSource();
          b.buffer = noiseBuf;
          const bp = ctx.createBiquadFilter();
          bp.type = "bandpass";
          bp.frequency.value = 900 + Math.random() * 1400;
          bp.Q.value = 3;
          const g = ctx.createGain();
          const t = ctx.currentTime;
          const dur = 0.03 + Math.random() * 0.06;
          g.gain.setValueAtTime(0.22 * Math.random() + 0.08, t);
          g.gain.exponentialRampToValueAtTime(0.001, t + dur);
          b.connect(bp);
          bp.connect(g);
          g.connect(master);
          b.start(t, Math.random(), dur);
        }, 160);
      }
    }

    function applyVolume() {
      const shouldPlay = state.enabled && state.targetActive;
      if (state.fallbackEl) {
        if (shouldPlay) {
          state.fallbackEl.play().catch(() => {});
        } else {
          state.fallbackEl.pause();
        }
      }
      if (!state.ctx || !state.master) return;
      const target = shouldPlay ? 1 : 0;
      state.master.gain.setTargetAtTime(target, state.ctx.currentTime, 0.25);
    }

    function setActive(active) {
      state.targetActive = active;
      applyVolume();
    }

    function toggle() {
      state.enabled = !state.enabled;
      applyVolume();
      return state.enabled;
    }

    function gust() {
      windFactor = 3.2;
      if (!state.ctx || !state.windGain) return;
      const t = state.ctx.currentTime;
      state.windGain.gain.setTargetAtTime(0.45, t, 0.08);
      state.windGain.gain.setTargetAtTime(mode === "screen" ? 0.11 : 0.14, t + 1.4, 0.6);
    }

    function stop() {
      state.stopped = true;
      clearInterval(state.timer);
      state.timer = null;
      state.targetActive = false;
      if (state.fileSrc) {
        try {
          state.fileSrc.stop();
        } catch {
          // ignora se já parou
        }
        state.fileSrc = null;
      }
      if (state.fallbackEl) {
        state.fallbackEl.pause();
        state.fallbackEl.src = "";
        state.fallbackEl = null;
      }
      if (state.ctx) {
        state.ctx.close().catch(() => {});
        state.ctx = null;
      }
      state.master = null;
      state.windGain = null;
      state.padGain = null;
    }

    return {
      start,
      setActive,
      toggle,
      gust,
      stop,
      isEnabled: () => state.enabled,
    };
  }

  /* ---------- TEXTURAS DE CARTÃO EM CANVAS (A-Frame) ---------- */
  function makeCardTexture(THREE, lines, opts) {
    const o = Object.assign(
      {
        width: 720,
        height: 240,
        bg: "rgba(38, 55, 71, 0.90)",
        border: "#a7b0b8",
        titleColor: "#f3f0e8",
        bodyColor: "#d9dfe4",
      },
      opts || {},
    );
    const canvas = document.createElement("canvas");
    canvas.width = o.width;
    canvas.height = o.height;
    const g = canvas.getContext("2d");

    g.fillStyle = o.bg;
    g.fillRect(0, 0, o.width, o.height);
    g.strokeStyle = o.border;
    g.lineWidth = 4;
    g.strokeRect(4, 4, o.width - 8, o.height - 8);

    let y = 58;
    lines.forEach((line, idx) => {
      g.fillStyle = idx === 0 ? o.titleColor : o.bodyColor;
      g.font =
        idx === 0
          ? "600 32px Georgia, serif"
          : "400 22px system-ui, -apple-system, sans-serif";
      g.fillText(line, 34, y);
      y += idx === 0 ? 48 : 34;
    });

    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    return tex;
  }

  /* ---------- CONTROLADOR PRINCIPAL DA CENA AR ---------- */
  function setupExperience(config) {
    const $ = (id) => document.getElementById(id);
    const stage = $("ar-stage");
    const entry = $("ar-entry");
    const msg = $("ar-msg");
    const startBtn = $("ar-start");
    const fallbackBtn = $("ar-fallback");
    const resetBtn = $("ar-reset");
    const soundBtn = $("ar-sound");
    const stateBadge = $("ar-state-badge");
    const hudText = $("ar-hud-text");
    const reticle = $("ar-reticle");
    const perfOut = $("ar-perf");
    const layerBar = $("ar-layers");

    const audio = createAudioEngine(config.audioMode || "fire", config.audioUrl);
    let rafId = null;
    let currentScene = null;
    let activeGustCb = null;
    let transformCtrl = null;

    function createTransformController() {
      const hud = stage ? stage.querySelector(".ar-hud") : null;
      if (!stage || !hud) return null;

      let bottom = hud.querySelector(".ar-hud-bottom");
      if (!bottom) {
        bottom = document.createElement("div");
        bottom.className = "ar-hud-bottom";
        const extraBottom = Array.from(hud.children).filter(
          (el) => !el.classList.contains("ar-hud-top") && el.id !== "ar-reticle",
        );
        hud.appendChild(bottom);
        extraBottom.forEach((el) => bottom.appendChild(el));
      }

      let bar = hud.querySelector("#ar-transform-bar");
      if (!bar) {
        bar = document.createElement("div");
        bar.id = "ar-transform-bar";
        bar.className = "ar-transform-bar";
        bar.hidden = true;
        bar.innerHTML = `
          <button type="button" class="on" data-gesture="move">Mover</button>
          <button type="button" data-gesture="rotate">Rodar</button>
          <button type="button" data-zoom="out" aria-label="Diminuir modelo 3D">−</button>
          <button type="button" data-zoom="in" aria-label="Aumentar modelo 3D">+</button>
          <button type="button" data-gesture-reset>Repor</button>
        `;
        bottom.insertBefore(bar, bottom.firstChild);
      }

      const st = {
        mode: "move",
        dx: 0,
        dy: 0,
        rx: 0,
        ry: 0,
        scaleMul: 1,
        base: null,
        animCleared: false,
      };

      const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

      function getTarget() {
        return currentScene ? currentScene.querySelector("[data-transform-target]") : null;
      }

      function readBase(el) {
        if (st.base) return st.base;
        const p = el.object3D.position;
        const r = el.object3D.rotation;
        const s = el.object3D.scale;
        const radToDeg = 180 / Math.PI;
        st.base = {
          px: p.x,
          py: p.y,
          pz: p.z,
          rx: r.x * radToDeg,
          ry: r.y * radToDeg,
          rz: r.z * radToDeg,
          sx: s.x || 1,
          sy: s.y || 1,
          sz: s.z || 1,
        };
        return st.base;
      }

      function apply() {
        const el = getTarget();
        if (!el || !el.object3D) return;
        const hadAnim = !st.animCleared && el.hasAttribute("animation");
        if (hadAnim) {
          el.removeAttribute("animation");
          st.animCleared = true;
        }
        const b = readBase(el);
        if (hadAnim) {
          b.rx = 0;
          b.ry = 0;
          b.rz = 0;
        }
        const degToRad = Math.PI / 180;
        el.object3D.position.set(b.px + st.dx, b.py + st.dy, b.pz);
        el.object3D.rotation.set(
          (b.rx + st.rx) * degToRad,
          (b.ry + st.ry) * degToRad,
          b.rz * degToRad,
        );
        el.object3D.scale.set(
          b.sx * st.scaleMul,
          b.sy * st.scaleMul,
          b.sz * st.scaleMul,
        );
      }

      function reset() {
        st.dx = 0;
        st.dy = 0;
        st.rx = 0;
        st.ry = 0;
        st.scaleMul = 1;
        apply();
      }

      function zoomBy(factor) {
        st.scaleMul = clamp(st.scaleMul * factor, 0.35, 2.8);
        apply();
      }

      function moveBy(pxDx, pxDy) {
        const span = Math.max(stage.clientWidth || 360, 320);
        const factor = 2.2 / span;
        st.dx = clamp(st.dx + pxDx * factor, -2.5, 2.5);
        st.dy = clamp(st.dy - pxDy * factor, -2.0, 2.0);
        apply();
      }

      function rotateBy(pxDx, pxDy) {
        st.ry = (st.ry + pxDx * 0.45) % 360;
        st.rx = clamp(st.rx + pxDy * 0.35, -65, 65);
        apply();
      }

      bar.querySelectorAll("[data-gesture]").forEach((btn) => {
        btn.addEventListener("click", () => {
          st.mode = btn.dataset.gesture;
          bar.querySelectorAll("[data-gesture]").forEach((b) => b.classList.toggle("on", b === btn));
        });
      });
      bar.querySelector('[data-zoom="in"]').addEventListener("click", () => zoomBy(1.15));
      bar.querySelector('[data-zoom="out"]').addEventListener("click", () => zoomBy(1 / 1.15));
      bar.querySelector("[data-gesture-reset]").addEventListener("click", reset);

      return {
        show: () => {
          st.base = null;
          st.dx = 0;
          st.dy = 0;
          st.rx = 0;
          st.ry = 0;
          st.scaleMul = 1;
          st.animCleared = false;
          bar.hidden = false;
        },
        hide: () => {
          bar.hidden = true;
          st.base = null;
        },
        getMode: () => st.mode,
        moveBy,
        rotateBy,
        zoomBy,
        reset,
      };
    }

    transformCtrl = createTransformController();

    function setStatus(state, badgeLabel, text) {
      if (stage) stage.dataset.state = state;
      if (stateBadge) {
        stateBadge.textContent = badgeLabel;
        stateBadge.dataset.state = state;
      }
      if (hudText) hudText.textContent = text;
      if (msg) msg.textContent = text;
      if (reticle) {
        reticle.hidden = !(state === "searching" || state === "lost" || state === "loading");
      }
    }

    function startFpsCounter(tStart) {
      let frames = 0;
      let lastTime = performance.now();
      let firstFrameRecorded = false;
      let firstFrameMs = 0;

      function loop(now) {
        frames++;
        if (!firstFrameRecorded) {
          firstFrameRecorded = true;
          firstFrameMs = Math.round(now - tStart);
        }
        if (now - lastTime >= 1000) {
          const fps = Math.round((frames * 1000) / (now - lastTime));
          if (perfOut) {
            perfOut.textContent = `1.º fotograma: ${firstFrameMs} ms · ${fps} fps`;
          }
          frames = 0;
          lastTime = now;
        }
        rafId = requestAnimationFrame(loop);
      }
      rafId = requestAnimationFrame(loop);
    }

    function cleanupStrayMindAR() {
      document.querySelectorAll(".mindar-ui-overlay").forEach((el) => el.remove());
      if (stage) {
        stage.querySelectorAll("video").forEach((v) => {
          if (v.srcObject) {
            v.srcObject.getTracks().forEach((t) => t.stop());
          }
          v.remove();
        });
      }
    }

    function stop() {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      if (currentScene) {
        try {
          const sys = currentScene.systems && currentScene.systems["mindar-image-system"];
          if (sys && typeof sys.stop === "function") sys.stop();
        } catch {
          // ignora erros ao parar cena já removida
        }
        currentScene = null;
      }
      cleanupStrayMindAR();
      if (stage) {
        const container = $("ar-scene-mount");
        if (container) container.innerHTML = "";
        stage.hidden = true;
        delete stage.dataset.state;
      }
      if (entry) entry.hidden = false;
      if (layerBar) layerBar.hidden = true;
      if (transformCtrl) transformCtrl.hide();
      audio.stop();
      if (startBtn) startBtn.disabled = false;
      if (fallbackBtn) fallbackBtn.disabled = false;
      if (resetBtn) resetBtn.hidden = true;
      if (soundBtn) {
        soundBtn.hidden = true;
        soundBtn.textContent = "Som: ligado";
      }
      if (perfOut) perfOut.textContent = "";
    }

    function fail(code) {
      stop();
      const texts = {
        FILE_PROTOCOL:
          "Abriste o ficheiro diretamente do Explorador (file://). Para a câmara e a AR funcionarem, abre a pasta no VS Code e clica em «Go Live» (Live Server), ou usa o link HTTPS do GitHub Pages.",
        HTTPS:
          "A câmara exige uma ligação segura (HTTPS no GitHub Pages ou localhost no Live Server). Podes testar já com «Ver sem câmara».",
        SEMCAMARA:
          "Este navegador não suporta acesso à câmara. Abre em Chrome/Safari atualizado ou usa «Ver sem câmara».",
        SEMALVO:
          "Não foi encontrado o ficheiro targets.mind desta experiência. Confirma a pasta alvo/ ou usa «Ver sem câmara».",
        RECUSADA:
          "O acesso à câmara foi recusado ou está bloqueado por outra aplicação. Permite a câmara nas definições do navegador ou toca em «Ver sem câmara».",
        BIBLIOTECA:
          "Não foi possível carregar o MindAR/A-Frame. Verifica a ligação à internet e tenta novamente.",
        ERRO:
          "Não foi possível iniciar a câmara. Fecha outras apps que estejam a usá-la, verifica as permissões e tenta de novo.",
      };
      const message = texts[code] || "Ocorreu um erro inesperado. Tenta novamente.";
      if (msg) {
        msg.textContent = message;
        msg.dataset.state = "error";
      }
      if (stateBadge) {
        stateBadge.textContent = "Erro";
        stateBadge.dataset.state = "error";
      }
    }

    async function start(withCamera) {
      if (msg) delete msg.dataset.state;
      if (startBtn) startBtn.disabled = true;
      if (fallbackBtn) fallbackBtn.disabled = true;
      if (msg) msg.textContent = "A preparar experiência 3D…";

      const tStart = performance.now();

      try {
        if (location.protocol === "file:") {
          throw new Error("FILE_PROTOCOL");
        }
        if (withCamera) {
          const isLocal =
            location.hostname === "localhost" ||
            location.hostname === "127.0.0.1";
          if (!window.isSecureContext && !isLocal) {
            throw new Error("HTTPS");
          }
          if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
            throw new Error("SEMCAMARA");
          }
        }

        // Inicia/desbloqueia o áudio ainda dentro do gesto do clique (iOS/Android)
        audio.start();

        if (withCamera && !(await fileExists(config.targetMind))) {
          throw new Error("SEMALVO");
        }
        await ensureLibraries(config.registerComponents);

        if (entry) entry.hidden = true;
        stage.hidden = false;

        const mount = $("ar-scene-mount");
        mount.innerHTML = withCamera ? config.buildCameraScene() : config.buildFallbackScene();

        const scene = (currentScene = mount.querySelector("a-scene"));
        if (!scene) throw new Error("ERRO");

        activeGustCb = () => {
          audio.gust();
          if (typeof config.onInteract === "function") config.onInteract(scene);
        };

        if (withCamera) {
          setStatus(
            "loading",
            "A iniciar",
            "A pedir acesso à câmara e a carregar o modelo 3D + marcador MindAR…",
          );

          const targetEl = mount.querySelector("#alvo");
          scene.addEventListener("arReady", () => {
            setStatus("searching", "À procura", config.searchingMessage);
            startFpsCounter(tStart);
          });

          scene.addEventListener("arError", (ev) => {
            const errName = ev?.detail?.error || "";
            if (errName === "VIDEO_FAIL") {
              fail("RECUSADA");
            } else {
              fail("ERRO");
            }
          });

          if (targetEl) {
            targetEl.addEventListener("targetFound", () => {
              audio.setActive(true);
              setStatus("found", "Encontrado", config.foundMessage);
            });
            targetEl.addEventListener("targetLost", () => {
              audio.setActive(false);
              setStatus("lost", "Perdido", config.lostMessage);
            });
          }
        } else {
          audio.setActive(true);
          setStatus("fallback", "Sem câmara", config.fallbackMessage);
          startFpsCounter(tStart);
        }

        if (layerBar && config.hasLayers) layerBar.hidden = false;
        if (transformCtrl) transformCtrl.show();
        if (resetBtn) resetBtn.hidden = false;
        if (soundBtn && (config.audioUrl || config.audioMode !== "none")) soundBtn.hidden = false;
      } catch (err) {
        fail(err.message);
      }
    }

    if (stage) {
      let draggingMouse = false;
      let lastMouseX = 0;
      let lastMouseY = 0;
      let mouseMoved = 0;

      let touchMode = "none";
      let lastTouchX = 0;
      let lastTouchY = 0;
      let touchMoved = 0;
      let touchStartTime = 0;
      let lastPinchDist = 0;
      let lastMidX = 0;
      let lastMidY = 0;

      const isHudControl = (target) => Boolean(target.closest("button, a, input"));

      stage.addEventListener("pointerdown", (e) => {
        if (e.pointerType === "touch" || isHudControl(e.target)) return;
        draggingMouse = true;
        lastMouseX = e.clientX;
        lastMouseY = e.clientY;
        mouseMoved = 0;
      });
      window.addEventListener("pointermove", (e) => {
        if (!draggingMouse || e.pointerType === "touch") return;
        const dx = e.clientX - lastMouseX;
        const dy = e.clientY - lastMouseY;
        lastMouseX = e.clientX;
        lastMouseY = e.clientY;
        mouseMoved += Math.hypot(dx, dy);
        if (transformCtrl) {
          if (transformCtrl.getMode() === "rotate") transformCtrl.rotateBy(dx, dy);
          else transformCtrl.moveBy(dx, dy);
        }
      });
      window.addEventListener("pointerup", (e) => {
        if (!draggingMouse || e.pointerType === "touch") return;
        draggingMouse = false;
        if (mouseMoved < 6 && !isHudControl(e.target) && activeGustCb) {
          activeGustCb();
        }
      });

      stage.addEventListener(
        "wheel",
        (e) => {
          if (!currentScene || !transformCtrl) return;
          e.preventDefault();
          transformCtrl.zoomBy(e.deltaY < 0 ? 1.08 : 1 / 1.08);
        },
        { passive: false },
      );

      stage.addEventListener(
        "touchstart",
        (e) => {
          if (isHudControl(e.target)) return;
          if (e.touches.length === 1) {
            touchMode = "one";
            lastTouchX = e.touches[0].clientX;
            lastTouchY = e.touches[0].clientY;
            touchMoved = 0;
            touchStartTime = performance.now();
          } else if (e.touches.length >= 2) {
            touchMode = "two";
            const t0 = e.touches[0];
            const t1 = e.touches[1];
            lastPinchDist = Math.hypot(t1.clientX - t0.clientX, t1.clientY - t0.clientY);
            lastMidX = (t0.clientX + t1.clientX) / 2;
            lastMidY = (t0.clientY + t1.clientY) / 2;
            touchMoved = 999;
          }
        },
        { passive: true },
      );

      stage.addEventListener(
        "touchmove",
        (e) => {
          if (!currentScene || !transformCtrl || touchMode === "none") return;
          e.preventDefault();
          if (e.touches.length === 1 && touchMode === "one") {
            const dx = e.touches[0].clientX - lastTouchX;
            const dy = e.touches[0].clientY - lastTouchY;
            lastTouchX = e.touches[0].clientX;
            lastTouchY = e.touches[0].clientY;
            touchMoved += Math.hypot(dx, dy);
            if (transformCtrl.getMode() === "rotate") transformCtrl.rotateBy(dx, dy);
            else transformCtrl.moveBy(dx, dy);
          } else if (e.touches.length >= 2) {
            touchMode = "two";
            const t0 = e.touches[0];
            const t1 = e.touches[1];
            const dist = Math.hypot(t1.clientX - t0.clientX, t1.clientY - t0.clientY);
            const midX = (t0.clientX + t1.clientX) / 2;
            const midY = (t0.clientY + t1.clientY) / 2;
            if (lastPinchDist > 10 && dist > 10) {
              transformCtrl.zoomBy(dist / lastPinchDist);
            }
            transformCtrl.moveBy(midX - lastMidX, midY - lastMidY);
            lastPinchDist = dist;
            lastMidX = midX;
            lastMidY = midY;
          }
        },
        { passive: false },
      );

      stage.addEventListener("touchend", (e) => {
        if (e.touches.length === 0) {
          if (
            touchMode === "one" &&
            touchMoved < 8 &&
            performance.now() - touchStartTime < 350 &&
            !isHudControl(e.target) &&
            activeGustCb
          ) {
            activeGustCb();
          }
          touchMode = "none";
        } else if (e.touches.length === 1) {
          touchMode = "one";
          lastTouchX = e.touches[0].clientX;
          lastTouchY = e.touches[0].clientY;
        }
      });
    }

    function openCameraPermissionPrompt() {
      if (msg) delete msg.dataset.state;
      if (location.protocol === "file:") {
        fail("FILE_PROTOCOL");
        return;
      }
      const isLocal =
        location.hostname === "localhost" ||
        location.hostname === "127.0.0.1";
      if (!window.isSecureContext && !isLocal) {
        fail("HTTPS");
        return;
      }
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        fail("SEMCAMARA");
        return;
      }

      const existing = document.getElementById("ar-perm-dialog");
      if (existing) existing.remove();

      const dialog = document.createElement("dialog");
      dialog.id = "ar-perm-dialog";
      dialog.className = "ar-perm-dialog";
      dialog.setAttribute("aria-labelledby", "ar-perm-title");
      dialog.innerHTML = `
        <h3 id="ar-perm-title">Permitir acesso à câmara?</h3>
        <p>
          Para iniciar a experiência em realidade aumentada, esta página precisa de autorização
          para usar a câmara agora. Nenhuma imagem é gravada ou enviada para fora do dispositivo.
        </p>
        <div class="ar-actions">
          <button type="button" class="btn" id="ar-perm-allow">Permitir câmara</button>
          <button type="button" class="btn ghost" id="ar-perm-deny">Não permitir</button>
        </div>
      `;
      document.body.appendChild(dialog);

      const closeDialog = () => {
        if (typeof dialog.close === "function" && dialog.open) {
          dialog.close();
        }
        dialog.remove();
      };

      const deny = () => {
        closeDialog();
        setStatus(
          "loading",
          "Em espera",
          "Permissão da câmara não concedida. Toca em «Iniciar experiência» para pedir novamente ou usa «Ver sem câmara (3D)».",
        );
      };

      dialog.querySelector("#ar-perm-allow").addEventListener("click", () => {
        closeDialog();
        start(true);
      });
      dialog.querySelector("#ar-perm-deny").addEventListener("click", deny);
      dialog.addEventListener("cancel", (ev) => {
        ev.preventDefault();
        deny();
      });

      if (typeof dialog.showModal === "function") {
        dialog.showModal();
      } else {
        dialog.setAttribute("open", "");
      }
    }

    if (startBtn) startBtn.addEventListener("click", openCameraPermissionPrompt);
    if (fallbackBtn) fallbackBtn.addEventListener("click", () => start(false));
    window.addEventListener("pagehide", stop);
    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        stop();
        if (msg) msg.textContent = "Experiência reiniciada. Toca em «Iniciar experiência» quando estiveres pronto.";
      });
    }
    if (soundBtn) {
      soundBtn.addEventListener("click", () => {
        const on = audio.toggle();
        soundBtn.textContent = "Som: " + (on ? "ligado" : "desligado");
      });
    }

    if (layerBar && typeof config.onLayerChange === "function") {
      layerBar.querySelectorAll("[data-layer]").forEach((btn) => {
        btn.addEventListener("click", () => {
          layerBar.querySelectorAll("[data-layer]").forEach((b) => b.classList.toggle("on", b === btn));
          if (currentScene) config.onLayerChange(currentScene, btn.dataset.layer);
        });
      });
    }

    const demoVideo = $("demo-video");
    const demoEmpty = $("demo-empty");
    if (demoVideo && config.demoVideoUrl) {
      fileExists(config.demoVideoUrl).then((ok) => {
        if (ok) {
          demoVideo.src = config.demoVideoUrl;
          demoVideo.hidden = false;
          if (demoEmpty) demoEmpty.hidden = true;
        }
      });
    }

    return { stop };
  }

  return {
    setupExperience,
    makeCardTexture,
  };
})();
