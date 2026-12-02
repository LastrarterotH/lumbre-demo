/* ============================================================
   florencia/rio
   Fila 3 de la hoja de Florencia (docs/era16-plan.md): EL RÍO, el Arno hacia 1470, la pieza de agua del tablero.
   A · el Ponte Vecchio de 1345 con las tiendas de los carniceros y la torre de los Mannelli;
   B · el Arno que trabaja: la pescaia en diagonal, los molinos fortificados, la gualchiera con su rueda, el tiratoio
       del Arte della Lana, los tintoreros y las barcas;
   C · el Ponte alle Grazie (Rubaconte) con sus casitas sobre las pilas y las lavanderas (en lugar del Santa Trinita
       de 1470, del que no hay imagen confiable: ver la nota de la tarjeta).
   Convención: el río corre a lo largo de x (hacia +x, río abajo: +x es el oeste) y los puentes lo cruzan a lo largo
   de z; el sur (Oltrarno) es +z. La orilla está en y = 0; el agua de la hoja en y = -0.03 y la del juego en -0.06; las
   pilas y las bases bajan hasta y = -0.3. Los puentes se caminan: su tablero es liso y baja a las orillas por rampas.
   ============================================================ */
import * as THREE from 'three';
import { FL, pon, caja, propia, textura, casa, techo, arco, ventana, matForte, matIntonaco, matRep, texForte, texLastrico,
  matCoppiCaja, matAgua, conOrillas, persona, h3, r2, O, olivo, cipres } from './comun.js';
import { gente } from '../kaifeng/monumentos.js';

export const FILA = { titulo: '3 · El río', sub: 'el Arno y lo que lo cruza o lo trabaja; la pieza de agua del tablero', clase: '' };
export const ESCALA = { vecchio: 12, mulini: 12, trinita: 12 };
/* lo que la maqueta y el juego necesitan para caminar los puentes: el alto del tablero, el ancho de la calle, el
   largo de cada rampa y dónde terminan (en z, desde el centro del río) */
export const PASO = {
  vecchio: { alto: 0.36, calle: 0.79, rampa: 1.0, cabeza: 1.78 },
  trinita: { alto: 0.3, calle: 0.72, rampa: 0.9, cabeza: 1.85 },
};

const FONDO = -0.3;
const Yv = new THREE.Vector3(0, 1, 0);
const PIEL = '#e6b48e';

/* ---------- lo propio de la fila ---------- */
/* las tablas de madera de las trastiendas colgantes y las casitas: tablones verticales de tres tonos, con su junta */
const texTavole = () => textura('fl-tavole', 64, 64, (g, w, h) => {
  g.fillStyle = FL.madera; g.fillRect(0, 0, w, h);
  const T = [FL.madera, FL.maderaL, '#a87650', '#8d5f3a', '#b3825a'];
  for (let i = 0; i < 8; i++) {
    g.fillStyle = T[Math.floor(h3(i, 3) * T.length)]; g.fillRect(i * 8 + 1, 0, 7, h);
    g.fillStyle = 'rgba(60,35,15,.4)'; g.fillRect(i * 8, 0, 1, h);
    g.fillStyle = 'rgba(255,230,190,.18)'; g.fillRect(i * 8 + 2, 0, 1, h);
  }
  g.fillStyle = 'rgba(60,35,15,.3)'; g.fillRect(0, 22, w, 2); g.fillRect(0, 52, w, 2);
}, { repetir: true });
const matTavole = (K, w, h) => matRep(K, 'fl-tavole', texTavole(), w / 0.25, h / 0.25);
/* la piedra y el enlosado para geometrías con las uv en unidades del mundo (los cuerpos extruidos de los puentes) */
const matForteMundo = K => matRep(K, 'fl-forte', texForte(), 3, 3);
const matLastricoMundo = K => matRep(K, 'fl-lastrico', texLastrico(), 2, 2);

/* una viga de a hasta b (los canes inclinados, las pértigas, los palos) */
function viga(K, a, b, gw = 0.018, color = FL.gronda, gr = 0.0015) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), L = d.length();
  const m = caja(K, r2(gw), r2(L), r2(gw), color, O(gr)); m.position.copy(A).add(B).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(Yv, d.normalize()); return m;
}
/* las almenas güelfas (cuadradas) a lo largo del borde de un rectángulo w × d, sobre y */
function merli(K, g, w, d, y, { paso = 0.075, mw = 0.034, mh = 0.05, md = 0.03, color = FL.forte } = {}) {
  const lado = (L, f) => { const n = Math.max(2, Math.round(L / paso)); for (let i = 0; i <= n; i++) if (i % 2 === 0) f(-L / 2 + i * L / n); };
  lado(w, x => [-1, 1].forEach(s => pon(g, caja(K, r2(mw), r2(mh), r2(md), color, O(0.0015)), x, y + mh / 2, s * (d / 2 - md / 2))));
  lado(d, z => [-1, 1].forEach(s => pon(g, caja(K, r2(md), r2(mh), r2(mw), color, O(0.0015)), s * (w / 2 - md / 2), y + mh / 2, z)));
}
/* el arco segmental (o de medio punto si f = s/2): el radio, el semiángulo y el centro */
function geoArco(v) { const R = (v.s * v.s / 4 + v.f * v.f) / (2 * v.f), a = Math.asin(Math.min(1, v.s / 2 / R)); return { R, a, cy: v.ys + v.f - R }; }
/* de una forma dibujada en el alzado (u = z, v = y) a un sólido extruido a lo ancho (x), centrado en x = 0 */
function extruirAlzado(forma, ancho, segs = 12) { const geo = new THREE.ExtrudeGeometry(forma, { depth: ancho, bevelEnabled: false, curveSegments: segs }); geo.translate(0, 0, -ancho / 2); geo.rotateY(-Math.PI / 2); return propia(geo); }

/* EL CUERPO DE UN PUENTE: el alzado con los ojos de los arcos, extruido a lo ancho (así salen solas las bóvedas), las
   roscas de las dovelas en las dos caras, los tajamares en punta a los dos lados de cada pila (con su sombrerete), la
   cornisa bajo el tablero y el tablero enlosado encima. vanos: [{ zc, s (luz), ys (arranque), f (flecha) }]. */
