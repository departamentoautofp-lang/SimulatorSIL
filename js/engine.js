'use strict';
/* Motor de cálculo: análisis nodal modificado (MNA) transitorio con Newton-Raphson.
   Modelos: R, lámpara (R con la temperatura), diodos Si/Ge/Z, condensador, bobina de relé con
   armadura, termistores PTC/NTC con autocalentamiento, fuente CC/CA con limitación de corriente. */
const ENG = (() => {
  const GMIN = 1e-9;
  const DIODES = {
    Si:  {is: 3.3e-8,  n: 0.0562, rs: 0.3},
    Ge:  {is: 2.4e-6,  n: 0.035,  rs: 9},
    '6.2': {is: 2.7e-15, n: 0.0244, rs: 1, iz: 1e-3, vz: 6.0, nz: 0.087},
    '8.2': {is: 2.7e-15, n: 0.0244, rs: 1, iz: 1e-3, vz: 7.99, nz: 0.12},
  };
  const LAMPS = {'12V': {rc: 12, rh: 120, pn: 1.2}, '10V': {rc: 5, rh: 50, pn: 2.0}};
  const lampR = (L, p) => L.rc + (L.rh - L.rc) * Math.sqrt(Math.max(0, p) / L.pn);
  const PTC = T => 40 * (1 + 0.005 * (T - 25)) * (T > 55 ? Math.exp(0.09 * (T - 55)) : 1);
  const NTC = T => 220 * Math.exp(3500 * (1 / (T + 273.15) - 1 / 298.15));
  const TH = {PTC: {r: PTC, rth: 150, tau: 22}, NTC: {r: NTC, rth: 120, tau: 35}};
  const RELAY = {r: 120, l: 0.3, rp: 1200, pull: 0.05, rel: 0.025, tpull: 3e-3, trel: 2e-3};
  const SRC_RINT = 0.05, SRC_ILIM = 1.5;
  const BJT = {BC108: {is: 1e-14, bf: 350, br: 2}, BD135: {is: 1e-13, bf: 100, br: 2}};
  const VT = 0.02585;
  /* Accionamiento del generador: ángulo (rad) y velocidad (rad/s) los fija la aplicación */
  const MECH = {theta: 0, omega: 0};
  const N_PANT = 4, PANT = 0.62; // 4 pantallas que cubren el 62 % de cada sector
  const screenIn = th => { const f = ((-th / (2 * Math.PI)) * N_PANT % 1 + 1) % 1; return f < PANT; };
  function indV(th, om) { // tensión del generador inductivo: v = K·dΦ/dt (4 dientes)
    const per = 2 * Math.PI / 4; let ph = (((th + per / 2) % per) + per) % per - per / 2; // -45°…45°, 0 = dientes enfrentados (rotor a 0°)
    const w = ph < 0 ? 0.45 : 0.25, F = Math.exp(-((ph / w) ** 2));
    return 0.075 * (-2 * ph / (w * w)) * F * om;
  }

  function sexp(x) { return x < 40 ? Math.exp(x) : Math.exp(40) * (1 + x - 40); }
  function sexpd(x) { return x < 40 ? Math.exp(x) : Math.exp(40); }
  function diodeI(m, v) {
    let i = m.is * (sexp(v / m.n) - 1), g = m.is / m.n * sexpd(v / m.n);
    if (m.iz) { const x = (-v - m.vz) / m.nz; i -= m.iz * sexp(x); g += m.iz / m.nz * sexpd(x); }
    return [i, g + 1e-12];
  }
  function limitV(m, vnew, vold) { // limitación tipo pnjlim (directa y zener)
    const lim = (vn, vo, n, is) => {
      const vcrit = n * Math.log(n / (Math.SQRT2 * is));
      if (vn > vcrit && Math.abs(vn - vo) > 2 * n) {
        if (vo > 0) { const a = 1 + (vn - vo) / n; vn = a > 0 ? vo + n * Math.log(a) : vcrit; }
        else vn = n * Math.log(Math.max(vn / n, 1e-12));
      }
      return vn;
    };
    if (vnew >= 0 || !m.iz) return lim(vnew, vold, m.n, m.is);
    // rama zener: variable u = -v - vz
    const un = -vnew - m.vz, uo = -vold - m.vz;
    return -(lim(un, uo, m.nz, m.iz) ) - m.vz;
  }
  function solveLin(A, b, n) {
    for (let k = 0; k < n; k++) {
      let p = k, mx = Math.abs(A[k * n + k]);
      for (let i = k + 1; i < n; i++) { const v = Math.abs(A[i * n + k]); if (v > mx) { mx = v; p = i; } }
      if (mx < 1e-30) { A[k * n + k] = 1e-30; }
      if (p !== k) { for (let j = 0; j < n; j++) { const t = A[k * n + j]; A[k * n + j] = A[p * n + j]; A[p * n + j] = t; } const t = b[k]; b[k] = b[p]; b[p] = t; }
      const piv = A[k * n + k];
      for (let i = k + 1; i < n; i++) {
        const f = A[i * n + k] / piv; if (f === 0) continue;
        for (let j = k; j < n; j++) A[i * n + j] -= f * A[k * n + j];
        b[i] -= f * b[k];
      }
    }
    const x = new Float64Array(n);
    for (let i = n - 1; i >= 0; i--) { let s = b[i]; for (let j = i + 1; j < n; j++) s -= A[i * n + j] * x[j]; x[i] = s / A[i * n + i]; }
    return x;
  }

  /* Circuito compilado: {n (nº nodos incl. masa=0), els:[...]} con índices de nodo; nodo 0 = masa.
     Elementos: {k:'R',a,b,r} {k:'SRC',a,b,src} {k:'C',a,b,c,st} {k:'D',a,b,m(internal),mod,st}
     {k:'COIL',a,b,m,st} {k:'LAMP',a,b,L,st} {k:'TH',a,b,T,st} {k:'ISRC',a,b,i} {k:'SW',a,b,get()} */
  function stampG(A, n, a, b, g) {
    if (a) A[(a - 1) * n + a - 1] += g;
    if (b) A[(b - 1) * n + b - 1] += g;
    if (a && b) { A[(a - 1) * n + b - 1] -= g; A[(b - 1) * n + a - 1] -= g; }
  }
  function stampI(z, a, b, i) { // corriente i que entra en a desde b (fuente de b hacia a)
    if (a) z[a - 1] += i; if (b) z[b - 1] -= i;
  }
  function elR(e, ctx) {
    switch (e.k) {
      case 'R': return e.r;
      case 'SW': return e.get() ? 0.05 : 1e9;
      case 'LAMP': return lampR(e.L, ctx.cold ? 0 : e.st.p);
      case 'TH': return TH[e.kind].r(e.st.T);
    }
  }
  // Un paso (transitorio si dt>0; continua si dt=0). x0 = solución anterior (Float64Array tamaño n-1)
  function step(C, t, dt, x0, ctx = {}, depth = 0) {
    const r = core(C, t, dt, x0, ctx);
    if (r.ok || !(dt > 0) || depth > 1) { if (r.ok) STATS.ok++; else STATS.fail++; return r.ok || !x0 || !(dt > 0) ? r.x : x0; } // sin convergencia: se mantiene la solución anterior
    // sin convergencia: se repite el paso en 4 subpasos
    const keep = C.els.filter(e => e.st && e.k !== 'Q' && e.k !== 'D').map(e => [e.st, Object.assign({}, e.st)]);
    let x = x0, h = dt / 4;
    for (let i = 0; i < 4; i++) { x = step(C, t + i * h, h, x, ctx, depth + 1); if (i < 3) commit(C, x, h); }
    for (const [st, c] of keep) Object.assign(st, c);
    return x;
  }
  function core(C, t, dt, x0, ctx) {
    const n = C.n - 1; if (n <= 0) return {x: new Float64Array(0), ok: true};
    let x = x0 ? Float64Array.from(x0) : new Float64Array(n);
    const V = i => (i ? x[i - 1] : 0);
    for (let it = 0; it < 40; it++) {
      const A = new Float64Array(n * n), z = new Float64Array(n);
      for (let i = 0; i < n; i++) A[i * n + i] += GMIN;
      for (const e of C.els) {
        switch (e.k) {
          case 'R': case 'SW': case 'LAMP': case 'TH': stampG(A, n, e.a, e.b, 1 / elR(e, ctx)); break;
          case 'SRC': {
            const s = e.src; if (!s.on) break;
            const v = s.ac ? s.vac * Math.SQRT2 * Math.sin(2 * Math.PI * 50 * t) : s.v;
            const g = 1 / s.rint; stampG(A, n, e.a, e.b, g); stampI(z, e.a, e.b, v * g); break; }
          case 'ISRC': stampI(z, e.a, e.b, e.i); break;
          case 'C': if (dt > 0) { const g = e.c / dt; stampG(A, n, e.a, e.b, g); stampI(z, e.a, e.b, g * e.st.v); } break;
          case 'COIL': {
            stampG(A, n, e.a, e.m, 1 / RELAY.r); stampG(A, n, e.a, e.b, 1 / RELAY.rp);
            if (dt > 0) { const g = dt / RELAY.l; stampG(A, n, e.m, e.b, g); stampI(z, e.m, e.b, -e.st.i); }
            else stampG(A, n, e.m, e.b, 1e3);
            break; }
          case 'Q': { // NPN Ebers-Moll
            const M = e.mod, vbe = e.st.vbe || 0, vbc = e.st.vbc || -1;
            const ef = sexp(vbe / VT), er = sexp(vbc / VT), dfe = M.is / VT * sexpd(vbe / VT), dre = M.is / VT * sexpd(vbc / VT);
            const Ic = M.is * (ef - er) - M.is / M.br * (er - 1), Ib = M.is / M.bf * (ef - 1) + M.is / M.br * (er - 1);
            const a1 = dfe + 1e-12, a2 = -(1 + 1 / M.br) * dre, b1 = dfe / M.bf + 1e-12, b2 = dre / M.br + 1e-12;
            const row = (r, g1, g2, I0) => { if (!r) return; const R = (r - 1) * n;
              if (e.b) A[R + e.b - 1] += g1 + g2; if (e.e) A[R + e.e - 1] -= g1; if (e.c) A[R + e.c - 1] -= g2;
              z[r - 1] -= I0 - g1 * vbe - g2 * vbc; };
            row(e.c, a1, a2, Ic); row(e.b, b1, b2, Ib); row(e.e, -(a1 + b1), -(a2 + b2), -(Ic + Ib));
            break; }
          case 'HALL': {
            stampG(A, n, e.p, e.n, 1 / 1200);
            const vs = V(e.p) - V(e.n), act = vs > 4 && !screenIn(MECH.theta);
            stampG(A, n, e.o, e.n, act ? 1 / 30 : 1e-9); break; }
          case 'IND': { const g = 1 / 600; stampG(A, n, e.a, e.b, g); stampI(z, e.a, e.b, indV(MECH.theta, MECH.omega) * g); break; }
          case 'D': {
            stampG(A, n, e.a, e.m, 1 / e.mod.rs);
            const vd = V(e.m) - V(e.b); const [id, gd] = diodeI(e.mod, vd);
            stampG(A, n, e.m, e.b, gd); stampI(z, e.m, e.b, -(id - gd * vd)); break; }
        }
      }
      const xn = solveLin(A, z, n);
      // limitación en uniones
      let conv = true;
      for (const e of C.els) if (e.k === 'Q') {
        const X = i => (i ? xn[i - 1] : 0), M = e.mod, vn = X(e.b) - X(e.e), vc = X(e.b) - X(e.c);
        const lim = (v, vo) => { const vcrit = VT * Math.log(VT / (Math.SQRT2 * M.is));
          if (v > vcrit && Math.abs(v - vo) > 2 * VT) { if (vo > 0) { const a = 1 + (v - vo) / VT; v = a > 0 ? vo + VT * Math.log(a) : vcrit; } else v = VT * Math.log(Math.max(v / VT, 1e-12)); } return v; };
        const l1 = lim(vn, e.st.vbe || 0), l2 = lim(vc, e.st.vbc || -1);
        if (Math.abs(l1 - (e.st.vbe || 0)) > 1e-6 || Math.abs(l2 - (e.st.vbc || -1)) > 1e-6) conv = false;
        e.st.vbe = l1; e.st.vbc = l2;
      }
      for (const e of C.els) if (e.k === 'D') {
        const vo = V(e.m) - V(e.b), vn = (e.m ? xn[e.m - 1] : 0) - (e.b ? xn[e.b - 1] : 0);
        const vl = limitV(e.mod, vn, vo);
        if (vl !== vn && e.m) xn[e.m - 1] += vl - vn;
        if (Math.abs(vl - vo) > 1e-6) conv = false;
      }
      let dmax = 0; for (let i = 0; i < n; i++) dmax = Math.max(dmax, Math.abs(xn[i] - x[i]));
      x = xn; if (conv && dmax < 1e-7 && it > 0) return {x, ok: true};
      if (!C.nonlin) return {x, ok: true};
    }
    return {x, ok: false};
  }
  const STATS = {ok: 0, fail: 0};
  function vOf(x, i) { return i ? x[i - 1] : 0; }
  // Actualiza estados tras aceptar el paso
  function commit(C, x, dt) {
    for (const e of C.els) {
      if (e.k === 'C') e.st.v = vOf(x, e.a) - vOf(x, e.b);
      else if (e.k === 'COIL') {
        const vl = vOf(x, e.m) - vOf(x, e.b); if (dt > 0) e.st.i += dt / RELAY.l * vl; else e.st.i = (vOf(x, e.a) - vOf(x, e.b)) / RELAY.r;
        const ai = Math.abs(e.st.i), s = e.st;
        if (!s.closed) { s.tm = ai > RELAY.pull ? s.tm + (dt || 1) : 0; if (s.tm >= RELAY.tpull || (!dt && ai > RELAY.pull)) { s.closed = true; s.tm = 0; } }
        else { s.tm = ai < RELAY.rel ? s.tm + (dt || 1) : 0; if (s.tm >= RELAY.trel || (!dt && ai < RELAY.rel)) { s.closed = false; s.tm = 0; } }
      } else if (e.k === 'LAMP') {
        const v = vOf(x, e.a) - vOf(x, e.b), p = v * v / lampR(e.L, e.st.p);
        const k = dt > 0 ? Math.min(1, dt / 0.06) : 1; e.st.p += (p - e.st.p) * k; e.st.pin = p;
      } else if (e.k === 'TH') { const v = vOf(x, e.a) - vOf(x, e.b); e.st.pacc = (e.st.pacc || 0) + v * v / TH[e.kind].r(e.st.T) * (dt || 1); e.st.tacc = (e.st.tacc || 0) + (dt || 1); }
    }
  }
  function thermal(C, realDt) { // autocalentamiento PTC/NTC (tiempo real)
    for (const e of C.els) if (e.k === 'TH') {
      const p = e.st.tacc ? e.st.pacc / e.st.tacc : 0; e.st.pacc = 0; e.st.tacc = 0; e.st.P = p;
      const M = TH[e.kind], Teq = 25 + p * M.rth;
      e.st.T += (Teq - e.st.T) * Math.min(1, realDt / M.tau);
    }
  }
  return {STATS, BJT, MECH, screenIn, indV, DIODES, LAMPS, RELAY, TH, SRC_RINT, SRC_ILIM, lampR, step, commit, thermal, vOf};
})();
