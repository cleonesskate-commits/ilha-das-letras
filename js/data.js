/* =========================================================
   Ilha das Letras — Curriculum & Game Data (pt-BR)
   ========================================================= */

(function () {
  // Alphabet with phonetic-friendly TTS text and starter word
  const ALPHABET = {
    A: { letter: 'A', tts: 'á', soundHint: 'Som aberto de A', word: 'ABELHA', wordTts: 'abelha', art: 'abelha', color: '#ff6b6b', dark: '#d64545', soft: '#fff0f0' },
    B: { letter: 'B', tts: 'bê', soundHint: 'bê de bola', word: 'BOLA', wordTts: 'bola', art: 'bola', color: '#2da8ff', dark: '#167ecc', soft: '#edf7ff' },
    C: { letter: 'C', tts: 'cê', soundHint: 'cê de casa', word: 'CASA', wordTts: 'casa', art: 'casa', color: '#ff9442', dark: '#d66f1f', soft: '#fff4eb' },
    D: { letter: 'D', tts: 'dê', soundHint: 'dê de dado', word: 'DADO', wordTts: 'dado', art: 'dado', color: '#9b6bff', dark: '#7444db', soft: '#f4efff' },
    E: { letter: 'E', tts: 'é', soundHint: 'Som aberto de E', word: 'ELEFANTE', wordTts: 'elefante', art: 'elefante', color: '#2ec486', dark: '#1d9a66', soft: '#ecfdf5' },
    F: { letter: 'F', tts: 'éfe', soundHint: 'éfe de flor', word: 'FLOR', wordTts: 'flor', art: 'flor', color: '#ff6fb5', dark: '#d4448b', soft: '#fff0f7' },
    G: { letter: 'G', tts: 'gê', soundHint: 'gê de gato', word: 'GATO', wordTts: 'gato', art: 'gato', color: '#ff9442', dark: '#d66f1f', soft: '#fff4eb' },
    H: { letter: 'H', tts: 'agá', soundHint: 'agá de helicóptero', word: 'HELICÓPTERO', wordTts: 'helicóptero', art: 'helicoptero', color: '#2da8ff', dark: '#167ecc', soft: '#edf7ff' },
    I: { letter: 'I', tts: 'i', soundHint: 'Som de I', word: 'ILHA', wordTts: 'ilha', art: 'ilha', color: '#2da8ff', dark: '#167ecc', soft: '#edf7ff' },
    J: { letter: 'J', tts: 'jóta', soundHint: 'jóta de jacaré', word: 'JACARÉ', wordTts: 'jacaré', art: 'jacare', color: '#2ec486', dark: '#1d9a66', soft: '#ecfdf5' },
    K: { letter: 'K', tts: 'cá', soundHint: 'cá de kiwi', word: 'KIWI', wordTts: 'kiwi', art: 'kiwi', color: '#58b83f', dark: '#3d8f28', soft: '#f0fceb' },
    L: { letter: 'L', tts: 'éle', soundHint: 'éle de lua', word: 'LUA', wordTts: 'lua', art: 'lua', color: '#9b6bff', dark: '#7444db', soft: '#f4efff' },
    M: { letter: 'M', tts: 'ême', soundHint: 'ême de macaco', word: 'MACACO', wordTts: 'macaco', art: 'macaco', color: '#c48342', dark: '#945d28', soft: '#fdf4eb' },
    N: { letter: 'N', tts: 'êne', soundHint: 'êne de nuvem', word: 'NUVEM', wordTts: 'nuvem', art: 'nuvem', color: '#3aa8e8', dark: '#1e7cb3', soft: '#eef8ff' },
    O: { letter: 'O', tts: 'ó', soundHint: 'Som aberto de O', word: 'OVO', wordTts: 'ovo', art: 'ovo', color: '#ffc928', dark: '#d99b00', soft: '#fff9e6' },
    P: { letter: 'P', tts: 'pê', soundHint: 'pê de pato', word: 'PATO', wordTts: 'pato', art: 'pato', color: '#ffc928', dark: '#d99b00', soft: '#fff9e6' },
    Q: { letter: 'Q', tts: 'quê', soundHint: 'quê de queijo', word: 'QUEIJO', wordTts: 'queijo', art: 'queijo', color: '#ffb82e', dark: '#cc880a', soft: '#fff8e8' },
    R: { letter: 'R', tts: 'érre', soundHint: 'érre de rato', word: 'RATO', wordTts: 'rato', art: 'rato', color: '#7d8fa8', dark: '#54657d', soft: '#f1f5f9' },
    S: { letter: 'S', tts: 'ésse', soundHint: 'ésse de sapo', word: 'SAPO', wordTts: 'sapo', art: 'sapo', color: '#2ec486', dark: '#1d9a66', soft: '#ecfdf5' },
    T: { letter: 'T', tts: 'tê', soundHint: 'tê de tomate', word: 'TOMATE', wordTts: 'tomate', art: 'tomate', color: '#ff5d5d', dark: '#cf3838', soft: '#fff0f0' },
    U: { letter: 'U', tts: 'u', soundHint: 'Som de U', word: 'URSO', wordTts: 'urso', art: 'urso', color: '#9b6bff', dark: '#7444db', soft: '#f4efff' },
    V: { letter: 'V', tts: 'vê', soundHint: 'vê de vaca', word: 'VACA', wordTts: 'vaca', art: 'vaca', color: '#6b7280', dark: '#4b5563', soft: '#f3f4f6' },
    W: { letter: 'W', tts: 'dáblio', soundHint: 'dáblio de waffle', word: 'WAFFLE', wordTts: 'uáfou', art: 'waffle', color: '#e69a38', dark: '#b5711d', soft: '#fff5e6' },
    X: { letter: 'X', tts: 'xis', soundHint: 'xis de xícara', word: 'XÍCARA', wordTts: 'xícara', art: 'xicara', color: '#ff6fb5', dark: '#d4448b', soft: '#fff0f7' },
    Y: { letter: 'Y', tts: 'ípsilon', soundHint: 'ípsilon de yoga', word: 'YOGA', wordTts: 'ioga', art: 'yoga', color: '#9b6bff', dark: '#7444db', soft: '#f4efff' },
    Z: { letter: 'Z', tts: 'zê', soundHint: 'zê de zebra', word: 'ZEBRA', wordTts: 'zebra', art: 'zebra', color: '#475569', dark: '#273445', soft: '#f1f5f9' }
  };

  // Syllable metadata with natural pt-BR spoken output (never spells letters!)
  const SYLLABLES = {
    BA: { c: 'B', v: 'A', syl: 'BA', tts: 'bá', word: 'BANANA', art: 'banana' },
    BE: { c: 'B', v: 'E', syl: 'BE', tts: 'bé', word: 'BEBÊ', art: 'bebe' },
    BI: { c: 'B', v: 'I', syl: 'BI', tts: 'bi', word: 'BICICLETA', art: 'estrela' },
    BO: { c: 'B', v: 'O', syl: 'BO', tts: 'bó', word: 'BOLA', art: 'bola' },
    BU: { c: 'B', v: 'U', syl: 'BU', tts: 'bu', word: 'BULE', art: 'xicara' },

    CA: { c: 'C', v: 'A', syl: 'CA', tts: 'cá', word: 'CASA', art: 'casa' },
    CO: { c: 'C', v: 'O', syl: 'CO', tts: 'có', word: 'CORAÇÃO', art: 'coracao' },
    CU: { c: 'C', v: 'U', syl: 'CU', tts: 'cu', word: 'CUBO', art: 'dado' },

    DA: { c: 'D', v: 'A', syl: 'DA', tts: 'dá', word: 'DADO', art: 'dado' },
    DE: { c: 'D', v: 'E', syl: 'DE', tts: 'dé', word: 'DEDO', art: 'estrela' },
    DI: { c: 'D', v: 'I', syl: 'DI', tts: 'di', word: 'DIA', art: 'sol' },
    DO: { c: 'D', v: 'O', syl: 'DO', tts: 'dó', word: 'DOCE', art: 'bolo' },
    DU: { c: 'D', v: 'U', syl: 'DU', tts: 'du', word: 'DUENDE', art: 'estrela' },

    FA: { c: 'F', v: 'A', syl: 'FA', tts: 'fá', word: 'FACA', art: 'faca' },
    FE: { c: 'F', v: 'E', syl: 'FE', tts: 'fé', word: 'FELIZ', art: 'sol' },
    FI: { c: 'F', v: 'I', syl: 'FI', tts: 'fi', word: 'FITA', art: 'flor' },
    FO: { c: 'F', v: 'O', syl: 'FO', tts: 'fó', word: 'FOGO', art: 'fogo' },
    FU: { c: 'F', v: 'U', syl: 'FU', tts: 'fu', word: 'FUMAÇA', art: 'nuvem' },

    GA: { c: 'G', v: 'A', syl: 'GA', tts: 'gá', word: 'GATO', art: 'gato' },
    GO: { c: 'G', v: 'O', syl: 'GO', tts: 'gó', word: 'GOTA', art: 'lago' },
    GU: { c: 'G', v: 'U', syl: 'GU', tts: 'gu', word: 'GUTO', art: 'estrela' },

    LA: { c: 'L', v: 'A', syl: 'LA', tts: 'lá', word: 'LAGO', art: 'lago' },
    LE: { c: 'L', v: 'E', syl: 'LE', tts: 'lé', word: 'LEITE', art: 'leite' },
    LI: { c: 'L', v: 'I', syl: 'LI', tts: 'li', word: 'LIVRO', art: 'livro' },
    LO: { c: 'L', v: 'O', syl: 'LO', tts: 'ló', word: 'BOLO', art: 'bolo' },
    LU: { c: 'L', v: 'U', syl: 'LU', tts: 'lu', word: 'LUA', art: 'lua' },

    MA: { c: 'M', v: 'A', syl: 'MA', tts: 'má', word: 'MALA', art: 'mala' },
    ME: { c: 'M', v: 'E', syl: 'ME', tts: 'mé', word: 'MEL', art: 'abelha' },
    MI: { c: 'M', v: 'I', syl: 'MI', tts: 'mi', word: 'MILHO', art: 'pipoca' },
    MO: { c: 'M', v: 'O', syl: 'MO', tts: 'mó', word: 'MOLA', art: 'estrela' },
    MU: { c: 'M', v: 'U', syl: 'MU', tts: 'mu', word: 'MÚSICA', art: 'estrela' },

    NA: { c: 'N', v: 'A', syl: 'NA', tts: 'ná', word: 'BANANA', art: 'banana' },
    NE: { c: 'N', v: 'E', syl: 'NE', tts: 'né', word: 'NEVE', art: 'nuvem' },
    NI: { c: 'N', v: 'I', syl: 'NI', tts: 'ni', word: 'NINHO', art: 'ovo' },
    NO: { c: 'N', v: 'O', syl: 'NO', tts: 'nó', word: 'NOITE', art: 'lua' },
    NU: { c: 'N', v: 'U', syl: 'NU', tts: 'nu', word: 'NUVEM', art: 'nuvem' },

    PA: { c: 'P', v: 'A', syl: 'PA', tts: 'pá', word: 'PATO', art: 'pato' },
    PE: { c: 'P', v: 'E', syl: 'PE', tts: 'pé', word: 'PEIXE', art: 'peixe' },
    PI: { c: 'P', v: 'I', syl: 'PI', tts: 'pi', word: 'PIPOCA', art: 'pipoca' },
    PO: { c: 'P', v: 'O', syl: 'PO', tts: 'pó', word: 'POTE', art: 'leite' },
    PU: { c: 'P', v: 'U', syl: 'PU', tts: 'pu', word: 'PULAR', art: 'sapo' },

    RA: { c: 'R', v: 'A', syl: 'RA', tts: 'rá', word: 'RATO', art: 'rato' },
    RE: { c: 'R', v: 'E', syl: 'RE', tts: 'ré', word: 'REDE', art: 'ilha' },
    RI: { c: 'R', v: 'I', syl: 'RI', tts: 'ri', word: 'RIO', art: 'lago' },
    RO: { c: 'R', v: 'O', syl: 'RO', tts: 'ró', word: 'ROSA', art: 'flor' },
    RU: { c: 'R', v: 'U', syl: 'RU', tts: 'ru', word: 'RUA', art: 'casa' },

    SA: { c: 'S', v: 'A', syl: 'SA', tts: 'sá', word: 'SAPO', art: 'sapo' },
    SE: { c: 'S', v: 'E', syl: 'SE', tts: 'sé', word: 'SETE', art: 'estrela' },
    SI: { c: 'S', v: 'I', syl: 'SI', tts: 'si', word: 'SINO', art: 'estrela' },
    SO: { c: 'S', v: 'O', syl: 'SO', tts: 'só', word: 'SOL', art: 'sol' },
    SU: { c: 'S', v: 'U', syl: 'SU', tts: 'su', word: 'SUCO', art: 'kiwi' },

    TA: { c: 'T', v: 'A', syl: 'TA', tts: 'tá', word: 'TATU', art: 'urso' },
    TE: { c: 'T', v: 'E', syl: 'TE', tts: 'té', word: 'LEITE', art: 'leite' },
    TI: { c: 'T', v: 'I', syl: 'TI', tts: 'ti', word: 'TIGRE', art: 'gato' },
    TO: { c: 'T', v: 'O', syl: 'TO', tts: 'tó', word: 'TOMATE', art: 'tomate' },
    TU: { c: 'T', v: 'U', syl: 'TU', tts: 'tu', word: 'TUCANO', art: 'lumi' },

    VA: { c: 'V', v: 'A', syl: 'VA', tts: 'vá', word: 'VACA', art: 'vaca' },
    VE: { c: 'V', v: 'E', syl: 'VE', tts: 'vé', word: 'VELA', art: 'fogo' },
    VI: { c: 'V', v: 'I', syl: 'VI', tts: 'vi', word: 'VIDA', art: 'flor' },
    VO: { c: 'V', v: 'O', syl: 'VO', tts: 'vó', word: 'VOVÓ', art: 'coracao' },
    VU: { c: 'V', v: 'U', syl: 'VU', tts: 'vu', word: 'VULCÃO', art: 'fogo' }
  };

  // Syllable TTS helper for Word Builder (covers extra endings like XE, CA, NA, etc.)
  const EXTRA_SYL_TTS = {
    CA: 'cá', CO: 'có', LA: 'lá', NA: 'ná', MA: 'má', PO: 'pó', PA: 'pá', SA: 'sá',
    TO: 'tó', TE: 'té', TA: 'tá', BA: 'bá', BO: 'bó', LO: 'ló', LU: 'lu', VA: 'vá',
    DA: 'dá', DO: 'dó', FA: 'fá', FO: 'fó', GO: 'gó', GA: 'gá', RA: 'rá', RO: 'ró',
    PE: 'pé', PEI: 'pei', XE: 'xê', LEI: 'lei', U: 'u', A: 'á', O: 'ó', E: 'é',
    BE: 'bé', LHA: 'lha', UR: 'ur', SO: 'só', FLO: 'fló', FLOR: 'flor', SOL: 'sol',
    TI: 'ti', LI: 'li', GI: 'gi', CAU: 'cáu', RRO: 'rô', CE: 'cê', GUA: 'guá'
  };

  // Complete illustrated word dictionary for Word Builder & Quizzes
  const WORDS = {
    BOLA: { word: 'BOLA', syllables: ['BO', 'LA'], distractors: ['MA', 'TO'], art: 'bola' },
    CASA: { word: 'CASA', syllables: ['CA', 'SA'], distractors: ['PA', 'LO'], art: 'casa' },
    GATO: { word: 'GATO', syllables: ['GA', 'TO'], distractors: ['BA', 'LA'], art: 'gato' },
    PATO: { word: 'PATO', syllables: ['PA', 'TO'], distractors: ['SA', 'VA'], art: 'pato' },
    SAPO: { word: 'SAPO', syllables: ['SA', 'PO'], distractors: ['BO', 'CA'], art: 'sapo' },
    MALA: { word: 'MALA', syllables: ['MA', 'LA'], distractors: ['GO', 'TE'], art: 'mala' },

    VACA: { word: 'VACA', syllables: ['VA', 'CA'], distractors: ['LU', 'BO'], art: 'vaca' },
    LUA: { word: 'LUA', syllables: ['LU', 'A'], distractors: ['SO', 'MA'], art: 'lua' },
    RATO: { word: 'RATO', syllables: ['RA', 'TO'], distractors: ['PE', 'CA'], art: 'rato' },
    URSO: { word: 'URSO', syllables: ['UR', 'SO'], distractors: ['LA', 'BO'], art: 'urso' },
    LAGO: { word: 'LAGO', syllables: ['LA', 'GO'], distractors: ['PA', 'FA'], art: 'lago' },
    OVO: { word: 'OVO', syllables: ['O', 'VO'], distractors: ['LU', 'CA'], art: 'ovo' },

    BOLO: { word: 'BOLO', syllables: ['BO', 'LO'], distractors: ['SA', 'PE'], art: 'bolo' },
    DADO: { word: 'DADO', syllables: ['DA', 'DO'], distractors: ['MA', 'LU'], art: 'dado' },
    FACA: { word: 'FACA', syllables: ['FA', 'CA'], distractors: ['TO', 'BO'], art: 'faca' },
    FOGO: { word: 'FOGO', syllables: ['FO', 'GO'], distractors: ['SA', 'LA'], art: 'fogo' },
    PEIXE: { word: 'PEIXE', syllables: ['PEI', 'XE'], distractors: ['BO', 'NA'], art: 'peixe' },
    LEITE: { word: 'LEITE', syllables: ['LEI', 'TE'], distractors: ['CA', 'SO'], art: 'leite' },

    BANANA: { word: 'BANANA', syllables: ['BA', 'NA', 'NA'], distractors: ['LO', 'PE'], art: 'banana' },
    MACACO: { word: 'MACACO', syllables: ['MA', 'CA', 'CO'], distractors: ['SA', 'BO'], art: 'macaco' },
    PIPOCA: { word: 'PIPOCA', syllables: ['PI', 'PO', 'CA'], distractors: ['LA', 'VA'], art: 'pipoca' },
    TOMATE: { word: 'TOMATE', syllables: ['TO', 'MA', 'TE'], distractors: ['GO', 'LU'], art: 'tomate' },
    ABELHA: { word: 'ABELHA', syllables: ['A', 'BE', 'LHA'], distractors: ['SO', 'PA'], art: 'abelha' },
    CAVALO: { word: 'CAVALO', syllables: ['CA', 'VA', 'LO'], distractors: ['MI', 'DE'], art: 'cavalo' }
  };

  // Mini-stories for World 5 (Basic Children's Reading with Karaoke + Comprehension Quiz)
  const STORIES = [
    {
      id: 'st-gato',
      art: 'gato',
      words: ['O', 'gato', 'bebe', 'leite.'],
      keyWords: ['gato', 'leite.'],
      question: 'Quem bebe leite?',
      options: [
        { label: 'GATO', art: 'gato', correct: true },
        { label: 'SAPO', art: 'sapo', correct: false },
        { label: 'PATO', art: 'pato', correct: false }
      ]
    },
    {
      id: 'st-pato',
      art: 'pato',
      words: ['O', 'pato', 'nada', 'no', 'lago.'],
      keyWords: ['pato', 'lago.'],
      question: 'Onde o pato nada?',
      options: [
        { label: 'LAGO', art: 'lago', correct: true },
        { label: 'BOLO', art: 'bolo', correct: false },
        { label: 'CASA', art: 'casa', correct: false }
      ]
    },
    {
      id: 'st-bola',
      art: 'bola',
      words: ['A', 'bola', 'rola', 'na', 'casa.'],
      keyWords: ['bola', 'casa.'],
      question: 'O que rola na casa?',
      options: [
        { label: 'BOLA', art: 'bola', correct: true },
        { label: 'LUA', art: 'lua', correct: false },
        { label: 'FLOR', art: 'flor', correct: false }
      ]
    },
    {
      id: 'st-macaco',
      art: 'macaco',
      words: ['O', 'macaco', 'come', 'banana.'],
      keyWords: ['macaco', 'banana.'],
      question: 'O que o macaco come?',
      options: [
        { label: 'BANANA', art: 'banana', correct: true },
        { label: 'FOGO', art: 'fogo', correct: false },
        { label: 'DADO', art: 'dado', correct: false }
      ]
    },
    {
      id: 'st-sapo',
      art: 'sapo',
      words: ['O', 'sapo', 'pula', 'no', 'lago', 'feliz.'],
      keyWords: ['sapo', 'pula'],
      question: 'Quem pula feliz no lago?',
      options: [
        { label: 'SAPO', art: 'sapo', correct: true },
        { label: 'VACA', art: 'vaca', correct: false },
        { label: 'URSO', art: 'urso', correct: false }
      ]
    },
    {
      id: 'st-abelha',
      art: 'abelha',
      words: ['A', 'abelha', 'voa', 'até', 'a', 'flor.'],
      keyWords: ['abelha', 'flor.'],
      question: 'Para onde a abelha voa?',
      options: [
        { label: 'FLOR', art: 'flor', correct: true },
        { label: 'LEITE', art: 'leite', correct: false },
        { label: 'PEIXE', art: 'peixe', correct: false }
      ]
    },
    {
      id: 'st-sol',
      art: 'sol',
      words: ['O', 'sol', 'brilha', 'perto', 'da', 'nuvem.'],
      keyWords: ['sol', 'nuvem.'],
      question: 'O que brilha no céu de dia?',
      options: [
        { label: 'SOL', art: 'sol', correct: true },
        { label: 'OVO', art: 'ovo', correct: false },
        { label: 'MALA', art: 'mala', correct: false }
      ]
    },
    {
      id: 'st-lua',
      art: 'lua',
      words: ['A', 'lua', 'aparece', 'de', 'noite.'],
      keyWords: ['lua', 'noite.'],
      question: 'Quem aparece de noite?',
      options: [
        { label: 'LUA', art: 'lua', correct: true },
        { label: 'TOMATE', art: 'tomate', correct: false },
        { label: 'PATO', art: 'pato', correct: false }
      ]
    },
    {
      id: 'st-peixe',
      art: 'peixe',
      words: ['O', 'peixe', 'nada', 'com', 'alegria.'],
      keyWords: ['peixe', 'nada'],
      question: 'Quem nada com alegria?',
      options: [
        { label: 'PEIXE', art: 'peixe', correct: true },
        { label: 'RATO', art: 'rato', correct: false },
        { label: 'BOLA', art: 'bola', correct: false }
      ]
    },
    {
      id: 'st-urso',
      art: 'urso',
      words: ['O', 'urso', 'viu', 'um', 'bolo.', 'Que', 'delícia!'],
      keyWords: ['urso', 'bolo.'],
      question: 'O que o urso viu?',
      options: [
        { label: 'BOLO', art: 'bolo', correct: true },
        { label: 'XÍCARA', art: 'xicara', correct: false },
        { label: 'ILHA', art: 'ilha', correct: false }
      ]
    },
    {
      id: 'st-vaca',
      art: 'vaca',
      words: ['A', 'vaca', 'dá', 'leite', 'bom.', 'A', 'casa', 'está', 'cheia!'],
      keyWords: ['vaca', 'leite', 'casa'],
      question: 'O que a vaca dá?',
      options: [
        { label: 'LEITE', art: 'leite', correct: true },
        { label: 'DADO', art: 'dado', correct: false },
        { label: 'FACA', art: 'faca', correct: false }
      ]
    },
    {
      id: 'st-elefante',
      art: 'elefante',
      words: ['O', 'elefante', 'ama', 'a', 'ilha.', 'Lá', 'tem', 'banana', 'e', 'sol!'],
      keyWords: ['elefante', 'ilha.', 'banana', 'sol!'],
      question: 'Que lugar o elefante ama?',
      options: [
        { label: 'ILHA', art: 'ilha', correct: true },
        { label: 'FOGO', art: 'fogo', correct: false },
        { label: 'MALA', art: 'mala', correct: false }
      ]
    }
  ];

  // 5 Progressive Worlds with Bite-Sized Stages
  const WORLDS = [
    {
      id: 'w1',
      levelNum: 1,
      title: 'Ilha das Vogais',
      emoji: '🏝️',
      desc: 'Conheça os sons mágicos de A, E, I, O, U com imagens e bolhas!',
      color: '#ff6b6b',
      dark: '#d64545',
      soft: '#fff0f0',
      stages: [
        { id: 'w1-s1', mode: 'explore', title: 'Conheça as Vogais', modeLabel: 'Explorar e Ouvir', preview: 'A  E  I  O  U', items: ['A', 'E', 'I', 'O', 'U'] },
        { id: 'w1-s2', mode: 'listen-letter', title: 'Ouça e Toque', modeLabel: 'Jogo de Áudio', preview: 'Qual é a vogal?', items: ['A', 'E', 'I', 'O', 'U'], pool: ['A', 'E', 'I', 'O', 'U'] },
        { id: 'w1-s3', mode: 'bubble-pop', title: 'Caça às Bolhas', modeLabel: 'Estoure as Bolhas', preview: 'Pop! Pop! Pop!', targets: ['A', 'E', 'I', 'O', 'U'] }
      ]
    },
    {
      id: 'w2',
      levelNum: 2,
      title: 'Floresta do Alfabeto',
      emoji: '🌳',
      desc: 'Descubra todas as 26 letras do alfabeto com sons e bichinhos!',
      color: '#2ec486',
      dark: '#1d9a66',
      soft: '#ecfdf5',
      stages: [
        { id: 'w2-s1', mode: 'explore', title: 'Letras B até G', modeLabel: 'Explorar e Ouvir', preview: 'B C D F G', items: ['B', 'C', 'D', 'F', 'G'] },
        { id: 'w2-s2', mode: 'explore', title: 'Letras H até M', modeLabel: 'Explorar e Ouvir', preview: 'H J K L M', items: ['H', 'J', 'K', 'L', 'M'] },
        { id: 'w2-s3', mode: 'explore', title: 'Letras N até S', modeLabel: 'Explorar e Ouvir', preview: 'N P Q R S', items: ['N', 'P', 'Q', 'R', 'S'] },
        { id: 'w2-s4', mode: 'explore', title: 'Letras T até Z', modeLabel: 'Explorar e Ouvir', preview: 'T V W X Y Z', items: ['T', 'V', 'W', 'X', 'Y', 'Z'] },
        { id: 'w2-s5', mode: 'initial-letter', title: 'Qual começa com...?', modeLabel: 'Desafio do Som', preview: 'Imagem → Letra', items: ['B', 'C', 'G', 'P', 'S', 'M', 'L', 'V'] }
      ]
    },
    {
      id: 'w3',
      levelNum: 3,
      title: 'Fábrica de Sílabas',
      emoji: '🧩',
      desc: 'Junte duas letrinhas mágicas para descobrir novos sons!',
      color: '#2da8ff',
      dark: '#167ecc',
      soft: '#edf7ff',
      stages: [
        { id: 'w3-s1', mode: 'syllable-blend', title: 'Família do B e C', modeLabel: 'Junte os Sons', preview: 'BA BO CA CO', items: ['BA', 'BE', 'BO', 'CA', 'CO', 'DA'] },
        { id: 'w3-s2', mode: 'syllable-blend', title: 'Família do F, G e L', modeLabel: 'Junte os Sons', preview: 'FA GA LA LU', items: ['FA', 'FO', 'GA', 'LA', 'LE', 'LU'] },
        { id: 'w3-s3', mode: 'syllable-blend', title: 'Família do M, P e S', modeLabel: 'Junte os Sons', preview: 'MA PA PI SA', items: ['MA', 'MU', 'PA', 'PE', 'PI', 'SA'] },
        { id: 'w3-s4', mode: 'syllable-quiz', title: 'Ouça a Sílaba!', modeLabel: 'Jogo de Áudio', preview: 'Qual som é esse?', items: ['BA', 'CA', 'LA', 'MA', 'PA', 'SA', 'TO', 'VA'] }
      ]
    },
    {
      id: 'w4',
      levelNum: 4,
      title: 'Castelo das Palavras',
      emoji: '🏰',
      desc: 'Monte palavras de verdade usando blocos de sílabas coloridos!',
      color: '#9b6bff',
      dark: '#7444db',
      soft: '#f4efff',
      stages: [
        { id: 'w4-s1', mode: 'word-build', title: 'Palavras Curtinhas', modeLabel: 'Monte a Palavra', preview: 'BO-LA  CA-SA', items: ['BOLA', 'CASA', 'GATO', 'PATO', 'SAPO'] },
        { id: 'w4-s2', mode: 'word-build', title: 'Bichos e Natureza', modeLabel: 'Monte a Palavra', preview: 'VA-CA  LU-A', items: ['VACA', 'LUA', 'RATO', 'URSO', 'LAGO'] },
        { id: 'w4-s3', mode: 'word-build', title: 'Delícias e Objetos', modeLabel: 'Monte a Palavra', preview: 'BO-LO  DA-DO', items: ['BOLO', 'DADO', 'FACA', 'FOGO', 'PEIXE'] },
        { id: 'w4-s4', mode: 'word-build', title: 'Palavras Maiores', modeLabel: 'Monte a Palavra', preview: 'BA-NA-NA', items: ['BANANA', 'MACACO', 'PIPOCA', 'TOMATE', 'ABELHA'] },
        { id: 'w4-s5', mode: 'word-quiz', title: 'Qual é a Palavra?', modeLabel: 'Leitura Rápida', preview: 'Leia e acerte!', items: ['BOLA', 'GATO', 'SAPO', 'CASA', 'BANANA', 'PATO', 'LUA', 'BOLO'] }
      ]
    },
    {
      id: 'w5',
      levelNum: 5,
      title: 'Vila das Histórias',
      emoji: '📖',
      desc: 'Leia frases e mini-histórias com karaokê falado e responda perguntas!',
      color: '#ff9442',
      dark: '#d66f1f',
      soft: '#fff4eb',
      stages: [
        { id: 'w5-s1', mode: 'story', title: 'Primeiras Frases', modeLabel: 'Leiturinha Karaokê', preview: 'O gato bebe...', items: ['st-gato', 'st-pato', 'st-bola'] },
        { id: 'w5-s2', mode: 'story', title: 'Turma dos Bichos', modeLabel: 'Leiturinha Karaokê', preview: 'O macaco come...', items: ['st-macaco', 'st-sapo', 'st-abelha'] },
        { id: 'w5-s3', mode: 'story', title: 'Sol, Lua e Água', modeLabel: 'Leiturinha Karaokê', preview: 'O sol brilha...', items: ['st-sol', 'st-lua', 'st-peixe'] },
        { id: 'w5-s4', mode: 'story', title: 'Pequeno Leitor', modeLabel: 'Mini-Histórias', preview: '2 frases mágicas!', items: ['st-urso', 'st-vaca', 'st-elefante'] }
      ]
    }
  ];

  // Collectible Sticker Album (16 joyful stickers!)
  const STICKERS = [
    { id: 'stk-lumi', name: 'Lumi Explorador', icon: 'lumi', type: 'art', cond: 'Comece sua aventura!', check: (s) => true },
    { id: 'stk-star1', name: 'Primeira Estrela', emoji: '⭐', type: 'emoji', cond: 'Ganhe 1 estrela', check: (s) => s.totalStars >= 1 },
    { id: 'stk-vowel', name: 'Mestre das Vogais', icon: 'abelha', type: 'art', cond: 'Complete a Ilha das Vogais', check: (s) => s.worldComplete('w1') },
    { id: 'stk-bubble', name: 'Caçador de Bolhas', emoji: '🫧', type: 'emoji', cond: 'Jogue Caça às Bolhas', check: (s) => !!s.stages['w1-s3'] },
    { id: 'stk-alpha', name: 'Amigo do Alfabeto', icon: 'elefante', type: 'art', cond: 'Complete a Floresta', check: (s) => s.worldComplete('w2') },
    { id: 'stk-gato', name: 'Gatinho Leitor', icon: 'gato', type: 'art', cond: 'Ganhe 10 estrelas', check: (s) => s.totalStars >= 10 },
    { id: 'stk-syl', name: 'Gênio das Sílabas', emoji: '🧩', type: 'emoji', cond: 'Complete a Fábrica', check: (s) => s.worldComplete('w3') },
    { id: 'stk-streak5', name: 'Fogo no Jogo', emoji: '🔥', type: 'emoji', cond: 'Faça 5 acertos seguidos', check: (s) => s.bestStreak >= 5 },
    { id: 'stk-pato', name: 'Patinho Feliz', icon: 'pato', type: 'art', cond: 'Monte 5 palavras', check: (s) => !!s.stages['w4-s1'] },
    { id: 'stk-words', name: 'Construtor Real', emoji: '🏰', type: 'emoji', cond: 'Complete o Castelo', check: (s) => s.worldComplete('w4') },
    { id: 'stk-bolo', name: 'Bolo de Festa', icon: 'bolo', type: 'art', cond: 'Ganhe 25 estrelas', check: (s) => s.totalStars >= 25 },
    { id: 'stk-streak10', name: 'Super Sequência', emoji: '🚀', type: 'emoji', cond: 'Faça 10 acertos seguidos', check: (s) => s.bestStreak >= 10 },
    { id: 'stk-story1', name: 'Primeira História', emoji: '📖', type: 'emoji', cond: 'Leia Primeiras Frases', check: (s) => !!s.stages['w5-s1'] },
    { id: 'stk-storyall', name: 'Grande Leitor', icon: 'urso', type: 'art', cond: 'Complete as Histórias', check: (s) => s.worldComplete('w5') },
    { id: 'stk-stars40', name: 'Chuva de Estrelas', emoji: '🌟', type: 'emoji', cond: 'Ganhe 40 estrelas', check: (s) => s.totalStars >= 40 },
    { id: 'stk-crown', name: 'Coroa da Leitura', emoji: '👑', type: 'emoji', cond: 'Complete todos os mundos!', check: (s) => s.completedStages >= s.totalStages }
  ];

  const PRAISE_PHRASES = [
    'Isso mesmo! Você é demais!',
    'Muito bem! Continue assim!',
    'Uau! Você acertou!',
    'Brilhante! Lumi adorou!',
    'Parabéns! Você está voando!',
    'Sensacional! Que craque!'
  ];

  const TRY_AGAIN_PHRASES = [
    'Quase lá! Tente mais uma vez!',
    'Tudo bem! Vamos ouvir de novo?',
    'Você consegue! Olhe com calma.',
    'Boa tentativa! Tenta outra opção!'
  ];

  window.IlhaData = {
    ALPHABET,
    SYLLABLES,
    EXTRA_SYL_TTS,
    WORDS,
    STORIES,
    WORLDS,
    STICKERS,
    PRAISE_PHRASES,
    TRY_AGAIN_PHRASES,
    getSyllableTts(syl) {
      if (SYLLABLES[syl]) return SYLLABLES[syl].tts;
      if (EXTRA_SYL_TTS[syl]) return EXTRA_SYL_TTS[syl];
      return syl.toLowerCase();
    }
  };
})();
