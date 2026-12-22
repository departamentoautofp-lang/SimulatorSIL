'use strict';
/* Mejoras: informe PDF, modo examen, averías de diagnosis, solución de referencia,
   cursores del osciloscopio, indicador de cero central, accesibilidad */
const EXTRA = (() => {
  const LS_EXAM = 'sil-exam';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
  const fmt = (v, d) => fmtN(v, d);
  const now = () => Date.now();
  const hhmm = t => new Date(t).toLocaleString('es-ES', {dateStyle: 'short', timeStyle: 'short'});
  const mmss = ms => { const s = Math.max(0, Math.round(ms / 1000)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  const NOFAULT = {SRC: 1, DMM: 1, PROBE: 1};
  const isComp = b => !TYPES[b.t].wire && !NOFAULT[TYPES[b.t].kind];

  /* ---------------- Estado del examen ---------------- */
  let EX = null;
  try { EX = JSON.parse(localStorage.getItem(LS_EXAM)); } catch (e) { EX = null; }
  const saveEx = () => EX ? localStorage.setItem(LS_EXAM, JSON.stringify(EX)) : localStorage.removeItem(LS_EXAM);
  const exam = () => EX;

  /* ---------------- Averías ---------------- */
  const FN = { // [abierto, cortocircuito] por tipo de componente
    R: ['interrumpida', 'cortocircuitada'], DEC: ['interrumpida', 'cortocircuitada'], LAMP: ['fundida', 'cortocircuitada'],
    D: ['cortado (abierto)', 'perforado (en cortocircuito)'], Z: ['cortado (abierto)', 'perforado (en cortocircuito)'],
    C: ['interrumpido', 'perforado (en cortocircuito)'], SW: ['no cierra', 'contacto pegado'], PTC: ['interrumpida', 'cortocircuitada'],
    NTC: ['interrumpida', 'cortocircuitada'], POT: ['pista interrumpida'], RELAY: ['bobina interrumpida'],
    Q: ['interrumpido', 'perforado base-colector'], HALL: ['sin señal (alimentación interrumpida)'], IND: ['bobina interrumpida', 'bobina en cortocircuito'],
  };
  const faultName = (b, f) => { const n = FN[TYPES[b.t].kind] || ['abierto', 'cortocircuitado']; return label(b) + ' ' + (f === 'short' ? n[1] : n[0]); };
  const faultTypes = b => (FN[TYPES[b.t].kind] || [1, 1]).length > 1 ? ['open', 'short'] : ['open'];
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const diagKey = () => 'sil-diag:' + APP.prac.code;
  let DG = null; // diagnóstico en prácticas {id, f, tries, solved}
  function badges() {
    const show = (DG && !DG.solved) || (EX && EX.averia);
    if (!show) { APP.badges = null; return; }
    const comps = APP.board.filter(isComp).sort((a, b) => a.y - b.y || a.x - b.x);
    APP.badges = {}; comps.forEach((b, i) => APP.badges[b.id] = i + 1);
  }
  function examFault() { // la avería del examen se aplica al componente montado que corresponde
    if (!EX || !EX.averia || !EX.fault || EX.done) return false;
    if (EX.faultId && APP.board.some(b => b.id === EX.faultId && b.f)) return false;
    const spec = parseSpec(EX.fault.spec);
    const b = APP.board.find(x => isComp(x) && TYPES[x.t].kind === spec.kind && valOk(spec, x.v));
    if (!b) { EX.faultId = null; saveEx(); return false; }
    b.f = EX.fault.f; EX.faultId = b.id; saveEx(); return true;
  }
  function onChange(kind) {
    if (kind !== 'board') return;
    if (DG && !APP.board.some(b => b.id === DG.id)) { DG = null; localStorage.removeItem(diagKey()); renderDiag(); }
    if (examFault()) { recompile(); save(); }
    badges(); BOARD.render(); if (DG || (EX && EX.averia)) fillDiagSel();
  }
  function startDiag() {
    const r = checkAssembly(APP.prac, APP.board, APP.inst, {libre: LIBRE});
    if (!r.ok) { APP.toast('Primero completa el montaje y compruébalo: la avería se provoca sobre un circuito correcto.', 'bad'); return; }
    stopDiag(true);
    const cand = APP.board.filter(isComp); if (!cand.length) return;
    const b = pick(cand), f = pick(faultTypes(b));
    b.f = f; DG = {id: b.id, f, tries: 0, solved: false}; localStorage.setItem(diagKey(), JSON.stringify(DG));
    recompile(); save(); badges(); BOARD.render(); renderDiag();
    APP.toast('Avería provocada. Mide con el polímetro y el osciloscopio hasta localizarla.');
  }
  function stopDiag(silent) {
    if (DG) { const b = APP.board.find(x => x.id === DG.id); if (b) delete b.f; }
    DG = null; localStorage.removeItem(diagKey());
    recompile(); save(); badges(); BOARD.render(); if (!silent) renderDiag();
  }
  function fillDiagSel() {
    const s = $('#dgComp'); if (!s) return; const cur = s.value;
    const comps = APP.board.filter(isComp).sort((a, b) => APP.badges && (APP.badges[a.id] - APP.badges[b.id]));
    s.innerHTML = '<option value="">— elige el componente —</option>' + comps.map(b => `<option value="${b.id}" ${b.id === cur ? 'selected' : ''}>${APP.badges ? APP.badges[b.id] + ' · ' : ''}${esc(label(b))}</option>`).join('');
  }
  function renderDiag() {
    const el = $('#diagCard'); if (!el) return;
    if (EX && !EX.averia) { el.style.display = 'none'; return; }
    el.style.display = '';
    const selUI = `<div class="dg-row"><label>Componente averiado <select id="dgComp"></select></label>
      <label>Tipo de avería <select id="dgType"><option value="">— elige —</option><option value="open">Abierto (interrumpido, fundido, cortado)</option><option value="short">Cortocircuitado (perforado, pegado)</option></select></label>`;
    if (EX) {
      const a = EX.answer || {};
      el.innerHTML = `<div class="card-h">Diagnóstico de la avería</div><p class="small">El circuito que montes tiene una avería oculta. Localízala midiendo y anota tu diagnóstico. Los números del panel identifican cada componente.</p>
        ${selUI}<button class="btn primary" id="dgSave">Guardar diagnóstico</button></div><p class="small muted" id="dgMsg">${EX.answer ? 'Diagnóstico guardado. Puedes cambiarlo hasta entregar.' : ''}</p>`;
      fillDiagSel(); if (a.id) $('#dgComp').value = a.id; if (a.f) $('#dgType').value = a.f;
      $('#dgSave').onclick = () => { const id = $('#dgComp').value, f = $('#dgType').value; if (!id || !f) { $('#dgMsg').textContent = 'Elige el componente y el tipo de avería.'; return; }
        const b = APP.board.find(x => x.id === id); EX.answer = {id, f, name: b ? label(b) : '', n: APP.badges && APP.badges[id], at: now()}; saveEx(); $('#dgMsg').textContent = 'Diagnóstico guardado. Puedes cambiarlo hasta entregar.'; };
      return;
    }
    if (!DG) {
      el.innerHTML = `<div class="card-h">Diagnóstico de averías</div><p class="small">Con el circuito ya montado y comprobado, el simulador provoca una avería al azar en un componente (abierto o en cortocircuito). Localízala con el polímetro y el osciloscopio, como en el taller.</p>
        <button class="btn primary" id="dgStart">🔧 Provocar avería al azar</button>`;
      $('#dgStart').onclick = startDiag; return;
    }
    el.innerHTML = `<div class="card-h">Diagnóstico de averías · avería activa</div><p class="small">${DG.solved ? '' : 'Hay una avería oculta en el circuito. Mide, razona y señala qué componente falla y cómo.'}</p>
      ${DG.solved ? '' : selUI + '<button class="btn primary" id="dgChk">Comprobar diagnóstico</button></div>'}
      <p class="small" id="dgMsg"></p><div class="dg-row"><button class="btn" id="dgStop">${DG.solved ? 'Reparar y terminar' : 'Quitar la avería'}</button><button class="btn" id="dgNew">Otra avería</button></div>`;
    fillDiagSel();
    if ($('#dgChk')) $('#dgChk').onclick = () => {
      const id = $('#dgComp').value, f = $('#dgType').value, m = $('#dgMsg');
      if (!id || !f) { m.textContent = 'Elige el componente y el tipo de avería.'; return; }
      DG.tries++;
      const b = APP.board.find(x => x.id === DG.id);
      if (id === DG.id && f === DG.f) { DG.solved = true; localStorage.setItem(diagKey(), JSON.stringify(DG)); badges(); BOARD.render(); renderDiag();
        $('#dgMsg').innerHTML = `<b class="okc">✔ Correcto${DG.tries > 1 ? ` (al ${DG.tries}.º intento)` : ''}:</b> ${esc(faultName(b, DG.f))}.`; }
      else { m.innerHTML = `<b class="koc">✘ No es correcto.</b> ${id === DG.id ? 'El componente es ese, pero el tipo de avería no.' : 'Ese componente funciona bien.'} Sigue midiendo (intento ${DG.tries}).`; localStorage.setItem(diagKey(), JSON.stringify(DG)); }
    };
    $('#dgStop').onclick = () => stopDiag(false);
    $('#dgNew').onclick = startDiag;
  }

  /* ---------------- Solución de referencia (profesor) ---------------- */
  let solIdx = -1, mine = null;
  function typeFor(prac, kind, vals) {
    if (kind === 'SW') { const p = prac.parts.find(([t]) => TYPES[t] && TYPES[t].kind === 'SW'); return p ? p[0] : 'SW'; }
    return kind;
  }
  function valueFor(prac, t, kind, vals) {
    const fromParts = prac.parts.filter(([pt]) => pt === t).map(([, v]) => v);
    if (vals && !vals.includes('*')) { const hit = fromParts.find(v => vals.includes(String(v))); if (hit != null) return hit; const v0 = vals[0]; return isNaN(+v0) || kind === 'Z' ? v0 : +v0; }
    if (fromParts.length) return fromParts[0];
    return kind === 'C' ? 10 : kind === 'DEC' ? 1000 : undefined;
  }
  function layout(prac, ref) {
    const items = [], board = [];
    let id = 1;
    for (const [spec, ...nodes] of ref.c) {
      const {kind, vals} = parseSpec(spec), t = typeFor(prac, kind, vals);
      const b = {id: 's' + (id++), t, v: valueFor(prac, t, kind, vals), x: 0, y: 0, r: 0, st: TYPES[t].toggle ? {closed: false} : t === 'POT' ? {pos: 5} : {}};
      items.push({b, nodes});
    }
    items.sort((a, b) => (a.b.t === 'SRC' ? -1 : 0) - (b.b.t === 'SRC' ? -1 : 0));
    const ext = b => { const g = geom(Object.assign({}, b, {x: 0, y: 0})).body; return {x0: Math.min(...g.map(p => p[0])), x1: Math.max(...g.map(p => p[0])), y0: Math.min(...g.map(p => p[1])), y1: Math.max(...g.map(p => p[1]))}; };
    for (const [gap, m0] of [[2, 1], [1, 1], [1, 0]]) {
      board.length = 0; let cx = m0, cy = m0, rowH = 0, ok = true;
      for (const it of items) {
        const e = ext(it.b);
        if (cx + (e.x1 - e.x0) > BOARD.COLS - m0) { cx = m0; cy += rowH + gap; rowH = 0; }
        it.b.x = cx - e.x0; it.b.y = cy - e.y0; rowH = Math.max(rowH, e.y1 - e.y0);
        if (cy + (e.y1 - e.y0) > BOARD.ROWS) { ok = false; break; }
        board.push(it.b); cx += (e.x1 - e.x0) + gap + 1;
      }
      if (ok) break;
    }
    // cables: une los bornes de cada nudo en cadena (vecino más próximo)
    const nets = {};
    for (const it of items) geom(it.b).terms.forEach((p, j) => { const nm = it.nodes[j]; if (nm) (nets[nm] = nets[nm] || []).push(p); });
    const colOf = nm => nm === 'p' ? '#d22' : nm === 'n' ? '#1d4ed8' : nm === 'u' ? '#e0a400' : '#222';
    for (const [nm, pts] of Object.entries(nets)) {
      const rest = pts.slice(1), chain = [pts[0]];
      while (rest.length) { const last = chain[chain.length - 1]; let bi = 0, bd = 1e9;
        rest.forEach((q, i) => { const d = Math.hypot(q[0] - last[0], q[1] - last[1]); if (d < bd) { bd = d; bi = i; } }); chain.push(rest.splice(bi, 1)[0]); }
      for (let i = 1; i < chain.length; i++) board.push({id: 's' + (id++), t: 'CABLE', a: chain[i - 1], b: chain[i], c: colOf(nm)});
    }
    return board;
  }
  function solution() {
    const p = APP.prac, n = p.refs.length;
    if (solIdx < 0) mine = JSON.parse(JSON.stringify(APP.board));
    solIdx = (solIdx + 1) % n;
    APP.board = layout(p, p.refs[solIdx]);
    for (const k in RT) delete RT[k];
    BOARD.setSel(null); APP.changed('board'); BOARD.render(); solBtns();
    const r = checkAssembly(p, APP.board, APP.inst);
    APP.toast(`Montaje de referencia${n > 1 ? ` (${p.refs[solIdx].name}, ${solIdx + 1} de ${n})` : ''}${r.ok ? '' : ' · aviso: ' + r.msg}. Disposición automática con cables.`);
  }
  function restoreMine() { if (!mine) return; APP.board = mine; mine = null; solIdx = -1; for (const k in RT) delete RT[k]; BOARD.setSel(null); APP.changed('board'); BOARD.render(); solBtns(); }
  function solBtns() {
    const b = $('#solBtn'); if (!b) return; const n = APP.prac.refs.length;
    b.textContent = solIdx < 0 ? '💡 Ver solución' : n > 1 ? `💡 Siguiente variante (${solIdx + 1}/${n})` : '💡 Solución colocada';
    let m = $('#mineBtn'); if (solIdx >= 0 && !m) { b.insertAdjacentHTML('afterend', '<button class="btn noexam" id="mineBtn">↩ Mi montaje</button>'); $('#mineBtn').onclick = restoreMine; }
    if (solIdx < 0 && m) m.remove();
  }

  /* ---------------- Cursores del osciloscopio ---------------- */
  const curOf = S => S.cur || (S.cur = {on: false, ch: 0, y: [2, -1], x: [2, 6]});
  function cursors(g, W, H, S) {
    const c = curOf(S), box = $('#curVals'); if (!c.on) { if (box) box.innerHTML = ''; return; }
    const dx = W / 10, dy = H / 8, col = getComputedStyle(document.body).getPropertyValue('--ch' + (c.ch + 1)).trim();
    g.save(); g.setLineDash([6, 5]); g.lineWidth = 1.4;
    g.strokeStyle = col; c.y.forEach((y, i) => { const py = H / 2 - y * dy; g.beginPath(); g.moveTo(0, py); g.lineTo(W, py); g.stroke(); g.fillStyle = col; g.font = '12px sans-serif'; g.fillText('V' + (i + 1), W - 24, py - 4); });
    g.strokeStyle = '#e8e8e8'; c.x.forEach((x, i) => { const px = x * dx; g.beginPath(); g.moveTo(px, 0); g.lineTo(px, H); g.stroke(); g.fillStyle = '#e8e8e8'; g.fillText('t' + (i + 1), px + 4, 14); });
    g.restore();
    if (!box) return;
    const ch = S.ch[c.ch], v = c.y.map(y => (y - ch.pos) * ch.vdiv), dV = Math.abs(c.y[0] - c.y[1]) * ch.vdiv, dT = Math.abs(c.x[0] - c.x[1]) * S.tdiv;
    const fv = x => fmt(x, Math.abs(x) < 10 ? 2 : 1);
    box.innerHTML = `<span style="color:var(--ch${c.ch + 1})">V1 ${fv(v[0])} V · V2 ${fv(v[1])} V · ΔV ${fv(dV)} V</span><span>Δt ${fmt(dT, dT < 10 ? 2 : 1)} ms${dT > 0 ? ` · 1/Δt ${fmt(1000 / dT, 1000 / dT < 100 ? 1 : 0)} Hz` : ''}</span>`;
  }
  function cursorUI() {
    const sc = $('.scope-card .scope'); if (!sc) return; const S = APP.inst.scope, c = curOf(S);
    sc.insertAdjacentHTML('afterend', `<div class="curbox"><label><input type="checkbox" id="curOn" ${c.on ? 'checked' : ''}> Cursores</label>
      <label>sobre <select id="curCh"><option value="0">CH1</option><option value="1">CH2</option></select></label>
      <span class="muted small">Arrastra las líneas discontinuas sobre la pantalla.</span><div id="curVals" class="curvals"></div></div>`);
    $('#curCh').value = c.ch;
    $('#curOn').onchange = e => { c.on = e.target.checked; };
    $('#curCh').onchange = e => { c.ch = +e.target.value; };
    const cv = $('#scr'); let dragC = null;
    const loc = ev => { const r = cv.getBoundingClientRect(); return [(ev.clientX - r.left) / r.width * 10, 4 - (ev.clientY - r.top) / r.height * 8, r]; };
    cv.style.touchAction = 'none';
    cv.addEventListener('pointerdown', ev => { if (!c.on) return; const [x, y, r] = loc(ev); let best = null, bd = 14;
      c.x.forEach((v, i) => { const d = Math.abs(v - x) * r.width / 10; if (d < bd) { bd = d; best = ['x', i]; } });
      c.y.forEach((v, i) => { const d = Math.abs(v - y) * r.height / 8; if (d < bd) { bd = d; best = ['y', i]; } });
      if (best) { dragC = best; cv.setPointerCapture(ev.pointerId); ev.preventDefault(); } });
    cv.addEventListener('pointermove', ev => { const [x, y] = loc(ev);
      if (c.on && !dragC) { let near = false; const r = cv.getBoundingClientRect(); c.x.forEach(v => { if (Math.abs(v - x) * r.width / 10 < 14) near = 'ew'; }); c.y.forEach(v => { if (Math.abs(v - y) * r.height / 8 < 14) near = 'ns'; }); cv.style.cursor = near ? near + '-resize' : ''; }
      if (!dragC) return; const [a, i] = dragC; if (a === 'x') c.x[i] = Math.max(0, Math.min(10, Math.round(x * 10) / 10)); else c.y[i] = Math.max(-4, Math.min(4, Math.round(y * 10) / 10)); });
    cv.addEventListener('pointerup', () => { dragC = null; });
  }

  /* ---------------- Indicador de cero central (generador inductivo) ---------------- */
  let nv = 0;
  function needle() {
    const n = $('#ndl'); if (!n || !APP.C) return; const e = APP.C.els.find(x => x.k === 'IND');
    let v = 0; if (e && APP.X) v = ENG.vOf(APP.X, e.a) - ENG.vOf(APP.X, e.b);
    const fs = APP.inst.mech.on ? 20 : 0.3; nv += (v - nv) * 0.5;
    const a = Math.max(-1, Math.min(1, nv / fs)) * 63;
    n.setAttribute('transform', `rotate(${a})`);
  }

  /* ---------------- Informe (PDF mediante imprimir) ---------------- */
  function tablesSnapshot() {
    const src = $('#tables'); if (!src || !APP.prac.tables.length) return '';
    const cl = src.cloneNode(true);
    cl.querySelectorAll('input').forEach(i => { const live = src.querySelector(`input[data-t="${i.dataset.t}"][data-r="${i.dataset.r}"][data-c="${i.dataset.c}"]`);
      const s = document.createElement('span'); s.className = 'val ' + (live.className || ''); s.textContent = (live.value || '—') + (live.className === 'good' ? ' ✔' : live.className === 'bad' ? ' ✘' : ''); i.replaceWith(s); });
    return cl.innerHTML;
  }
  function report() {
    const p = APP.prac, name = (EX ? EX.name : ($('#repName') && $('#repName').value.trim())) || '';
    if (!EX) localStorage.setItem('sil-name', name);
    const prevCls = [...document.querySelectorAll('.meas input')].map(i => i.className);
    const asm = checkAssembly(p, APP.board, APP.inst, {libre: LIBRE}), tb = checkTables(true);
    const tbl = tablesSnapshot();
    document.querySelectorAll('.meas input').forEach((i, j) => { if (EX) i.className = ''; else i.className = prevCls[j]; });
    const svg = $('#board').cloneNode(true); svg.removeAttribute('id'); svg.classList.add('rep-board');
    const scr = $('#scr'); let img = '';
    if (scr) { const t = document.createElement('canvas'); t.width = scr.width; t.height = scr.height; const g = t.getContext('2d');
      g.fillStyle = getComputedStyle(document.body).getPropertyValue('--scr-bg').trim() || '#0f1d2e'; g.fillRect(0, 0, t.width, t.height); g.drawImage(scr, 0, 0); img = t.toDataURL('image/png'); }
    const ro = $('#readout') ? [...$('#readout').children].map(e => e.textContent.trim()).filter(Boolean).join(' · ') : '';
    const curv = $('#curVals') ? $('#curVals').textContent : '';
    const dmm = [1, 2].map(m => { const d = APP.inst.dmm[m], l = $('#lcd' + m); return d.mode !== 'OFF' && l ? `M${m}: ${l.textContent.trim()}` : null; }).filter(Boolean).join(' · ');
    let diag = '';
    if (EX && EX.averia) {
      const real = EX.faultId && APP.board.find(b => b.id === EX.faultId), a = EX.answer;
      const okD = a && real && a.id === EX.faultId && a.f === EX.fault.f;
      diag = `<tr><th>Diagnóstico de la avería</th><td>${a ? `${a.n ? 'n.º ' + a.n + ' · ' : ''}${esc(a.name)} — ${a.f === 'short' ? 'cortocircuitado' : 'abierto'}` : 'sin respuesta'}</td></tr>
        <tr><th>Avería provocada</th><td>${real ? esc(faultName(real, EX.fault.f)) : 'no llegó a aplicarse (el componente no se montó)'}${a ? (okD ? ' <b class="okc">✔ diagnóstico correcto</b>' : ' <b class="koc">✘ diagnóstico incorrecto</b>') : ''}</td></tr>`;
    } else if (DG) { const b = APP.board.find(x => x.id === DG.id);
      diag = `<tr><th>Diagnóstico de averías</th><td>${DG.solved ? `Resuelto en ${DG.tries} intento(s): ${esc(faultName(b, DG.f))}` : `Avería activa sin resolver (${DG.tries} intento(s))`}</td></tr>`; }
    const end = EX ? (EX.end || now()) : now();
    const html = `<div class="rep-h"><div><b>Informe de práctica · Simulador ELWE</b><small>CFGS Automoción · Sistemas eléctricos y de seguridad y confortabilidad (0291)</small></div><div class="rep-mode">${EX ? 'EXAMEN' : 'PRÁCTICA'}</div></div>
      <table class="rep-t"><tr><th>Alumno/a</th><td>${esc(name) || '&nbsp;'}</td></tr>
      <tr><th>Práctica</th><td>ELWE ${p.ut === 'UT2' ? 'UK-' : ''}${p.code} · ${esc(p.title)}</td></tr>
      <tr><th>Fecha</th><td>${hhmm(end)}${EX ? ` · inicio ${hhmm(EX.start)} · tiempo empleado ${mmss(end - EX.start)} (de ${EX.t} + ${EX.r} min)` : ''}</td></tr>
      <tr><th>Montaje</th><td>${asm.ok ? '<b class="okc">✔ Coincide con el esquema</b>' + (p.refs.length > 1 ? ` (${esc(asm.variant)})` : '') : '<b class="koc">✘ No coincide con el esquema.</b> ' + esc(asm.msg)}</td></tr>
      ${p.tables.length ? `<tr><th>Tabla de medidas</th><td>${tb ? (tb.n ? `${tb.ok} de ${tb.n} valores dentro de tolerancia (±${Math.round(tb.tol * 100)} %)` : 'sin valores anotados') : 'Sin corrección automática (depende del tiempo y del calentamiento): la valora el profesor.'}</td></tr>` : ''}
      ${diag}
      ${dmm ? `<tr><th>Multímetros al entregar</th><td>${esc(dmm)}</td></tr>` : ''}</table>
      <div class="rep-g"><div><h4>Montaje en el panel</h4>${svg.outerHTML}</div><div><h4>Osciloscopio</h4>${img ? `<img src="${img}" alt="Oscilograma">` : ''}<p class="small">${esc(ro)}${curv ? '<br>Cursores: ' + esc(curv) : ''}</p></div></div>
      ${tbl ? `<h4>Valores anotados</h4><div class="rep-tables">${tbl}</div>` : ''}
      <div class="rep-sign"><div>Firma del alumno/a</div><div>Calificación / observaciones del profesor</div></div>`;
    const R = $('#report'); R.innerHTML = html;
    document.body.classList.add('printing');
    setTimeout(() => { window.print(); }, 60);
  }
  window.addEventListener('afterprint', () => document.body.classList.remove('printing'));

  function renderRep() {
    const el = $('#repCard'); if (!el) return;
    if (EX) { el.innerHTML = `<div class="card-h">Entrega del examen</div><p class="small">Cuando termines, pulsa <b>Entregar</b>: se bloquea el montaje y se genera el informe. En la ventana de impresión elige <b>Guardar como PDF</b>.</p>
      <button class="btn primary" id="exDeliver">📤 Entregar y generar informe</button>`; $('#exDeliver').onclick = deliver; return; }
    el.innerHTML = `<div class="card-h">Informe de la práctica</div><div class="dg-row"><label>Nombre y apellidos <input id="repName" value="${esc(localStorage.getItem('sil-name') || '')}" placeholder="Escribe tu nombre"></label>
      <button class="btn primary" id="repBtn">📄 Generar informe (PDF)</button></div>
      <p class="small muted">Incluye el montaje, la comprobación, la tabla con aciertos y fallos y el oscilograma de la pantalla (congela la imagen con STOP antes). En la ventana de impresión elige «Guardar como PDF».</p>`;
    $('#repBtn').onclick = report;
  }

  /* ---------------- Modo examen ---------------- */
  function modal(html) { const m = $('#modal'); m.innerHTML = `<div class="modal-in">${html}</div>`; m.classList.add('show'); return m; }
  const closeModal = () => $('#modal').classList.remove('show');
  function urlOpts() { return {codes: (QS.get('p') || '').split(',').filter(c => PRACTICES.some(p => p.code === c)), averia: QS.get('averia') === '1', t: +QS.get('t') || 20, r: QS.get('r') != null ? +QS.get('r') : 5}; }
  function examDialog() {
    if (EX) { APP.toast('Ya hay un examen en curso.'); return; }
    if (TEACHER) return teacherDialog();
    const o = urlOpts(), fromUrl = QS.get('examen') === '1';
    const m = modal(`<h3>📝 Modo examen</h3>
      <p>Tendrás <b>${o.t} min</b> para montar y medir y <b>${o.r} min</b> de recogida. ${o.codes.length === 1 ? 'La práctica la ha fijado el profesor.' : 'La práctica se elige al azar.'}${o.averia ? ' El circuito tendrá una <b>avería oculta</b> que debes diagnosticar.' : ''}</p>
      <p class="small muted">Durante el examen no se puede comprobar el montaje ni los valores, ni cambiar de práctica. Al terminar pulsa <b>Entregar</b> y guarda el informe en PDF.</p>
      <label class="blk-l">Nombre y apellidos <input id="exName" value="${esc(localStorage.getItem('sil-name') || '')}"></label>
      <div class="modal-b"><button class="btn" id="exCancel">Cancelar</button><button class="btn primary" id="exGo">Empezar examen</button></div>`);
    $('#exCancel').onclick = () => { closeModal(); if (fromUrl) history.replaceState(null, '', location.pathname + location.hash); };
    $('#exGo').onclick = () => { const name = $('#exName').value.trim(); if (!name) { $('#exName').focus(); return; } localStorage.setItem('sil-name', name); closeModal(); startExam(name, o); };
  }
  function teacherDialog() {
    const m = modal(`<h3>📝 Enlace de examen para el alumnado</h3>
      <label class="blk-l">Práctica <select id="tpP" multiple size="8">${PRACTICES.map(p => `<option value="${p.code}">${p.code} · ${esc(p.title)}</option>`).join('')}</select></label>
      <p class="small muted">Sin selección = al azar entre todas. Con varias seleccionadas (Ctrl + clic), cada alumno recibe una al azar entre ellas.</p>
      <div class="dg-row"><label>Tiempo <input id="tpT" type="number" value="20" min="5" max="120" style="width:64px"> min</label><label>Recogida <input id="tpR" type="number" value="5" min="0" max="30" style="width:64px"> min</label>
      <label><input type="checkbox" id="tpA"> Con avería oculta para diagnosticar</label></div>
      <label class="blk-l">Enlace <input id="tpU" readonly></label>
      <div class="modal-b"><button class="btn" id="tpClose">Cerrar</button><button class="btn primary" id="tpCopy">Copiar enlace</button></div>`);
    const upd = () => { const sel = [...$('#tpP').selectedOptions].map(o => o.value), q = new URLSearchParams({examen: '1'});
      if (sel.length) q.set('p', sel.join(',')); q.set('t', $('#tpT').value); q.set('r', $('#tpR').value); if ($('#tpA').checked) q.set('averia', '1');
      $('#tpU').value = location.origin + location.pathname + '?' + q.toString().replace(/%2C/g, ','); };
    m.oninput = upd; m.onchange = upd; upd();
    $('#tpClose').onclick = closeModal;
    $('#tpCopy').onclick = () => { const u = $('#tpU'); u.select(); (navigator.clipboard ? navigator.clipboard.writeText(u.value) : Promise.reject()).then(() => APP.toast('Enlace copiado. Pásalo al alumnado (aula virtual, correo…).'), () => { document.execCommand('copy'); APP.toast('Enlace copiado.'); }); };
  }
  function startExam(name, o) {
    const pool = o.codes.length ? o.codes : PRACTICES.map(p => p.code), code = pick(pool), prac = PRACTICES.find(p => p.code === code);
    let fault = null;
    if (o.averia) { // componente presente en todas las variantes del esquema
      const kinds = prac.refs.map(v => v.c.map(([s]) => parseSpec(s).kind));
      let ref = prac.refs[prac.refs.length - 1].c.filter(([s]) => !NOFAULT[parseSpec(s).kind] && kinds.every(l => l.includes(parseSpec(s).kind)));
      if (!ref.length) ref = prac.refs[prac.refs.length - 1].c.filter(([s]) => !NOFAULT[parseSpec(s).kind]);
      if (ref.length) { const s = pick(ref)[0], kd = parseSpec(s).kind, n = (FN[kd] || [1, 1]).length; fault = {spec: s, f: n > 1 && Math.random() < 0.5 ? 'short' : 'open'}; } }
    EX = {name, code, start: now(), t: o.t, r: o.r, averia: !!fault, fault, faultId: null, answer: null, done: false};
    saveEx(); localStorage.removeItem('sil-sim:' + code); localStorage.removeItem('sil-diag:' + code);
    history.replaceState(null, '', location.pathname + '#' + code); route(); tick();
  }
  function deliver() {
    if (!EX) return;
    if (!EX.done) { EX.done = true; EX.end = now(); saveEx(); }
    lock(true); tick(); report();
  }
  function lock(on) {
    APP.locked = on; document.querySelectorAll('.meas input, #dgComp, #dgType, #dgSave').forEach(i => i.disabled = on);
  }
  function closeExam() { EX = null; saveEx(); lock(false); document.body.classList.remove('exam'); $('#examBar').className = 'exam-bar'; route(); }
  function tick() {
    const bar = $('#examBar'); if (!bar) return;
    if (!EX) { bar.className = 'exam-bar'; return; }
    const t = (EX.end || now()) - EX.start, T = EX.t * 60e3, Rr = EX.r * 60e3;
    let cls = 'work', msg;
    if (EX.done) { cls = 'done'; msg = `Examen entregado · ${esc(EX.name)} · ${mmss(t)} empleados`; }
    else if (t < T) msg = `Examen · ${esc(EX.name)} · quedan <b>${mmss(T - t)}</b> de montaje y medida`;
    else if (t < T + Rr) { cls = 'rec'; msg = `Tiempo de recogida: <b>${mmss(T + Rr - t)}</b> · termina y pulsa Entregar`; }
    else { cls = 'out'; msg = 'Tiempo agotado · pulsa Entregar para generar el informe'; if (!APP.locked) lock(true); }
    bar.className = 'exam-bar show ' + cls;
    const key = cls + (EX.done ? 'd' : '');
    if (bar.dataset.k !== key) { bar.dataset.k = key; bar.innerHTML = `<span id="exMsg"></span>${EX.done ? '<button class="btn sm" id="exRep">📄 Informe otra vez</button><button class="btn sm" id="exClose">Cerrar examen</button>' : '<button class="btn sm primary" id="exDel">📤 Entregar</button>'}`;
      if ($('#exRep')) $('#exRep').onclick = report; if ($('#exClose')) $('#exClose').onclick = closeExam; if ($('#exDel')) $('#exDel').onclick = deliver; }
    $('#exMsg').innerHTML = msg;
  }

  /* ---------------- Enganches con la aplicación ---------------- */
  function headerBtn(x) {
    if (x === 'big') { const on = document.documentElement.classList.toggle('big'); localStorage.setItem('sil-big', on ? '1' : ''); buildChrome(); }
    if (x === 'exam') examDialog();
  }
  function afterLoad(p) {
    document.body.classList.toggle('exam', !!EX);
    try { DG = EX ? null : JSON.parse(localStorage.getItem(diagKey())); } catch (e) { DG = null; }
    if (DG && !APP.board.some(b => b.id === DG.id && b.f === DG.f)) { DG = null; localStorage.removeItem(diagKey()); }
    solIdx = -1; mine = null;
    if (examFault()) { recompile(); save(); }
    badges(); BOARD.render(); renderDiag(); renderRep(); cursorUI();
    if ($('#solBtn')) $('#solBtn').onclick = solution;
    if (EX && (EX.done || APP.locked)) lock(true);
  }
  document.addEventListener('DOMContentLoaded', () => {
    document.body.insertAdjacentHTML('beforeend', '<div class="exam-bar" id="examBar"></div><div class="modal" id="modal"></div><div id="report"></div>');
    const orig = APP.changed; APP.changed = function (k) { orig.call(APP, k); onChange(k); };
    setInterval(tick, 1000); tick();
    if (QS.get('examen') === '1' && !EX) setTimeout(examDialog, 200);
  });
  if (localStorage.getItem('sil-big') === '1') document.documentElement.classList.add('big');
  return {exam, headerBtn, afterLoad, cursors, needle, report, layout};
})();
