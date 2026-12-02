(() => {
const root = document.documentElement;
const store = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} },
  sget(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } },
  sset(k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} }
};
const prefersCalm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
if (store.get('calm') === '1' || (store.get('calm') === null && prefersCalm)) root.classList.add('calm');

/* motion toggle */
document.querySelectorAll('.motion').forEach(b => {
  const sync = () => b.textContent = root.classList.contains('calm') ? 'Animations: off' : 'Animations: on';
  sync();
  b.addEventListener('click', () => { root.classList.toggle('calm'); store.set('calm', root.classList.contains('calm') ? '1' : '0'); sync(); });
});

/* intro overlay (home only, once per visit) */
const intro = document.getElementById('intro');
if (intro) {
  const finish = () => { intro.classList.add('done'); store.sset('introSeen', '1'); };
  if (root.classList.contains('calm') || store.sget('introSeen')) intro.classList.add('done');
  else { setTimeout(finish, 2900); intro.addEventListener('click', finish); }
}

/* artifacts popover in story nav */
document.querySelectorAll('.has-pop > .story').forEach(btn => {
  btn.addEventListener('click', e => {
    e.stopPropagation();
    const p = btn.parentElement, open = p.classList.toggle('open');
    btn.setAttribute('aria-expanded', open);
  });
});
document.addEventListener('click', e => document.querySelectorAll('.has-pop.open').forEach(p => { if (!p.contains(e.target)) p.classList.remove('open'); }));
document.addEventListener('keydown', e => { if (e.key === 'Escape') document.querySelectorAll('.has-pop.open').forEach(p => p.classList.remove('open')); });

/* scroll reveal */
const rev = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); rev.unobserve(en.target); } }), { threshold: .12 });
document.querySelectorAll('.reveal').forEach(el => rev.observe(el));

