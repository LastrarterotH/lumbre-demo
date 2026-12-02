/* ============================================================
   montevideo/playa
   LA PLAYA DE LA RAMBLA Y EL SECRETO DE MONTEVIDEO: las ofrendas a Iemanjá (época id 20; el secreto desde el 2026-12-01, antes
   «lo que enseña un desconocido»). Licencia declarada: el tablero es un Montevideo comprimido y la playa chica del lado del agua
   del muro de la izquierda hace de playa Ramírez.
   - playaRambla(K, { marco, escalera }): LA PLAYA, permanente (de día y todo el año es una playa más): la arena que baja al agua
     (seca junto al muro, mojada en la orilla), la espuma que va y viene y la escalera que baja del hueco del muro (el hueco lo
     abre rambla() de comun.js, con `huecos`).
   - monumentoIemanja(K): EL MONUMENTO de la rambla, una figura sencilla de bronce con los brazos abiertos sobre su pedestal de
     granito (inaugurado en 1994 por iniciativa del movimiento afroumbandista). Permanente: de día es la pista.
   - ofrendasIemanja(K, { marco }): EL SECRETO, cada 2 de febrero: gente común vestida de blanco en la arena y en la orilla, tres
     altares chicos con sandías, flores, pop y frutas, velas encendidas en pocitos cavados en la arena (los puntos de luz cálida que
     delatan la escena desde lejos), tres tambores y, ya de noche, los barquitos con su vela que se alejan despacio por el agua con
     su reflejo. Solo lo confirmado por la prensa uruguaya; nada de caricatura: es una religión viva (el afroumbandismo).
     userData.actualizar(t, ve, hallado, noche): aparece y se va suave (ve: secretoIemanjaMvd(); noche, de 0 a 1: los barquitos
     salen cuando ya es de noche); userData.toque: el punto que se toca (el altar de atrás, junto a los tambores: SECRETO de lugares.js); userData.destello(t): el destello
     del hallazgo.
   EL MARCO: todo se arma en coordenadas de la playa, u (cuánto se aleja de la cara del muro, hacia el agua) y v (a lo largo del
   muro, desde su centro). marcoTablero() las lleva al tablero (la cara del muro de la izquierda, x = muroIzq(z) − 0,09, y el agua
   hacia −x); marcoRecto() las deja en un muro recto en x = 0 (la hoja de bocetos). En los dos, mirar al agua es girar −π/2.
   Escala del kit: 1 = una baldosa; un adulto ~0,9. El agua del río está en y = −0,16 (NIVEL de valle.js y tablero.js).
   ============================================================ */
import * as THREE from 'three';
import { MV, pon, O, h3, propia, textura, gente, matGranito, fundirVC } from './comun.js';
import { opacidad } from '../kit.js';
import * as L from './lugares.js';

const PI = Math.PI;
export const NIVEL = -0.16;
const W = L.PLAYA.ancho, HV = L.PLAYA.largo / 2, VC = L.PLAYA.zc;
const sm = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };

/* ---------- la forma de la playa ---------- */
const sesgo = v => 1 + 0.06 * Math.sin(v * 1.7 + 0.4);                                   // la orilla no es una regla
const punta = v => Math.max(0, (Math.abs(v) - 0.55 * HV) / (0.45 * HV));                // las dos puntas, redondeadas
const q = (u, v) => (u / (W * sesgo(v))) ** 2 + punta(v) ** 2;                          // < 1: arena fuera del agua
/* dónde está la orilla (u) en cada v; 0 en las puntas */
export const orilla = v => { const e = punta(v); return e >= 1 ? 0 : W * sesgo(v) * Math.sqrt(1 - e * e); };
/* la altura de la arena: −0,105 junto al muro (un escalón bajo la vereda), −0,16 en la orilla, y se hunde bajo el agua */
export const alturaPlaya = (u, v) => Math.max(-0.3, -0.105 - 0.055 * q(u, v));

/* ---------- el marco ---------- */
export const caraMuro = z => L.muroIzq(z) - 0.09;
export const marcoTablero = () => ({ x: (u, v) => caraMuro(VC + v) - u, z: (u, v) => VC + v, cara: v => caraMuro(VC + v) });
export const marcoRecto = () => ({ x: (u) => -u, z: (u, v) => v, cara: () => 0 });

