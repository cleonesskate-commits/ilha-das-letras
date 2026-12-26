/* =========================================================
   Ilha das Letras — Voice Narration (pt-BR) & Web Audio SFX
   ========================================================= */

(function () {
  const synth = typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null;
  let audioCtx = null;
  let availableVoices = [];
  let voiceEnabled = true;
  let sfxEnabled = true;
  let speechRateMode = 'normal'; // 'slow' | 'normal'
  let speakingToken = 0;
  let karaokeTimer = null;
  let clipEl = null;

  // Recorded narrators: each one has its own folder in assets/audio
  const NARRATORS = [
    { id: 'lila', name: 'Lila, a arara', icon: '🦜', desc: 'Alegre e animada', hello: 'Oi, amiguinho! Eu sou a Lila, a arara que adora repetir! Eu falo, e você fala comigo! Vamos brincar?' },
    { id: 'nina', name: 'Nina, a macaquinha', icon: '🐵', desc: 'Voz mais fina e curiosa', hello: 'Oi! Eu sou a Nina, a macaquinha curiosa! Achei uma letra escondida na ilha! Vem descobrir comigo?' },
    { id: 'cora', name: 'Cora, a coruja', icon: '🦉', desc: 'Professora calma, fala mais devagar', hello: 'Olá, meu bem! Eu sou a Cora, a coruja professora. Vamos ler juntos, bem devagar?' }
  ];
  let narrator = NARRATORS[0];

  function ensureAudioCtx() {
    if (!sfxEnabled) return null;
    if (!audioCtx && (window.AudioContext || window.webkitAudioContext)) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function tone(freq, duration, type = 'sine', volume = 0.14, delay = 0, freqEnd = null) {
    const ctx = ensureAudioCtx();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (freqEnd !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  /* ---- Cheerful Kid-Friendly Sound Effects ---- */
  const sfx = {
    tap() {
      tone(520, 0.075, 'triangle', 0.1, 0, 680);
    },
    pop() {
      tone(340, 0.09, 'sine', 0.16, 0, 880);
      tone(920, 0.06, 'triangle', 0.08, 0.03, 1280);
    },
    correct() {
      // Bright marimba triad!
      tone(523.25, 0.14, 'triangle', 0.16, 0);     // C5
      tone(659.25, 0.15, 'triangle', 0.16, 0.085); // E5
      tone(783.99, 0.24, 'triangle', 0.18, 0.17);  // G5
      tone(1046.5, 0.34, 'sine', 0.12, 0.25);      // C6 sparkle
    },
    wrong() {
      // Gentle playful woodblock boing — never harsh or discouraging
      tone(290, 0.14, 'sine', 0.11, 0, 220);
      tone(235, 0.18, 'sine', 0.09, 0.1, 195);
    },
    fuse() {
      // Magical whoosh + rising sparkle chord when syllables combine!
      tone(260, 0.18, 'sine', 0.11, 0, 740);
      tone(523.25, 0.16, 'triangle', 0.14, 0.16);
      tone(659.25, 0.18, 'triangle', 0.14, 0.24);
      tone(1046.5, 0.36, 'sine', 0.14, 0.32);
    },
    sticker() {
      const notes = [587.33, 783.99, 987.77, 1174.66, 1567.98];
      notes.forEach((n, i) => tone(n, 0.26, 'sine', 0.12, i * 0.07));
    },
    levelUp() {
      const melody = [
        [523.25, 0.14, 0],
        [659.25, 0.14, 0.12],
        [783.99, 0.14, 0.24],
        [1046.5, 0.42, 0.36],
        [783.99, 0.14, 0.62],
        [1046.5, 0.55, 0.74]
      ];
      melody.forEach(([f, d, t]) => {
        tone(f, d, 'triangle', 0.16, t);
        tone(f * 2, d * 0.7, 'sine', 0.05, t);
      });
    }
  };

  /* ---- Brazilian Portuguese Voice Engine ---- */
  function scoreVoice(v) {
    const lang = (v.lang || '').toLowerCase();
    const name = (v.name || '').toLowerCase();
    let score = 0;
    if (lang === 'pt-br' || lang === 'pt_br') score += 100;
    else if (lang.startsWith('pt')) score += 60;
    else return -1;

    if (name.includes('google')) score += 30;
    if (name.includes('natural') || name.includes('online')) score += 28;
    if (name.includes('francisca') || name.includes('thalita') || name.includes('luciana') || name.includes('maria') || name.includes('raquel') || name.includes('camila') || name.includes('leticia') || name.includes('fernanda')) score += 20;
    return score;
  }

  function refreshVoices() {
    if (!synth) return [];
    const all = synth.getVoices() || [];
    const ptVoices = all
      .map((v) => ({ voice: v, score: scoreVoice(v) }))
      .filter((x) => x.score >= 0)
      .sort((a, b) => b.score - a.score)
      .map((x) => x.voice);

    availableVoices = ptVoices.length > 0 ? ptVoices : all;
    return availableVoices;
  }

  function getActiveVoice() {
    if (!availableVoices.length) refreshVoices();
    return availableVoices[0] || null;
  }

  function stopSpeech() {
    speakingToken++;
    if (karaokeTimer) {
      clearInterval(karaokeTimer);
      karaokeTimer = null;
    }
    if (clipEl) clipEl.pause();
    if (synth) {
      try { synth.cancel(); } catch (_) {}
    }
  }

  /* ---- Recorded voice clips (js/voice-clips.js), with device voice as fallback ---- */
  function getClip(text) {
    const clips = window.IlhaVoiceClips || {};
    const key = String(text || '').trim().toLowerCase();
    return Object.prototype.hasOwnProperty.call(clips, key) ? `assets/audio/${narrator.id}/${clips[key]}` : null;
  }

  function playClip(src, onStart, onEnd, onFail) {
    // One shared element: once a tap unlocks it on mobile, it stays unlocked
    if (!clipEl) clipEl = new window.Audio();
    let settled = false;
    const settle = (cb) => {
      if (settled) return;
      settled = true;
      clearTimeout(loadTimer);
      cb();
    };
    const loadTimer = setTimeout(() => settle(() => {
      clipEl.pause();
      onFail();
    }), 2500);
    clipEl.onplaying = () => {
      clearTimeout(loadTimer);
      if (!settled) onStart();
    };
    clipEl.onended = () => settle(onEnd);
    clipEl.onerror = () => settle(onFail);
    clipEl.src = src;
    clipEl.playbackRate = speechRateMode === 'slow' ? 0.85 : 1;
    const started = clipEl.play();
    if (started) started.catch(() => settle(onFail));
  }

  function getRate(override) {
    if (typeof override === 'number') return override;
    return speechRateMode === 'slow' ? 0.72 : 0.92;
  }

  function speak(text, opts = {}) {
    stopSpeech();
    const myToken = speakingToken;
    const onStart = opts.onStart || (() => {});
    const onEnd = opts.onEnd || (() => {});
    const cleanText = String(text || '').trim();
    if (!cleanText || !voiceEnabled) {
      onEnd();
      return;
    }

    const ifCurrent = (fn) => () => { if (myToken === speakingToken) fn(); };
    const clip = getClip(cleanText);
    if (clip) {
      playClip(clip, ifCurrent(onStart), ifCurrent(onEnd), ifCurrent(() => speakWithDevice(cleanText, opts, myToken)));
      return;
    }
    speakWithDevice(cleanText, opts, myToken);
  }

  function speakWithDevice(cleanText, opts, myToken) {
    const onStart = opts.onStart || (() => {});
    const onEnd = opts.onEnd || (() => {});
    if (!synth) {
      onEnd();
      return;
    }

    const utter = new SpeechSynthesisUtterance(cleanText);
    const voice = getActiveVoice();
    if (voice) {
      utter.voice = voice;
      utter.lang = voice.lang || 'pt-BR';
    } else {
      utter.lang = 'pt-BR';
    }
    utter.rate = getRate(opts.rate);
    utter.pitch = typeof opts.pitch === 'number' ? opts.pitch : 1.08;
    utter.volume = 1;

    utter.onstart = () => {
      if (myToken !== speakingToken) return;
      onStart();
    };
    utter.onend = () => {
      if (myToken !== speakingToken) return;
      onEnd();
    };
    utter.onerror = () => {
      if (myToken !== speakingToken) return;
      onEnd();
    };

    try {
      synth.speak(utter);
    } catch (_) {
      onEnd();
    }
  }

  function speakSequence(items, onDone) {
    stopSpeech();
    const myToken = speakingToken;
    let idx = 0;

    function next() {
      if (myToken !== speakingToken) return;
      if (idx >= items.length) {
        if (onDone) onDone();
        return;
      }
      const item = items[idx++];
      if (typeof item === 'number') {
        setTimeout(next, item);
        return;
      }
      const text = typeof item === 'string' ? item : item.text;
      const delay = typeof item === 'object' && item.delay ? item.delay : 140;
      const rate = typeof item === 'object' && item.rate ? item.rate : undefined;
      if (typeof item === 'object' && item.onBefore) item.onBefore();
      const clip = voiceEnabled ? getClip(text) : null;
      if (clip) {
        playClip(clip, () => {}, () => {
          if (myToken === speakingToken) setTimeout(next, delay);
        }, () => {
          if (myToken === speakingToken) speakItem(text, rate, delay);
        });
        return;
      }
      speakItem(text, rate, delay);
    }

    function speakItem(text, rate, delay) {
      if (!voiceEnabled || !synth) {
        setTimeout(next, delay + 280);
        return;
      }
      const utter = new SpeechSynthesisUtterance(text);
      const voice = getActiveVoice();
      if (voice) {
        utter.voice = voice;
        utter.lang = voice.lang || 'pt-BR';
      } else {
        utter.lang = 'pt-BR';
      }
      utter.rate = getRate(rate);
      utter.pitch = 1.08;
      utter.onend = () => {
        if (myToken !== speakingToken) return;
        setTimeout(next, delay);
      };
      utter.onerror = () => {
        if (myToken !== speakingToken) return;
        setTimeout(next, delay);
      };
      try {
        synth.speak(utter);
      } catch (_) {
        setTimeout(next, delay);
      }
    }

    next();
  }

  // Karaoke word-by-word highlight synced with TTS (plus smooth fallback timer)
  function speakWithKaraoke(words, onWordIndex, onDone) {
    stopSpeech();
    const myToken = speakingToken;
    const fullText = words.join(' ');

    const clip = voiceEnabled ? getClip(fullText) : null;
    if (clip) {
      const stopTimer = () => {
        clearInterval(karaokeTimer);
        karaokeTimer = null;
      };
      // Share the recording between the words by length; short words still get a minimum
      const weights = words.map((w) => w.length + 1.5 + (/[.!?,]$/.test(w) ? 2 : 0));
      const total = weights.reduce((a, b) => a + b, 0);
      playClip(clip, () => {
        karaokeTimer = setInterval(() => {
          if (myToken !== speakingToken || !clipEl.duration) return;
          let left = (clipEl.currentTime / clipEl.duration) * total;
          const idx = weights.findIndex((w) => (left -= w) < 0);
          onWordIndex(idx < 0 ? words.length - 1 : idx);
        }, 60);
      }, () => {
        if (myToken !== speakingToken) return;
        stopTimer();
        onWordIndex(-1);
        if (onDone) onDone();
      }, () => {
        if (myToken === speakingToken) karaokeWithDevice(words, fullText, myToken, onWordIndex, onDone);
      });
      return;
    }
    karaokeWithDevice(words, fullText, myToken, onWordIndex, onDone);
  }

  function karaokeWithDevice(words, fullText, myToken, onWordIndex, onDone) {
    const rate = getRate(speechRateMode === 'slow' ? 0.68 : 0.88);
    const msPerWord = speechRateMode === 'slow' ? 680 : 480;

    if (!voiceEnabled || !synth) {
      let i = 0;
      onWordIndex(0);
      karaokeTimer = setInterval(() => {
        if (myToken !== speakingToken) {
          clearInterval(karaokeTimer);
          return;
        }
        i++;
        if (i >= words.length) {
          clearInterval(karaokeTimer);
          karaokeTimer = null;
          onWordIndex(-1);
          if (onDone) onDone();
        } else {
          onWordIndex(i);
        }
      }, msPerWord);
      return;
    }

    // Build word start character offsets
    const starts = [];
    let cursor = 0;
    for (let i = 0; i < words.length; i++) {
      starts.push(cursor);
      cursor += words[i].length + 1;
    }

    let gotBoundary = false;
    let fallbackIdx = 0;
    onWordIndex(0);

    karaokeTimer = setInterval(() => {
      if (myToken !== speakingToken || gotBoundary) return;
      fallbackIdx++;
      if (fallbackIdx < words.length) {
        onWordIndex(fallbackIdx);
      }
    }, msPerWord);

    const utter = new SpeechSynthesisUtterance(fullText);
    const voice = getActiveVoice();
    if (voice) {
      utter.voice = voice;
      utter.lang = voice.lang || 'pt-BR';
    } else {
      utter.lang = 'pt-BR';
    }
    utter.rate = rate;
    utter.pitch = 1.07;

    utter.onboundary = (event) => {
      if (myToken !== speakingToken) return;
      if (event.name && event.name !== 'word') return;
      gotBoundary = true;
      const charIdx = event.charIndex || 0;
      let match = 0;
      for (let i = 0; i < starts.length; i++) {
        if (charIdx >= starts[i]) match = i;
      }
      onWordIndex(match);
    };

    utter.onend = () => {
      if (myToken !== speakingToken) return;
      if (karaokeTimer) {
        clearInterval(karaokeTimer);
        karaokeTimer = null;
      }
      onWordIndex(-1);
      if (onDone) onDone();
    };

    utter.onerror = () => {
      if (myToken !== speakingToken) return;
      if (karaokeTimer) {
        clearInterval(karaokeTimer);
        karaokeTimer = null;
      }
      onWordIndex(-1);
      if (onDone) onDone();
    };

    try {
      synth.speak(utter);
    } catch (_) {
      onWordIndex(-1);
      if (onDone) onDone();
    }
  }

  if (synth) {
    refreshVoices();
    if (typeof synth.onvoiceschanged !== 'undefined') {
      synth.onvoiceschanged = () => refreshVoices();
    }
  }

  window.IlhaAudio = {
    sfx,
    speak,
    speakSequence,
    speakWithKaraoke,
    stopSpeech,
    narrators: NARRATORS,
    getNarrator: () => narrator,
    setNarrator: (id) => { narrator = NARRATORS.find((n) => n.id === id) || NARRATORS[0]; },
    isVoiceEnabled: () => voiceEnabled,
    setVoiceEnabled: (val) => {
      voiceEnabled = !!val;
      if (!voiceEnabled) stopSpeech();
    },
    isSfxEnabled: () => sfxEnabled,
    setSfxEnabled: (val) => { sfxEnabled = !!val; },
    getRateMode: () => speechRateMode,
    setRateMode: (mode) => { speechRateMode = mode === 'slow' ? 'slow' : 'normal'; },
    hasSpeechSupport: () => !!synth
  };
})();