function cuerpoPuente(K, { z0, z1, ancho, Hd, vanos, anillo = 0.045, colorAnillo = FL.forteL, rostro = 0.1, largoPila = 0 }) {
  const g = new THREE.Group(), alto = Hd - 0.03;
  const s = new THREE.Shape(); s.moveTo(z0, FONDO); s.lineTo(z1, FONDO); s.lineTo(z1, alto); s.lineTo(z0, alto); s.closePath();
  for (const v of vanos) {
    const { R, a, cy } = geoArco(v), h = new THREE.Path();
    h.moveTo(v.zc - v.s / 2, FONDO + 0.012); h.lineTo(v.zc + v.s / 2, FONDO + 0.012); h.lineTo(v.zc + v.s / 2, v.ys);
    h.absarc(v.zc, cy, R, Math.PI / 2 - a, Math.PI / 2 + a, false); h.lineTo(v.zc - v.s / 2, FONDO + 0.012); s.holes.push(h);
  }
  g.add(K.malla(extruirAlzado(s, ancho, 14), matForteMundo(K), O(0.004)));
  // las roscas: las dovelas de otro tono, salientes en las dos caras
  for (const v of vanos) {
    const { R, a, cy } = geoArco(v), t = anillo, r = new THREE.Shape(), ang0 = Math.PI / 2 - a, ang1 = Math.PI / 2 + a;
    r.moveTo(v.zc + R * Math.cos(ang0), cy + R * Math.sin(ang0)); r.lineTo(v.zc + (R + t) * Math.cos(ang0), cy + (R + t) * Math.sin(ang0));
    r.absarc(v.zc, cy, R + t, ang0, ang1, false); r.lineTo(v.zc + R * Math.cos(ang1), cy + R * Math.sin(ang1)); r.absarc(v.zc, cy, R, ang1, ang0, true);
    const geo = new THREE.ExtrudeGeometry(r, { depth: 0.012, bevelEnabled: false, curveSegments: 14 }); geo.rotateY(-Math.PI / 2); propia(geo);
    const m1 = K.malla(geo, colorAnillo, O(0.0025)); m1.position.x = ancho / 2 + 0.012; g.add(m1);
    const m2 = K.malla(geo, colorAnillo, O(0.0025)); m2.position.x = -ancho / 2; g.add(m2);
    // las juntas de las dovelas, en la cara que mira a la cámara
    const n = Math.round((ang1 - ang0) * (R + t / 2) / 0.07);
    for (let i = 1; i < n; i++) { const an = ang0 + (ang1 - ang0) * i / n, rr = R + t / 2; const j = caja(K, 0.004, r2(t * 0.9), 0.006, FL.forteD, { sinTinta: true }); j.position.set(ancho / 2 + 0.014, cy + rr * Math.sin(an), v.zc + rr * Math.cos(an)); j.rotation.x = -(an - Math.PI / 2); g.add(j); }
  }
  // las pilas: los tajamares en punta (y, si largoPila, la plataforma que sale de cada lado, para las casitas)
  const pilas = [];
  for (let i = 0; i < vanos.length - 1; i++) {
    const za = vanos[i].zc + vanos[i].s / 2, zb = vanos[i + 1].zc - vanos[i + 1].s / 2, zp = (za + zb) / 2, pw = zb - za;
    pilas.push({ z: zp, w: pw });
    const top = largoPila ? alto : Math.max(vanos[i].ys, vanos[i + 1].ys) + rostro, hR = top - FONDO, q = pw / Math.SQRT2;
    [-1, 1].forEach(sx => {
      if (largoPila) pon(g, K.malla(K.caja(r2(largoPila), r2(hR), r2(pw)), matForte(K, largoPila, hR), O(0.003)), sx * (ancho / 2 + largoPila / 2), FONDO + hR / 2, zp);
      const xr = sx * (ancho / 2 + largoPila);
      const d = K.malla(K.caja(r2(q), r2(hR), r2(q)), matForte(K, q, hR), O(0.003)); d.position.set(xr, FONDO + hR / 2, zp); d.rotation.y = Math.PI / 4; g.add(d);
      if (!largoPila) pon(g, K.malla(propia(new THREE.ConeGeometry(r2(pw / 2 + 0.006), 0.07, 4)), FL.forteS, O(0.0025)), xr, top + 0.035, zp);
    });
  }
  // la cornisa bajo el tablero y el tablero enlosado
  [-1, 1].forEach(sx => pon(g, caja(K, 0.024, 0.024, r2(z1 - z0), FL.forteL, O(0.0025)), sx * (ancho / 2 + 0.008), alto - 0.008, (z0 + z1) / 2));
  pon(g, K.malla(K.caja(r2(ancho), 0.03, r2(z1 - z0)), matRep(K, 'fl-lastrico', texLastrico(), ancho / 0.6, (z1 - z0) / 0.6), O(0.003)), 0, alto + 0.015, (z0 + z1) / 2);
  g.userData.pilas = pilas;
  return g;
}

/* la rampa de la cabeza del puente: del tablero (alto) a la orilla (y = 0) en `largo`, hacia +z; enlosada, con su
   bordillo de piedra a los lados */
function rampa(K, ancho, largo, alto) {
  const g = new THREE.Group(), s = new THREE.Shape();
  s.moveTo(0, -0.05); s.lineTo(largo, -0.05); s.lineTo(largo, 0.004); s.lineTo(0, alto); s.closePath();
  g.add(K.malla(extruirAlzado(s, ancho, 2), matLastricoMundo(K), O(0.003)));
  const L = Math.hypot(largo, alto), ang = Math.atan2(alto, largo);
  [-1, 1].forEach(sx => { const b = caja(K, 0.04, 0.05, r2(L), FL.forteS, O(0.002)); b.position.set(sx * (ancho / 2 - 0.02), alto / 2 + 0.02, largo / 2); b.rotation.x = ang; g.add(b); });
  return g;
}

/* una barca del Arno: de fondo plano con la proa y la popa levantadas (el navicello), el piso de tablas y la borda */
function barca(K, { L = 0.9, B = 0.22, color = FL.maderaD, carga = null, remero = true, semilla = 1 } = {}) {
  const g = new THREE.Group(), hz = 0.07, s = new THREE.Shape();
  s.moveTo(-L / 2, hz + 0.02); s.lineTo(-L / 2 + 0.14, 0); s.lineTo(L / 2 - 0.1, 0); s.lineTo(L / 2, hz + 0.015); s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, { depth: B, bevelEnabled: false }); geo.translate(0, 0, -B / 2); propia(geo);
  g.add(K.malla(geo, color, O(0.003)));
  pon(g, caja(K, r2(L - 0.26), 0.006, r2(B - 0.04), '#5a3e26', { sinTinta: true }), 0.01, hz + 0.003, 0);
  [-1, 1].forEach(sz => pon(g, caja(K, r2(L - 0.2), 0.012, 0.016, FL.maderaL, O(0.0015)), 0.01, hz + 0.006, sz * (B / 2 - 0.008)));
  if (carga === 'lana') for (let i = 0; i < 4; i++) { const b = caja(K, 0.11, 0.07, 0.12, i % 2 ? FL.lana : '#ddd0b2', O(0.0015)); b.position.set(-0.2 + i * 0.12, hz + 0.04, (h3(semilla, i) - 0.5) * 0.05); b.rotation.y = (h3(i, semilla) - 0.5) * 0.4; g.add(b); pon(g, caja(K, 0.112, 0.074, 0.012, FL.maderaD, { sinTinta: true }), b.position.x, hz + 0.04, b.position.z); }
  if (carga === 'rena') { const m = K.malla(K.esfera(0.13, 0.6), FL.tierra, O(0.002)); m.scale.set(1.5, 0.45, 0.7); m.position.set(-0.05, hz + 0.01, 0); g.add(m); }
  if (remero) {
    const p = gente(K, 0.36, FL.azul, { gorro: FL.luccoD, piel: PIEL }); p.position.set(L / 2 - 0.2, hz, 0.02); g.add(p);
    g.add(viga(K, [L / 2 - 0.16, hz + 0.32, 0.03], [L / 2 + 0.05, -0.2, 0.09], 0.01, FL.maderaL));   // la pértiga
  }
  return g;
}

/* ============================================================
   A · EL PONTE VECCHIO (1345) CON LAS TIENDAS DE LOS CARNICEROS
   ============================================================ */
/* una tienda del puente (el frente a +z, la calle; la espalda a -z, el río): la planta baja de pietra forte con su arco,
   el banco y la tapa de madera alzada como alero, la carne colgada; el cuarto de arriba de revoque o de tablas; su
   techo propio; y, si toca, la trastienda colgada sobre el agua con sus canes. Con `torrino`, una de las cuatro casas
   del claro del centro, más alta y con el terrado almenado. */