/* el halo suave de una luz (los puntos de las velas, el reflejo, el destello) */
const texHalo = () => textura('mv-playa-halo', 64, 64, (g, w, h) => { const r = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.3, 'rgba(255,255,255,0.7)'); r.addColorStop(0.65, 'rgba(255,255,255,0.18)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, w, h); });
const aditivo = (color, opacity, map = texHalo()) => new THREE.MeshBasicMaterial({ color, map, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending });

/* ============================================================
   LA PLAYA (permanente)
   ============================================================ */
const SECA = new THREE.Color('#ead8ac'), MOJADA = new THREE.Color('#c4a676'), HONDA = new THREE.Color('#a88a5e');
export function playaRambla(K, { marco = marcoTablero(), escalera = true } = {}) {
  const M = marco, g = new THREE.Group(); g.name = 'playa-rambla';
  // la arena: una grilla en (u, v), con su color por vértice; las celdas del todo bajo el agua no se dibujan
  const du = 0.08, dv = 0.08, NU = Math.ceil(W * 1.32 / du), v0 = -HV - 0.12, NV = Math.ceil((2 * HV + 0.24) / dv);
  const pos = [], col = [], idx = [], H = [], c = new THREE.Color();
  for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) {
    const u = -0.012 + i * du, v = v0 + j * dv, y = alturaPlaya(u, v), k = q(u, v);
    pos.push(M.x(u, v), y, M.z(u, v)); H.push(y);
    c.copy(SECA).lerp(MOJADA, sm(0.62, 1.0, k)).lerp(HONDA, sm(1.0, 1.4, k));
    const n = 0.94 + 0.08 * h3(Math.floor(u * 9), Math.floor(v * 9), 5); c.multiplyScalar(n);
    col.push(c.r, c.g, c.b);
  }
  const id = (i, j) => j * (NU + 1) + i;
  for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) {
    const a = id(i, j), b = id(i + 1, j), d = id(i, j + 1), e = id(i + 1, j + 1);
    if (Math.max(H[a], H[b], H[d], H[e]) < NIVEL - 0.05) continue;
    idx.push(a, d, b, b, d, e);
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.setIndex(idx); geo.computeVertexNormals();
  const arena = K.malla(propia(geo), '#ffffff', { vertexColors: true, sinTinta: true, sombra: false, side: THREE.DoubleSide }); arena.userData.vivo = true; g.add(arena);
  // unas conchillas y la marca de la última ola en la arena mojada (se funden)
  const det = new THREE.Group();
  for (let k = 0; k < 26; k++) { const v = -HV * 0.85 + h3(k, 1) * HV * 1.7, u = orilla(v) * (0.55 + h3(k, 2) * 0.4); if (u < 0.1) continue; pon(det, K.malla(K.caja(0.018, 0.006, 0.012), h3(k, 3) > 0.5 ? '#f4efe2' : '#d8c8a8', { sinTinta: true, sombra: false }), M.x(u, v), alturaPlaya(u, v) + 0.002, M.z(u, v)).rotation.y = h3(k, 4) * 6; }
  g.add(fundirVC(K, det));
  // LA ESPUMA: dos cintas sobre la orilla que van y vuelven despacio
  const espumas = [0, 1].map(n => {
    const p = [], ix = []; let m = 0;
    for (let v = -HV; v <= HV + 1e-6; v += 0.05) {
      const o = orilla(v) + n * 0.09; if (orilla(v) < 0.04) continue;
      const w = (n ? 0.018 : 0.03) * Math.min(1, orilla(v) / 0.3);
      p.push(M.x(o - w, v), NIVEL + 0.004, M.z(o - w, v), M.x(o + w, v), NIVEL + 0.004, M.z(o + w, v));
      if (m) ix.push(2 * m - 2, 2 * m - 1, 2 * m, 2 * m - 1, 2 * m + 1, 2 * m);
      m++;
    }
    const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); gg.setIndex(ix);
    const e = new THREE.Mesh(propia(gg), new THREE.MeshBasicMaterial({ color: MV.espuma, transparent: true, opacity: 0.5, depthWrite: false, side: THREE.DoubleSide }));
    e.userData.vivo = true; e.renderOrder = 2; g.add(e); return e;
  });
  // la dirección «hacia el agua» en el mundo (para correr la espuma)
  const hacia = new THREE.Vector3(M.x(1, 0) - M.x(0, 0), 0, M.z(1, 0) - M.z(0, 0)).normalize();
  g.userData.animar = t => espumas.forEach((e, n) => {
    const a = Math.sin(t * 0.55 + n * 1.9);
    e.position.copy(hacia).multiplyScalar(0.03 * a - 0.01);
    e.material.opacity = (n ? 0.32 : 0.55) * (0.65 + 0.35 * Math.sin(t * 0.55 + n * 1.9 + 0.8));
  });
  g.userData.vivo = true;
  // LA ESCALERA: tres peldaños de granito que bajan del hueco del muro a la arena
  if (escalera) {
    const ve = L.PLAYA.escalera - VC, est = new THREE.Group(), ancho = 0.4, huella = 0.085, alto = 0.0375;
    for (let k = 0; k < 3; k++) {
      const top = 0.045 - alto * (k + 1), u = huella * (k + 0.5), hb = top + 0.22;
      pon(est, K.malla(K.caja(huella + 0.004, hb, ancho), MV.granitoL, O(0.0008)), M.x(u, ve), top - hb / 2, M.z(u, ve));
    }
    for (const s of [-1, 1]) pon(est, K.malla(K.caja(huella * 3, 0.06, 0.035), matGranito(K, 0.8, 0.3), O(0.0008)), M.x(huella * 1.5, ve), -0.07, M.z(0, ve + s * (ancho / 2 + 0.017)));
    g.add(fundirVC(K, est, 0.003));
  }
  return g;
}

