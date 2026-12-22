'use strict';
const $ = (s, r = document) => r.querySelector(s);
const QS = new URLSearchParams(location.search);
const TEACHER = QS.get('profesor') === '1';
const THEMES = [['aula', 'Aula'], ['lab', 'Laboratorio'], ['taller', 'Banco de taller'], ['contraste', 'Alto contraste']];
const LIBRE = QS.get('libre') === '1';
document.body.dataset.theme = QS.get('theme') || localStorage.getItem('sil-theme') || 'aula';
const fmtN = (v, d) => v.toFixed(d).replace('.', ',').replace(/^-(0,0*)$/, '$1');

const APP = {
  prac: null, board: [], inst: null, C: null, X: null, T: 0,
  changed(kind) { if (kind === 'board' || kind === 'toggle') { if (kind === 'board') recompile(); save(); renderProps(); } },
  onSelect() { renderProps(); },
  onCableMode(on) { $('#cableBtn') && $('#cableBtn').classList.toggle('on', on); },
  toast(msg, kind) { const t = $('#toast'); t.textContent = msg; t.className = 'toast show ' + (kind || ''); clearTimeout(t._h); t._h = setTimeout(() => t.className = 'toast', 4200); },
};
function newInst(p) {
  return {src: {on: false, ac: p.src === 'ac', v: p.v0 != null ? p.v0 : 0, vac: 12, rint: ENG.SRC_RINT, lim: false},
    dmm: {1: {mode: 'OFF', fuse: true}, 2: {mode: 'OFF', fuse: true}},
    scope: {ch: [{vdiv: 5, coup: 'DC', pos: 0, on: true}, {vdiv: 5, coup: 'DC', pos: 0, on: true}], tdiv: 5, trig: 0, slope: 1, run: true},
    clock: {run: false, t: 0, speed: 1}, mech: {on: false, rpm: 600, hand: 0}};
}
/* ---------------- Navegación ---------------- */
function buildChrome() {
  $('#themes').innerHTML = THEMES.map(([k, n]) => `<button data-k="${k}" class="${document.body.dataset.theme === k ? 'on' : ''}">${n}</button>`).join('') +
    `<button data-x="big" class="${document.documentElement.classList.contains('big') ? 'on' : ''}" title="Letra y controles más grandes">A+</button><button data-x="exam" class="exam-btn">📝 Examen</button>` + (TEACHER ? '<span class="teacher">Modo profesor</span>' : '');
  $('#themes').onclick = e => { const x = e.target.dataset.x; if (x) { EXTRA.headerBtn(x); return; } const k = e.target.dataset.k; if (!k) return; document.body.dataset.theme = k; localStorage.setItem('sil-theme', k); buildChrome(); BOARD.render(); };
  const cur = APP.prac && APP.prac.code;
  $('#side').innerHTML = GROUPS.map(([g, l]) => `<h4>${g}</h4>` + l.map(c => {
    const p = PRACTICES.find(x => x.code === c);
    return p ? `<a href="#${c}" class="${c === cur ? 'on' : ''}"><span>${c}</span>${p.title}</a>` : `<a class="soon"><span>${c}</span>${SOON[c]}</a>`; }).join('')).join('');
}
function route() {
  let code = decodeURIComponent(location.hash.slice(1)) || PRACTICES[0].code;
  const ex = EXTRA.exam(); if (ex && ex.code !== code) { code = ex.code; history.replaceState(null, '', '#' + code); }
  const p = PRACTICES.find(x => x.code === code) || PRACTICES[0];
  load(p); buildChrome(); window.scrollTo(0, 0);
}
window.addEventListener('hashchange', route);
/* ---------------- Carga de una práctica ---------------- */
function save() { if (!APP.prac) return; const ins = [...document.querySelectorAll('.meas input')].map(i => i.value);
  localStorage.setItem('sil-sim:' + APP.prac.code, JSON.stringify({board: APP.board.map(b => { const c = Object.assign({}, b); delete c._glow; delete c._on; delete c._bad; return c; }), ins})); }
