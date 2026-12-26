/* =========================================================
   Ilha das Letras — Core Game Engine & State Manager
   ========================================================= */

(function () {
  const STORAGE_KEY = 'ilha_das_letras_v1';
  const Audio = window.IlhaAudio;
  const Data = window.IlhaData;
  const Art = window.IlhaArt;

  /* ---------------- Child Profiles ---------------- */
  const PROFILES_KEY = 'ilha_das_letras_perfis_v1';
  const AVATARS = ['gato', 'pato', 'urso', 'abelha', 'lumi', 'elefante'];
  // What the child already knows weighs more than age; no world is ever locked
  const LEVELS = [
    { id: 'nada', emoji: '🌱', label: 'Ainda não conhece as letras', startWorld: 'w1', options: 2 },
    { id: 'letras', emoji: '🔤', label: 'Já conhece as letras', startWorld: 'w2', options: 3 },
    { id: 'silabas', emoji: '🧩', label: 'Já junta sílabas', startWorld: 'w3', options: 3 },
    { id: 'palavras', emoji: '📖', label: 'Já lê palavras', startWorld: 'w5', options: 4 }
  ];

  function loadBook() {
    const empty = { activeId: null, profiles: [], micAllowed: false };
    try {
      return Object.assign(empty, JSON.parse(localStorage.getItem(PROFILES_KEY)) || {});
    } catch (_) {
      return empty;
    }
  }

  function saveBook() {
    try {
      localStorage.setItem(PROFILES_KEY, JSON.stringify(book));
    } catch (_) {}
  }

  const book = loadBook();
  let profile = book.profiles.find((p) => p.id === book.activeId) || null;

  function stateKey() {
    return profile ? `${STORAGE_KEY}:${profile.id}` : STORAGE_KEY;
  }

  function levelOf(p) {
    return LEVELS.find((l) => l.id === (p && p.level)) || null;
  }

  function suggestedLevel(age) {
    if (age <= 4) return 'nada';
    if (age === 5) return 'letras';
    return age === 6 ? 'silabas' : 'palavras';
  }

  // How many answers to show: knowledge first, then age, then how the child is doing
  function optionCount() {
    const lvl = levelOf(profile);
    const base = lvl ? lvl.options : 3;
    const byAge = !profile ? 0 : profile.age <= 4 ? -1 : profile.age >= 8 ? 1 : 0;
    return Math.max(2, Math.min(4, base + byAge + state.adapt));
  }

  // Children who already read get to try before hearing the answer
  function readsAlone() {
    return !!profile && profile.level === 'palavras';
  }

  function esc(text) {
    return String(text).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  }

  /* ---------------- Persistent State (one per profile) ---------------- */
  function defaultState() {
    return {
      stages: {},          // { 'w1-s1': 3 } (best stars 1-3)
      totalStars: 0,
      streak: 0,
      bestStreak: 0,
      stickers: ['stk-lumi'],
      mastered: [],        // ['A', 'B', 'BA', 'BOLA', ...]
      voiceEnabled: true,
      sfxEnabled: true,
      rateMode: 'normal',
      narrator: 'lila',    // who speaks: lila | nina | cora
      training: {},        // { palavras: 4 } (best stars 0-5)
      adapt: 0,            // -1 easier, +1 harder, from recent results
      perfectRuns: 0
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(stateKey());
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      return Object.assign(defaultState(), parsed);
    } catch (_) {
      return defaultState();
    }
  }

  let state = loadState();

  function saveState() {
    try {
      localStorage.setItem(stateKey(), JSON.stringify(state));
    } catch (_) {}
  }

  function syncAudioPrefs() {
    Audio.setVoiceEnabled(state.voiceEnabled);
    Audio.setSfxEnabled(state.sfxEnabled);
    Audio.setRateMode(state.rateMode);
    Audio.setNarrator(state.narrator);

    const speedBtn = document.getElementById('btn-speed');
    const speedLabel = document.getElementById('speed-label');
    const audioBtn = document.getElementById('btn-audio-toggle');
    const audioIcon = document.getElementById('audio-icon');

    if (speedBtn && speedLabel) {
      speedBtn.classList.toggle('is-slow', state.rateMode === 'slow');
      speedLabel.textContent = state.rateMode === 'slow' ? 'Devagar' : 'Normal';
    }
    if (audioBtn && audioIcon) {
      const muted = !state.voiceEnabled && !state.sfxEnabled;
      audioBtn.classList.toggle('is-muted', muted);
      audioIcon.textContent = muted ? '🔇' : '🔊';
    }
  }

  function statsSnapshot() {
    const totalStages = Data.WORLDS.reduce((acc, w) => acc + w.stages.length, 0);
    const completedStages = Data.WORLDS.reduce(
      (acc, w) => acc + w.stages.filter((st) => state.stages[st.id] > 0).length,
      0
    );
    return {
      ...state,
      totalStages,
      completedStages,
      worldComplete: (worldId) => {
        const w = Data.WORLDS.find((x) => x.id === worldId);
        return w ? w.stages.every((st) => state.stages[st.id] > 0) : false;
      }
    };
  }

  function addMastered(item) {
    const clean = String(item || '').toUpperCase().trim();
    if (!clean) return;
    if (!state.mastered.includes(clean)) {
      state.mastered.push(clean);
      if (state.mastered.length > 60) state.mastered.shift();
    }
  }

  function checkAndUnlockStickers() {
    const snap = statsSnapshot();
    const newlyUnlocked = [];
    Data.STICKERS.forEach((stk) => {
      if (!state.stickers.includes(stk.id) && stk.check(snap)) {
        state.stickers.push(stk.id);
        newlyUnlocked.push(stk);
      }
    });
    if (newlyUnlocked.length > 0) {
      Audio.sfx.sticker();
      showToast('🏅', `Nova figurinha: ${newlyUnlocked[0].name}!`);
    }
    updateTopStats();
    saveState();
    return newlyUnlocked;
  }

  /* ---------------- UI Helpers ---------------- */
  const mainEl = document.getElementById('app-main');
  const btnHome = document.getElementById('btn-home');
  let lumiTimer = null;
  let lastHintFn = () => Audio.speak('Oi! Escolha um mundo colorido para brincar e aprender a ler!');
  let activeSession = null;

  function shuffle(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function updateTopStats(bounceElId = null) {
    const starsEl = document.getElementById('stat-stars-count');
    const streakEl = document.getElementById('stat-streak-count');
    const stkEl = document.getElementById('stat-stickers-count');
    if (starsEl) starsEl.textContent = String(state.totalStars);
    if (streakEl) streakEl.textContent = String(state.streak);
    if (stkEl) stkEl.textContent = `${state.stickers.length}/${Data.STICKERS.length}`;

    if (bounceElId) {
      const el = document.getElementById(bounceElId);
      if (el && el.parentElement) {
        el.parentElement.classList.remove('stat-bounce');
        void el.parentElement.offsetWidth;
        el.parentElement.classList.add('stat-bounce');
      }
    }
  }

  function lumiSay(text, mood = 'normal', speakIt = false) {
    const bubble = document.getElementById('lumi-bubble');
    const textEl = document.getElementById('lumi-text');
    const btn = document.getElementById('lumi-btn');
    if (!bubble || !textEl) return;

    textEl.textContent = text;
    bubble.classList.remove('hidden', 'is-happy', 'is-try');
    if (mood === 'happy') bubble.classList.add('is-happy');
    if (mood === 'try') bubble.classList.add('is-try');

    if (btn) {
      btn.classList.remove('is-bouncing');
      void btn.offsetWidth;
      btn.classList.add('is-bouncing');
    }

    if (speakIt) Audio.speak(text);

    if (lumiTimer) clearTimeout(lumiTimer);
    lumiTimer = setTimeout(() => {
      bubble.classList.add('hidden');
    }, 4500);
  }

  function showToast(icon, text) {
    const banner = document.getElementById('toast-banner');
    const iconEl = document.getElementById('toast-icon');
    const textEl = document.getElementById('toast-text');
    if (!banner) return;
    iconEl.textContent = icon;
    textEl.textContent = text;
    banner.classList.remove('hidden');
    setTimeout(() => banner.classList.add('hidden'), 3200);
  }

  /* ---------------- Lightweight Confetti Burst ---------------- */
  const confettiCanvas = document.getElementById('confetti-canvas');
  const confettiCtx = confettiCanvas ? confettiCanvas.getContext('2d') : null;
  let confettiParticles = [];
  let confettiRAF = null;

  function fireConfetti(count = 65) {
    if (!confettiCanvas || !confettiCtx) return;
    confettiCanvas.width = window.innerWidth;
    confettiCanvas.height = window.innerHeight;
    const colors = ['#ff6b6b', '#ffc928', '#2ec486', '#2da8ff', '#9b6bff', '#ff6fb5'];
    for (let i = 0; i < count; i++) {
      confettiParticles.push({
        x: window.innerWidth * (0.25 + Math.random() * 0.5),
        y: window.innerHeight * 0.35 + Math.random() * 60,
        vx: (Math.random() - 0.5) * 14,
        vy: -Math.random() * 14 - 5,
        size: Math.random() * 9 + 6,
        color: pick(colors),
        rot: Math.random() * 360,
        vrot: (Math.random() - 0.5) * 14,
        alpha: 1
      });
    }
    if (!confettiRAF) tickConfetti();
  }

  function tickConfetti() {
    if (!confettiCtx) return;
    confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    confettiParticles = confettiParticles.filter((p) => p.alpha > 0.05 && p.y < confettiCanvas.height + 30);
    confettiParticles.forEach((p) => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.42;
      p.rot += p.vrot;
      p.alpha -= 0.014;
      confettiCtx.save();
      confettiCtx.globalAlpha = Math.max(0, p.alpha);
      confettiCtx.translate(p.x, p.y);
      confettiCtx.rotate((p.rot * Math.PI) / 180);
      confettiCtx.fillStyle = p.color;
      confettiCtx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.68);
      confettiCtx.restore();
    });
    if (confettiParticles.length > 0) {
      confettiRAF = requestAnimationFrame(tickConfetti);
    } else {
      confettiRAF = null;
      confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    }
  }

  function findNextUncompletedStage() {
    const lvl = levelOf(profile);
    const start = lvl ? Data.WORLDS.findIndex((w) => w.id === lvl.startWorld) : 0;
    const ordered = [...Data.WORLDS.slice(start), ...Data.WORLDS.slice(0, start)];
    for (const w of ordered) {
      for (const st of w.stages) {
        if (!state.stages[st.id]) return { world: w, stage: st };
      }
    }
    return { world: ordered[0], stage: ordered[0].stages[0] };
  }

  function getWorld(worldId) {
    return Data.WORLDS.find((w) => w.id === worldId);
  }

  function getStage(worldId, stageId) {
    const w = getWorld(worldId);
    if (!w) return null;
    return w.stages.find((st) => st.id === stageId) || null;
  }

  function recordCorrect() {
    state.streak += 1;
    if (state.streak > state.bestStreak) state.bestStreak = state.streak;
    saveState();
    updateTopStats('stat-streak-count');
    Audio.sfx.correct();
    fireConfetti(32);
    const msg = pick(Data.PRAISE_PHRASES);
    lumiSay(msg, 'happy', false);
    if (state.streak === 5 || state.streak === 10) checkAndUnlockStickers();
    return msg;
  }

  function recordWrong() {
    state.streak = 0;
    if (activeSession) activeSession.mistakes += 1;
    saveState();
    updateTopStats();
    Audio.sfx.wrong();
    const msg = pick(Data.TRY_AGAIN_PHRASES);
    lumiSay(msg, 'try', true);
  }

  /* ---------------- View: Home / Island Map ---------------- */
  function renderHome() {
    clearStepTimer();
    Audio.stopSpeech();
    activeSession = null;
    leaveTraining();
    setView('home');
    lastHintFn = () => Audio.speak('Toque em um dos cinco mundos para começar a aprender a ler brincando!');

    const snap = statsSnapshot();
    const pct = Math.round((snap.completedStages / snap.totalStages) * 100);
    const next = findNextUncompletedStage();

    const worldsHtml = Data.WORLDS.map((w) => {
      const doneCount = w.stages.filter((s) => state.stages[s.id] > 0).length;
      const earned = w.stages.reduce((a, s) => a + (state.stages[s.id] || 0), 0);
      const maxStars = w.stages.length * 3;
      const isSuggested = !!profile && w.id === levelOf(profile).startWorld && doneCount < w.stages.length;
      return `
        <button class="world-card" data-world="${w.id}"
          style="--world-color:${w.color}; --world-dark:${w.dark}; --world-soft:${w.soft};">
          <div class="world-card-top">
            <div class="world-icon-badge" aria-hidden="true">${w.emoji}</div>
            <div class="world-tags">
              ${isSuggested ? '<span class="world-start-tag">Comece aqui</span>' : ''}
              <span class="world-level-tag">Nível ${w.levelNum}</span>
            </div>
          </div>
          <h3 class="world-title">${w.title}</h3>
          <p class="world-desc">${w.desc}</p>
          <div class="world-footer">
            <span class="world-stars">⭐ ${earned}/${maxStars}</span>
            <span class="world-stages-count">${doneCount}/${w.stages.length} fases</span>
          </div>
        </button>
      `;
    }).join('');

    mainEl.innerHTML = `
      <section class="home-hero">
        <div class="hero-copy">
          <div class="hero-badge">${profile ? `👋 Oi, ${esc(profile.name)}!` : '🎮 Jogo Educativo com Voz e Imagens'}</div>
          <h1 class="hero-title">Aprender a ler é uma <span>grande aventura!</span></h1>
          <p class="hero-desc">
            Venha com o Lumi explorar as vogais, o alfabeto, sílabas mágicas, palavras e historinhas faladas!
          </p>
          <div class="hero-cta-row">
            <button id="btn-hero-play" class="kid-btn kid-btn-primary">
              ▶️ ${snap.completedStages > 0 ? 'Continuar Brincando' : 'Começar Aventura!'}
            </button>
            <button id="btn-hero-album" class="kid-btn kid-btn-sun">
              🏅 Figurinhas (${state.stickers.length}/${Data.STICKERS.length})
            </button>
          </div>
          <div class="hero-progress-wrap">
            <div class="hero-progress-label">
              <span>Progresso na Ilha</span>
              <span>${snap.completedStages}/${snap.totalStages} fases (${pct}%)</span>
            </div>
            <div class="progress-track">
              <div class="progress-fill" style="width:${pct}%"></div>
            </div>
          </div>
        </div>
        <div class="hero-scene">
          <svg class="hero-landscape" viewBox="0 0 440 340" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
            <rect width="440" height="340" fill="#c9efff"/>
            <circle cx="372" cy="62" r="34" fill="#ffd84d"/>
            <g fill="#fff"><path d="M36 92a20 20 0 0 1 38-9 17 17 0 0 1 28 12 14 14 0 0 1-3 27H42a16 16 0 0 1-6-30z"/><path d="M246 48a15 15 0 0 1 28-7 13 13 0 0 1 21 9 10 10 0 0 1-2 20h-43a12 12 0 0 1-4-22z"/></g>
            <path d="M0 206q28-10 55 0t55 0 55 0 55 0 55 0 55 0 55 0 55 0v134H0z" fill="#4fc6e8"/>
            <path d="M0 226q28-9 55 0t55 0 55 0 55 0 55 0 55 0 55 0 55 0v114H0z" fill="#38b2d8"/>
            <path d="M-20 340C10 262 120 236 220 236s210 26 240 104z" fill="#ffe3a1"/>
            <path d="M-20 340C30 290 130 270 220 270s190 20 240 70z" fill="#ffd57d"/>
            <g><path d="M58 262c4-50 2-86-10-122l13-3c13 38 17 74 15 125z" fill="#a8723f"/>
            <g fill="#35ab63"><path d="M54 140C30 112 6 112-10 128c24-4 42 2 64 12z"/><path d="M54 140C44 104 22 90 0 92c24 8 40 24 54 48z"/><path d="M54 140C58 104 80 88 104 92 80 100 66 116 54 140z"/><path d="M54 140c24-26 48-26 66-8-26-6-44-2-66 8z"/><path d="M54 140c22-4 38 8 44 28-16-16-28-22-44-28z"/></g>
            <circle cx="50" cy="146" r="7" fill="#7a4e28"/><circle cx="62" cy="147" r="7" fill="#8d5c31"/></g>
          </svg>
          <img src="assets/images/word-abelha.webp" alt="Abelha" class="hero-animal is-abelha" />
          <img src="assets/images/word-urso.webp" alt="Urso" class="hero-animal is-urso" />
          <img src="assets/images/word-pato.webp" alt="Pato" class="hero-animal is-pato" />
          <button id="btn-hero-lumi" class="hero-animal is-lumi" type="button" aria-label="Ouvir o Lumi">
            <img src="assets/images/mascot-lumi.webp" alt="" />
          </button>
          <img src="assets/images/word-gato.webp" alt="Gato" class="hero-animal is-gato" />
        </div>
      </section>

      <div class="section-heading">
        <h2>🗺️ Escolha um Mundo</h2>
      </div>
      <section class="worlds-grid">
        ${worldsHtml}
        <button class="world-card" id="card-train" type="button"
          style="--world-color:var(--pink); --world-dark:var(--pink-dark); --world-soft:#fff0f7;">
          <div class="world-card-top">
            <div class="world-icon-badge" aria-hidden="true">🎤</div>
            <span class="world-level-tag">Leitura em Voz</span>
          </div>
          <h3 class="world-title">Treine com a IA</h3>
          <p class="world-desc">Leia as letras, palavras e textos em voz alta e receba ajuda da IA!</p>
          <div class="world-footer">
            <span class="world-stars">⭐ ${TRAIN_MODES.reduce((n, m) => n + (state.training[m.id] || 0), 0)}/${TRAIN_MODES.length * TRAIN_SIZE}</span>
            <span class="world-stages-count">${TRAIN_MODES.length} treinos</span>
          </div>
        </button>
      </section>
    `;

    document.getElementById('btn-hero-play').addEventListener('click', () => {
      Audio.sfx.tap();
      startStage(next.world.id, next.stage.id);
    });
    document.getElementById('btn-hero-album').addEventListener('click', () => {
      Audio.sfx.tap();
      openStickersModal();
    });
    document.getElementById('btn-hero-lumi').addEventListener('click', () => {
      Audio.sfx.pop();
      lastHintFn();
    });
    document.getElementById('card-train').addEventListener('click', () => {
      Audio.sfx.tap();
      openTraining();
    });
    mainEl.querySelectorAll('.world-card[data-world]').forEach((card) => {
      card.addEventListener('click', () => {
        Audio.sfx.tap();
        renderWorldStages(card.dataset.world);
      });
    });
  }

  /* ---------------- View: World Stage Map ---------------- */
  function renderWorldStages(worldId) {
    clearStepTimer();
    Audio.stopSpeech();
    activeSession = null;
    leaveTraining();
    const world = getWorld(worldId);
    if (!world) return renderHome();

    setView('world');
    lastHintFn = () => Audio.speak(`${world.title}. Escolha uma fase para jogar!`);

    const tilesHtml = world.stages.map((st, idx) => {
      const stars = state.stages[st.id] || 0;
      const starIcons = [1, 2, 3].map((n) => `<span class="${n <= stars ? '' : 'dim'}">⭐</span>`).join('');
      return `
        <button class="stage-tile ${stars > 0 ? 'is-completed' : ''}" data-stage="${st.id}"
          style="--world-color:${world.color}; --world-dark:${world.dark}; --world-soft:${world.soft};">
          <div class="stage-num-row">
            <span class="stage-num-pill">Fase ${world.levelNum}.${idx + 1}</span>
            <span class="stage-stars-row" aria-label="${stars} de 3 estrelas">${starIcons}</span>
          </div>
          <h3 class="stage-title">${st.title}</h3>
          <div class="stage-mode-tag">🎯 ${st.modeLabel}</div>
          <span class="stage-preview">${st.preview}</span>
        </button>
      `;
    }).join('');

    mainEl.innerHTML = `
      <section class="stage-map-card" style="--world-color:${world.color}; --world-dark:${world.dark}; --world-soft:${world.soft};">
        <div class="world-banner">
          <div class="world-banner-emoji" aria-hidden="true">${world.emoji}</div>
          <div>
            <h2>Nível ${world.levelNum}: ${world.title}</h2>
            <p>${world.desc}</p>
          </div>
        </div>
        <div class="stages-path">
          ${tilesHtml}
        </div>
      </section>
    `;

    mainEl.querySelectorAll('.stage-tile').forEach((tile) => {
      tile.addEventListener('click', () => {
        Audio.sfx.tap();
        startStage(worldId, tile.dataset.stage);
      });
    });

    Audio.speak(world.title);
  }

  /* ---------------- Game Stage Launcher ---------------- */
  function startStage(worldId, stageId) {
    clearStepTimer();
    Audio.stopSpeech();
    const world = getWorld(worldId);
    const stage = getStage(worldId, stageId);
    if (!world || !stage) return renderHome();

    leaveTraining();
    setView('stage');

    activeSession = {
      world,
      stage,
      step: 0,
      total: stage.mode === 'bubble-pop' ? stage.targets.length : stage.items.length,
      mistakes: 0,
      seen: new Set(),
      locked: false
    };

    renderGameShell();
    renderCurrentStep();
  }

  function renderGameShell() {
    const { world, stage } = activeSession;
    mainEl.innerHTML = `
      <section class="game-frame">
        <div class="game-top-bar">
          <button id="btn-back-world" class="back-stage-btn">⬅️ ${world.title}</button>
          <div class="game-stage-meta">
            <span class="game-stage-label">Nível ${world.levelNum} · ${stage.modeLabel}</span>
            <span class="game-stage-title">${stage.title}</span>
          </div>
          <div class="game-progress-wrap">
            <div class="game-progress-bar">
              <div id="game-progress-fill" class="game-progress-fill" style="width:0%"></div>
            </div>
            <span id="game-step-text" class="game-step-text">1/${activeSession.total}</span>
          </div>
        </div>

        <div id="game-prompt-box" class="game-prompt-box"></div>
        <div id="game-arena" class="game-arena"></div>
      </section>
    `;

    document.getElementById('btn-back-world').addEventListener('click', () => {
      Audio.sfx.tap();
      renderWorldStages(world.id);
    });
  }

  let stepTimer = null;
  function clearStepTimer() {
    if (stepTimer) {
      clearTimeout(stepTimer);
      stepTimer = null;
    }
  }
  // Next question only after the praise is heard to the end (with a limit, in case the voice fails)
  function advanceAfterSpeech(say, minMs = 1200) {
    const session = activeSession;
    const step = session.step;
    let spoken = false;
    let waited = false;
    const go = () => {
      if (!spoken || !waited || activeSession !== session || session.step !== step) return;
      clearStepTimer();
      session.step += 1;
      renderCurrentStep();
    };
    clearStepTimer();
    stepTimer = setTimeout(() => {
      waited = true;
      if (!spoken) stepTimer = setTimeout(() => { spoken = true; go(); }, 9000);
      go();
    }, minMs);
    say(() => { spoken = true; go(); });
  }

  function updateGameProgress() {
    const fill = document.getElementById('game-progress-fill');
    const txt = document.getElementById('game-step-text');
    const pct = Math.min(100, Math.round((activeSession.step / activeSession.total) * 100));
    if (fill) fill.style.width = `${pct}%`;
    if (txt) txt.textContent = `${Math.min(activeSession.step + 1, activeSession.total)}/${activeSession.total}`;
  }

  function renderCurrentStep() {
    if (!activeSession) return;
    if (activeSession.step >= activeSession.total) {
      finishStage();
      return;
    }
    activeSession.locked = false;
    updateGameProgress();
    const mode = activeSession.stage.mode;
    if (mode === 'explore') renderExploreStep();
    else if (mode === 'listen-letter') renderListenLetterStep();
    else if (mode === 'bubble-pop') renderBubblePopStep();
    else if (mode === 'initial-letter') renderInitialLetterStep();
    else if (mode === 'syllable-blend') renderSyllableBlendStep();
    else if (mode === 'syllable-quiz') renderSyllableQuizStep();
    else if (mode === 'word-build') renderWordBuildStep();
    else if (mode === 'word-quiz') renderWordQuizStep();
    else if (mode === 'story') renderStoryStep();
  }

  function setPrompt(html, speakBtnLabel = 'Ouvir', onSpeak = null) {
    const box = document.getElementById('game-prompt-box');
    if (!box) return;
    box.innerHTML = `
      ${html}
      ${onSpeak ? `<button id="btn-prompt-speak" class="speak-big-btn" type="button">🔊 ${speakBtnLabel}</button>` : ''}
    `;
    if (onSpeak) {
      const btn = document.getElementById('btn-prompt-speak');
      btn.addEventListener('click', () => {
        Audio.sfx.tap();
        btn.classList.add('is-speaking');
        onSpeak(() => btn.classList.remove('is-speaking'));
      });
    }
  }

  function highlightWordStart(word, letter) {
    if (!word) return '';
    const first = word.charAt(0);
    const rest = word.slice(1);
    return `<span class="first-letter">${first}</span>${rest}`;
  }

  /* ---------------- GAME 1: Explore & Listen (Vowels / Alphabet) ---------------- */
  function renderExploreStep() {
    const items = activeSession.stage.items;
    const key = items[activeSession.step];
    const info = Data.ALPHABET[key];
    activeSession.seen.add(key);
    addMastered(key);

    const speakCard = (onEnd) => {
      Audio.speakSequence([
        { text: info.tts, delay: 220, rate: 0.78 },
        { text: `${info.tts} de ${info.wordTts}`, delay: 120 }
      ], onEnd);
    };
    lastHintFn = () => speakCard();

    setPrompt(`<h3 class="prompt-text">Toque na carta para ouvir o som!</h3>`, 'Ouvir Som', speakCard);

    const chipsHtml = items.map((ltr, i) => `
      <button class="letter-chip-btn ${activeSession.seen.has(ltr) ? 'is-seen' : ''} ${i === activeSession.step ? 'is-current' : ''}" data-idx="${i}">
        ${ltr}
      </button>
    `).join('');

    const isLast = activeSession.step === items.length - 1;
    const arena = document.getElementById('game-arena');
    arena.innerHTML = `
      <div class="explore-stage">
        <div class="explore-dots-row">${chipsHtml}</div>
        <div id="explore-main-card" class="explore-card" role="button" tabindex="0"
          style="--card-accent:${info.color}; --card-accent-dark:${info.dark}; --card-accent-soft:${info.soft};">
          <div class="explore-letter-side">
            <div class="explore-big-letter">${info.letter}</div>
            <div class="explore-case-pair">${info.letter} · ${info.letter.toLowerCase()}</div>
          </div>
          <div class="explore-image-side">
            <div class="explore-art">${Art.renderArt(info.art, info.word)}</div>
            <div class="explore-word">${highlightWordStart(info.word, info.letter)}</div>
            <div class="explore-hint-phrase">🔊 ${info.soundHint}</div>
          </div>
        </div>
        <div class="story-controls-row">
          ${activeSession.step > 0 ? `<button id="btn-exp-prev" class="kid-btn kid-btn-secondary">⬅️ Anterior</button>` : ''}
          <button id="btn-exp-next" class="kid-btn kid-btn-primary">
            ${isLast ? 'Terminar Fase! 🎉' : 'Próxima Letra ➡️'}
          </button>
        </div>
      </div>
    `;

    const cardEl = document.getElementById('explore-main-card');
    cardEl.addEventListener('click', () => {
      Audio.sfx.pop();
      cardEl.classList.remove('stat-bounce');
      void cardEl.offsetWidth;
      cardEl.classList.add('stat-bounce');
      speakCard();
    });

    arena.querySelectorAll('.letter-chip-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        Audio.sfx.tap();
        activeSession.step = Number(btn.dataset.idx);
        renderCurrentStep();
      });
    });

    const prevBtn = document.getElementById('btn-exp-prev');
    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        Audio.sfx.tap();
        activeSession.step = Math.max(0, activeSession.step - 1);
        renderCurrentStep();
      });
    }

    document.getElementById('btn-exp-next').addEventListener('click', () => {
      Audio.sfx.correct();
      activeSession.step += 1;
      renderCurrentStep();
    });

    setTimeout(() => speakCard(), 180);
  }

  /* ---------------- GAME 2: Listen & Tap Vowel ---------------- */
  function renderListenLetterStep() {
    const targetKey = activeSession.stage.items[activeSession.step];
    const target = Data.ALPHABET[targetKey];
    const distractors = shuffle(activeSession.stage.pool.filter((k) => k !== targetKey)).slice(0, optionCount() - 1);
    const options = shuffle([targetKey, ...distractors]);

    const speakQ = (onEnd) => {
      Audio.speak(`Toque na letra ${target.tts}! ${target.tts} de ${target.wordTts}.`, { onEnd });
    };
    lastHintFn = () => speakQ();

    setPrompt(`<h3 class="prompt-text">Qual letra você ouviu?</h3>`, 'Ouvir de novo', speakQ);

    const arena = document.getElementById('game-arena');
    arena.innerHTML = `
      <div class="options-grid">
        ${options.map((k) => {
          const item = Data.ALPHABET[k];
          return `
            <button class="option-card" data-key="${k}" style="border-color:${item.soft};">
              <div class="option-big-text" style="color:${item.dark}; font-size:4.4rem;">${item.letter}</div>
              <div class="option-sub-label">${item.letter.toLowerCase()}</div>
            </button>
          `;
        }).join('')}
      </div>
    `;

    arena.querySelectorAll('.option-card').forEach((card) => {
      card.addEventListener('click', () => {
        if (activeSession.locked) return;
        const chosen = card.dataset.key;
        if (chosen === targetKey) {
          activeSession.locked = true;
          card.classList.add('is-correct');
          addMastered(targetKey);
          const msg = recordCorrect();
          advanceAfterSpeech((onEnd) => Audio.speak(`${msg} Essa é a letra ${target.tts}, de ${target.wordTts}!`, { onEnd }));
        } else {
          card.classList.add('is-wrong');
          recordWrong();
          setTimeout(() => card.classList.remove('is-wrong'), 500);
        }
      });
    });

    setTimeout(() => speakQ(), 160);
  }

  /* ---------------- GAME 3: Vowel Bubble Pop! ---------------- */
  function renderBubblePopStep() {
    const targetKey = activeSession.stage.targets[activeSession.step];
    const target = Data.ALPHABET[targetKey];
    const vowels = ['A', 'E', 'I', 'O', 'U'];
    const palette = [
      ['#ff7575', '#d64545'],
      ['#38c98a', '#1b9360'],
      ['#3db2ff', '#167ecc'],
      ['#ffba33', '#d48d00'],
      ['#a77bff', '#7244d6'],
      ['#ff78ba', '#d1438a']
    ];

    // Always place 3 matching target bubbles; the number of distractors follows the difficulty
    const bubbleLetters = shuffle([
      targetKey, targetKey, targetKey,
      ...Array.from({ length: optionCount() * 2 - 1 }, () => pick(vowels.filter((v) => v !== targetKey)))
    ]);
    let remaining = 3;

    const speakQ = (onEnd) => {
      Audio.speak(`Estoure todas as bolhas com a vogal ${target.tts}!`, { onEnd });
    };
    lastHintFn = () => speakQ();

    setPrompt(`<h3 class="prompt-text">Estoure as bolhas com a letra <span style="color:var(--coral);font-size:1.35em;">${target.letter}</span>!</h3>`, 'Ouvir Vogal', speakQ);

    const arena = document.getElementById('game-arena');
    arena.innerHTML = `
      <div class="bubble-status-bar">
        <span>🫧 Faltam:</span>
        <span id="bubble-rem-count" style="color:var(--coral); font-size:1.25rem;">${remaining}</span>
        <span>bolhas</span>
      </div>
      <div class="bubble-arena">
        ${bubbleLetters.map((ltr, i) => {
          const [c1, c2] = palette[i % palette.length];
          return `
            <button class="vowel-bubble" data-letter="${ltr}"
              style="--b-color:${c1}; --b-dark:${c2}; --b-delay:${(i * 0.35).toFixed(2)}s;">
              ${ltr}
            </button>
          `;
        }).join('')}
      </div>
    `;

    arena.querySelectorAll('.vowel-bubble').forEach((b) => {
      b.addEventListener('click', () => {
        if (activeSession.locked || b.classList.contains('is-popped')) return;
        if (b.dataset.letter === targetKey) {
          Audio.sfx.pop();
          b.classList.add('is-popped');
          remaining -= 1;
          const remEl = document.getElementById('bubble-rem-count');
          if (remEl) remEl.textContent = String(remaining);
          if (remaining <= 0) {
            activeSession.locked = true;
            addMastered(targetKey);
            recordCorrect();
            advanceAfterSpeech((onEnd) => Audio.speak(`Muito bem! Você achou todas as bolhas ${target.tts}!`, { onEnd }));
          } else {
            Audio.speak(target.tts, { rate: 0.95 });
          }
        } else {
          b.classList.add('is-wrong');
          recordWrong();
          setTimeout(() => b.classList.remove('is-wrong'), 450);
        }
      });
    });

    setTimeout(() => speakQ(), 160);
  }

  /* ---------------- GAME 4: Initial Letter Challenge ---------------- */
  function renderInitialLetterStep() {
    const targetKey = activeSession.stage.items[activeSession.step];
    const target = Data.ALPHABET[targetKey];
    const allKeys = Object.keys(Data.ALPHABET);
    const distractors = shuffle(allKeys.filter((k) => k !== targetKey)).slice(0, optionCount() - 1);
    const options = shuffle([targetKey, ...distractors]);

    const speakQ = (onEnd) => {
      Audio.speak(`Com qual letra começa a palavra ${target.wordTts}?`, { onEnd });
    };
    lastHintFn = () => speakQ();

    setPrompt(`<h3 class="prompt-text">Com qual letra começa?</h3>`, 'Ouvir Palavra', speakQ);

    const maskedWord = `<span class="blank-slot">?</span>${target.word.slice(1)}`;
    const arena = document.getElementById('game-arena');
    arena.innerHTML = `
      <div id="clue-card" class="quiz-clue-card" role="button" tabindex="0">
        <div class="quiz-clue-art">${Art.renderArt(target.art, target.word)}</div>
        <div class="quiz-clue-word">${maskedWord}</div>
      </div>
      <div class="options-grid" style="max-width:680px; grid-template-columns:repeat(auto-fit, minmax(120px, 1fr));">
        ${options.map((k) => {
          const item = Data.ALPHABET[k];
          return `
            <button class="option-card" data-key="${k}" style="min-height:112px;">
              <div class="option-big-text" style="color:${item.dark};">${item.letter}</div>
            </button>
          `;
        }).join('')}
      </div>
    `;

    document.getElementById('clue-card').addEventListener('click', () => {
      Audio.sfx.tap();
      speakQ();
    });

    arena.querySelectorAll('.option-card').forEach((card) => {
      card.addEventListener('click', () => {
        if (activeSession.locked) return;
        if (card.dataset.key === targetKey) {
          activeSession.locked = true;
          card.classList.add('is-correct');
          addMastered(targetKey);
          addMastered(target.word);
          recordCorrect();
          advanceAfterSpeech((onEnd) => Audio.speak(`Isso! ${target.wordTts} começa com ${target.tts}!`, { onEnd }));
        } else {
          card.classList.add('is-wrong');
          recordWrong();
          setTimeout(() => card.classList.remove('is-wrong'), 480);
        }
      });
    });

    setTimeout(() => speakQ(), 160);
  }

  /* ---------------- GAME 5: Syllable Factory (Interactive Blender!) ---------------- */
  function renderSyllableBlendStep() {
    const sylKey = activeSession.stage.items[activeSession.step];
    const info = Data.SYLLABLES[sylKey];
    const cInfo = Data.ALPHABET[info.c];
    const vInfo = Data.ALPHABET[info.v];
    let tappedC = false;
    let tappedV = false;
    let fused = false;

    const explainBlend = (onEnd) => {
      Audio.speakSequence([
        { text: cInfo.tts, delay: 180, rate: 0.78 },
        { text: `com ${vInfo.tts}`, delay: 220, rate: 0.78 },
        { text: `faz ${info.tts}!`, delay: 120, rate: 0.85 }
      ], onEnd);
    };
    lastHintFn = () => Audio.speak(`Toque nas duas letras para juntar e ouvir ${info.tts}!`);

    setPrompt(`<h3 class="prompt-text">Toque nas duas letras para juntar!</h3>`, 'Ouvir Mistura', explainBlend);

    const arena = document.getElementById('game-arena');
    arena.innerHTML = `
      <div class="blender-stage">
        <div class="blender-row">
          <button id="blend-c" class="blend-tile">
            ${info.c}
            <span class="blend-tile-hint">toque aqui</span>
          </button>
          <span class="blend-plus">+</span>
          <button id="blend-v" class="blend-tile vowel">
            ${info.v}
            <span class="blend-tile-hint">toque aqui</span>
          </button>
          <span class="blend-plus">=</span>
          <div id="blend-result" class="blend-result-slot">?</div>
        </div>
        <div id="blend-example" class="blend-example-chip hidden">
          <div class="chip-art">${Art.renderArt(info.art, info.word)}</div>
          <span>${info.syl} de <strong>${info.word}</strong>!</span>
        </div>
        <div class="story-controls-row">
          <button id="btn-blend-fuse" class="kid-btn kid-btn-sun">✨ Juntar Agora!</button>
          <button id="btn-blend-next" class="kid-btn kid-btn-primary hidden">Próxima Sílaba ➡️</button>
        </div>
      </div>
    `;

    const cBtn = document.getElementById('blend-c');
    const vBtn = document.getElementById('blend-v');
    const resEl = document.getElementById('blend-result');
    const exEl = document.getElementById('blend-example');
    const fuseBtn = document.getElementById('btn-blend-fuse');
    const nextBtn = document.getElementById('btn-blend-next');

    function doFuse() {
      if (fused) {
        Audio.speak(info.tts, { rate: 0.8 });
        return;
      }
      fused = true;
      cBtn.classList.add('is-tapped');
      vBtn.classList.add('is-tapped');
      resEl.textContent = info.syl;
      resEl.classList.add('is-fused');
      exEl.classList.remove('hidden');
      fuseBtn.classList.add('hidden');
      nextBtn.classList.remove('hidden');
      addMastered(info.syl);
      Audio.sfx.fuse();
      fireConfetti(28);
      lumiSay(`Uau! ${info.c} + ${info.v} faz ${info.syl}!`, 'happy', false);
      Audio.speakSequence([
        { text: info.tts, delay: 220, rate: 0.78 },
        { text: `${info.tts} de ${info.word.toLowerCase()}!`, delay: 100 }
      ]);
    }

    cBtn.addEventListener('click', () => {
      Audio.sfx.pop();
      tappedC = true;
      cBtn.classList.add('is-tapped');
      Audio.speak(cInfo.tts, { rate: 0.8 });
      if (tappedC && tappedV) setTimeout(doFuse, 480);
    });

    vBtn.addEventListener('click', () => {
      Audio.sfx.pop();
      tappedV = true;
      vBtn.classList.add('is-tapped');
      Audio.speak(vInfo.tts, { rate: 0.8 });
      if (tappedC && tappedV) setTimeout(doFuse, 480);
    });

    fuseBtn.addEventListener('click', doFuse);
    resEl.addEventListener('click', () => {
      if (fused) Audio.speak(info.tts, { rate: 0.8 });
      else doFuse();
    });

    nextBtn.addEventListener('click', () => {
      Audio.sfx.tap();
      activeSession.step += 1;
      renderCurrentStep();
    });

    setTimeout(() => Audio.speak('Toque nas duas letras para juntar!'), 180);
  }

  /* ---------------- GAME 6: Syllable Listening Quiz ---------------- */
  function renderSyllableQuizStep() {
    const targetSyl = activeSession.stage.items[activeSession.step];
    const targetTts = Data.getSyllableTts(targetSyl);
    const pool = activeSession.stage.items.filter((x) => x !== targetSyl);
    const distractors = shuffle(pool).slice(0, optionCount() - 1);
    const options = shuffle([targetSyl, ...distractors]);

    const speakQ = (onEnd) => {
      Audio.speak(`Toque na sílaba ${targetTts}!`, { rate: 0.82, onEnd });
    };
    lastHintFn = () => speakQ();

    setPrompt(`<h3 class="prompt-text">Qual sílaba você ouviu?</h3>`, 'Ouvir Sílaba', speakQ);

    const arena = document.getElementById('game-arena');
    arena.innerHTML = `
      <div class="options-grid">
        ${options.map((syl) => `
          <button class="option-card" data-syl="${syl}">
            <div class="option-big-text" style="color:var(--sky-dark); font-size:3.6rem;">${syl}</div>
          </button>
        `).join('')}
      </div>
    `;

    arena.querySelectorAll('.option-card').forEach((card) => {
      card.addEventListener('click', () => {
        if (activeSession.locked) return;
        const chosen = card.dataset.syl;
        if (chosen === targetSyl) {
          activeSession.locked = true;
          card.classList.add('is-correct');
          addMastered(targetSyl);
          recordCorrect();
          advanceAfterSpeech((onEnd) => Audio.speak(`Isso mesmo! ${targetTts}!`, { onEnd }));
        } else {
          card.classList.add('is-wrong');
          recordWrong();
          setTimeout(() => card.classList.remove('is-wrong'), 480);
        }
      });
    });

    setTimeout(() => speakQ(), 160);
  }

  /* ---------------- GAME 7: Word Builder (Drag & Drop + Tap-to-Place!) ---------------- */
  function renderWordBuildStep() {
    const wordKey = activeSession.stage.items[activeSession.step];
    const data = Data.WORDS[wordKey];
    const targetSyllables = data.syllables;
    const bankItems = shuffle([
      ...targetSyllables.map((text, idx) => ({ id: `t-${idx}`, text })),
      ...data.distractors.slice(0, optionCount() - 1).map((text, idx) => ({ id: `d-${idx}`, text }))
    ]);
    const placed = new Array(targetSyllables.length).fill(null);

    const speakWord = (onEnd) => {
      Audio.speakSequence([
        { text: `Monte a palavra ${data.word.toLowerCase()}!`, delay: 160 },
        { text: data.word.toLowerCase(), delay: 80, rate: 0.72 }
      ], onEnd);
    };
    lastHintFn = () => speakWord();

    setPrompt(`<h3 class="prompt-text">Monte a palavra com os blocos!</h3>`, 'Ouvir Palavra', speakWord);

    const arena = document.getElementById('game-arena');
    arena.innerHTML = `
      <div class="builder-stage">
        <div id="builder-pic" class="builder-picture-card" role="button" tabindex="0">
          <div class="builder-picture-art">${Art.renderArt(data.art, data.word)}</div>
          <div class="builder-picture-hint">🔊 Toque na imagem para ouvir</div>
        </div>
        <div id="word-slots" class="word-slots-row">
          ${targetSyllables.map((_, i) => `<button class="syllable-slot" data-slot="${i}" aria-label="Espaço ${i + 1}">?</button>`).join('')}
        </div>
        <div id="syllable-bank" class="syllable-bank">
          ${bankItems.map((item) => `
            <button class="syllable-tile" draggable="true" data-id="${item.id}" data-text="${item.text}">
              ${item.text}
            </button>
          `).join('')}
        </div>
      </div>
    `;

    document.getElementById('builder-pic').addEventListener('click', () => {
      Audio.sfx.tap();
      Audio.speak(data.word.toLowerCase(), { rate: 0.74 });
    });

    const slotEls = Array.from(arena.querySelectorAll('.syllable-slot'));
    const tileEls = Array.from(arena.querySelectorAll('.syllable-tile'));
    let draggedId = null;

    function syncSlotsUI() {
      const usedIds = new Set(placed.filter(Boolean).map((p) => p.id));
      tileEls.forEach((t) => t.classList.toggle('is-used', usedIds.has(t.dataset.id)));
      slotEls.forEach((s, i) => {
        const entry = placed[i];
        s.textContent = entry ? entry.text : '?';
        s.classList.toggle('is-filled', !!entry);
      });
    }

    function placeTileInSlot(itemId, slotIdx) {
      if (activeSession.locked) return;
      const item = bankItems.find((b) => b.id === itemId);
      if (!item) return;
      if (placed.some((p) => p && p.id === itemId)) return;

      placed[slotIdx] = item;
      Audio.sfx.pop();
      Audio.speak(Data.getSyllableTts(item.text), { rate: 0.85 });
      syncSlotsUI();
      checkIfComplete();
    }

    function checkIfComplete() {
      if (placed.some((p) => p === null)) return;
      const formed = placed.map((p) => p.text).join('');
      if (formed === data.word) {
        activeSession.locked = true;
        slotEls.forEach((s) => s.classList.add('is-solved'));
        addMastered(data.word);
        recordCorrect();
        advanceAfterSpeech((onEnd) => Audio.speakSequence([
          { text: 'Muito bem!', delay: 180 },
          { text: data.word.toLowerCase(), delay: 80, rate: 0.78 }
        ], onEnd));
      } else {
        slotEls.forEach((s) => s.classList.add('is-wrong'));
        recordWrong();
        setTimeout(() => {
          // Keep correct prefix slots to help young learners!
          placed.forEach((p, idx) => {
            if (p && p.text !== targetSyllables[idx]) {
              placed[idx] = null;
            }
          });
          slotEls.forEach((s) => s.classList.remove('is-wrong'));
          syncSlotsUI();
        }, 650);
      }
    }

    // Tap-to-place & drag support on tiles
    tileEls.forEach((tile) => {
      tile.addEventListener('click', () => {
        if (activeSession.locked) return;
        const firstEmpty = placed.findIndex((p) => p === null);
        if (firstEmpty >= 0) placeTileInSlot(tile.dataset.id, firstEmpty);
      });
      tile.addEventListener('dragstart', (e) => {
        draggedId = tile.dataset.id;
        if (e.dataTransfer) e.dataTransfer.setData('text/plain', draggedId);
      });
    });

    // Drop & tap-to-remove on slots
    slotEls.forEach((slot, idx) => {
      slot.addEventListener('click', () => {
        if (activeSession.locked || !placed[idx]) return;
        Audio.sfx.tap();
        placed[idx] = null;
        syncSlotsUI();
      });
      slot.addEventListener('dragover', (e) => {
        e.preventDefault();
        slot.classList.add('is-drag-over');
      });
      slot.addEventListener('dragleave', () => slot.classList.remove('is-drag-over'));
      slot.addEventListener('drop', (e) => {
        e.preventDefault();
        slot.classList.remove('is-drag-over');
        const id = (e.dataTransfer && e.dataTransfer.getData('text/plain')) || draggedId;
        if (id) placeTileInSlot(id, idx);
      });
    });

    setTimeout(() => speakWord(), 180);
  }

  /* ---------------- GAME 8: Word Reading Quiz ---------------- */
  function renderWordQuizStep() {
    const targetKey = activeSession.stage.items[activeSession.step];
    const target = Data.WORDS[targetKey];
    const distractors = shuffle(Object.keys(Data.WORDS).filter((k) => k !== targetKey)).slice(0, optionCount() - 1);
    const options = shuffle([targetKey, ...distractors]);

    const speakQ = (onEnd) => {
      Audio.speak(`Qual palavra mostra a imagem: ${target.word.toLowerCase()}?`, { onEnd });
    };
    lastHintFn = () => speakQ();

    setPrompt(`<h3 class="prompt-text">Leia e toque na palavra certa!</h3>`, 'Ouvir Palavra', speakQ);

    const arena = document.getElementById('game-arena');
    arena.innerHTML = `
      <div id="quiz-word-pic" class="builder-picture-card" role="button" tabindex="0">
        <div class="builder-picture-art">${Art.renderArt(target.art, target.word)}</div>
      </div>
      <div class="options-grid">
        ${options.map((k) => `
          <button class="option-card" data-word="${k}" style="min-height:110px;">
            <div class="option-big-text is-word" style="color:var(--berry-dark);">${Data.WORDS[k].word}</div>
          </button>
        `).join('')}
      </div>
    `;

    document.getElementById('quiz-word-pic').addEventListener('click', () => {
      Audio.sfx.tap();
      Audio.speak(target.word.toLowerCase(), { rate: 0.78 });
    });

    arena.querySelectorAll('.option-card').forEach((card) => {
      card.addEventListener('click', () => {
        if (activeSession.locked) return;
        if (card.dataset.word === targetKey) {
          activeSession.locked = true;
          card.classList.add('is-correct');
          addMastered(target.word);
          recordCorrect();
          advanceAfterSpeech((onEnd) => Audio.speak(`Acertou! Está escrito ${target.word.toLowerCase()}!`, { onEnd }));
        } else {
          card.classList.add('is-wrong');
          recordWrong();
          setTimeout(() => card.classList.remove('is-wrong'), 480);
        }
      });
    });

    setTimeout(() => {
      if (readsAlone()) Audio.speak('Leia e toque na palavra certa!');
      else speakQ();
    }, 160);
  }

  /* ---------------- GAME 9: Story Reader with Karaoke Highlight ---------------- */
  function renderStoryStep() {
    const storyId = activeSession.stage.items[activeSession.step];
    const story = Data.STORIES.find((s) => s.id === storyId);
    if (!story) {
      activeSession.step += 1;
      return renderCurrentStep();
    }

    const wrongOptions = shuffle(story.options.filter((o) => !o.correct)).slice(0, optionCount() - 1);
    const opts = shuffle([...story.options.filter((o) => o.correct), ...wrongOptions]);

    const readAloud = (onEnd) => {
      const wordBtns = Array.from(document.querySelectorAll('.story-word-btn'));
      Audio.speakWithKaraoke(
        story.words,
        (idx) => {
          wordBtns.forEach((b, i) => b.classList.toggle('is-karaoke', i === idx));
        },
        onEnd
      );
    };
    lastHintFn = () => readAloud();

    setPrompt(`<h3 class="prompt-text">Leia a historinha e toque em cada palavra!</h3>`, 'Ouvir Frase', readAloud);

    const arena = document.getElementById('game-arena');
    arena.innerHTML = `
      <div class="story-card">
        <div class="story-art-frame">${Art.renderArt(story.art, story.words.join(' '))}</div>
        <div class="story-words-wrap">
          ${story.words.map((w, i) => `
            <button class="story-word-btn ${story.keyWords.includes(w) ? 'is-key' : ''}" data-idx="${i}">
              ${w}
            </button>
          `).join('')}
        </div>
        <div class="story-controls-row">
          <button id="btn-story-read" class="kid-btn kid-btn-sky">🔊 Ler Tudo com Karaokê</button>
        </div>
        <div class="story-question-box">
          <h4 class="story-question-title">❓ ${story.question}</h4>
          <div class="options-grid">
            ${opts.map((o) => `
              <button class="option-card" data-correct="${o.correct}" data-label="${o.label}">
                <div class="option-art">${Art.renderArt(o.art, o.label)}</div>
                <div class="option-sub-label" style="font-family:var(--font-display); font-size:1.15rem; color:var(--ink);">${o.label}</div>
              </button>
            `).join('')}
          </div>
        </div>
      </div>
    `;

    arena.querySelectorAll('.story-word-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        Audio.sfx.tap();
        const word = story.words[Number(btn.dataset.idx)].replace(/[.,!?]/g, '');
        btn.classList.add('is-karaoke');
        Audio.speak(word, {
          rate: 0.78,
          onEnd: () => btn.classList.remove('is-karaoke')
        });
        setTimeout(() => btn.classList.remove('is-karaoke'), 1100);
      });
    });

    document.getElementById('btn-story-read').addEventListener('click', () => {
      Audio.sfx.tap();
      readAloud();
    });

    arena.querySelectorAll('.option-card').forEach((card) => {
      card.addEventListener('click', () => {
        if (activeSession.locked) return;
        if (card.dataset.correct === 'true') {
          activeSession.locked = true;
          card.classList.add('is-correct');
          recordCorrect();
          advanceAfterSpeech((onEnd) => Audio.speak(`Isso mesmo! ${card.dataset.label.toLowerCase()}! Parabéns pela leitura!`, { onEnd }));
        } else {
          card.classList.add('is-wrong');
          recordWrong();
          setTimeout(() => card.classList.remove('is-wrong'), 480);
        }
      });
    });

    setTimeout(() => {
      if (readsAlone()) Audio.speak('Leia a historinha e toque em cada palavra!');
      else readAloud();
    }, 220);
  }

  /* ---------------- Stage Completion & Celebration Modal ---------------- */
  function finishStage() {
    const { world, stage, mistakes } = activeSession;
    const starsEarned = mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1;
    const prevBest = state.stages[stage.id] || 0;
    // Two perfect stages in a row make it harder; many mistakes make it easier
    if (stage.mode !== 'explore' && stage.mode !== 'syllable-blend') {
      state.perfectRuns = mistakes === 0 ? state.perfectRuns + 1 : 0;
      if (state.perfectRuns >= 2 || mistakes >= 4) {
        state.adapt = Math.max(-1, Math.min(1, state.adapt + (mistakes >= 4 ? -1 : 1)));
        state.perfectRuns = 0;
      }
    }
    if (starsEarned > prevBest) {
      state.totalStars += starsEarned - prevBest;
      state.stages[stage.id] = starsEarned;
    }
    saveState();
    updateTopStats('stat-stars-count');
    const newStickers = checkAndUnlockStickers();

    Audio.sfx.levelUp();
    fireConfetti(110);

    const starsWrap = document.getElementById('celeb-stars');
    starsWrap.innerHTML = [1, 2, 3]
      .map((n) => `<span class="celeb-star ${n <= starsEarned ? '' : 'dim'}">⭐</span>`)
      .join('');

    document.getElementById('celeb-title').textContent = starsEarned === 3 ? 'Perfeito! 🎉' : 'Parabéns! 🌟';
    document.getElementById('celeb-subtitle').textContent = `Você completou "${stage.title}" e ganhou ${starsEarned} ${starsEarned === 1 ? 'estrela' : 'estrelas'}!`;

    const rewardPill = document.getElementById('celeb-reward-pill');
    const rewardText = document.getElementById('celeb-reward-text');
    if (newStickers.length > 0) {
      rewardPill.classList.remove('hidden');
      rewardText.textContent = `🏅 Figurinha desbloqueada: ${newStickers[0].name}!`;
    } else {
      rewardPill.classList.add('hidden');
    }

    // Determine next stage
    const stageIdx = world.stages.findIndex((s) => s.id === stage.id);
    const nextBtn = document.getElementById('btn-celeb-next');
    let nextTarget = null;
    if (stageIdx < world.stages.length - 1) {
      nextTarget = { worldId: world.id, stageId: world.stages[stageIdx + 1].id };
      nextBtn.innerHTML = 'Próxima fase ➡️';
    } else {
      const worldIdx = Data.WORLDS.findIndex((w) => w.id === world.id);
      if (worldIdx < Data.WORLDS.length - 1) {
        const nw = Data.WORLDS[worldIdx + 1];
        nextTarget = { worldId: nw.id, stageId: nw.stages[0].id };
        nextBtn.innerHTML = `Próximo mundo: ${nw.emoji} ➡️`;
      } else {
        nextBtn.innerHTML = 'Ver Mapa dos Mundos 🗺️';
      }
    }

    document.getElementById('modal-celebration').classList.remove('hidden');
    const starsSpoken = ['uma estrela', 'duas estrelas', 'três estrelas'][starsEarned - 1];
    Audio.speak(`Parabéns! Você completou a fase ${stage.title.replace(/( com)?[.?!]+/g, '')} com ${starsSpoken}!`);

    document.getElementById('btn-celeb-replay').onclick = () => {
      document.getElementById('modal-celebration').classList.add('hidden');
      startStage(world.id, stage.id);
    };
    nextBtn.onclick = () => {
      document.getElementById('modal-celebration').classList.add('hidden');
      if (nextTarget) startStage(nextTarget.worldId, nextTarget.stageId);
      else renderHome();
    };
    document.getElementById('btn-celeb-map').onclick = () => {
      document.getElementById('modal-celebration').classList.add('hidden');
      renderHome();
    };
  }

  /* ---------------- Profile Window ---------------- */
  const modalProfile = document.getElementById('modal-profile');
  const profileBody = document.getElementById('profile-body');

  function setProfileHeader(title, subtitle) {
    document.getElementById('profile-title').textContent = title;
    document.getElementById('profile-subtitle').textContent = subtitle;
  }

  function updateProfileChip() {
    const chip = document.getElementById('btn-profile');
    chip.innerHTML = profile
      ? `<span class="profile-chip-art">${Art.renderArt(profile.avatar, '')}</span><span class="profile-chip-name">${esc(profile.name)}</span>`
      : '<span class="btn-icon" aria-hidden="true">👤</span><span class="profile-chip-name">Criar perfil</span>';
    chip.setAttribute('aria-label', profile ? `Perfil de ${profile.name}. Trocar de perfil` : 'Criar perfil');
  }

  function useProfile(id) {
    profile = book.profiles.find((p) => p.id === id) || null;
    book.activeId = profile ? profile.id : null;
    saveBook();
    state = loadState();
    syncAudioPrefs();
    updateTopStats();
    updateProfileChip();
    renderHome();
  }

  function openProfiles() {
    stopTraining();
    Audio.stopSpeech();
    if (book.profiles.length) renderProfilePicker();
    else renderProfileForm(null);
    modalProfile.classList.remove('hidden');
  }

  function renderProfilePicker() {
    setProfileHeader('Quem vai brincar?', 'Toque no seu desenho');
    profileBody.innerHTML = `
      <div class="profile-grid">
        ${book.profiles.map((p) => `
          <button class="profile-card ${profile && p.id === profile.id ? 'is-active' : ''}" data-profile="${p.id}" type="button">
            <span class="profile-card-art">${Art.renderArt(p.avatar, '')}</span>
            <span class="profile-card-name">${esc(p.name)}</span>
            <span class="profile-card-age">${p.age >= 9 ? '9 anos ou mais' : `${p.age} anos`}</span>
          </button>
        `).join('')}
        <button class="profile-card is-new" id="btn-new-profile" type="button">
          <span class="profile-card-art profile-plus" aria-hidden="true">+</span>
          <span class="profile-card-name">Novo perfil</span>
        </button>
      </div>
    `;
    profileBody.querySelectorAll('[data-profile]').forEach((btn) => {
      btn.addEventListener('click', () => {
        Audio.sfx.correct();
        useProfile(btn.dataset.profile);
        modalProfile.classList.add('hidden');
        Audio.speak('Oi! Que bom ter você aqui! Vamos brincar?');
      });
    });
    document.getElementById('btn-new-profile').addEventListener('click', () => {
      Audio.sfx.tap();
      renderProfileForm(null);
    });
  }

  function renderProfileForm(editing) {
    const draft = editing
      ? { ...editing }
      : { name: '', age: null, level: null, avatar: AVATARS[book.profiles.length % AVATARS.length] };
    let levelTouched = !!editing;
    setProfileHeader(editing ? 'Editar perfil' : 'Novo perfil', 'Para um adulto preencher com a criança');

    profileBody.innerHTML = `
      <form id="profile-form" class="profile-form" novalidate>
        <label class="field-label" for="profile-name">Nome ou apelido</label>
        <input id="profile-name" class="kid-input" type="text" maxlength="14" autocomplete="off" />

        <div class="field-label" id="lbl-age">Idade</div>
        <div class="choice-row" role="group" aria-labelledby="lbl-age">
          ${[3, 4, 5, 6, 7, 8, 9].map((n) => `<button type="button" class="choice-chip" data-age="${n}">${n === 9 ? '9 ou mais' : n}</button>`).join('')}
        </div>

        <div class="field-label" id="lbl-level">O que já sabe?</div>
        <div class="level-list" role="group" aria-labelledby="lbl-level">
          ${LEVELS.map((l) => `
            <button type="button" class="level-choice" data-level="${l.id}">
              <span class="level-emoji" aria-hidden="true">${l.emoji}</span>
              <span>${l.label}</span>
            </button>`).join('')}
        </div>

        <div class="field-label" id="lbl-avatar">Desenho</div>
        <div class="choice-row" role="group" aria-labelledby="lbl-avatar">
          ${AVATARS.map((a) => `<button type="button" class="avatar-choice" data-avatar="${a}" aria-label="${a}">${Art.renderArt(a, '')}</button>`).join('')}
        </div>

        <p id="profile-error" class="form-error hidden" role="alert"></p>
        <p class="form-note">Tudo fica guardado só neste aparelho.</p>
        <div class="form-actions">
          ${editing ? '<button type="button" id="btn-delete-profile" class="kid-btn kid-btn-danger">Apagar perfil</button>'
            : book.profiles.length ? '<button type="button" id="btn-cancel-profile" class="kid-btn kid-btn-secondary">Voltar</button>' : ''}
          <button type="submit" class="kid-btn kid-btn-primary">${editing ? 'Salvar' : 'Criar perfil'}</button>
        </div>
      </form>
    `;

    const nameEl = document.getElementById('profile-name');
    const errorEl = document.getElementById('profile-error');
    nameEl.value = draft.name;

    function sync() {
      const mark = (sel, on) => profileBody.querySelectorAll(sel).forEach((b) => {
        const active = on(b.dataset);
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      mark('[data-age]', (d) => Number(d.age) === draft.age);
      mark('[data-level]', (d) => d.level === draft.level);
      mark('[data-avatar]', (d) => d.avatar === draft.avatar);
    }
    sync();

    profileBody.querySelectorAll('.choice-chip, .level-choice, .avatar-choice').forEach((btn) => {
      btn.addEventListener('click', () => {
        Audio.sfx.tap();
        if (btn.dataset.age) {
          draft.age = Number(btn.dataset.age);
          if (!levelTouched) draft.level = suggestedLevel(draft.age);
        }
        if (btn.dataset.level) {
          draft.level = btn.dataset.level;
          levelTouched = true;
        }
        if (btn.dataset.avatar) draft.avatar = btn.dataset.avatar;
        sync();
      });
    });

    const cancel = document.getElementById('btn-cancel-profile');
    if (cancel) cancel.addEventListener('click', () => { Audio.sfx.tap(); renderProfilePicker(); });

    const del = document.getElementById('btn-delete-profile');
    if (del) {
      del.addEventListener('click', () => {
        if (!confirm(`Apagar o perfil de ${editing.name}, com as estrelas e figurinhas?`)) return;
        try { localStorage.removeItem(`${STORAGE_KEY}:${editing.id}`); } catch (_) {}
        book.profiles = book.profiles.filter((p) => p.id !== editing.id);
        useProfile(book.profiles.length ? book.profiles[0].id : null);
        openProfiles();
      });
    }

    document.getElementById('profile-form').addEventListener('submit', (e) => {
      e.preventDefault();
      draft.name = nameEl.value.trim();
      const problem = !draft.name ? 'Escreva o nome ou apelido.' : !draft.age ? 'Escolha a idade.' : '';
      errorEl.textContent = problem;
      errorEl.classList.toggle('hidden', !problem);
      if (problem) return;

      if (editing) {
        const levelChanged = editing.level !== draft.level || editing.age !== draft.age;
        Object.assign(editing, draft);
        if (levelChanged) {
          state.adapt = 0;
          state.perfectRuns = 0;
          saveState();
        }
        useProfile(editing.id);
      } else {
        const created = { ...draft, id: `p${Date.now().toString(36)}` };
        // The first profile keeps whatever was already played on this device
        const inherited = book.profiles.length ? defaultState() : loadState();
        if (created.level === 'nada') inherited.rateMode = 'slow';
        book.profiles.push(created);
        profile = created;
        state = inherited;
        saveState();
        if (book.profiles.length === 1) {
          try { localStorage.removeItem(STORAGE_KEY); } catch (_) {}
        }
        useProfile(created.id);
      }
      modalProfile.classList.add('hidden');
      Audio.sfx.levelUp();
      if (!editing) {
        setTimeout(() => {
          if (document.body.dataset.view === 'home') Audio.speak('Oi! Que bom ter você aqui! Vamos brincar?');
        }, 900);
      }
    });
  }

  /* ---------------- Treine com a IA: Guided Reading Aloud ---------------- */
  const Reading = window.IlhaLeitura;
  const TRAIN_SIZE = 5;
  const TRAIN_FIRST_WORDS = ['BOLA', 'CASA', 'GATO', 'PATO', 'SAPO'];
  const TRAIN_MODES = [
    { id: 'letras', emoji: '🔤', title: 'Letras', desc: 'Diga o nome da letra ou do desenho.' },
    { id: 'palavras', emoji: '🧩', title: 'Palavras', desc: 'Leia palavras divididas em sílabas.' },
    { id: 'textos', emoji: '📖', title: 'Textos', desc: 'Leia frases curtas, palavra por palavra.' }
  ];
  const MIC_PROBLEMS = {
    'not-allowed': 'O microfone está bloqueado. Um adulto pode liberar no ícone ao lado do endereço do site.',
    'no-mic': 'Não encontrei um microfone neste aparelho.',
    network: 'O treino com microfone precisa de internet.',
    unsupported: 'Este navegador não entende a fala. Use o Chrome para treinar com o microfone.'
  };
  let training = null;

  function stopTraining() {
    if (!training) return;
    training.token += 1;
    clearTimeout(training.timer);
    if (training.listener) training.listener.cancel();
    training.listener = null;
    if (training.phase) setTrainPhase('idle');
  }

  function leaveTraining() {
    stopTraining();
    training = null;
  }

  function openTraining() {
    clearStepTimer();
    Audio.stopSpeech();
    leaveTraining();
    activeSession = null;
    if (!book.micAllowed && Reading.isSupported()) renderMicConsent();
    else renderTrainMenu();
  }

  function setView(name) {
    document.body.dataset.view = name;
    btnHome.classList.toggle('hidden', name === 'home');
    window.scrollTo(0, 0);
  }

  function renderMicConsent() {
    setView('train');
    const a = Math.floor(Math.random() * 5) + 3;
    const b = Math.floor(Math.random() * 5) + 2;
    lastHintFn = () => Audio.speak('Treine com a IA');
    mainEl.innerHTML = `
      <section class="stage-map-card consent-card">
        <h2 class="consent-title">🎤 Um adulto precisa autorizar</h2>
        <ul class="consent-list">
          <li>O treino usa o microfone para saber o que a criança leu.</li>
          <li>O Chrome pode enviar a voz pela internet ao serviço de reconhecimento de fala dele.</li>
          <li>O jogo não grava nem guarda a voz. Só usa o texto que volta.</li>
          <li>Dá para desligar quando quiser na Área dos Pais.</li>
        </ul>
        <form id="consent-form" class="consent-form" novalidate>
          <label for="consent-input" class="field-label">Quanto é ${a} + ${b}?</label>
          <div class="parent-gate-row">
            <input id="consent-input" class="kid-input is-short" type="text" inputmode="numeric" maxlength="3" autocomplete="off" />
            <button type="submit" class="kid-btn kid-btn-primary">Autorizar microfone</button>
          </div>
          <p id="consent-error" class="form-error hidden" role="alert">Quase! Tente de novo.</p>
        </form>
        <button id="btn-no-mic" class="kid-link-btn" type="button">Treinar sem microfone</button>
      </section>
    `;
    document.getElementById('consent-form').addEventListener('submit', (e) => {
      e.preventDefault();
      if (document.getElementById('consent-input').value.trim() !== String(a + b)) {
        document.getElementById('consent-error').classList.remove('hidden');
        return;
      }
      book.micAllowed = true;
      saveBook();
      Audio.sfx.correct();
      renderTrainMenu();
    });
    document.getElementById('btn-no-mic').addEventListener('click', () => {
      Audio.sfx.tap();
      renderTrainMenu();
    });
  }

  function renderTrainMenu() {
    leaveTraining();
    setView('train');
    const suggested = !profile || profile.level === 'nada' || profile.level === 'letras' ? 'letras'
      : profile.level === 'silabas' ? 'palavras' : 'textos';
    lastHintFn = () => Audio.speak('Escolha o que você quer ler!');
    mainEl.innerHTML = `
      <section class="stage-map-card" style="--world-color:var(--pink); --world-dark:var(--pink-dark); --world-soft:#fff0f7;">
        <div class="world-banner">
          <div class="world-banner-emoji" aria-hidden="true">🎤</div>
          <div>
            <h2>Treine com a IA</h2>
            <p>Leia em voz alta e receba ajuda quando precisar!</p>
          </div>
        </div>
        <div class="stages-path">
          ${TRAIN_MODES.map((m) => {
            const best = state.training[m.id] || 0;
            return `
              <button class="stage-tile ${best > 0 ? 'is-completed' : ''}" data-train="${m.id}" type="button">
                <div class="stage-num-row">
                  <span class="stage-num-pill">${m.id === suggested && profile ? 'Comece aqui' : 'Treino'}</span>
                  <span class="train-best">⭐ ${best}/${TRAIN_SIZE}</span>
                </div>
                <h3 class="stage-title">${m.emoji} ${m.title}</h3>
                <div class="stage-mode-tag">${m.desc}</div>
              </button>`;
          }).join('')}
        </div>
      </section>
    `;
    mainEl.querySelectorAll('[data-train]').forEach((btn) => {
      btn.addEventListener('click', () => {
        Audio.sfx.tap();
        startTraining(btn.dataset.train);
      });
    });
    Audio.speak('Escolha o que você quer ler!');
  }

  function buildTrainItems(mode) {
    if (mode === 'letras') {
      const keys = profile && profile.level === 'nada' ? ['A', 'E', 'I', 'O', 'U'] : Object.keys(Data.ALPHABET);
      return shuffle(keys).slice(0, TRAIN_SIZE).map((k) => {
        const l = Data.ALPHABET[k];
        return {
          art: l.art,
          caption: l.word,
          words: [{ parts: [k], say: l.tts, accept: [l.tts, k, l.word, l.wordTts] }],
          help: [l.tts, `${l.tts} de ${l.wordTts}`]
        };
      });
    }
    if (mode === 'palavras') {
      const all = Object.keys(Data.WORDS);
      const pool = !state.training.palavras ? TRAIN_FIRST_WORDS
        : readsAlone() ? all : all.filter((k) => Data.WORDS[k].syllables.length === 2);
      return shuffle(pool).slice(0, TRAIN_SIZE).map((k) => {
        const w = Data.WORDS[k];
        const say = w.word.toLowerCase();
        return {
          art: w.art,
          words: [{ parts: w.syllables, say, accept: [say] }],
          help: [...w.syllables.map((s) => ({ text: Data.getSyllableTts(s), delay: 260 })), say]
        };
      });
    }
    const pool = readsAlone() ? Data.STORIES : Data.STORIES.filter((s) => s.words.length <= 5);
    return shuffle(pool).slice(0, TRAIN_SIZE).map((s) => ({
      art: s.art,
      words: s.words.map((w) => {
        const say = w.replace(/[.,!?]/g, '');
        return { parts: [w], say, accept: [say], small: say.length <= 2 };
      }),
      help: [s.words.join(' ')]
    }));
  }

  function startTraining(mode) {
    leaveTraining();
    training = { mode, items: buildTrainItems(mode), step: 0, stars: 0, token: 0, timer: null, listener: null, phase: null };
    renderTrainStep();
  }

  function renderTrainStep() {
    if (training.step >= training.items.length) return finishTraining();
    const t = training;
    const item = t.items[t.step];
    const canListen = Reading.isSupported() && book.micAllowed;
    Object.assign(t, { read: new Set(), focus: null, tries: 0, silences: 0, phase: null });
    setView('train');
    lastHintFn = () => trainHelp();

    const modeInfo = TRAIN_MODES.find((m) => m.id === t.mode);
    let color = 0;
    mainEl.innerHTML = `
      <section class="game-frame">
        <div class="game-top-bar">
          <button id="btn-back-train" class="back-stage-btn" type="button">⬅️ Treinos</button>
          <div class="game-stage-meta">
            <span class="game-stage-label">Treine com a IA</span>
            <span class="game-stage-title">${modeInfo.title}</span>
          </div>
          <div class="game-progress-wrap">
            <div class="game-progress-bar"><div class="game-progress-fill" style="width:${(t.step / t.items.length) * 100}%"></div></div>
            <span class="game-step-text">${t.step + 1}/${t.items.length}</span>
          </div>
        </div>
        <div class="game-arena train-arena">
          <div id="train-art" class="train-art ${t.mode === 'letras' ? '' : 'is-waiting'}">${Art.renderArt(item.art, '')}</div>
          ${item.caption ? `<div class="train-caption">${item.caption}</div>` : ''}
          <div class="train-text is-${t.mode}">
            ${item.words.map((w, i) => `<span class="train-word" data-word="${i}">${
              w.parts.map((p, j) => `<span class="train-part tone-${color++ % 2}" data-part="${j}">${p}</span>`).join(t.mode === 'palavras' ? '<span class="train-dash">-</span>' : '')
            }</span>`).join(' ')}
          </div>
          <p id="train-status" class="train-status" role="status" aria-live="polite"></p>
          ${canListen ? `
            <button id="btn-mic" class="mic-btn" type="button">
              <span class="mic-icon" aria-hidden="true">🎤</span>
              <span id="mic-label">Toque e leia</span>
            </button>` : `
            <button id="btn-read-done" class="kid-btn kid-btn-primary" type="button">✅ Já li!</button>`}
          <div class="story-controls-row">
            <button id="btn-train-help" class="kid-btn kid-btn-sun" type="button">🤝 Me ajude a ler</button>
            <button id="btn-train-skip" class="kid-btn kid-btn-secondary" type="button">Pular</button>
          </div>
        </div>
      </section>
    `;

    document.getElementById('btn-back-train').addEventListener('click', () => { Audio.sfx.tap(); renderTrainMenu(); });
    document.getElementById('btn-train-help').addEventListener('click', () => { Audio.sfx.tap(); trainHelp(); });
    document.getElementById('btn-train-skip').addEventListener('click', () => { Audio.sfx.tap(); nextTrainItem(); });
    if (canListen) {
      document.getElementById('btn-mic').addEventListener('click', () => {
        if (t.phase === 'listening') t.listener.stop();
        else if (t.phase !== 'done') trainListen();
      });
      setTrainPhase('idle');
      if (t.step === 0) Audio.speak('Toque no microfone e leia em voz alta!');
    } else {
      // Without a microphone: listen and repeat, with no grading
      setTrainStatus(book.micAllowed ? MIC_PROBLEMS.unsupported : 'Leia em voz alta. Se precisar, peça ajuda!');
      document.getElementById('btn-read-done').addEventListener('click', () => { Audio.sfx.correct(); nextTrainItem(); });
    }
  }

  function setTrainStatus(text) {
    const el = document.getElementById('train-status');
    if (el) el.textContent = text;
  }

  function setTrainPhase(phase, status = '') {
    training.phase = phase;
    const mic = document.getElementById('btn-mic');
    if (!mic) return;
    mic.classList.toggle('is-listening', phase === 'listening');
    mic.classList.toggle('is-starting', phase === 'starting');
    document.getElementById('mic-label').textContent = phase === 'listening' ? 'Estou ouvindo…'
      : phase === 'starting' ? 'Preparando…' : 'Toque e leia';
    setTrainStatus(status);
  }

  // Speak, then continue. Tapping the microphone or another button cancels the continuation.
  function trainSay(sequence, then) {
    const t = training;
    if (t.listener) t.listener.cancel();
    t.listener = null;
    clearTimeout(t.timer);
    const token = ++t.token;
    const proceed = () => {
      if (training !== t || t.token !== token) return;
      t.token += 1;
      clearTimeout(t.timer);
      then();
    };
    t.timer = setTimeout(proceed, 15000);
    Audio.speakSequence(sequence, proceed);
  }

  function paintTraining(doubt = null) {
    training.items[training.step].words.forEach((w, i) => {
      w.parts.forEach((_, j) => {
        const el = document.querySelector(`.train-word[data-word="${i}"] [data-part="${j}"]`);
        const read = training.read.has(i);
        el.classList.toggle('is-read', read);
        el.classList.toggle('is-doubt', !read && !!doubt && doubt.word === i && (doubt.part === null || doubt.part === j));
      });
    });
  }

  function trainHelp() {
    if (!training || training.phase === 'done') return;
    const item = training.items[training.step];
    setTrainPhase('talking', 'Escute com atenção.');
    const canListen = !!document.getElementById('btn-mic');
    trainSay(['Vamos ler juntos! Escute.', 300, ...item.help, 200, 'Agora é a sua vez!'], () => {
      if (canListen) trainListen();
      else setTrainStatus('Agora é a sua vez!');
    });
  }

  function trainListen() {
    const t = training;
    const item = t.items[t.step];
    t.token += 1;
    clearTimeout(t.timer);
    if (t.listener) t.listener.cancel();
    Audio.stopSpeech();
    const pending = t.focus !== null ? [t.focus] : item.words.map((_, i) => i).filter((i) => !t.read.has(i));
    const token = t.token;
    const isCurrent = () => training === t && t.token === token;
    setTrainPhase('starting');

    t.listener = Reading.listen(pending.map((i) => item.words[i]), {
      onListening: () => { if (isCurrent()) setTrainPhase('listening', t.focus !== null ? 'Leia a palavra destacada.' : 'Leia em voz alta.'); },
      onProgress: (result) => {
        if (!isCurrent()) return;
        result.read.forEach((n) => t.read.add(pending[n]));
        paintTraining();
      },
      onDone: (result, reason) => {
        if (!isCurrent()) return;
        t.listener = null;
        result.read.forEach((n) => t.read.add(pending[n]));
        paintTraining();
        afterReading(pending, result, reason);
      }
    });
  }

  function afterReading(pending, result, reason) {
    const t = training;
    const item = t.items[t.step];
    if (MIC_PROBLEMS[reason]) {
      setTrainPhase('idle', MIC_PROBLEMS[reason]);
      return;
    }
    if (t.read.size === item.words.length) {
      trainSuccess(item);
      return;
    }
    if (t.focus !== null && t.read.has(t.focus)) {
      // Got the tricky word: carry on with the rest of the sentence
      t.focus = null;
      t.tries = 0;
      Audio.sfx.correct();
      setTrainPhase('talking', 'Isso! Continue lendo.');
      trainSay(['Agora é a sua vez!'], trainListen);
      return;
    }
    const heardSomething = !!result.near || result.read.size > 0;
    if (!heardSomething) {
      // Never call it a mistake when we are not sure what was said
      t.silences += 1;
      if (t.silences >= 3) {
        setTrainPhase('idle', 'Toque no microfone quando quiser ler, ou peça ajuda.');
        return;
      }
      setTrainPhase('talking', 'Não ouvi direito. Vamos tentar de novo?');
      trainSay(['Não ouvi direito. Vamos tentar mais uma vez?'], trainListen);
      return;
    }

    t.silences = 0;
    t.tries += 1;
    if (t.tries >= 3) {
      setTrainPhase('talking', 'Vamos ler juntos!');
      trainSay(['Vamos ler juntos! Escute.', 300, ...item.help, 400, 'Você tentou muito bem! Vamos para a próxima!'], nextTrainItem);
      return;
    }
    const firstMissing = item.words.findIndex((w, i) => !t.read.has(i) && !w.small);
    const nearIdx = result.near ? pending[result.near.index] : -1;
    const wordIdx = nearIdx >= 0 && !t.read.has(nearIdx) ? nearIdx : Math.max(0, firstMissing);
    const word = item.words[wordIdx];
    const partIdx = word.parts.length > 1 && nearIdx === wordIdx ? Reading.wrongSyllable(word.parts, result.near.heard) : null;
    t.focus = wordIdx;
    paintTraining({ word: wordIdx, part: partIdx });
    Audio.sfx.tap();
    setTrainPhase('talking', 'Olhe a parte destacada.');
    trainSay(['Opa! Olha essa parte destacada.', 200, ...explainPart(word, partIdx), 250, 'Vamos tentar de novo?'], trainListen);
  }

  // "Bê com á faz bá!", then the whole word
  function explainPart(word, partIdx) {
    if (partIdx === null) return [word.say];
    const syl = word.parts[partIdx];
    const info = Data.SYLLABLES[syl];
    if (!info) return [Data.getSyllableTts(syl), word.say];
    return [Data.ALPHABET[info.c].tts, `com ${Data.ALPHABET[info.v].tts}`, `faz ${info.tts}!`, word.say];
  }

  function trainSuccess(item) {
    const t = training;
    t.stars += 1;
    document.getElementById('train-art').classList.remove('is-waiting');
    item.words.forEach((w) => { if (!w.small) addMastered(w.say); });
    setTrainPhase('done', 'Você leu certinho! ⭐');
    Audio.sfx.correct();
    fireConfetti(40);
    trainSay([200, pick(['Muito bem! Você leu certinho!', 'Isso! Que leitura linda!', 'Uau! Você acertou!'])], nextTrainItem);
  }

  function nextTrainItem() {
    stopTraining();
    Audio.stopSpeech();
    training.step += 1;
    renderTrainStep();
  }

  function finishTraining() {
    const t = training;
    const best = state.training[t.mode] || 0;
    if (t.stars > best) {
      state.totalStars += t.stars - best;
      state.training[t.mode] = t.stars;
    }
    saveState();
    updateTopStats(t.stars > best ? 'stat-stars-count' : null);
    checkAndUnlockStickers();
    const mode = t.mode;
    leaveTraining();
    lastHintFn = () => Audio.speak('Treino completo! Parabéns pela leitura!');
    mainEl.innerHTML = `
      <section class="game-frame">
        <div class="game-arena train-arena">
          <div class="train-art">${Art.renderArt('lumi', '')}</div>
          <h2 class="celeb-title">Treino completo!</h2>
          <div class="train-result" aria-label="${t.stars} de ${TRAIN_SIZE} estrelas">
            ${Array.from({ length: TRAIN_SIZE }, (_, i) => `<span class="celeb-star ${i < t.stars ? '' : 'dim'}">⭐</span>`).join('')}
          </div>
          <div class="celeb-actions">
            <button id="btn-train-menu" class="kid-btn kid-btn-secondary" type="button">Escolher outro</button>
            <button id="btn-train-again" class="kid-btn kid-btn-primary" type="button">Treinar de novo</button>
          </div>
        </div>
      </section>
    `;
    document.getElementById('btn-train-again').addEventListener('click', () => { Audio.sfx.tap(); startTraining(mode); });
    document.getElementById('btn-train-menu').addEventListener('click', () => { Audio.sfx.tap(); renderTrainMenu(); });
    Audio.sfx.levelUp();
    fireConfetti(80);
    Audio.speak('Treino completo! Parabéns pela leitura!');
  }

  /* ---------------- Sticker Album Modal ---------------- */
  function openStickersModal() {
    stopTraining();
    const grid = document.getElementById('stickers-grid');
    document.getElementById('stickers-subtitle').textContent =
      `Você colecionou ${state.stickers.length} de ${Data.STICKERS.length} figurinhas!`;

    grid.innerHTML = Data.STICKERS.map((stk) => {
      const unlocked = state.stickers.includes(stk.id);
      const art = stk.type === 'art' ? Art.renderArt(stk.icon, stk.name) : `<span>${stk.emoji}</span>`;
      return `
        <div class="sticker-slot ${unlocked ? 'is-unlocked' : ''}">
          <div class="sticker-art">${art}</div>
          <div class="sticker-name">${unlocked ? stk.name : '???'}</div>
          <div class="sticker-cond">${unlocked ? '✅ Conquistada!' : stk.cond}</div>
        </div>
      `;
    }).join('');

    document.getElementById('modal-stickers').classList.remove('hidden');
  }

  /* ---------------- Parent Area Modal ---------------- */
  let gateAnswer = 7;

  function openParentsModal() {
    stopTraining();
    const a = Math.floor(Math.random() * 5) + 3;
    const b = Math.floor(Math.random() * 5) + 2;
    gateAnswer = a + b;
    document.getElementById('parent-gate-question').textContent = `${a} + ${b} = ?`;
    document.getElementById('parent-gate-input').value = '';
    document.getElementById('parent-gate-error').classList.add('hidden');
    document.getElementById('parent-gate').classList.remove('hidden');
    document.getElementById('parent-content').classList.add('hidden');
    document.getElementById('modal-parents').classList.remove('hidden');
  }

  function renderNarratorSelect() {
    const current = Audio.getNarrator();
    document.getElementById('voice-select').innerHTML = Audio.narrators
      .map((n) => `<option value="${n.id}" ${n === current ? 'selected' : ''}>${n.icon} ${n.name}</option>`)
      .join('');
    document.getElementById('voice-status').textContent = current.desc;
  }

  function renderParentDashboard() {
    document.getElementById('toggle-voice').checked = state.voiceEnabled;
    document.getElementById('toggle-sfx').checked = state.sfxEnabled;
    document.getElementById('rate-slow').classList.toggle('active', state.rateMode === 'slow');
    document.getElementById('rate-normal').classList.toggle('active', state.rateMode === 'normal');
    renderNarratorSelect();
    document.getElementById('toggle-mic').checked = book.micAllowed;
    document.getElementById('parent-profile').innerHTML = profile ? `
      <span class="profile-card-art is-small">${Art.renderArt(profile.avatar, '')}</span>
      <span class="parent-profile-text"><strong>${esc(profile.name)}, ${profile.age >= 9 ? '9 anos ou mais' : `${profile.age} anos`}</strong>
        <span class="setting-desc">${levelOf(profile).label}</span></span>` : '<span class="setting-desc">Nenhum perfil criado ainda.</span>';
    document.getElementById('btn-edit-profile').textContent = profile ? 'Editar perfil' : 'Criar perfil';

    const progList = document.getElementById('parent-progress-list');
    progList.innerHTML = Data.WORLDS.map((w) => {
      const done = w.stages.filter((s) => state.stages[s.id] > 0).length;
      const pct = Math.round((done / w.stages.length) * 100);
      return `
        <div class="parent-prog-row">
          <span>${w.emoji} ${w.title}</span>
          <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
          <span>${done}/${w.stages.length}</span>
        </div>
      `;
    }).join('');

    const chips = document.getElementById('parent-mastered-chips');
    chips.innerHTML = state.mastered.length
      ? state.mastered.map((m) => `<span class="mastered-chip">${m}</span>`).join('')
      : '<span class="setting-desc">Ainda começando! Brinque na primeira fase para ver aqui.</span>';
  }

  /* ---------------- Wire Persistent Events ---------------- */
  btnHome.addEventListener('click', () => {
    Audio.sfx.tap();
    renderHome();
  });

  document.getElementById('brand-logo').addEventListener('click', () => {
    Audio.sfx.tap();
    renderHome();
  });

  document.getElementById('btn-profile').addEventListener('click', () => {
    Audio.sfx.tap();
    openProfiles();
  });

  document.getElementById('btn-edit-profile').addEventListener('click', () => {
    Audio.sfx.tap();
    document.getElementById('modal-parents').classList.add('hidden');
    renderProfileForm(profile);
    modalProfile.classList.remove('hidden');
  });

  document.getElementById('toggle-mic').addEventListener('change', (e) => {
    book.micAllowed = e.target.checked;
    saveBook();
  });

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) return;
    stopTraining();
    Audio.stopSpeech();
  });

  document.getElementById('btn-stickers').addEventListener('click', () => {
    Audio.sfx.tap();
    openStickersModal();
  });

  document.getElementById('btn-speed').addEventListener('click', () => {
    state.rateMode = state.rateMode === 'slow' ? 'normal' : 'slow';
    syncAudioPrefs();
    saveState();
    Audio.sfx.tap();
    Audio.speak(state.rateMode === 'slow' ? 'Modo devagar ativado!' : 'Modo normal ativado!');
  });

  document.getElementById('btn-audio-toggle').addEventListener('click', () => {
    const currentlyOn = state.voiceEnabled || state.sfxEnabled;
    state.voiceEnabled = !currentlyOn;
    state.sfxEnabled = !currentlyOn;
    syncAudioPrefs();
    saveState();
    if (!currentlyOn) Audio.sfx.tap();
  });

  document.getElementById('btn-parents').addEventListener('click', () => {
    Audio.sfx.tap();
    openParentsModal();
  });

  document.getElementById('lumi-btn').addEventListener('click', () => {
    Audio.sfx.pop();
    if (lastHintFn) lastHintFn();
  });

  document.querySelectorAll('[data-close]').forEach((btn) => {
    btn.addEventListener('click', () => {
      Audio.sfx.tap();
      document.getElementById(btn.dataset.close).classList.add('hidden');
    });
  });

  document.querySelectorAll('.modal-backdrop').forEach((bd) => {
    bd.addEventListener('click', (e) => {
      if (e.target === bd && bd.id !== 'modal-celebration') {
        bd.classList.add('hidden');
      }
    });
  });

  // Parent Gate & Controls
  document.getElementById('parent-gate-submit').addEventListener('click', () => {
    if (document.getElementById('parent-gate-input').value.trim() === String(gateAnswer)) {
      document.getElementById('parent-gate').classList.add('hidden');
      document.getElementById('parent-content').classList.remove('hidden');
      renderParentDashboard();
    } else {
      document.getElementById('parent-gate-error').classList.remove('hidden');
    }
  });

  document.getElementById('parent-gate-input').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') document.getElementById('parent-gate-submit').click();
  });

  document.getElementById('toggle-voice').addEventListener('change', (e) => {
    state.voiceEnabled = e.target.checked;
    syncAudioPrefs();
    saveState();
  });

  document.getElementById('toggle-sfx').addEventListener('change', (e) => {
    state.sfxEnabled = e.target.checked;
    syncAudioPrefs();
    saveState();
  });

  document.getElementById('rate-slow').addEventListener('click', () => {
    state.rateMode = 'slow';
    syncAudioPrefs();
    saveState();
    document.getElementById('rate-slow').classList.add('active');
    document.getElementById('rate-normal').classList.remove('active');
  });

  document.getElementById('rate-normal').addEventListener('click', () => {
    state.rateMode = 'normal';
    syncAudioPrefs();
    saveState();
    document.getElementById('rate-normal').classList.add('active');
    document.getElementById('rate-slow').classList.remove('active');
  });

  document.getElementById('voice-select').addEventListener('change', (e) => {
    state.narrator = e.target.value;
    syncAudioPrefs();
    saveState();
    renderNarratorSelect();
    Audio.speak(Audio.getNarrator().hello);
  });

  document.getElementById('btn-test-voice').addEventListener('click', () => {
    Audio.speak(Audio.getNarrator().hello);
  });

  document.getElementById('btn-reset-progress').addEventListener('click', () => {
    if (confirm('Tem certeza que deseja reiniciar as estrelas, figurinhas e fases deste perfil?')) {
      state = Object.assign(defaultState(), { narrator: state.narrator });
      saveState();
      syncAudioPrefs();
      updateTopStats();
      renderParentDashboard();
      renderHome();
      showToast('🔄', 'Progresso reiniciado!');
    }
  });

  /* ---------------- Boot ---------------- */
  syncAudioPrefs();
  updateTopStats();
  updateProfileChip();
  renderHome();
  openProfiles();
})();
