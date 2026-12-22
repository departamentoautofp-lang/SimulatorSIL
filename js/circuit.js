'use strict';
/* Piezas del panel reticular y conversión del montaje en circuito */
const PITCH = 48;
const TYPES = {
  W1:   {name: 'Conector recto', len: 1, wire: true},
  W2:   {name: 'Conector recto (2)', len: 2, wire: true},
  WL:   {name: 'Conector en ángulo', wire: true, terms: [[0,0],[1,0],[1,1]], body: [[0,0],[1,0],[1,1]]},
  WT:   {name: 'Conector en T', wire: true, terms: [[0,0],[1,0],[2,0],[1,1]], body: [[0,0],[1,0],[2,0],[1,1]]},
  WX:   {name: 'Conector en cruz', wire: true, terms: [[0,0],[1,0],[2,0],[1,-1],[1,1]], body: [[0,0],[1,0],[2,0],[1,-1],[1,1]]},
  CABLE:{name: 'Cable de conexión', wire: true},
  R:    {name: 'Resistencia', kind: 'R'},
  LAMP: {name: 'Lámpara', kind: 'LAMP'},
  D:    {name: 'Diodo', kind: 'D', polar: true},
  Z:    {name: 'Diodo Z', kind: 'Z', polar: true},
  C:    {name: 'Condensador', kind: 'C'},
  SW:   {name: 'Interruptor de tecla', kind: 'SW', toggle: true},
  CONM: {name: 'Conmutador', kind: 'SW', toggle: true},
  PB:   {name: 'Pulsador', kind: 'SW', toggle: true},
  PTC:  {name: 'Resistencia PTC', kind: 'PTC'},
  NTC:  {name: 'Resistencia NTC', kind: 'NTC'},
  POT:  {name: 'Potenciómetro 1 kΩ lin.', kind: 'POT', terms: [[0,0],[2,0],[1,1]], body: [[0,0],[1,0],[2,0],[1,1]]},
  RELAY:{name: 'Relé', kind: 'RELAY', terms: [[0,0],[0,2],[2,0],[2,1],[2,2]],
         body: [[0,0],[1,0],[2,0],[0,1],[1,1],[2,1],[0,2],[1,2],[2,2]]},
  DEC:  {name: 'Década de resistencias', kind: 'DEC', polar: false},
  Q:    {name: 'Transistor NPN', kind: 'Q', terms: [[0,1],[2,0],[2,2]],
         body: [[0,0],[1,0],[2,0],[0,1],[1,1],[2,1],[0,2],[1,2],[2,2]]},
  HALL: {name: 'Generador Hall (accionamiento)', kind: 'HALL', unique: true, terms: [[1,0],[1,1],[1,2]], body: [[0,0],[1,0],[0,1],[1,1],[0,2],[1,2]]},
  IND:  {name: 'Generador inductivo (accionamiento)', kind: 'IND', unique: true, terms: [[1,0],[1,2]], body: [[0,0],[1,0],[0,1],[1,1],[0,2],[1,2]]},
  SRC:  {name: 'Fuente de alimentación', kind: 'SRC', unique: true, polar: true},
  DMM1: {name: 'Multímetro 1', kind: 'DMM', unique: true, polar: true, n: 1},
  DMM2: {name: 'Multímetro 2', kind: 'DMM', unique: true, polar: true, n: 2},
  Y1:   {name: 'Sonda Y1 (CH1)', kind: 'PROBE', unique: true, polar: true, n: 1},
  Y2:   {name: 'Sonda Y2 (CH2)', kind: 'PROBE', unique: true, polar: true, n: 2},
};
const rotPt = ([x, y], r) => { for (let i = 0; i < r; i++) [x, y] = [-y, x]; return [x, y]; };
function geom(b) {
  if (b.t === 'CABLE') return {terms: [b.a, b.b], body: [b.a, b.b], inner: []};
  const T = TYPES[b.t], L = T.len || 2;
  const tl = T.terms || [[0,0],[L,0]];
  const bl = T.body || Array.from({length: L + 1}, (_, i) => [i, 0]);
  const g = p => { const [x, y] = rotPt(p, b.r || 0); return [b.x + x, b.y + y]; };
  const terms = tl.map(g), body = bl.map(g);
  const tk = new Set(terms.map(k));
  return {terms, body, inner: body.filter(p => !tk.has(k(p)))};
}
const k = p => p[0] + ',' + p[1];