/* ============================================================
   EL MONUMENTO A IEMANJÁ (permanente): la figura de bronce (así lo dice la Intendencia; la pose con los brazos abiertos es estimada) sobre su pedestal; mira al agua
   ============================================================ */
export function monumentoIemanja(K) {
  const g = new THREE.Group(), PIEDRA = '#7d6646', PIEDRAD = '#665238';   // bronce (el nombre de la variable quedó de la primera versión, de piedra)
  // el pedestal de granito, en tres cuerpos
  pon(g, K.malla(K.caja(0.3, 0.05, 0.3), matGranito(K, 1, 0.2), O(0.0012)), 0, 0.025, 0);
  pon(g, K.malla(K.caja(0.22, 0.24, 0.22), matGranito(K, 0.8, 0.8), O(0.0012)), 0, 0.17, 0);
  pon(g, K.malla(K.caja(0.27, 0.035, 0.27), MV.granitoL, O(0.001)), 0, 0.305, 0);
  // la figura: el vestido largo que se abre al pie, el talle, los hombros, la cabeza con el pelo largo y los brazos abiertos
  const f = new THREE.Group(); f.position.y = 0.32; g.add(f);
  pon(f, K.malla(K.cilindro(0.034, 0.088, 0.3, 14), PIEDRA, O(0.0012)), 0, 0.15, 0);
  pon(f, K.malla(K.cilindro(0.04, 0.036, 0.1, 12), PIEDRA, O(0.001)), 0, 0.35, 0);
  pon(f, K.malla(K.esfera(0.045, 0.7), PIEDRA, O(0.001)), 0, 0.4, 0).scale.set(1.25, 0.55, 0.9);
  pon(f, K.malla(K.cilindro(0.014, 0.016, 0.03, 8), PIEDRA, O(0.0008)), 0, 0.44, 0);
  pon(f, K.malla(K.esfera(0.036, 0.8), PIEDRA, O(0.001)), 0, 0.485, 0.004);
  pon(f, K.malla(K.cilindro(0.03, 0.042, 0.12, 10), PIEDRAD, O(0.0008)), 0, 0.44, -0.016).scale.set(1, 1, 0.6);   // el pelo, hasta la espalda
  for (const s of [-1, 1]) {   // los brazos: del hombro, abiertos hacia adelante y abajo, con las palmas al frente
    const b = new THREE.Group(); b.position.set(s * 0.05, 0.41, 0); b.rotation.set(-0.45, 0, s * 0.95); f.add(b);
    pon(b, K.malla(K.cilindro(0.012, 0.015, 0.16, 8), PIEDRA, O(0.0008)), 0, -0.08, 0);
    pon(b, K.malla(K.esfera(0.016, 0.6), PIEDRA, { sinTinta: true }), 0, -0.165, 0).scale.set(1, 1.2, 0.6);
  }
  fundirVC(K, g, 0.003);
  g.rotation.y = -PI / 2;                                    // mira al agua
  g.userData.toque = { x: 0, y: 0.5, z: 0 };
  g.name = 'monumento-iemanja';
  return g;
}

