/* ============================================================
   florencia/plaza
   Fila 4 de la hoja de bocetos de Florencia (docs/era16-plan.md): LA PLAZA, la pieza cívica que acompaña a la cúpula.
   Tres opciones, cada una a su escala (ESCALA, en metros por baldosa) y con sus proporciones reales:
   A · la Piazza della Signoria hacia 1470: el Palazzo dei Priori (1299-1314) con su ballatoio sobre ménsulas y la torre
       de Arnolfo (unos 94 m) descentrada hacia el sur, la ringhiera con el Marzocco viejo y la Loggia (1376-1382).
       Va como en la plaza real, girada 180°: la fachada oeste (la de la torre) mira a +x y la norte a +z, que es la
       vista de la postal desde la esquina de la plaza.
   B · Orsanmichele (1337, cerrada 1360-1366): el bloque de 32,4 × 22,1 × 40 m con los catorce tabernáculos de los
       gremios; el frente (+z) es el de via de' Calzaiuoli, con el nicho de la Mercanzia VACÍO y su andamio, y el costado
       (+x) es el de via Orsanmichele (San Pedro, San Felipe, los Cuatro Coronados, San Jorge).
   C · la villa de Careggi en su ladera (armada a 15 m y reducida a 18 m por baldosa): el bloque con el ballatoio almenado sobre ménsulas y la torrecilla, las dos
       alas con su logia de tres arcos hacia el jardín amurallado (+z), las terrazas con olivos, el camino de cipreses
       y el bosque atrás. La lámpara de Ficino va en la logia del ala derecha (userData.lampara).
   Cada constructor devuelve un THREE.Group sin suelo, con el origen en el centro de su huella (y = 0) y el frente a +z.
   ============================================================ */
import * as THREE from 'three';
import { FL, pon, caja, cipres, pino, h3, r2, O, matForte, matBugnato, matIntonaco, matLastrico, techo, arco, ventana, casa, conPiso, persona } from './comun.js';
import { gente } from '../kaifeng/monumentos.js';

export const FILA = { titulo: '4 · La plaza', sub: 'la ciudad de los gremios y de los Médici: la pieza cívica que acompaña a la cúpula', clase: '' };
export const ESCALA = { signoria: 28, orsanmichele: 12, careggi: 18 };

/* ---------- lo de las tres ---------- */
const MEMO = new WeakMap();
const memo = (K, k, f) => { let m = MEMO.get(K); if (!m) MEMO.set(K, m = new Map()); if (!m.has(k)) m.set(k, f()); return m.get(k); };
/* una forma extruida (en caché por clave): de z = dz a z = dz + e */
const extruir = (K, k, forma, e, seg = 6, dz = 0) => memo(K, 'ex' + k + '_' + r2(e) + '_' + seg + '_' + r2(dz), () => { const g = new THREE.ExtrudeGeometry(forma(), { depth: e, bevelEnabled: false, curveSegments: seg }); if (dz) g.translate(0, 0, dz); return g; });
/* el contorno de un arco (de medio punto u ojival, el de lancetas equiláteras) sobre un Shape o un Path */
function trazaArco(p, cx, y0, w, h, tipo = 'medio') {
  const r = w / 2;
  if (tipo === 'ojiva') { const hr = Math.max(0, h - w * 0.866); p.moveTo(cx - r, y0); p.lineTo(cx + r, y0); p.lineTo(cx + r, y0 + hr); p.absarc(cx - r, y0 + hr, w, 0, Math.PI / 3, false); p.absarc(cx + r, y0 + hr, w, 2 * Math.PI / 3, Math.PI, false); p.lineTo(cx - r, y0); }
  else { const hr = Math.max(0, h - r); p.moveTo(cx - r, y0); p.lineTo(cx + r, y0); p.lineTo(cx + r, y0 + hr); p.absarc(cx, y0 + hr, r, 0, Math.PI, false); p.lineTo(cx - r, y0); }
  return p;
}
/* una arcada: el rectángulo W × H con las aberturas de medio punto que nacen del suelo (los pilares quedan entre ellas) */
function formaArcada(W, H, aberturas) {
  const s = new THREE.Shape(); s.moveTo(-W / 2, 0);
  for (const { x, w, h } of [...aberturas].sort((a, b) => a.x - b.x)) { const r = w / 2, hr = Math.max(0.001, h - r); s.lineTo(x - r, 0); s.lineTo(x - r, hr); s.absarc(x, hr, r, Math.PI, 0, true); s.lineTo(x + r, 0); }
  s.lineTo(W / 2, 0); s.lineTo(W / 2, H); s.lineTo(-W / 2, H); s.lineTo(-W / 2, 0); return s;
}
const arcada = (K, W, H, ab, e, color, gr = 0.002) => K.malla(extruir(K, `arc${r2(W)}_${r2(H)}_${ab.map(a => r2(a.x) + ':' + r2(a.w) + ':' + r2(a.h)).join(',')}`, () => formaArcada(W, H, ab), e), color, O(gr));
/* el arco ojival con su marco (el de los tabernáculos y las lancetas): la base en y = 0, la cara en z = 0 */
function arcoOjiva(K, w, h, { marco = FL.marmol, hueco = FL.hueco, ancho = 0.02, sale = 0.01 } = {}) {
  const g = new THREE.Group();
  g.add(K.malla(extruir(K, `oj${r2(w + 2 * ancho)}_${r2(h + ancho)}`, () => trazaArco(new THREE.Shape(), 0, 0, w + 2 * ancho, h + ancho, 'ojiva'), sale, 4), marco, O(0.0012)));
  const hu = K.malla(extruir(K, `oj${r2(w)}_${r2(h)}`, () => trazaArco(new THREE.Shape(), 0, 0, w, h, 'ojiva'), 0.004, 4), hueco, { sinTinta: true }); hu.position.z = sale + 0.0005; g.add(hu);
  return g;
}
/* la pietra forte en una forma extruida (sus uv van en unidades del mundo): n repeticiones de la textura por baldosa */
const forteU = (K, n) => matForte(K, n * 0.42, n * 0.42);
/* un disco de frente (escudos, medallones), con la cara hacia +z */
const disco = (K, r, e, color, op = O(0.001)) => { const m = K.malla(K.cilindro(r2(r), r2(r), r2(e), 14), color, op); m.rotation.x = Math.PI / 2; return m; };
/* la gentecita de la plaza (a la escala real de cada opción): luccos, mantos y ropa de trabajo */
const ROPAS = [FL.lucco, FL.negro, FL.azul, '#6d5a44', FL.luccoD, '#7d6a52', '#4f5f6a', FL.verdeD];
function gentio(K, padre, puntos, alto, sem = 1) {
  puntos.forEach(([x, z, y = 0], i) => { const p = gente(K, alto * (0.9 + h3(sem, i) * 0.2), ROPAS[Math.floor(h3(i, sem, 3) * ROPAS.length)], { gorro: h3(sem, i, 5) < 0.5 ? FL.luccoD : '#2a2622', piel: '#e2b48f' }); p.position.set(x, y, z); padre.add(p); });
}

/* ---------- el ballatoio ----------
   La galería volada de los palacios toscanos alrededor de un rectángulo W × D (a nivel y = 0, la línea del muro): las
   ménsulas de tres piezas escalonadas (los beccatelli), los arquillos entre ellas (en el Palazzo dei Priori, con los
   escudos de la Comuna pintados), el piso de la galería, el parapeto que sale `sale` sobre el muro y las almenas:
   güelfas (cuadradas) o gibelinas (de cola de golondrina). */
export function ballatoio(K, W, D, op = {}) {
  const { hc = 0.12, sale = 0.05, hp = 0.08, e = 0.02, paso = 0.08, cw = 0.022, merlo = 'guelfo', mw = 0.05, mh = 0.08, mp = 0.1,
    matP = null, colorP = FL.forte, colorC = FL.forteS, colorA = FL.forteL, stemmi = false, merlos = true, atras = false, gr = 0.0015 } = op;
  const g = new THREE.Group();
  const geoM = merlo === 'ghibellino'
    ? extruir(K, `mg${r2(mw)}_${r2(mh)}`, () => { const s = new THREE.Shape(), a = mw / 2; s.moveTo(-a, 0); s.lineTo(a, 0); s.lineTo(a, mh); s.lineTo(a * 0.25, mh * 0.6); s.lineTo(0, mh * 0.6); s.lineTo(-a * 0.25, mh * 0.6); s.lineTo(-a, mh); s.closePath(); return s; }, e, 1, -e / 2)
    : K.caja(r2(mw), r2(mh), r2(e));
  const ah = hc * 0.42;
  const lados = [[0, 0, D / 2, W, true], [Math.PI / 2, W / 2, 0, D, false], [Math.PI, 0, -D / 2, W, true], [-Math.PI / 2, -W / 2, 0, D, false]];
  const ESC = [[FL.blanco, FL.rojo], [FL.rojo, FL.blanco], [FL.blanco, FL.azul]];   // el lirio rojo en blanco, el blanco en rojo, la cruz del Popolo
  lados.forEach(([ry, x, z, L, ext], li) => {
    const s = new THREE.Group(); s.rotation.y = ry; s.position.set(x, 0, z); g.add(s);
    const n = Math.max(2, Math.round(L / paso)), dx = L / n, ve = atras || li < 2;   // las caras de atrás (-z, -x) no las ve la cámara: sin ménsulas
    const geoA = extruir(K, `bal${r2(dx)}_${r2(ah)}_${r2(cw)}`, () => formaArcada(dx, ah, [{ x: 0, w: dx - cw, h: ah * 0.82 }]), 0.008, 3);
    for (let i = 0; i <= n && ve; i++) {
      const cx = -L / 2 + i * dx;
      pon(s, caja(K, r2(cw), r2(hc * 0.5), r2(sale * 0.55), colorC, O(0.001)), cx, hc * 0.25, sale * 0.275);
      pon(s, caja(K, r2(cw), r2(hc * 0.5), r2(sale), colorC, O(0.001)), cx, hc * 0.75, sale * 0.5);
      if (i < n) {
        const a = K.malla(geoA, colorA, O(0.001)); a.position.set(cx + dx / 2, hc - ah, sale - 0.008); s.add(a);
        if (stemmi) { const [f, c] = ESC[(i + (ext ? 0 : 1)) % 3]; pon(s, caja(K, r2(dx * 0.34), r2(ah * 0.5), 0.004, f, { sinTinta: true }), cx + dx / 2, hc - ah * 0.52, 0.002); pon(s, caja(K, r2(dx * 0.1), r2(ah * 0.34), 0.003, c, { sinTinta: true }), cx + dx / 2, hc - ah * 0.52, 0.0055); }
      }
    }
    const Lp = L + (ext ? 2 * sale : 0);
    pon(s, caja(K, r2(Lp), ve ? 0.008 : r2(hc), r2(sale), colorC, O(0.001)), 0, ve ? hc - 0.004 : hc / 2, sale / 2);   // el piso de la galería (con los piombatoi entre las ménsulas)
    pon(s, caja(K, r2(Lp), r2(hp), r2(e), matP ? matP(Lp, hp) : colorP, O(gr)), 0, hc + hp / 2, sale - e / 2);
    if (merlos) {
      const pos = [];
      if (ext) { const Lm = Lp - mw, k = Math.max(1, Math.round(Lm / mp)); for (let i = 0; i <= k; i++) pos.push(-Lm / 2 + i * Lm / k); }
      else { const k = Math.max(2, Math.round(L / mp)); for (let i = 1; i < k; i++) pos.push(-L / 2 + i * L / k); }
      const mM = matP ? matP(mw * 3, mh * 3) : colorP;
      pos.forEach(p => { const m = K.malla(geoM, mM, O(gr)); m.position.set(p, hc + hp + (merlo === 'guelfo' ? mh / 2 : 0), sale - e / 2); s.add(m); });
    }
  });
  g.userData.alto = hc + hp + (merlos ? mh : 0);
  return g;
}

