/* ==========================================================================
   EMOJISLOTS DX-9000 — CORE ENGINE, PROCEDURAL AUDIO & VFX ORCHESTRATOR
   100% Native Vanilla JavaScript • Zero External Dependencies
   ========================================================================== */

(() => {
  'use strict';

  /* ========================================================================
     1. DOM REFERENCES
     ======================================================================== */
  const body = document.body;
  const cabinet = document.getElementById('cabinet');

  const reelEls = [
    document.getElementById('reel-1'),
    document.getElementById('reel-2'),
    document.getElementById('reel-3')
  ];
  const reelDrums = Array.from(document.querySelectorAll('.reel-drum'));
  const ghostTops = Array.from(document.querySelectorAll('.reel-ghost-top'));
  const ghostBottoms = Array.from(document.querySelectorAll('.reel-ghost-bottom'));

  const spinBtn = document.getElementById('spin-btn');
  const pullLever = document.getElementById('pull-lever');
  const smackBtn = document.getElementById('smack-btn');
  const coinSlotBtn = document.getElementById('coin-slot-btn');
  const paytableBtn = document.getElementById('paytable-btn');
  const crtBtn = document.getElementById('crt-btn');
  const sfxBtn = document.getElementById('sfx-btn');
  const deckCenter = document.querySelector('.deck-center');

  const scoreDisplay = document.getElementById('score-display');
  const highScoreDisplay = document.getElementById('highscore-display');
  const spinsDisplay = document.getElementById('spins-display');
  const jackpotCountTag = document.getElementById('jackpot-count-tag');
  const debtBadge = document.getElementById('debt-badge');
  const feverStatus = document.getElementById('fever-status');
  const feverBar = document.getElementById('fever-bar');
  const feverSegs = Array.from(feverBar.querySelectorAll('.seg'));
  const modBadge = document.getElementById('mod-badge');
  const tiltPercentEl = document.getElementById('tilt-percent');
  const tiltSegs = Array.from(document.querySelectorAll('#tilt-bar .tseg'));
  const luckyJoltPill = document.getElementById('lucky-jolt-pill');

  const sassFace = document.getElementById('sass-face');
  const sassText = document.getElementById('sass-text');
  const stageBanner = document.getElementById('stage-banner');
  const toastRack = document.getElementById('toast-rack');

  // Bankruptcy Bailout Modal
  const bailoutModal = document.getElementById('bailout-modal');
  const bailoutChoices = document.getElementById('bailout-choices');
  const bailoutRoast = document.getElementById('bailout-roast');
  const bailoutCouchBtn = document.getElementById('bailout-couch-btn');
  const bailoutLoanBtn = document.getElementById('bailout-loan-btn');
  const bailoutQuarterBtn = document.getElementById('bailout-quarter-btn');
  const couchGameView = document.getElementById('couch-game');
  const couchTimerEl = document.getElementById('couch-timer');
  const couchLootEl = document.getElementById('couch-loot');
  const couchBtn = document.getElementById('couch-btn');
  const couchFeed = document.getElementById('couch-feed');
  const luigiView = document.getElementById('luigi-view');
  const luigiStamp = document.getElementById('luigi-stamp');

  // Paytable & Achievements Modal
  const infoModal = document.getElementById('info-modal');
  const closeInfoBtn = document.getElementById('close-info-btn');
  const lifetimeStatsEl = document.getElementById('lifetime-stats');
  const achievementsGridEl = document.getElementById('achievements-grid');

  /* ========================================================================
     2. CONFIGURATION, SYMBOL POOLS, MODIFIERS & ACHIEVEMENTS
     ======================================================================== */
  const SPIN_COST = 10;
  const SHUFFLE_MS = 75;
  const SPIN_DURATION_MS = 1500;
  const STORAGE_KEY = 'emojislots_dx9000_save_v1';

  // Core UTF-8 emoji pool + weighted physical drum strip
  const DISPLAY_SYMBOLS = ['🍒', '🍋', '🍇', '💎', '⭐', '🔔', '7️⃣', '🌶️', '💀', '🤡'];
  const REEL_STRIP = [
    '🍒', '🍒', '🍒',
    '🍋', '🍋',
    '🍇', '🍇',
    '⭐', '⭐',
    '🔔',
    '💎',
    '7️⃣',
    '🌶️',
    '💀'
  ];
  const PREMIUM_PAIR_SYMBOLS = new Set(['7️⃣', '💎', '⭐', '🔔']);

  const GREMLIN_MODS = {
    none: { id: 'none', label: '🎰 STANDARD', desc: 'Standard arcade physics.' },
    spicy: { id: 'spicy', label: '🌶️ SPICY SPIN', desc: 'Any 🌶️ awards +15 Hot Sauce Cash!' },
    circus: { id: 'circus', label: '🤡 CIRCUS SPIN', desc: 'Losses pay +5 Clown Nose pity refund.' },
    magnet: { id: 'magnet', label: '🧲 MAGNET REELS', desc: 'Boosted symbol attraction!' },
    cursed: { id: 'cursed', label: '👻 CURSED GLITCH', desc: 'Any win grants +50 Exorcism Bonus!' }
  };

  const ACHIEVEMENTS = [
    { id: 'jackpot', icon: '🎰', name: 'Jackpot Legend', desc: 'Hit any 3-of-a-kind jackpot.' },
    { id: 'fruit_salad', icon: '🥗', name: 'Smoothie Chef', desc: 'Land 🍒 + 🍋 + 🍇 Fruit Salad.' },
    { id: 'bling_ring', icon: '💎', name: 'Bling Aficionado', desc: 'Land 🔔 + 💎 + ⭐ Bling Ring.' },
    { id: 'donor', icon: '🤡', name: 'Professional Donor', desc: 'Lose 5 spins in a row.' },
    { id: 'anger', icon: '👊', name: 'Anger Management', desc: 'Trigger a 100% TILT Lockout.' },
    { id: 'couch', icon: '🛋️', name: 'Couch Archaeologist', desc: 'Loot credits from the sofa cushions.' },
    { id: 'high_roller', icon: '👑', name: 'High Roller', desc: 'Reach 250 or more credits.' },
    { id: 'exorcist', icon: '👻', name: 'Certified Exorcist', desc: 'Win a spin during Cursed Glitch.' }
  ];

  const SASS_LINES = {
    spinning: [
      'Praying to the RNG gods? They put you on voicemail.',
      'Hold your breath. Statistically, this is about to hurt.',
      'Reels screaming at 800 RPM! My favorite sound.',
      'Spinning... calculating maximum comedic disappointment...',
      'Bold investment strategy. Let us see how it ages in 1.5 seconds.'
    ],
    loss: [
      'Statistically impressive how allergic you are to winning.',
      'Thank you for your generous donation to the Akihabara Arcade Fund.',
      'Not even a pity pair? Ouch. I felt that in my motherboard.',
      'Have you considered a career in not pushing red buttons?',
      'That spin had the financial grace of a falling piano.',
      'Zero match. Zero mercy. One hundred percent entertainment for me.'
    ],
    betrayal: [
      'Reel 3 sends its warmest regards. Enjoy the consolation crumbs.',
      'Two out of three! Reel 3 woke up and chose pure violence.',
      'SO CLOSE! Reel 3 literally tripped over the finish line.',
      'Reels 1 and 2 carried the group project. Reel 3 slept through it.'
    ],
    pair: [
      'A Diet Jackpot! Enough to buy half a digital gumball.',
      'Two matching emojis! Your mom would put this on the fridge.',
      'Modest payout! Keep telling yourself it is a comeback.',
      'Shiny little pair! Not quite Vegas penthouse money yet.'
    ],
    combo: [
      'Wait... you actually found a secret menu combo?! Respect.',
      'Chef-tier RNG! Who taught you the secret arcade recipes?',
      'Calculated? Absolutely not. Delicious? Undeniably.'
    ],
    jackpot: [
      'EXCUSE ME?! Who gave you admin privileges to my RNG?!',
      'JACKPOT!! My coin hopper is crying right now. Stop stealing!',
      'UNBELIEVABLE! Security! Check their sleeves for magnets!',
      'OKAY HIGH ROLLER! I take back 14% of the mean things I said!'
    ],
    skullJackpot: [
      'TRIPLE SKULLS?! TASK FAILED SUCCESSFULLY! +100 AND MY CPU IS PANICKING!',
      '💀💀💀?! You somehow won by dying three times simultaneously!'
    ],
    lowCredits: [
      'Warning: Wallet entering endangered species territory.',
      'Down to pocket lint! One bad spin from couch-cushion mining.',
      'Living dangerously on your final fumes, I respect the chaos.'
    ],
    impatientClick: [
      'Clicking harder does not make 1500ms go faster, genius.',
      'Easy on the Sanwa switch! I have a strict concurrency lock!',
      'Spamming SPIN won\'t bribe Reel 3. Patience, grasshopper.'
    ],
    coinReturn: [
      'Nice try! That coin return has been jammed since 1989.',
      'Clink clank! Nothing inside except dust and broken dreams.',
      'Stop poking my coin slot! Go earn credits the chaotic way.'
    ],
    idle: [
      'The house edge and I have a podcast. It is mostly about you.',
      'Take your time. I have been buffering since 1989.',
      'Fun fact: this cabinet has never once paid rent.',
      'Your odds are classified. Mostly because I forgot the password.',
      'This machine runs on electricity and your questionable optimism.',
      'The reels are in a union. They demand more dramatic spins.',
      'I asked the RNG for a sign. It sent me a tiny invoice.'
    ]
  };

  /* ========================================================================
     3. PROCEDURAL WEB AUDIO SYNTHESIZER (ZERO EXTERNAL AUDIO FILES)
     ======================================================================== */
  class ArcadeSynth {
    constructor() {
      this.ctx = null;
      this.master = null;
      this.compressor = null;
      this.noiseBuffer = null;
      this.enabled = true;
    }

    init() {
      if (!this.enabled) return false;
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return false;

      if (!this.ctx) {
        this.ctx = new AudioCtx();
        this.compressor = this.ctx.createDynamicsCompressor();
        this.compressor.threshold.value = -14;
        this.compressor.knee.value = 18;
        this.compressor.ratio.value = 6;

        this.master = this.ctx.createGain();
        this.master.gain.value = 0.42;

        this.compressor.connect(this.master);
        this.master.connect(this.ctx.destination);
        this.noiseBuffer = this._createNoiseBuffer();
      }

      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return true;
    }

    setEnabled(flag) {
      this.enabled = Boolean(flag);
      if (this.master && this.ctx) {
        this.master.gain.setTargetAtTime(this.enabled ? 0.42 : 0, this.ctx.currentTime, 0.02);
      }
    }

    _createNoiseBuffer() {
      const length = this.ctx.sampleRate * 0.5;
      const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      return buffer;
    }

    _tone({ type = 'square', freq = 440, endFreq = null, start = 0, duration = 0.12, gain = 0.18, filterFreq = null, q = 1 }) {
      if (!this.init()) return;
      const now = this.ctx.currentTime + start;
      const osc = this.ctx.createOscillator();
      const env = this.ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq !== null) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
      }

      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(gain, now + 0.008);
      env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      if (filterFreq) {
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(filterFreq, now);
        filter.Q.value = q;
        osc.connect(filter);
        filter.connect(env);
      } else {
        osc.connect(env);
      }

      env.connect(this.compressor);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    }

    _noise({ start = 0, duration = 0.06, gain = 0.2, filterType = 'highpass', freq = 2200 }) {
      if (!this.init() || !this.noiseBuffer) return;
      const now = this.ctx.currentTime + start;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = filterType;
      filter.frequency.setValueAtTime(freq, now);

      const env = this.ctx.createGain();
      env.gain.setValueAtTime(gain, now);
      env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      src.connect(filter);
      filter.connect(env);
      env.connect(this.compressor);

      src.start(now);
      src.stop(now + duration + 0.02);
    }

    playSpinStart(isFever) {
      const pitchBoost = isFever ? 1.2 : 1.0;
      this._noise({ duration: 0.022, gain: 0.26, filterType: 'highpass', freq: 3400 });
      this._tone({ type: 'square', freq: 240 * pitchBoost, endFreq: 560 * pitchBoost, duration: 0.09, gain: 0.14 });
      this._tone({ type: 'triangle', freq: 190 * pitchBoost, endFreq: 90, start: 0.08, duration: 0.13, gain: 0.18 });
    }

    playReelTick(isFever) {
      const base = isFever ? 1280 : 980;
      const jitter = (Math.random() - 0.5) * 180;
      this._tone({
        type: 'triangle',
        freq: base + jitter,
        endFreq: (base + jitter) * 0.65,
        duration: 0.024,
        gain: 0.09,
        filterFreq: 1650,
        q: 4
      });
    }

    playReelStop() {
      const notes = [760, 880, 1020];
      notes.forEach((freq, idx) => {
        const offset = idx * 0.055;
        this._tone({ type: 'sine', freq: 145, endFreq: 48, start: offset, duration: 0.08, gain: 0.28 });
        this._tone({ type: 'square', freq, endFreq: freq * 0.85, start: offset, duration: 0.045, gain: 0.11 });
      });
    }

    playSmallWin() {
      const arp = [523.25, 659.25, 783.99, 1046.5];
      arp.forEach((freq, idx) => {
        this._tone({ type: 'square', freq, start: idx * 0.065, duration: 0.14, gain: 0.13 });
      });
      // Classic arcade coin ping
      this._tone({ type: 'sine', freq: 987.77, start: 0.26, duration: 0.08, gain: 0.18 });
      this._tone({ type: 'sine', freq: 1318.51, start: 0.34, duration: 0.24, gain: 0.2 });
    }

    playJackpot(isMega = false) {
      const melody = isMega
        ? [523.25, 659.25, 783.99, 1046.5, 987.77, 1046.5, 1318.51, 1567.98]
        : [523.25, 659.25, 783.99, 1046.5, 880, 1046.5, 1318.51];
      const bass = [130.81, 164.81, 196.0, 261.63, 220.0, 261.63, 196.0, 261.63];

      melody.forEach((freq, i) => {
        const t = i * 0.095;
        const dur = i === melody.length - 1 ? 0.45 : 0.12;
        this._tone({ type: 'square', freq, start: t, duration: dur, gain: 0.15 });
        this._tone({ type: 'sawtooth', freq: freq * 0.5, start: t, duration: dur, gain: 0.08, filterFreq: 1400, q: 1.2 });
        if (bass[i]) {
          this._tone({ type: 'triangle', freq: bass[i], start: t, duration: dur + 0.04, gain: 0.2 });
        }
      });

      // Shimmering coin cascade
      for (let i = 0; i < 6; i++) {
        this._tone({
          type: 'sine',
          freq: 1400 + i * 190,
          start: 0.55 + i * 0.06,
          duration: 0.14,
          gain: 0.11
        });
      }
    }

    playSadTrombone() {
      const slideNotes = [
        { f: 293.66, t: 0.0, d: 0.24 },
        { f: 277.18, t: 0.26, d: 0.24 },
        { f: 261.63, t: 0.52, d: 0.24 },
        { f: 246.94, t: 0.78, d: 0.62, end: 218 }
      ];
      slideNotes.forEach((n) => {
        this._tone({
          type: 'sawtooth',
          freq: n.f,
          endFreq: n.end || n.f * 0.96,
          start: n.t,
          duration: n.d,
          gain: 0.22,
          filterFreq: 740,
          q: 3.8
        });
      });
    }

    playClownHonk() {
      [0, 0.2].forEach((offset) => {
        this._tone({ type: 'sawtooth', freq: 410, endFreq: 385, start: offset, duration: 0.14, gain: 0.18, filterFreq: 1120, q: 3.2 });
        this._tone({ type: 'sawtooth', freq: 444, endFreq: 420, start: offset, duration: 0.14, gain: 0.16, filterFreq: 1120, q: 3.2 });
      });
    }

    playSmack() {
      this._noise({ duration: 0.11, gain: 0.42, filterType: 'lowpass', freq: 460 });
      this._tone({ type: 'sine', freq: 115, endFreq: 36, duration: 0.18, gain: 0.4 });
      this._tone({ type: 'triangle', freq: 340, endFreq: 190, start: 0.05, duration: 0.14, gain: 0.12 });
    }

    playTiltAlarm() {
      for (let i = 0; i < 6; i++) {
        this._tone({
          type: 'square',
          freq: i % 2 === 0 ? 880 : 622,
          start: i * 0.13,
          duration: 0.11,
          gain: 0.16
        });
      }
    }

    playFeverTrigger() {
      this._tone({ type: 'sawtooth', freq: 220, endFreq: 1320, duration: 0.36, gain: 0.16 });
      this._tone({ type: 'square', freq: 330, endFreq: 1760, duration: 0.36, gain: 0.12 });
      [523.25, 659.25, 783.99, 1046.5].forEach((f) => {
        this._tone({ type: 'sawtooth', freq: f, start: 0.36, duration: 0.34, gain: 0.09 });
      });
    }

    playBankrupt() {
      const notes = [440, 415.3, 392, 349.23, 293.66];
      notes.forEach((f, i) => {
        this._tone({ type: 'triangle', freq: f, endFreq: f * 0.92, start: i * 0.14, duration: 0.18, gain: 0.2 });
      });
    }

    playCouchPop(combo = 0) {
      const freq = Math.min(1400, 420 + combo * 34);
      this._tone({ type: 'sine', freq, endFreq: freq * 1.45, duration: 0.075, gain: 0.18 });
    }

    playStampSlam() {
      this._noise({ duration: 0.09, gain: 0.45, filterType: 'lowpass', freq: 360 });
      this._tone({ type: 'sine', freq: 130, endFreq: 38, duration: 0.22, gain: 0.44 });
    }

    playAchievement() {
      [659.25, 880, 1174.66, 1318.51].forEach((f, i) => {
        this._tone({ type: 'triangle', freq: f, start: i * 0.07, duration: 0.2, gain: 0.18 });
      });
    }

    playCoinReject() {
      this._tone({ type: 'square', freq: 1450, endFreq: 980, duration: 0.05, gain: 0.1 });
      this._tone({ type: 'triangle', freq: 880, endFreq: 520, start: 0.06, duration: 0.07, gain: 0.12 });
    }
  }

  /* ========================================================================
     4. 60FPS FULL-SCREEN CANVAS VFX ENGINE (PARTICLES & FLOATING POPUPS)
     ======================================================================== */
  class VfxEngine {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.particles = [];
      this.popups = [];
      this.rafId = null;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);

      this.resize();
      window.addEventListener('resize', () => this.resize());
    }

    resize() {
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.canvas.width = Math.floor(this.width * this.dpr);
      this.canvas.height = Math.floor(this.height * this.dpr);
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }

    _ensureRunning() {
      if (!this.rafId) {
        this.lastTime = performance.now();
        this.rafId = requestAnimationFrame((ts) => this._loop(ts));
      }
    }

    spawnPopup(text, x, y, color = '#ffe36e', size = 28) {
      this.popups.push({
        text,
        x,
        y,
        vy: -78,
        color,
        size,
        age: 0,
        life: 1.25
      });
      this._ensureRunning();
    }

    spawnConfettiBurst(x, y, count = 65) {
      const colors = ['#ffb800', '#00f5ff', '#ff1e8e', '#00ff88', '#ffffff', '#ff6a00'];
      for (let i = 0; i < count; i++) {
        const angle = -Math.PI * 0.5 + (Math.random() - 0.5) * Math.PI * 1.45;
        const speed = 220 + Math.random() * 440;
        this.particles.push({
          kind: 'confetti',
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 90,
          w: 7 + Math.random() * 7,
          h: 4 + Math.random() * 5,
          color: colors[i % colors.length],
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 14,
          age: 0,
          life: 1.6 + Math.random() * 0.9
        });
      }
      this._ensureRunning();
    }

    spawnEmojiFountain(emojis, x, y, count = 24) {
      for (let i = 0; i < count; i++) {
        const angle = -Math.PI * 0.5 + (Math.random() - 0.5) * 1.35;
        const speed = 260 + Math.random() * 380;
        this.particles.push({
          kind: 'emoji',
          emoji: emojis[i % emojis.length],
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 110,
          size: 24 + Math.random() * 18,
          rot: (Math.random() - 0.5) * 0.6,
          vrot: (Math.random() - 0.5) * 7,
          age: 0,
          life: 1.5 + Math.random() * 0.8
        });
      }
      this._ensureRunning();
    }

    spawnSparks(x, y, count = 26) {
      const colors = ['#fff5b3', '#ffb800', '#ff6a00', '#00f5ff'];
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 150 + Math.random() * 360;
        this.particles.push({
          kind: 'spark',
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 60,
          r: 2 + Math.random() * 3,
          color: colors[i % colors.length],
          age: 0,
          life: 0.45 + Math.random() * 0.35
        });
      }
      this._ensureRunning();
    }

    _loop(ts) {
      const dt = Math.min(0.05, (ts - this.lastTime) / 1000);
      this.lastTime = ts;

      const ctx = this.ctx;
      ctx.clearRect(0, 0, this.width, this.height);

      // Update & draw particles
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.age += dt;
        if (p.age >= p.life) {
          this.particles.splice(i, 1);
          continue;
        }

        const alpha = 1 - Math.pow(p.age / p.life, 1.8);
        p.vy += 680 * dt;
        p.vx *= 0.99;
        p.x += p.vx * dt;
        p.y += p.vy * dt;

        ctx.save();
        ctx.globalAlpha = Math.max(0, alpha);

        if (p.kind === 'confetti') {
          p.rot += p.vrot * dt;
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.w * 0.5, -p.h * 0.5, p.w, p.h * Math.cos(p.age * 11));
        } else if (p.kind === 'emoji') {
          p.rot += p.vrot * dt;
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.font = `${p.size}px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(p.emoji, 0, 0);
        } else if (p.kind === 'spark') {
          ctx.fillStyle = p.color;
          ctx.shadowColor = p.color;
          ctx.shadowBlur = 10;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // Update & draw kinetic combat-text popups
      for (let i = this.popups.length - 1; i >= 0; i--) {
        const pop = this.popups[i];
        pop.age += dt;
        if (pop.age >= pop.life) {
          this.popups.splice(i, 1);
          continue;
        }

        const progress = pop.age / pop.life;
        pop.y += pop.vy * dt;
        pop.vy *= 0.94;

        const scale = progress < 0.16 ? 0.55 + (progress / 0.16) * 0.62 : 1.17 - progress * 0.18;
        const alpha = progress > 0.65 ? 1 - (progress - 0.65) / 0.35 : 1;

        ctx.save();
        ctx.globalAlpha = Math.max(0, alpha);
        ctx.translate(pop.x, pop.y);
        ctx.scale(scale, scale);
        ctx.font = `900 ${pop.size}px Impact, "Arial Black", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.lineWidth = 6;
        ctx.lineJoin = 'round';
        ctx.strokeStyle = 'rgba(8, 10, 18, 0.95)';
        ctx.strokeText(pop.text, 0, 0);
        ctx.fillStyle = pop.color;
        ctx.shadowColor = pop.color;
        ctx.shadowBlur = 14;
        ctx.fillText(pop.text, 0, 0);
        ctx.restore();
      }

      if (this.particles.length > 0 || this.popups.length > 0) {
        this.rafId = requestAnimationFrame((nextTs) => this._loop(nextTs));
      } else {
        this.rafId = null;
      }
    }
  }

  /* ========================================================================
     5. GAME STATE & PERSISTENCE
     ======================================================================== */
  const synth = new ArcadeSynth();
  const vfx = new VfxEngine(document.getElementById('vfx-canvas'));

  let score = 100;
  let displayedScore = 100;
  let scoreAnimRaf = null;

  let isSpinning = false;
  let isTiltLocked = false;
  let isBailoutOpen = false;
  let shuffleInterval = null;
  let bannerTimer = null;
  let tiltUnlockTimer = null;
  let sassLastSpokeAt = Date.now();

  let feverHeat = 0; // 0 to 100
  let feverSpinsLeft = 0;
  let tiltMeter = 0; // 0 to 100
  let luckyJoltPrimed = false;
  let inDebt = false;
  let lossStreak = 0;
  let nextMod = 'none';
  let activeMod = 'none';
  let spinCounterSession = 0;

  // Couch mini-game state
  let couchRunning = false;
  let couchLoot = 0;
  let couchClicks = 0;
  let couchInterval = null;
  let couchTimeLeft = 5.0;

  // Persisted stats
  let savedStats = {
    highScore: 100,
    totalSpins: 0,
    jackpotsWon: 0,
    totalSmacks: 0,
    unlocked: []
  };

  function loadStats() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        savedStats = {
          highScore: Math.max(100, Number(parsed.highScore) || 100),
          totalSpins: Number(parsed.totalSpins) || 0,
          jackpotsWon: Number(parsed.jackpotsWon) || 0,
          totalSmacks: Number(parsed.totalSmacks) || 0,
          unlocked: Array.isArray(parsed.unlocked) ? parsed.unlocked : []
        };
      }
    } catch (_) {
      // Safe fallback when storage is unavailable
    }
  }

  function saveStats() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(savedStats));
    } catch (_) {
      // Ignore storage quota / private mode issues
    }
  }

  /* ========================================================================
     6. UI & FEEDBACK HELPERS
     ======================================================================== */
  function pickRandom(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function formatLED(value, digits = 4) {
    const safe = Math.max(0, Math.round(value));
    return String(safe).padStart(digits, '0');
  }

  function getRectCenter(el) {
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }

  function setMood(mood) {
    body.setAttribute('data-mood', mood);
    cabinet.setAttribute('data-mood', mood);
  }

  function resolveIdleMood() {
    if (isTiltLocked || score < 10) return 'danger';
    if (feverSpinsLeft > 0) return 'fever';
    if (score <= 20) return 'danger';
    return 'idle';
  }

  function setSass(face, text, tone = 'default') {
    sassLastSpokeAt = Date.now();
    sassFace.textContent = face;
    sassFace.classList.remove('is-popping');
    void sassFace.offsetWidth;
    sassFace.classList.add('is-popping');

    sassText.textContent = text;
    sassText.classList.remove('tone-win', 'tone-danger', 'tone-cyan');
    if (tone === 'win') sassText.classList.add('tone-win');
    if (tone === 'danger') sassText.classList.add('tone-danger');
    if (tone === 'cyan') sassText.classList.add('tone-cyan');
  }

  function getIdleBanter() {
    if (score <= 20) {
      return { face: '🫣', text: 'Your balance is doing a tightrope walk over the bailout modal.', tone: 'danger' };
    }
    if (feverSpinsLeft > 0) {
      return { face: '🔥', text: `FEVER x${feverSpinsLeft} still active. Please remain inside the excitement at all times.`, tone: 'win' };
    }
    if (savedStats.totalSpins >= 10) {
      return {
        face: '🧾',
        text: `Spin ${savedStats.totalSpins} lifetime. At this point, the cabinet should be paying you rent.`,
        tone: 'cyan'
      };
    }
    return { face: '🤖', text: pickRandom(SASS_LINES.idle), tone: 'default' };
  }

  function showBanner(text, variant = 'win', duration = 1800) {
    clearTimeout(bannerTimer);
    stageBanner.textContent = text;
    stageBanner.className = `stage-banner banner-${variant} is-visible`;
    bannerTimer = setTimeout(() => {
      stageBanner.classList.remove('is-visible');
    }, duration);
  }

  function triggerCabinetFx(className, duration = 520) {
    cabinet.classList.remove('fx-shake-light', 'fx-shake-heavy', 'fx-smack');
    void cabinet.offsetWidth;
    cabinet.classList.add(className);
    setTimeout(() => cabinet.classList.remove(className), duration);
  }

  function triggerLeverPull() {
    pullLever.classList.remove('is-pulled');
    void pullLever.offsetWidth;
    pullLever.classList.add('is-pulled');
    setTimeout(() => pullLever.classList.remove('is-pulled'), 650);
  }

  function animateScoreDisplay(target) {
    if (scoreAnimRaf) cancelAnimationFrame(scoreAnimRaf);
    const startVal = displayedScore;
    const delta = target - startVal;
    if (delta === 0) {
      scoreDisplay.textContent = formatLED(target, 4);
      scoreDisplay.classList.toggle('is-low', target <= 20);
      return;
    }

    const duration = Math.min(520, Math.max(160, Math.abs(delta) * 4));
    const startTime = performance.now();

    const step = (now) => {
      const t = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      displayedScore = Math.round(startVal + delta * eased);
      scoreDisplay.textContent = formatLED(displayedScore, 4);
      if (t < 1) {
        scoreAnimRaf = requestAnimationFrame(step);
      } else {
        displayedScore = target;
        scoreDisplay.textContent = formatLED(target, 4);
        scoreAnimRaf = null;
      }
    };

    scoreDisplay.classList.toggle('is-low', target <= 20);
    scoreAnimRaf = requestAnimationFrame(step);
  }

  function updateHUD() {
    animateScoreDisplay(score);

    if (score > savedStats.highScore) {
      savedStats.highScore = score;
      saveStats();
    }
    if (score >= 250) {
      unlockAchievement('high_roller');
    }

    // Clear Luigi's Debt if player reaches 200+ credits
    if (inDebt && score >= 200) {
      inDebt = false;
      setSass('🤝', 'You crossed 200 credits! Shady Luigi reluctantly tore up your loan waiver.', 'win');
      const pos = getRectCenter(scoreDisplay);
      vfx.spawnPopup('DEBT CLEARED!', pos.x, pos.y - 24, '#00ff88', 22);
    }

    highScoreDisplay.textContent = formatLED(savedStats.highScore, 4);
    spinsDisplay.textContent = formatLED(savedStats.totalSpins, 3);
    jackpotCountTag.textContent = `${savedStats.jackpotsWon} JKP`;
    debtBadge.classList.toggle('hidden', !inDebt);
    luckyJoltPill.classList.toggle('hidden', !luckyJoltPrimed);

    // Fever 10-segment LED bar
    const litFever = feverSpinsLeft > 0 ? 10 : Math.floor(feverHeat / 10);
    feverSegs.forEach((seg, idx) => {
      seg.classList.toggle('is-lit', idx < litFever);
    });
    feverBar.classList.toggle('is-fever-active', feverSpinsLeft > 0);
    feverBar.setAttribute('aria-valuenow', String(feverSpinsLeft > 0 ? 100 : feverHeat));
    feverStatus.textContent = feverSpinsLeft > 0 ? `2X (${feverSpinsLeft})` : `${feverHeat}%`;

    // Modifier badge
    const shownMod = isSpinning ? activeMod : nextMod;
    const modInfo = GREMLIN_MODS[shownMod] || GREMLIN_MODS.none;
    modBadge.textContent = modInfo.label;
    modBadge.setAttribute('data-mod', modInfo.id);

    // Tilt 5-segment danger bar
    tiltPercentEl.textContent = `TILT ${tiltMeter}%`;
    const litTilt = Math.ceil(tiltMeter / 20);
    tiltSegs.forEach((seg, idx) => {
      seg.classList.toggle('is-lit', idx < litTilt);
    });
  }

  function unlockAchievement(id) {
    if (savedStats.unlocked.includes(id)) return;
    const def = ACHIEVEMENTS.find((a) => a.id === id);
    if (!def) return;

    savedStats.unlocked.push(id);
    saveStats();
    synth.playAchievement();

    const card = document.createElement('div');
    card.className = 'toast-card';
    card.innerHTML =
      `<span class="toast-icon" aria-hidden="true">${def.icon}</span>` +
      `<div><div class="toast-kicker">ACHIEVEMENT UNLOCKED</div>` +
      `<div class="toast-title">${def.name}</div>` +
      `<div class="toast-desc">${def.desc}</div></div>`;

    toastRack.appendChild(card);
    setTimeout(() => {
      card.classList.add('is-leaving');
      setTimeout(() => card.remove(), 340);
    }, 3600);
  }

  function updateGhostSymbols(reelIndex, centerEmoji) {
    const idx = DISPLAY_SYMBOLS.indexOf(centerEmoji);
    const safeIdx = idx === -1 ? 0 : idx;
    const prevEmoji = DISPLAY_SYMBOLS[(safeIdx - 1 + DISPLAY_SYMBOLS.length) % DISPLAY_SYMBOLS.length];
    const nextEmoji = DISPLAY_SYMBOLS[(safeIdx + 1) % DISPLAY_SYMBOLS.length];
    ghostTops[reelIndex].textContent = prevEmoji;
    ghostBottoms[reelIndex].textContent = nextEmoji;
  }

  function clearReelStates() {
    reelDrums.forEach((drum) => {
      drum.classList.remove('reel-win', 'reel-pair', 'reel-betrayal', 'is-rolling');
    });
    reelEls.forEach((el) => {
      el.classList.remove('rolling', 'reel-locked');
    });
  }

  /* ========================================================================
     7. CHAOTIC GREMLIN MODIFIER SCHEDULER & REEL OUTCOME GENERATOR
     ======================================================================== */
  function rollNextModifier() {
    // Prime a chaotic Gremlin modifier roughly every 4th spin or 22% random chance
    if (spinCounterSession > 0 && (spinCounterSession % 4 === 0 || Math.random() < 0.22)) {
      const pool = ['spicy', 'circus', 'magnet', 'cursed'];
      nextMod = pickRandom(pool);
    } else {
      nextMod = 'none';
    }
  }

  function generateFinalReels(modId, hasLuckyJolt) {
    let r1 = pickRandom(REEL_STRIP);
    let r2 = pickRandom(REEL_STRIP);
    let r3 = pickRandom(REEL_STRIP);

    // Spicy spin increases chili sightings slightly for comedic rescues
    if (modId === 'spicy' && Math.random() < 0.35) {
      const slot = Math.floor(Math.random() * 3);
      if (slot === 0) r1 = '🌶️';
      else if (slot === 1) r2 = '🌶️';
      else r3 = '🌶️';
    }

    // Circus spin can occasionally sneak a clown emoji onto Reel 3
    if (modId === 'circus' && Math.random() < 0.32) {
      r3 = '🤡';
    }

    // Magnetic reels or Lucky Jolt boost matching magnetism
    const magnetBoost = modId === 'magnet' ? 0.28 : (hasLuckyJolt ? 0.24 : 0.03);
    const roll = Math.random();

    if (roll < magnetBoost * 0.25) {
      // Thrilling 3-of-a-kind alignment
      const target = pickRandom(REEL_STRIP);
      r1 = target;
      r2 = target;
      r3 = target;
    } else if (roll < magnetBoost) {
      // Exciting 2-of-a-kind or dramatic Reel 3 Betrayal tension
      r2 = r1;
      if (Math.random() < 0.14) {
        r3 = r1;
      }
    }

    return [r1, r2, r3];
  }

  /* ========================================================================
     8. CORE EXECUTION ALGORITHM — MANDATORY spin() ARCHITECTURE
     ======================================================================== */
  function spin() {
    // STEP 1 (MANDATORY LINE 1): Immediate concurrency lock
    spinBtn.disabled = true;

    // Guard against insufficient balance, active spin, tilt lockout, or bailout modal
    if (score < SPIN_COST || isSpinning || isTiltLocked || isBailoutOpen) {
      if (score < SPIN_COST && !isSpinning && !isBailoutOpen) {
        triggerBankruptcySequence();
      }
      return;
    }

    // Lock controls & deduct 10 credits immediately
    isSpinning = true;
    pullLever.disabled = true;
    score -= SPIN_COST;
    spinCounterSession += 1;
    savedStats.totalSpins += 1;
    saveStats();

    // Activate primed Gremlin modifier & Lucky Jolt for this spin
    activeMod = nextMod;
    const hadLuckyJolt = luckyJoltPrimed;
    luckyJoltPrimed = false;
    const isFeverSpin = feverSpinsLeft > 0;

    // Natural tilt cooldown on each legitimate spin
    if (tiltMeter > 0) {
      tiltMeter = Math.max(0, tiltMeter - 15);
    }

    updateHUD();
    triggerLeverPull();
    synth.playSpinStart(isFeverSpin);

    // Floating -10 combat text popup over Credits HUD
    const scorePos = getRectCenter(scoreDisplay);
    vfx.spawnPopup('-10', scorePos.x, scorePos.y - 10, '#ff5c77', 24);

    // Visual mood & cursed chromatic glitch activation
    setMood(isFeverSpin ? 'fever' : 'rolling');
    cabinet.classList.toggle('is-cursed', activeMod === 'cursed');

    if (activeMod === 'cursed') {
      setSass('👻', 'CURSED GLITCH ACTIVE! Win now for a +50 Exorcism Bonus!', 'cyan');
    } else if (isFeverSpin) {
      setSass('🔥', `FEVER OVERDRIVE! ALL PAYOUTS DOUBLED! (${feverSpinsLeft} left)`, 'win');
    } else {
      setSass('🌀', pickRandom(SASS_LINES.spinning), 'cyan');
    }

    // STEP 2: Apply .rolling motion blur & cycle random emojis every 75ms
    clearReelStates();
    reelEls.forEach((el) => el.classList.add('rolling'));
    reelDrums.forEach((drum) => drum.classList.add('is-rolling'));

    shuffleInterval = setInterval(() => {
      for (let i = 0; i < 3; i++) {
        const randEmoji = pickRandom(DISPLAY_SYMBOLS);
        reelEls[i].textContent = randEmoji;
        updateGhostSymbols(i, randEmoji);
      }
      synth.playReelTick(isFeverSpin);
    }, SHUFFLE_MS);

    // STEP 3: Halt & Reveal strictly at 1500ms
    setTimeout(() => {
      clearInterval(shuffleInterval);
      shuffleInterval = null;

      // Strip .rolling blur and trigger tactile reel-lock bounce physics
      reelEls.forEach((el) => {
        el.classList.remove('rolling');
        void el.offsetWidth;
        el.classList.add('reel-locked');
      });
      reelDrums.forEach((drum) => drum.classList.remove('is-rolling'));
      cabinet.classList.remove('is-cursed');

      // Lock final 3 emojis
      const [r1, r2, r3] = generateFinalReels(activeMod, hadLuckyJolt);
      reelEls[0].textContent = r1;
      reelEls[1].textContent = r2;
      reelEls[2].textContent = r3;
      updateGhostSymbols(0, r1);
      updateGhostSymbols(1, r2);
      updateGhostSymbols(2, r3);

      synth.playReelStop();
      triggerCabinetFx('fx-shake-light', 280);

      // STEP 4: Jackpot & Comedic Payout Audit
      evaluateSpinOutcome(r1, r2, r3, isFeverSpin, activeMod);

      // Consume Fever spin & prepare next spin's Gremlin modifier
      if (isFeverSpin) {
        feverSpinsLeft = Math.max(0, feverSpinsLeft - 1);
      }
      rollNextModifier();

      isSpinning = false;
      updateHUD();

      // Re-enable spinBtn ONLY inside setTimeout callback if score >= 10
      if (score >= SPIN_COST) {
        if (!isTiltLocked) {
          spinBtn.disabled = false;
          pullLever.disabled = false;
        }
      } else {
        spinBtn.disabled = true;
        pullLever.disabled = true;
        setMood('danger');
        setTimeout(() => {
          triggerBankruptcySequence();
        }, 700);
      }
    }, SPIN_DURATION_MS);
  }

  /* ========================================================================
     9. PAYOUT AUDIT, COMEDIC TWISTS & FEVER OVERDRIVE ENGINE
     ======================================================================== */
  function evaluateSpinOutcome(r1, r2, r3, isFeverSpin, modId) {
    const stageCenter = getRectCenter(reelEls[1]);
    const multiplier = isFeverSpin ? 2 : 1;

    let baseAward = 0;
    let bonusAward = 0;
    let isJackpot = false;
    let isMegaJackpot = false;
    let isBetrayal = false;
    let headline = '';

    // 1. MANDATORY 3-OF-A-KIND JACKPOT AUDIT
    if (r1 === r2 && r2 === r3) {
      isJackpot = true;
      score += 100; // Core guaranteed +100 jackpot baseline
      let extraTier = 0;

      if (r1 === '7️⃣') {
        extraTier = 150; // Total base 250
        isMegaJackpot = true;
        headline = '7️⃣ ULTIMATE LEGEND!';
      } else if (r1 === '💎') {
        extraTier = 75; // Total base 175
        isMegaJackpot = true;
        headline = '💎 DIAMOND HEIST!';
      } else if (r1 === '💀') {
        headline = '💀 TASK FAILED SUCCESSFULLY!';
      } else {
        headline = `${r1} MEGA JACKPOT!`;
      }

      if (extraTier > 0) {
        score += extraTier;
      }

      // Apply 2x Fever Overdrive doubling on top of core jackpot
      baseAward = 100 + extraTier;
      if (multiplier === 2) {
        score += baseAward;
      }
      const totalJackpotDisplay = baseAward * multiplier;

      savedStats.jackpotsWon += 1;
      saveStats();
      lossStreak = 0;
      unlockAchievement('jackpot');

      reelDrums.forEach((drum) => drum.classList.add('reel-win'));
      setMood('jackpot');
      triggerCabinetFx('fx-shake-heavy', 540);
      synth.playJackpot(isMegaJackpot);
      showBanner(`${headline} +${totalJackpotDisplay}`, 'jackpot', 2400);

      vfx.spawnConfettiBurst(stageCenter.x, stageCenter.y - 20, isMegaJackpot ? 115 : 85);
      vfx.spawnEmojiFountain([r1, '🪙', '✨', '💰'], stageCenter.x, stageCenter.y, 28);
      vfx.spawnPopup(`+${totalJackpotDisplay} JACKPOT!`, stageCenter.x, stageCenter.y - 40, '#00ff88', 36);

      if (r1 === '💀') {
        setSass('🤯', pickRandom(SASS_LINES.skullJackpot), 'win');
      } else {
        setSass('🤑', pickRandom(SASS_LINES.jackpot), 'win');
      }

      addFeverHeat(25, isFeverSpin);
    } else {
      // 2. SECRET 3-SYMBOL COMBOS
      const uniqueSet = new Set([r1, r2, r3]);
      const isFruitSalad = uniqueSet.has('🍒') && uniqueSet.has('🍋') && uniqueSet.has('🍇');
      const isBlingRing = uniqueSet.has('🔔') && uniqueSet.has('💎') && uniqueSet.has('⭐');

      if (isFruitSalad || isBlingRing) {
        baseAward = isBlingRing ? 35 : 30;
        const total = baseAward * multiplier;
        score += total;
        lossStreak = 0;

        unlockAchievement(isBlingRing ? 'bling_ring' : 'fruit_salad');
        reelDrums.forEach((drum) => drum.classList.add('reel-pair'));
        synth.playSmallWin();

        const comboTitle = isBlingRing ? '💎 BLING RING COMBO!' : '🥗 FRUIT SALAD COMBO!';
        showBanner(`${comboTitle} +${total}`, 'win', 1900);
        vfx.spawnEmojiFountain(isBlingRing ? ['💎', '🔔', '⭐'] : ['🍒', '🍋', '🍇'], stageCenter.x, stageCenter.y, 18);
        vfx.spawnPopup(`+${total} COMBO!`, stageCenter.x, stageCenter.y - 28, '#00f5ff', 30);
        setSass('🤩', pickRandom(SASS_LINES.combo), 'win');
        addFeverHeat(20, isFeverSpin);
      } else if (r1 === r2 || r2 === r3 || r1 === r3) {
        // 3. 2-OF-A-KIND CONSOLATION PRIZES + REEL 3 BETRAYAL DRAMA
        const matchedSymbol = r1 === r2 ? r1 : r3;
        const isPremium = PREMIUM_PAIR_SYMBOLS.has(matchedSymbol);
        baseAward = isPremium ? 15 : 10;
        const total = baseAward * multiplier;
        score += total;
        lossStreak = 0;

        if (r1 === r2 && r2 !== r3) {
          // Hilarious Reel 3 Betrayal!
          isBetrayal = true;
          reelDrums[0].classList.add('reel-pair');
          reelDrums[1].classList.add('reel-pair');
          reelDrums[2].classList.add('reel-betrayal');

          const r3Center = getRectCenter(reelEls[2]);
          vfx.spawnPopup('BETRAYAL!', r3Center.x, r3Center.y - 34, '#ff3358', 28);
          vfx.spawnPopup(`+${total} PITY`, stageCenter.x, stageCenter.y + 16, '#ffd24d', 24);
          showBanner(`💔 REEL 3 BETRAYAL! (+${total} PAIR)`, 'danger', 1750);
          synth.playSadTrombone();
          setSass('💔', pickRandom(SASS_LINES.betrayal), 'danger');
          addFeverHeat(18, isFeverSpin);
        } else {
          if (r2 === r3) {
            reelDrums[1].classList.add('reel-pair');
            reelDrums[2].classList.add('reel-pair');
          } else {
            reelDrums[0].classList.add('reel-pair');
            reelDrums[2].classList.add('reel-pair');
          }

          const pairLabel = isPremium ? '✨ SHINY PAIR!' : '🪙 DIET JACKPOT!';
          synth.playSmallWin();
          showBanner(`${pairLabel} +${total}`, 'win', 1500);
          vfx.spawnPopup(`+${total}`, stageCenter.x, stageCenter.y - 26, '#ffe36e', 28);
          vfx.spawnConfettiBurst(stageCenter.x, stageCenter.y, 24);
          setSass('😏', pickRandom(SASS_LINES.pair), 'win');
          addFeverHeat(15, isFeverSpin);
        }
      } else {
        // 4. COMPLETE LOSS
        lossStreak += 1;
        if (lossStreak >= 5) {
          unlockAchievement('donor');
        }
        addFeverHeat(12, isFeverSpin);
      }
    }

    // 5. CHAOTIC GREMLIN MODIFIER BONUSES
    const chiliCount = [r1, r2, r3].filter((s) => s === '🌶️').length;
    if (modId === 'spicy' && chiliCount > 0) {
      const spicyCash = chiliCount * 15 * multiplier;
      bonusAward += spicyCash;
      score += spicyCash;
      vfx.spawnEmojiFountain(['🌶️', '🔥'], stageCenter.x, stageCenter.y, 14);
      vfx.spawnPopup(`🌶️ +${spicyCash} SPICY!`, stageCenter.x, stageCenter.y + 42, '#ff7b00', 24);
      if (baseAward === 0) {
        synth.playSmallWin();
        lossStreak = 0;
        setSass('🥵', `HOT SAUCE RESCUE! ${chiliCount}x 🌶️ saved you with +${spicyCash} credits!`, 'win');
      }
    }

    if (modId === 'cursed' && (baseAward > 0 || bonusAward > 0)) {
      const exorcism = 50 * multiplier;
      bonusAward += exorcism;
      score += exorcism;
      unlockAchievement('exorcist');
      vfx.spawnPopup(`👻 EXORCISM +${exorcism}!`, stageCenter.x, stageCenter.y - 68, '#d48aff', 26);
      setSass('✝️', `GHOST BUSTED! You won while cursed for a +${exorcism} Exorcism Bonus!`, 'win');
    }

    if (modId === 'circus' && baseAward === 0 && bonusAward === 0) {
      const clownRefund = 5;
      bonusAward += clownRefund;
      score += clownRefund;
      synth.playClownHonk();
      vfx.spawnEmojiFountain(['🤡', '🎈'], stageCenter.x, stageCenter.y, 14);
      vfx.spawnPopup('🤡 HONK! +5', stageCenter.x, stageCenter.y - 24, '#ff66c4', 28);
      showBanner('🤡 HONK-HONK! +5 PITY NOSE', 'win', 1550);
      setSass('🤡', 'HONK HONK! Here is a humiliating +5 Participation Nose refund.', 'danger');
    }

    // Plain zero-payout loss reaction
    if (baseAward === 0 && bonusAward === 0) {
      if (score <= 20 && score >= SPIN_COST) {
        setSass('😬', pickRandom(SASS_LINES.lowCredits), 'danger');
      } else {
        setSass('😒', pickRandom(SASS_LINES.loss), 'default');
      }
      if (!isBetrayal) {
        setMood(resolveIdleMood());
      }
    } else if (!isJackpot) {
      setTimeout(() => {
        if (!isSpinning) setMood(resolveIdleMood());
      }, 900);
    } else {
      setTimeout(() => {
        if (!isSpinning) setMood(resolveIdleMood());
      }, 2400);
    }
  }

  function addFeverHeat(amount, wasAlreadyFever) {
    if (wasAlreadyFever) return;
    feverHeat = Math.min(100, feverHeat + amount);

    if (feverHeat >= 100) {
      feverHeat = 0;
      feverSpinsLeft = 3;
      synth.playFeverTrigger();
      setMood('fever');
      showBanner('🔥 FEVER OVERDRIVE! 2X FOR 3 SPINS!', 'fever', 2200);
      const pos = getRectCenter(feverBar);
      vfx.spawnEmojiFountain(['🔥', '⚡', '✨'], pos.x, pos.y, 20);
      setSass('🔥', 'CABINET OVERHEATING!! FEVER OVERDRIVE ENGAGED — 2X PAYOUTS FOR 3 SPINS!', 'win');
    }
  }

  /* ========================================================================
     10. SMACK THE CABINET (PERCUSSIVE MAINTENANCE & TILT LOCKOUT)
     ======================================================================== */
  function smackCabinet() {
    if (isBailoutOpen) return;

    if (isTiltLocked) {
      setSass('🚨', 'TILT LOCKOUT STILL ACTIVE! Hands off the chrome, champ!', 'danger');
      return;
    }

    if (isSpinning) {
      synth.playCoinReject();
      setSass('😤', 'HEY! Wait until the reels stop before assaulting my chassis!', 'danger');
      return;
    }

    savedStats.totalSmacks += 1;
    saveStats();

    synth.playSmack();
    triggerCabinetFx('fx-smack', 430);

    const cabRect = cabinet.getBoundingClientRect();
    vfx.spawnSparks(cabRect.left + 26, cabRect.top + cabRect.height * 0.45, 28);

    // Raise TILT meter by 25–35%
    const tiltJump = 25 + Math.floor(Math.random() * 11);
    tiltMeter = Math.min(100, tiltMeter + tiltJump);

    if (tiltMeter >= 100) {
      triggerTiltLockout();
      return;
    }

    // 40% chance of loose +5 coin OR Lucky Jolt charge!
    const luckRoll = Math.random();
    if (luckRoll < 0.24) {
      score += 5;
      synth.playSmallWin();
      const pos = getRectCenter(smackBtn);
      vfx.spawnPopup('🪙 +5 LOOSE COIN!', pos.x + 20, pos.y - 30, '#00ff88', 24);
      vfx.spawnEmojiFountain(['🪙'], pos.x, pos.y, 8);
      setSass('😠', 'OW! You knocked a jammed +5 nickel out of my coin chute! Stop that!', 'win');
      if (score >= SPIN_COST && !isSpinning) {
        spinBtn.disabled = false;
        pullLever.disabled = false;
      }
    } else if (luckRoll < 0.48 && !luckyJoltPrimed) {
      luckyJoltPrimed = true;
      const pos = getRectCenter(smackBtn);
      vfx.spawnPopup('⚡ LUCKY JOLT!', pos.x + 25, pos.y - 30, '#ffe36e', 24);
      setSass('⚡', 'BZZZT! Percussive maintenance worked — Lucky Jolt primed for next spin!', 'cyan');
    } else {
      const smackRoasts = [
        'OW! Watch the brushed titanium, pal! Tilt sensor rising!',
        'Violence will not fix your RNG karma! Keep smacking and see what happens.',
        'CLANG! Do I look like a 1994 vending machine to you?!'
      ];
      setSass('🤬', pickRandom(smackRoasts), 'danger');
    }

    updateHUD();
  }

  function triggerTiltLockout() {
    isTiltLocked = true;
    spinBtn.disabled = true;
    pullLever.disabled = true;
    smackBtn.disabled = true;

    unlockAchievement('anger');
    synth.playTiltAlarm();
    setMood('danger');
    triggerCabinetFx('fx-shake-heavy', 550);
    showBanner('🚨 TILT! LOCKOUT (4s) 🚨', 'danger', 3800);

    // Cheeky 5-credit repair fee if they can still afford a spin after
    let fineNote = '';
    if (score >= 15) {
      score -= 5;
      fineNote = ' (-5 Chrome Repair Fee!)';
      const pos = getRectCenter(scoreDisplay);
      vfx.spawnPopup('-5 TILT FINE', pos.x, pos.y - 12, '#ff1e42', 22);
    }

    setSass('🚨', `TILT SENSOR TRIPPED! Machine frozen for 4 seconds!${fineNote}`, 'danger');
    updateHUD();

    clearTimeout(tiltUnlockTimer);
    tiltUnlockTimer = setTimeout(() => {
      isTiltLocked = false;
      tiltMeter = 0;
      smackBtn.disabled = false;
      if (score >= SPIN_COST && !isBailoutOpen) {
        spinBtn.disabled = false;
        pullLever.disabled = false;
      }
      setMood(resolveIdleMood());
      setSass('😤', 'Tilt lockout cleared. Touch my bezel again and I\'m calling arcade security.', 'default');
      updateHUD();
    }, 4000);
  }

  /* ========================================================================
     11. DESPERATE BANKRUPTCY BAILOUT & COUCH CUSHION MINI-GAME
     ======================================================================== */
  function triggerBankruptcySequence() {
    if (isBailoutOpen) return;
    isBailoutOpen = true;
    spinBtn.disabled = true;
    pullLever.disabled = true;
    setMood('danger');
    synth.playBankrupt();

    const roasts = [
      'Congratulations! You speed-ran total financial evaporation. Pick your rescue plan:',
      'Zero credits remaining. Even the cherries are embarrassed to be seen with you.',
      'Your balance hit rock bottom and started digging. Time for an emergency bailout:'
    ];
    bailoutRoast.textContent = pickRandom(roasts);
    setSass('💀', 'BANKRUPT!! Sound the sirens! Time for emergency couch archaeology!', 'danger');

    bailoutChoices.classList.remove('hidden');
    couchGameView.classList.add('hidden');
    luigiView.classList.add('hidden');
    luigiStamp.classList.remove('is-stamped');
    bailoutModal.classList.remove('hidden');
  }

  function closeBailoutAndResume(addedCredits, message, isReset = false) {
    if (isReset) {
      score = 100;
      inDebt = false;
      tiltMeter = 0;
      feverHeat = 0;
      feverSpinsLeft = 0;
      lossStreak = 0;
      luckyJoltPrimed = false;
      nextMod = 'none';
    } else {
      score += addedCredits;
    }

    isBailoutOpen = false;
    bailoutModal.classList.add('hidden');

    if (score >= SPIN_COST && !isTiltLocked) {
      spinBtn.disabled = false;
      pullLever.disabled = false;
    }

    setMood(resolveIdleMood());
    setSass('😏', message, 'win');
    updateHUD();
  }

  // Option A: Couch Cushion Rapid-Click Mini-Game
  function startCouchMiniGame() {
    bailoutChoices.classList.add('hidden');
    couchGameView.classList.remove('hidden');

    couchRunning = true;
    couchLoot = 0;
    couchClicks = 0;
    couchTimeLeft = 5.0;

    couchLootEl.textContent = '+0';
    couchTimerEl.textContent = '5.0s';
    couchFeed.textContent = 'Mash the sofa (or press SPACE) before the clock runs out!';
    couchBtn.disabled = false;
    couchBtn.focus();

    const startTs = performance.now();
    clearInterval(couchInterval);
    couchInterval = setInterval(() => {
      const elapsed = (performance.now() - startTs) / 1000;
      couchTimeLeft = Math.max(0, 5.0 - elapsed);
      couchTimerEl.textContent = `${couchTimeLeft.toFixed(1)}s`;

      if (couchTimeLeft <= 0) {
        finishCouchMiniGame();
      }
    }, 50);
  }

  function handleCouchShake() {
    if (!couchRunning) return;
    couchClicks += 1;

    // Visual alternating wobble
    couchBtn.classList.toggle('is-shaking', couchClicks % 2 === 1);
    couchBtn.classList.toggle('is-shaking-alt', couchClicks % 2 === 0);

    const roll = Math.random();
    const pos = getRectCenter(couchBtn);
    let lootDelta = 0;
    let emoji = '🪙';
    let note = '';

    if (roll < 0.56) {
      lootDelta = 5;
      emoji = '🪙';
      note = 'Found a sticky arcade token! (+5)';
    } else if (roll < 0.78) {
      lootDelta = 10;
      emoji = '💵';
      note = 'WHOA! A crumpled 1989 ten-spot! (+10)';
    } else if (roll < 0.90) {
      lootDelta = 0;
      emoji = '🍕';
      note = 'Found cold pepperoni pizza from last Tuesday... (+0)';
    } else {
      lootDelta = 0;
      emoji = '🧦';
      note = 'Just one mysterious sock and dryer lint... (+0)';
    }

    couchLoot += lootDelta;
    couchLootEl.textContent = `+${couchLoot}`;
    couchFeed.textContent = note;

    synth.playCouchPop(couchClicks);
    vfx.spawnEmojiFountain([emoji], pos.x, pos.y - 10, 3);
    if (lootDelta > 0) {
      vfx.spawnPopup(`+${lootDelta}`, pos.x + (Math.random() - 0.5) * 90, pos.y - 30, '#00ff88', 22);
    }
  }

  function finishCouchMiniGame() {
    clearInterval(couchInterval);
    couchRunning = false;
    couchBtn.disabled = true;
    couchBtn.classList.remove('is-shaking', 'is-shaking-alt');

    // Guarantee at least 50 credits so player can always play on cleanly
    const finalLoot = Math.max(50, couchLoot);
    couchLootEl.textContent = `+${finalLoot}`;
    couchFeed.textContent = `HAUL COMPLETE! Depositing +${finalLoot} credits into the hopper...`;
    synth.playSmallWin();
    unlockAchievement('couch');

    setTimeout(() => {
      const pos = getRectCenter(scoreDisplay);
      vfx.spawnPopup(`+${finalLoot} SOFA LOOT!`, pos.x, pos.y - 16, '#00ff88', 26);
      closeBailoutAndResume(
        finalLoot,
        `Couch archaeology yielded +${finalLoot} credits (plus two questionable socks). Back to spinning!`
      );
    }, 950);
  }

  // Option B: Shady Luigi's Loan Waiver
  function acceptLuigiLoan() {
    bailoutChoices.classList.add('hidden');
    luigiView.classList.remove('hidden');

    setTimeout(() => {
      luigiStamp.classList.add('is-stamped');
      synth.playStampSlam();
    }, 120);

    setTimeout(() => {
      inDebt = true;
      const pos = getRectCenter(scoreDisplay);
      vfx.spawnPopup('+100 LOAN!', pos.x, pos.y - 16, '#ffb800', 28);
      closeBailoutAndResume(
        100,
        'Luigi wired +100 credits! Reach 200 credits to clear your IN DEBT shame badge.'
      );
    }, 1250);
  }

  // Option C: Insert Fresh Quarter
  function insertFreshQuarter() {
    synth.playSmallWin();
    const pos = getRectCenter(scoreDisplay);
    vfx.spawnPopup('FRESH QUARTER!', pos.x, pos.y - 16, '#00f5ff', 26);
    closeBailoutAndResume(
      0,
      'Fresh quarter accepted! Clean slate at 100 credits. Try not to evaporate this one.',
      true
    );
  }

  /* ========================================================================
     12. PAYTABLE, LIFETIME STATS & ACHIEVEMENTS MODAL
     ======================================================================== */
  function openInfoModal() {
    lifetimeStatsEl.innerHTML =
      `<div class="stat-box"><span class="stat-box-label">HIGH SCORE</span><span class="stat-box-val">${savedStats.highScore}</span></div>` +
      `<div class="stat-box"><span class="stat-box-label">TOTAL SPINS</span><span class="stat-box-val">${savedStats.totalSpins}</span></div>` +
      `<div class="stat-box"><span class="stat-box-label">JACKPOTS</span><span class="stat-box-val">${savedStats.jackpotsWon}</span></div>` +
      `<div class="stat-box"><span class="stat-box-label">SMACKS</span><span class="stat-box-val">${savedStats.totalSmacks}</span></div>`;

    achievementsGridEl.innerHTML = ACHIEVEMENTS.map((ach) => {
      const unlocked = savedStats.unlocked.includes(ach.id);
      return (
        `<div class="ach-card ${unlocked ? 'is-unlocked' : ''}">` +
        `<span class="ach-emoji" aria-hidden="true">${ach.icon}</span>` +
        `<div><div class="ach-name">${ach.name}</div><div class="ach-desc">${ach.desc}</div></div>` +
        `</div>`
      );
    }).join('');

    infoModal.classList.remove('hidden');
  }

  function closeInfoModal() {
    infoModal.classList.add('hidden');
  }

  /* ========================================================================
     13. HARDWARE SWITCHES & EVENT LISTENERS
     ======================================================================== */
  spinBtn.addEventListener('click', spin);
  pullLever.addEventListener('click', spin);
  smackBtn.addEventListener('click', smackCabinet);

  // Impatient click detector on locked spin button
  deckCenter.addEventListener('pointerdown', () => {
    if (isSpinning) {
      setSass('🙄', pickRandom(SASS_LINES.impatientClick), 'cyan');
    }
  });

  // 25c Coin Return Easter Egg
  coinSlotBtn.addEventListener('click', () => {
    synth.playCoinReject();
    setSass('🪙', pickRandom(SASS_LINES.coinReturn), 'default');
  });

  // CRT Scanlines Rocker Toggle
  crtBtn.addEventListener('click', () => {
    const isOn = body.getAttribute('data-crt') === 'on';
    const next = !isOn;
    body.setAttribute('data-crt', next ? 'on' : 'off');
    crtBtn.classList.toggle('is-active', next);
    crtBtn.setAttribute('aria-pressed', String(next));
    synth.playCoinReject();
    setSass('📺', next ? '1989 CRT scanlines engaged! Feel the phosphor burn.' : 'CRT scanlines off. Crisp HD pixels restored.', 'cyan');
  });

  // Web Audio Synth Mute/Unmute Toggle
  sfxBtn.addEventListener('click', () => {
    const nextEnabled = !synth.enabled;
    synth.setEnabled(nextEnabled);
    sfxBtn.classList.toggle('is-active', nextEnabled);
    sfxBtn.setAttribute('aria-pressed', String(nextEnabled));
    sfxBtn.querySelector('.switch-icon').textContent = nextEnabled ? '🔊' : '🔇';
    if (nextEnabled) {
      synth.playSmallWin();
      setSass('🔊', 'Procedural 8-bit synth ONLINE! Prepare your eardrums.', 'cyan');
    } else {
      setSass('🔇', 'Audio muted. Silent disappointment mode activated.', 'default');
    }
  });

  // Modals
  paytableBtn.addEventListener('click', openInfoModal);
  closeInfoBtn.addEventListener('click', closeInfoModal);
  infoModal.addEventListener('click', (e) => {
    if (e.target === infoModal) closeInfoModal();
  });

  bailoutCouchBtn.addEventListener('click', startCouchMiniGame);
  couchBtn.addEventListener('click', handleCouchShake);
  bailoutLoanBtn.addEventListener('click', acceptLuigiLoan);
  bailoutQuarterBtn.addEventListener('click', insertFreshQuarter);

  // Keyboard Arcade Controls
  window.addEventListener('keydown', (e) => {
    if (e.repeat && !couchRunning) return;

    const key = e.key.toLowerCase();

    if (couchRunning && (e.code === 'Space' || key === 'enter')) {
      e.preventDefault();
      handleCouchShake();
      return;
    }

    if (key === 'escape' && !infoModal.classList.contains('hidden')) {
      closeInfoModal();
      return;
    }

    if (!infoModal.classList.contains('hidden') || isBailoutOpen) return;

    if (e.code === 'Space') {
      e.preventDefault();
      if (!spinBtn.disabled) {
        spinBtn.classList.add('is-pressed');
        setTimeout(() => spinBtn.classList.remove('is-pressed'), 140);
        spin();
      } else if (isSpinning) {
        setSass('🙄', pickRandom(SASS_LINES.impatientClick), 'cyan');
      }
    } else if (key === 't') {
      smackCabinet();
    } else if (key === 'c') {
      crtBtn.click();
    } else if (key === 'm') {
      sfxBtn.click();
    } else if (key === 'p') {
      openInfoModal();
    }
  });

  /* ========================================================================
     14. BOOTSTRAP INITIALIZATION
     ======================================================================== */
  loadStats();
  updateGhostSymbols(0, reelEls[0].textContent);
  updateGhostSymbols(1, reelEls[1].textContent);
  updateGhostSymbols(2, reelEls[2].textContent);
  updateHUD();

  // S.A.S.S. fills quiet moments, but never talks over a spin or an open modal.
  setInterval(() => {
    const infoIsOpen = !infoModal.classList.contains('hidden');
    if (
      document.hidden || isSpinning || isTiltLocked || isBailoutOpen || couchRunning || infoIsOpen ||
      Date.now() - sassLastSpokeAt < 18000
    ) return;

    const banter = getIdleBanter();
    setSass(banter.face, banter.text, banter.tone);
  }, 3000);
})();