/* ============================================================
   EL SECRETO: las ofrendas a Iemanjá
   ============================================================ */
const BLANCO = '#f4f1e8', BLANCO2 = '#ebe7dc', PIE = '#e3dccd';
/* la gente de blanco: [u, v, mira (giro, o un punto [u, v] al que mira), tipo, pose, semilla, extra] */
const AGUA = -PI / 2;
const GENTE = [
  // los tres tambores, en la punta de atrás, de cara a los altares
  [0.75, -2.05, [0.7, -1.2], 'padre', 'tocar', 3, { asiento: 0.12 }],
  [1.08, -2.2, [0.8, 0.0], 'vecino', 'tocar', 6, { asiento: 0.12 }],
  [1.4, -1.98, [0.8, 0.0], 'madre', 'tocar', 8, { asiento: 0.12 }],
  // los que bailan junto a los tambores
  [1.42, -1.28, [1.08, -2.2], 'madre', 'bailar', 11, {}],
  [0.98, -0.62, [0.75, -2.05], 'abuela', 'bailar', 12, {}],
  // los que dejan las ofrendas: agachados del lado del agua, de cara al altar
  [1.0, -1.15, [0.7, -1.2], 'abuela', 'agachado', 14, {}],
  [1.1, 0.08, [0.8, 0.0], 'madre', 'agachado', 15, {}],
  // los que miran el agua y cantan
  [1.62, 0.55, AGUA, 'abuela', 'cantar', 17, {}],
  [1.45, 1.75, AGUA, 'madre', 'quieto', 18, {}],
  [1.15, 1.98, [0.7, 1.3], 'ninaCasa', 'quieto', 19, {}],
  // los que entraron al agua, con los brazos abiertos al río
  [2.28, -0.42, AGUA, 'madre', 'cantar', 21, { agua: true }],
  [2.32, 0.38, AGUA, 'padre', 'ofrendar', 22, { agua: true }],
  [2.12, 1.15, AGUA, 'vecino', 'quieto', 23, { agua: true }],
];
const ALTARES = [[0.7, -1.2, 0.15], [0.8, 0.0, -0.1], [0.7, 1.3, 0.2]];
const TAMBORES = [[0.75, -2.05], [1.08, -2.2], [1.4, -1.98]];
const BARQUITOS = [[-0.45, -0.9], [0.4, 0.6], [1.0, 0.4], [-1.05, -0.5], [0.0, 0.0]];   // [v de salida, deriva]