/* ======================================================================
   A · LA PIAZZA DELLA SIGNORIA (28 m por baldosa)
   ====================================================================== */
const S_A = 1 / 28;
/* el Marzocco: el león sentado con el escudo del lirio (el de 1470 era uno viejo, quizá de 1377, no el de Donatello) */
function marzocco(K, s = 1) {
  const g = new THREE.Group(), c = FL.serenaL, gr = 0.0008;
  pon(g, caja(K, 0.04 * s, 0.05 * s, 0.04 * s, FL.marmolD, O(gr)), 0, 0.025 * s, 0);          // el pedestal
  const cu = K.malla(K.esfera(0.014 * s, 0.5), c, O(gr)); cu.scale.set(1, 1.15, 1.25); cu.position.set(0, 0.066 * s, -0.004 * s); g.add(cu);   // el cuerpo sentado
  pon(g, K.malla(K.esfera(0.011 * s, 0.5), FL.serena, O(gr)), 0, 0.088 * s, 0.006 * s);        // la melena
  pon(g, K.malla(K.esfera(0.007 * s, 0.45), c, O(gr)), 0, 0.09 * s, 0.013 * s);                // la cara
  pon(g, caja(K, 0.016 * s, 0.022 * s, 0.003 * s, FL.blanco, O(gr)), 0.006 * s, 0.066 * s, 0.019 * s);   // el escudo
  pon(g, caja(K, 0.005 * s, 0.01 * s, 0.002 * s, FL.rojo, { sinTinta: true }), 0.006 * s, 0.067 * s, 0.021 * s);   // el lirio rojo
  return g;
}
/* el Palazzo dei Priori (hoy Palazzo Vecchio), el bloque de Arnolfo con la torre y lo que se le sumó atrás en el XIV */
export function palazzoVecchio(K) {
  const g = new THREE.Group();
  const W = 1.48, D = 1.32, HM = 1.0;   // x: de la fachada oeste (en +x) hacia atrás (unos 41 m); z: el ancho de esa fachada (unos 37 m); el muro, unos 28 m (36 m con el ballatoio)
  pon(g, caja(K, W, HM, D, matBugnato(K, W * 2.4, HM * 2.4), O()), 0, HM / 2, 0);
  pon(g, caja(K, W + 0.016, 0.045, D + 0.016, FL.forteS, O(0.0015)), 0, 0.0225, 0);                      // el zócalo
  [0.38, 0.69].forEach(y => pon(g, caja(K, W + 0.014, 0.014, D + 0.014, FL.forteL, O(0.0012)), 0, y, 0));   // los marcapiani
  // las dos hileras de bíforas sobre los marcapiani: cinco por fachada
  const bif = (x, y, z, ry) => { const v = ventana(K, 0.08, 0.155, { bifora: true, marco: FL.marmolD }); v.position.set(x, y, z); v.rotation.y = ry; g.add(v); };
  for (const y of [0.394, 0.704]) for (let i = 0; i < 5; i++) { bif(W / 2, y, -D / 2 + D * (i + 0.5) / 5, Math.PI / 2); bif(-W / 2 + W * (i + 0.5) / 5, y, D / 2, 0); }
  // la planta baja: casi ciega, la puerta sobre la ringhiera y las ventanitas con reja
  const pu = arco(K, 0.1, 0.19, { marco: FL.forteL, ancho: 0.022, sale: 0.012 }); pu.rotation.y = Math.PI / 2; pu.position.set(W / 2, 0.07, 0.02); g.add(pu);
  pon(g, caja(K, 0.004, 0.026, 0.07, FL.marmol, O(0.0008)), W / 2 + 0.013, 0.3, 0.02);                    // el monograma sobre la puerta
  const vr = (x, z, ry) => { const v = ventana(K, 0.036, 0.046, { cuadrada: true, marco: FL.forteL, repisa: false }); v.position.set(x, 0.24, z); v.rotation.y = ry; g.add(v); };
  [-0.5, -0.27, 0.27, 0.5].forEach(z => vr(W / 2, z, Math.PI / 2)); [-0.52, -0.2, 0.14, 0.46].forEach(x => vr(x, D / 2, 0));
  // el ballatoio: ménsulas, arquillos con los escudos y las almenas güelfas
  const bal = ballatoio(K, W, D, { hc: 0.13, sale: 0.05, hp: 0.07, e: 0.022, paso: 0.09, cw: 0.024, merlo: 'guelfo', mw: 0.056, mh: 0.09, mp: 0.1, matP: (w, h) => matForte(K, w * 2.4, h * 2.4), colorC: FL.forteS, colorA: FL.forteL, stemmi: true });
  bal.position.y = HM; g.add(bal);
  const tt = techo(K, W - 0.03, D - 0.03, 0.13, { vuelo: 0, canes: false }); tt.position.y = HM + 0.15; g.add(tt);
  // lo de atrás: los cuerpos del XIV hacia via della Ninna (el gran salón es de 1494: no va)
  pon(g, caja(K, 0.6, 0.82, 1.12, matForte(K, 0.6 * 2.4, 0.82 * 2.4), O()), -W / 2 - 0.3, 0.41, -0.1);
  const ta = techo(K, 0.6, 1.12, 0.1, { vuelo: 0.03, canes: false }); ta.position.set(-W / 2 - 0.3, 0.82, -0.1); g.add(ta);
  [0.36, 0.62].forEach(y => [-W / 2 - 0.15, -W / 2 - 0.45].forEach(x => { const v = ventana(K, 0.05, 0.1, { marco: FL.forteL }); v.position.set(x, y, 0.46); g.add(v); }));
  // la torre de Arnolfo: sobre la vieja torre de los Foraboschi (la Vacca), descentrada hacia el sur (-z), con el frente
  // en falso sobre el ballatoio (a plomo con su parapeto)
  const tw = 0.27, tx = W / 2 + 0.05 - tw / 2, tz = -0.2, y0 = HM + 0.13, y1 = 2.5;
  pon(g, caja(K, tw, r2(y1 - y0), tw, matForte(K, tw * 2.4, (y1 - y0) * 2.4), O()), tx, (y0 + y1) / 2, tz);
  [[1.62, 'x'], [2.1, 'x'], [1.86, 'z']].forEach(([y, c]) => { const v = ventana(K, 0.03, 0.06, { marco: FL.forteL }); if (c === 'x') { v.rotation.y = Math.PI / 2; v.position.set(tx + tw / 2, y, tz); } else v.position.set(tx, y, tz + tw / 2); g.add(v); });
  const bt = ballatoio(K, tw, tw, { hc: 0.08, sale: 0.035, hp: 0.055, e: 0.016, paso: 0.054, cw: 0.016, merlo: 'ghibellino', mw: 0.05, mh: 0.075, mp: 0.085, matP: (w, h) => matForte(K, w * 2.4, h * 2.4), colorC: FL.forteS, colorA: FL.forteL });
  bt.position.set(tx, y1, tz); g.add(bt);
  pon(g, caja(K, tw, 0.08, tw, FL.forteS, O(0.0015)), tx, y1 + 0.04, tz);
  // la celda de las campanas: cuatro pilares con sus arcos, la Martinella adentro
  const bw = 0.19, yb = y1 + 0.08, hb = 0.32;
  [[0, 0, bw / 2 - 0.03], [Math.PI / 2, bw / 2 - 0.03, 0], [Math.PI, 0, -bw / 2 + 0.03], [-Math.PI / 2, -bw / 2 + 0.03, 0]].forEach(([ry, x, z]) => { const c = arcada(K, bw, hb, [{ x: 0, w: bw - 0.07, h: 0.25 }], 0.03, FL.forteL); c.rotation.y = ry; c.position.set(tx + x, yb, tz + z); g.add(c); });
  pon(g, K.malla(K.cilindro(0.032, 0.05, 0.07, 10), FL.bronce, O(0.001)), tx, yb + 0.15, tz);
  pon(g, caja(K, bw, 0.014, 0.02, FL.madera, O(0.001)), tx, yb + 0.2, tz);
  pon(g, caja(K, bw + 0.01, 0.02, bw + 0.01, FL.forteS, O(0.0012)), tx, yb + hb + 0.01, tz);
  const bc = ballatoio(K, bw, bw, { hc: 0.05, sale: 0.025, hp: 0.04, e: 0.013, paso: 0.048, cw: 0.013, merlo: 'ghibellino', mw: 0.04, mh: 0.055, mp: 0.07, colorP: FL.forte, colorC: FL.forteS, colorA: FL.forteL });
  bc.position.set(tx, yb + hb + 0.01, tz); g.add(bc);
  // la cúspide, la bola dorada y el Marzocco de la veleta
  const cu = K.malla(K.cono(0.085, 0.25, 4), FL.forteS, O(0.0015)); cu.rotation.y = Math.PI / 4; cu.position.set(tx, yb + hb + 0.065 + 0.125, tz); g.add(cu);
  const yc = yb + hb + 0.065 + 0.25;
  pon(g, K.malla(K.esfera(0.016, 0.6), FL.oro, O(0.001)), tx, yc + 0.012, tz);
  pon(g, K.malla(K.cilindro(0.004, 0.004, 0.11, 5), FL.hierro, { sinTinta: true }), tx, yc + 0.07, tz);
  pon(g, caja(K, 0.006, 0.034, 0.046, FL.oro, O(0.0008)), tx, yc + 0.1, tz + 0.016);
  // la ringhiera: la tarima de piedra de las arengas, a lo largo de la fachada y doblando la esquina, con sus gradas y
  // la baranda que le dio el nombre; el Marzocco en la esquina
  const rH = 0.07, rd = 0.17, xr = W / 2;
  const losa = (x0, x1, z0, z1, h, mat) => pon(g, caja(K, r2(x1 - x0), r2(h), r2(z1 - z0), mat, O(0.0015)), (x0 + x1) / 2, h / 2, (z0 + z1) / 2);
  const mR = matForte(K, 1.2, 0.3);
  losa(xr, xr + rd, -D / 2 - 0.03, D / 2 + rd, rH, mR); losa(xr - 0.56, xr, D / 2, D / 2 + rd, rH, mR);
  losa(xr + rd, xr + rd + 0.035, -D / 2 - 0.03, D / 2 + rd + 0.035, 0.045, FL.forteL); losa(xr + rd + 0.035, xr + rd + 0.07, -D / 2 - 0.03, D / 2 + rd + 0.07, 0.022, FL.forteS);
  losa(xr - 0.56, xr + rd, D / 2 + rd, D / 2 + rd + 0.035, 0.045, FL.forteL); losa(xr - 0.56, xr + rd + 0.035, D / 2 + rd + 0.035, D / 2 + rd + 0.07, 0.022, FL.forteS);
  const bar = (x0, x1, z0, z1) => pon(g, caja(K, r2(Math.max(0.01, x1 - x0)), 0.026, r2(Math.max(0.01, z1 - z0)), FL.forteL, O(0.0008)), (x0 + x1) / 2, rH + 0.013, (z0 + z1) / 2);
  bar(xr + rd - 0.01, xr + rd, -D / 2 - 0.03, -0.1); bar(xr + rd - 0.01, xr + rd, 0.14, D / 2 + rd); bar(xr - 0.56, xr + rd, D / 2 + rd - 0.01, D / 2 + rd);
  const mz = marzocco(K, 1.15); mz.position.set(xr + rd - 0.035, rH, D / 2 + rd - 0.035); mz.rotation.y = Math.PI / 4; g.add(mz);
  g.userData.alto = yc + 0.12;
  g.userData.ficha = { titulo: 'El Palazzo della Signoria', texto: 'el palacio de los priores (1299-1314) y la torre de Arnolfo, de unos 94 m: la casa del gobierno de la república' };
  return g;
}
/* la Loggia della Signoria (de los Lanzi desde el XVI), 1376-1382: tres arcos de medio punto al frente y uno por costado,
   sobre pilares compuestos con capiteles corintios; las cuatro virtudes en lobulados de fondo azul (Agnolo Gaddi,
   1383-1386); la cornisa de arquillos. Frente a +z. En 1470, vacía de estatuas: los leones son de 1600 y el Perseo de 1554. */