function unionFind() {
  const p = {}; const f = x => (p[x] === undefined ? (p[x] = x) : p[x] === x ? x : (p[x] = f(p[x])));
  return {f, u: (a, b) => { a = f(a); b = f(b); if (a !== b) p[a] = b; }};
}

/* ---------- Circuito para el motor ---------- */
const RT = {}; // estados persistentes por bloque
function rt(id, init) { return RT[id] || (RT[id] = init); }

function compile(board, inst, opt = {}) {
  const uf = unionFind();
  for (const b of board) if (TYPES[b.t].wire && !b.f) { const g = geom(b); uf.f(k(g.terms[0])); for (let i = 1; i < g.terms.length; i++) uf.u(k(g.terms[0]), k(g.terms[i])); }
  const src = board.find(b => b.t === 'SRC');
  const idx = {}; let n = 1;
  if (src && !opt.ohm) idx[uf.f(k(geom(src).terms[1]))] = 0;
  const N = p => { const r = uf.f(k(p)); if (idx[r] === undefined) idx[r] = n++; return idx[r]; };
  const els = [], meters = {}, probes = {}, lamps = [], extra = () => n++;
  let nonlin = false, dyn = false, relay = false, srcEl = null, gen = false;
  if (opt.ohm && src) { /* la fuente no participa: debe estar apagada (se avisa en la interfaz) */ }
  for (const b of board) {
    const T = TYPES[b.t]; if (T.wire) continue;
    const g = geom(b), t = g.terms.map(N), [a, c] = t;
    if (b.f === 'open' && T.kind !== 'DMM' && T.kind !== 'PROBE' && T.kind !== 'SRC') continue;
    if (b.f === 'short' && !['DMM','PROBE','SRC','RELAY','POT'].includes(T.kind)) { els.push({k: 'R', a, b: c, r: 0.05}); continue; }
    switch (T.kind) {
      case 'R': els.push({k: 'R', a, b: c, r: b.v}); break;
      case 'DEC': els.push({k: 'R', a, b: c, r: b.v}); break;
      case 'LAMP': { const e = {k: 'LAMP', a, b: c, L: ENG.LAMPS[b.v], st: rt(b.id, {p: 0})}; els.push(e); lamps.push({id: b.id, e}); break; }
      case 'D': case 'Z': els.push({k: 'D', a, b: c, m: extra(), mod: ENG.DIODES[b.v], st: {}}); nonlin = true; break;
      case 'C': els.push({k: 'C', a, b: c, c: b.v * 1e-6, st: rt(b.id, {v: 0})}); dyn = true; break;
      case 'SW': els.push({k: 'SW', a, b: c, get: () => !!(b.st && b.st.closed)}); break;
      case 'PTC': case 'NTC': els.push({k: 'TH', kind: T.kind, a, b: c, st: rt(b.id, {T: 25})}); break;
      case 'POT': { const pos = (b.st && b.st.pos != null ? b.st.pos : 5) / 10, w = t[2];
        els.push({k: 'R', a, b: w, r: Math.max(0.5, 1000 * (1 - pos))}, {k: 'R', a: w, b: c, r: Math.max(0.5, 1000 * pos)}); break; }
      case 'RELAY': {
        const st = rt(b.id, {i: 0, closed: false, tm: 0});
        if (b.f !== 'open') els.push({k: 'COIL', a: t[0], b: t[1], m: extra(), st});
        else { st.closed = false; st.i = 0; }
        els.push({k: 'SW', a: t[4], b: t[2], get: () => st.closed}, {k: 'SW', a: t[4], b: t[3], get: () => !st.closed});
        relay = true; dyn = true; break; }
      case 'Q': els.push({k: 'Q', b: t[0], c: t[1], e: t[2], mod: ENG.BJT[b.v], st: {}}); nonlin = true; break;
      case 'HALL': els.push({k: 'HALL', p: t[0], o: t[1], n: t[2]}); dyn = true; gen = true; break;
      case 'IND': els.push({k: 'IND', a: t[0], b: t[1]}); dyn = true; gen = true; break;
      case 'SRC': if (!opt.ohm) { srcEl = {k: 'SRC', a, b: c, src: inst.src}; els.push(srcEl); if (inst.src.ac) dyn = true; } break;
      case 'DMM': {
        const d = inst.dmm[T.n]; meters[T.n] = {a, b: c};
        if (opt.ohm && opt.ohm === T.n) { els.push({k: 'ISRC', a, b: c, i: opt.itest}); break; }
        if (d.mode === 'ADC' || d.mode === 'AAC') { if (d.fuse) els.push({k: 'R', a, b: c, r: 1}); }
        else if (d.mode !== 'OFF' && d.mode !== 'OHM') els.push({k: 'R', a, b: c, r: 1e7});
        break; }
      case 'PROBE': probes[T.n] = {a, b: c}; els.push({k: 'R', a, b: c, r: 1e6}); break;
    }
  }
  if (inst.src && inst.src.ac && srcEl) dyn = true;
  return {n, els, nonlin, dyn, relay, gen, meters, probes, lamps, srcEl};
}