function load(p) {
  APP.prac = p; APP.inst = newInst(p); for (const k in RT) delete RT[k]; ENG.MECH.theta = 0; ENG.MECH.omega = 0;
  let saved = {}; try { saved = JSON.parse(localStorage.getItem('sil-sim:' + p.code)) || {}; } catch (e) {}
  APP.board = saved.board || [];
  const parts = p.parts.map(([t, v]) => ({t, v: v != null ? v : t === 'DEC' ? 1000 : undefined}));
  $('#main').innerHTML = `
  <section class="title-card"><div class="code">ELWE ${p.ut === 'UT2' ? 'UK-' : ''}${p.code} · ${p.ut}</div><h1>${p.title}</h1><p>${p.montaje}</p></section>
  <div class="grid2">
    <section class="card"><div class="card-h">Esquema eléctrico (manual de prácticas)</div><img class="esq" src="img/esquemas/${p.fig}" alt="Esquema ${p.code}" id="esqImg"></section>
    <section class="card"><div class="card-h">Desarrollo</div><ol class="steps">${p.steps.map(s => `<li>${s}</li>`).join('')}</ol>
      <div class="card-h" style="margin-top:12px">Material</div><ul class="mat">${p.material.map(s => `<li>${s}</li>`).join('')}</ul></section>
  </div>
  <section class="card bench">
    <div class="bench-h"><div class="card-h">Panel de montaje · coloca los bloques como en el esquema</div>
      <div class="tools"><button class="btn" id="cableBtn" title="Clic en dos casquillos para tender un cable">🔌 Cable</button><button class="btn" id="rotBtn" title="Tecla R">⟳ Girar</button><button class="btn" id="delBtn" title="Tecla Supr">🗑 Quitar</button><button class="btn" id="clrBtn">Vaciar panel</button><button class="btn primary noexam" id="chkBtn">✔ Comprobar montaje</button>${TEACHER ? '<button class="btn noexam" id="solBtn" title="Coloca el montaje de referencia en el panel">💡 Ver solución</button>' : ''}</div></div>
    <div class="bench-body">
      <div class="palette" id="palette">
        <h5>Componentes</h5>${parts.map(x => palItem(x.t, x.v)).join('')}
        <h5>Conexiones</h5>${palItem('W1')}${palItem('W2')}${palItem('WL')}${palItem('WT')}${palItem('WX')}
        <h5>Instrumentos</h5>${palItem('SRC')}${palItem('DMM1')}${palItem('DMM2')}${palItem('Y1')}${palItem('Y2')}
      </div>
      <div class="board-wrap"><svg id="board" class="bsvg"></svg><div class="props" id="props"></div><div class="assembly" id="asm"></div></div>
    </div>
    <p class="hint">Arrastra los bloques al panel. Clic en un bloque para seleccionarlo; arrástralo fuera del panel para retirarlo. <b>R</b> gira, <b>Supr</b> quita. Los interruptores y pulsadores se accionan con un clic. Como en el banco ELWE, cada borne de componente va en su propio casquillo: une los componentes con conectores (recto, en ángulo, en T, en cruz) o con cables.</p>
  </section>
  <div class="inst-row">
    <section class="card"><div class="card-h">Fuente de alimentación</div><div id="srcPanel"></div></section>
    <section class="card"><div class="card-h">Multímetro 1</div><div id="dmm1"></div></section>
    <section class="card"><div class="card-h">Multímetro 2</div><div id="dmm2"></div></section>
  </div>
  ${p.clock ? `<section class="card"><div class="card-h">Cronómetro</div><div id="clock"></div></section>` : ''}
  ${p.gen ? `<section class="card"><div class="card-h">Accionamiento del generador ${p.gen === 'hall' ? '(barrera Hall y rotor con pantallas)' : '(generador inductivo y rueda disparadora)'}</div><div id="mech"></div></section>` : ''}
  <section class="card scope-card"><div class="card-h">Osciloscopio de doble traza</div>
    <div class="scope"><div class="screen"><canvas id="scr" width="560" height="448"></canvas><div class="readout" id="readout"></div></div><div class="knobs" id="knobs"></div></div></section>
  <section class="card" ${p.tables.length ? '' : 'style="display:none"'}><div class="card-h">Tablas de medidas</div><div id="tables"></div>
    <div class="tbl-actions"><button class="btn primary noexam" id="tblChk">Comprobar valores</button><button class="btn" id="tblClr">Borrar tabla</button><span id="tblMsg" class="noexam"></span></div></section>
  <section class="card" id="diagCard"></section>
  <section class="card" id="repCard"></section>`;
  // paleta
  $('#palette').addEventListener('pointerdown', e => { const it = e.target.closest('.pal'); if (!it || it.classList.contains('used')) return; e.preventDefault(); BOARD.setCableMode(false); BOARD.startNew(it.dataset.t, it.dataset.v === undefined ? undefined : parseV(it.dataset.t, it.dataset.v), e); });
  $('#palette').insertAdjacentHTML('beforeend', `<h5>Cables</h5><div class="pal" id="palCable"><svg viewBox="-8 -24 112 48"><path d="M0 0 Q48 30 96 0" stroke="#d22" stroke-width="4" fill="none"/><circle cx="0" cy="0" r="6" fill="#d22"/><circle cx="96" cy="0" r="6" fill="#d22"/></svg><span>Cable de conexión</span></div>`);
  $('#palCable').onclick = () => BOARD.setCableMode(!BOARD.cableMode);
  $('#cableBtn').onclick = () => BOARD.setCableMode(!BOARD.cableMode);
  $('#rotBtn').onclick = () => BOARD.rotateSel(); $('#delBtn').onclick = () => BOARD.deleteSel();
  $('#clrBtn').onclick = () => { if (!APP.board.length) return; APP.board = []; BOARD.setSel(null); APP.changed('board'); BOARD.render(); };
  $('#chkBtn').onclick = checkMontaje;
  $('#esqImg').onclick = () => { $('#lightbox img').src = $('#esqImg').src; $('#lightbox').classList.add('show'); };
  BOARD.init($('#board'), APP);
  renderSrc(); renderDmms(); renderKnobs(); renderTables(saved.ins || []); if (p.clock) renderClock(); if (p.gen) renderMech();
  recompile(); renderProps(); EXTRA.afterLoad(p);
}
function parseV(t, v) { return ['R', 'C', 'DEC'].includes(t) ? +v : v; }
function palItem(t, v) {
  const T = TYPES[t], fake = {t, v, r: 0, st: T.toggle ? {closed: false} : t === 'POT' ? {pos: 5} : {}};
  const vb = t === 'WL' ? '-12 -26 72 88' : t === 'WT' ? '-10 -26 116 88' : t === 'WX' ? '-10 -56 116 116' : t === 'RELAY' || t === 'Q' ? '-24 -24 144 144' : t === 'HALL' || t === 'IND' ? '-56 -24 124 144' : t === 'POT' ? '-8 -26 112 104' : T.len === 1 ? '-30 -26 108 52' : '-8 -30 112 64';
  const name = fake.v != null && !['DEC'].includes(t) ? label(fake) : T.name;
  return `<div class="pal" data-t="${t}" ${v != null ? `data-v="${v}"` : ''}><svg viewBox="${vb}">${BOARD.symbol(fake)}</svg><span>${name}</span></div>`;
}
function refreshPalette() { document.querySelectorAll('.pal[data-t]').forEach(el => { const t = el.dataset.t; el.classList.toggle('used', !!(TYPES[t].unique && APP.board.some(b => b.t === t))); }); }
/* ---------------- Propiedades del bloque seleccionado ---------------- */
function renderProps() {
  refreshPalette();
  const el = $('#props'); if (!el) return; const b = APP.board.find(x => x.id === BOARD.sel);
  if (!b) { el.innerHTML = '<span class="muted">Ningún bloque seleccionado</span>'; return; }
  const T = TYPES[b.t]; let h = `<b>${b.t === 'CABLE' ? 'Cable de conexión' : label(b)}</b>`;
  if (T.toggle) h += `<button class="btn sm" id="pTog">${b.st.closed ? 'Abrir' : 'Cerrar'} (${T.name.toLowerCase()})</button>`;
  if (b.t === 'DEC') h += `<label>R2 <select id="pDec">${[100, 200, 500, 1000, 2000].map(v => `<option value="${v}" ${v === b.v ? 'selected' : ''}>${fmtR(v)}</option>`).join('')}</select></label>`;
  if (b.t === 'POT') h += `<label>Cursor <input type="range" id="pPot" min="0" max="10" step="1" value="${b.st.pos}"> <span>${b.st.pos}</span> partes</label>`;
  if (TEACHER && !['W1', 'W2', 'CABLE', 'SRC', 'DMM1', 'DMM2', 'Y1', 'Y2'].includes(b.t))
    h += `<label class="fault">🔧 Avería oculta <select id="pFault"><option value="">ninguna</option><option value="open" ${b.f === 'open' ? 'selected' : ''}>interrumpido (abierto)</option>${['RELAY', 'POT'].includes(b.t) ? '' : `<option value="short" ${b.f === 'short' ? 'selected' : ''}>cortocircuitado</option>`}</select></label>`;
  if (TEACHER && (b.t === 'PTC' || b.t === 'NTC') && RT[b.id]) h += `<span class="muted" id="pTemp"></span>`;
  el.innerHTML = h;
  if ($('#pTog')) $('#pTog').onclick = () => { b.st.closed = !b.st.closed; APP.changed('toggle'); BOARD.render(); };
  if ($('#pDec')) $('#pDec').onchange = e => { b.v = +e.target.value; APP.changed('board'); BOARD.render(); };
  if ($('#pPot')) $('#pPot').oninput = e => { b.st.pos = +e.target.value; e.target.nextElementSibling.textContent = b.st.pos; recompile(); save(); BOARD.render(); };
  if ($('#pFault')) $('#pFault').onchange = e => { b.f = e.target.value || undefined; APP.changed('board'); };
}
function checkMontaje() {
  const r = checkAssembly(APP.prac, APP.board, APP.inst, {libre: LIBRE}), el = $('#asm');
  APP.board.forEach(b => delete b._bad); if (r.clash) { r.clash.flat().forEach(b => b._bad = true); BOARD.render(); }
  el.className = 'assembly show ' + (r.ok ? 'ok' : 'ko');
  el.innerHTML = r.ok ? `✔ Montaje correcto: coincide con el esquema${APP.prac.refs.length > 1 ? ` (${r.variant})` : ''}.` : '✘ ' + r.msg;
}
/* ---------------- Simulación ---------------- */
let MB = {}, SB = null, lastFrame = 0, lastUI = 0;
function recompile() {
  APP.C = compile(APP.board, APP.inst); APP.X = null;
  const dt = simDt(); const nm = Math.max(4, Math.round(0.04 / dt)), ns = Math.round(0.25 / dt);
  MB = {1: {v: new Float64Array(nm), n: 0, i: 0}, 2: {v: new Float64Array(nm), n: 0, i: 0}};
  SB = {dt, n: 0, i: 0, size: ns, c: [new Float32Array(ns), new Float32Array(ns)]};
  const a = $('#asm'); if (a) a.className = 'assembly';
}
function simDt() { const C = APP.C; return !C ? 1e-3 : C.relay ? 2e-5 : C.dyn ? 5e-5 : 1e-3; }
function frame(now) {
  const realDt = Math.min(0.2, (now - lastFrame) / 1000 || 0); lastFrame = now;
  const C = APP.C, I = APP.inst;
  if (C && C.n > 1) {
    const dt = simDt(); if (dt !== SB.dt) recompile();
    const N = Math.round(0.02 / dt); let ipk = 0, fuse = 0;
    const V = i => ENG.vOf(APP.X, i), t0 = performance.now(), M = I.mech;
    let om = 0;
    if (C.gen) { if (M.on) om = M.rpm / 60 * 2 * Math.PI; else { const d = M.hand - ENG.MECH.theta; om = Math.max(-40, Math.min(40, d / 0.1)); if (Math.abs(d) < 1e-4) om = 0; } }
    ENG.MECH.omega = om;
    for (let s = 0; s < N; s++) {
      if (C.gen) { ENG.MECH.theta += om * dt; if (!M.on && Math.abs(M.hand - ENG.MECH.theta) < Math.abs(om * dt)) { ENG.MECH.theta = M.hand; ENG.MECH.omega = om = 0; } }
      if ((s & 15) === 0 && performance.now() - t0 > 12) break;
      APP.X = ENG.step(C, APP.T, dt, APP.X); ENG.commit(C, APP.X, dt); APP.T += dt;
      for (const m of [1, 2]) { const mt = C.meters[m]; if (!mt) continue; const v = V(mt.a) - V(mt.b), B = MB[m]; B.v[B.i] = v; B.i = (B.i + 1) % B.v.length; B.n = Math.min(B.n + 1, B.v.length);
        const d = I.dmm[m]; if ((d.mode === 'ADC' || d.mode === 'AAC') && d.fuse && Math.abs(v) > 0.4) fuse = m; }
      for (const c of [1, 2]) { const p = C.probes[c]; SB.c[c - 1][SB.i] = p ? V(p.a) - V(p.b) : NaN; }
      SB.i = (SB.i + 1) % SB.size; SB.n = Math.min(SB.n + 1, SB.size);
      if (C.srcEl && I.src.on) { const s = I.src, vs = s.ac ? s.vac * Math.SQRT2 * Math.sin(2 * Math.PI * 50 * (APP.T - dt)) : s.v; ipk = Math.max(ipk, Math.abs((vs - (V(C.srcEl.a) - V(C.srcEl.b))) / s.rint)); }
    }
    ENG.thermal(C, realDt * (APP.prac.clock ? I.clock.speed : 1));
    const s = I.src;
    if (ipk > ENG.SRC_ILIM * 1.02) { s.rint *= Math.min(50, ipk / ENG.SRC_ILIM * 1.05); }
    else if (s.rint > ENG.SRC_RINT && ipk < ENG.SRC_ILIM * 0.85) s.rint = Math.max(ENG.SRC_RINT, s.rint * 0.7);
    s.lim = s.rint > ENG.SRC_RINT * 3;
    if (fuse) { I.dmm[fuse].fuse = false; recompile(); APP.toast(`¡Se ha fundido el fusible del multímetro ${fuse}! Un amperímetro siempre va en serie.`, 'bad'); }
    for (const l of C.lamps) { const b = APP.board.find(x => x.id === l.id); if (b) b._glow = Math.pow(Math.min(1.3, l.e.st.p / l.e.L.pn), 0.7); }
    for (const b of APP.board) if (b.t === 'RELAY' && RT[b.id]) b._on = RT[b.id].closed;
  }
  if (APP.prac && APP.prac.clock && I.clock.run) I.clock.t += realDt * I.clock.speed;
  if (now - lastUI > 250) { lastUI = now; updateDmms(); updateSrc(); updateClock(); if (C && (C.lamps.length || C.relay || C.gen)) BOARD.render(); updateTemp(); }
  if (I && I.scope.run) drawScope();
  if (APP.prac && APP.prac.gen) updateMech();
  requestAnimationFrame(frame);
}
/* ---------------- Fuente ---------------- */
function renderSrc() {
  const p = APP.prac, s = APP.inst.src;
  $('#srcPanel').innerHTML = `<div class="src">
    <button class="toggle ${s.on ? 'on' : ''}" id="srcOn">${s.on ? 'ON' : 'OFF'}</button>
    ${p.src === 'both' ? `<div class="seg" id="srcType"><button data-ac="0" class="${!s.ac ? 'on' : ''}">CC ⎓</button><button data-ac="1" class="${s.ac ? 'on' : ''}">CA ~</button></div>` : `<span class="tag">${s.ac ? '12 V CA ~' : '0 … 12 V CC ⎓'}</span>`}
    <span class="led" id="srcLim" title="Limitación de corriente">LIM</span></div>
    <div class="dial ${s.ac ? 'fixed' : ''}"><input type="range" id="srcV" min="0" max="12" step="0.01" value="${s.ac ? 12 : s.v}" ${s.ac ? 'disabled' : ''}>
    <div class="scale">${[0, 2, 4, 6, 8, 10, 12].map(v => `<span>${v}</span>`).join('')}</div>
    <div class="fine"><button class="btn sm" data-d="-0.1">−</button><button class="btn sm" data-d="-0.01">− fino</button><button class="btn sm" data-d="0.01">+ fino</button><button class="btn sm" data-d="0.1">+</button></div>
    <p class="muted small">Ajusta la tensión con el voltímetro: la escala del mando es orientativa.</p></div>`;
  $('#srcOn').onclick = () => { s.on = !s.on; renderSrc(); BOARD.render(); };
  if ($('#srcType')) $('#srcType').onclick = e => { const b = e.target.closest('button'); if (!b) return; s.ac = b.dataset.ac === '1'; renderSrc(); recompile(); BOARD.render(); };
  $('#srcV').oninput = e => { s.v = +e.target.value; };
  $('#srcPanel .fine').onclick = e => { const d = e.target.dataset.d; if (!d || s.ac) return; s.v = Math.min(12, Math.max(0, +(s.v + +d).toFixed(2))); $('#srcV').value = s.v; };
}
function updateSrc() { const l = $('#srcLim'); if (l) l.classList.toggle('on', APP.inst.src.lim && APP.inst.src.on); }
/* ---------------- Multímetros ---------------- */
const MODES = [['OFF', 'OFF'], ['VDC', 'V⎓'], ['VAC', 'V~'], ['ADC', 'mA⎓'], ['AAC', 'mA~'], ['OHM', 'Ω']];
function renderDmms() {
  for (const m of [1, 2]) {
    const d = APP.inst.dmm[m];
    $('#dmm' + m).innerHTML = `<div class="dmm"><div class="lcd" id="lcd${m}">&nbsp;</div>
      <div class="modes">${MODES.map(([k, n]) => `<button data-k="${k}" class="${d.mode === k ? 'on' : ''}">${n}</button>`).join('')}</div>
      <div class="dmm-f"><span id="dmmPl${m}" class="muted small"></span>${!d.fuse ? `<button class="btn sm" id="fuse${m}">Cambiar fusible</button>` : ''}</div></div>`;
    $('#dmm' + m + ' .modes').onclick = e => { const b = e.target.closest('button'); if (!b) return; d.mode = b.dataset.k; renderDmms(); recompile(); BOARD.render(); };
    if ($('#fuse' + m)) $('#fuse' + m).onclick = () => { d.fuse = true; renderDmms(); recompile(); };
  }
  updateDmms();
}
function autoFmt(v, unit) {
  const a = Math.abs(v);
  if (unit === 'V') { if (a >= 200) return [fmtN(v, 0), 'V']; if (a >= 20) return [fmtN(v, 1), 'V']; if (a >= 2) return [fmtN(v, 2), 'V']; return [fmtN(v, 3), 'V']; }
  if (unit === 'mA') { if (a >= 200) return [fmtN(v, 0), 'mA']; if (a >= 20) return [fmtN(v, 1), 'mA']; if (a >= 2) return [fmtN(v, 2), 'mA']; return [fmtN(v, 3), 'mA']; }
  if (unit === 'Ω') { if (a < 200) return [fmtN(v, 1), 'Ω']; if (a < 2000) return [fmtN(v, 0), 'Ω']; if (a < 2e4) return [fmtN(v / 1e3, 2), 'kΩ']; if (a < 2e5) return [fmtN(v / 1e3, 1), 'kΩ']; if (a < 2e6) return [fmtN(v / 1e3, 0), 'kΩ']; return [fmtN(v / 1e6, 2), 'MΩ']; }
}
function stats(B) { if (!B || !B.n) return {dc: 0, ac: 0}; let s = 0; for (let i = 0; i < B.n; i++) s += B.v[i]; const m = s / B.n; let q = 0; for (let i = 0; i < B.n; i++) q += (B.v[i] - m) ** 2; return {dc: m, ac: Math.sqrt(q / B.n)}; }
function ohms(m) {
  const I = APP.inst, st = stats(MB[m]); if (I.src.on && (Math.abs(st.dc) > 0.05 || st.ac > 0.05)) return null; // medida en circuito con tensión
  for (const it of [1e-3, 1e-6]) {
    const C = compile(APP.board, I, {ohm: m, itest: it}); const mt = C.meters[m]; if (!mt) return Infinity;
    const x = ENG.step(C, 0, 0, null, {cold: true}); const v = ENG.vOf(x, mt.a) - ENG.vOf(x, mt.b);
    if (Math.abs(v) < 2.5) return v / it;
  }
  return Infinity;
}
function updateDmms() {
  for (const m of [1, 2]) {
    const el = $('#lcd' + m); if (!el) continue; const d = APP.inst.dmm[m], placed = APP.board.some(b => b.t === 'DMM' + m);
    $('#dmmPl' + m).textContent = placed ? '' : 'Colócalo en el panel (bloque M' + m + ').';
    let s = '&nbsp;', u = '';
    if (d.mode !== 'OFF') {
      if (!placed) s = '- - - -';
      else if (d.mode === 'OHM') { const r = ohms(m); if (r === null) { s = 'Err'; u = 'Ω'; } else if (!isFinite(r) || r > 2e7) { s = 'OL'; u = 'MΩ'; } else [s, u] = autoFmt(r, 'Ω'); }
      else if ((d.mode === 'ADC' || d.mode === 'AAC') && !d.fuse) { s = 'FUSE'; }
      else { const st = stats(MB[m]); const a = d.mode === 'ADC' || d.mode === 'AAC';
        let v = d.mode.endsWith('DC') ? st.dc : st.ac; if (a) v *= 1000; [s, u] = autoFmt(v, a ? 'mA' : 'V'); u += d.mode.endsWith('DC') ? ' ⎓' : ' ~'; }
    }
    el.innerHTML = `${s}<small>${u}</small>`;
  }
}
/* ---------------- Osciloscopio ---------------- */
const VDIVS = [0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 50], TDIVS = [0.1, 0.2, 0.5, 1, 2, 5, 10, 20];
function renderKnobs() {
  const S = APP.inst.scope, f = v => String(v).replace('.', ',');
  const sel = (id, arr, val, unit) => `<select data-id="${id}">${arr.map(a => `<option value="${a}" ${a == val ? 'selected' : ''}>${f(a)} ${unit}</option>`).join('')}</select>`;
  const ch = i => `<div class="kg"><h5><i style="background:var(--ch${i + 1})"></i>CH${i + 1} · Y${i + 1}</h5><div class="knob"></div>
    <label>Escala</label>${sel('v' + i, VDIVS, S.ch[i].vdiv, 'V/div')}<label>Acoplamiento</label>${sel('c' + i, ['DC', 'AC', 'GND'], S.ch[i].coup, '')}
    <label>Posición</label><input type="range" data-id="p${i}" min="-4" max="4" step="0.2" value="${S.ch[i].pos}"></div>`;
  $('#knobs').innerHTML = ch(0) + ch(1) + `<div class="kg"><h5>Base de tiempos</h5><div class="knob"></div><label>Tiempo</label>${sel('t', TDIVS, S.tdiv, 'ms/div')}
    <label>Disparo</label><select data-id="tr"><option value="0" ${S.trig === 0 ? 'selected' : ''}>CH1</option><option value="1" ${S.trig === 1 ? 'selected' : ''}>CH2</option></select>
    <select data-id="sl"><option value="1" ${S.slope === 1 ? 'selected' : ''}>flanco ↑</option><option value="-1" ${S.slope === -1 ? 'selected' : ''}>flanco ↓</option></select>
    <button class="btn sm" data-id="run" style="margin-top:8px;width:100%">${S.run ? '■ STOP' : '▶ RUN'}</button></div>`;
}
document.addEventListener('input', e => { const id = e.target.dataset && e.target.dataset.id; if (!id || !e.target.closest('#knobs')) return; scopeSet(id, e.target.value); });
document.addEventListener('click', e => { const b = e.target.closest('#knobs button'); if (b) { APP.inst.scope.run = !APP.inst.scope.run; renderKnobs(); } });
function scopeSet(id, v) { const S = APP.inst.scope;
  if (id === 't') S.tdiv = +v; else if (id === 'tr') S.trig = +v; else if (id === 'sl') S.slope = +v;
  else if (id[0] === 'v') S.ch[+id[1]].vdiv = +v; else if (id[0] === 'c') S.ch[+id[1]].coup = v; else if (id[0] === 'p') S.ch[+id[1]].pos = +v; }