export function loggiaSignoria(K) {
  const g = new THREE.Group(), Wl = 1.36, Dl = 0.46, base = 0.03, imp = 0.42, span = 0.37, pier = (Wl - 3 * span) / 4, Hl = 0.7, e = 0.07;
  const mF = forteU(K, 10);
  // las gradas (la loggia era la tribuna de las ceremonias)
  pon(g, caja(K, Wl + 0.06, 0.015, Dl + 0.06, FL.forteS, O(0.0012)), 0, 0.0075, 0.01);
  pon(g, caja(K, Wl + 0.02, base, Dl + 0.02, FL.forteL, O(0.0012)), 0, base / 2 + 0.0, 0);
  const xs = [0, 1, 2].map(i => -Wl / 2 + pier + span / 2 + i * (span + pier));
  const fr = arcada(K, Wl, Hl, xs.map(x => ({ x, w: span, h: imp + span / 2 })), e, mF); fr.position.set(0, base, Dl / 2 - e); g.add(fr);
  [-1, 1].forEach(l => { const c = arcada(K, Dl, Hl, [{ x: 0, w: Dl - 2 * e - 0.02, h: imp + (Dl - 2 * e - 0.02) / 2 }], e, mF); c.rotation.y = l * Math.PI / 2; c.position.set(l * (Wl / 2 - e), base, 0); g.add(c); });
  pon(g, caja(K, Wl - 0.02, Hl, 0.04, matForte(K, 4, 2), O()), 0, base + Hl / 2, -Dl / 2 + 0.02);   // el muro del fondo
  pon(g, caja(K, Wl, 0.02, Dl, FL.forteS, O(0.001)), 0, base + Hl - 0.01, 0);                     // el techo de las bóvedas
  // los pilares compuestos: dos medias columnas al frente y el capitel
  [-Wl / 2 + pier / 2, ...xs.slice(0, 2).map(x => x + span / 2 + pier / 2), Wl / 2 - pier / 2].forEach(x => {
    [-1, 1].forEach(l => pon(g, K.malla(K.cilindro(0.0085, 0.0095, imp - 0.02, 7), FL.forteL, O(0.0008)), x + l * pier * 0.26, base + (imp - 0.02) / 2, Dl / 2 + 0.006));
    pon(g, caja(K, r2(pier + 0.016), 0.024, 0.03, FL.marmolD, O(0.001)), x, base + imp - 0.012, Dl / 2 - 0.008);
  });
  // las virtudes en las enjutas: el lobulado de piedra, el fondo azul con estrellas y la figura blanca
  [-Wl / 2 + pier / 2 + 0.02, xs[0] + span / 2 + pier / 2, xs[1] + span / 2 + pier / 2, Wl / 2 - pier / 2 - 0.02].forEach((x, i) => {
    const y = base + imp + span / 2 + 0.035;
    [[0, 0.016], [0, -0.016], [0.016, 0], [-0.016, 0]].forEach(([dx, dy]) => { const d = disco(K, 0.024, 0.006, FL.forteL); d.position.set(x + dx, y + dy, Dl / 2 + 0.003); g.add(d); });
    const az = disco(K, 0.026, 0.004, '#3f5f9f', { sinTinta: true }); az.position.set(x, y, Dl / 2 + 0.008); g.add(az);
    pon(g, caja(K, 0.008, 0.026, 0.003, FL.marmol, { sinTinta: true }), x, y - 0.002, Dl / 2 + 0.011);
    pon(g, caja(K, 0.004, 0.004, 0.002, FL.oro, { sinTinta: true }), x + 0.012 * (i % 2 ? 1 : -1), y + 0.012, Dl / 2 + 0.0105);
  });
  const co = ballatoio(K, Wl, Dl, { hc: 0.05, sale: 0.022, hp: 0.05, e: 0.016, paso: 0.085, cw: 0.013, merlos: false, matP: (w, h) => matForte(K, w * 2.4, h * 2.4), colorC: FL.forteS, colorA: FL.forteL });
  co.position.y = base + Hl; g.add(co);
  const tl = techo(K, Wl - 0.02, Dl - 0.02, 0.07, { vuelo: 0, canes: false }); tl.position.y = base + Hl + 0.08; g.add(tl);
  g.userData.alto = base + Hl + 0.15;
  g.userData.ficha = { titulo: 'La Loggia della Signoria', texto: '1376-1382: tres arcos de medio punto para las ceremonias de la república; en 1470, sin estatuas' };
  return g;
}
/* la opción A: la plaza en L con el palacio, la loggia, la Mercanzia y las casas */
export function signoria(K) {
  const g = new THREE.Group(), m = new THREE.Group(); m.position.set(-0.45, 0, -0.1); g.add(m);
  m.add(palazzoVecchio(K));
  const lo = loggiaSignoria(K); lo.position.set(1.65, 0, -0.95); m.add(lo);
  const ca = (x, z, ry, op, s = 0.55) => { const c = casa(K, op); c.scale.setScalar(s); c.position.set(x, 0, z); c.rotation.y = ry; m.add(c); return c; };
  ca(-1.08, 1.18, Math.PI / 2, { W: 1.1, D: 0.8, pisos: 3, piedra: true, bugnatoBajo: true, bottega: 0, semilla: 41 });   // el palacio de la Mercanzia (1359), en el lado este
  ca(-1.08, 1.78, Math.PI / 2, { W: 0.95, D: 0.75, pisos: 4, color: 'ocre', bottega: 2, semilla: 44 });
  ca(1.28, -1.62, 0, { W: 1.0, D: 0.8, pisos: 3, color: 'crema', bottega: 2, semilla: 42 });
  ca(2.02, -1.58, 0, { W: 0.9, D: 0.75, pisos: 4, color: 'rosa', sporto: true, bottega: 1, semilla: 43 });
  const pts = []; for (let i = 0; i < 16; i++) { const a = h3(i, 71), b = h3(i, 72); pts.push(i < 9 ? [0.98 + a * 1.35, -0.55 + b * 2.1] : [-0.6 + a * 1.5, 0.86 + b * 0.75]); }
  gentio(K, m, pts, 0.065, 7);
  g.userData.alto = 3.32;
  return g;
}

/* ======================================================================
   B · ORSANMICHELE (12 m por baldosa)
   ====================================================================== */
