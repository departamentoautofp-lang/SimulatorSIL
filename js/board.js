'use strict';
/* Panel base reticular: dibujo de bloques, arrastrar y soltar, cables */
const BOARD = (() => {
  const COLS = 16, ROWS = 10, M = 26, P = PITCH;
  const W = COLS * P + 2 * M, H = ROWS * P + 2 * M;
  let svg, app, drag = null, cableStart = null, sel = null, nextId = 1, cableMode = false;
  const CABLE_COLORS = ['#d22', '#1d4ed8', '#222', '#e0a400'];
  let cableColor = 0;

  const st = s => `stroke="var(--sym)" stroke-width="2.2" fill="none" ${s || ''}`;
  function txt(x, y, s, r, cls = 'lbl') { // texto siempre derecho
    return `<text class="${cls}" x="${x}" y="${y}" transform="rotate(${-r * 90} ${x} ${y})" text-anchor="middle" dominant-baseline="middle">${s}</text>`;
  }
  function body(L, h = 15) { return `<rect class="blk" x="6" y="${-h}" width="${L * P - 12}" height="${2 * h}" rx="5"/>`; }
  function studs(pts, cols) { return pts.map((p, i) => `<circle class="stud" cx="${p[0]}" cy="${p[1]}" r="5.5" ${cols && cols[i] ? `style="fill:${cols[i]}"` : ''}/>`).join(''); }
  function symbol(b) {
    const T = TYPES[b.t], r = b.r || 0, L = T.len || 2, S = L * P, cx = S / 2;
    const lead = (x1, x2) => `<path d="M${x1} 0H${x2}" ${st()}/>`;
    const val = s => txt(cx, 24, s, r);
    switch (b.t) {
      case 'W1': case 'W2': return `<rect class="wireblk" x="-7" y="-7" width="${S + 14}" height="14" rx="7"/><path d="M0 0H${S}" stroke="var(--wire)" stroke-width="4" stroke-linecap="round"/>` + studs([[0,0],[S,0]]);
      case 'WL': case 'WT': case 'WX': { const pts = TYPES[b.t].terms.map(([x, y]) => [x * P, y * P]), c = b.t === 'WL' ? [P, 0] : [P, 0];
        const arms = pts.filter(q => q[0] !== c[0] || q[1] !== c[1]);
        return arms.map(q => { const x0 = Math.min(q[0], c[0]) - 7, y0 = Math.min(q[1], c[1]) - 7; return `<rect class="wireblk" x="${x0}" y="${y0}" width="${Math.abs(q[0] - c[0]) + 14}" height="${Math.abs(q[1] - c[1]) + 14}" rx="7"/>`; }).join('') +
          arms.map(q => `<path d="M${c[0]} ${c[1]}L${q[0]} ${q[1]}" stroke="var(--wire)" stroke-width="4" stroke-linecap="round"/>`).join('') + studs(pts); }
      case 'R': case 'DEC': return body(L) + lead(0, cx - 18) + `<rect x="${cx - 18}" y="-7" width="36" height="14" ${st()}/>` + lead(cx + 18, S) +
        (b.t === 'DEC' ? `<path d="M${cx - 14} 12 L${cx + 16} -14" ${st()}/><path d="M${cx + 16} -14 l-8 1 l5 5z" fill="var(--sym)"/>` : '') + val(b.t === 'DEC' ? 'R2 ' + fmtR(b.v) : fmtR(b.v)) + studs([[0,0],[S,0]]);
      case 'LAMP': { const on = (b._glow || 0); return body(L) + lead(0, cx - 12) + lead(cx + 12, S) +
        `<circle cx="${cx}" cy="0" r="16" fill="#ffd84a" opacity="${Math.min(0.95, on)}" class="glow"/><circle cx="${cx}" cy="0" r="12" ${st()}/><path d="M${cx - 8.5} -8.5 L${cx + 8.5} 8.5 M${cx + 8.5} -8.5 L${cx - 8.5} 8.5" ${st()}/>` + val(b.v === '10V' ? '10 V 0,2 A' : '12 V 0,1 A') + studs([[0,0],[S,0]]); }
      case 'D': case 'Z': return body(L) + lead(0, cx - 9) + lead(cx + 9, S) + `<path d="M${cx - 9} -10 L${cx - 9} 10 L${cx + 9} 0 Z" fill="var(--sym)"/>` +
        (b.t === 'Z' ? `<path d="M${cx + 4} -12 L${cx + 9} -10 L${cx + 9} 10 L${cx + 14} 12" ${st()}/>` : `<path d="M${cx + 9} -10 V10" ${st()}/>`) +
        val(b.t === 'Z' ? 'ZD ' + b.v.replace('.', ',') : b.v === 'Ge' ? 'Ge AA143' : 'Si 1N4007') + studs([[0,0],[S,0]], ['var(--plus)', null]);
      case 'C': return body(L) + lead(0, cx - 4) + lead(cx + 4, S) + `<path d="M${cx - 4} -12 V12 M${cx + 4} -12 V12" stroke="var(--sym)" stroke-width="3.5"/>` + val(String(b.v).replace('.', ',') + ' µF') + studs([[0,0],[S,0]]);
      case 'SW': case 'CONM': case 'PB': { const c = b.st && b.st.closed;
        return body(L) + lead(0, cx - 16) + lead(cx + 16, S) + `<circle cx="${cx - 16}" cy="0" r="2.5" fill="var(--sym)"/><circle cx="${cx + 16}" cy="0" r="2.5" fill="var(--sym)"/>` +
          (c ? `<path d="M${cx - 16} 0 L${cx + 16} -2" ${st()}/>` : `<path d="M${cx - 16} 0 L${cx + 12} -14" ${st()}/>`) +
          (b.t === 'PB' ? `<path d="M${cx - 2} ${c ? -1 : -7} V-20 M${cx - 8} -20 H${cx + 4}" ${st('stroke-dasharray="3 2"')}/>` : `<path d="M${cx - 2} ${c ? -1 : -7} V-18" ${st('stroke-dasharray="3 2"')}/>`) +
          txt(cx, 24, c ? 'cerrado' : 'abierto', r, 'lbl ' + (c ? 'on' : '')) + studs([[0,0],[S,0]]); }
      case 'PTC': case 'NTC': return body(L) + lead(0, cx - 18) + `<rect x="${cx - 18}" y="-7" width="36" height="14" ${st()}/>` + lead(cx + 18, S) +
        `<path d="M${cx - 14} 12 L${cx + 10} -12 H${cx + 16}" ${st()}/>` + val(b.t + ' ϑ') + studs([[0,0],[S,0]]);
      case 'POT': { const pos = b.st && b.st.pos != null ? b.st.pos : 5, wx = 18 + (S - 36) * pos / 10;
        return `<rect class="blk" x="6" y="-15" width="${S - 12}" height="${P + 22}" rx="5"/>` + lead(0, 18) + `<rect x="18" y="-7" width="${S - 36}" height="14" ${st()}/>` + lead(S - 18, S) +
          `<path d="M${cx} ${P} V30 H${wx} V10" ${st()}/><path d="M${wx} 8 l-5 9 h10z" fill="var(--sym)"/>` + txt(cx + 22, 30, '1 kΩ', r) + txt(wx, -22, pos, r, 'lbl small') + studs([[0,0],[S,0],[cx,P]]); }
      case 'RELAY': { const on = b._on;
        return `<rect class="blk" x="-16" y="-16" width="${2 * P + 32}" height="${2 * P + 32}" rx="6"/>` +
          `<path d="M0 0 V30 M0 66 V${2 * P}" ${st()}/><rect x="-11" y="30" width="22" height="36" ${st()} ${on ? 'style="fill:var(--accent);fill-opacity:.25"' : ''}/>` +
          txt(-2, -9, 'A1', r, 'lbl small') + txt(-2, 2 * P + 9, 'A2', r, 'lbl small') + txt(26, 48, 'K1', r) +
          `<path d="M${2 * P} ${2 * P} H80 V76 M${2 * P} 48 H80 V54 M${2 * P} 0 H64 V30" ${st()}/>` +
          (on ? `<path d="M80 76 L64 32" ${st()}/>` : `<path d="M80 76 L80 54" ${st()}/>`) +
          `<path d="M11 48 H${on ? 72 : 79}" ${st('stroke-dasharray="5 4"')}/>` +
          txt(2 * P + 10, -2, '1', r, 'lbl small') + txt(2 * P + 10, 40, '2', r, 'lbl small') + txt(2 * P + 10, 2 * P - 8, '3', r, 'lbl small') +
          studs([[0,0],[0,2 * P],[2 * P,0],[2 * P,P],[2 * P,2 * P]]); }
      case 'Q': { const bd = b.v === 'BD135';
        return `<rect class="blk" x="-16" y="-16" width="${2 * P + 32}" height="${2 * P + 32}" rx="6"/><circle cx="54" cy="${P}" r="28" ${st()}/>` +
          `<path d="M0 ${P} H40 M40 ${P - 16} V${P + 16} M40 ${P - 7} L70 22 L${2 * P} 22 V0 M40 ${P + 7} L70 74 L${2 * P} 74 V${2 * P}" ${st()}/><path d="M70 74 l-12 -2 l6 -9z" fill="var(--sym)"/>` +
          txt(14, P - 12, 'B', r, 'lbl small') + txt(2 * P + 10, 8, 'C', r, 'lbl small') + txt(2 * P + 10, 2 * P - 8, 'E', r, 'lbl small') +
          txt(54, 2 * P + 6, bd ? 'BD 135' : 'BC 108 C', r) + studs([[0, P], [2 * P, 0], [2 * P, 2 * P]]); }
      case 'HALL': case 'IND': { const hall = b.t === 'HALL', th = ENG.MECH.theta;
        let rot = '';
        if (hall) for (let i = 0; i < 4; i++) { const a0 = th + i * Math.PI / 2, a1 = a0 + 0.62 * Math.PI / 2; rot += `<path d="M${-14 + 20 * Math.cos(a0)} ${P + 20 * Math.sin(a0)} A20 20 0 0 1 ${-14 + 20 * Math.cos(a1)} ${P + 20 * Math.sin(a1)}" stroke="var(--sym)" stroke-width="4" fill="none"/>`; }
        else for (let i = 0; i < 4; i++) { const a = th + i * Math.PI / 2; rot += `<path d="M-14 ${P} L${-14 + 21 * Math.cos(a)} ${P + 21 * Math.sin(a)}" stroke="var(--sym)" stroke-width="7" stroke-linecap="square"/>`; }
        return `<rect class="blk" x="-${P + 2}" y="-16" width="${2 * P + 20}" height="${2 * P + 32}" rx="6"/><circle cx="-14" cy="${P}" r="3" fill="var(--sym)"/>${rot}` +
          (hall ? `<rect x="14" y="${P - 14}" width="14" height="28" ${st()}/><path d="M28 ${P - 8} H${P} V0 M28 ${P} H${P} M28 ${P + 8} H${P} V${2 * P}" ${st()}/>` +
            txt(P - 12, -6, '+', r, 'lbl') + txt(P - 12, P - 8, 'o', r, 'lbl') + txt(P - 12, 2 * P + 6, '−', r, 'lbl') + txt(-14, 2 * P + 4, 'Hall', r, 'lbl small') +
            studs([[P, 0], [P, P], [P, 2 * P]], ['var(--plus)', '#2a8f3a', '#222'])
          : `<rect x="12" y="${P - 16}" width="12" height="32" fill="var(--sym)"/><path d="M24 ${P - 10} H${P} V0 M24 ${P + 10} H${P} V${2 * P}" ${st()}/>` + txt(-14, 2 * P + 4, 'G ~', r, 'lbl small') + studs([[P, 0], [P, 2 * P]])); }
      case 'SRC': { const s = APP.inst.src;
        return body(L, 18) + lead(0, cx - 16) + lead(cx + 16, S) + `<circle cx="${cx}" cy="0" r="16" ${st()}/>` + txt(cx, 1, s.ac ? '~' : '=', r, 'lbl big') +
          txt(14, -24, s.ac ? '12 V~' : '+', r, 'lbl') + txt(S - 12, -24, s.ac ? '0' : '−', r, 'lbl') + txt(cx, 30, 'Fuente', r, 'lbl small') + studs([[0,0],[S,0]], ['var(--plus)', 'var(--minus)']); }
      case 'DMM1': case 'DMM2': { const d = APP.inst.dmm[TYPES[b.t].n], m = {OFF: '–', VDC: 'V', VAC: 'V', ADC: 'A', AAC: 'A', OHM: 'Ω'}[d.mode];
        return body(L, 18) + lead(0, cx - 16) + lead(cx + 16, S) + `<circle cx="${cx}" cy="0" r="16" class="meter" ${st()}/>` + txt(cx, 1, m, r, 'lbl big') +
          txt(cx, 30, 'M' + TYPES[b.t].n, r, 'lbl small') + txt(14, -24, 'V/A', r, 'lbl small') + txt(S - 12, -24, 'COM', r, 'lbl small') + studs([[0,0],[S,0]], ['var(--plus)', '#222']); }
      case 'Y1': case 'Y2': { const n = TYPES[b.t].n;
        return body(L, 18) + lead(0, cx - 16) + lead(cx + 16, S) + `<circle cx="${cx}" cy="0" r="16" ${st()}/><path d="M${cx - 7} -8 v16 M${cx + 7} -8 v16 M${cx - 7} 0 h-6 M${cx + 7} 0 h6" ${st()}/>` +
          txt(cx, 30, 'Y' + n, r, 'lbl') + txt(S - 12, -24, '⏚', r, 'lbl small') + studs([[0,0],[S,0]], [`var(--ch${n})`, '#222']); }
    }
    return '';
  }
  function blockSVG(b) {
    if (b.t === 'CABLE') {
      const [x1, y1] = pos(b.a), [x2, y2] = pos(b.b), mx = (x1 + x2) / 2, my = (y1 + y2) / 2 + Math.max(24, Math.hypot(x2 - x1, y2 - y1) * 0.18);
      return `<g class="block cable ${sel === b.id ? 'sel' : ''}" data-id="${b.id}"><path d="M${x1} ${y1} Q${mx} ${my} ${x2} ${y2}" stroke="#0003" stroke-width="7" fill="none" transform="translate(1.5 2.5)"/>
        <path class="hit" d="M${x1} ${y1} Q${mx} ${my} ${x2} ${y2}" stroke="transparent" stroke-width="16" fill="none"/>
        <path d="M${x1} ${y1} Q${mx} ${my} ${x2} ${y2}" stroke="${b.c}" stroke-width="4.5" fill="none" stroke-linecap="round"/>
        <circle cx="${x1}" cy="${y1}" r="6" fill="${b.c}"/><circle cx="${x2}" cy="${y2}" r="6" fill="${b.c}"/></g>`;
    }
    const [x, y] = pos([b.x, b.y]);
    return `<g class="block ${sel === b.id ? 'sel' : ''} ${b._bad ? 'bad' : ''}" data-id="${b.id}" transform="translate(${x} ${y}) rotate(${(b.r || 0) * 90})">${symbol(b)}</g>`;
  }
  const pos = ([x, y]) => [M + x * P, M + y * P];
  function render() {
    const board = app.board;
    let s = `<rect class="panel" x="0" y="0" width="${W}" height="${H}" rx="10"/>`;
    for (let i = 0; i <= COLS; i++) for (let j = 0; j <= ROWS; j++) s += `<circle class="sock" cx="${M + i * P}" cy="${M + j * P}" r="4.2"/>`;
    s += board.filter(b => b.t !== 'CABLE').map(blockSVG).join('') + board.filter(b => b.t === 'CABLE').map(blockSVG).join('');
    if (app.badges) for (const b of board) { const n = app.badges[b.id]; if (!n) continue; const c = centerOff(b.t, b.r || 0), [x, y] = pos([b.x + c[0], b.y + c[1]]);
      s += `<g class="badge" pointer-events="none"><circle cx="${x}" cy="${y - 20}" r="10"/><text x="${x}" y="${y - 19.5}" text-anchor="middle" dominant-baseline="middle">${n}</text></g>`; }
    if (drag && drag.ghost) s += blockSVG(drag.ghost);
    if (cableStart && drag && drag.cablePt) { const [a, b] = pos(cableStart), [c, d] = drag.cablePt; s += `<path d="M${a} ${b} L${c} ${d}" stroke="${CABLE_COLORS[cableColor]}" stroke-width="3" stroke-dasharray="6 5"/>`; }
    if (cableStart) { const [a, b] = pos(cableStart); s += `<circle cx="${a}" cy="${b}" r="9" fill="none" stroke="var(--accent)" stroke-width="3"/>`; }
    svg.innerHTML = s;
  }
  function toBoard(ev) {
    const pt = svg.createSVGPoint(); pt.x = ev.clientX; pt.y = ev.clientY;
    const p = pt.matrixTransform(svg.getScreenCTM().inverse()); return [p.x, p.y];
  }
  const snap = ([px, py]) => [Math.round((px - M) / P), Math.round((py - M) / P)];
  function inBounds(p) { return p[0] >= 0 && p[1] >= 0 && p[0] <= COLS && p[1] <= ROWS; }
  function valid(nb, ignoreId) {
    const g = geom(nb); if (!g.body.every(inBounds)) return false;
    if (nb.t === 'CABLE') return k(nb.a) !== k(nb.b);
    const inner = new Set(g.inner.map(k)), body = new Set(g.body.map(k)), tset = g.terms.map(k).sort().join('|');
    for (const b of app.board) {
      if (b.id === ignoreId || b.t === 'CABLE') continue;
      const h = geom(b);
      if (h.body.some(p => inner.has(k(p)))) return false;
      if (h.inner.some(p => body.has(k(p)))) return false;
      if (h.terms.map(k).sort().join('|') === tset) return false;
    }
    return true;
  }
  // centro del bloque en coordenadas locales de rejilla para arrastrar desde el centro
  function centerOff(t, r) {
    const T = TYPES[t]; if (T.body) { const n = T.body.length; return rotPt([T.body.reduce((a, p) => a + p[0], 0) / n, T.body.reduce((a, p) => a + p[1], 0) / n], r); }
    const L = T.len || 2; return rotPt([L / 2, 0], r);
  }
  function placeAt(nb, ptr) { const c = centerOff(nb.t, nb.r || 0); nb.x = Math.round((ptr[0] - M) / P - c[0]); nb.y = Math.round((ptr[1] - M) / P - c[1]); }
  function startNew(t, v, ev) {
    if (app.locked) return;
    if (TYPES[t].unique && app.board.some(b => b.t === t)) return;
    drag = {isNew: true, ghost: {id: 'ghost', t, v, x: -9, y: -9, r: 0, st: TYPES[t].toggle ? {closed: false} : t === 'POT' ? {pos: 5} : {}}};
    setSel(null); move(ev);
  }
  function move(ev) {
    if (!drag) return;
    const p = toBoard(ev);
    if (drag.cable) { drag.cablePt = p; render(); return; }
    if (drag.id && !drag.moved) { if (Math.hypot(ev.clientX - drag.sx, ev.clientY - drag.sy) < 5) return; drag.moved = true;
      const b = app.board.find(b => b.id === drag.id); drag.ghost = Object.assign({}, b, {id: 'ghost'}); drag.orig = b; app.board = app.board.filter(x => x !== b); }
    if (!drag.ghost) return;
    if (drag.ghost.t === 'CABLE') { const d = snap(p); const o = drag.orig; const dx = d[0] - drag.p0[0], dy = d[1] - drag.p0[1]; drag.ghost.a = [o.a[0] + dx, o.a[1] + dy]; drag.ghost.b = [o.b[0] + dx, o.b[1] + dy]; }
    else placeAt(drag.ghost, p);
    drag.ghost._bad = !valid(drag.ghost); render();
  }
  function up(ev) {
    if (!drag) return;
    const d = drag; drag = null;
    if (d.cable) return render();
    if (d.id && !d.moved) { // clic
      const b = app.board.find(x => x.id === d.id); setSel(b.id);
      if (TYPES[b.t].toggle && app.pointerOnBody) { b.st.closed = !b.st.closed; app.changed('toggle'); }
      return render();
    }
    const overBoard = (() => { const r = svg.getBoundingClientRect(); return ev.clientX >= r.left && ev.clientX <= r.right && ev.clientY >= r.top && ev.clientY <= r.bottom; })();
    if (d.ghost && overBoard && !d.ghost._bad) {
      const nb = Object.assign({}, d.ghost, {id: d.orig ? d.orig.id : 'b' + (nextId++)}); delete nb._bad; if (!d.orig) delete RT[nb.id];
      app.board.push(nb); setSel(nb.id); app.changed('board');
    } else if (d.orig && overBoard) { app.board.push(d.orig); app.changed('board'); }
    else if (d.orig) { app.changed('board'); setSel(null); } // arrastrado fuera: se retira
    render();
  }
  function setSel(id) { sel = id; app.onSelect(id); }
  function rotateSel() {
    const b = app.board.find(x => x.id === sel); if (!b || b.t === 'CABLE') return;
    const nb = Object.assign({}, b, {r: ((b.r || 0) + 1) % 4});
    // girar alrededor del centro
    const c0 = centerOff(b.t, b.r || 0), c1 = centerOff(b.t, nb.r);
    nb.x = Math.round(b.x + c0[0] - c1[0]); nb.y = Math.round(b.y + c0[1] - c1[1]);
    if (valid(nb, b.id)) { Object.assign(b, {r: nb.r, x: nb.x, y: nb.y}); app.changed('board'); render(); }
    else app.toast('No se puede girar aquí: choca con otra pieza o se sale del panel.');
  }
  function deleteSel() { if (!sel) return; delete RT[sel]; app.board = app.board.filter(b => b.id !== sel); setSel(null); app.changed('board'); render(); }
  function init(el, a) {
    svg = el; app = a; svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    nextId = 1 + Math.max(0, ...app.board.map(b => +String(b.id).slice(1) || 0));
    svg.addEventListener('pointerdown', ev => {
      if (app.locked) return;
      const g = ev.target.closest('.block'); const p = toBoard(ev);
      if (cableMode) {
        const n = snap(p); if (!inBounds(n)) return;
        if (!cableStart) { cableStart = n; drag = {cable: true, cablePt: p}; render(); }
        else {
          const nb = {id: 'b' + (nextId++), t: 'CABLE', a: cableStart, b: n, c: CABLE_COLORS[cableColor]};
          if (valid(nb)) { app.board.push(nb); cableColor = (cableColor + 1) % CABLE_COLORS.length; app.changed('board'); }
          cableStart = null; drag = null; render();
        }
        return;
      }
      if (g) { ev.preventDefault(); app.pointerOnBody = true; drag = {id: g.dataset.id, sx: ev.clientX, sy: ev.clientY, p0: snap(p)}; }
      else { setSel(null); render(); }
    });
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('keydown', ev => {
      if (ev.target.closest('input,select,textarea') || app.locked) return;
      if (ev.key === 'r' || ev.key === 'R') { if (drag && drag.ghost) { drag.ghost.r = ((drag.ghost.r || 0) + 1) % 4; move(ev.lastPointer || {clientX: lastPtr[0], clientY: lastPtr[1]}); } else rotateSel(); }
      if (ev.key === 'Delete' || ev.key === 'Backspace') deleteSel();
      if (ev.key === 'Escape') { cableStart = null; drag = null; setCableMode(false); render(); }
    });
    window.addEventListener('pointermove', ev => { lastPtr = [ev.clientX, ev.clientY]; });
    render();
  }
  let lastPtr = [0, 0];
  function setCableMode(on) { cableMode = on; cableStart = null; app.onCableMode(on); render(); }
  return {valid, init, render, startNew, rotateSel, deleteSel, setCableMode, get cableMode() { return cableMode; }, get sel() { return sel; }, setSel: id => { setSel(id); render(); }, symbol, centerOff, W, H, COLS, ROWS};
})();