function bottegaPonte(K, w, d, s, { torrino = false, sporto = 0 } = {}) {
  const g = new THREE.Group(), hb = r2(0.26 + h3(s, 1) * 0.04), hu = r2(torrino ? 0.4 : 0.14 + h3(s, 2) * 0.12);
  const tonos = ['crema', 'ocre', 'amarillo', 'rosa', 'blanco', 'siena'], col = tonos[Math.floor(h3(s, 3) * tonos.length)];
  const deTablas = !torrino && h3(s, 7) < 0.3;
  pon(g, K.malla(K.caja(r2(w), hb, r2(d)), matForte(K, w, hb), O(0.003)), 0, hb / 2, 0);
  // la boca de la tienda, el banco, la tapa alzada y la carne (desde 1442 el puente era de los beccai)
  const wa = r2(w * 0.72), ha = r2(hb * 0.84);
  const a = arco(K, wa, ha, { marco: FL.forteD, ancho: 0.018, sale: 0.008, rebajado: h3(s, 4) < 0.45 }); a.position.set(0, 0, d / 2); g.add(a);
  pon(g, caja(K, r2(wa * 0.94), 0.034, 0.06, FL.madera, O(0.0015)), 0, 0.075, d / 2 + 0.035);
  const ala = caja(K, r2(wa + 0.02), 0.012, 0.1, FL.maderaL, O(0.0015)); ala.position.set(0, ha + 0.012, d / 2 + 0.05); ala.rotation.x = 0.38; g.add(ala);
  if (h3(s, 5) < 0.75) {
    const n = 2 + Math.floor(h3(s, 6) * 2);
    pon(g, caja(K, r2(wa * 0.8), 0.006, 0.006, FL.hierro, { sinTinta: true }), 0, r2(ha * 0.74), d / 2 + 0.04);
    for (let i = 0; i < n; i++) pon(g, caja(K, 0.024, r2(0.04 + h3(s, i + 20) * 0.025), 0.02, i % 2 ? FL.rojo : '#a94f45', O(0.001)), -wa * 0.3 + i * wa * 0.6 / (n - 1), r2(ha * 0.6), d / 2 + 0.04);
  } else for (let i = 0; i < 3; i++) pon(g, K.malla(K.esfera(0.022, 0.5), ['#9fb05a', '#d7a24a', '#b9c46a'][i], O(0.001)), -wa * 0.25 + i * wa * 0.25, 0.105, d / 2 + 0.04);   // el verdulero
  // la cornisa y el piso de arriba
  pon(g, caja(K, r2(w + 0.014), 0.012, r2(d + 0.014), FL.forteL, O(0.0015)), 0, hb, 0);
  pon(g, K.malla(K.caja(r2(w), hu, r2(d)), deTablas ? matTavole(K, w, hu) : matIntonaco(K, col, w, hu), O(0.003)), 0, hb + hu / 2, 0);
  if (hu > 0.17) [1, -1].forEach(l => { const v = ventana(K, 0.05, 0.085, { impannata: h3(s, l + 9) < 0.5, cuadrada: deTablas, marco: deTablas ? FL.maderaD : FL.serena }); v.position.set((h3(s, l + 11) - 0.5) * w * 0.3, hb + hu * 0.28, l * d / 2); if (l < 0) v.rotation.y = Math.PI; g.add(v); });
  else [1, -1].forEach(l => { pon(g, caja(K, 0.07, 0.045, 0.008, FL.hueco, { sinTinta: true }), 0, hb + hu * 0.5, l * (d / 2 + 0.003)); });
  const top = hb + hu;
  if (torrino) {   // el terrado almenado de las cuatro casas del claro (el proyecto de 1345)
    pon(g, caja(K, r2(w + 0.03), 0.02, r2(d + 0.03), FL.forteL, O(0.002)), 0, top + 0.01, 0);
    merli(K, g, w + 0.02, d + 0.02, top + 0.02, { paso: 0.06, mw: 0.03, mh: 0.045, md: 0.024 });
    for (let i = 0; i < 4; i++) pon(g, caja(K, 0.014, 0.022, 0.03, FL.forteD, O(0.001)), -w / 2 + 0.04 + i * (w - 0.08) / 3, top - 0.012, d / 2 + 0.012);
  } else {
    const t = techo(K, w, d, r2(0.06 + h3(s, 8) * 0.05), { tipo: h3(s, 9) < 0.55 ? 'capanna' : 'padiglione', vuelo: 0.045, piñon: deTablas ? FL.maderaL : (FL[col] || col) });
    t.position.y = top; g.add(t);
  }
  // la trastienda colgada sobre el río (la espalda, -z), sostenida por canes de madera
  if (sporto > 0) {
    const ds = sporto, sw = r2(w * 0.86), sh = r2(hb * 0.62 + (h3(s, 12) < 0.5 ? hu * 0.6 : 0)), sb = -0.01, zc = -d / 2 - ds / 2;
    const tabla = h3(s, 13) < 0.6;
    pon(g, K.malla(K.caja(sw, sh, r2(ds)), tabla ? matTavole(K, sw, sh) : matIntonaco(K, col, sw, sh), O(0.003)), 0, sb + sh / 2, zc);
    pon(g, caja(K, r2(sw + 0.012), 0.014, r2(ds + 0.01), FL.maderaD, O(0.0015)), 0, sb, zc);   // la viga del piso
    const tc = caja(K, r2(sw + 0.04), 0.014, r2(ds + 0.05), matCoppiCaja(K, sw + 0.04, ds + 0.05), O(0.002)); tc.position.set(0, sb + sh + 0.016, zc - 0.01); tc.rotation.x = -0.28; g.add(tc);
    pon(g, caja(K, 0.045, 0.045, 0.006, FL.hueco, { sinTinta: true }), (h3(s, 14) - 0.5) * sw * 0.4, sb + sh * 0.6, -d / 2 - ds - 0.003);
    const nC = sw > 0.25 ? 3 : 2;
    for (let i = 0; i < nC; i++) { const x = -sw / 2 + 0.03 + i * (sw - 0.06) / (nC - 1); g.add(viga(K, [x, sb - 0.15, -d / 2 + 0.005], [x, sb - 0.005, -d / 2 - ds + 0.02], 0.018, FL.gronda)); }
  }
  return g;
}

export function ponteVecchio(K) {
  const g = new THREE.Group(), P = PASO.vecchio, ancho = 1.67, Hd = P.alto, z1 = P.cabeza, z0 = -z1;
  // tres arcos rebajados: el central de 30 m de luz y los de los lados algo menores, con la relación luz-flecha de 6,5 a 1
  const vanos = [{ zc: -1.2, s: 0.92, ys: 0.05, f: 0.14 }, { zc: 0, s: 1.0, ys: 0.05, f: 0.154 }, { zc: 1.2, s: 0.92, ys: 0.05, f: 0.14 }];
  g.add(cuerpoPuente(K, { z0, z1, ancho, Hd, vanos, anillo: 0.05, rostro: 0.06 }));
  // las tiendas: dos hileras de dos tramos, con el claro abierto en el centro
  const d = 0.44, gap = 0.36, anchos = [[0.33, 0.37, 0.32, 0.36], [0.36, 0.31, 0.38, 0.33], [0.32, 0.35, 0.36, 0.35], [0.37, 0.33, 0.34, 0.34]];
  const largo = z1 - 0.04 - gap;
  let k = 0;
  [-1, 1].forEach(sx => [-1, 1].forEach(sz => {
    const ws = anchos[k], f = largo / ws.reduce((a, b) => a + b, 0);
    let z = sz * gap;
    ws.forEach((w0, i) => {
      const w = w0 * f, zc = z + sz * w / 2; z += sz * w;
      const sem = 31 + k * 7 + i, torrino = i === 0;
      // en 1470 pocas trastiendas colgaban, y cortas (crecen después de 1495): más en la cara de río abajo (+x), la que se ve
      const sp = torrino ? 0 : (sx > 0 ? (i !== 2 || sz > 0 ? 0.13 + h3(sem, 41) * 0.15 : 0) : (h3(sem, 40) < 0.3 ? 0.1 : 0));
      const b = bottegaPonte(K, r2(w - 0.006), d, sem, { torrino, sporto: r2(sp) });
      b.rotation.y = sx > 0 ? -Math.PI / 2 : Math.PI / 2; b.position.set(sx * (ancho / 2 - d / 2), Hd, zc); g.add(b);
    });
    k++;
  }));
  // el claro del centro: el pretil y el banco de piedra para asomarse al río
  [-1, 1].forEach(sx => {
    pon(g, K.malla(K.caja(0.05, 0.13, r2(gap * 2)), matForte(K, 0.4, 0.13), O(0.002)), sx * (ancho / 2 - 0.025), Hd + 0.065, 0);
    pon(g, caja(K, 0.07, 0.014, r2(gap * 2 + 0.01), FL.forteL, O(0.0015)), sx * (ancho / 2 - 0.03), Hd + 0.135, 0);
    pon(g, caja(K, 0.05, 0.04, r2(gap * 1.6), FL.forteL, O(0.0015)), sx * (ancho / 2 - 0.08), Hd + 0.02, 0);
  });
  // las rampas a las dos orillas (el tablero se camina)
  const rs = rampa(K, P.calle, P.rampa, Hd); rs.position.z = z1; g.add(rs);
  const rn = rampa(K, P.calle, P.rampa, Hd); rn.rotation.y = Math.PI; rn.position.z = z0; g.add(rn);
  // la torre de los Mannelli, en la cabeza sur, del lado de río arriba (-x), donde empieza via de' Bardi
  const tm = casa(K, { W: 0.6, D: 0.58, pisos: 7, hB: 0.3, hP: 0.21, torre: true, bottega: 0, semilla: 7 });
  tm.position.set(-1.12, 0, z1 + 0.33); g.add(tm);
  const pu = arco(K, 0.13, 0.24, { marco: FL.forteD, ancho: 0.03 }); pu.rotation.y = Math.PI / 2; pu.position.set(-1.12 + 0.3, 0, z1 + 0.33); g.add(pu);
  // la casa de la cabeza norte, del lado de Por Santa Maria
  const cn = casa(K, { W: 0.9, D: 0.6, pisos: 4, hB: 0.3, hP: 0.21, color: 'ocre', bottega: 2, sporto: true, semilla: 12 }); cn.position.set(1.18, 0, z0 - 0.5); g.add(cn);
  // una barca de río abajo, amarrada a la pila
  const ba = barca(K, { L: 0.85, carga: null, remero: true, semilla: 3 }); ba.position.set(1.55, -0.045, 0.62); ba.rotation.y = 0.15; g.add(ba);
  g.userData.ficha = { titulo: 'El Ponte Vecchio', texto: 'El puente de 1345, con las tiendas de los carniceros (desde 1442) y la torre de los Mannelli.' };
  return g;
}