/* un santo de tabernáculo (de mármol o de bronce): la peana, la túnica, el manto terciado, la cabeza y su atributo */
function santo(K, alto, color, { manto = null, atr = null, rot = 0, sem = 1, simple = false } = {}) {
  const g = new THREE.Group(), r = alto * 0.15, gr = 0.0009, m2 = manto || color;
  if (simple) { pon(g, K.malla(K.cilindro(r2(r * 0.75), r2(r * 1.1), r2(alto * 0.75), 6), color, O(gr)), 0, alto * 0.375, 0); pon(g, K.malla(K.esfera(r2(r * 0.6), 0.45), color, O(gr)), 0, alto * 0.86, 0); return g; }
  pon(g, K.malla(K.cilindro(r2(r * 1.05), r2(r * 1.15), r2(alto * 0.05), 8), color, O(gr)), 0, alto * 0.025, 0);
  pon(g, K.malla(K.cilindro(r2(r * 0.7), r2(r * 1.05), r2(alto * 0.68), 8), color, O(gr)), 0, alto * 0.05 + alto * 0.34, 0);
  const mt = K.malla(K.cilindro(r2(r * 0.88), r2(r * 1.02), r2(alto * 0.34), 8), m2, O(gr)); mt.position.set(0, alto * 0.56, -r * 0.08); mt.rotation.z = (h3(sem, 1) - 0.5) * 0.3; g.add(mt);
  pon(g, K.malla(K.esfera(r2(r * 0.6), 0.6), color, O(gr)), 0, alto * 0.87, 0.004);
  const br = caja(K, r2(r * 0.42), r2(alto * 0.26), r2(r * 0.42), m2, O(gr)); br.position.set(r * 0.9, alto * 0.6, r * 0.25); br.rotation.x = -0.5; g.add(br);
  if (atr === 'libro') pon(g, caja(K, r2(r * 0.9), r2(r * 1.15), r2(r * 0.35), color, O(gr)), -r * 0.35, alto * 0.55, r * 0.9);
  if (atr === 'escudo') { pon(g, caja(K, r2(r * 1.6), r2(alto * 0.36), r2(r * 0.18), color, O(gr)), 0, alto * 0.25, r * 1.1); pon(g, caja(K, r2(r * 0.25), r2(alto * 0.26), r2(r * 0.06), FL.marmolD, { sinTinta: true }), 0, alto * 0.25, r * 1.22); }
  if (atr === 'cruz') { pon(g, K.malla(K.cilindro(r2(r * 0.09), r2(r * 0.09), r2(alto * 1.0), 5), color, O(gr)), r * 1.05, alto * 0.5, r * 0.35); pon(g, caja(K, r2(r * 0.7), r2(r * 0.14), r2(r * 0.14), color, O(gr)), r * 1.05, alto * 0.9, r * 0.35); }
  if (atr === 'llaves') pon(g, caja(K, r2(r * 0.3), r2(r * 0.9), r2(r * 0.15), color, O(gr)), r * 0.85, alto * 0.44, r * 0.75);
  if (atr === 'nino') { pon(g, K.malla(K.esfera(r2(r * 0.42), 0.5), color, O(gr)), -r * 0.3, alto * 0.72, r * 0.85); pon(g, K.malla(K.cilindro(r2(r * 0.3), r2(r * 0.38), r2(alto * 0.18), 6), color, O(gr)), -r * 0.3, alto * 0.6, r * 0.8); }
  if (atr === 'yunque') pon(g, caja(K, r2(r * 1.0), r2(alto * 0.12), r2(r * 0.6), color, O(gr)), r * 0.9, alto * 0.11, r * 0.6);
  g.rotation.y = rot; return g;
}
const MAR = [FL.marmol, FL.marmolD], BRO = ['#94703f', '#a9834d'];
/* un tabernáculo de gremio sobre la cara de un pilar (la cara en z = 0, la base en el suelo): el banco, la peana con el
   escudo del gremio, el nicho ojival con sus columnitas torsas, las pilastras con pináculos y el gablete con su
   trilóbulo. Con `clasico`, el de Donatello y Michelozzo para la Parte Guelfa (hacia 1423): pilastras, frontón y la
   venera. `simple`, para las caras que no ve la cámara. */
function tabernacolo(K, sp = {}) {
  const { fondo = FL.hueco, arme = FL.rojo, est = null, ancho = 0.24, clasico = false, simple = false, sem = 1 } = sp;
  const g = new THREE.Group(), w = ancho, ni = w * 0.66, y0 = 0.34, yN = 0.36;
  pon(g, caja(K, r2(w + 0.02), 0.12, 0.05, FL.forteL, O(0.0012)), 0, 0.06, 0.025);
  pon(g, caja(K, r2(w), 0.22, 0.045, FL.marmolD, O(0.0012)), 0, 0.23, 0.0225);
  const es = disco(K, 0.032, 0.006, FL.blanco); es.position.set(0, 0.235, 0.048); g.add(es);
  const ar = disco(K, 0.02, 0.004, arme, { sinTinta: true }); ar.position.set(0, 0.235, 0.0525); g.add(ar);
  if (clasico) {
    const a = arco(K, ni, yN + 0.03, { marco: FL.marmolD, hueco: fondo, ancho: 0.016, sale: 0.012 }); a.position.set(0, y0, 0.004); g.add(a);
    const ve = K.malla(extruir(K, `ven${r2(ni)}`, () => { const s = new THREE.Shape(), rr = ni / 2 - 0.006; s.moveTo(-rr, 0); s.absarc(0, 0, rr, Math.PI, 0, true); s.lineTo(-rr, 0); return s; }, 0.006), FL.marmolD, O(0.0008));
    ve.position.set(0, y0 + yN + 0.03 - ni / 2, 0.017); g.add(ve);   // la venera del nicho
    for (let k = 0; k < 5; k++) { const rb = caja(K, 0.003, r2(ni * 0.42), 0.002, FL.serenaD, { sinTinta: true }); rb.position.set(0, y0 + yN + 0.03 - ni / 2, 0.0235); rb.rotation.z = (k - 2) * 0.55; rb.translateY(ni * 0.2); g.add(rb); }
    [-1, 1].forEach(l => { pon(g, caja(K, 0.03, 0.42, 0.034, FL.marmol, O(0.001)), l * (w / 2 - 0.015), y0 + 0.21, 0.017); [-1, 1].forEach(f => pon(g, caja(K, 0.004, 0.36, 0.002, FL.marmolD, { sinTinta: true }), l * (w / 2 - 0.015) + f * 0.007, y0 + 0.2, 0.035)); pon(g, caja(K, 0.04, 0.026, 0.04, FL.marmolD, O(0.001)), l * (w / 2 - 0.015), y0 + 0.43, 0.02); });
    pon(g, caja(K, r2(w + 0.03), 0.045, 0.046, FL.marmol, O(0.001)), 0, y0 + 0.465, 0.023);
    const fr = K.malla(extruir(K, `fro${r2(w)}`, () => { const s = new THREE.Shape(); s.moveTo(-w / 2 - 0.02, 0); s.lineTo(w / 2 + 0.02, 0); s.lineTo(0, 0.075); s.closePath(); return s; }, 0.04), FL.marmol, O(0.001));
    fr.position.set(0, y0 + 0.4875, 0.004); g.add(fr);
  } else {
    const a = arcoOjiva(K, ni, yN, { marco: FL.marmol, hueco: fondo, ancho: 0.022, sale: 0.012 }); a.position.set(0, y0, 0.006); g.add(a);
    [-1, 1].forEach(l => {
      pon(g, caja(K, 0.026, 0.42, 0.04, FL.marmol, O(0.001)), l * (w / 2 - 0.013), y0 + 0.21, 0.02);
      if (!simple) {
        pon(g, K.malla(K.cilindro(0.008, 0.008, 0.3, 6), MAR[(sem + 1) % 2], O(0.0008)), l * (ni / 2 + 0.004), y0 + 0.15, 0.03);
        pon(g, K.malla(K.cono(0.017, 0.11 + h3(sem, 3) * 0.04, 6), FL.marmol, O(0.001)), l * (w / 2 - 0.013), y0 + 0.42 + 0.06, 0.02);
      }
    });
    const ys = y0 + yN - ni * 0.866;   // el arranque del arco: de ahí sube el gablete, detrás del marco
    const ga = K.malla(extruir(K, `gab${r2(w)}`, () => { const s = new THREE.Shape(); s.moveTo(-w / 2 + 0.026, 0); s.lineTo(w / 2 - 0.026, 0); s.lineTo(0, 0.32); s.closePath(); return s; }, 0.012), FL.marmolD, O(0.001));
    ga.position.set(0, ys, -0.004); g.add(ga);
    if (!simple) { const tri = disco(K, 0.022, 0.004, fondo, { sinTinta: true }); tri.position.set(0, ys + 0.215, 0.009); g.add(tri); pon(g, K.malla(K.cono(0.012, 0.05, 6), FL.marmol, O(0.0008)), 0, ys + 0.34, 0.002); }
  }
  if (est) { est.position.set(0, y0, 0.032); g.add(est); }
  return g;
}
/* el andamio de la bottega delante del nicho vacío de la Mercanzia: cuatro pies derechos, dos tablados, las riostras, la
   escalera de mano, la polea con su balde y los que trabajan */
