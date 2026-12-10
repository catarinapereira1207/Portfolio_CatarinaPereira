/* ar-common.js — Motor partilhado MindAR + A-Frame + Web Audio para Experiência A e B */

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

  /* ---------- ÁUDIO SINTETIZADO (Web Audio API) ---------- */
  function createAudioEngine(mode) {
    const state = {
      ctx: null,
      master: null,
      windGain: null,
      padGain: null,
      timer: null,
      enabled: true,
      targetActive: false,
    };

    function start() {
      if (state.ctx) {
        if (state.ctx.state === "suspended") state.ctx.resume().catch(() => {});
        return;
      }
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;

      const ctx = (state.ctx = new AudioCtx());
      if (ctx.state === "suspended") ctx.resume().catch(() => {});

      const bufferLen = ctx.sampleRate * 2;
      const noiseBuf = ctx.createBuffer(1, bufferLen, ctx.sampleRate);
      const data = noiseBuf.getChannelData(0);
      for (let i = 0; i < bufferLen; i++) data[i] = Math.random() * 2 - 1;

      const master = (state.master = ctx.createGain());
      master.gain.value = 0;
      master.connect(ctx.destination);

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
        // Rumor grave de fogo + estalidos de brasas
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
        // Experiência B: ambiente contemplativo com ressonância harmónica suave + partículas sonoras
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
      if (!state.ctx || !state.master) return;
      const target = state.enabled && state.targetActive ? 1 : 0;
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
      if (!state.ctx || !state.windGain) return;
      const t = state.ctx.currentTime;
      state.windGain.gain.setTargetAtTime(0.45, t, 0.08);
      state.windGain.gain.setTargetAtTime(mode === "screen" ? 0.11 : 0.14, t + 1.4, 0.6);
    }

    function stop() {
      clearInterval(state.timer);
      state.timer = null;
      state.targetActive = false;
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

    const audio = createAudioEngine(config.audioMode || "fire");
    let rafId = null;
    let currentScene = null;
    let activeGustCb = null;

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
          // ignora erros ao parar uma cena já removida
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
          "Abriste o ficheiro diretamente do Explorador (file://). Para a câmara e a AR funcionarem, abre a pasta portfolio-final no VS Code e clica em «Go Live» (Live Server), ou usa o link HTTPS do GitHub Pages.",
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
      if (msg) msg.textContent = "A preparar experiência…";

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
          if (!(await fileExists(config.targetMind))) {
            throw new Error("SEMALVO");
          }
        }

        audio.start();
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
            "A pedir acesso à câmara e a carregar o marcador MindAR…",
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
        if (resetBtn) resetBtn.hidden = false;
        if (soundBtn) soundBtn.hidden = false;
      } catch (err) {
        fail(err.message);
      }
    }

    if (stage) {
      stage.addEventListener("pointerdown", (e) => {
        if (e.target.closest("button")) return;
        if (activeGustCb) activeGustCb();
      });
    }

    if (startBtn) startBtn.addEventListener("click", () => start(true));
    if (fallbackBtn) fallbackBtn.addEventListener("click", () => start(false));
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

    // Verificação automática de vídeo de demonstração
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