/* ============================================================
   B · EL ARNO QUE TRABAJA: la pescaia, los molinos, la gualchiera, el tiratoio, los tintoreros
   ============================================================ */
/* le mulina: los molinos fortificados en la cabeza de la pescaia, de pietra forte, almenados y con su torre, con las
   bocas de las gore a ras del agua (por donde sale el agua que movió las ruedas, con su espuma) */
function mulina(K) {
  const g = new THREE.Group(), W = 1.5, D = 0.8, H = 0.82;
  pon(g, K.malla(K.caja(W, r2(H - FONDO), D), matForte(K, W, H - FONDO), O(0.004)), 0, (H + FONDO) / 2, 0);
  pon(g, caja(K, r2(W + 0.04), 0.06, r2(D + 0.04), FL.forteD, O(0.002)), 0, -0.01, 0);   // el zócalo en talud, mojado
  [-0.45, 0, 0.45].forEach((x, i) => {
    const a = arco(K, 0.26, 0.22, { marco: FL.forteL, ancho: 0.034, sale: 0.014, hueco: '#2c2622' }); a.position.set(x, -0.07, D / 2 + 0.02); g.add(a);
    for (let j = 0; j < 4; j++) { const e = K.malla(K.esfera(0.06, 0.55), j % 2 ? '#f2f2e4' : '#dfe6cf', O(0.0015)); e.scale.set(1.4, 0.22, 1); e.position.set(x + (h3(i, j) - 0.5) * 0.18, -0.025, D / 2 + 0.08 + j * 0.07); g.add(e); }
  });
  // las ventanas, las saeteras y el ballatoio de madera del molinero
  for (let i = 0; i < 5; i++) pon(g, caja(K, 0.026, 0.075, 0.006, FL.hueco, { sinTinta: true }), -W / 2 + 0.2 + i * 0.28, 0.55, D / 2 + 0.003);
  [-0.3, 0.3].forEach(x => { const v = ventana(K, 0.07, 0.11, { impannata: x > 0 }); v.position.set(x, 0.3, D / 2); g.add(v); });
  { const v = ventana(K, 0.07, 0.11, { impannata: true }); v.rotation.y = Math.PI / 2; v.position.set(W / 2, 0.42, 0.05); g.add(v); }
  pon(g, caja(K, 0.5, 0.016, 0.1, FL.madera, O(0.0015)), 0.35, 0.24, D / 2 + 0.05);
  pon(g, caja(K, 0.5, 0.06, 0.008, FL.maderaL, O(0.0015)), 0.35, 0.28, D / 2 + 0.1);
  [0.12, 0.58].forEach(x => g.add(viga(K, [x, 0.12, D / 2], [x, 0.235, D / 2 + 0.09], 0.016)));
  const pc = arco(K, 0.1, 0.17, { marco: FL.forteL }); pc.position.set(0.35, 0.248, D / 2); g.add(pc);
  // el techo detrás de las almenas
  const t = techo(K, W - 0.1, D - 0.1, 0.1, { vuelo: 0, canes: false }); t.position.y = H - 0.02; g.add(t);
  merli(K, g, W, D, H, { paso: 0.08, mw: 0.045, mh: 0.06, md: 0.035, color: FL.forteS });
  // la torre del molino, en la punta de río arriba, con el coronamiento sobre beccatelli
  const tw = 0.44, th = 1.42, tx = -W / 2 + tw / 2 + 0.02;
  pon(g, K.malla(K.caja(tw, r2(th - H), tw), matForte(K, tw, th - H), O(0.003)), tx, H + (th - H) / 2, -0.06);
  pon(g, K.malla(K.caja(r2(tw + 0.06), 0.09, r2(tw + 0.06)), matForte(K, tw, 0.09), O(0.0025)), tx, th + 0.045, -0.06);
  for (let i = 0; i < 5; i++) { pon(g, caja(K, 0.03, 0.04, 0.03, FL.forteD, O(0.001)), tx - tw / 2 + 0.04 + i * (tw - 0.08) / 4, th - 0.02, -0.06 + tw / 2 + 0.015); pon(g, caja(K, 0.03, 0.04, 0.03, FL.forteD, O(0.001)), tx + tw / 2 + 0.015, th - 0.02, -0.06 - tw / 2 + 0.04 + i * (tw - 0.08) / 4); }
  { const mg = new THREE.Group(); merli(K, mg, tw + 0.06, tw + 0.06, 0, { paso: 0.07, mw: 0.04, mh: 0.06, md: 0.03, color: FL.forteS }); mg.position.set(tx, th + 0.09, -0.06); g.add(mg); }
  pon(g, caja(K, 0.026, 0.09, 0.006, FL.hueco, { sinTinta: true }), tx, H + 0.25, -0.06 + tw / 2 + 0.003);
  pon(g, caja(K, 0.006, 0.09, 0.026, FL.hueco, { sinTinta: true }), tx + tw / 2 + 0.003, H + 0.3, -0.06);
  return g;
}
/* la pescaia: la presa baja de piedra y estacas que cruza el río en diagonal y remansa el agua; L a lo largo de x
   (local), río abajo hacia -z (local): el salto con su espuma y el escalón de abajo */
function pescaia(K, L) {
  const g = new THREE.Group();
  pon(g, K.malla(K.caja(r2(L), 0.09, 0.2), matForte(K, L, 0.2), O(0.003)), 0, -0.05, 0.02);
  pon(g, K.malla(K.caja(r2(L), 0.05, 0.16), FL.forteD, O(0.0025)), 0, -0.058, -0.15);
  pon(g, caja(K, r2(L - 0.02), 0.006, 0.07, '#eef0e2', { sinTinta: true }), 0, -0.024, -0.12);
  const n = Math.round(L / 0.11);
  for (let i = 0; i < n; i++) {
    const x = -L / 2 + 0.06 + i * (L - 0.12) / (n - 1);
    const r = K.malla(K.roca(r2(0.035 + h3(i, 1) * 0.02), i + 3), [FL.serena, FL.forteS, FL.serenaL, FL.forte][i % 4], O(0.0015)); r.position.set(x, -0.004, 0.02 + (h3(i, 2) - 0.5) * 0.1); g.add(r);
    if (i % 2 === 0) pon(g, K.malla(K.cilindro(0.012, 0.014, 0.1, 5), FL.maderaD, O(0.0012)), x + 0.03, 0.0, 0.11);   // las estacas del lado del remanso
    if (i % 3 === 1) { const e = K.malla(K.esfera(0.05, 0.5), '#f1f2e6', O(0.0012)); e.scale.set(1.6, 0.2, 0.8); e.position.set(x, -0.026, -0.21 - h3(i, 3) * 0.08); g.add(e); }
  }
  return g;
}
/* la gualchiera: el batán de la lana, de piedra, con su gora (el canal de piedra que trae el agua del remanso) y la
   rueda que mueve los mazos; la rueda gira (vivo) */