function andamio(K, w = 0.42, d = 0.28, alto = 1.12) {
  const g = new THREE.Group();
  [[-1, 0.05], [1, 0.05], [-1, d], [1, d]].forEach(([l, z], i) => pon(g, K.malla(K.cilindro(0.0065, 0.009, r2(alto - i * 0.02), 5), i % 2 ? FL.madera : FL.maderaD, O(0.0008)), l * w / 2, (alto - i * 0.02) / 2, z));
  [0.4, 0.84].forEach((y, j) => {
    for (let k = 0; k < 3; k++) pon(g, caja(K, r2(w + 0.05 - k * 0.012), 0.012, 0.075, [FL.maderaL, FL.madera, '#b5865a'][(k + j) % 3], O(0.001)), (k - 1) * 0.006, y, 0.07 + k * 0.08);
    pon(g, caja(K, r2(w + 0.04), 0.01, 0.01, FL.maderaD, O(0.0008)), 0, y + 0.065, d + 0.004);
  });
  [[0.02, 0.4], [0.42, 0.84]].forEach(([ya, yb], i) => { const L = Math.hypot(w, yb - ya), b = caja(K, 0.008, r2(L), 0.008, FL.maderaD, O(0.0008)); b.position.set(0, (ya + yb) / 2, d + 0.008); b.rotation.z = (i ? -1 : 1) * Math.atan2(w, yb - ya); g.add(b); });
  const es = new THREE.Group(); es.position.set(w / 2 + 0.08, 0, d + 0.12); es.rotation.x = -0.28; g.add(es);
  [-1, 1].forEach(l => pon(es, caja(K, 0.008, 0.46, 0.008, FL.madera, O(0.0008)), l * 0.028, 0.23, 0));
  for (let k = 0; k < 6; k++) pon(es, caja(K, 0.056, 0.006, 0.006, FL.maderaL, { sinTinta: true }), 0, 0.05 + k * 0.075, 0);
  pon(g, caja(K, 0.012, 0.012, d + 0.1, FL.maderaD, O(0.0008)), -w / 2 + 0.06, alto - 0.02, d / 2 + 0.05);   // el brazo de la polea
  pon(g, K.malla(K.cilindro(0.0015, 0.0015, 0.5, 3), '#8a7a5e', { sinTinta: true }), -w / 2 + 0.06, alto - 0.27, d + 0.08);
  pon(g, K.malla(K.cilindro(0.016, 0.012, 0.025, 7), FL.madera, O(0.0008)), -w / 2 + 0.06, alto - 0.53, d + 0.08);
  gentio(K, g, [[-0.08, 0.17, 0.406], [0.1, 0.12, 0.846]], 0.14, 21);
  return g;
}
/* el edificio solo: 1,84 × 2,7 × 3,33 (22,1 × 32,4 × 40 m). Frente (+z) via de' Calzaiuoli; +x, via Orsanmichele. */
export function edificioOrsanmichele(K) {
  const g = new THREE.Group(), W = 1.84, D = 2.7, H0 = 1.3, H1 = 2.15, H2 = 3.0, pw = 0.3;
  pon(g, caja(K, W, H2, D, matForte(K, W * 2.2, H2 * 2.2), O()), 0, H2 / 2, 0);
  [H0, H1].forEach(y => pon(g, caja(K, W + 0.04, 0.03, D + 0.04, FL.forteL, O(0.0012)), 0, y, 0));
  pon(g, caja(K, W + 0.03, 0.06, D + 0.03, FL.forteS, O(0.0012)), 0, 0.03, 0);
  /* los catorce, por calle y en el orden en que se ven desde afuera (de izquierda a derecha) */
  const S = (alto, c, atr, sem, extra = {}) => santo(K, alto, c[0], { manto: c[1], atr, sem, ...extra });
  const LADOS = [
    { ry: 0, pos: [0, D / 2], L: W, vista: true, n: [   // via de' Calzaiuoli
      { est: S(0.215, BRO, 'cruz', 1), arme: FL.rojo, fondo: '#4f5f84' },                                  // San Juan Bautista, Ghiberti, bronce, 1412-1416 (Calimala)
      { clasico: true, ancho: 0.28, fondo: '#4a4038', arme: FL.rojo, vacio: true },                       // la Mercanzia: vacío en 1470
      { est: S(0.2, MAR, 'libro', 3), arme: FL.azul, fondo: FL.hueco }] },                                  // San Lucas, Niccolò di Pietro Lamberti, mármol, hacia 1404-1406 (jueces y notarios)
    { ry: Math.PI / 2, pos: [W / 2, 0], L: D, vista: true, n: [   // via Orsanmichele
      { est: S(0.2, MAR, 'llaves', 4), arme: FL.rojo, fondo: '#5a4a40' },                                    // San Pedro (carniceros), 1408-1413
      { est: S(0.19, MAR, 'libro', 5), arme: FL.verde, fondo: FL.hueco },                                    // San Felipe, Nanni di Banco (zapateros), 1410-1412
      { cuatro: true, arme: FL.azulL, fondo: '#4f5f84' },                                                    // los Cuatro Santos Coronados, Nanni di Banco (maestros de piedra y madera), 1409-1417
      { est: S(0.2, MAR, 'escudo', 7), arme: FL.rojo, fondo: '#5a4a40' }] },                                 // San Jorge, Donatello (armeros), 1415-1417
    { ry: Math.PI, pos: [0, -D / 2], L: W, n: [   // via dell'Arte della Lana (atrás: la cámara no la ve)
      { est: S(0.21, BRO, null, 8, { simple: true }), arme: FL.oro }, { est: S(0.2, BRO, null, 9, { simple: true }), arme: FL.blanco }, { est: S(0.2, MAR, null, 10, { simple: true }), arme: FL.negro }] },
    { ry: -Math.PI / 2, pos: [-W / 2, 0], L: D, n: [   // via dei Lamberti
      { est: S(0.2, MAR, null, 11, { simple: true }), arme: FL.rojo }, { est: S(0.2, MAR, null, 12, { simple: true }), arme: FL.lana }, { est: S(0.19, MAR, null, 13, { simple: true }), arme: FL.azulL }, { est: S(0.19, MAR, null, 14, { simple: true }), arme: FL.oro }] },
  ];
  LADOS.forEach(({ ry, pos, L, n, vista }, li) => {
    const s = new THREE.Group(); s.rotation.y = ry; s.position.set(pos[0], 0, pos[1]); g.add(s);
    const np = n.length, paso = (L - pw) / (np - 1), cs = n.map((_, i) => -L / 2 + pw / 2 + i * paso);
    const mP = matForte(K, pw * 2.2, H0 * 2.2);
    cs.forEach((c, i) => {
      pon(s, caja(K, pw, H0 - 0.03, 0.03, mP, O(0.0012)), c, (H0 - 0.03) / 2, 0.015);   // el pilar, adelante de los arcos
      const sp = n[i], t = tabernacolo(K, { ...sp, simple: !vista, sem: li * 5 + i, est: sp.cuatro ? null : sp.est });
      if (sp.cuatro) [[-0.042, 0.004], [-0.014, 0.012], [0.014, 0.012], [0.042, 0.004]].forEach(([x, z], k) => { const f = santo(K, 0.165, MAR[k % 2], { manto: MAR[(k + 1) % 2], sem: 30 + k, rot: -x * 6 }); f.scale.x = 0.62; f.position.set(x, 0.34, 0.03 + z); t.add(f); });
      t.position.set(c, 0, 0.03); s.add(t);
      if (sp.vacio) {   // el nicho vacío de la Mercanzia, el andamio de la bottega y el medallón de Luca della Robbia (1463)
        const a = andamio(K); a.position.set(c, 0, 0.06); s.add(a);
        const md = disco(K, 0.085, 0.014, '#e8e2cf'); md.position.set(c, 1.16, 0.02); s.add(md);
        const mi = disco(K, 0.062, 0.006, '#4f72a8', { sinTinta: true }); mi.position.set(c, 1.16, 0.03); s.add(mi);
        [[0, 0.018, 0.012, 0.03], [-0.016, 0.006, 0.01, 0.022], [0.016, 0.006, 0.01, 0.022], [0, -0.016, 0.022, 0.008]].forEach(([x, y, w, h]) => pon(s, caja(K, w, h, 0.004, FL.rojo, { sinTinta: true }), c + x, 1.16 + y, 0.035));
        for (let k = 0; k < 10; k++) { const b = K.malla(K.esfera(0.011, 0.4), k % 3 ? FL.verde : FL.oro, { sinTinta: true }); const an = k / 10 * Math.PI * 2; b.position.set(c + Math.cos(an) * 0.074, 1.16 + Math.sin(an) * 0.074, 0.031); s.add(b); }
      }
    });
    for (let j = 0; j < np - 1; j++) {   // los arcos cegados con su tracería
      const m = (cs[j] + cs[j + 1]) / 2, b = paso - pw;
      const a = arco(K, r2(b - 0.03), 1.16, { marco: FL.marmolD, hueco: forteU(K, 9), ancho: 0.028, sale: 0.012 }); a.position.set(m, 0.06, 0.0); s.add(a);
      const wv = r2(b - 0.13), hv = 0.6, yv = 0.5, yl = hv - wv / 2;
      const tr = arco(K, wv, hv, { marco: FL.marmol, hueco: '#4d4c58', ancho: 0.02, sale: 0.012 }); tr.position.set(m, yv, 0.012); s.add(tr);
      if (vista) {
        pon(s, caja(K, r2(wv + 0.05), 0.016, 0.03, FL.marmolD, O(0.0008)), m, yv - 0.008, 0.02);
        [-1, 1].forEach(l => pon(s, caja(K, 0.014, r2(yl - 0.08), 0.01, FL.marmol, O(0.0008)), m + l * wv / 6, yv + (yl - 0.08) / 2, 0.03));
        [-1, 0, 1].forEach(k => { const lz = arcoOjiva(K, r2(wv / 3 - 0.03), 0.11, { marco: FL.marmol, hueco: '#4d4c58', ancho: 0.009, sale: 0.006 }); lz.position.set(m + k * wv / 3, yv + yl - 0.12, 0.026); s.add(lz); });
        const ro = K.malla(K.toro(0.06, 0.009, Math.PI * 2, 0.5), FL.marmol, O(0.0008)); ro.position.set(m, yv + yl + 0.07, 0.03); s.add(ro);
        const r4 = disco(K, 0.016, 0.004, FL.marmol, { sinTinta: true }); r4.position.set(m, yv + yl + 0.07, 0.03); s.add(r4);
      }
      // los dos pisos del granero: una bífora de mármol por tramo (1380)
      [H0 + 0.13, H1 + 0.13].forEach(y => { const v = vista ? ventana(K, 0.2, 0.42, { bifora: true, marco: FL.marmol }) : arco(K, 0.2, 0.42, { marco: FL.marmol }); v.position.set(m, y, 0); s.add(v); });
    }
  });
  // el remate (1404-1406): arquillos sobre ménsulas y la cornisa; el techo bajo
  const co = ballatoio(K, W, D, { hc: 0.16, sale: 0.07, hp: 0.07, e: 0.03, paso: 0.13, cw: 0.03, merlos: false, matP: (w, h) => matForte(K, w * 2.2, h * 2.2), colorC: FL.forteS, colorA: FL.forteL });
  co.position.y = H2; g.add(co);
  const tt = techo(K, W - 0.02, D - 0.02, 0.14, { vuelo: 0.0, canes: false }); tt.position.y = H2 + 0.19; g.add(tt);
  g.userData.alto = H2 + 0.33;
  g.userData.ficha = { titulo: 'Orsanmichele', texto: 'la loggia del grano (1337) hecha iglesia, con los santos de los gremios en sus catorce nichos' };
  return g;
}
/* la opción B: el edificio con sus calles enlosadas, el palacio del Arte della Lana y las casas */
export function orsanmichele(K) {
  const g = new THREE.Group();
  g.add(edificioOrsanmichele(K));
  const ca = (x, z, ry, op) => { const c = casa(K, op); c.position.set(x, 0, z); c.rotation.y = ry; g.add(c); return c; };
  ca(-1.76, 0.6, Math.PI / 2, { W: 0.85, D: 0.6, pisos: 3, color: 'ocre', bottega: 2, semilla: 51 });          // via dei Lamberti
  ca(-1.78, -0.42, Math.PI / 2, { W: 1.0, D: 0.62, pisos: 4, color: 'crema', sporto: true, bottega: 1, semilla: 52 });
  ca(0.3, -2.06, 0, { W: 0.72, D: 0.62, pisos: 6, hP: 0.21, torre: true, bottega: 1, semilla: 53 });            // el palacio del Arte della Lana (1308), una casa-torre
  gentio(K, g, [[0.55, 1.75], [-0.4, 1.95], [-0.95, 1.62], [1.3, 0.9], [1.25, -0.6], [1.45, 0.25], [-1.25, 1.2], [-1.2, -1.15], [0.95, -1.62]], 0.15, 9);
  // un banco de la bottega al pie del andamio, con el modelo tapado con una tela
  pon(g, caja(K, 0.24, 0.07, 0.1, FL.madera, O(0.001)), -0.32, 0.035, 1.66);
  pon(g, K.malla(K.esfera(0.05, 0.5), FL.lana, O(0.001)), -0.32, 0.1, 1.66).scale.set(1, 1.3, 0.8);
  g.userData.alto = 3.33;
  return g;
}

/* ======================================================================
   C · LA VILLA DE CAREGGI EN SU LADERA (18 m por baldosa)
   ====================================================================== */