function altar(K, sem) {
  const a = new THREE.Group();
  pon(a, K.malla(K.caja(0.36, 0.008, 0.26), '#f7f4ec', O(0.0006)), 0, 0.004, 0);
  // la sandía entera y la mitad, con su pulpa roja
  pon(a, K.malla(K.esfera(0.048, 0.7), '#3d7a3a', O(0.0008)), -0.1, 0.044, -0.05).scale.set(1.3, 0.9, 1);
  pon(a, K.malla(K.esfera(0.042, 0.7), '#3d7a3a', O(0.0008)), 0.03, 0.012, -0.075).scale.set(1.25, 0.45, 1);
  pon(a, K.malla(K.cilindro(0.046, 0.046, 0.004, 14), '#e0484a', { sinTinta: true }), 0.03, 0.03, -0.075).scale.set(1.2, 1, 0.95);
  // las flores en su frasco
  pon(a, K.malla(K.cilindro(0.022, 0.018, 0.05, 10), '#d8e4e8', O(0.0006)), 0.11, 0.029, -0.06);
  const FL = ['#f8f6f0', '#f8f6f0', '#f3c0cc', '#f8f6f0', '#d6e2f2', '#f6e7a8'];
  for (let k = 0; k < 6; k++) {
    const ang = k * 1.05 + sem, r = 0.012 + (k % 2) * 0.008, hx = 0.11 + Math.cos(ang) * r, hz = -0.06 + Math.sin(ang) * r, hy = 0.1 + h3(sem, k) * 0.03;
    pon(a, K.malla(K.cilindro(0.0025, 0.0025, hy - 0.04, 4), '#5f8a40', { sinTinta: true }), hx, 0.04 + (hy - 0.04) / 2, hz);
    pon(a, K.malla(K.esfera(0.016, 0.5), FL[(k + sem) % FL.length], O(0.0005)), hx, hy, hz);
  }
  // el pop en su fuente y las frutas
  pon(a, K.malla(K.cilindro(0.036, 0.022, 0.022, 12), '#cdbfa6', O(0.0006)), -0.08, 0.019, 0.07);
  for (let k = 0; k < 7; k++) pon(a, K.malla(K.esfera(0.011, 0.4), '#fbf6e4', { sinTinta: true }), -0.08 + Math.cos(k * 0.9) * 0.018 * (k % 3 ? 1 : 0.2), 0.034 + (k % 3 === 0 ? 0.008 : 0), 0.07 + Math.sin(k * 0.9) * 0.018 * (k % 3 ? 1 : 0.2));
  for (let k = 0; k < 3; k++) pon(a, K.malla(K.esfera(0.017, 0.5), '#e8902a', O(0.0005)), 0.03 + k * 0.03, 0.021, 0.075 + (k % 2) * 0.012);
  for (let k = 0; k < 5; k++) pon(a, K.malla(K.esfera(0.01, 0.4), '#6e3a6a', { sinTinta: true }), 0.125 + (k % 2) * 0.012, 0.014 + (k > 2 ? 0.012 : 0), 0.05 + Math.floor(k / 2) * 0.01);
  return a;
}
function tambor(K) {
  const t = new THREE.Group();
  pon(t, K.malla(K.cilindro(0.046, 0.034, 0.24, 12), '#8a5a34', O(0.001)), 0, 0.12, 0);
  pon(t, K.malla(K.cilindro(0.047, 0.047, 0.006, 12), '#ece0c4', { sinTinta: true }), 0, 0.243, 0);
  for (const y of [0.2, 0.06]) pon(t, K.malla(K.toro(0.042 - (0.2 - y) * 0.05, 0.004, PI * 2, 0.5), '#5a3a22', { sinTinta: true }), 0, y, 0).rotation.x = PI / 2;
  return t;
}
function barquito(K, sem) {
  const b = new THREE.Group(), color = ['#f4f1e8', '#cfe0f0', '#f4f1e8', '#e8d2a8', '#f4f1e8'][sem % 5];
  pon(b, K.malla(K.caja(0.13, 0.026, 0.06), color, O(0.0008)), 0, 0.013, 0);
  pon(b, K.malla(K.cono(0.031, 0.05, 4), color, O(0.0008)), -0.085, 0.013, 0).rotation.set(0, PI / 4, PI / 2);   // la proa
  pon(b, K.malla(K.cilindro(0.006, 0.006, 0.04, 6), '#fbf8ee', { sinTinta: true }), 0.02, 0.046, 0);              // la vela de cera
  for (let k = 0; k < 3; k++) pon(b, K.malla(K.esfera(0.013, 0.4), ['#f8f6f0', '#f3c0cc', '#d6e2f2'][(k + sem) % 3], { sinTinta: true }), 0.04 - k * 0.028, 0.03, (k % 2 ? 1 : -1) * 0.012);
  fundirVC(K, b, 0.002);
  return b;
}

