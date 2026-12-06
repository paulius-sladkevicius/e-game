/* Ežiuko šuoliai: e ar ė? */
(() => {
  'use strict';

  const $ = (s) => document.querySelector(s);
  const canvas = $('#world');
  const ctx = canvas.getContext('2d');

  // ---------- Nustatymai ----------
  const LETTERS = ['e', 'ė'];
  const LX = [0.27, 0.73];           // e – kairėje, ė – dešinėje
  const FALL_FLOORS = 2;              // kiek aukštų nukrenta suklydus
  const MAX_HEARTS = 5;
  const TIME = { 1: [10, 6], 2: [9, 5], 3: [8, 4.5] }; // [pradžioje, mažiausias] sekundėmis
  // Laiko daugiklis: mažesniems vaikams, kurie dar lėčiau skaito
  const SPEEDS = { '1': 'Įprastas', '1.5': 'Lėtas', '2': 'Labai lėtas', '0': 'Be laiko' };
  // Kas 10 teisingų žodžių ežiukas apsirengia naują kostiumą
  const COSTUME_EVERY = 10;
  const COSTUMES = [
    { id: 'hero', name: 'Superherojus', emoji: '🦸' },
    { id: 'fighter', name: 'Aukso kovotojas', emoji: '🥋', spikes: '#ffc61a' },
    { id: 'ice', name: 'Ledo princesė', emoji: '❄️' },
    { id: 'pirate', name: 'Piratas', emoji: '🏴‍☠️' },
    { id: 'wizard', name: 'Burtininkas', emoji: '🧙' },
    { id: 'ninja', name: 'Nindzė', emoji: '🥷', spikes: '#2a2833' },
    { id: 'astro', name: 'Astronautas', emoji: '🚀' },
    { id: 'bat', name: 'Nakties herojus', emoji: '🦇', spikes: '#3a3346' },
  ];
  const PRAISE = ['Puiku!', 'Šaunu!', 'Teisingai!', 'Super!', 'Valio!', 'Taip!', 'Nuostabu!'];
  const ZONES = [
    { name: 'Pieva', emoji: '🌼', sky: ['#8fd3ff', '#e3f6ff'], top: '#5cbf4a', body: '#9a6534', ground: '#6fcf55' },
    { name: 'Debesys', emoji: '☁️', sky: ['#5fa8ec', '#cfe9ff'], top: '#ffffff', body: '#a9c7e3', ground: '#6fcf55' },
    { name: 'Saulėlydis', emoji: '🌅', sky: ['#ff8a6b', '#ffd98a'], top: '#ffb347', body: '#a0522d', ground: '#6fcf55' },
    { name: 'Naktis', emoji: '🌙', sky: ['#14214d', '#3e4f92'], top: '#8b9cf0', body: '#384784', ground: '#6fcf55' },
    { name: 'Kosmosas', emoji: '🚀', sky: ['#05010f', '#2a1457'], top: '#c08cff', body: '#5b2d91', ground: '#6fcf55' },
  ];

  // ---------- Saugykla ----------
  const store = {
    get(k, d) { try { const v = localStorage.getItem('ezys.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('ezys.' + k, JSON.stringify(v)); } catch (e) { /* nieko */ } },
  };

  // ---------- Garsai ----------
  const Sound = {
    ctx: null,
    on: store.get('sound', true),
    init() {
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) this.ctx = new AC();
      }
      if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
    },
    tone(freq, dur, type = 'sine', vol = 0.15, slideTo = null, delay = 0) {
      if (!this.on || !this.ctx) return;
      const t = this.ctx.currentTime + delay;
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = type;
      o.frequency.setValueAtTime(freq, t);
      if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
      g.gain.setValueAtTime(vol, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(this.ctx.destination);
      o.start(t);
      o.stop(t + dur + 0.03);
    },
    jump() { this.tone(320, 0.2, 'square', 0.05, 760); },
    good() { this.tone(660, 0.12, 'sine', 0.16); this.tone(990, 0.2, 'sine', 0.16, null, 0.1); },
    bad() { this.tone(330, 0.3, 'sawtooth', 0.07, 110); },
    crack() { this.tone(180, 0.12, 'square', 0.07, 70); this.tone(140, 0.12, 'square', 0.06, 60, 0.08); },
    fall() { this.tone(900, 0.75, 'sine', 0.1, 140); },
    land() { this.tone(120, 0.12, 'triangle', 0.18, 60); },
    tick() { this.tone(1250, 0.05, 'square', 0.04); },
    heart() { [523, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.16, 'sine', 0.13, null, i * 0.08)); },
    costume() { [523, 659, 784, 1046, 1319].forEach((f, i) => this.tone(f, 0.18, 'triangle', 0.13, null, i * 0.07)); this.tone(1568, 0.4, 'sine', 0.1, null, 0.38); },
    streak() { [784, 988, 1175].forEach((f, i) => this.tone(f, 0.12, 'triangle', 0.12, null, i * 0.07)); },
  };

  // ---------- Žodynas ----------
  function parseEntry(entry, level) {
    const [s, tip] = entry;
    const m = s.match(/^(.*)\{(.*)\}(.*)$/);
    const pm = m[2].match(/^(.*)\(([eEėĖ])\)(.*)$/);
    return {
      id: s,
      before: m[1], after: m[3],
      pre: pm[1], letter: pm[2], post: pm[3],
      ans: pm[2].toLowerCase(),
      word: pm[1] + pm[2] + pm[3],
      tip: tip, level: level,
    };
  }
  const ALL = {};
  for (const lv of [1, 2, 3]) ALL[lv] = WORDS[lv].map((e) => parseEntry(e, lv));

  function shuffle(a) {
    for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  const speed = () => { const v = String(store.get('speed', 1)); return SPEEDS[v] ? v : '1'; };
  // rekordai saugomi atskirai kiekvienam laiko režimui (įprasto režimo raktas nepakito)
  const bestKey = (lv) => 'best' + lv + (speed() === '1' ? '' : 'x' + speed());
  const sample = (a, n) => shuffle(a.slice()).slice(0, n);

  function buildQueue(level) {
    let list;
    if (level === 1) list = ALL[1].slice();
    else if (level === 2) list = ALL[2].concat(sample(ALL[1], 30));
    else list = ALL[3].concat(sample(ALL[2], 45));
    // Žodžiai, kuriuose anksčiau klysta, atsiranda anksčiau
    const misses = store.get('misses', {});
    return list
      .map((q) => ({ q, k: Math.random() - Math.min(misses[q.id] || 0, 3) * 0.18 }))
      .sort((a, b) => a.k - b.k)
      .map((x) => x.q);
  }

  // ---------- DOM ----------
  const el = {
    hud: $('#hud'), hearts: $('#hearts'), floorNum: $('#floorNum'), bestNum: $('#bestNum'),
    card: $('#card'), timer: $('#timer'), sentence: $('#sentence'), cardMsg: $('#cardMsg'), timerFill: $('#timerFill'),
    banner: $('#banner'),
    sStart: $('#screenStart'), sHow: $('#screenHow'), sRules: $('#screenRules'),
    sFeedback: $('#screenFeedback'), sPause: $('#screenPause'), sEnd: $('#screenEnd'),
  };
  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  function show(screen) {
    for (const s of [el.sStart, el.sHow, el.sRules, el.sFeedback, el.sPause, el.sEnd]) s.classList.add('hidden');
    if (screen) screen.classList.remove('hidden');
  }
  function setPlayUI(on) {
    for (const e of [el.hud, el.card]) e.classList.toggle('hidden', !on);
    layout();
  }

  // ---------- Žaidimo būsena ----------
  const G = {
    state: 'menu', // menu | ask | anim | wait | feedback | paused | over
    level: 1, floor: 0, maxFloor: 0, hearts: MAX_HEARTS, streak: 0,
    correct: 0, answered: 0, mistakes: [],
    queue: [], q: null, timeLeft: 0, timeMax: 1, lastTick: 0, wait: 0, pausedFrom: null,
    px: 0.5, pf: 0, camF: 0, face: 1, mood: 'happy', squash: 0,
    plats: [], options: [], debris: [], particles: [], anim: null, lastQ: null,
    costume: -1, costumesWon: [], noTimer: false,
    ripples: [], press: null, askAt: 0, cardBottom: 0, hintLeft: store.get('hintLeft', 4),
  };

  // Geometrija
  let W = 0, H = 0, DPR = 1, baseY = 0, gap = 130, gapTarget = 130, S = 1, PW = 140;

  const sabProbe = document.createElement('div');
  sabProbe.style.cssText = 'position:fixed;left:0;bottom:0;width:0;height:env(safe-area-inset-bottom);visibility:hidden;pointer-events:none';
  document.body.appendChild(sabProbe);

  function layout() {
    DPR = Math.min(window.devicePixelRatio || 1, 2.5);
    const r = canvas.getBoundingClientRect();
    W = r.width; H = r.height;
    canvas.width = Math.round(W * DPR);
    canvas.height = Math.round(H * DPR);
    let cardBottom = H * 0.36;
    if (!el.card.classList.contains('hidden')) cardBottom = el.card.getBoundingClientRect().bottom - r.top;
    G.cardBottom = cardBottom;
    // ežiukas stovi arčiau apačios – platformos su raidėmis lieka nykščio zonoje
    const safeBottom = sabProbe.getBoundingClientRect().height || 0;
    baseY = H - safeBottom - Math.max(60, H * 0.09);
    el.banner.style.top = Math.round(cardBottom + 14) + 'px';
    gapTarget = Math.max(100, Math.min(190, baseY - cardBottom - 110));
    if (!gap || G.state === 'menu') gap = gapTarget;
    PW = Math.min(W * 0.42, 210);
  }
  window.addEventListener('resize', layout);
  window.addEventListener('orientationchange', () => setTimeout(layout, 200));

  // Pasaulio koordinatės
  const yOf = (f) => baseY - (f - G.camF) * gap;
  const zoneIndex = (f) => Math.min(ZONES.length - 1, Math.max(0, Math.floor(f / 10)));

  // ---------- HUD ----------
  function updateHUD() {
    el.hearts.textContent = '❤️'.repeat(Math.max(0, G.hearts)) + '🤍'.repeat(Math.max(0, MAX_HEARTS - G.hearts));
    el.floorNum.textContent = G.floor;
    el.bestNum.textContent = '🏆 ' + Math.max(store.get(bestKey(G.level), 0), G.maxFloor);
  }
  function updateTimer() {
    const k = Math.max(0, G.timeLeft / G.timeMax);
    el.timerFill.style.transform = `scaleX(${k})`;
    el.timerFill.classList.toggle('low', G.timeLeft <= 3);
  }
  function banner(text) {
    el.banner.textContent = text;
    el.banner.classList.remove('show');
    void el.banner.offsetWidth;
    el.banner.classList.add('show');
  }

  // ---------- Sakinys ----------
  function shownLetter(q, l) { return q.letter === q.letter.toUpperCase() ? l.toUpperCase() : l; }
  function renderSentence(q, filled, status) {
    const slot = filled == null
      ? '<span class="slot"></span>'
      : `<span class="slot filled ${status}">${esc(shownLetter(q, filled))}</span>`;
    el.sentence.innerHTML = `<span class="s">${esc(q.before)}<span class="word">${esc(q.pre)}${slot}${esc(q.post)}</span>${esc(q.after)}</span>`;
  }
  function wordHTML(q) {
    return `${esc(q.pre)}<span class="hl">${esc(q.letter)}</span>${esc(q.post)}`;
  }

  // ---------- Žaidimo eiga ----------
  function startGame(level) {
    Sound.init();
    G.level = level;
    G.floor = 0; G.maxFloor = 0; G.hearts = MAX_HEARTS; G.streak = 0;
    G.correct = 0; G.answered = 0; G.mistakes = [];
    G.costume = -1; G.costumesWon = [];
    G.noTimer = speed() === '0';
    el.timer.classList.toggle('hidden', G.noTimer);
    G.queue = buildQueue(level);
    G.px = 0.5; G.pf = 0; G.camF = 0; G.face = 1; G.mood = 'happy';
    G.plats = [{ x: 0.5, letter: null }];
    G.options = []; G.debris = []; G.particles = []; G.anim = null; G.lastQ = null;
    show(null);
    setPlayUI(true);
    gap = gapTarget;
    updateHUD();
    banner(ZONES[0].emoji + ' ' + ZONES[0].name);
    newQuestion();
  }

  function nextFromQueue() {
    if (G.queue.length === 0) G.queue = buildQueue(G.level);
    let q = G.queue.shift();
    if (G.lastQ && q.id === G.lastQ.id && G.queue.length) { G.queue.push(q); q = G.queue.shift(); }
    return q;
  }

  function newQuestion() {
    const q = nextFromQueue();
    G.q = q; G.lastQ = q;
    const [t0, tMin] = TIME[G.level];
    const k = G.noTimer ? 1 : Number(speed());
    G.timeMax = Math.max(tMin, t0 - G.floor * 0.1) * k;
    G.timeLeft = G.timeMax;
    G.lastTick = 0;
    G.mood = 'happy';
    G.options = LETTERS.map((l, i) => ({ x: LX[i], letter: l, floor: G.floor + 1, alpha: 0, state: 'in' }));
    renderSentence(q, null);
    el.cardMsg.textContent = '';
    el.cardMsg.className = '';
    el.card.classList.remove('pop'); void el.card.offsetWidth; el.card.classList.add('pop');
    G.askAt = performance.now();
    updateTimer();
    layout();
    G.state = 'ask';
  }

  function answer(idx) {
    if (G.state !== 'ask') return;
    Sound.init();
    const q = G.q;
    const ok = LETTERS[idx] === q.ans;
    G.state = 'anim';
    G.answered++;
    G.press = { idx, t: 0 };
    if (G.hintLeft > 0) { G.hintLeft--; store.set('hintLeft', G.hintLeft); }
    renderSentence(q, LETTERS[idx], ok ? 'good' : 'bad');
    G.face = LX[idx] >= G.px ? 1 : -1;
    Sound.jump();
    const target = G.options[idx];
    G.anim = {
      type: 'jump', t: 0, dur: 0.5, h: 0.55,
      x0: G.px, f0: G.pf, x1: target.x, f1: G.floor + 1,
      done: () => (ok ? onCorrect(idx) : onWrong(idx)),
    };
  }

  function onCorrect(idx) {
    const q = G.q;
    G.floor++;
    G.plats[G.floor] = { x: G.options[idx].x, letter: G.options[idx].letter };
    G.options.forEach((o, i) => { o.state = i === idx ? 'gone' : 'fade'; });
    G.options = G.options.filter((o) => o.state === 'fade');
    G.correct++; G.streak++;
    const prevMax = G.maxFloor;
    G.maxFloor = Math.max(G.maxFloor, G.floor);
    Sound.good();
    burst(G.px * W, -G.floor * gap - 20 * S, ['#ffd84d', '#ffffff', '#7ed957'], 14, 'star');
    // Jei šis žodis anksčiau buvo sunkus – mažiname jo „sunkumą“
    const misses = store.get('misses', {});
    if (misses[q.id]) { misses[q.id]--; if (misses[q.id] <= 0) delete misses[q.id]; store.set('misses', misses); }

    let msg = PRAISE[(Math.random() * PRAISE.length) | 0];
    if (G.streak > 0 && G.streak % 10 === 0 && G.hearts < MAX_HEARTS) {
      G.hearts++; msg = '❤️ +1 širdelė!'; Sound.heart(); banner('❤️ +1 širdelė!');
    } else if (G.streak > 0 && G.streak % 5 === 0) {
      msg = `🔥 ${G.streak} iš eilės!`; Sound.streak();
    }
    if (G.floor > prevMax && G.floor % 10 === 0) {
      const z = ZONES[zoneIndex(G.floor)];
      banner(z.emoji + ' ' + z.name + '!');
    }
    if (G.correct % COSTUME_EVERY === 0) {
      G.costume = (G.correct / COSTUME_EVERY - 1) % COSTUMES.length;
      const c = COSTUMES[G.costume];
      if (!G.costumesWon.includes(G.costume)) G.costumesWon.push(G.costume);
      const all = store.get('costumes', []);
      if (!all.includes(c.id)) { all.push(c.id); store.set('costumes', all); }
      banner(`${c.emoji} ${c.name}!`);
      msg = '✨ Naujas kostiumas!';
      Sound.costume();
      burst(G.px * W, -G.floor * gap - 24 * S, ['#ffd84d', '#ff8fab', '#7dd3fc', '#c4b5fd', '#fff'], 36, 'star');
    }
    el.cardMsg.textContent = msg;
    updateHUD();
    G.state = 'wait';
    G.wait = 0.8;
  }

  function onWrong(idx) {
    const o = G.options[idx];
    Sound.crack();
    o.state = 'gone';
    G.debris.push(...breakPlatform(o.x, G.floor + 1, o.letter));
    G.options.forEach((p) => { if (p !== o) p.state = 'fade'; });
    G.options = G.options.filter((p) => p.state === 'fade');
    el.cardMsg.textContent = 'Oi!';
    el.cardMsg.className = 'bad';
    startFall('wrong', LETTERS[idx]);
  }

  function timeout() {
    G.state = 'anim';
    G.answered++;
    Sound.bad();
    el.cardMsg.textContent = '⏰ Laikas!';
    el.cardMsg.className = 'bad';
    G.mood = 'scared';
    G.options.forEach((p) => { p.state = 'fade'; });
    if (G.floor === 0) {
      G.anim = { type: 'shake', t: 0, dur: 0.6, done: () => afterFall('timeout', null) };
      return;
    }
    G.anim = {
      type: 'shake', t: 0, dur: 0.5,
      done: () => {
        const p = G.plats[G.floor];
        Sound.crack();
        G.debris.push(...breakPlatform(p.x, G.floor, p.letter));
        G.plats.length = G.floor;
        startFall('timeout', null);
      },
    };
  }

  function startFall(reason, chosen) {
    Sound.fall();
    G.mood = 'scared';
    const from = G.pf;
    const to = Math.max(0, G.floor - FALL_FLOORS);
    const x1 = to === 0 ? Math.min(0.85, Math.max(0.15, G.px)) : G.plats[to].x;
    G.anim = {
      type: 'fall', t: 0, v: 0, from, to, x0: G.px, x1,
      done: () => {
        G.floor = to;
        G.plats.length = to + 1;
        Sound.land();
        afterFall(reason, chosen);
      },
    };
  }

  function afterFall(reason, chosen) {
    const q = G.q;
    G.mood = 'sad';
    G.hearts--;
    G.streak = 0;
    G.options = [];
    if (!G.mistakes.some((m) => m.id === q.id)) G.mistakes.push(q);
    const misses = store.get('misses', {});
    misses[q.id] = Math.min(5, (misses[q.id] || 0) + 1);
    store.set('misses', misses);
    // Suklystas žodis grįš po kelių klausimų (ir dar kartą vėliau)
    G.queue.splice(Math.min(3, G.queue.length), 0, q);
    G.queue.splice(Math.min(10, G.queue.length), 0, q);
    if (navigator.vibrate) { try { navigator.vibrate([120, 60, 120]); } catch (e) { /* nieko */ } }
    el.hearts.classList.remove('hurt'); void el.hearts.offsetWidth; el.hearts.classList.add('hurt');
    updateHUD();

    renderSentence(q, q.ans, 'good');
    $('#fbTitle').textContent = reason === 'timeout' ? '⏰ Laikas baigėsi!' : 'Oi, nukritai! 🙈';
    $('#fbWord').innerHTML = wordHTML(q);
    $('#fbChoice').innerHTML = chosen
      ? `Tu pasirinkai <span class="x">${esc(chosen)}</span>, o reikia <b>${esc(q.ans)}</b>`
      : `Reikia <b>${esc(q.ans)}</b>`;
    $('#fbSentence').innerHTML = `${esc(q.before)}<span class="word">${wordHTML(q)}</span>${esc(q.after)}`;
    $('#fbTip').textContent = '💡 ' + (TIPS[q.tip] || '');
    $('#btnNext').textContent = G.hearts > 0 ? 'Toliau ▶' : 'Baigti 🏁';
    G.state = 'feedback';
    show(el.sFeedback);
  }

  function nextAfterFeedback() {
    if (G.state !== 'feedback') return;
    show(null);
    if (G.hearts <= 0) gameOver();
    else newQuestion();
  }

  function gameOver() {
    G.state = 'over';
    const key = bestKey(G.level);
    const prev = store.get(key, 0);
    const isRecord = G.maxFloor > prev;
    if (isRecord) store.set(key, G.maxFloor);
    $('#endRecord').classList.toggle('hidden', !isRecord || G.maxFloor === 0);
    $('#endTitle').textContent = G.maxFloor >= 20 ? 'Nuostabu! 🌟' : G.maxFloor >= 10 ? 'Šauniai! 👏' : 'Žaidimas baigtas';
    $('#stFloor').textContent = G.maxFloor;
    $('#stCorrect').textContent = `${G.correct}/${G.answered}`;
    const total = store.get('costumes', []).length;
    $('#endCostumes').innerHTML = G.costumesWon.length
      ? `Kostiumai: ${G.costumesWon.map((i) => `<span title="${esc(COSTUMES[i].name)}">${COSTUMES[i].emoji}</span>`).join(' ')}<small>Iš viso surinkta: ${total} iš ${COSTUMES.length}</small>`
      : `Kas ${COSTUME_EVERY} teisingų žodžių – naujas kostiumas! 🦸<small>Iš viso surinkta: ${total} iš ${COSTUMES.length}</small>`;
    $('#stAcc').textContent = (G.answered ? Math.round((G.correct / G.answered) * 100) : 0) + '%';
    const list = $('#mistakesList');
    if (G.mistakes.length === 0) {
      list.innerHTML = '<div class="no-mistakes">Nė vienos klaidos! 🎉</div>';
    } else {
      list.innerHTML = G.mistakes.map((q) =>
        `<div class="mistake"><div class="mw">${wordHTML(q)}</div><div class="mt">${esc(TIPS[q.tip] || '')}</div></div>`
      ).join('');
    }
    setPlayUI(false);
    show(el.sEnd);
    refreshBests();
  }

  function pause() {
    if (G.state === 'menu' || G.state === 'over' || G.state === 'paused' || G.state === 'feedback') return;
    G.pausedFrom = G.state;
    G.state = 'paused';
    show(el.sPause);
  }
  function resume() {
    if (G.state !== 'paused') return;
    G.state = G.pausedFrom;
    show(null);
  }
  function toMenu() {
    G.state = 'menu';
    setPlayUI(false);
    setupDemo();
    refreshBests();
    show(el.sStart);
  }

  // ---------- Dalelės ----------
  function burst(x, wy, colors, n, type) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 80 + Math.random() * 180;
      G.particles.push({
        x, wy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 120,
        life: 0.7 + Math.random() * 0.4, t: 0, color: colors[i % colors.length],
        size: (3 + Math.random() * 4) * S, type,
      });
    }
  }
  function breakPlatform(x, floor, letter) {
    const wy = -floor * gap;
    burst(x * W, wy + 10 * S, ['#8a5a2b', '#c58b4e', '#5cbf4a'], 16, 'chip');
    return [-1, 1].map((side) => ({
      x: x * W + side * PW * 0.25, wy, vx: side * 60, vy: -80, rot: 0, vr: side * 2.5,
      half: side, letter, t: 0, floor,
    }));
  }

  // ---------- Atnaujinimas ----------
  function update(dt) {
    if (G.state === 'paused') return;

    if (G.state === 'ask' && !G.noTimer) {
      G.timeLeft -= dt;
      const sec = Math.ceil(G.timeLeft);
      if (G.timeLeft <= 3 && sec > 0 && sec !== G.lastTick) { G.lastTick = sec; Sound.tick(); }
      if (G.timeLeft <= 0) { G.timeLeft = 0; timeout(); }
      updateTimer();
    } else if (G.state === 'wait') {
      G.wait -= dt;
      if (G.wait <= 0) newQuestion();
    }

    const a = G.anim;
    if (a) {
      a.t += dt;
      if (a.type === 'jump') {
        const k = Math.min(1, a.t / a.dur);
        const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
        G.px = a.x0 + (a.x1 - a.x0) * e;
        G.pf = a.f0 + (a.f1 - a.f0) * k + a.h * 4 * k * (1 - k);
        if (k >= 1) { G.anim = null; G.pf = a.f1; G.px = a.x1; G.squash = 1; a.done(); }
      } else if (a.type === 'shake') {
        if (a.t >= a.dur) { G.anim = null; a.done(); }
      } else if (a.type === 'fall') {
        a.v += 10 * dt;
        G.pf -= a.v * dt;
        const k = a.from === a.to ? 1 : Math.min(1, (a.from - G.pf) / (a.from - a.to));
        G.px = a.x0 + (a.x1 - a.x0) * k;
        if (G.pf <= a.to) { G.pf = a.to; G.px = a.x1; G.anim = null; G.squash = 1.5; a.done(); }
      }
    }

    // Kamera
    const target = G.pf;
    const camSpeed = a && a.type === 'fall' ? 9 : 5;
    G.camF += (target - G.camF) * Math.min(1, dt * camSpeed);
    gap += (gapTarget - gap) * Math.min(1, dt * 4);
    G.squash = Math.max(0, G.squash - dt * 4);

    for (const o of G.options) {
      if (o.state === 'in') { o.alpha = Math.min(1, o.alpha + dt * 5); }
      else if (o.state === 'fade') { o.alpha = Math.max(0, o.alpha - dt * 4); }
    }
    G.options = G.options.filter((o) => !(o.state === 'fade' && o.alpha <= 0));

    for (const d of G.debris) {
      d.t += dt; d.vy += 1400 * dt; d.x += d.vx * dt; d.wy += d.vy * dt; d.rot += d.vr * dt;
    }
    G.debris = G.debris.filter((d) => d.t < 2);

    for (const p of G.particles) {
      p.t += dt; p.vy += 500 * dt; p.x += p.vx * dt; p.wy += p.vy * dt;
    }
    G.particles = G.particles.filter((p) => p.t < p.life);

    if (G.press) { G.press.t += dt; if (G.press.t > 0.35) G.press = null; }
    for (const r of G.ripples) r.t += dt;
    G.ripples = G.ripples.filter((r) => r.t < 0.45);
  }

  // ---------- Piešimas ----------
  const hexToRgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, t) => {
    const A = hexToRgb(a), B = hexToRgb(b);
    return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(',')})`;
  };
  function zoneBlend(f) {
    const i = zoneIndex(f);
    const next = Math.min(ZONES.length - 1, i + 1);
    const t = next === i ? 0 : Math.max(0, Math.min(1, (f - (10 * (i + 1) - 2)) / 2));
    return { a: ZONES[i], b: ZONES[next], t, i: i + t };
  }

  const stars = Array.from({ length: 90 }, () => ({ x: Math.random(), y: Math.random(), r: Math.random() * 1.6 + 0.4, p: Math.random() * 6 }));
  const clouds = Array.from({ length: 7 }, (_, i) => ({ x: Math.random(), f: i * 2.2 + 1 + Math.random(), s: 0.7 + Math.random() * 0.6, v: 0.004 + Math.random() * 0.01 }));

  function roundRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
  function ellipse(x, y, rx, ry, color) {
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
  }

  function drawBackground(time) {
    const z = zoneBlend(G.camF);
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, mix(z.a.sky[0], z.b.sky[0], z.t));
    g.addColorStop(1, mix(z.a.sky[1], z.b.sky[1], z.t));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    // Žvaigždės (naktis, kosmosas)
    const night = Math.max(0, Math.min(1, z.i - 2.2));
    if (night > 0) {
      for (const s of stars) {
        const y = ((s.y * H + G.camF * gap * 0.08) % H + H) % H;
        ctx.globalAlpha = night * (0.5 + 0.5 * Math.sin(time * 2 + s.p));
        ellipse(s.x * W, y, s.r, s.r, '#fff');
      }
      ctx.globalAlpha = 1;
    }
    // Mėnulis / planeta
    if (z.i > 2.6) {
      ctx.globalAlpha = Math.min(1, z.i - 2.6);
      const mx = W * 0.82, my = H * 0.22;
      if (z.i < 3.9) {
        ellipse(mx, my, 26, 26, '#fff6c9');
        ellipse(mx + 10, my - 6, 22, 22, mix(z.a.sky[0], z.b.sky[0], z.t));
      } else {
        ellipse(mx, my, 30, 30, '#ff9fd1');
        ctx.strokeStyle = '#ffd6ef'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.ellipse(mx, my, 48, 12, -0.3, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }

    // Debesys (lėtesnis paralaksas)
    const cloudAlpha = Math.max(0, 1 - Math.max(0, z.i - 2.5));
    if (cloudAlpha > 0) {
      for (const c of clouds) {
        c.x += c.v * 0.016;
        if (c.x > 1.3) c.x = -0.3;
        const loop = 16;
        let f = ((c.f - G.camF * 0.35) % loop + loop) % loop - 2;
        const y = baseY - f * gap * 0.9;
        ctx.globalAlpha = 0.75 * cloudAlpha;
        const cx = c.x * W, s = c.s * S;
        ellipse(cx, y, 34 * s, 16 * s, '#fff');
        ellipse(cx - 24 * s, y + 4 * s, 20 * s, 12 * s, '#fff');
        ellipse(cx + 26 * s, y + 3 * s, 22 * s, 13 * s, '#fff');
        ellipse(cx + 4 * s, y - 10 * s, 20 * s, 14 * s, '#fff');
      }
      ctx.globalAlpha = 1;
    }
  }

  function drawGround() {
    const y = yOf(0);
    if (y > H + 40) return;
    // kalvos
    ctx.fillStyle = '#9edc84';
    ctx.beginPath();
    ctx.moveTo(0, y + 10);
    ctx.quadraticCurveTo(W * 0.2, y - 50 * S, W * 0.45, y + 5);
    ctx.quadraticCurveTo(W * 0.72, y - 70 * S, W, y - 5);
    ctx.lineTo(W, H + 50); ctx.lineTo(0, H + 50); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#6fcf55';
    ctx.fillRect(0, y, W, Math.max(0, H - y + 50));
    ctx.fillStyle = '#58b843';
    ctx.fillRect(0, y, W, 8 * S);
    // gėlytės
    for (let i = 0; i < 9; i++) {
      const fx = ((i * 0.137 + 0.05) % 1) * W, fy = y + 22 * S + (i % 3) * 14 * S;
      ellipse(fx, fy, 4 * S, 4 * S, ['#fff', '#ffd84d', '#ff8fab'][i % 3]);
      ellipse(fx, fy, 1.6 * S, 1.6 * S, '#f59e0b');
    }
  }

  function zoneColorsFor(f) {
    const z = ZONES[zoneIndex(f)];
    return z;
  }

  function drawPlatform(cx, y, letter, f, alpha = 1, rot = 0, half = 0) {
    const z = zoneColorsFor(f);
    const ph = (letter ? 58 : 22) * S;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(cx, y);
    ctx.rotate(rot);
    if (half) {
      // nuolauža: piešiame tik pusę platformos (centras pasislinkęs per ketvirtį pločio)
      ctx.beginPath();
      const x0 = half < 0 ? -PW * 0.25 - 8 * S : -PW * 0.25;
      ctx.rect(x0, -12 * S, PW * 0.5 + 8 * S, ph + 24 * S);
      ctx.clip();
      ctx.translate(-half * PW * 0.25, 0);
    }
    // šešėlis
    ctx.fillStyle = 'rgba(0,0,0,.12)';
    roundRect(-PW / 2 + 3 * S, 5 * S, PW, ph, 12 * S); ctx.fill();
    // pagrindas
    ctx.fillStyle = z.body;
    roundRect(-PW / 2, 0, PW, ph, 12 * S); ctx.fill();
    // viršus
    ctx.fillStyle = z.top;
    roundRect(-PW / 2 - 4 * S, -5 * S, PW + 8 * S, 13 * S, 7 * S); ctx.fill();
    if (letter) {
      const isE = letter === 'e';
      const r = 24 * S;
      ellipse(0, ph / 2 + 4 * S, r, r, isE ? '#3b82f6' : '#f97316');
      ctx.fillStyle = '#fff';
      ctx.font = `900 ${42 * S}px Nunito, system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(letter, 0, ph / 2 + 1.5 * S);
    }
    ctx.restore();
  }

  function drawHedgehog(x, y, s, face, mood, squash, time, costume = G.costume) {
    const c = costume >= 0 ? COSTUMES[costume] : null;
    const breathe = G.anim ? 0 : Math.sin(time * 3) * 0.025;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(face * s * (1 + 0.16 * squash), s * (1 - 0.2 * squash + breathe));
    if (c) drawCostume(c.id, 'back', time);
    // kojos
    ellipse(-12, -3, 7, 4, '#4a2e1a');
    ellipse(11, -3, 7, 4, '#4a2e1a');
    // spygliai
    ctx.fillStyle = (c && c.spikes) || '#5b3a24';
    ctx.beginPath();
    const cx = -4, cy = -20, n = 14;
    const a0 = Math.PI * 0.9, a1 = Math.PI * 1.88;
    ctx.moveTo(cx + Math.cos(a0) * 18, cy + Math.sin(a0) * 18);
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * (i / n);
      const r = i % 2 === 0 ? 23 : 33;
      ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
    }
    ctx.lineTo(cx + 6, cy + 10);
    ctx.closePath();
    ctx.fill();
    // kūnas
    ellipse(-2, -19, 24, 17, '#a86b3c');
    if (c) drawCostume(c.id, 'mid', time);
    // veidas
    ellipse(13, -19, 13, 13, '#f3d1a6');
    ellipse(22, -15, 12, 8, '#f3d1a6');
    // ausis
    ellipse(5, -32, 5, 5, '#a86b3c');
    ellipse(5, -32, 2.5, 2.5, '#f2a6a6');
    // nosis
    ellipse(33, -16, 4.2, 3.8, '#2b1a10');
    ellipse(34, -17.5, 1.2, 1, '#fff');
    // skruostas
    ctx.globalAlpha = 0.5; ellipse(15, -12, 4, 3, '#ff8fab'); ctx.globalAlpha = 1;
    // akis
    if (mood === 'scared') {
      ellipse(17, -24, 5, 5.5, '#fff');
      ellipse(18, -24, 3, 3.5, '#1b1b1b');
    } else {
      ellipse(17, -24, 3.4, 3.8, '#1b1b1b');
      ellipse(18.2, -25.5, 1.2, 1.2, '#fff');
    }
    // antakis / burna
    ctx.strokeStyle = '#2b1a10';
    ctx.lineWidth = 1.8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    if (mood === 'sad') {
      ctx.moveTo(13, -30); ctx.lineTo(20, -31.5);
      ctx.moveTo(21, -8); ctx.quadraticCurveTo(25, -11, 29, -8);
    } else if (mood === 'scared') {
      ctx.moveTo(26, -9); ctx.arc(25, -9, 2.4, 0, Math.PI * 2);
    } else {
      ctx.moveTo(21, -10); ctx.quadraticCurveTo(25, -6, 29, -10);
    }
    ctx.stroke();
    if (c) drawCostume(c.id, 'front', time, mood);
    ctx.restore();
  }

  // ---------- Kostiumai ----------
  // Koordinatės – ežiuko vietinės: kojos ties y=0, snukis į dešinę (x>0), kūno centras (-2,-19).
  function poly(points, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    points.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)));
    ctx.closePath();
    ctx.fill();
  }
  function cape(color, time, scallop) {
    const fl = Math.sin(time * 8) * 4;
    ctx.fillStyle = color;
    ctx.beginPath();
    // apsiaustas nuo kaklo per nugarą (dengia dalį spyglių)
    ctx.moveTo(8, -31);
    ctx.quadraticCurveTo(-20, -40 + fl, -42, -30 + fl);
    ctx.quadraticCurveTo(-50, -16 + fl, -48, -2 + fl * 0.5);
    if (scallop) {
      ctx.quadraticCurveTo(-43, -8, -38, -1);
      ctx.quadraticCurveTo(-33, -7, -28, -1);
    } else {
      ctx.lineTo(-28, -1);
    }
    ctx.quadraticCurveTo(-14, -14, 6, -18);
    ctx.closePath();
    ctx.fill();
  }
  function maskEye(mood, w = 3.6, h = 3.6) {
    ellipse(17, -24.5, w, h, '#fff');
    const big = mood === 'scared' ? 1.25 : 1;
    ellipse(17.8, -24.5, 2 * big, 2.2 * big, '#111');
  }
  function textMark(t, x, y, size, color) {
    ctx.save();
    ctx.scale(G.face < 0 ? -1 : 1, 1); // raidė neapsiverčia, kai ežiukas žiūri į kairę
    ctx.fillStyle = color;
    ctx.font = `900 ${size}px Nunito, system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(t, G.face < 0 ? -x : x, y + 0.5);
    ctx.restore();
  }

  function drawCostume(id, layer, time, mood) {
    const tw = 0.5 + 0.5 * Math.sin(time * 6);
    switch (id) {
      case 'hero':
        if (layer === 'mid') cape('#e11d48', time);
        if (layer === 'front') {
          ctx.fillStyle = '#1d4ed8';
          roundRect(7, -29.5, 22, 10, 5); ctx.fill();
          poly([[8, -27], [-1, -31], [1, -24]], '#1d4ed8');
          maskEye(mood);
          ellipse(-1, -11, 7, 7, '#facc15');
          textMark('E', -1, -11, 10, '#e11d48');
        }
        break;
      case 'fighter':
        if (layer === 'back') {
          ctx.globalAlpha = 0.25 + 0.15 * tw;
          ellipse(-2, -24, 46, 44, '#ffe066');
          ctx.globalAlpha = 0.3 + 0.2 * tw;
          ellipse(-2, -22, 36, 33, '#fff3b0');
          ctx.globalAlpha = 1;
        }
        if (layer === 'mid') {
          ctx.save();
          ctx.beginPath(); ctx.ellipse(-2, -19, 24, 17, 0, 0, Math.PI * 2); ctx.clip();
          ctx.fillStyle = '#f97316'; ctx.fillRect(-30, -17, 60, 20);
          ctx.fillStyle = '#1e3a8a'; ctx.fillRect(-30, -12, 60, 4);
          ctx.restore();
        }
        if (layer === 'front') {
          ctx.strokeStyle = '#2b1a10'; ctx.lineWidth = 2; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(12, -29); ctx.lineTo(21, -28); ctx.stroke(); // ryžtingas antakis
        }
        break;
      case 'ice':
        if (layer === 'mid') {
          cape('#93c5fd', time);
          ctx.globalAlpha = 0.9;
          ctx.fillStyle = '#fff';
          for (const [sx, sy] of [[-30, -14], [-20, -22], [-38, -6]]) star(sx, sy, 2.6, 1.1);
          ctx.globalAlpha = 1;
        }
        if (layer === 'front') {
          poly([[1, -33], [3, -41], [6.5, -35.5], [10, -44], [13.5, -35.5], [17, -41], [19, -33]], '#e5e7eb');
          ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 1; ctx.stroke();
          ellipse(10, -37, 2, 2, '#38bdf8');
          ctx.fillStyle = '#fff';
          for (let i = 0; i < 3; i++) {
            const a = time * 1.5 + i * 2.1;
            ctx.globalAlpha = 0.5 + 0.5 * Math.sin(time * 4 + i);
            star(4 + Math.cos(a) * 30, -22 + Math.sin(a) * 26, 3, 1.2);
          }
          ctx.globalAlpha = 1;
        }
        break;
      case 'pirate':
        if (layer === 'front') {
          ctx.fillStyle = '#dc2626';
          ctx.beginPath();
          ctx.moveTo(-1, -29); ctx.quadraticCurveTo(12, -45, 27, -28);
          ctx.lineTo(24, -26); ctx.quadraticCurveTo(12, -35, 2, -26); ctx.closePath(); ctx.fill();
          poly([[0, -29], [-9, -33], [-7, -25]], '#dc2626');
          ellipse(9, -35, 1.3, 1.3, '#fff'); ellipse(15, -36, 1.3, 1.3, '#fff'); ellipse(20, -33, 1.3, 1.3, '#fff');
          ctx.strokeStyle = '#111'; ctx.lineWidth = 1.4;
          ctx.beginPath(); ctx.moveTo(4, -30); ctx.lineTo(27, -21); ctx.stroke();
          ellipse(17, -24.5, 4.8, 4.4, '#111');
          ellipse(6, -26, 1.8, 1.8, '#facc15'); // auskaras
        }
        break;
      case 'wizard':
        if (layer === 'front') {
          ellipse(8, -34, 16, 4, '#5b21b6');
          poly([[-3, -35], [19, -35], [2, -66]], '#7c3aed');
          ctx.fillStyle = '#facc15';
          star(8, -46, 3.4, 1.4); star(4, -56, 2.4, 1);
          ctx.strokeStyle = '#7c4a1e'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(25, -4); ctx.lineTo(40, -17); ctx.stroke();
          ctx.globalAlpha = 0.6 + 0.4 * tw;
          ctx.fillStyle = '#fde047'; star(41, -18, 5, 2);
          ctx.globalAlpha = 1;
        }
        break;
      case 'ninja':
        if (layer === 'front') {
          const fl = Math.sin(time * 9) * 3;
          ctx.fillStyle = '#dc2626';
          ctx.beginPath(); ctx.moveTo(4, -27); ctx.lineTo(-16, -35 + fl); ctx.lineTo(-13, -30 + fl); ctx.closePath(); ctx.fill();
          ctx.beginPath(); ctx.moveTo(4, -25); ctx.lineTo(-15, -23 + fl); ctx.lineTo(-11, -20 + fl); ctx.closePath(); ctx.fill();
          ctx.fillStyle = '#111827';
          roundRect(4, -31, 26, 11, 5); ctx.fill();
          ctx.fillStyle = '#dc2626'; ctx.fillRect(4, -31, 24, 2.5);
          maskEye(mood, 3.8, 2.6);
        }
        break;
      case 'astro':
        if (layer === 'back') {
          ctx.fillStyle = '#cbd5e1'; roundRect(-34, -32, 12, 22, 4); ctx.fill();
          ellipse(-28, -26, 2, 2, '#ef4444');
        }
        if (layer === 'front') {
          ctx.fillStyle = 'rgba(186,230,253,.25)';
          ctx.beginPath(); ctx.arc(13, -21, 23, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 3; ctx.stroke();
          ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.arc(13, -21, 17, -1.3, -0.5); ctx.stroke();
          ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 1.6;
          ctx.beginPath(); ctx.moveTo(13, -44); ctx.lineTo(13, -51); ctx.stroke();
          ellipse(13, -52, 2.4, 2.4, tw > 0.5 ? '#ef4444' : '#fca5a5');
        }
        break;
      case 'bat':
        if (layer === 'mid') cape('#1f1b2e', time, true);
        if (layer === 'front') {
          poly([[4, -21], [4, -32], [6.5, -41], [10, -33], [15, -33], [18.5, -41], [21, -32], [29, -27], [30, -21]], '#1f1b2e');
          maskEye(mood, 3.4, 2.3);
          ellipse(-1, -11, 7.5, 4.8, '#facc15');
          poly([[-6, -11], [-3, -13], [-1, -11.5], [1, -13], [4, -11], [-1, -9]], '#1f1b2e');
        }
        break;
    }
  }

  function draw(time) {
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    S = Math.max(0.75, Math.min(1.2, gap / 140));
    drawBackground(time);
    drawGround();

    // praeitos platformos
    for (let f = 1; f < G.plats.length; f++) {
      const p = G.plats[f];
      if (!p) continue;
      const y = yOf(f);
      if (y < -60 || y > H + 80) continue;
      let shake = 0;
      if (G.anim && G.anim.type === 'shake' && f === G.floor) shake = Math.sin(time * 60) * 3;
      drawPlatform(p.x * W + shake, y, p.letter, f);
    }
    // pasirinkimų platformos
    const asking = G.state === 'ask';
    G.options.forEach((o, i) => {
      // kol laukiama atsakymo, platformos lengvai siūbuoja – rodo, kad jas galima spausti
      const bob = asking ? Math.sin(time * 3 + i * Math.PI) * 3 * S : 0;
      const y = yOf(o.floor) + (1 - o.alpha) * 20 + bob;
      drawPlatform(o.x * W, y, o.letter, o.floor, o.alpha);
      const pressed = G.press && LETTERS[G.press.idx] === o.letter;
      if (pressed) {
        const k = G.press.t / 0.35;
        ctx.save();
        ctx.globalAlpha = (1 - k) * o.alpha;
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 6 * S;
        roundRect(o.x * W - PW / 2 - 10 * S, y - 14 * S, PW + 20 * S, 58 * S + 28 * S, 18 * S);
        ctx.stroke();
        ctx.restore();
      }
    });
    if (asking && G.hintLeft > 0 && G.options.length) {
      const hy = yOf(G.floor + 1) - 46 * S;
      ctx.save();
      ctx.globalAlpha = 0.75 + 0.25 * Math.sin(time * 5);
      ctx.fillStyle = '#2b2340';
      ctx.font = `800 ${18 * S}px Nunito, system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('👆 Bakstelk platformą', W / 2, hy);
      ctx.restore();
    }
    // nuolaužos
    const off = baseY + G.camF * gap;
    for (const d of G.debris) {
      drawPlatform(d.x, d.wy + off, d.letter, d.floor, Math.max(0, 1 - d.t / 1.5), d.rot, d.half);
    }
    // ežiukas
    let hx = G.px * W;
    if (G.anim && G.anim.type === 'shake') hx += Math.sin(time * 60) * 3;
    drawHedgehog(hx, yOf(G.pf) - 4 * S, S * 1.05, G.face, G.mood, G.squash, time);

    // dalelės
    for (const p of G.particles) {
      const a = 1 - p.t / p.life;
      ctx.globalAlpha = a;
      ctx.fillStyle = p.color;
      const y = p.wy + off;
      if (p.type === 'star') {
        star(p.x, y, p.size * 1.4, p.size * 0.6);
      } else {
        ctx.fillRect(p.x - p.size / 2, y - p.size / 2, p.size, p.size);
      }
    }
    ctx.globalAlpha = 1;
    for (const r of G.ripples) {
      const k = r.t / 0.45;
      ctx.globalAlpha = 1 - k;
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(r.x, r.y, 12 + k * 40, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
  function star(x, y, R, r) {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const rr = i % 2 ? r : R;
      ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
    }
    ctx.closePath();
    ctx.fill();
  }

  // ---------- Demo pradžios ekranui ----------
  function setupDemo() {
    G.costume = -1; G.demoN = 0;
    G.floor = 0; G.px = 0.5; G.pf = 0; G.camF = 0; G.mood = 'happy'; G.face = 1; G.anim = null;
    G.plats = [{ x: 0.5, letter: null }];
    G.options = LETTERS.map((l, i) => ({ x: LX[i], letter: l, floor: 1, alpha: 1, state: 'in' }));
    G.debris = []; G.particles = [];
  }
  let demoT = 0;
  function demoUpdate(dt) {
    demoT += dt;
    if (!G.anim && demoT > 1.6) {
      demoT = 0;
      G.anim = {
        type: 'jump', t: 0, dur: 0.55, h: 0.9, x0: G.px, f0: 0, x1: G.px, f1: 0,
        done: () => { G.face = -G.face; G.demoN = (G.demoN || 0) + 1; G.costume = Math.floor(G.demoN / 2) % (COSTUMES.length + 1) - 1; },
      };
    }
  }

  // ---------- Pagrindinis ciklas ----------
  let last = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (G.state === 'menu') demoUpdate(dt);
    update(dt);
    draw(now / 1000);
    requestAnimationFrame(loop);
  }

  // ---------- Valdymas ----------
  function press(idx) {
    // trumpa apsauga, kad ankstesnio bakstelėjimo „aidas“ neatsakytų į naują klausimą
    if (G.state !== 'ask' || performance.now() - G.askAt < 300) return;
    answer(idx);
  }
  // Visa ekrano dalis po kortele padalinta per pusę: kairė – e, dešinė – ė.
  // Taip vaikui nereikia taikytis tiksliai į platformą.
  canvas.addEventListener('pointerdown', (e) => {
    if (!e.isPrimary) return;
    e.preventDefault();
    const r = canvas.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top;
    if (G.state !== 'ask' || y < G.cardBottom) return;
    G.ripples.push({ x, y, t: 0 });
    press(x < r.width / 2 ? 0 : 1);
  });
  window.addEventListener('keydown', (e) => {
    const k = e.key;
    if (G.state === 'ask') {
      if (k === 'ArrowLeft' || k === 'e' || k === 'E') press(0);
      else if (k === 'ArrowRight' || k === 'ė' || k === 'Ė' || k === '4' || k === 'q' || k === 'Q') press(1);
      else if (k === 'Escape' || k === 'p') pause();
    } else if (G.state === 'feedback' && (k === 'Enter' || k === ' ')) {
      e.preventDefault(); nextAfterFeedback();
    } else if (G.state === 'paused' && (k === 'Escape' || k === 'p' || k === 'Enter')) {
      resume();
    }
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
  document.addEventListener('contextmenu', (e) => e.preventDefault());
  document.addEventListener('dblclick', (e) => e.preventDefault());

  document.querySelectorAll('.level-btn').forEach((b) =>
    b.addEventListener('click', () => startGame(Number(b.dataset.level))));
  $('#btnRules').addEventListener('click', () => show(el.sRules));
  $('#btnHow').addEventListener('click', () => show(el.sHow));
  document.querySelectorAll('.close-btn').forEach((b) => b.addEventListener('click', () => show(el.sStart)));
  $('#btnNext').addEventListener('click', nextAfterFeedback);
  $('#btnPause').addEventListener('click', pause);
  $('#btnResume').addEventListener('click', resume);
  $('#btnQuit').addEventListener('click', toMenu);
  $('#btnAgain').addEventListener('click', () => startGame(G.level));
  $('#btnHome').addEventListener('click', toMenu);
  const btnSound = $('#btnSound');
  const paintSound = () => { btnSound.textContent = Sound.on ? '🔊' : '🔇'; };
  btnSound.addEventListener('click', () => {
    Sound.on = !Sound.on; store.set('sound', Sound.on); paintSound(); Sound.init(); Sound.good();
  });

  document.querySelectorAll('.seg button').forEach((b) => b.addEventListener('click', () => {
    store.set('speed', Number(b.dataset.speed));
    refreshBests();
  }));

  function refreshBests() {
    for (const lv of [1, 2, 3]) $('#best' + lv).textContent = '🏆 ' + store.get(bestKey(lv), 0);
    const sp = speed();
    document.querySelectorAll('.seg button').forEach((b) => b.classList.toggle('on', b.dataset.speed === sp));
    // mygtukuose rodomas laikas lengvame lygyje (kituose lygiuose – šiek tiek mažiau)
    document.querySelectorAll('.seg button').forEach((b) => {
      if (b.dataset.speed === '0') return;
      b.querySelector('.sp-t').textContent = String(TIME[1][0] * Number(b.dataset.speed)).replace('.', ',') + ' s';
    });
  }

  // Taisyklių sąrašas
  $('#rulesList').innerHTML = Object.keys(TIP_TITLES).map((k) =>
    `<div class="rule"><b>${esc(TIP_TITLES[k])}</b><span>${esc(TIPS[k])}</span></div>`).join('');

  // ---------- Paleidimas ----------
  paintSound();
  refreshBests();
  layout();
  setupDemo();
  requestAnimationFrame(loop);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(layout);
})();