/* la ladera en terrazas: un cerro de planta superelíptica (centro en 0, 0; semiejes ax, az) que baja en terrazas planas
   con sus muros de piedra seca (cotas: los bordes, en fracción del semieje; alturas: la de cada terraza, de arriba
   abajo, y 0 afuera). Donde pasa el camino, la terraza se vuelve rampa. Devuelve { g, alt(x, z), dist(x, z), enCamino }. */
export function ladera(K, { ax = 2.6, az = 2.35, cotas = [0.66, 0.76, 0.85, 0.93, 1.0], alturas = [1.0, 0.78, 0.57, 0.37, 0.18, 0], camino = [], ancho = 0.11, res = 0.078, colorPlano = null } = {}) {
  const g = new THREE.Group(), t = 0.012;
  const dist = (x, z) => Math.pow(Math.pow(Math.abs(x) / ax, 4) + Math.pow(Math.abs(z) / az, 4), 0.25);
  const ss = u => u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u);
  const escalon = d => { let h = alturas[0]; for (let k = 0; k < cotas.length; k++) h -= (alturas[k] - alturas[k + 1]) * ss((d - cotas[k]) / t + 0.5); return h; };
  const rampa = d => d <= cotas[0] ? alturas[0] : d >= cotas[cotas.length - 1] ? 0 : alturas[0] * (1 - (d - cotas[0]) / (cotas[cotas.length - 1] - cotas[0]));
  const aCamino = (x, z) => { let m = 1e9; for (let i = 0; i < camino.length - 1; i++) { const [x0, z0] = camino[i], [x1, z1] = camino[i + 1], vx = x1 - x0, vz = z1 - z0, L2 = vx * vx + vz * vz, u = Math.max(0, Math.min(1, ((x - x0) * vx + (z - z0) * vz) / L2)); m = Math.min(m, Math.hypot(x - x0 - u * vx, z - z0 - u * vz)); } return m; };
  const enCamino = (x, z) => camino.length ? 1 - ss((aCamino(x, z) - ancho) / 0.22) : 0;
  const alt = (x, z) => { const d = dist(x, z), w = enCamino(x, z); return escalon(d) * (1 - w) + rampa(d) * w; };
  const Wt = ax * 2.12, Dt = az * 2.12, nx = Math.ceil(Wt / res), nz = Math.ceil(Dt / res);
  const geo = new THREE.PlaneGeometry(Wt, Dt, nx, nz).toNonIndexed(); geo.rotateX(-Math.PI / 2);
  const p = geo.getAttribute('position'); for (let i = 0; i < p.count; i++) p.setY(i, alt(p.getX(i), p.getZ(i)) + 0.003);
  const col = [], c = new THREE.Color(), A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3();
  const VERDES = [[FL.hierbaL, '#cdd6a0'], ['#c3cf92', FL.hierbaL], [FL.hierba, '#c6d196'], ['#cbd59c', '#bccb8c'], ['#d5d9a6', '#c8d39a']];
  for (let i = 0; i < p.count; i += 3) {
    A.fromBufferAttribute(p, i); B.fromBufferAttribute(p, i + 1); C.fromBufferAttribute(p, i + 2);
    const x = (A.x + B.x + C.x) / 3, z = (A.z + B.z + C.z) / 3, d = dist(x, z), w = enCamino(x, z);
    const ny = new THREE.Vector3().subVectors(B, A).cross(new THREE.Vector3().subVectors(C, A)).normalize().y;
    const cel = Math.floor(x / 0.13) * 7 + Math.floor(z / 0.13) * 13;
    if (w > 0.45) c.set(h3(cel, 2) < 0.5 ? FL.camino : '#e2cf9e');
    else if (Math.abs(ny) < 0.55) c.set(h3(cel, 3) < 0.5 ? '#b49b70' : '#a68d64');   // el muro seco
    else if (d < cotas[0]) c.set(colorPlano ? colorPlano(x, z) : '#ddd0a4');
    else { let k = cotas.findIndex(q => d < q); if (k < 0) k = cotas.length; const v = VERDES[Math.min(k, VERDES.length - 1)]; c.set(v[h3(cel, k) < 0.55 ? 0 : 1]); }
    for (let j = 0; j < 3; j++) col.push(c.r, c.g, c.b);
  }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.computeVertexNormals(); geo.userData.propia = true;
  g.add(K.malla(geo, '#ffffff', { vertexColors: true, sinTinta: true, sombra: false }));
  // la albardilla de los muros: piedras largas sobre el borde de cada terraza (salvo donde pasa el camino)
  const pt = (q, a) => { const ca = Math.cos(a), sa = Math.sin(a); return [ax * q * Math.sign(ca) * Math.sqrt(Math.abs(ca)), az * q * Math.sign(sa) * Math.sqrt(Math.abs(sa))]; };
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), Sc = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0), lst = [];
  cotas.slice(0, -1).forEach((q0, k) => {
    const q = q0 - t * 0.9, N = 260; let prev = pt(q, 0), acc = 0, ini = prev;
    for (let i = 1; i <= N; i++) {
      const cur = pt(q, i / N * Math.PI * 2); acc += Math.hypot(cur[0] - prev[0], cur[1] - prev[1]); prev = cur;
      if (acc >= 0.27 || i === N) { const mx = (ini[0] + cur[0]) / 2, mz = (ini[1] + cur[1]) / 2, L = Math.hypot(cur[0] - ini[0], cur[1] - ini[1]); if (enCamino(mx, mz) < 0.12) lst.push([mx, alturas[k] + 0.012, mz, L, Math.atan2(-(cur[1] - ini[1]), cur[0] - ini[0])]); ini = cur; acc = 0; }
    }
  });
  const cop = K.instancias(K.caja(1, 1, 1), '#cdb68b', lst.length, { grosor: 0.004 });
  lst.forEach(([x, y, z, L, a], i) => { M.compose(V.set(x, y, z), Q.setFromAxisAngle(Y, a), Sc.set(L + 0.01, 0.026, 0.036)); cop.setMatrixAt(i, M); });
  g.add(cop);
  g.userData.alt = alt; g.userData.dist = dist; g.userData.enCamino = enCamino;
  return { g, alt, dist, enCamino };
}
/* el olivar en instancias (tronco torcido y tres matas de copa gris verde): puntos [x, y, z, escala, semilla] */
function olivar(K, pts) {
  const g = new THREE.Group(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), Sc = new THREE.Vector3(), E = new THREE.Euler();
  const tr = K.instancias(K.cilindro(0.5, 0.8, 1, 5), '#8a7458', pts.length, { sinTinta: true });
  const copas = [['#9fae7e', 0.21, 0, 0.3, 0], ['#8a9c6c', 0.16, 0.12, 0.25, 0.06], ['#b3c08e', 0.14, -0.1, 0.36, -0.04]].map(([cl, r, dx, y, dz]) => ({ m: K.instancias(K.esfera(1, 0.35), cl, pts.length, { grosor: 0.004 }), r, dx, y, dz }));
  pts.forEach(([x, y, z, s, sem], i) => {
    const a = h3(sem, 1) * 6.28, ca = Math.cos(a), sa = Math.sin(a);
    M.compose(V.set(x, y + 0.1 * s, z), Q.setFromEuler(E.set((h3(sem, 2) - 0.5) * 0.4, 0, (h3(sem, 3) - 0.5) * 0.5)), Sc.set(0.05 * s, 0.22 * s, 0.05 * s)); tr.setMatrixAt(i, M);
    copas.forEach(({ m, r, dx, y: yc, dz }) => { M.compose(V.set(x + (dx * ca - dz * sa) * s, y + yc * s, z + (dx * sa + dz * ca) * s), Q.identity(), Sc.set(r * s, r * s * 0.72, r * s)); m.setMatrixAt(i, M); });
  });
  g.add(tr, ...copas.map(c => c.m)); return g;
}
/* la villa: el bloque (unos 30 × 21 m) con el ballatoio almenado sobre ménsulas y la torrecilla almenada (en pie hasta el
   XVII), y las dos alas hacia el jardín (+z) con su logia de tres arcos en la planta baja. El origen, en el centro del
   bloque. La lámpara (userData.lampara) va en la logia del ala derecha. */