function gualchiera(K) {
  const g = new THREE.Group();
  const c = casa(K, { W: 0.86, D: 0.62, pisos: 2, hB: 0.34, hP: 0.26, piedra: true, bottega: 0, techo: 'capanna', semilla: 21 }); g.add(c);
  // los paños abatanados apilados afuera
  for (let i = 0; i < 3; i++) pon(g, caja(K, 0.16, 0.035, 0.12, [FL.lana, '#d9cba8', FL.lana][i], O(0.0015)), -0.22, 0.0175 + i * 0.036, 0.4 + (i % 2) * 0.01, i * 0.2);
  // la gora: dos muros bajos y el agua entre ellos, a lo largo de z, junto al costado +x
  const gx = 0.43 + 0.13, gl = 1.25, gz = -0.25;
  [-1, 1].forEach(s => pon(g, K.malla(K.caja(0.04, 0.07, gl), matForte(K, 0.04, gl), O(0.002)), gx + s * 0.12, 0.035, gz));
  const ag = K.malla(K.caja(0.2, 0.01, gl), matAgua(K, 0.2, gl), { sinTinta: true }); ag.position.set(gx, 0.01, gz); g.add(ag);
  // la rueda (de paletas, vertical; su eje entra en el muro)
  const rueda = new THREE.Group(); rueda.userData.vivo = true; rueda.position.set(gx, 0.17, 0.02);
  [-0.045, 0.045].forEach(x => { const t = K.malla(K.toro(0.18, 0.012, Math.PI * 2, 0.8), FL.maderaD, O(0.0015)); t.rotation.y = Math.PI / 2; t.position.x = x; rueda.add(t); });
  for (let i = 0; i < 4; i++) { const r = caja(K, 0.014, 0.36, 0.014, FL.madera, O(0.0012)); r.rotation.x = i * Math.PI / 4; rueda.add(r); }
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, p = caja(K, 0.11, 0.07, 0.012, FL.maderaL, O(0.0012)); p.position.set(0, 0.19 * Math.cos(a), 0.19 * Math.sin(a)); p.rotation.x = a; rueda.add(p); }
  pon(rueda, K.malla(K.cilindro(0.025, 0.025, 0.06, 8), FL.maderaD, O(0.0012)), 0, 0, 0).rotation.z = Math.PI / 2;
  g.add(rueda); g.userData.rueda = rueda;
  pon(g, K.malla(K.cilindro(0.014, 0.014, 0.16, 6), FL.hierro, O(0.0012)), gx - 0.08, 0.17, 0.02).rotation.z = Math.PI / 2;
  return g;
}
/* el tiratoio del Arte della Lana: el galpón alto con la planta baja de arcos y el piso de arriba abierto al viento, de
   postes de madera, donde los paños teñidos se estiraban en los telares (los tiratoi) para secarse a su medida */
function tiratoio(K) {
  const g = new THREE.Group(), W = 2.0, D = 0.62, hb = 0.32, hl = 0.46;
  pon(g, K.malla(K.caja(W, hb, D), matIntonaco(K, 'crema', W, hb), O(0.003)), 0, hb / 2, 0);
  for (let i = 0; i < 5; i++) { const a = arco(K, 0.2, 0.24, { marco: FL.serena, ancho: 0.02 }); a.position.set(-W / 2 + 0.2 + i * (W - 0.4) / 4, 0, D / 2); g.add(a); }
  { const a = arco(K, 0.18, 0.24, { marco: FL.serena }); a.rotation.y = Math.PI / 2; a.position.set(W / 2, 0, 0); g.add(a); }
  pon(g, caja(K, r2(W + 0.04), 0.03, r2(D + 0.04), FL.gronda, O(0.002)), 0, hb + 0.015, 0);
  const y0 = hb + 0.03, np = 9;
  for (let i = 0; i < np; i++) { const x = -W / 2 + 0.02 + i * (W - 0.04) / (np - 1); [-1, 1].forEach(s => pon(g, caja(K, 0.026, hl, 0.026, FL.maderaD, O(0.0015)), x, y0 + hl / 2, s * (D / 2 - 0.015))); }
  pon(g, caja(K, 0.026, hl, 0.026, FL.maderaD, O(0.0015)), W / 2 - 0.015, y0 + hl / 2, 0);
  pon(g, caja(K, r2(W), 0.014, 0.014, FL.madera, O(0.0012)), 0, y0 + 0.13, D / 2 - 0.01);
  // los telares con los paños: dos filas, de los colores de la ciudad (el azul del guado, la grana, el verde, el morado, el crudo)
  const col = [FL.azul, FL.lucco, FL.lana, FL.verde, '#7b4f7d', FL.azulL, '#c8803a', FL.lana, FL.luccoD, FL.azul, '#d8c07a', FL.verde, FL.lucco, FL.lana, FL.azulL, '#7b4f7d'];
  [0.2, 0.02, -0.16].forEach((z, f) => {
    pon(g, caja(K, r2(W - 0.06), 0.012, 0.012, FL.maderaD, O(0.0012)), 0, y0 + hl - 0.04, z);
    for (let i = 0; i < 8; i++) { const x = -W / 2 + 0.135 + i * (W - 0.27) / 7 + f * 0.04, hP = r2(0.3 + h3(i, f) * 0.07); pon(g, caja(K, 0.2, hP, 0.006, col[(i * 3 + f * 5) % col.length], O(0.0012)), x, y0 + hl - 0.04 - hP / 2, z); }
  });
  const t = techo(K, W, D, 0.13, { tipo: 'capanna', vuelo: 0.08, piñon: FL.madera }); t.position.y = y0 + hl; g.add(t);
  return g;
}
/* la tintoria: la casa del tintorero, las tinas con sus colores (una sobre el fuego) y las pértigas con los paños que
   se enjuagan y escurren junto al río */
function tintoria(K) {
  const g = new THREE.Group();
  const c = casa(K, { W: 0.82, D: 0.55, pisos: 2, hB: 0.32, hP: 0.24, color: 'siena', bottega: 2, semilla: 11 }); g.add(c);
  [[-0.26, '#2f4f86'], [0.04, '#8a2f3a'], [0.32, '#c99a3a']].forEach(([z, liq], i) => {
    const x = -0.6, base = i === 1 ? 0.07 : 0;
    if (base) { pon(g, K.malla(K.caja(0.27, base, 0.27), matForte(K, 0.27, base), O(0.002)), x, base / 2, z); pon(g, K.malla(K.cono(0.04, 0.05, 5), '#e8873a', { sinTinta: true }), x + 0.14, 0.025, z); }
    pon(g, K.malla(K.cilindro(0.11, 0.095, 0.15, 12), FL.madera, O(0.002)), x, base + 0.075, z);
    pon(g, K.malla(K.cilindro(0.115, 0.115, 0.016, 12), FL.maderaD, O(0.0015)), x, base + 0.142, z);
    pon(g, K.malla(K.cilindro(0.095, 0.095, 0.006, 12), liq, { sinTinta: true }), x, base + 0.148, z);
  });
  return g;
}
function pertiche(K, largo = 0.9, colores = [FL.azul, FL.lucco, '#c8803a', FL.azulL]) {
  const g = new THREE.Group(), h = 0.5;
  [-largo / 2, largo / 2].forEach(x => pon(g, K.malla(K.cilindro(0.012, 0.014, h, 5), FL.maderaD, O(0.0012)), x, h / 2, 0));
  pon(g, K.malla(K.cilindro(0.009, 0.009, largo + 0.06, 5), FL.madera, O(0.0012)), 0, h - 0.02, 0).rotation.z = Math.PI / 2;
  colores.forEach((c, i) => { const hp = r2(0.24 + h3(i, 5) * 0.08); pon(g, caja(K, 0.16, hp, 0.006, c, O(0.0012)), -largo / 2 + 0.14 + i * (largo - 0.28) / (colores.length - 1), h - 0.02 - hp / 2, 0); });
  return g;
}