/* ---------- smile filter ---------- */
const smile = document.getElementById('smile');
if (smile) {
  const NS = 'http://www.w3.org/2000/svg';
  const upper = smile.querySelector('#upper'), lower = smile.querySelector('#lower');
  const topY = x => { const t = (x - 50) / 200; return (1 - t) ** 2 * 85 + 2 * t * (1 - t) * 64 + t * t * 85; };
  const botY = x => { const t = (x - 50) / 200; return (1 - t) ** 2 * 85 + 2 * t * (1 - t) * 150 + t * t * 85; };
  const U = { w: [17, 20, 23, 27, 27, 23, 20, 17], rot: [-5, 3, -4, 2, -1, 4, -3, 5], dh: [-3, 3, -2, 1, 3, -3, 2, -4], c: ['#E6D7B4', '#EEE1C3', '#F1E5CB', '#F4EAD4', '#F2E7CF', '#EFE3C6', '#EADBBB', '#E3D2AD'], off: [1, -1.5, 1, 0, -1, 1.5, -1, 1] };
  const L = { w: [18, 19, 21, 21, 19, 18], rot: [3, -3, 2, -2, 4, -2], c: ['#E3D3B0', '#EADCBE', '#EEE2C8', '#ECDFC3', '#E8D9BA', '#E1CFAA'] };
  const mk = (g) => { const r = document.createElementNS(NS, 'rect'); r.setAttribute('rx', 5); g.appendChild(r); return r; };
  const ut = U.w.map(() => mk(upper)), lt = L.w.map(() => mk(lower));
  const mix = (a, b, t) => { const p = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16)); const A = p(a), B = p(b); return 'rgb(' + A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(',') + ')'; };
  const draw = v => {
    const t = v / 100, bulk = Math.max(0, (t - .72) / .28);
    let x = 150 - U.w.reduce((a, b) => a + b, 0) / 2 * (1 + .1 * bulk);
    ut.forEach((r, i) => {
      const w = (t < .5 ? U.w[i] : U.w[i] + (24 - U.w[i]) * (t - .5) * 2 * .9) * (1 + .1 * bulk);
      const cx = x + w / 2, h = (i === 0 || i === 7 ? 25 : i === 1 || i === 6 ? 29 : 33) + U.dh[i] * (1 - t) + 7 * bulk;
      const y = topY(cx) - 6 + U.off[i] * (1 - t);
      r.setAttribute('x', x + .8); r.setAttribute('y', y); r.setAttribute('width', w - 1.6); r.setAttribute('height', h);
      r.setAttribute('transform', `rotate(${U.rot[i] * (1 - t)} ${cx} ${y + h / 2})`);
      r.setAttribute('fill', mix(U.c[i], '#FFFFFF', Math.min(1, t * 1.15)));
      x += w;
    });
    let lx = 150 - L.w.reduce((a, b) => a + b, 0) / 2;
    lt.forEach((r, i) => {
      const w = L.w[i], cx = lx + w / 2, h = 22 + 5 * bulk, y = botY(cx) - h + 6;
      r.setAttribute('x', lx + .8); r.setAttribute('y', y); r.setAttribute('width', w - 1.6); r.setAttribute('height', h);
      r.setAttribute('transform', `rotate(${L.rot[i] * (1 - t)} ${cx} ${y + h / 2})`);
      r.setAttribute('fill', mix(L.c[i], '#FFFFFF', Math.min(1, t * 1.15)));
      lx += w;
    });
    smile.querySelector('#teethglow').setAttribute('stdDeviation', (t * 3.2).toFixed(2));
    smile.querySelector('#sparkles').style.opacity = Math.max(0, (t - .55) / .45);
    const lv = LEVELS.find(l => v <= l.max), ro = document.getElementById('readout');
    ro.querySelector('.lvl').textContent = lv.name; ro.querySelector('p').innerHTML = lv.text; ro.querySelector('.cite').textContent = lv.cite;
    ro.classList.toggle('warn', v > 84);
    document.getElementById('fxval').textContent = v + '%';
  };
  const LEVELS = [
    { max: 24, name: 'Natural', text: 'Slightly warm color and small differences in alignment. Healthy teeth often look like this.', cite: '' },
    { max: 54, name: 'Filtered', text: 'Whiter and straighter, closer to how smiles tend to look online after editing and good lighting.', cite: '' },
    { max: 84, name: 'The online ideal', text: 'Researchers describe the smile people see online as “white, symmetrical, aligned.” In one study, 32.99% of young social media users said peers or influencers affected how they thought about their smiles.', cite: 'Jafeen et al., 2026' },
    { max: 100, name: 'Overtreated', text: 'In one case, a patient received nine crowns and eleven veneers for about $47,000. A dental board later found parts of the treatment unnecessary.', cite: 'Horowitz, 2026' }
  ];
  const range = document.getElementById('fx');
  range.addEventListener('input', () => draw(+range.value));
  draw(+range.value);
}

/* ---------- reflection progress ---------- */
const read = document.querySelector('.read');
if (read) {
  const secs = [...read.querySelectorAll('section')], bars = [...document.querySelectorAll('.progress i')];
  const tick = () => {
    const mid = innerHeight * .5;
    secs.forEach((s, i) => {
      const r = s.getBoundingClientRect();
      const f = Math.min(1, Math.max(0, (mid - r.top) / r.height));
      if (bars[i]) bars[i].style.width = (f * 100) + '%';
      s.classList.toggle('lit', r.top < innerHeight * .72 && r.bottom > innerHeight * .2);
    });
  };
  addEventListener('scroll', tick, { passive: true }); addEventListener('resize', tick); tick();
}

/* ---------- genre lab ---------- */
document.querySelectorAll('.glab').forEach(lab => {
  const btns = lab.querySelectorAll('.gtabs button');
  btns.forEach(b => b.addEventListener('click', () => {
    btns.forEach(x => x.setAttribute('aria-selected', x === b));
    const k = b.dataset.g;
    lab.querySelectorAll('[data-panel]').forEach(p => p.hidden = p.dataset.panel !== k);
  }));
});