/* ---------- Comprobación del montaje frente al esquema ---------- */
function netlist(board, inst) {
  const uf = unionFind();
  const join = (p, q) => { uf.f(k(p)); uf.u(k(p), k(q)); };
  for (const b of board) {
    const T = TYPES[b.t], g = geom(b);
    if (T.wire) for (let i = 1; i < g.terms.length; i++) join(g.terms[0], g.terms[i]);
    if (T.kind === 'DMM' && (inst.dmm[T.n].mode === 'ADC' || inst.dmm[T.n].mode === 'AAC')) join(g.terms[0], g.terms[1]);
  }
  const comps = [];
  for (const b of board) {
    const T = TYPES[b.t]; if (T.wire || T.kind === 'DMM' || T.kind === 'PROBE') continue;
    const g = geom(b);
    comps.push({kind: T.kind === 'DEC' ? 'DEC' : T.kind, val: b.v, nodes: g.terms.map(p => uf.f(k(p))), name: label(b)});
  }
  return comps;
}
function label(b) {
  const T = TYPES[b.t];
  switch (T.kind) {
    case 'R': return 'Resistencia ' + fmtR(b.v);
    case 'LAMP': return 'Lámpara ' + (b.v === '10V' ? '10 V; 0,2 A' : '12 V; 0,1 A');
    case 'D': return 'Diodo ' + (b.v === 'Ge' ? 'de germanio AA143' : 'de silicio 1N4007');
    case 'Z': return 'Diodo Z ' + b.v.replace('.', ',') + ' V';
    case 'C': return 'Condensador ' + String(b.v).replace('.', ',') + ' µF';
    case 'Q': return 'Transistor ' + (b.v === 'BD135' ? 'BD 135' : 'BC 108 C');
    default: return T.name;
  }
}
function fmtR(v) { return v >= 1000 ? String(v / 1000).replace('.', ',') + ' kΩ' : v + ' Ω'; }