export function arnoMulini(K) {
  const g = new THREE.Group();
  const m = mulina(K); m.position.set(0.9, 0, -1.55); g.add(m);
  // la pescaia en diagonal: de la cara de los molinos a la orilla sur, junto a la gualchiera
  const A = [0.32, -1.15], B = [-1.9, 1.45], dx = B[0] - A[0], dz = B[1] - A[1], L = Math.hypot(dx, dz);
  const p = pescaia(K, L + 0.1); p.position.set((A[0] + B[0]) / 2, 0, (A[1] + B[1]) / 2); p.rotation.y = Math.atan2(-dz, dx); g.add(p);
  const gu = gualchiera(K); gu.position.set(-2.05, 0, 2.0); g.add(gu); g.userData.rueda = gu.userData.rueda;
  const ti = tiratoio(K); ti.position.set(-1.35, 0, -2.0); g.add(ti);
  const tn = tintoria(K); tn.position.set(1.7, 0, 2.08); g.add(tn);
  const pe = pertiche(K); pe.position.set(0.45, 0, 1.62); g.add(pe);
  const tr = gente(K, 0.34, FL.azulL, { gorro: '#f1e9d6', piel: PIEL }); tr.position.set(0.95, 0, 1.5); tr.rotation.x = -0.35; g.add(tr);   // el tintorero que enjuaga el paño
  pon(g, caja(K, 0.14, 0.004, 0.12, FL.azul, { sinTinta: true }), 0.95, -0.027, 1.36);
  // las barcas: la del renaiolo que saca arena del lecho y la que trae la lana
  const b1 = barca(K, { L: 0.95, carga: 'rena', semilla: 2 }); b1.position.set(-0.35, -0.045, -0.15); b1.rotation.y = 0.35; g.add(b1);
  const b2 = barca(K, { L: 1.0, B: 0.24, carga: 'lana', semilla: 5 }); b2.position.set(1.65, -0.045, 0.45); b2.rotation.y = Math.PI - 0.1; g.add(b2);
  // un ciprés y un olivo en la orilla sur
  const ci = cipres(K, 1.1, 4); ci.position.set(2.85, 0, -2.25); g.add(ci);
  const ol = olivo(K, 0.8, 5); ol.position.set(2.85, 0, 1.75); g.add(ol);
  g.userData.ficha = { titulo: 'El Arno que trabaja', texto: 'La pescaia, los molinos, la gualchiera y el tiratoio del Arte della Lana.' };
  return g;
}

/* ============================================================
   C · EL PONTE ALLE GRAZIE (RUBACONTE, 1237) CON SUS CASITAS, Y LAS LAVANDERAS
   ============================================================ */
/* una lavandera de rodillas junto a su piedra (mira a -z, al río): la falda, el busto inclinado, el pañuelo blanco y
   los brazos hacia la ropa */
function lavandera(K, color, s = 0) {
  const g = new THREE.Group();
  const f = K.malla(K.esfera(0.085, 0.6), color, O(0.0015)); f.scale.set(1, 0.6, 1.15); f.position.y = 0.05; g.add(f);
  const t = K.malla(K.cilindro(0.04, 0.055, 0.13, 7), color, O(0.0015)); t.position.set(0, 0.13, -0.03); t.rotation.x = -0.65; g.add(t);
  pon(g, caja(K, 0.1, 0.012, 0.06, '#f3ecdc', O(0.001)), 0, 0.16, -0.05).rotation.x = -0.6;   // el delantal
  pon(g, K.malla(K.esfera(0.038, 0.6), PIEL, O(0.0012)), 0, 0.2, -0.1);
  const p = K.malla(K.esfera(0.043, 0.6), '#f3ecdc', O(0.0012)); p.scale.set(1, 0.75, 1.05); p.position.set(0, 0.215, -0.092); g.add(p);
  [-1, 1].forEach(l => g.add(viga(K, [l * 0.045, 0.16, -0.07], [l * 0.04, 0.05, -0.19 - (s % 2) * 0.02], 0.022, color, 0.0012)));
  return g;
}

/* una casita de las pilas (el frente a +z, la calle; la espalda a -z, el río), según su clase: el oratorio de Santa
   Maria delle Grazie con su campanario de espadaña, la celda de una romita con su ventanita de la limosna, la tienda */
function casita(K, tipo, s) {
  const g = new THREE.Group();
  if (tipo === 'oratorio') {
    const W = 0.36, D = 0.38, h = 0.38;
    pon(g, K.malla(K.caja(W, h, D), matIntonaco(K, 'blanco', W, h), O(0.003)), 0, h / 2, 0);
    pon(g, caja(K, r2(W + 0.016), 0.03, r2(D + 0.016), FL.serena, O(0.0015)), 0, 0.015, 0);
    const pt = arco(K, 0.12, 0.22, { marco: FL.serena, ancho: 0.024 }); pt.position.set(0, 0, D / 2); g.add(pt);
    pon(g, K.malla(K.cilindro(0.032, 0.032, 0.008, 12), FL.serena, O(0.0015)), 0, 0.3, D / 2 + 0.004).rotation.x = Math.PI / 2;
    pon(g, K.malla(K.cilindro(0.022, 0.022, 0.008, 12), FL.hueco, { sinTinta: true }), 0, 0.3, D / 2 + 0.007).rotation.x = Math.PI / 2;
    [-1, 1].forEach(l => { const v = ventana(K, 0.045, 0.1, { impannata: true }); v.rotation.y = l > 0 ? Math.PI / 2 : -Math.PI / 2; v.position.set(l * W / 2, 0.16, 0); g.add(v); });
    const t = techo(K, W, D, 0.12, { tipo: 'capanna', vuelo: 0.04, piñon: FL.blanco }); t.position.y = h; g.add(t);
    // la espadaña sobre el piñón del río, con su campana, y la cruz
    pon(g, K.malla(K.caja(0.14, 0.16, 0.035), matIntonaco(K, 'blanco', 0.14, 0.16), O(0.002)), 0, h + 0.13, -D / 2 + 0.03);
    const ac = arco(K, 0.07, 0.1, { marco: null, hueco: '#4a3c34' }); ac.position.set(0, h + 0.08, -D / 2 + 0.048); g.add(ac);
    pon(g, K.malla(K.cono(0.024, 0.04, 8), FL.bronce, O(0.001)), 0, h + 0.13, -D / 2 + 0.03);
    pon(g, caja(K, 0.16, 0.014, 0.045, FL.serena, O(0.0015)), 0, h + 0.215, -D / 2 + 0.03);
    pon(g, caja(K, 0.008, 0.06, 0.008, FL.hierro, { sinTinta: true }), 0, h + 0.25, -D / 2 + 0.03);
    pon(g, caja(K, 0.032, 0.008, 0.008, FL.hierro, { sinTinta: true }), 0, h + 0.26, -D / 2 + 0.03);
    return g;
  }
  if (tipo === 'romita') {
    const W = 0.26, D = 0.3, h = r2(0.36 + h3(s, 1) * 0.06);
    pon(g, K.malla(K.caja(W, h, D), matIntonaco(K, ['ocre', 'crema', 'siena'][s % 3], W, h), O(0.003)), 0, h / 2, 0);
    const pt = arco(K, 0.09, 0.2, { marco: FL.serena }); pt.position.set(0.04, 0, D / 2); g.add(pt);
    // la ventanita de la limosna, con su reja, en la cara del río
    pon(g, caja(K, 0.06, 0.06, 0.012, FL.serena, O(0.0012)), 0, h * 0.55, -D / 2 - 0.004);
    pon(g, caja(K, 0.04, 0.04, 0.006, FL.hueco, { sinTinta: true }), 0, h * 0.55, -D / 2 - 0.011);
    [-0.01, 0.01].forEach(x => pon(g, caja(K, 0.004, 0.044, 0.004, FL.hierro, { sinTinta: true }), x, h * 0.55, -D / 2 - 0.015));
    const t = techo(K, W, D, 0.08, { tipo: h3(s, 2) < 0.5 ? 'capanna' : 'padiglione', vuelo: 0.035, piñon: FL.crema }); t.position.y = h; g.add(t);
    return g;
  }
  // la tienda: de tablas, con su tapa alzada
  const W = 0.32, D = 0.34, h = r2(0.4 + h3(s, 3) * 0.08);
  pon(g, K.malla(K.caja(W, h, D), s % 4 === 0 ? matTavole(K, W, h) : matIntonaco(K, ['amarillo', 'rosa', 'crema'][s % 3], W, h), O(0.003)), 0, h / 2, 0);
  const pt = arco(K, 0.18, 0.2, { marco: FL.maderaD, rebajado: true }); pt.position.set(0, 0, D / 2); g.add(pt);
  const ala = caja(K, 0.2, 0.01, 0.08, FL.maderaL, O(0.0012)); ala.position.set(0, 0.21, D / 2 + 0.04); ala.rotation.x = 0.4; g.add(ala);
  pon(g, caja(K, 0.05, 0.05, 0.006, FL.hueco, { sinTinta: true }), 0, h * 0.65, -D / 2 - 0.003);
  const t = techo(K, W, D, 0.07, { vuelo: 0.035 }); t.position.y = h; g.add(t);
  return g;
}