/* ---------- before / after ---------- */
document.querySelectorAll('.ba').forEach(ba => {
  const r = ba.querySelector('input');
  const set = v => ba.style.setProperty('--pos', v + '%');
  r.addEventListener('input', () => set(r.value));
  set(r.value);
  if (!root.classList.contains('calm')) {
    let run = false;
    new IntersectionObserver(es => es.forEach(en => {
      if (en.isIntersecting && !run) {
        run = true; let t0 = null;
        const anim = ts => { if (!t0) t0 = ts; const p = (ts - t0) / 1800; const v = 50 + Math.sin(p * Math.PI * 2) * 28 * (1 - p); set(v); r.value = v; if (p < 1) requestAnimationFrame(anim); else { set(50); r.value = 50; } };
        requestAnimationFrame(anim);
      }
    }), { threshold: .5 }).observe(ba);
  }
});

/* ---------- viewer page counter ---------- */
document.querySelectorAll('.viewer').forEach(v => {
  const box = v.querySelector('.vpages'), pages = [...box.querySelectorAll('img')], out = v.querySelector('.pg');
  if (!out || pages.length < 2) return;
  box.addEventListener('scroll', () => {
    const top = box.scrollTop + box.clientHeight / 3; let i = 0;
    pages.forEach((p, k) => { if (p.offsetTop - box.offsetTop <= top) i = k; });
    out.textContent = `Page ${i + 1} of ${pages.length}`;
  }, { passive: true });
});

/* ---------- x-ray modal with hotspots ---------- */
const modal = document.getElementById('modal');
if (modal && window.DOC) {
  const D = window.DOC, img = modal.querySelector('.mpage img'), hsWrap = modal.querySelector('.hslayer'), notes = modal.querySelector('.notes'), pgn = modal.querySelector('.pgn');
  let cur = 1, last = null;
  const show = n => {
    cur = (n - 1 + D.n) % D.n + 1;
    img.src = `${D.base}${D.prefix}-${cur}.jpg`; img.alt = `${D.title}, page ${cur}`;
    pgn.textContent = `Page ${cur} of ${D.n}`;
    const list = D.notes[cur] || [];
    hsWrap.innerHTML = list.map((h, i) => `<span class="band" data-i="${i}" style="top:${h.y}%"></span><button class="hs" style="left:6%;top:${h.y}%" data-i="${i}" aria-label="Note ${i + 1}: ${h.t}">${i + 1}</button>`).join('');
    notes.innerHTML = list.length ? list.map((h, i) => `<div class="note" data-i="${i}"><b><i>${i + 1}</i>${h.t}</b><p>${h.d}</p></div>`).join('') : '<p class="nonote">No notes on this page. Use the arrows to find pages with pink markers.</p>';
    const pick = i => { modal.querySelectorAll('.hs,.note,.band').forEach(el => el.classList.toggle('on', el.dataset.i == i)); };
    modal.querySelectorAll('.hs,.note').forEach(el => el.addEventListener('click', () => pick(el.dataset.i)));
  };
  const open = n => { last = document.activeElement; modal.classList.add('open'); document.body.style.overflow = 'hidden'; show(n); modal.querySelector('.mclose').focus(); };
  const close = () => { modal.classList.remove('open'); document.body.style.overflow = ''; if (last) last.focus(); };
  document.querySelectorAll('[data-open]').forEach(b => b.addEventListener('click', () => open(+b.dataset.open)));
  modal.querySelector('.mclose').addEventListener('click', close);
  modal.querySelector('.prev').addEventListener('click', () => show(cur - 1));
  modal.querySelector('.nextp').addEventListener('click', () => show(cur + 1));
  modal.addEventListener('click', e => { if (e.target === modal) close(); });
  document.addEventListener('keydown', e => {
    if (!modal.classList.contains('open')) return;
    if (e.key === 'Escape') close(); if (e.key === 'ArrowRight') show(cur + 1); if (e.key === 'ArrowLeft') show(cur - 1);
  });
}
})();