function drawScope() {
  const cv = $('#scr'); if (!cv) return; const g = cv.getContext('2d'), W = cv.width, H = cv.height, cs = getComputedStyle(document.body), col = n => cs.getPropertyValue(n).trim();
  const S = APP.inst.scope; g.clearRect(0, 0, W, H); const dx = W / 10, dy = H / 8; g.lineWidth = 1;
  for (let i = 0; i <= 10; i++) { g.strokeStyle = col(i === 5 ? '--grid-axis' : '--grid'); g.beginPath(); g.moveTo(i * dx + .5, 0); g.lineTo(i * dx + .5, H); g.stroke(); }
  for (let j = 0; j <= 8; j++) { g.strokeStyle = col(j === 4 ? '--grid-axis' : '--grid'); g.beginPath(); g.moveTo(0, j * dy + .5); g.lineTo(W, j * dy + .5); g.stroke(); }
  g.strokeStyle = col('--grid-axis'); for (let i = 0; i < 50; i++) { g.beginPath(); g.moveTo(i * W / 50, H / 2 - 3); g.lineTo(i * W / 50, H / 2 + 3); g.stroke(); g.beginPath(); g.moveTo(W / 2 - 3, i * H / 40); g.lineTo(W / 2 + 3, i * H / 40); g.stroke(); }
  const ro = `<span style="color:var(--ch1)">CH1 ${String(S.ch[0].vdiv).replace('.', ',')} V/div ${S.ch[0].coup}</span><span style="color:var(--ch2)">CH2 ${String(S.ch[1].vdiv).replace('.', ',')} V/div ${S.ch[1].coup}</span><span>${String(S.tdiv).replace('.', ',')} ms/div</span>`;
  const R = $('#readout'); if (!SB || !SB.n || !APP.C) { EXTRA.cursors(g, W, H, S); R.innerHTML = ro; return; }
  const dt = SB.dt, span = S.tdiv * 10 / 1000, ns = Math.min(SB.n, Math.max(2, Math.round(span / dt)));
  const at = (c, j) => SB.c[c][(SB.i - SB.n + j + SB.size * 2) % SB.size]; // j = 0 … SB.n-1 (antiguo → reciente)
  // disparo automático
  const tc = S.trig, nAvail = SB.n; let start = nAvail - ns, mn = Infinity, mx = -Infinity;
  for (let j = Math.max(0, nAvail - Math.round(0.1 / dt)); j < nAvail; j++) { const v = at(tc, j); if (v < mn) mn = v; if (v > mx) mx = v; }
  let trig = false;
  if (isFinite(mn) && mx - mn > 0.05) { const lv = (mn + mx) / 2;
    for (let j = nAvail - ns - 1; j > 0; j--) { const a = at(tc, j - 1), b = at(tc, j); if (S.slope > 0 ? (a < lv && b >= lv) : (a > lv && b <= lv)) { start = j; trig = true; break; } } }
  start = Math.max(0, start);
  const glow = +col('--glow');
  [0, 1].forEach(c => {
    const ch = S.ch[c]; if (!APP.C.probes[c + 1]) return;
    let mean = 0; if (ch.coup === 'AC') { let s = 0; for (let j = 0; j < nAvail; j++) s += at(c, j); mean = s / nAvail; }
    g.strokeStyle = col('--ch' + (c + 1)); g.lineWidth = 2.2; g.shadowColor = g.strokeStyle; g.shadowBlur = glow; g.beginPath();
    const step = Math.max(1, Math.floor(ns / 1400));
    for (let j = 0; j < ns && start + j < nAvail; j += step) {
      let v = ch.coup === 'GND' ? 0 : at(c, start + j) - mean; const x = j / (span / dt) * W, y = H / 2 - (v / ch.vdiv + ch.pos) * dy;
      j ? g.lineTo(x, Math.max(-5, Math.min(H + 5, y))) : g.moveTo(x, Math.max(-5, Math.min(H + 5, y)));
    }
    g.stroke(); g.shadowBlur = 0;
    // marca de referencia 0 V
    g.fillStyle = g.strokeStyle; const y0 = H / 2 - ch.pos * dy; g.beginPath(); g.moveTo(0, y0 - 6); g.lineTo(9, y0); g.lineTo(0, y0 + 6); g.fill();
  });
  EXTRA.cursors(g, W, H, S);
  R.innerHTML = ro + `<span style="margin-left:auto">${!APP.C.probes[1] && !APP.C.probes[2] ? 'sin sondas' : trig ? '● TRIG' : '○ AUTO'}</span>`;
}
/* ---------------- Cronómetro (PTC / NTC) ---------------- */
function renderClock() {
  const c = APP.inst.clock;
  $('#clock').innerHTML = `<div class="clock"><div class="lcd small" id="clk">0 s</div><button class="btn" id="clkRun">${c.run ? '■ Parar' : '▶ Iniciar'}</button><button class="btn" id="clkRst">Poner a 0</button>
   <label>Velocidad <select id="clkSp">${[1, 5, 10].map(v => `<option value="${v}" ${v === c.speed ? 'selected' : ''}>×${v}</option>`).join('')}</select></label>
   <span class="muted small">La velocidad acelera también el calentamiento del componente.</span></div>`;
  $('#clkRun').onclick = () => { c.run = !c.run; renderClock(); };
  $('#clkRst').onclick = () => { c.t = 0; updateClock(); };
  $('#clkSp').onchange = e => { c.speed = +e.target.value; };
}
function updateClock() { const e = $('#clk'); if (e) e.textContent = Math.floor(APP.inst.clock.t) + ' s'; }
function updateTemp() { const e = $('#pTemp'); if (!e) return; const r = RT[BOARD.sel]; if (r) e.textContent = `T = ${r.T.toFixed(0)} °C`; }
/* ---------------- Accionamiento del generador ---------------- */
function renderMech() {
  const M = APP.inst.mech, hall = APP.prac.gen === 'hall';
  let rot = '';
  for (let i = 0; i < 4; i++) { const a0 = i * Math.PI / 2;
    if (hall) { const a1 = a0 + 0.62 * Math.PI / 2; rot += `<path d="M${62 * Math.cos(a0)} ${62 * Math.sin(a0)} A62 62 0 0 1 ${62 * Math.cos(a1)} ${62 * Math.sin(a1)}" stroke="var(--fg)" stroke-width="9" fill="none"/>`; }
    else rot += `<path d="M0 0 L${70 * Math.cos(a0)} ${70 * Math.sin(a0)}" stroke="var(--fg)" stroke-width="22" stroke-linecap="square"/>`; }
  const stator = hall ? `<rect x="50" y="-14" width="28" height="28" rx="3" fill="var(--accent)" opacity=".85"/><text x="64" y="32" text-anchor="middle" class="mt">barrera</text>`
    : `<path d="M78 -12 h30 v24 h-30z" fill="var(--accent)" opacity=".85"/><text x="94" y="32" text-anchor="middle" class="mt">estátor</text>`;
  $('#mech').innerHTML = `<div class="mech"><svg viewBox="-110 -100 240 200" class="rotor"><circle r="${hall ? 46 : 40}" fill="var(--side-bg)" stroke="var(--muted)"/><g id="rotG">${rot}</g><circle r="8" fill="var(--muted)"/>${stator}</svg>
    <div class="mech-c"><button class="toggle ${M.on ? 'on' : ''}" id="mOn">Motor ${M.on ? 'ON' : 'OFF'}</button>
    <label>Revoluciones <input type="range" id="mRpm" min="100" max="2000" step="50" value="${M.rpm}"> <b id="mRpmV">${M.rpm} min⁻¹</b></label>
    <div class="scale"><span>bajas</span><span>medias</span><span>altas</span></div>
    <label class="${M.on ? 'dis' : ''}">Girar con la mano (motor parado) <input type="range" id="mHand" min="0" max="360" step="1" value="${Math.round(M.hand * 180 / Math.PI)}" ${M.on ? 'disabled' : ''}></label>
    ${hall ? '' : `<div class="needle"><svg viewBox="-100 -106 200 118"><path d="M-80 0 A80 80 0 0 1 80 0" class="arc"/>${[-1, -.5, 0, .5, 1].map(f => { const a = f * 1.1; return `<path d="M${76 * Math.sin(a)} ${-76 * Math.cos(a)} L${86 * Math.sin(a)} ${-86 * Math.cos(a)}" class="tick"/>`; }).join('')}<text x="-88" y="10">−</text><text x="0" y="-88" text-anchor="middle">0</text><text x="82" y="10">+</text><path id="ndl" d="M0 0 L0 -74" class="ptr"/><circle r="5" class="hub"/></svg><span class="muted small">Indicador de cero central (sentido de la tensión inducida; escala ${M.on ? 'gruesa' : 'sensible'})</span></div>`}
    <p class="muted small">${hall ? 'Con el motor parado, gira el rotor hasta meter o sacar una pantalla de la barrera.' : 'Con el motor parado, mueve el control: cuanto más rápido giras la rueda, más tensión se induce. Fíjate en el sentido de la aguja al acercarse y al alejarse cada diente.'}</p></div></div>`;
  $('#mOn').onclick = () => { M.on = !M.on; if (!M.on) M.hand = ENG.MECH.theta; renderMech(); };
  $('#mRpm').oninput = e => { M.rpm = +e.target.value; $('#mRpmV').textContent = M.rpm + ' min⁻¹'; };
  $('#mHand').oninput = e => { const target = +e.target.value * Math.PI / 180; const cur = ((ENG.MECH.theta % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI); M.hand = ENG.MECH.theta + (target - cur); };
}
function updateMech() { const g = $('#rotG'); if (g) g.setAttribute('transform', `rotate(${ENG.MECH.theta * 180 / Math.PI})`); EXTRA.needle(); }
/* ---------------- Tablas ---------------- */
function renderTables(saved) {
  let n = 0;
  $('#tables').innerHTML = APP.prac.tables.map((t, ti) => `<table class="meas">${t.map((row, ri) => `<tr>${row.map((c, ci) =>
    ri === 0 || ci === 0 && row.length > 1 && isNaN(parseFloat(c)) && c !== '' ? `<th>${c}</th>` : c !== '' ? `<td class="given">${c}</td>` : `<td><input data-t="${ti}" data-r="${ri}" data-c="${ci}" value="${(saved[n++] || '').replace(/"/g, '')}"></td>`).join('')}</tr>`).join('')}</table>`).join('');
  $('#tables').oninput = save;
  $('#tblChk').onclick = checkTables;
  $('#tblClr').onclick = () => { document.querySelectorAll('.meas input').forEach(i => { i.value = ''; i.className = ''; }); $('#tblMsg').textContent = ''; save(); };
}
function lamp51() { // valores esperados 5.1 con el modelo de la lámpara (amperímetro 1 Ω)
  const U = [0.5, 1, 2, 4, 6, 8, 10], L = ENG.LAMPS['12V'];
  const I = U.map(u => { let R = L.rc; for (let i = 0; i < 200; i++) { const i_ = u / (R + 1); R = ENG.lampR(L, i_ * i_ * R); } return u / (R + 1); });
  return [null, [null, ...I.map(i => i * 1000)], [null, ...U.map((u, j) => u / I[j])]];
}
function checkTables(quiet) {
  const p = APP.prac; let ok = 0, n = 0;
  const exp = p.exp === 'lamp51' ? [lamp51()] : p.exp;
  if (!exp) { if (!quiet) $('#tblMsg').textContent = 'Esta tabla depende del tiempo y del calentamiento: no tiene corrección automática.'; return null; }
  const tol = p.tol || 0.10;
  document.querySelectorAll('.meas input').forEach(inp => {
    inp.className = '';
    const e = exp[+inp.dataset.t] && exp[+inp.dataset.t][+inp.dataset.r] && exp[+inp.dataset.t][+inp.dataset.r][+inp.dataset.c];
    if (e == null || inp.value.trim() === '') return;
    const raw = inp.value.trim().replace(',', '.'), v = parseFloat(raw); n++;
    const near = (x, y) => Math.abs(x - y) <= Math.max(tol * Math.abs(y), 0.06 + (Math.abs(y) > 50 ? 1 : 0));
    let good;
    if (e.txt) good = new RegExp(e.txt, 'i').test(inp.value.trim());
    else if (e === 'OL') good = /^(ol|∞|inf|infinito)/i.test(raw) || v > 1e6;
    else if (typeof e === 'number') good = !isNaN(v) && near(v, e);
    else if (e.alt) good = !isNaN(v) && e.alt.some(a => near(v, a));
    else if (e.r) good = !isNaN(v) && v >= e.r[0] && v <= e.r[1];
    else if (e.abs) good = !isNaN(v) && Math.abs(v) >= e.abs[0] && Math.abs(v) <= e.abs[1];
    inp.className = good ? 'good' : 'bad'; if (good) ok++;
  });
  if (quiet) return {ok, n, tol};
  $('#tblMsg').textContent = n ? `${ok} de ${n} valores dentro de tolerancia (±${Math.round(tol * 100)} %).` : 'Escribe primero los valores medidos.';
}
/* ---------------- Arranque ---------------- */
document.addEventListener('DOMContentLoaded', () => {
  $('#lightbox').onclick = () => $('#lightbox').classList.remove('show');
  route(); requestAnimationFrame(frame);
});