export function ponteGrazie(K) {
  const g = new THREE.Group(), P = PASO.trinita, ancho = 0.82, Hd = P.alto, z1 = P.cabeza, z0 = -z1;
  // siete arcos de medio punto (de los nueve de 1237, dos se cerraron en 1347 para agrandar la piazza de' Mozzi)
  const sp = 0.38, pw = 0.14, vanos = [];
  for (let i = 0; i < 7; i++) vanos.push({ zc: r2(-1.75 + sp / 2 + i * (sp + pw)), s: sp, ys: 0.0, f: sp / 2 });
  const lp = 0.36;
  const cu = cuerpoPuente(K, { z0, z1, ancho, Hd, vanos, anillo: 0.04, largoPila: lp }); g.add(cu);
  // las casitas sobre las pilas, de los dos lados (las más vistosas en la cara de río abajo, +x, la que se ve)
  const plan = [['tienda', null], ['romita', 'romita'], ['oratorio', 'tienda'], ['romita', null], ['tienda', 'romita'], [null, 'tienda']];
  const libres = { '1': [], '-1': [] };
  cu.userData.pilas.forEach((pi, i) => [1, -1].forEach((sx, k) => {
    const tipo = plan[i][k]; if (!tipo) { libres[sx].push(pi.z); return; }
    const c = casita(K, tipo, 50 + i * 3 + k), Dc = tipo === 'oratorio' ? 0.38 : tipo === 'romita' ? 0.3 : 0.34, Wc = tipo === 'oratorio' ? 0.36 : tipo === 'romita' ? 0.26 : 0.32;
    c.rotation.y = sx > 0 ? -Math.PI / 2 : Math.PI / 2; c.position.set(sx * (ancho / 2 + Dc / 2), Hd - 0.03, pi.z); g.add(c);
    // los canes de madera bajo lo que sale de la pila
    [-1, 1].forEach(l => { const zb = pi.z + l * (Wc / 2 - 0.02); if (Math.abs(zb - pi.z) > pw / 2) g.add(viga(K, [sx * (ancho / 2 + Dc * 0.5), Hd - 0.2, pi.z + l * (pw / 2 - 0.005)], [sx * (ancho / 2 + Dc * 0.5), Hd - 0.035, zb], 0.016)); });
  }));
  // el pretil, cortado donde están las casitas
  [-1, 1].forEach(sx => {
    const ocup = cu.userData.pilas.map((pi, i) => ({ z: pi.z, w: plan[i][sx > 0 ? 0 : 1] ? (plan[i][sx > 0 ? 0 : 1] === 'oratorio' ? 0.36 : plan[i][sx > 0 ? 0 : 1] === 'romita' ? 0.26 : 0.32) : 0 })).filter(o => o.w);
    const cortes = [z0]; ocup.forEach(o => cortes.push(o.z - o.w / 2, o.z + o.w / 2)); cortes.push(z1);
    for (let i = 0; i < cortes.length; i += 2) {
      const a = cortes[i], b = cortes[i + 1], L = b - a; if (L < 0.04) continue;
      pon(g, K.malla(K.caja(0.05, 0.1, r2(L)), matForte(K, 0.3, 0.1), O(0.002)), sx * (ancho / 2 - 0.025), Hd + 0.05, (a + b) / 2);
      pon(g, caja(K, 0.064, 0.014, r2(L), FL.forteL, O(0.0015)), sx * (ancho / 2 - 0.025), Hd + 0.107, (a + b) / 2);
    }
  });
  // un tabernáculo en la pila libre de la cara del río abajo
  if (libres['1'].length) { const z = libres['1'][0]; pon(g, K.malla(K.caja(0.1, 0.22, 0.12), matIntonaco(K, 'blanco', 0.1, 0.22), O(0.002)), ancho / 2 + 0.12, Hd + 0.08, z); const tb = techo(K, 0.1, 0.12, 0.04, { tipo: 'capanna', vuelo: 0.02, canes: false }); tb.position.set(ancho / 2 + 0.12, Hd + 0.19, z); g.add(tb); const ni = arco(K, 0.05, 0.08, { marco: FL.serena, hueco: '#5a6f9a' }); ni.rotation.y = Math.PI / 2; ni.position.set(ancho / 2 + 0.17, Hd + 0.06, z); g.add(ni); }
  // las rampas
  const rs = rampa(K, P.calle, P.rampa, Hd); rs.position.z = z1; g.add(rs);
  const rn = rampa(K, P.calle, P.rampa, Hd); rn.rotation.y = Math.PI; rn.position.z = z0; g.add(rn);
  // la orilla sur: las lavanderas con sus piedras, sus cestas y la ropa tendida; las casas de las cabezas
  const lav = new THREE.Group(); lav.position.set(0, 0, 0); g.add(lav);
  [0.75, 1.15, 1.6, 2.0].forEach((x, i) => {
    const p = caja(K, 0.24, 0.035, 0.2, [FL.serenaL, FL.serena, FL.forteL, FL.serenaL][i], O(0.0015)); p.position.set(x, -0.005, 1.8); p.rotation.x = 0.2; lav.add(p);
    const m = lavandera(K, [FL.azul, FL.rojo, '#8f7a5a', FL.verde][i], i); m.position.set(x + 0.02, 0, 2.0); lav.add(m);
    if (i % 2 === 0) pon(lav, caja(K, 0.12, 0.004, 0.08, ['#f3ecdc', '#e7d9c0'][i / 2], { sinTinta: true }), x, -0.026, 1.66);
  });
  [[0.95, 2.2], [1.85, 2.25]].forEach(([x, z], i) => { pon(lav, K.malla(K.cilindro(0.065, 0.05, 0.07, 10), FL.maderaL, O(0.0015)), x, 0.035, z); const r = K.malla(K.esfera(0.06, 0.5), FL.blanco, O(0.001)); r.scale.set(1, 0.45, 1); r.position.set(x, 0.07, z); lav.add(r); });
  const ten = new THREE.Group(); ten.position.set(0, 0, 2.58); lav.add(ten);
  const postes = [0.55, 1.35, 2.15];
  postes.forEach(x => pon(ten, K.malla(K.cilindro(0.011, 0.013, 0.46, 5), FL.maderaD, O(0.0012)), x, 0.23, 0));
  for (let i = 0; i < 2; i++) { const a = postes[i], b = postes[i + 1]; pon(ten, caja(K, r2(b - a), 0.004, 0.004, '#d9cdb0', { sinTinta: true }), (a + b) / 2, 0.43, 0); }
  const ropa = [[0.68, 0.16, 0.2, FL.blanco], [0.88, 0.12, 0.13, FL.azulL], [1.08, 0.18, 0.24, '#efe6d2'], [1.5, 0.15, 0.17, FL.rosa], [1.7, 0.13, 0.22, FL.blanco], [1.95, 0.16, 0.14, FL.lana]];
  ropa.forEach(([x, w, h, c]) => pon(ten, caja(K, w, h, 0.006, c, O(0.0012)), x, 0.43 - h / 2, 0));
  for (let i = 0; i < 9; i++) { const r = K.malla(K.roca(r2(0.03 + h3(i, 4) * 0.025), i + 30), [FL.serena, FL.forteS, FL.serenaL][i % 3], O(0.0012)); r.position.set(2.2 + h3(i, 5) * 0.5, 0, 1.78 + h3(i, 6) * 0.12); lav.add(r); }
  const cs = casa(K, { W: 0.8, D: 0.6, pisos: 3, color: 'amarillo', bottega: 1, sporto: true, semilla: 61 }); cs.position.set(-1.35, 0, 2.4); g.add(cs);
  const cn1 = casa(K, { W: 0.9, D: 0.62, pisos: 3, color: 'crema', bottega: 2, semilla: 62 }); cn1.position.set(1.15, 0, -2.4); g.add(cn1);
  const cn2 = casa(K, { W: 0.7, D: 0.6, pisos: 4, hP: 0.21, color: 'rosa', bottega: 1, altana: true, semilla: 63 }); cn2.position.set(-1.2, 0, -2.4); g.add(cn2);
  const ba = barca(K, { L: 0.8, remero: true, semilla: 8 }); ba.position.set(-1.45, -0.045, 0.25); ba.rotation.y = 0.2; g.add(ba);
  g.userData.ficha = { titulo: 'El Ponte alle Grazie', texto: 'El puente de Rubaconte (1237) con el oratorio de las Grazie, las celdas de las romitas y las lavanderas.' };
  return g;
}