export function ofrendasIemanja(K, { marco = marcoTablero() } = {}) {
  const M = marco, g = new THREE.Group(), cuerpo = new THREE.Group(), luces = new THREE.Group(), barcas = new THREE.Group();
  g.add(cuerpo, luces, barcas); g.name = 'ofrendas-iemanja';
  const XZ = (u, v) => [M.x(u, v), M.z(u, v)];
  const Y = (u, v) => alturaPlaya(u, v);
  const giro = (u, v, m) => typeof m === 'number' ? m : Math.atan2(-(m[0] - u), m[1] - v);   // u crece hacia −x (en los dos marcos)
  const quietos = new THREE.Group(); cuerpo.add(quietos);

  // los altares
  ALTARES.forEach(([u, v, r], k) => { const a = altar(K, k * 3 + 1); const [x, z] = XZ(u, v); a.position.set(x, Y(u, v) + 0.002, z); a.rotation.y = r; quietos.add(a); });
  // los tambores y sus banquitos
  TAMBORES.forEach(([u, v], k) => {
    const pu = GENTE[k], rot = giro(u, v, pu[2]), fx = Math.sin(rot), fz = Math.cos(rot);
    const t = tambor(K), [x, z] = XZ(u, v); t.position.set(x + fx * 0.12, Y(u, v), z + fz * 0.12); quietos.add(t);
    pon(quietos, K.malla(K.caja(0.12, 0.11, 0.09), '#8a6a4a', O(0.0008)), x - fx * 0.02, Y(u, v) + 0.055, z - fz * 0.02).rotation.y = rot;
  });

  // LAS VELAS EN SUS POCITOS: alrededor de cada altar y en filas por la arena
  const velas = [];
  ALTARES.forEach(([u, v], k) => { for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2 + k, p = [u + Math.cos(a) * 0.27, v + Math.sin(a) * 0.31]; if (p[0] > 0.3 && !GENTE.some(g => Math.hypot(g[0] - p[0], g[1] - p[1]) < 0.13)) velas.push(p); } });
  for (let i = 0; velas.length < 60 && i < 600; i++) {
    const v = -HV * 0.8 + h3(i, 7) * HV * 1.6, u = 0.45 + h3(i, 8) * Math.max(0, orilla(v) - 0.75);
    if (orilla(v) < 0.75 || velas.some(([a, b]) => Math.hypot(a - u, b - v) < 0.12) || GENTE.some(p => Math.hypot(p[0] - u, p[1] - v) < 0.14) || ALTARES.some(p => Math.hypot(p[0] - u, p[1] - v) < 0.2) || TAMBORES.some(p => Math.hypot(p[0] - u, p[1] - v) < 0.2)) continue;
    velas.push([u, v]);
  }
  const NV = velas.length, o = new THREE.Object3D();
  const gpo = propia(new THREE.CircleGeometry(0.03, 10)); gpo.rotateX(-PI / 2);
  const pozos = K.instancias(gpo, '#8a7450', NV, { sinTinta: true, sombra: false });
  const cera = K.instancias(K.cilindro(0.008, 0.009, 0.036, 6), '#fbf8ee', NV, { sinTinta: true, sombra: false });
  const llama = new THREE.InstancedMesh(K.esfera(0.0075, 0.4), new THREE.MeshBasicMaterial({ color: '#ffd27a', transparent: true }), NV);
  const fpos = new Float32Array(NV * 3), fcol = new Float32Array(NV * 3), fase = [];
  velas.forEach(([u, v], i) => {
    const [x, z] = XZ(u, v), y = Y(u, v);
    o.position.set(x, y + 0.0015, z); o.updateMatrix(); pozos.setMatrixAt(i, o.matrix);
    o.position.set(x, y + 0.012, z); o.updateMatrix(); cera.setMatrixAt(i, o.matrix);
    o.position.set(x, y + 0.036, z); o.updateMatrix(); llama.setMatrixAt(i, o.matrix);
    fpos.set([x, y + 0.04, z], i * 3); fase.push([h3(i, 11) * 6.28, 5 + h3(i, 12) * 5]);
  });
  for (const m of [pozos, cera, llama]) { m.instanceMatrix.needsUpdate = true; m.userData.vivo = true; }
  quietos.add(pozos, cera); luces.add(llama);
  // el brillo que delata: un punto de luz cálida por vela (del mismo tamaño en pantalla a cualquier distancia) y un halo más ancho y tenue
  const gp = new THREE.BufferGeometry(); gp.setAttribute('position', new THREE.BufferAttribute(fpos, 3)); gp.setAttribute('color', new THREE.BufferAttribute(fcol, 3)); propia(gp);
  const mPunto = new THREE.PointsMaterial({ size: 6, sizeAttenuation: false, map: texHalo(), vertexColors: true, transparent: true, opacity: 1, depthWrite: false, blending: THREE.AdditiveBlending });
  const mHalo = new THREE.PointsMaterial({ size: 17, sizeAttenuation: false, map: texHalo(), color: '#ffb35c', transparent: true, opacity: 0.22, depthWrite: false, blending: THREE.AdditiveBlending });
  const puntos = new THREE.Points(gp, mPunto), halos = new THREE.Points(gp, mHalo); puntos.renderOrder = halos.renderOrder = 5; luces.add(halos, puntos);
  // los charcos de luz en la arena, alrededor de cada altar
  const charcos = ALTARES.map(([u, v]) => { const [x, z] = XZ(u, v); const m = new THREE.Mesh(propia(new THREE.PlaneGeometry(1.1, 1.1)), aditivo('#ffb066', 0.55)); m.rotation.x = -PI / 2; m.position.set(x, Y(u, v) + 0.006, z); luces.add(m); return m; });

  // LA GENTE DE BLANCO
  const gente_ = GENTE.map(([u, v, m, tipo, pose, sem, ex]) => {
    const { agua, asiento } = ex, rot = giro(u, v, m), [x, z] = XZ(u, v);
    const larga = tipo === 'abuela' || (tipo === 'madre' && sem % 2);
    const extra = { colorRopa: BLANCO, pantalon: BLANCO2, zapato: PIE, ...(larga ? { ropa: 'falda', chal: BLANCO2 } : {}), };
    const p = gente(K, x, z, rot, { tipo, semilla: sem, pose, e: asiento ? { asiento } : {}, ...extra });
    p.position.y = agua ? Math.min(Y(u, v), NIVEL - 0.065) : Y(u, v);
    cuerpo.add(p); return p;
  });
  fundirVC(K, quietos, 0.003);

  // LOS BARQUITOS CON SU VELA, que se alejan despacio por el agua (ya de noche), con su reflejo
  const DIRC = new THREE.Vector3(1, 0, 1).normalize();       // hacia la cámara: el reflejo se estira hacia quien mira
  const gref = propia(new THREE.PlaneGeometry(0.07, 0.42)); gref.rotateX(-PI / 2);
  const bpos = new Float32Array(BARQUITOS.length * 3), bcol = new Float32Array(BARQUITOS.length * 3);
  const gb = new THREE.BufferGeometry(); gb.setAttribute('position', new THREE.BufferAttribute(bpos, 3)); gb.setAttribute('color', new THREE.BufferAttribute(bcol, 3)); propia(gb);
  const pb = new THREE.Points(gb, mPunto.clone()); pb.renderOrder = 5; luces.add(pb);
  const pbh = new THREE.Points(gb, mHalo.clone()); pbh.renderOrder = 5; luces.add(pbh);
  const botes = BARQUITOS.map(([v0, deriva], i) => {
    const b = barquito(K, i); barcas.add(b);
    const ref = new THREE.Mesh(gref, aditivo('#ffbf70', 0)); ref.rotation.y = PI / 4; ref.renderOrder = 3; luces.add(ref);
    return { b, ref, v0, deriva, i };
  });
  const hacia = Math.atan2(M.z(1, 0) - M.z(0, 0), -(M.x(1, 0) - M.x(0, 0)));   // el giro que apunta la proa (−x local) hacia el agua

  // el destello del hallazgo, sobre el altar de atrás (el que se toca: el más a la vista también en el celular)
  const [ax, az] = XZ(ALTARES[0][0], ALTARES[0][1]), ay = Y(ALTARES[0][0], ALTARES[0][1]);
  const des = new THREE.Sprite(new THREE.SpriteMaterial({ map: texHalo(), color: '#fff2cf', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 })); des.scale.set(2.2, 2.2, 1); des.position.set(ax, ay + 0.5, az); g.add(des);
  g.traverse(h => { h.userData.vivo = true; });

  let alfa = 0, alfaB = 0, tPrev = null, tDes = -99;
  g.userData.toque = { x: ax, y: ay + 0.08, z: az };
  g.userData.destello = t => { tDes = t; };
  g.userData.actualizar = (t, ve = true, hallado = false, noche = 1) => {
    const dt = tPrev === null ? 1 : Math.min(0.1, Math.max(0, t - tPrev)); tPrev = t;
    alfa += ((ve ? 1 : 0) - alfa) * Math.min(1, dt * 1.2);
    alfaB += ((ve ? Math.max(0, Math.min(1, noche)) : 0) - alfaB) * Math.min(1, dt * 0.8);
    const d = t - tDes; des.material.opacity = d >= 0 && d < 1.6 ? Math.sin(Math.min(1, d / 1.6) * PI) * 0.9 : 0;
    g.userData.hallado = hallado;
    if (alfa < 0.01) { cuerpo.visible = luces.visible = barcas.visible = false; return; }
    cuerpo.visible = luces.visible = barcas.visible = true;
    opacidad(cuerpo, alfa);
    for (const p of gente_) p.userData.persona.anim(t, { pose: p.userData.pose, ...(p.userData.e || {}), dt });
    // las velas titilan, cada una a su ritmo
    for (let i = 0; i < NV; i++) { const [f0, w] = fase[i], k = 0.72 + 0.18 * Math.sin(t * w + f0) + 0.1 * Math.sin(t * w * 2.3 + f0 * 1.7); fcol[i * 3] = k; fcol[i * 3 + 1] = 0.78 * k; fcol[i * 3 + 2] = 0.42 * k; }
    gp.attributes.color.needsUpdate = true;
    mPunto.opacity = alfa; mHalo.opacity = 0.22 * alfa * (0.9 + 0.1 * Math.sin(t * 3.1));
    llama.material.opacity = alfa;
    charcos.forEach((m, k) => { m.material.opacity = 0.5 * alfa * (0.88 + 0.12 * Math.sin(t * 4.3 + k * 2)); });
    // los barquitos: salen de la orilla y se alejan, uno tras otro (un viaje de 80 s); se encienden y se apagan suave en las puntas
    for (const B of botes) {
      const s = ((t / 80 + B.i / BARQUITOS.length) % 1 + 1) % 1, u0 = orilla(B.v0) + 0.05, u = u0 + s * 2.1, v = B.v0 + B.deriva * s + 0.04 * Math.sin(t * 0.3 + B.i);
      const a = alfaB * sm(0, 0.05, s) * (1 - sm(0.8, 1, s)), [x, z] = XZ(u, v), y = NIVEL + 0.004 + 0.005 * Math.sin(t * 1.3 + B.i * 2);
      B.b.position.set(x, y, z); B.b.rotation.set(0.04 * Math.sin(t * 1.1 + B.i), hacia + 0.25 * Math.sin(B.i * 2.1), 0.05 * Math.sin(t * 0.9 + B.i * 1.3));
      opacidad(B.b, a); B.b.visible = a > 0.02;
      const fl = 0.8 + 0.2 * Math.sin(t * 7 + B.i * 3);
      bpos.set([x, y + 0.07, z], B.i * 3); bcol.set([fl * a, 0.78 * fl * a, 0.42 * fl * a], B.i * 3);
      B.ref.position.set(x + DIRC.x * 0.2, NIVEL + 0.003, z + DIRC.z * 0.2); B.ref.material.opacity = 0.55 * a * (0.75 + 0.25 * Math.sin(t * 2.2 + B.i));
      B.ref.scale.set(1 + 0.15 * Math.sin(t * 1.7 + B.i), 1, 1);
    }
    gb.attributes.position.needsUpdate = true; gb.attributes.color.needsUpdate = true;
    pbh.material.opacity = 0.22 * alfaB; pbh.visible = alfaB > 0.02;
  };
  g.userData.actualizar(0, false);
  g.userData.ficha = { titulo: 'Las ofrendas a Iemanjá', texto: 'Gente de blanco en la arena, velas en pocitos, sandías, flores y tambores; de noche, los barquitos con su vela se van por el agua.' };
  return g;
}