export function villaCareggi(K) {
  const g = new THREE.Group(), W = 2.0, D = 1.4, hB = 0.36, hP = 0.32, HM = hB + 2 * hP, mI = (w, h) => matIntonaco(K, 'blanco', w, h);
  pon(g, caja(K, W, HM, D, mI(W, HM), O()), 0, HM / 2, 0);
  pon(g, caja(K, W + 0.02, 0.06, D + 0.02, FL.serena, O(0.0012)), 0, 0.03, 0);
  [hB, hB + hP].forEach(y => pon(g, caja(K, W + 0.012, 0.012, D + 0.012, FL.serenaL, O(0.001)), 0, y, 0));
  [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([sx, sz]) => { for (let k = 0; k < 7; k++) pon(g, caja(K, k % 2 ? 0.07 : 0.1, 0.07, k % 2 ? 0.1 : 0.07, k % 2 ? FL.serenaL : FL.serena, O(0.0008)), sx * (W / 2 - (k % 2 ? 0.03 : 0.045)) + sx * 0.004, 0.1 + k * 0.13, sz * (D / 2 - (k % 2 ? 0.045 : 0.03)) + sz * 0.004); });   // las esquinas de piedra
  const vn = (x, y, z, ry, w = 0.075, h = 0.12) => { const v = ventana(K, w, h, { cuadrada: true, marco: FL.serena }); v.position.set(x, y, z); v.rotation.y = ry; g.add(v); };
  // la cara del camino (+x): la puerta y las ventanas
  const pu = arco(K, 0.13, 0.24, { marco: FL.serena, ancho: 0.024, sale: 0.012 }); pu.rotation.y = Math.PI / 2; pu.position.set(W / 2, 0, 0.12); g.add(pu);
  [-0.5, -0.2, 0.42].forEach(z => vn(W / 2, 0.15, z, Math.PI / 2, 0.06, 0.08));
  for (const y of [hB + 0.09, hB + hP + 0.09]) [-0.52, -0.26, 0.0, 0.26, 0.52].forEach(z => vn(W / 2, y, z, Math.PI / 2));
  // la cara del jardín (+z): la puerta del patio entre las alas y el piso alto entero
  const pj = arco(K, 0.12, 0.22, { marco: FL.serena }); pj.position.set(0, 0, D / 2); g.add(pj);
  vn(0, hB + 0.09, D / 2, 0); [-0.84, -0.5, -0.17, 0.17, 0.5, 0.84].forEach(x => vn(x, hB + hP + 0.09, D / 2, 0));
  const ba = ballatoio(K, W, D, { hc: 0.09, sale: 0.055, hp: 0.06, e: 0.02, paso: 0.1, cw: 0.024, merlo: 'guelfo', mw: 0.05, mh: 0.06, mp: 0.1, matP: mI, colorC: FL.serena, colorA: FL.serenaL });
  ba.position.y = HM; g.add(ba);
  const tt = techo(K, W - 0.02, D - 0.02, 0.2, { vuelo: 0, canes: false }); tt.position.y = HM + 0.1; g.add(tt);
  // la torrecilla almenada, en la esquina de atrás
  const tw = 0.36, tx = 0.62, tz = -0.38, ht = 0.55;
  pon(g, caja(K, tw, ht, tw, mI(tw, ht), O()), tx, HM + 0.09 + ht / 2, tz);
  vn(tx + tw / 2, HM + 0.28, tz, Math.PI / 2, 0.05, 0.08); vn(tx, HM + 0.28, tz + tw / 2, 0, 0.05, 0.08);
  const bt = ballatoio(K, tw, tw, { hc: 0.06, sale: 0.035, hp: 0.045, e: 0.016, paso: 0.07, cw: 0.018, merlo: 'guelfo', mw: 0.04, mh: 0.05, mp: 0.08, matP: mI, colorC: FL.serena, colorA: FL.serenaL });
  bt.position.set(tx, HM + 0.09 + ht, tz); g.add(bt);
  const tr = techo(K, tw - 0.02, tw - 0.02, 0.09, { vuelo: 0, canes: false }); tr.position.set(tx, HM + 0.09 + ht + 0.07, tz); g.add(tr);
  // las dos alas (Michelozzo, hacia 1459), cada una con su logia de tres arcos sobre columnas de pietra serena
  const aw = 0.75, ad = 0.6, ld = 0.22;
  [-1, 1].forEach(l => {
    const a = new THREE.Group(); a.position.set(l * 0.62, 0, D / 2); g.add(a);
    pon(a, caja(K, aw, hB, ad - ld, mI(aw, hB), O()), 0, hB / 2, (ad - ld) / 2);
    pon(a, caja(K, aw, hP, ad, mI(aw, hP), O()), 0, hB + hP / 2, ad / 2);
    pon(a, caja(K, aw - 0.01, 0.012, ld, matLastrico(K, aw, ld), O(0.0008)), 0, 0.006, ad - ld / 2);
    const pier = (aw - 3 * 0.19) / 4, xs = [0, 1, 2].map(i => -aw / 2 + pier + 0.095 + i * (0.19 + pier));
    const ar = arcada(K, aw, hB, xs.map(x => ({ x, w: 0.19, h: 0.285 })), 0.04, FL.crema, 0.0015); ar.position.set(0, 0, ad - 0.04); a.add(ar);
    [-aw / 2 + pier / 2, ...xs.slice(0, 2).map(x => x + 0.095 + pier / 2), aw / 2 - pier / 2].forEach(x => { pon(a, K.malla(K.cilindro(0.014, 0.016, 0.19, 8), FL.serena, O(0.0008)), x, 0.095, ad + 0.006); pon(a, caja(K, 0.04, 0.022, 0.04, FL.serenaL, O(0.0008)), x, 0.2, ad + 0.004); });
    xs.forEach(x => { const r = K.malla(extruir(K, 'archiv', () => { const s = new THREE.Shape(); s.absarc(0, 0, 0.105, 0, Math.PI, false); s.lineTo(-0.093, 0); s.absarc(0, 0, 0.093, Math.PI, 0, true); s.lineTo(0.105, 0); return s; }, 0.006), FL.serena, O(0.0008)); r.position.set(x, 0.19, ad + 0.0); a.add(r); });   // las archivoltas de pietra serena
    pon(a, caja(K, aw + 0.01, 0.012, 0.012, FL.serenaL, O(0.0008)), 0, hB, ad + 0.004);
    [-0.18, 0.18].forEach(x => { const v = ventana(K, 0.075, 0.12, { cuadrada: true, marco: FL.serena }); v.position.set(x, hB + 0.09, ad); a.add(v); });
    const v2 = ventana(K, 0.075, 0.12, { cuadrada: true, marco: FL.serena }); v2.rotation.y = l * Math.PI / 2; v2.position.set(l * aw / 2, hB + 0.09, ad * 0.5); a.add(v2);
    const ta = techo(K, aw, ad, 0.12, { vuelo: 0.06 }); ta.position.set(0, hB + hP, ad / 2); a.add(ta);
    if (l > 0) {   // la lámpara de Ficino: la mesa, el libro de Hermes, la lucerna, Cosimo viejo sentado y Ficino que lee
      const lp = new THREE.Group(); lp.position.set(0.02, 0, ad - ld / 2); a.add(lp);
      pon(lp, caja(K, 0.11, 0.05, 0.06, FL.maderaD, O(0.0008)), 0, 0.037, 0);
      pon(lp, caja(K, 0.04, 0.008, 0.03, FL.blanco, O(0.0006)), -0.02, 0.066, 0);
      const luz = K.malla(K.esfera(0.011, 0.5), K.mat('#ffd27a', { emissive: '#ffb84a', emissiveIntensity: 0.9 }), { sinTinta: true }); luz.position.set(0.03, 0.078, 0); lp.add(luz);
      pon(lp, K.malla(K.cilindro(0.006, 0.009, 0.014, 6), FL.bronce, { sinTinta: true }), 0.03, 0.067, 0);
      const co = gente(K, 0.1, FL.luccoD, { gorro: FL.lucco, piel: '#e2b48f' }); co.position.set(-0.1, 0.012, -0.01); co.scale.y = 0.8; lp.add(co);
      const fi = gente(K, 0.12, FL.negro, { gorro: FL.negro, piel: '#e2b48f' }); fi.position.set(0.09, 0.012, 0.01); lp.add(fi);
      lp.userData.lampara = true; g.userData.lampara = lp;
    }
  });
  pon(g, caja(K, 0.48, 0.012, ad, matLastrico(K, 0.48, ad), O(0.0008)), 0, 0.006, D / 2 + ad / 2);   // el patio entre las alas
  g.userData.alto = HM + 0.09 + ht + 0.17;
  g.userData.ficha = { titulo: 'La villa de Careggi', texto: 'la villa de los Médici en las colinas: aquí Ficino le leyó a Cosimo los libros de Hermes (1463)' };
  return g;
}
/* el jardín amurallado (como un huerto medieval): el muro con su puerta, cuatro cuadros de boj con un frutal, la fuente
   y la pérgola de parra; el origen, en su centro */
function jardin(K, w = 2.2, d = 0.78) {
  const g = new THREE.Group(), hm = 0.09, mu = (x, z, lx, lz) => { pon(g, caja(K, r2(lx), hm, r2(lz), matIntonaco(K, 'crema', lx, hm), O(0.001)), x, hm / 2, z); pon(g, caja(K, r2(lx + 0.012), 0.012, r2(lz + 0.012), FL.coppoD, O(0.0008)), x, hm + 0.006, z); };
  mu(-w / 2, 0, 0.03, d); mu(w / 2, 0, 0.03, d); mu(-w / 4 - 0.05, d / 2, w / 2 - 0.1, 0.03); mu(w / 4 + 0.05, d / 2, w / 2 - 0.1, 0.03);
  [-1, 1].forEach(l => pon(g, caja(K, 0.04, 0.15, 0.04, FL.serena, O(0.001)), l * 0.11, 0.075, d / 2));
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz], i) => {
    const cx = sx * w * 0.21, cz = sz * d * 0.22, bw = w * 0.3, bd = d * 0.3;
    pon(g, caja(K, r2(bw), 0.012, r2(bd), '#a9c27e', { sinTinta: true }), cx, 0.006, cz);
    [[0, bd / 2, bw, 0.025], [0, -bd / 2, bw, 0.025], [bw / 2, 0, 0.025, bd], [-bw / 2, 0, 0.025, bd]].forEach(([x, z, lx, lz]) => pon(g, caja(K, r2(lx), 0.035, r2(lz), '#5f8a55', O(0.0008)), cx + x, 0.0175, cz + z));
    pon(g, K.malla(K.cilindro(0.006, 0.008, 0.06, 5), '#7a6046', { sinTinta: true }), cx, 0.03, cz);
    pon(g, K.malla(K.esfera(0.045, 0.5), i % 2 ? '#6f9a50' : '#7fa35a', O(0.0012)), cx, 0.09, cz);
    for (let k = 0; k < 4; k++) pon(g, K.malla(K.esfera(0.008, 0.35), i % 2 ? '#e8a23c' : '#c8463c', { sinTinta: true }), cx + Math.cos(k * 1.7 + i) * 0.035, 0.085 + (k % 2) * 0.02, cz + Math.sin(k * 1.7 + i) * 0.035);
  });
  pon(g, K.malla(K.cilindro(0.085, 0.09, 0.04, 14), FL.serena, O(0.001)), 0, 0.02, 0);
  pon(g, K.malla(K.cilindro(0.075, 0.075, 0.006, 14), FL.agua, { sinTinta: true }), 0, 0.038, 0);
  pon(g, K.malla(K.cilindro(0.012, 0.016, 0.07, 8), FL.serenaL, O(0.0008)), 0, 0.06, 0);
  pon(g, K.malla(K.esfera(0.018, 0.5), FL.serenaL, O(0.0008)), 0, 0.1, 0);
  // la pérgola de parra, a lo largo del muro de la izquierda
  for (let k = 0; k < 5; k++) pon(g, K.malla(K.cilindro(0.006, 0.006, 0.16, 5), FL.madera, O(0.0006)), -w / 2 + 0.12, 0.08, -d / 2 + 0.08 + k * (d - 0.16) / 4);
  pon(g, caja(K, 0.012, 0.012, r2(d - 0.12), FL.maderaD, O(0.0006)), -w / 2 + 0.12, 0.16, 0);
  for (let k = 0; k < 5; k++) pon(g, caja(K, 0.1, 0.03, 0.12, k % 2 ? FL.vid : '#93ad5c', O(0.0008)), -w / 2 + 0.08, 0.175, -d / 2 + 0.1 + k * (d - 0.2) / 4);
  return g;
}
/* la opción C: la colina con la villa, el jardín, el olivar en terrazas, el camino de cipreses y el bosque de atrás.
   Se arma a 15 m por baldosa y se reduce a 0,85 (18 m por baldosa) para que la colina quepa en el tablero. */