/* ---------- el despachador ---------- */
export function rioPieza(K, variante = 'vecchio') {
  if (variante === 'mulini') return arnoMulini(K);
  if (variante === 'trinita' || variante === 'grazie') return ponteGrazie(K);
  return ponteVecchio(K);
}

/* ---------- la fila de la hoja ---------- */
export function opciones(K) {
  const a = ponteVecchio(K), b = arnoMulini(K), c = ponteGrazie(K);
  const rueda = b.userData.rueda;
  return [
    { ...conOrillas(K, a, 4.6, [[-3.0, -1.6, false], [-1.6, 1.6, true], [1.6, 3.0, false]], [persona(K, 0.68, 2.72, 0.6)]), reco: true,
      nombre: 'El Ponte Vecchio de los carniceros',
      texto: 'A 12 m por baldosa en el alto y el ancho; el largo se acorta al río del tablero (las tres arcadas cruzan 3,3 baldosas de agua; el puente mide 95 m). Es el de 1345, rehecho tras la crecida de 1333 (Vasari lo da a Taddeo Gaddi; otros, a Neri di Fioravante): tres arcos rebajados de pietra forte, el central de unos 30 m de luz con una relación luz-flecha de 6,5 a 1, novedad en Occidente, las pilas con tajamares y unos 20 m de ancho. Encima, las dos hileras de tiendas que el Comune alquilaba y que desde 1442 eran de los carniceros y los verduleros (tiraban los desechos al río): cada una con su arco, el banco y la tapa de madera alzada como alero, la carne colgada y el cuarto de arriba de un revoque, unas pocas con la trastienda colgada sobre el agua en sus canes. Al centro, el claro abierto con las cuatro casas de terrado almenado del proyecto; en la cabeza sur, río arriba, la torre de los Mannelli (citada «nueva» en 1249), una de las cuatro que guardaban el paso.',
      nota: 'Es la pieza de agua que se camina y la que todos reconocen: el tablero corre a 0,36 sobre la orilla, con rampas de 1,0 a cada lado y una calle de 0,8 entre las tiendas. Ojo: las trastiendas grandes colgadas crecen después de 1495, cuando el Comune vendió las tiendas; en 1470 van pocas y cortas. Sin el corredor de Vasari (1565) ni los orfebres (1593). Las tiendas, 16, están contadas a la escala, no son las de la época.' },
    { ...conOrillas(K, b, 6.4, [[-2.6, -1.4, false], [-1.4, 1.4, true], [1.4, 2.6, false]], [persona(K, 0.15, 2.45, 0.6)]), anim: t => { if (rueda) rueda.rotation.x = -t * 0.9; },
      nombre: 'El Arno que trabaja',
      texto: 'A 12 m por baldosa. La pescaia, la presa baja de piedra y estacas que cruza el río en diagonal para remansar el agua y llevarla a los molinos, con la espuma del salto: Florencia tenía dos, la de San Niccolò río arriba («della Giustizia» para Leonardo) y la de Ognissanti o Santa Rosa río abajo, que se ve en la vista de la Catena (hacia 1472). En su cabeza, los molinos fortificados, almenados y con su torre, como «le mulina» de San Niccolò que salen en las vistas de la ciudad, con las bocas de las gore por donde vuelve el agua (después de la crecida de 1333, que se llevó los molinos montados en balsas, la Comuna los prohibió cerca de los puentes). En la otra punta, la gualchiera, el batán donde la rueda mueve los mazos que abatanan el paño, con su gora; atrás, el tiratoio del Arte della Lana, el galpón abierto al viento donde los paños teñidos se estiraban y secaban a su medida; adelante, el tintorero con sus tinas y sus pértigas, y las barcas del renaiolo, que saca arena, y de la lana.',
      nota: 'Es la industria de la ciudad (la lana pagó la Florencia de 1470) y le da movimiento al tablero: la rueda gira. Ojo: junta en un tramo lo que estaba repartido entre San Niccolò y Ognissanti; no pude confirmar cómo eran las ruedas de los molinos del Arno (aquí van escondidas tras los arcos) ni la forma exacta de un tiratoio de 1470 (sigo las logge de los tiratori que quedan, en Gubbio). No tiene puente: el río se cruza por otra pieza.' },
    { ...conOrillas(K, c, 4.8, [[-3.0, -1.75, false], [-1.75, 1.75, true], [1.75, 3.0, false]], [persona(K, 0.0, 2.62, 0.6)]),
      nombre: 'El Ponte alle Grazie con sus casitas y las lavanderas',
      texto: 'A 12 m por baldosa en el alto y el ancho, con el largo al río del tablero. En lugar del Santa Trinita (ver la nota), el puente más viejo y largo de la ciudad: el de Rubaconte, de 1237, de piedra con nueve arcos, dos cerrados en 1347 para agrandar la piazza de\' Mozzi, así que en 1470 cruzaban el agua siete. Sobre las pilas, las casitas que lo hicieron único: el oratorio de Santa Maria delle Grazie, de fines del siglo XIV y de los Alberti, sobre un tabernáculo con la Virgen que le dio el nombre al puente en el siglo XV; las celdas de las romitas que desde 1390 se hacían emparedar dejando una ventanita para la limosna (las murate, que en 1424 se mudaron a via Ghibellina); otros oratorios y tiendas. En la orilla, las lavanderas de rodillas en sus piedras, las cestas y la ropa tendida.',
      nota: 'Ojo: el Santa Trinita de 1470 era el de cinco arcos atribuido a Taddeo Gaddi (1356-1415; se lo llevó la crecida de 1557) y no encontré cómo se veía, así que propongo este. Qué era cada casita en 1470 y el ancho del puente viejo no están confirmados; las casitas se demolieron en 1876. Las lavanderas en el Arno son verosímiles, no documentadas aquí. Se camina: el tablero a 0,3, la calle de 0,72 y rampas de 0,9.' },
  ];
}