// ref: lista de [espec, ...nodos]; espec 'R:100|220', 'LAMP:12V', 'D:Si', 'SW', 'RELAY', 'POT', 'C:*'
const SYM = {R: 1, LAMP: 1, C: 1, SW: 1, PTC: 1, NTC: 1, DEC: 1, IND: 1};
function parseSpec(s) { const [kind, v] = s.split(':'); return {kind, vals: v ? v.split('|') : null}; }
function valOk(spec, v) { return !spec.vals || spec.vals.includes('*') || spec.vals.includes(String(v)); }
function perms(kind) {
  if (SYM[kind]) return [[0, 1], [1, 0]];
  if (kind === 'POT') return [[0, 1, 2], [1, 0, 2]];
  if (kind === 'RELAY') return [[0, 1, 2, 3, 4], [1, 0, 2, 3, 4]];
  return [null];
}
function matchVariant(ref, comps) {
  if (ref.length !== comps.length) return false;
  const R = ref.map(r => ({spec: parseSpec(r[0]), nodes: r.slice(1)}));
  const used = new Array(comps.length).fill(false), r2s = {}, s2r = {};
  function bt(i) {
    if (i === R.length) return true;
    const r = R[i];
    for (let j = 0; j < comps.length; j++) {
      if (used[j]) continue; const c = comps[j];
      if (c.kind !== r.spec.kind || !valOk(r.spec, c.val)) continue;
      for (const p of perms(c.kind)) {
        const order = p || c.nodes.map((_, q) => q), added = [];
        let ok = true;
        for (let q = 0; q < r.nodes.length && ok; q++) {
          const rn = r.nodes[q], sn = c.nodes[order[q]];
          if (r2s[rn] === undefined && s2r[sn] === undefined) { r2s[rn] = sn; s2r[sn] = rn; added.push(rn); }
          else if (r2s[rn] !== sn) ok = false;
        }
        if (ok) { used[j] = true; if (bt(i + 1)) return true; used[j] = false; }
        for (const rn of added) { delete s2r[r2s[rn]]; delete r2s[rn]; }
      }
    }
    return false;
  }
  return bt(0);
}
/* Regla del banco: un casquillo admite un solo borne de componente; las uniones se hacen con conectores o cables */
const INSTR = {SRC: 1, DMM: 1, PROBE: 1};
function socketClash(board) {
  const cnt = {};
  for (const b of board) { const T = TYPES[b.t]; if (T.wire || INSTR[T.kind]) continue;
    for (const p of geom(b).terms) (cnt[k(p)] = cnt[k(p)] || []).push(b); }
  return Object.values(cnt).filter(l => l.length > 1);
}
function checkAssembly(prac, board, inst, opt = {}) {
  const comps = netlist(board, inst);
  if (!opt.libre) { const cl = socketClash(board);
    if (cl.length) return {ok: false, clash: cl, msg: `${cl.length === 1 ? 'Hay un casquillo' : `Hay ${cl.length} casquillos`} con dos componentes enchufados (${cl.map(l => l.map(label).join(' + ')).slice(0, 2).join('; ')}). En el banco ELWE cada borne va en su casquillo: únelos con conectores (recto, en ángulo, en T) o con cables.`}; }
  if (!prac.nosrc && !board.some(b => b.t === 'SRC')) return {ok: false, msg: 'Falta conectar la fuente de alimentación.'};
  for (let i = 0; i < prac.refs.length; i++) if (matchVariant(prac.refs[i].c, comps)) return {ok: true, variant: prac.refs[i].name};
  // pistas: piezas que faltan o sobran respecto a la variante más parecida
  let best = null;
  for (const v of prac.refs) {
    const need = v.c.map(r => parseSpec(r[0])), have = comps.slice(), miss = [];
    for (const s of need) { const j = have.findIndex(c => c.kind === s.kind && valOk(s, c.val)); if (j >= 0) have.splice(j, 1); else miss.push(s); }
    const score = miss.length + have.length;
    if (!best || score < best.score) best = {score, miss, extra: have, v};
  }
  const nm = s => ({R: 'resistencia', LAMP: 'lámpara', D: 'diodo', Z: 'diodo Z', C: 'condensador', SW: 'interruptor', PTC: 'PTC', NTC: 'NTC', POT: 'potenciómetro', RELAY: 'relé', DEC: 'década', SRC: 'fuente', Q: 'transistor', HALL: 'generador Hall', IND: 'generador inductivo'}[s.kind] + (s.vals && !s.vals.includes('*') && s.vals.length === 1 ? ' ' + (s.kind === 'R' ? fmtR(+s.vals[0]) : s.kind === 'Q' ? s.vals[0].replace(/(\d+)/, ' $1') : s.vals[0]) : ''));
  if (best.miss.length || best.extra.length) {
    const parts = [];
    if (best.miss.length) parts.push('Falta: ' + best.miss.map(nm).join(', ') + '.');
    if (best.extra.length) parts.push('Sobra: ' + best.extra.map(c => c.name).join(', ') + '.');
    return {ok: false, msg: parts.join(' ')};
  }
  return {ok: false, msg: 'Las piezas son correctas, pero las conexiones no coinciden con el esquema. Revisa el orden, la polaridad y los puntos de unión.'};
}