export function careggi(K) {
  const raiz = new THREE.Group(), g = new THREE.Group(); g.scale.setScalar(0.85); raiz.add(g);
  const camino = [[2.75, 2.45], [2.3, 1.55], [2.0, 0.7], [1.6, 0.0], [1.25, -0.5]];
  const jw = 2.2, jd = 0.78, jz = 1.06;
  const plano = (x, z) => (Math.abs(x) < jw / 2 && Math.abs(z - jz) < jd / 2) ? (h3(Math.floor(x * 9), Math.floor(z * 9)) < 0.5 ? '#e4d8b0' : '#ddd0a6') : (h3(Math.floor(x * 6), Math.floor(z * 6), 2) < 0.5 ? '#d9cb9c' : '#e0d3a6');
  const { g: lad, alt, dist, enCamino } = ladera(K, { camino, colorPlano: plano }); g.add(lad);
  const yT = alt(0, -0.6);
  const vi = villaCareggi(K); vi.position.set(0, yT, -0.65); g.add(vi);
  const ja = jardin(K, jw, jd); ja.position.set(0, yT, jz); g.add(ja);
  // el olivar en las terrazas (adelante y a los lados); atrás, el bosque de pinos y cipreses
  const cotas = [0.66, 0.76, 0.85, 0.93, 1.0], ol = [];
  for (let k = 0; k < 4; k++) {
    const q = (cotas[k] + cotas[k + 1]) / 2, n = 30 + k * 4;
    for (let i = 0; i < n; i++) {
      const a = (i + h3(k, i) * 0.6) / n * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
      const x = 2.6 * q * Math.sign(ca) * Math.sqrt(Math.abs(ca)), z = 2.35 * q * Math.sign(sa) * Math.sqrt(Math.abs(sa));
      if (z < -0.9 || enCamino(x, z) > 0.02 || h3(k, i, 7) < 0.3) continue;
      ol.push([x, alt(x, z), z, 0.6 + h3(i, k) * 0.22, k * 50 + i]);
    }
  }
  g.add(olivar(K, ol));
  const arb = (t, x, z) => { t.position.set(x, alt(x, z) - 0.005, z); g.add(t); };
  [[-1.6, -1.6], [-0.9, -1.85], [-0.1, -1.9], [0.8, -1.8], [1.55, -1.45], [-2.05, -1.0]].forEach(([x, z], i) => arb(pino(K, 1.15 + h3(i, 3) * 0.3, 60 + i), x, z));
  [[-1.25, -1.95], [0.35, -1.95], [1.2, -1.75], [-1.9, -1.35], [2.0, -0.85]].forEach(([x, z], i) => arb(cipres(K, 1.1 + h3(i, 4) * 0.25, 70 + i), x, z));
  // el camino de cipreses que sube desde la llanura
  for (let i = 0; i < camino.length - 1; i++) {
    const [x0, z0] = camino[i], [x1, z1] = camino[i + 1], L = Math.hypot(x1 - x0, z1 - z0), nx = -(z1 - z0) / L, nz = (x1 - x0) / L, n = Math.max(1, Math.round(L / 0.42));
    for (let k = 0; k < n; k++) { const u = (k + 0.5) / n, l = (k + i) % 2 ? 1 : -1, x = x0 + (x1 - x0) * u + nx * l * 0.2, z = z0 + (z1 - z0) * u + nz * l * 0.2; if (dist(x, z) > 1.04) continue; arb(cipres(K, 1.0 + h3(i, k) * 0.25, 80 + i * 9 + k), x, z); }
  }
  [[-0.2, 1.6], [0.2, 1.6]].forEach(([x, z], i) => arb(cipres(K, 0.95, 95 + i), x, z));   // los dos de la puerta del jardín
  gentio(K, g, [[1.85, 0.42], [2.18, 1.2], [0.42, 1.55]].map(([x, z]) => [x, z, alt(x, z)]), 0.12, 13);
  raiz.userData.alto = (yT + vi.userData.alto) * 0.85; raiz.userData.alt = (x, z) => alt(x / 0.85, z / 0.85) * 0.85;
  return raiz;
}

/* ---------- el despachador y la hoja ---------- */
const VAR = { signoria, orsanmichele, careggi };
export function plaza(K, variante = 'signoria') { return (VAR[variante] || signoria)(K); }

export function opciones(K) {
  return [
    { ...conPiso(K, signoria(K), 4.0, 3.75, [persona(K, -0.75, 1.45)], { pz: -0.1, enlosado: true }),
      nombre: 'La Piazza della Signoria con el palacio y su torre',
      texto: 'A 28 m por baldosa: la torre mide 3,3 y queda clara bajo la cúpula (sus 114 m dan 4,6-5,7 a los 20-25 m del héroe). El palacio de los Priori (1299-1314, atribuido a Arnolfo di Cambio), el cubo de pietra forte almohadillada con dos hileras de bíforas sobre sus cornisas, el ballatoio volado sobre ménsulas con los escudos de la Comuna pintados en los arquillos y las almenas güelfas, cuadradas. La torre (unos 94 m, hacia 1310) se levantó sobre la vieja torre de los Foraboschi, la Vacca: por eso queda descentrada hacia el sur, con el frente apoyado en falso sobre el ballatoio, y lleva almenas gibelinas, de cola de golondrina, en su galería y sobre la celda de las campanas (la Martinella llamaba a asamblea). Delante, la ringhiera, la tarima de las arengas con su baranda y el Marzocco en la esquina; a la derecha, la Loggia (1376-1382, Benci di Cione y Simone Talenti): tres arcos de medio punto al frente, uno por costado, y las cuatro virtudes en lobulados de fondo azul esmaltado (dibujo de Agnolo Gaddi, 1383-1386). A la izquierda, la Mercanzia (1359). La plaza se enlosó por primera vez en 1385.',
      nota: 'La más reconocible de lejos: la torre es la segunda silueta de la ciudad. Va girada como en la postal, desde la esquina de la plaza: la fachada de la torre mira a +x y la norte a +z. Ojo: el león de 1470 no es el de Donatello (1419-1420, hecho para el papa en Santa Maria Novella), que llegó a la plaza en 1812; era uno más viejo, quizá de 1377, que se perdió. Tampoco están la Judith (1495), el David (1504), el Perseo (1554), el Neptuno (1565), los leones de la Loggia (1600) ni el gran salón de 1494. Las medidas del palacio (unos 41 × 37 m y 36 m hasta lo alto de las almenas) y las de la Loggia (unos 38 × 13 m) salen de las proporciones de las fotos: no encontré un levantamiento publicado. Las bíforas de hoy son del XVIII, copias del tipo original.' },
    { ...conPiso(K, orsanmichele(K), 4.3, 4.75, [persona(K, -1.3, 1.85)], { px: -0.1, pz: -0.2, enlosado: true }), reco: true,
      nombre: 'Orsanmichele con los santos de los gremios',
      texto: 'A 12 m por baldosa: 1,8 × 2,7 y 3,3 de alto (22,1 × 32,4 m y 40 m). La loggia del grano (piedra fundamental el 29 de julio de 1337), cerrada como iglesia entre 1360 y 1366 y con el granero de la Comuna en los dos pisos de arriba: abajo, los arcos cegados con su tracería de mármol; arriba, la pietra forte lisa con las bíforas de mármol (1380) y el remate de arquillos sobre ménsulas (1404-1406). En los pilares, los catorce tabernáculos de los gremios. En este frente, via de\' Calzaiuoli: el San Juan Bautista de bronce de Ghiberti (Calimala, 1412-1416), el nicho de la Mercanzia y el San Lucas de mármol de Niccolò di Pietro Lamberti (jueces y notarios, hacia 1404-1406; el de Giambologna es de 1601). En el costado, via Orsanmichele: el San Pedro (carniceros, 1408-1413), el San Felipe y los Cuatro Santos Coronados de Nanni di Banco (zapateros; maestros de piedra y madera) y el San Jorge de Donatello (armeros, 1415-1417). Atrás, los bronces de Ghiberti para el Cambio y la Lana (San Mateo, 1419-1423; San Esteban, 1427-1428), el San Eloy de los herreros, y hacia via dei Lamberti el San Marcos de Donatello (1411-1413) y la Madonna della Rosa de los médicos y boticarios: el gremio de los pintores. Al fondo, el palacio del Arte della Lana (1308), una casa-torre.',
      nota: 'La recomiendo: es la ciudad de los gremios que encargan, la que el juego reparte en el retablo, y su nicho vacío ya es un encargo. En 1470 el de la Mercanzia (el tabernáculo clásico de Donatello y Michelozzo, hacia 1423) está sin estatua: el San Luis de bronce dorado se fue a Santa Croce hacia 1460 y la Incredulidad de Santo Tomás de Verrocchio, encargada en 1467, se puso en 1483. Aquí lleva el andamio de la bottega y encima el medallón de Luca della Robbia (1463): puede llenarse cuando el taller crece. Ojo: no pude confirmar qué había en 1470 en el nicho de la seda (su San Juan Evangelista es de 1515); y la wiki italiana dice que los pisos de arriba nunca guardaron grano, contra la inglesa y la tradición. El puente al palacio de la Lana es de 1569: no va.' },
    { ...conPiso(K, careggi(K), 4.8, 4.35, [persona(K, 2.05, 1.8)]),
      nombre: 'La colina con la villa de Careggi',
      texto: 'A 18 m por baldosa: la villa, unos 30 × 21 m, sobre una terraza a 15 m del llano. La finca que Giovanni di Bicci compró en 1417 en la colina de Monterivecchi y que Michelozzo rehízo para Cosimo en dos etapas (la segunda, hacia 1459, con las dos alas hacia el jardín y sus logias de tres arcos en la planta baja). Tiene aire de castillo sin serlo: el ballatoio almenado sobre ménsulas todo alrededor, más cita que defensa, y la torrecilla almenada que estuvo en pie hasta el siglo XVII. Delante, el jardín amurallado como un huerto medieval, con sus cuadros de boj, los frutales, la fuente y la pérgola; alrededor, la ladera en terrazas con sus muros secos y el olivar, el camino de cipreses que sube desde el llano y, atrás, el bosque de pinos.',
      nota: 'Es el lugar del secreto: en 1463 Cosimo, viejo, le pidió a Ficino que tradujera a Hermes antes que a Platón, y aquí murió en 1464. La lámpara está en la logia del ala derecha (la mesa, el libro, Cosimo sentado y Ficino que lee): de noche se enciende. Pero queda fuera de los muros; como plaza dice menos de la ciudad. Ojo: las medidas de la villa y la posición exacta de sus logias son estimadas; la loggetta del piso alto es posterior (se atribuye a Giuliano da Sangallo) y no va; las terrazas grandes las amplió Lorenzo después.' },
  ];
}
