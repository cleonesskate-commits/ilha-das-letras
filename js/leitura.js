/* =========================================================
   Ilha das Letras — Speech recognition for "Treine com a IA"
   Uses the browser's own recognizer (Chrome). Nothing is recorded or stored.
   ========================================================= */

(function () {
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition || null;
  const LISTEN_MS = 12000;     // total time for one attempt
  const PAUSE_MS = 2600;       // silence allowed after the child starts reading
  const MAX_RESTARTS = 3;

  function normalize(text) {
    return String(text || '')
      .toLowerCase()
      .normalize('NFD').replace(/[\u0300-\u036f]/g, (m) => (m === '\u0327' ? m : ''))
      .replace(/c\u0327/g, 'ss')
      .replace(/[^a-z\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  // Spelling -> rough Portuguese sound, so "caza", "casa" and "ca sa" are the same reading
  function phonetic(text) {
    return normalize(text)
      .replace(/ /g, '')
      .replace(/ch/g, 'x').replace(/lh/g, 'li').replace(/nh/g, 'ni')
      .replace(/ph/g, 'f').replace(/qu(?=[ei])/g, 'k').replace(/gu(?=[ei])/g, 'g')
      .replace(/h/g, '')
      .replace(/c(?=[ei])/g, 's').replace(/[cq]/g, 'k')
      .replace(/g(?=[ei])/g, 'j').replace(/w/g, 'u').replace(/y/g, 'i')
      .replace(/z/g, 's')
      .replace(/(.)\1+/g, '$1')
      .replace(/o$/, 'u').replace(/e$/, 'i').replace(/l$/, 'u').replace(/m$/, 'n');
  }

  // Edit distance, also telling where in the target the first difference is
  function compare(target, heard) {
    const a = phonetic(target);
    const b = phonetic(heard);
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
    for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) {
      for (let j = 1; j <= b.length; j++) {
        d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      }
    }
    let i = a.length;
    let j = b.length;
    let firstDiff = -1;
    while (i > 0 || j > 0) {
      if (i > 0 && j > 0 && a[i - 1] === b[j - 1] && d[i][j] === d[i - 1][j - 1]) { i--; j--; continue; }
      if (i > 0 && j > 0 && d[i][j] === d[i - 1][j - 1] + 1) { i--; j--; } else if (i > 0 && d[i][j] === d[i - 1][j] + 1) { i--; } else { j--; }
      firstDiff = i;
    }
    const dist = d[a.length][b.length];
    return { dist, firstDiff, score: 1 - dist / Math.max(a.length, b.length, 1), length: a.length };
  }

  function sameWord(target, heard) {
    const r = compare(target, heard);
    // Short words must match by sound; longer ones forgive one slip of the recognizer
    return r.dist === 0 || (r.dist === 1 && r.length >= 6);
  }

  // Which syllable of the word sounded different
  function wrongSyllable(syllables, heard) {
    const { firstDiff } = compare(syllables.join(''), heard);
    if (firstDiff < 0) return 0;
    let end = 0;
    for (let i = 0; i < syllables.length; i++) {
      end += phonetic(syllables[i]).length;
      if (firstDiff < end) return i;
    }
    return syllables.length - 1;
  }

  /* words: [{ accept: ['bola', ...] }]. Returns how each word went:
     read = Set of indexes read correctly; near = { index, heard } for the first doubtful one */
  function evaluate(words, transcripts) {
    let best = { read: new Set(), near: null };
    const isBetter = (r) => r.read.size > best.read.size || (r.read.size === best.read.size && r.near && !best.near);

    transcripts.forEach((transcript) => {
      const tokens = normalize(transcript).split(' ').filter(Boolean);
      if (!tokens.length) return;
      const read = new Set();
      let near = null;
      let from = 0;

      words.forEach((word, idx) => {
        // Children read in pieces ("bo... la"), so also try joining up to 5 neighbours
        for (let s = from; s < tokens.length; s++) {
          for (let n = 1; n <= 5 && s + n <= tokens.length; n++) {
            const piece = tokens.slice(s, s + n).join(' ');
            if (word.accept.some((w) => sameWord(w, piece))) {
              read.add(idx);
              from = s + n;
              return;
            }
          }
        }
        if (near || word.small) return;
        const candidates = tokens.slice(from, from + 3).concat(words.length === 1 ? [tokens.join(' ')] : []);
        candidates.forEach((heard) => {
          const { score } = compare(word.accept[0], heard);
          if (score >= 0.5 && (!near || score > near.score)) near = { index: idx, heard, score };
        });
      });

      // "O", "no", "de" are often swallowed by the recognizer: accept them next to a word that was read
      words.forEach((word, idx) => {
        if (word.small && (read.has(idx + 1) || (idx === words.length - 1 && read.has(idx - 1)))) read.add(idx);
      });

      const result = { read, near };
      if (isBetter(result)) best = result;
    });
    return best;
  }

  /* One attempt at reading. Restarts the microphone by itself through short pauses.
     onProgress(evaluation) while listening; onDone(evaluation, reason) once.
     reason: 'complete' | 'finished' | 'silence' | 'not-allowed' | 'no-mic' | 'network' | 'unsupported' */
  function listen(words, { onListening, onProgress, onDone }) {
    if (!Recognition) {
      onDone(evaluate(words, []), 'unsupported');
      return { stop() {}, cancel() {} };
    }
    let finished = false;
    let rec = null;
    let restarts = 0;
    let before = '';          // what earlier microphone sessions heard
    let session = [];
    let transcripts = [];
    let failure = null;
    let pauseTimer = null;
    const endTimer = setTimeout(() => finish(), LISTEN_MS);

    function finish(reason) {
      if (finished) return;
      finished = true;
      clearTimeout(endTimer);
      clearTimeout(pauseTimer);
      try { rec.abort(); } catch (_) {}
      const result = evaluate(words, transcripts);
      const done = result.read.size === words.length;
      onDone(result, reason || (done ? 'complete' : transcripts.length ? 'finished' : 'silence'));
    }

    function start() {
      rec = new Recognition();
      const mine = rec;
      rec.lang = 'pt-BR';
      rec.interimResults = true;
      rec.maxAlternatives = 5;
      rec.continuous = false;
      rec.onstart = () => { if (!finished && mine === rec && onListening) onListening(); };
      rec.onresult = (event) => {
        if (finished || mine !== rec) return;
        const lead = [];
        session = [];
        for (let i = 0; i < event.results.length; i++) {
          const alternatives = Array.from(event.results[i]).map((x) => x.transcript);
          if (i === event.results.length - 1) alternatives.forEach((x) => session.push([...lead, x].join(' ')));
          lead.push(alternatives[0]);
        }
        transcripts = session.flatMap((x) => (before ? [`${before} ${x}`, x] : [x]));
        const result = evaluate(words, transcripts);
        onProgress(result);
        clearTimeout(pauseTimer);
        if (result.read.size === words.length) finish();
        else pauseTimer = setTimeout(() => finish(), PAUSE_MS);
      };
      rec.onerror = (event) => {
        if (mine !== rec) return;
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') failure = 'not-allowed';
        else if (event.error === 'audio-capture') failure = 'no-mic';
        else if (event.error === 'network') failure = 'network';
        else if (event.error === 'language-not-supported') failure = 'unsupported';
      };
      rec.onend = () => {
        if (finished || mine !== rec) return;
        if (failure) { finish(failure); return; }
        if (restarts >= MAX_RESTARTS) { finish(); return; }
        restarts += 1;
        if (session.length) before = `${before} ${session[0]}`.trim();
        session = [];
        setTimeout(() => { if (!finished) start(); }, 120);
      };
      try {
        rec.start();
      } catch (_) {
        finish('unsupported');
      }
    }

    start();
    return {
      stop: () => finish(),
      cancel() {
        finished = true;
        clearTimeout(endTimer);
        clearTimeout(pauseTimer);
        try { rec.abort(); } catch (_) {}
      }
    };
  }

  window.IlhaLeitura = {
    isSupported: () => !!(window.SpeechRecognition || window.webkitSpeechRecognition),
    evaluate,
    wrongSyllable,
    listen
  };
})();
