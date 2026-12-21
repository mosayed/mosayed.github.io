(function () {
  'use strict';

  const API = 'https://kpktjlmvbrwfpmvmlgir.supabase.co/functions/v1/api';
  const app = document.getElementById('app');
  const S = { token: null, me: null, family: null, members: [], posts: [], tab: 'home', game: null, admin: null, playing: null, loaded: false };

  // ---------- small helpers ----------
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const mem = (id) => S.members.find((m) => m.id === id);
  const post = (id) => S.posts.find((p) => p.id === id);
  const kids = () => S.members.filter((m) => m.role === 'child');
  const elders = () => S.members.filter((m) => m.role === 'elder');
  const parentM = () => S.members.find((m) => m.role === 'parent');
  const heard = (p) => (p.heard_by || []).includes(S.me.id);
  const isAr = () => S.me && S.me.role === 'elder';
  const B = () => (parentM() && parentM().title) || 'Baba';
  const picByKey = (k) => (window.PICTURES || []).find((x) => x.key === k);
  const pictureKey = (p) => p.picture || (p.parent_id && post(p.parent_id) && post(p.parent_id).picture) || null;
  const imageUrl = (p) => p.image_url || (p.parent_id && post(p.parent_id) && post(p.parent_id).image_url) || null;
  const answersTo = (p) => S.posts.filter((a) => a.kind === 'word' && a.parent_id === p.id);
  function parseBody(p) {
    if (!p || !p.body) return {};
    try { const o = JSON.parse(p.body); return o && typeof o === 'object' ? o : { text: p.body }; } catch (e) { return { text: p.body }; }
  }
  const fillB = (s) => String(s || '').replace(/\{B\}/g, B());
  function timeAgo(ts) {
    const s = (Date.now() - new Date(ts).getTime()) / 1000;
    const ar = isAr();
    if (s < 60) return ar ? 'الآن' : 'just now';
    const m = Math.floor(s / 60), h = Math.floor(m / 60), d = Math.floor(h / 24);
    if (ar) return d ? `قبل ${d} يوم` : h ? `قبل ${h} ساعة` : `قبل ${m} دقيقة`;
    return d ? `${d}d ago` : h ? `${h}h ago` : `${m}m ago`;
  }
  function store(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(k)); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } }

  // ---------- icons ----------
  const ic = (p, s = 24, c = 'currentColor', w = 2.2) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const I = {
    play: (s = 20, c = '#fff') => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4l13 8-13 8z" fill="${c}"/></svg>`,
    pause: (s = 20, c = '#fff') => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1" fill="${c}"/><rect x="14" y="5" width="4" height="14" rx="1" fill="${c}"/></svg>`,
    mic: (s = 24, c = '#fff') => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3" fill="${c}"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>`,
    stop: (s = 40) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2" fill="#fff"/></svg>`,
    star: (s = 18) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l3 7 7 .6-5.4 4.7 1.7 7.2L12 17.8 5.7 21.5l1.7-7.2L2 9.6 9 9z" fill="#E3A21A"/></svg>`,
    home: (s) => ic('<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>', s),
    ask: (s) => ic('<path d="M21 12a8 8 0 0 1-11.6 7.1L4 21l1.9-5.4A8 8 0 1 1 21 12z"/><path d="M10 9.5a2 2 0 1 1 3 1.7c-.7.4-1 .9-1 1.6M12 15.5v.01"/>', s),
    game: (s) => ic('<rect x="2" y="7" width="20" height="11" rx="5"/><path d="M7 11v3M5.5 12.5h3M15 12h.01M18 13.5h.01"/>', s),
    files: (s) => ic('<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>', s),
    family: (s) => ic('<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><circle cx="17.5" cy="9.5" r="2.5"/><path d="M16 14.6a5 5 0 0 1 6 4.9"/>', s),
    list: (s) => ic('<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>', s),
    photo: (s) => ic('<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/>', s),
    speaker: (s = 22, c = 'currentColor') => ic('<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/>', s, c),
    heart: (s = 22, c = '#B23A3A') => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-8-5.2-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.8-8 11-8 11z" fill="${c}"/></svg>`,
    redo: (s) => ic('<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>', s),
    copy: (s) => ic('<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/>', s),
    back: (s) => ic('<path d="M19 12H5M11 6l-6 6 6 6"/>', s),
    next: (s, c) => ic('<path d="M5 12h14M13 6l6 6-6 6"/>', s, c),
    check: (s, c) => ic('<path d="M20 6L9 17l-5-5"/>', s, c),
    search: (s, c) => ic('<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>', s, c),
    send: (s, c) => ic('<path d="M22 2L11 13M22 2l-7 20-4-9-9-4z"/>', s, c),
    trash: (s) => ic('<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/>', s),
    swap: (s) => ic('<path d="M7 4L3 8l4 4M3 8h14M17 12l4 4-4 4M21 16H7"/>', s),
    plus: (s, c) => ic('<path d="M12 5v14M5 12h14"/>', s, c),
  };

  function avatar(m, size = 48, badge = 0) {
    if (!m) return '';
    const letter = esc((isAr() && m.title ? m.title : m.name || '?').trim().charAt(0).toUpperCase());
    return `<div class="avatar" style="width:${size}px;height:${size}px;background:${esc(m.color || '#1D4E89')};font-size:${Math.round(size * 0.45)}px">${letter}${badge ? `<span class="badge">${badge}</span>` : ''}</div>`;
  }
  function picBox(key, size) {
    const x = picByKey(key);
    if (!x) return '';
    return `<div class="pic" style="width:${size}px;height:${size}px"><svg viewBox="0 0 64 64" role="img" aria-label="${esc(x.en)}">${x.svg}</svg></div>`;
  }
  function playBtn(p, cls = '', label = '') {
    if (!p || !p.audio_url) return '';
    const on = S.playing === p.id;
    const light = cls.includes('light');
    return `<button class="play ${cls} ${on ? 'playing' : ''}" data-act="play" data-id="${p.id}" aria-label="${esc(label || (isAr() ? 'استمع' : 'Play'))}">${on ? I.pause(cls.includes('big') ? 30 : 20, light ? '#1D4E89' : '#fff') : I.play(cls.includes('big') ? 30 : 20, light ? '#1D4E89' : '#fff')}</button>`;
  }
  function elderName(m) { return m ? (isAr() ? (m.title || m.name) : m.name) : ''; }

  // ---------- network ----------
  async function api(action, data = {}, files = null) {
    let opts;
    if (files) {
      const fd = new FormData();
      fd.append('action', action);
      for (const [k, v] of Object.entries(data)) if (v !== null && v !== undefined) fd.append(k, typeof v === 'object' ? JSON.stringify(v) : String(v));
      for (const [k, f] of Object.entries(files)) if (f) fd.append(k, f.blob, f.name);
      opts = { method: 'POST', headers: { 'x-member-token': S.token }, body: fd };
    } else {
      opts = { method: 'POST', headers: { 'content-type': 'application/json', 'x-member-token': S.token }, body: JSON.stringify(Object.assign({ action }, data)) };
    }
    const r = await fetch(API, opts);
    const j = await r.json().catch(() => ({ error: 'bad_response' }));
    if (!r.ok) { const e = new Error(j.error || 'error'); e.status = r.status; throw e; }
    return j;
  }

  let busyEl = null;
  function busy(msg) {
    unbusy();
    busyEl = document.createElement('div');
    busyEl.className = 'toast';
    busyEl.innerHTML = `<span class="row" style="justify-content:center"><span class="spin"></span>${esc(msg)}</span>`;
    document.body.appendChild(busyEl);
  }
  function unbusy() { if (busyEl) { busyEl.remove(); busyEl = null; } }
  function toast(msg, ms = 2600) {
    const t = document.createElement('div');
    t.className = 'toast';
    t.textContent = msg;
    document.body.appendChild(t);
    setTimeout(() => t.remove(), ms);
  }

  async function sendPost(data, files) {
    const ar = isAr();
    busy(ar ? 'جارٍ الإرسال…' : 'Sending…');
    for (let i = 0; i < 3; i++) {
      try {
        if (data.body && typeof data.body === 'object') data.body = JSON.stringify(data.body);
        const r = await api('post', data, files || {});
        unbusy();
        await refresh();
        return r;
      } catch (e) {
        if (e.status && e.status < 500) { unbusy(); toast(ar ? 'تعذّر الإرسال' : "Couldn't send: " + e.message); throw e; }
        if (i === 2) { unbusy(); toast(ar ? 'تعذّر الإرسال. تأكد من الإنترنت وحاول مرة أخرى.' : "Couldn't send. Check the internet and try again."); throw e; }
        await sleep(1500 * (i + 1));
      }
    }
  }

  async function refresh() {
    const f = await api('feed');
    S.posts = f.posts || [];
    render();
  }

  // ---------- audio playback ----------
  const AU = new Audio();
  AU.preload = 'none';
  function playPost(id, onEnd) {
    const p = post(id);
    if (!p || !p.audio_url) return;
    if (S.playing === id && !AU.paused) { AU.pause(); S.playing = null; updatePlayButtons(); return; }
    AU.src = p.audio_url;
    S.playing = id;
    AU.onended = () => { S.playing = null; if (onEnd) onEnd(); render(); };
    AU.play().catch(() => { S.playing = null; updatePlayButtons(); toast(isAr() ? 'تعذّر التشغيل' : "Couldn't play"); });
    updatePlayButtons();
    if (!heard(p)) {
      p.heard_by = (p.heard_by || []).concat(S.me.id);
      api('listen', { post_id: id }).catch(() => {});
    }
  }
  function updatePlayButtons() {
    document.querySelectorAll('[data-act="play"]').forEach((b) => {
      const on = b.dataset.id === S.playing;
      const big = b.classList.contains('big');
      const light = b.classList.contains('light');
      b.classList.toggle('playing', on);
      b.innerHTML = on ? I.pause(big ? 30 : 20, light ? '#1D4E89' : '#fff') : I.play(big ? 30 : 20, light ? '#1D4E89' : '#fff');
    });
  }

  function speak(text) {
    try {
      if (!('speechSynthesis' in window)) return;
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'en-GB';
      u.rate = 0.95;
      u.pitch = 1.1;
      speechSynthesis.speak(u);
    } catch (e) { /* no voice */ }
  }

  function confetti() {
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const c = document.createElement('div');
    c.className = 'confetti';
    const cols = ['#1D4E89', '#E3A21A', '#2F7D4F', '#A8561A', '#B23A3A', '#8DB3DD'];
    for (let i = 0; i < 40; i++) {
      const s = document.createElement('i');
      s.style.left = Math.random() * 100 + 'vw';
      s.style.background = cols[i % cols.length];
      s.style.animationDelay = Math.random() * 0.4 + 's';
      s.style.animationDuration = 1.2 + Math.random() * 0.9 + 's';
      c.appendChild(s);
    }
    document.body.appendChild(c);
    setTimeout(() => c.remove(), 2600);
  }

  // ---------- recording (WAV, works on Android and iPhone) ----------
  const Rec = { ctx: null, stream: null, node: null, src: null, chunks: [], peak: 0, level: 0, rate: 44100, start: 0 };
  async function recStart() {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    const ctx = new Ctx();
    const resumed = ctx.resume ? ctx.resume().catch(() => {}) : null;
    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 } });
    } catch (e) { try { ctx.close(); } catch (x) {} throw e; }
    await resumed;
    if (ctx.state === 'suspended') await ctx.resume().catch(() => {});
    const src = ctx.createMediaStreamSource(stream);
    const node = ctx.createScriptProcessor(4096, 1, 1);
    Rec.chunks = []; Rec.peak = 0; Rec.level = 0; Rec.rate = ctx.sampleRate;
    node.onaudioprocess = (e) => {
      const d = e.inputBuffer.getChannelData(0);
      Rec.chunks.push(new Float32Array(d));
      let m = 0;
      for (let i = 0; i < d.length; i += 8) { const a = Math.abs(d[i]); if (a > m) m = a; }
      Rec.level = m;
      if (m > Rec.peak) Rec.peak = m;
    };
    src.connect(node);
    node.connect(ctx.destination);
    Object.assign(Rec, { ctx, stream, node, src, start: Date.now() });
  }
  function recCleanup() {
    try { Rec.node && Rec.node.disconnect(); } catch (e) {}
    try { Rec.src && Rec.src.disconnect(); } catch (e) {}
    try { Rec.stream && Rec.stream.getTracks().forEach((t) => t.stop()); } catch (e) {}
    try { Rec.ctx && Rec.ctx.close(); } catch (e) {}
    Rec.node = Rec.src = Rec.stream = Rec.ctx = null;
  }
  function recStop() {
    const ms = Date.now() - Rec.start;
    const inRate = Rec.rate;
    recCleanup();
    let len = 0;
    for (const c of Rec.chunks) len += c.length;
    const data = new Float32Array(len);
    let o = 0;
    for (const c of Rec.chunks) { data.set(c, o); o += c.length; }
    Rec.chunks = [];
    const outRate = inRate >= 22050 ? 22050 : inRate;
    const ratio = inRate / outRate;
    const outLen = Math.max(1, Math.floor(len / ratio));
    const pcm = new Int16Array(outLen);
    let clipped = 0;
    for (let i = 0; i < outLen; i++) {
      const s = Math.floor(i * ratio), e = Math.min(len, Math.max(s + 1, Math.floor((i + 1) * ratio)));
      let sum = 0;
      for (let j = s; j < e; j++) sum += data[j];
      let v = sum / (e - s);
      if (Math.abs(v) > 0.98) clipped++;
      v = Math.max(-1, Math.min(1, v));
      pcm[i] = v < 0 ? v * 0x8000 : v * 0x7fff;
    }
    const buf = new ArrayBuffer(44 + pcm.length * 2);
    const dv = new DataView(buf);
    const w = (off, str) => { for (let i = 0; i < str.length; i++) dv.setUint8(off + i, str.charCodeAt(i)); };
    w(0, 'RIFF'); dv.setUint32(4, 36 + pcm.length * 2, true); w(8, 'WAVE'); w(12, 'fmt ');
    dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, 1, true);
    dv.setUint32(24, outRate, true); dv.setUint32(28, outRate * 2, true); dv.setUint16(32, 2, true); dv.setUint16(34, 16, true);
    w(36, 'data'); dv.setUint32(40, pcm.length * 2, true);
    new Int16Array(buf, 44).set(pcm);
    return { blob: new Blob([buf], { type: 'audio/wav' }), ms, peak: Rec.peak, clipRatio: clipped / outLen };
  }

  async function shrinkImage(file) {
    try {
      const img = await createImageBitmap(file);
      const max = 1280;
      const sc = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * sc);
      c.height = Math.round(img.height * sc);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      return await new Promise((r) => c.toBlob((b) => r(b || file), 'image/jpeg', 0.82));
    } catch (e) { return file; }
  }

  // ---------- sheets ----------
  function openSheet(html, onClick) {
    const bg = document.createElement('div');
    bg.className = 'sheet-bg';
    bg.innerHTML = `<div class="sheet" role="dialog" aria-modal="true">${html}</div>`;
    document.body.appendChild(bg);
    const close = () => bg.remove();
    bg.addEventListener('click', (e) => {
      if (e.target === bg) { onClick && onClick('cancel', {}, close); close(); return; }
      const t = e.target.closest('[data-s]');
      if (t) onClick && onClick(t.dataset.s, t.dataset, close, t);
    });
    return { el: bg, close };
  }

  function openRecorder(o) {
    const ar = o.lang === 'ar';
    const T = ar
      ? { tap: 'اضغط وتكلّم', stop: 'اضغط عند الانتهاء', listen: 'استمع لتسجيلك', redo: 'أعد التسجيل', send: o.sendLabel || 'أرسل', cancel: 'إلغاء', photo: 'أضف صورة (اختياري)', quiet: 'الصوت منخفض جداً. اقترب من الهاتف وأعد المحاولة.', loud: 'الصوت عالٍ جداً. أبعد الهاتف قليلاً.', nomic: 'لم نستطع استخدام الميكروفون. اسمح للمتصفح باستخدامه ثم حاول مرة أخرى.', short: 'التسجيل قصير جداً.' }
      : { tap: 'Tap and talk', stop: 'Tap when you finish', listen: 'Hear yourself', redo: 'Record again', send: o.sendLabel || 'Send', cancel: 'Cancel', photo: 'Add a photo (optional)', quiet: "We can hardly hear you. Hold the phone closer and try again.", loud: 'Too loud! Hold the phone a bit further away.', nomic: "We couldn't use the microphone. Allow it in your browser, then try again.", short: 'That was too short.' };
    const max = o.max || 180;
    return new Promise((resolve) => {
      let state = 'idle', timer = null, result = null, photo = null, previewUrl = null;
      const prev = new Audio();
      const sh = openSheet(`
        <div class="row between"><div class="h2">${esc(o.title || '')}</div><button class="btn ghost" data-s="cancel" style="min-height:44px">${T.cancel}</button></div>
        ${o.top || ''}
        ${o.hint ? `<p class="muted" style="margin:0;font-size:${ar ? 18 : 15}px;font-weight:700">${esc(o.hint)}</p>` : ''}
        <button class="mic" data-s="mic" aria-label="${T.tap}">${I.mic(54)}</button>
        <div class="timer" data-r="timer">0:00</div>
        <div class="meter"><div data-r="meter"></div></div>
        <p class="center" data-r="status" style="margin:0;font-weight:800;font-size:${ar ? 20 : 17}px">${T.tap}</p>
        <div data-r="warn" class="center" style="color:#B23A3A;font-weight:700"></div>
        <div data-r="after" class="col" style="display:none">
          <button class="btn ghost block" data-s="listen">${I.speaker(22)} ${T.listen}</button>
          ${o.allowPhoto ? `<label class="btn ghost block" style="cursor:pointer">${I.photo(22)} <span data-r="photolabel">${T.photo}</span><input type="file" accept="image/*" data-r="photo" style="display:none"></label><img data-r="photoprev" class="photo" style="display:none" alt="">` : ''}
          <div class="grid2">
            <button class="btn ghost" data-s="redo">${I.redo(20)} ${T.redo}</button>
            <button class="btn primary" data-s="send">${I.send(20, '#fff')} ${T.send}</button>
          </div>
        </div>`, async (act, ds, close) => {
        if (act === 'cancel') { clearInterval(timer); if (state === 'rec') recCleanup(); prev.pause(); close(); resolve(null); }
        if (act === 'mic') {
          if (state === 'idle') {
            try { await recStart(); } catch (e) { q('warn').textContent = T.nomic; return; }
            state = 'rec';
            q('warn').textContent = '';
            sh.el.querySelector('.mic').classList.add('rec');
            sh.el.querySelector('.mic').innerHTML = I.stop(46);
            q('status').textContent = T.stop;
            timer = setInterval(() => {
              const s = Math.floor((Date.now() - Rec.start) / 1000);
              q('timer').textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
              q('meter').style.width = Math.min(100, Rec.level * 160) + '%';
              if (s >= max) stop();
            }, 100);
          } else if (state === 'rec') stop();
        }
        if (act === 'listen' && result) { if (!previewUrl) previewUrl = URL.createObjectURL(result.blob); prev.src = previewUrl; prev.play().catch(() => {}); }
        if (act === 'redo') { prev.pause(); result = null; state = 'idle'; q('after').style.display = 'none'; sh.el.querySelector('.mic').style.display = ''; q('status').textContent = T.tap; q('timer').textContent = '0:00'; q('warn').textContent = ''; }
        if (act === 'send' && result) { prev.pause(); close(); resolve({ blob: result.blob, ms: result.ms, photo }); }
      });
      function q(n) { return sh.el.querySelector(`[data-r="${n}"]`); }
      function stop() {
        clearInterval(timer);
        result = recStop();
        previewUrl = null;
        state = 'done';
        const mic = sh.el.querySelector('.mic');
        mic.classList.remove('rec');
        mic.innerHTML = I.mic(54);
        mic.style.display = 'none';
        q('meter').style.width = '0';
        q('status').textContent = '';
        if (result.ms < 700) { q('warn').textContent = T.short; result = null; state = 'idle'; mic.style.display = ''; q('status').textContent = T.tap; return; }
        if (result.peak < 0.03) q('warn').textContent = T.quiet;
        else if (result.clipRatio > 0.01) q('warn').textContent = T.loud;
        q('after').style.display = 'flex';
      }
      const fileIn = sh.el.querySelector('[data-r="photo"]');
      if (fileIn) fileIn.addEventListener('change', async () => {
        const f = fileIn.files && fileIn.files[0];
        if (!f) return;
        const b = await shrinkImage(f);
        photo = { blob: b, name: 'photo.jpg' };
        const im = q('photoprev');
        im.src = URL.createObjectURL(b);
        im.style.display = 'block';
        q('photolabel').textContent = ar ? 'تغيير الصورة' : 'Change photo';
      });
    });
  }

  // ---------- question flows ----------
  async function chooseElder(lang, big) {
    const es = elders();
    if (es.length === 0) { toast(lang === 'ar' ? 'لا يوجد أجداد في العائلة بعد' : 'No grandparents in the family yet'); return undefined; }
    if (es.length === 1) return es[0].id;
    return new Promise((resolve) => {
      const size = big ? 96 : 56;
      openSheet(`<div class="h2">${big ? 'Who do you want to ask?' : 'Who do you want to ask?'}</div>
        <div class="${big ? 'grid2' : 'col'}">
          ${es.map((e) => `<button class="${big ? 'kid-elder card' : 'listitem'}" data-s="pick" data-id="${e.id}">${avatar(e, size)}<span>${esc(e.name)}</span></button>`).join('')}
          <button class="${big ? 'kid-elder card' : 'listitem'}" data-s="pick" data-id="">${big ? `<div class="row" style="gap:0">${es.slice(0, 2).map((e) => avatar(e, 60)).join('')}</div>` : `<div class="row" style="gap:0">${es.slice(0, 2).map((e) => avatar(e, 36)).join('')}</div>`}<span>Everyone</span></button>
        </div>`, (act, ds, close) => {
        if (act === 'pick') { close(); resolve(ds.id || null); }
        if (act === 'cancel') resolve(undefined);
      });
    });
  }

  async function askQuestion(body, picture) {
    const young = S.me.level === 'young';
    const to = await chooseElder('en', young);
    if (to === undefined) return;
    let rec = null;
    if (!young) {
      const want = await new Promise((resolve) => {
        openSheet(`<div class="h2">Ask in your own voice?</div>
          <p class="muted" style="margin:0">Grandma and Grandpa love hearing you. You can ask in English or Arabic.</p>
          <button class="btn primary big block" data-s="rec">${I.mic(24)} Record my question</button>
          <button class="btn ghost block" data-s="skip">Just send it</button>`, (act, ds, close) => {
          if (act === 'rec') { close(); resolve('rec'); }
          if (act === 'skip') { close(); resolve('skip'); }
          if (act === 'cancel') resolve(null);
        });
      });
      if (!want) return;
      if (want === 'rec') {
        rec = await openRecorder({ lang: 'en', title: 'Ask your question', hint: body.en, max: 60 });
        if (!rec) return;
      }
    }
    await sendPost({ kind: 'question', to_member_id: to, picture: picture || null, body, duration_ms: rec ? rec.ms : null }, rec ? { audio: { blob: rec.blob, name: 'q.wav' } } : null);
    confetti();
    const who = to ? mem(to).name : 'everyone';
    if (young) speak(`Sent! ${who} will answer soon.`);
    toast(`Sent to ${who}!`);
  }

  async function sayBack(word) {
    const e = mem(word.author_id);
    const young = S.me.level === 'young';
    const top = `<div class="row">${playBtn(word, 'big', 'Hear it again')}<div class="grow"><div style="font-weight:800">${esc(e ? e.name : '')}'s word</div><div class="muted small">Listen as many times as you like</div></div>${pictureKey(word) ? picBox(pictureKey(word), 64) : ''}</div>`;
    if (young) speak('Your turn! Tap the button and say it.');
    const r = await openRecorder({ lang: 'en', title: `Say it to ${e ? e.name : 'Grandma'}`, hint: young ? '' : 'Use their word. They will hear you and send something back.', top, max: 60 });
    if (!r) return;
    await sendPost({ kind: 'reply', parent_id: word.id, to_member_id: word.author_id, duration_ms: r.ms }, { audio: { blob: r.blob, name: 'reply.wav' } });
    confetti();
    if (young) speak(`Great! ${e ? e.name : 'Grandma'} will hear you!`);
    toast(`Sent to ${e ? e.name : 'Grandma'}!`);
  }

  // ---------- elder view (Arabic) ----------
  function elderTodo() {
    const me = S.me;
    const qs = S.posts.filter((p) => (p.kind === 'question' || p.kind === 'photo') && (!p.to_member_id || p.to_member_id === me.id) && !S.posts.some((a) => a.kind === 'word' && a.parent_id === p.id && a.author_id === me.id));
    const replies = S.posts.filter((p) => p.kind === 'reply' && post(p.parent_id) && post(p.parent_id).author_id === me.id && !S.posts.some((r) => r.kind === 'reaction' && r.parent_id === p.id && r.author_id === me.id));
    return qs.concat(replies).sort((a, b) => (a.created_at < b.created_at ? -1 : 1));
  }

  function elderCard(p) {
    const who = mem(p.author_id);
    const b = parseBody(p);
    if (p.kind === 'reply') {
      const orig = post(p.parent_id);
      return `<div class="card col">
        <div class="row">${avatar(who, 48)}<div class="grow"><div class="h2">${esc(who ? who.name : '')} قال كلمتك</div><div class="muted small">${timeAgo(p.created_at)}</div></div></div>
        <div class="row">${playBtn(p, 'big', 'استمع إليه')}<div class="grow" style="font-size:18px;font-weight:700">استمع إلى ${esc(who ? who.name : '')}</div>${pictureKey(p) ? picBox(pictureKey(p), 64) : ''}</div>
        ${orig && orig.audio_url ? `<div class="row muted">${playBtn(orig, 'light', 'كلمتك')}<span style="font-size:16px">كلمتك الأصلية</span></div>` : ''}
        <div class="grid3">
          <button class="btn sand" style="flex-direction:column;min-height:92px;gap:4px" data-act="react" data-r="well_done" data-id="${p.id}">${I.star(30)}<span>أحسنت!</span></button>
          <button class="btn sand" style="flex-direction:column;min-height:92px;gap:4px" data-act="react" data-r="say_with_me" data-id="${p.id}">${I.mic(30, '#A8561A')}<span>قلها معي</span></button>
          <button class="btn sand" style="flex-direction:column;min-height:92px;gap:4px" data-act="react" data-r="love" data-id="${p.id}">${I.heart(30)}<span>رسالة صوتية</span></button>
        </div>
      </div>`;
    }
    if (p.kind === 'photo') {
      return `<div class="card col">
        <div class="row">${avatar(who, 48)}<div class="grow"><div class="h2">${esc(who ? who.name : '')} أرسل صورة</div><div class="muted small">${timeAgo(p.created_at)}</div></div></div>
        ${p.image_url ? `<img class="photo" src="${esc(p.image_url)}" alt="">` : ''}
        <div class="q-ar">${esc(b.ar || 'احكِ للأحفاد عن هذه الصورة')}</div>
        <p class="muted" style="margin:0;font-size:18px">احكِ بالنوبية، ثم قل المعنى بالعربي</p>
        <button class="btn ochre big block" data-act="elder-answer" data-id="${p.id}">${I.mic(26)} احكِ عنها</button>
      </div>`;
    }
    const isWord = b.t === 'picture' || b.t === 'phrase';
    return `<div class="card col">
      <div class="row">${avatar(who, 48)}<div class="grow"><div class="h2">${esc(who ? who.name : '')} يسأل${p.to_member_id ? '' : ' الجميع'}:</div><div class="muted small">${timeAgo(p.created_at)}</div></div></div>
      ${b.ar ? `<div class="q-ar">${esc(b.ar)}</div>` : ''}
      ${pictureKey(p) ? `<div class="row" style="justify-content:center">${picBox(pictureKey(p), 150)}</div>` : ''}
      ${p.audio_url ? `<div class="row">${playBtn(p, '', 'اسمع صوته')}<span style="font-size:18px;font-weight:700">اسمع صوت ${esc(who ? who.name : '')}</span></div>` : ''}
      <p class="muted" style="margin:0;font-size:18px">${isWord ? 'قل الكلمة بالنوبية، مرتين إن أمكن' : 'احكِ بالنوبية، ثم قل المعنى بالعربي'}</p>
      <button class="btn ochre big block" data-act="elder-answer" data-id="${p.id}">${I.mic(26)} سجّل إجابتك</button>
    </div>`;
  }

  function renderElder() {
    const me = S.me;
    const todo = elderTodo();
    const mine = S.posts.filter((p) => p.author_id === me.id && p.kind === 'word');
    const heardCount = mine.filter((p) => (p.heard_by || []).some((id) => mem(id) && mem(id).role === 'child')).length;
    const standalone = window.matchMedia && matchMedia('(display-mode: standalone)').matches;
    return `<div class="wrap">
      ${switcher()}
      <div class="row">${avatar(me, 60)}<div class="grow"><h1 class="h1">أهلاً يا ${esc(me.title || me.name)}</h1><div class="muted" style="font-size:18px">أحفادك ينتظرون صوتك</div></div></div>
      ${!standalone && !store('nv_hint_home') ? `<div class="card row" style="margin-top:16px;background:#FBE7CF;border-color:#F2C063"><div class="grow" style="font-size:17px;font-weight:700">لتصل للتطبيق بسهولة: من قائمة المتصفح اختر «إضافة إلى الشاشة الرئيسية»</div><button class="btn ghost" style="min-height:44px" data-act="hide-hint">حسناً</button></div>` : ''}
      <div class="section"><div class="label">بانتظارك${todo.length ? ` (${todo.length})` : ''}</div>
        ${todo.length ? todo.map(elderCard).join('') : `<div class="empty" style="font-size:18px">لا يوجد شيء جديد الآن.<br>أرسل للأحفاد كلمة أو حكاية بالنوبية.</div>`}
      </div>
      <div class="section">
        <button class="btn primary big block" style="min-height:76px;font-size:22px" data-act="elder-new">${I.mic(30)} أرسل كلمة أو حكاية جديدة</button>
      </div>
      <div class="section"><div class="label">ما أرسلته</div>
        <div class="card"><div style="font-size:20px;font-weight:800">أرسلت ${mine.length} تسجيلاً</div><div class="muted" style="font-size:17px">الأحفاد استمعوا إلى ${heardCount} منها</div></div>
        ${mine.slice(0, 8).map((p) => {
          const listeners = (p.heard_by || []).map(mem).filter((m) => m && m.role === 'child');
          const qb = p.parent_id ? parseBody(post(p.parent_id)) : {};
          return `<div class="listitem">${playBtn(p)}<div class="grow"><div style="font-weight:700;font-size:17px">${esc(qb.ar || (p.image_url ? 'حكاية مع صورة' : 'كلمة أو حكاية'))}</div><div class="muted small">${timeAgo(p.created_at)}</div></div>${pictureKey(p) ? picBox(pictureKey(p), 44) : ''}<div class="row" style="gap:2px">${listeners.map((m) => avatar(m, 28)).join('')}</div></div>`;
        }).join('')}
      </div>
    </div>`;
  }

  // ---------- child view ----------
  function kidNew() {
    return S.posts.filter((p) => {
      const a = mem(p.author_id);
      if (!a || a.role !== 'elder' || heard(p)) return false;
      if (p.kind === 'word') return !p.to_member_id || p.to_member_id === S.me.id;
      if (p.kind === 'reaction') { const r = post(p.parent_id); return r && r.author_id === S.me.id; }
      return false;
    }).sort((a, b) => (a.created_at < b.created_at ? -1 : 1));
  }
  function myStars() {
    let n = 0;
    for (const p of S.posts) if (p.my_score) n += p.my_score.right;
    for (const p of S.posts) if (p.kind === 'reaction' && p.reaction === 'well_done') { const r = post(p.parent_id); if (r && r.author_id === S.me.id) n += 3; }
    return n;
  }
  function gameCards() {
    return S.posts.filter((p) => p.kind === 'word' && p.audio_url && pictureKey(p) && mem(p.author_id) && mem(p.author_id).role === 'elder');
  }
  function detectiveSolved() {
    return S.posts.filter((q) => q.kind === 'question' && parseBody(q).t === 'detective' && answersTo(q).length).length;
  }
  function rank(n) {
    if (n >= 10) return 'Chief detective';
    if (n >= 6) return 'Senior detective';
    if (n >= 3) return 'Detective';
    if (n >= 1) return 'Junior detective';
    return 'Rookie detective';
  }

  function kidItem(p) {
    const e = mem(p.author_id);
    if (p.kind === 'reaction') {
      const reply = post(p.parent_id);
      const word = reply ? post(reply.parent_id) : null;
      const text = p.reaction === 'well_done' ? `${esc(e.name)} says: Well done!` : p.reaction === 'say_with_me' ? `${esc(e.name)} says: Say it with me!` : `${esc(e.name)} sent you a voice note`;
      return `<div class="card col" style="${p.reaction === 'well_done' ? 'background:#FFF6DF;border-color:#F2C063' : ''}">
        <div class="row">${avatar(e, 52)}<div class="grow"><div class="h2">${text}</div><div class="muted small">${timeAgo(p.created_at)}</div></div>${p.reaction === 'well_done' ? `<span class="stars">${I.star(26)}${I.star(26)}${I.star(26)}</span>` : ''}</div>
        ${p.audio_url ? `<div class="row">${playBtn(p, 'big')}<span style="font-weight:800">Listen</span></div>` : ''}
        ${p.reaction === 'say_with_me' && word ? `<button class="btn sand block" data-act="sayback" data-id="${word.id}">${I.mic(22, '#2A211B')} Try again</button>` : ''}
        ${p.audio_url ? '' : `<button class="btn ghost block" data-act="seen" data-id="${p.id}">${I.check(20)} Got it</button>`}
      </div>`;
    }
    const q = p.parent_id ? post(p.parent_id) : null;
    const qb = parseBody(q);
    const asker = q ? mem(q.author_id) : null;
    const title = q ? (q.author_id === S.me.id ? `${esc(e.name)} answered your question` : `${esc(e.name)} answered ${esc(asker ? asker.name : '')}'s question`) : `New from ${esc(e.name)}`;
    return `<div class="card col">
      <div class="row">${avatar(e, 52)}<div class="grow"><div class="h2">${title}</div><div class="muted small">${timeAgo(p.created_at)}</div></div></div>
      ${qb.en ? `<div style="font-weight:800;font-size:17px">“${esc(fillB(qb.en))}”</div>` : ''}
      ${imageUrl(p) ? `<img class="photo" src="${esc(imageUrl(p))}" alt="">` : ''}
      <div class="row">${playBtn(p, 'big')}<span style="font-weight:800">Listen to ${esc(e.name)}</span>${pictureKey(p) ? `<span class="grow"></span>${picBox(pictureKey(p), 72)}` : ''}</div>
      <button class="btn sand block" data-act="sayback" data-id="${p.id}">${I.mic(22, '#2A211B')} ${qb.t === 'detective' || qb.t === 'free' || qb.t === 'photo' ? 'Reply in your voice' : 'Say it back'}</button>
    </div>`;
  }

  function header() {
    const n = detectiveSolved();
    return `${switcher()}<div class="row between"><div><div class="muted small" style="font-weight:700">${esc(S.family ? S.family.name : '')}</div><h1 class="h1">Hi ${esc(S.me.name)}!</h1></div>
      <div class="col" style="gap:6px;align-items:flex-end"><span class="chip">${I.star(18)} ${myStars()} stars</span>${S.me.level === 'older' ? `<span class="rank">${rank(n)}</span>` : ''}</div></div>`;
  }

  function renderKidOlder() {
    const tab = S.tab;
    let body = '';
    if (tab === 'home') {
      const fresh = kidNew();
      const waiting = S.posts.filter((p) => p.kind === 'question' && p.author_id === S.me.id && !answersTo(p).length);
      body = `${header()}
        <div class="section"><div class="label">New for you</div>
          ${fresh.length ? fresh.map(kidItem).join('') : `<div class="empty">Nothing new yet.<br>Ask your grandparents something!<br><br><button class="btn primary" data-act="tab" data-t="ask">${I.ask(20)} Ask a question</button></div>`}
        </div>
        ${waiting.length ? `<div class="section"><div class="label">Waiting for answers</div>${waiting.map((q) => { const b = parseBody(q); return `<div class="listitem">${q.picture ? picBox(q.picture, 40) : I.search(24, '#6B5D50')}<div class="grow"><div style="font-weight:700">${esc(fillB(b.en || 'Voice question'))}</div><div class="muted small">to ${esc(q.to_member_id ? (mem(q.to_member_id) || {}).name : 'everyone')} · ${timeAgo(q.created_at)}</div></div></div>`; }).join('')}</div>` : ''}`;
    } else if (tab === 'ask') {
      const askedKeys = new Set(S.posts.filter((p) => p.kind === 'question' && p.author_id === S.me.id).map((p) => parseBody(p).key));
      body = `${header()}
        <div class="section"><div class="card blue col"><div class="row">${I.search(30, '#fff')}<div class="h2">${esc(B())}'s childhood files</div></div><div class="muted">Investigate! Ask your grandparents what ${esc(B())} was like as a kid. Every answer unlocks a case file.</div></div>
          ${window.DETECTIVE.map((d) => {
            const q = S.posts.find((p) => p.kind === 'question' && parseBody(p).key === d.key);
            const solved = q && answersTo(q).length;
            return `<button class="listitem" data-act="ask-det" data-k="${d.key}">${I.search(24, solved ? '#2F7D4F' : '#1D4E89')}<div class="grow" style="font-weight:700">${esc(fillB(d.en))}</div>${solved ? '<span class="chip" style="color:#2F7D4F">Solved</span>' : askedKeys.has(d.key) ? '<span class="chip">Asked</span>' : ''}</button>`;
          }).join('')}
        </div>
        <div class="section"><div class="label">How do you say…?</div>
          <div class="grid4">${window.PICTURES.map((x) => `<button class="tile" data-act="ask-pic" data-k="${x.key}">${picBox(x.key, 60).replace('style="width:60px;height:60px"', '')}<span>${esc(x.en)}</span></button>`).join('')}</div>
          <div class="col" style="gap:8px">${window.PHRASES.map((x) => `<button class="listitem" data-act="ask-phrase" data-k="${x.key}">${I.ask(22)}<div class="grow" style="font-weight:700">How do you say “${esc(x.en)}”?</div></button>`).join('')}</div>
        </div>
        <div class="section"><button class="btn primary big block" data-act="ask-free">${I.mic(24)} Ask your own question</button></div>`;
    } else if (tab === 'play') {
      body = renderGame();
    } else if (tab === 'files') {
      const det = S.posts.filter((q) => q.kind === 'question' && parseBody(q).t === 'detective' && answersTo(q).length);
      const words = gameCards();
      const learned = words.filter((p) => p.my_score && p.my_score.right > 0).length;
      const phrases = S.posts.filter((q) => q.kind === 'question' && parseBody(q).t === 'phrase' && answersTo(q).length);
      const stories = S.posts.filter((p) => p.kind === 'word' && mem(p.author_id) && mem(p.author_id).role === 'elder' && !pictureKey(p) && !(p.parent_id && ['detective', 'phrase'].includes(parseBody(post(p.parent_id)).t)));
      body = `${header()}
        <div class="section"><div class="grid3">
          <div class="card center"><div class="h1" style="color:#1D4E89">${det.length}</div><div class="small muted" style="font-weight:700">cases solved</div></div>
          <div class="card center"><div class="h1" style="color:#2F7D4F">${learned}/${words.length}</div><div class="small muted" style="font-weight:700">words learned</div></div>
          <div class="card center"><div class="h1" style="color:#A8561A">${stories.length + phrases.length}</div><div class="small muted" style="font-weight:700">stories & phrases</div></div>
        </div></div>
        <div class="section"><div class="label">${esc(B())}'s childhood files</div>
          ${det.length ? det.map((q) => answersTo(q).map((a) => `<div class="listitem">${playBtn(a)}<div class="grow"><div style="font-weight:800">${esc(fillB(parseBody(q).en))}</div><div class="muted small">told by ${esc((mem(a.author_id) || {}).name)} · ${timeAgo(a.created_at)}</div></div>${avatar(mem(a.author_id), 32)}</div>`).join('')).join('') : '<div class="empty">No cases solved yet. Go to Ask and start investigating!</div>'}
        </div>
        <div class="section"><div class="label">Our words</div>
          ${words.length ? `<div class="grid4">${words.map((p) => `<button class="tile ${p.my_score && p.my_score.right ? 'done' : ''}" data-act="play" data-id="${p.id}">${picBox(pictureKey(p), 60).replace('style="width:60px;height:60px"', '')}<span>${esc((picByKey(pictureKey(p)) || {}).en || '')}</span></button>`).join('')}</div>` : '<div class="empty">Ask “How do you say…?” to collect words.</div>'}
        </div>
        ${phrases.length ? `<div class="section"><div class="label">Phrases</div>${phrases.map((q) => answersTo(q).map((a) => `<div class="listitem">${playBtn(a)}<div class="grow" style="font-weight:800">${esc(parseBody(q).en.replace(/^How do you say /, ''))}</div>${avatar(mem(a.author_id), 32)}</div>`).join('')).join('')}</div>` : ''}
        ${stories.length ? `<div class="section"><div class="label">More stories</div>${stories.map((a) => `<div class="listitem">${playBtn(a)}<div class="grow"><div style="font-weight:800">${esc(parseBody(post(a.parent_id)).en || (imageUrl(a) ? 'A story about a photo' : 'A word or story'))}</div><div class="muted small">${esc((mem(a.author_id) || {}).name)} · ${timeAgo(a.created_at)}</div></div>${imageUrl(a) ? `<img src="${esc(imageUrl(a))}" alt="" style="width:48px;height:48px;border-radius:10px;object-fit:cover">` : ''}</div>`).join('')}</div>` : ''}`;
    }
    const fresh = kidNew().length;
    return `<div class="wrap">${body}</div>
      <nav class="tabs" aria-label="Main"><div class="tabs-in">
        ${tabBtn('home', 'Home', I.home(26), fresh)}${tabBtn('ask', 'Ask', I.ask(26))}${tabBtn('play', 'Play', I.game(26))}${tabBtn('files', 'Files', I.files(26))}
      </div></nav>`;
  }
  function tabBtn(t, label, icon, dot) {
    return `<button class="tab ${S.tab === t ? 'on' : ''}" data-act="tab" data-t="${t}" ${S.tab === t ? 'aria-current="page"' : ''}>${icon}${label}${dot ? '<span class="dot"></span>' : ''}</button>`;
  }

  function renderKidYoung() {
    const tab = S.tab;
    if (tab === 'play') return `<div class="wrap">${backBtn()}${renderGame()}</div>`;
    if (tab === 'ask') {
      return `<div class="wrap">${backBtn()}
        <div class="row between"><h1 class="h1">Ask how to say…</h1><button class="play" style="background:#A8561A" data-act="speak" data-say="Tap a picture to ask how to say it in Nubian" aria-label="Hear instructions">${I.speaker(24, '#fff')}</button></div>
        <div class="grid3" style="margin-top:16px">${window.PICTURES.map((x) => `<button class="tile" data-act="ask-pic" data-k="${x.key}" aria-label="${esc(x.en)}">${picBox(x.key, 90).replace('style="width:90px;height:90px"', '')}<span>${esc(x.en)}</span></button>`).join('')}</div>
      </div>`;
    }
    const es = elders();
    const fresh = kidNew();
    const praise = fresh.find((p) => p.kind === 'reaction' && p.reaction === 'well_done');
    return `<div class="wrap">${switcher()}
      <div class="row between"><h1 class="h1" style="font-size:38px">Hi ${esc(S.me.name)}!</h1>
        <div class="row"><span class="chip" style="font-size:18px">${I.star(24)} ${myStars()}</span><button class="play" style="background:#A8561A" data-act="speak" data-say="Hi ${esc(S.me.name)}! Tap Grandma or Grandpa to hear them." aria-label="Hear instructions">${I.speaker(24, '#fff')}</button></div></div>
      ${praise ? `<div class="card col center" style="margin-top:16px;background:#FFF6DF;border-color:#F2C063"><div class="stars" style="justify-content:center">${I.star(44)}${I.star(56)}${I.star(44)}</div><div class="h2">${esc(mem(praise.author_id).name)} says: Well done!</div><button class="btn sand" data-act="seen" data-id="${praise.id}">Yay!</button></div>` : ''}
      <div class="grid2" style="margin-top:20px">
        ${es.map((e) => { const n = fresh.filter((p) => p.author_id === e.id).length; return `<button class="card kid-elder" data-act="young-listen" data-id="${e.id}">${avatar(e, 104, n)}<span>${esc(e.name)}</span></button>`; }).join('')}
      </div>
      <div class="grid2" style="margin-top:16px">
        <button class="btn green big" style="min-height:120px;flex-direction:column;font-size:22px" data-act="tab" data-t="play">${I.game(44)}Play</button>
        <button class="btn primary big" style="min-height:120px;flex-direction:column;font-size:22px" data-act="tab" data-t="ask">${I.ask(44)}Ask</button>
      </div>
    </div>`;
  }
  function backBtn() { return `<button class="btn ghost" style="min-height:48px;margin-bottom:14px" data-act="tab" data-t="home">${I.back(22)} Back</button>`; }

  // ---------- game: Listen & Tap ----------
  function buildGame() {
    const young = S.me.level === 'young';
    const cards = gameCards();
    if (!cards.length) return null;
    const n = young ? 3 : 5, nOpts = young ? 2 : 4;
    const sorted = cards.slice().sort((a, b) => ((a.my_score ? a.my_score.right - a.my_score.wrong : 0) - (b.my_score ? b.my_score.right - b.my_score.wrong : 0)) || (Math.random() - 0.5));
    const rounds = [];
    for (let i = 0; i < n; i++) {
      const card = sorted[i % sorted.length];
      const right = pictureKey(card);
      const others = window.PICTURES.map((x) => x.key).filter((k) => k !== right).sort(() => Math.random() - 0.5).slice(0, nOpts - 1);
      rounds.push({ id: card.id, right, opts: others.concat(right).sort(() => Math.random() - 0.5), picked: [] });
    }
    return { rounds, i: 0, stars: 0, done: false, phase: 'ask' };
  }
  function renderGame() {
    const young = S.me.level === 'young';
    const G = S.game;
    if (!G) {
      const n = gameCards().length;
      if (!n) return `<div class="empty" style="font-size:17px">No game cards yet.<br>Ask your grandparents “How do you say…?” and every answer becomes a card!<br><br><button class="btn primary" data-act="tab" data-t="ask">${I.ask(20)} Ask now</button></div>`;
      return `<div class="card blue col center" style="margin-top:8px"><div style="display:flex;justify-content:center">${I.game(64)}</div><div class="h1">Listen &amp; Tap</div><div class="muted" style="font-size:17px">Hear the word, then tap the right picture. ${n} card${n > 1 ? 's' : ''} so far.</div>
        <button class="btn sand big block" data-act="game-start">${I.play(24, '#2A211B')} Start</button></div>`;
    }
    if (G.done) {
      return `<div class="card col center"><div class="stars" style="justify-content:center">${I.star(48)}${I.star(60)}${I.star(48)}</div><div class="h1">You got ${G.stars} star${G.stars === 1 ? '' : 's'}!</div>
        <button class="btn primary big block" data-act="game-start">${I.redo(22)} Play again</button>
        <button class="btn ghost block" data-act="tab" data-t="home">${I.mic(22, '#2A211B')} Say a word to Grandma</button></div>`;
    }
    const R = G.rounds[G.i];
    const card = post(R.id);
    const e = card ? mem(card.author_id) : null;
    const correct = R.picked.includes(R.right);
    return `<div class="col">
      <div class="row"><div class="meter grow" style="height:12px"><div style="width:${(G.i / G.rounds.length) * 100}%"></div></div><span class="muted" style="font-weight:800">${G.i + 1} / ${G.rounds.length}</span></div>
      <div class="card col center" style="align-items:center">${avatar(e, 40)}<button class="play big" style="width:96px;height:96px;border:6px solid #CFE0F2" data-act="game-hear" aria-label="Hear the word">${I.speaker(40, '#fff')}</button><div class="muted" style="font-weight:700">Tap to hear ${esc(e ? e.name : '')}</div></div>
      <div class="h2 center">${correct ? `Yes! That's ${esc((picByKey(R.right) || {}).en)}.` : `Which one did ${esc(e ? e.name : 'Grandma')} say?`}</div>
      <div class="grid2">${R.opts.map((k) => { const x = picByKey(k); const cls = R.picked.includes(k) ? (k === R.right ? 'done' : 'wrong') : ''; return `<button class="tile ${cls}" data-act="game-pick" data-k="${k}" ${correct ? 'disabled' : ''} aria-label="${esc(x.en)}">${picBox(k, 100).replace('style="width:100px;height:100px"', 'style="width:70%;aspect-ratio:1"')}${young ? '' : `<span>${esc(x.en)}</span>`}</button>`; }).join('')}</div>
      ${correct ? `<button class="btn green big block" data-act="game-next">${G.i + 1 < G.rounds.length ? 'Next' : 'Finish'} ${I.next(24, '#fff')}</button>` : R.picked.length ? `<p class="center" style="margin:0;font-weight:800;color:#A8561A">Not quite. Listen again and try!</p>` : ''}
    </div>`;
  }

  // ---------- parent view ----------
  function renderParent() {
    const tab = S.tab;
    let body = '';
    if (tab === 'home') {
      const list = S.admin;
      body = `${switcher()}<h1 class="h1">Family setup</h1><p class="muted">Each person gets a private link. Send it once; opening it signs them in on that phone. Keep links private.</p>
        ${!list ? '<div class="empty">Loading…</div>' : list.map((m) => {
          const role = m.role === 'elder' ? 'Grandparent' : m.role === 'child' ? (m.level === 'young' ? 'Child · younger' : 'Child · older') : 'Parent';
          const url = location.origin + location.pathname + '#t=' + m.token;
          const msg = m.role === 'elder' ? `السلام عليكم يا ${m.title || m.name}، هذا رابط تطبيق العائلة. فيه أسئلة الأحفاد، وتستطيع أن ترسل لهم كلمات وحكايات بالنوبية بصوتك. افتحه وأضفه إلى الشاشة الرئيسية:\n${url}` : `Hi ${m.name}! Here is your link to talk to Grandma and Grandpa in Nubian:\n${url}`;
          return `<div class="card col" style="margin-top:12px">
            <div class="row">${avatar(m, 48)}<div class="grow"><div class="h2">${esc(m.name)}${m.title ? ` <span class="muted" style="font-size:16px">(${esc(m.title)})</span>` : ''}</div><div class="muted small">${role} · ${m.last_seen_at ? 'last opened ' + timeAgo(m.last_seen_at) : 'not opened yet'}</div></div></div>
            ${m.id === S.me.id ? `<div class="muted small">This is you. If your link may have been shared, make a new one: the old link stops working straight away.</div>
            <button class="btn ghost" data-act="relink-self">${I.redo(20)} New link for me</button>` : `<div class="grid2">
              <a class="btn green" href="https://wa.me/?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener">${I.send(20, '#fff')} WhatsApp</a>
              <button class="btn ghost" data-act="copy" data-u="${esc(url)}">${I.copy(20)} Copy link</button>
              <button class="btn ghost" data-act="use-here" data-tok="${esc(m.token)}" data-n="${esc(m.name)}">${I.swap(20)} Open here</button>
              <button class="btn ghost" data-act="relink" data-id="${m.id}">${I.redo(20)} New link</button>
            </div>
            <button class="btn red" data-act="remove-member" data-id="${m.id}" data-n="${esc(m.name)}">${I.trash(20)} Remove ${esc(m.name)}</button>`}
          </div>`;
        }).join('')}
        <div class="card col" style="margin-top:20px"><div class="h2">Add someone</div>
          <label class="f">Role<select id="f-role"><option value="elder">Grandparent</option><option value="child">Child</option><option value="parent">Parent</option></select></label>
          <label class="f">Name the children use (English)<input id="f-name" placeholder="e.g. Haboba, Jiddo, Karim"></label>
          <label class="f" id="f-title-w">Arabic name shown on their screen (grandparents)<input id="f-title" dir="rtl" placeholder="مثلاً: حبوبة، جدو"></label>
          <label class="f" id="f-level-w" style="display:none">Age group<select id="f-level"><option value="young">Younger (4–7): pictures only, no reading</option><option value="older">Older (8–13): detective mode</option></select></label>
          <label class="f">Colour<select id="f-color"><option value="#A8561A">Clay</option><option value="#2F7D4F">Green</option><option value="#1D4E89">Blue</option><option value="#7A3E9D">Purple</option><option value="#B23A3A">Red</option><option value="#0E7C86">Teal</option></select></label>
          <button class="btn primary big" data-act="add-member">${I.plus(22, '#fff')} Add</button>
        </div>`;
    } else if (tab === 'activity') {
      body = `${switcher()}<h1 class="h1">Activity</h1><p class="muted">Everything sent in the family. You can delete anything.</p>
        ${S.posts.length ? S.posts.map((p) => {
          const a = mem(p.author_id);
          const b = parseBody(p);
          const kind = { question: 'asked', word: 'recorded', reply: 'replied', reaction: 'reacted', photo: 'sent a photo' }[p.kind];
          const desc = p.kind === 'reaction' ? ({ well_done: 'Well done', say_with_me: 'Say it with me', love: 'Voice note' }[p.reaction]) : fillB(b.en || (p.parent_id ? (parseBody(post(p.parent_id)).en || '') : ''));
          return `<div class="listitem" style="margin-top:8px">${avatar(a, 36)}<div class="grow"><div style="font-weight:800">${esc(a ? a.name : '?')} ${kind}</div><div class="muted small">${esc(desc)}${desc ? ' · ' : ''}${timeAgo(p.created_at)}</div></div>${pictureKey(p) ? picBox(pictureKey(p), 36) : ''}${playBtn(p)}<button class="play" style="background:#fff;border:1.5px solid #EADBC6" data-act="del-post" data-id="${p.id}" aria-label="Delete">${I.trash(20)}</button></div>`;
        }).join('') : '<div class="empty">Nothing yet.</div>'}`;
    } else if (tab === 'photo') {
      body = `${switcher()}<h1 class="h1">Send a photo</h1><p class="muted">Send an old family photo to the grandparents. They record the story behind it for the children.</p>
        <div class="card col">
          <label class="btn ghost block" style="cursor:pointer">${I.photo(22)} <span id="ph-label">Choose a photo</span><input type="file" accept="image/*" id="ph-file" style="display:none"></label>
          <img id="ph-prev" class="photo" style="display:none" alt="">
          <label class="f">Question for them (Arabic)<textarea id="ph-q" dir="rtl" rows="2">احكِ للأحفاد عن هذه الصورة</textarea></label>
          <label class="f">Send to<select id="ph-to"><option value="">All grandparents</option>${elders().map((e) => `<option value="${e.id}">${esc(e.name)}</option>`).join('')}</select></label>
          <button class="btn primary big" data-act="send-photo">${I.send(22, '#fff')} Send</button>
        </div>`;
    }
    return `<div class="wrap">${body}</div>
      <nav class="tabs" aria-label="Main"><div class="tabs-in">${tabBtn('home', 'Family', I.family(26))}${tabBtn('activity', 'Activity', I.list(26))}${tabBtn('photo', 'Photo', I.photo(26))}</div></nav>`;
  }

  // ---------- profile switcher ----------
  function profiles() { return store('nv_profiles') || []; }
  function switcher() {
    const ps = profiles();
    if (ps.length < 2) return '';
    return `<div style="display:flex;justify-content:flex-end;margin-bottom:8px"><button class="chip" data-act="switch">${I.swap(16)} ${isAr() ? 'تبديل' : 'Switch person'}</button></div>`;
  }

  // ---------- render + actions ----------
  function render() {
    if (!S.me) return;
    if (S.me.role === 'elder') app.innerHTML = renderElder();
    else if (S.me.role === 'child') app.innerHTML = S.me.level === 'young' ? renderKidYoung() : renderKidOlder();
    else app.innerHTML = renderParent();
    const n = S.me.role === 'elder' ? elderTodo().length : S.me.role === 'child' ? kidNew().length : 0;
    document.title = (n ? `(${n}) ` : '') + 'Nile Voices';
    if (S.me.role === 'parent' && S.tab === 'home') wireAddForm();
    if (S.me.role === 'parent' && S.tab === 'photo') wirePhotoForm();
  }

  function wireAddForm() {
    const role = document.getElementById('f-role');
    if (!role) return;
    const upd = () => {
      document.getElementById('f-title-w').style.display = role.value === 'elder' ? '' : 'none';
      document.getElementById('f-level-w').style.display = role.value === 'child' ? '' : 'none';
    };
    role.addEventListener('change', upd);
    upd();
  }
  let photoBlob = null;
  function wirePhotoForm() {
    const f = document.getElementById('ph-file');
    if (!f) return;
    f.addEventListener('change', async () => {
      const file = f.files && f.files[0];
      if (!file) return;
      photoBlob = await shrinkImage(file);
      const im = document.getElementById('ph-prev');
      im.src = URL.createObjectURL(photoBlob);
      im.style.display = 'block';
      document.getElementById('ph-label').textContent = 'Change photo';
    });
  }

  async function loadAdmin() {
    try { const r = await api('admin_members'); S.admin = r.members; render(); } catch (e) { toast('Could not load the family'); }
  }

  const ACT = {
    play: (d) => playPost(d.id),
    tab: (d) => { S.tab = d.t; if (d.t !== 'play') S.game = null; render(); window.scrollTo(0, 0); },
    speak: (d) => speak(d.say),
    'hide-hint': () => { store('nv_hint_home', true); render(); },
    seen: async (d) => { const p = post(d.id); if (p) { p.heard_by = (p.heard_by || []).concat(S.me.id); render(); api('listen', { post_id: d.id }).catch(() => {}); } },
    sayback: (d) => { const p = post(d.id); if (p) sayBack(p).catch(() => {}); },
    switch: () => {
      const ps = profiles();
      openSheet(`<div class="h2">${isAr() ? 'من يستخدم الهاتف؟' : 'Who is using this phone?'}</div><div class="col">${ps.map((p) => `<button class="listitem" data-s="go" data-tok="${esc(p.token)}"><div class="grow" style="font-weight:800;font-size:18px">${esc(p.name)}</div>${p.token === S.token ? I.check(22, '#2F7D4F') : ''}</button>`).join('')}</div>`, (act, ds, close) => {
        if (act === 'go') { close(); store('nv_current', ds.tok); location.reload(); }
      });
    },
    // elder
    'elder-answer': async (d) => {
      const q = post(d.id);
      if (!q) return;
      const b = parseBody(q);
      const isWord = b.t === 'picture' || b.t === 'phrase';
      const top = `${b.ar ? `<div class="q-ar">${esc(b.ar)}</div>` : ''}${pictureKey(q) ? `<div class="row" style="justify-content:center">${picBox(pictureKey(q), 110)}</div>` : ''}${q.image_url ? `<img class="photo" src="${esc(q.image_url)}" alt="" style="max-height:200px">` : ''}`;
      const r = await openRecorder({ lang: 'ar', title: 'إجابتك', hint: isWord ? 'قل الكلمة بالنوبية، مرتين إن أمكن' : 'احكِ بالنوبية، ثم قل المعنى بالعربي', top });
      if (!r) return;
      await sendPost({ kind: 'word', parent_id: q.id, duration_ms: r.ms }, { audio: { blob: r.blob, name: 'answer.wav' } });
      toast('وصلت إجابتك للأحفاد');
    },
    'elder-new': async () => {
      const r = await openRecorder({ lang: 'ar', title: 'كلمة أو حكاية جديدة', hint: 'قل الكلمة أو الحكاية بالنوبية، ثم معناها بالعربي', allowPhoto: true });
      if (!r) return;
      await sendPost({ kind: 'word', duration_ms: r.ms }, { audio: { blob: r.blob, name: 'word.wav' }, image: r.photo });
      toast('وصلت رسالتك للأحفاد');
    },
    react: async (d) => {
      const reply = post(d.id);
      if (!reply) return;
      if (d.r === 'well_done') {
        await sendPost({ kind: 'reaction', reaction: 'well_done', parent_id: reply.id, to_member_id: reply.author_id });
        toast('وصلت النجوم');
        return;
      }
      const r = await openRecorder({ lang: 'ar', title: d.r === 'say_with_me' ? 'قلها معي' : 'رسالة صوتية', hint: d.r === 'say_with_me' ? 'قل الكلمة ببطء ليكررها معك' : 'قل له ما تشاء', max: 120 });
      if (!r) return;
      await sendPost({ kind: 'reaction', reaction: d.r, parent_id: reply.id, to_member_id: reply.author_id, duration_ms: r.ms }, { audio: { blob: r.blob, name: 'reaction.wav' } });
      toast('وصلت رسالتك');
    },
    // child
    'ask-det': (d) => { const x = window.DETECTIVE.find((q) => q.key === d.k); if (x) askQuestion({ t: 'detective', key: x.key, en: fillB(x.en), ar: x.ar }).catch(() => {}); },
    'ask-pic': (d) => { const x = picByKey(d.k); if (x) askQuestion({ t: 'picture', key: x.key, en: `How do you say “${x.en}”?`, ar: `كيف تقولون «${x.ar}» بالنوبية؟` }, x.key).catch(() => {}); },
    'ask-phrase': (d) => { const x = window.PHRASES.find((q) => q.key === d.k); if (x) askQuestion({ t: 'phrase', key: x.key, en: `How do you say “${x.en}”?`, ar: `كيف تقولون «${x.ar}» بالنوبية؟` }).catch(() => {}); },
    'ask-free': async () => {
      const to = await chooseElder('en', false);
      if (to === undefined) return;
      const r = await openRecorder({ lang: 'en', title: 'Your question', hint: 'Ask anything, in English or Arabic.', max: 60 });
      if (!r) return;
      await sendPost({ kind: 'question', to_member_id: to, body: { t: 'free', key: 'free', en: 'A question in my own words', ar: 'سؤال بصوته — استمع إليه' }, duration_ms: r.ms }, { audio: { blob: r.blob, name: 'q.wav' } });
      confetti();
      toast('Sent!');
    },
    'young-listen': (d) => {
      const fresh = kidNew().filter((p) => p.author_id === d.id);
      const all = S.posts.filter((p) => p.author_id === d.id && p.kind === 'word' && p.audio_url);
      const target = fresh[0] || all[0];
      const e = mem(d.id);
      if (!target) { speak(`${e.name} hasn't sent anything yet. Ask a question!`); toast(`Nothing from ${e.name} yet`); return; }
      playPost(target.id);
      const word = target.kind === 'reaction' ? post((post(target.parent_id) || {}).parent_id) : target;
      openSheet(`<div class="col center" style="align-items:center">${avatar(e, 96)}<div class="h1">${esc(e.name)}</div>
        ${pictureKey(target) ? picBox(pictureKey(target), 160) : imageUrl(target) ? `<img class="photo" src="${esc(imageUrl(target))}" alt="">` : ''}
        ${playBtn(target, 'big')}
        ${word ? `<button class="btn ochre big block" style="min-height:84px;font-size:22px" data-s="say">${I.mic(34)} Your turn!</button>` : ''}
        <button class="btn ghost block" data-s="close">Close</button></div>`, (act, ds, close) => {
        if (act === 'say' && word) { close(); AU.pause(); S.playing = null; sayBack(word).catch(() => {}); }
        if (act === 'close' || act === 'cancel') { close(); AU.pause(); S.playing = null; render(); }
      });
    },
    'game-start': () => { S.game = buildGame(); render(); if (S.game) { const R = S.game.rounds[0]; playPost(R.id); if (S.me.level === 'young') setTimeout(() => {}, 0); } },
    'game-hear': () => { const G = S.game; if (G) playPost(G.rounds[G.i].id); },
    'game-pick': (d) => {
      const G = S.game;
      if (!G) return;
      const R = G.rounds[G.i];
      if (R.picked.includes(R.right)) return;
      R.picked.push(d.k);
      const right = d.k === R.right;
      api('play', { post_id: R.id, correct: right }).catch(() => {});
      const p = post(R.id);
      if (p) { p.my_score = p.my_score || { right: 0, wrong: 0 }; if (right) p.my_score.right++; else p.my_score.wrong++; }
      if (right) { if (R.picked.length === 1) G.stars++; confetti(); if (S.me.level === 'young') speak('Yes! Well done!'); }
      else if (S.me.level === 'young') speak('Not quite. Listen again!');
      render();
    },
    'game-next': () => {
      const G = S.game;
      if (!G) return;
      G.i++;
      if (G.i >= G.rounds.length) { G.done = true; render(); if (S.me.level === 'young') speak(`Amazing! You got ${G.stars} stars!`); return; }
      render();
      playPost(G.rounds[G.i].id);
    },
    // parent
    copy: async (d) => { try { await navigator.clipboard.writeText(d.u); toast('Link copied'); } catch (e) { prompt('Copy this link', d.u); } },
    'use-here': (d) => { addProfile(d.tok, d.n); store('nv_current', d.tok); location.reload(); },
    relink: async (d) => {
      if (!confirm('Make a new link? The old link will stop working.')) return;
      await api('update_member', { member_id: d.id, new_token: true });
      toast('New link made');
      loadAdmin();
    },
    'relink-self': async () => {
      if (!confirm('Make a new link for yourself? Your current link will stop working on every device, including this one until you open the new link.')) return;
      let r;
      try { r = await api('update_member', { member_id: S.me.id, new_token: true }); } catch (e) { toast('Could not make a new link'); return; }
      const oldTok = S.token, newTok = r.member.token;
      store('nv_profiles', profiles().map((p) => (p.token === oldTok ? { token: newTok, name: p.name } : p)));
      store('nv_current', newTok);
      S.token = newTok;
      const url = location.origin + location.pathname + '#t=' + newTok;
      openSheet(`<div class="h2">Your new link</div>
        <p class="muted" style="margin:0">This phone is already switched over. Save the link somewhere private, such as a bookmark or a password manager, to use it on other devices. Your old link no longer works.</p>
        <div class="linkbox">${esc(url)}</div>
        <button class="btn primary big block" data-s="copy">${I.copy(22)} Copy link</button>
        <button class="btn ghost block" data-s="done">Done</button>`, async (act, ds, close) => {
        if (act === 'copy') { try { await navigator.clipboard.writeText(url); toast('Link copied'); } catch (e) { prompt('Copy this link', url); } }
        if (act === 'done') { close(); boot(true); }
        if (act === 'cancel') boot(true);
      });
    },
    'remove-member': async (d) => {
      if (!confirm(`Remove ${d.n} and delete everything they recorded? This can't be undone.`)) return;
      await api('remove_member', { member_id: d.id });
      toast(`${d.n} removed`);
      await boot(true);
    },
    'add-member': async () => {
      const name = document.getElementById('f-name').value.trim();
      if (!name) { toast('Add a name'); return; }
      const role = document.getElementById('f-role').value;
      try {
        await api('add_member', { name, role, title: role === 'elder' ? document.getElementById('f-title').value.trim() : role === 'parent' ? 'Baba' : '', level: document.getElementById('f-level').value, color: document.getElementById('f-color').value });
        toast(`${name} added. Now send them their link.`);
        await boot(true);
      } catch (e) { toast('Could not add: ' + e.message); }
    },
    'del-post': async (d) => {
      if (!confirm('Delete this recording for everyone?')) return;
      await api('delete_post', { post_id: d.id });
      await refresh();
    },
    'send-photo': async () => {
      if (!photoBlob) { toast('Choose a photo first'); return; }
      const q = document.getElementById('ph-q').value.trim() || 'احكِ للأحفاد عن هذه الصورة';
      const to = document.getElementById('ph-to').value || null;
      await sendPost({ kind: 'photo', to_member_id: to, body: { t: 'photo', key: 'photo', ar: q, en: 'A family photo' } }, { image: { blob: photoBlob, name: 'photo.jpg' } });
      photoBlob = null;
      toast('Photo sent to the grandparents');
      S.tab = 'activity';
      render();
    },
  };

  app.addEventListener('click', (e) => {
    const t = e.target.closest('[data-act]');
    if (!t || t.disabled) return;
    const fn = ACT[t.dataset.act];
    if (fn) { e.preventDefault(); Promise.resolve(fn(t.dataset, t, e)).catch((err) => { console.error(err); }); }
  });
  // play buttons inside sheets
  document.addEventListener('click', (e) => {
    const t = e.target.closest('.sheet [data-act="play"]');
    if (t) { e.stopPropagation(); playPost(t.dataset.id); }
  }, true);

  function addProfile(token, name) {
    const ps = profiles().filter((p) => p.token !== token);
    ps.push({ token, name });
    store('nv_profiles', ps);
  }

  async function boot(soft) {
    try {
      const r = await api('me');
      S.me = r.me; S.family = r.family; S.members = r.members;
      addProfile(S.token, r.me.name);
      document.documentElement.lang = isAr() ? 'ar' : 'en';
      document.documentElement.dir = isAr() ? 'rtl' : 'ltr';
      if (S.me.role === 'parent') loadAdmin();
      await refresh();
    } catch (e) {
      if (e.status === 401) {
        const ps = profiles().filter((p) => p.token !== S.token);
        store('nv_profiles', ps);
        store('nv_current', ps[0] ? ps[0].token : null);
        app.innerHTML = `<div class="wrap"><div class="card col center" style="margin-top:40px"><div class="h2">This link no longer works</div><p class="muted">Ask the family organiser for a new link.</p><div class="h2" dir="rtl">هذا الرابط لم يعد يعمل. اطلب رابطاً جديداً.</div></div></div>`;
        return;
      }
      if (!soft) app.innerHTML = `<div class="wrap"><div class="card col center" style="margin-top:40px"><div class="h2">Can't connect</div><p class="muted">Check the internet and try again.</p><button class="btn primary" onclick="location.reload()">Try again</button></div></div>`;
    }
  }

  function start() {
    const m = location.hash.match(/t=([0-9a-f]{20,})/i);
    if (m) {
      store('nv_current', m[1]);
      history.replaceState(null, '', location.pathname + location.search);
    }
    window.addEventListener('hashchange', () => {
      const h = location.hash.match(/t=([0-9a-f]{20,})/i);
      if (h) { store('nv_current', h[1]); location.replace(location.pathname); }
    });
    S.token = store('nv_current');
    if (!S.token) {
      app.innerHTML = `<div class="wrap"><div class="card col center" style="margin-top:40px"><div class="h1">Nile Voices</div><p class="muted">Open the personal link your family sent you.</p><div class="h2" dir="rtl">افتح الرابط الخاص بك الذي أرسلته لك العائلة.</div></div></div>`;
      return;
    }
    boot();
    setInterval(() => {
      if (document.visibilityState === 'visible' && !document.querySelector('.sheet-bg') && !S.playing && !(S.game && !S.game.done)) refresh().catch(() => {});
    }, 30000);
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && S.me && !document.querySelector('.sheet-bg')) refresh().catch(() => {}); });
  }

  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
  start();
})();
