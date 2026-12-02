/* ============================================================
   newlanark/institute · fila 3 de la hoja: EL INSTITUTE, LA ESCUELA Y LA SALA DE PÁRVULOS (docs/era18-plan.md,
   docs/era18-referencias.md). Donde pasa la educación de la época y donde vive el secreto.
   - El Institute for the Formation of Character abrió el 1 de enero de 1816 (HES LB37049): clásico, 3 pisos (4 atrás),
     10 vanos, techo a cuatro aguas, cuerpo central de 3 vanos adelantado con frontón; adentro, la sala de conferencias y
     de baile con su galería sobre columnas de hierro fundido; baile y canto todos los días.
   - La escuela, edificio aparte, de 1817; la sala de párvulos (de 2 a 6 años) con James Buchanan, el tejedor que hacía
     marchar a los niños con su flauta.
   - Sin confirmar: las láminas de animales y los mapas grandes colgados (tradición repetida; acuarela de G. Hunt, 1825).
   - Nada de gas (velas), nada de pizarras individuales ni pupitres en fila (eso es Lancaster, lo contrario).
   A va a 2 m por baldosa (el edificio entero con la gente a su escala); B, a 2; C y el secreto, a 1,9 (los párvulos, de
   un metro, se ven). Cada tarjeta se encuadra sola.
   ============================================================ */
import * as THREE from 'three';
import { POSES } from '../actores.js';
import { piso } from '../yverdon/comun.js';
import { NL, metros, pon, caja, propia, r2, O, h3, fundir, textura, matTablas, piedra, ventanaGuillotina, enCara, puertaNL,
  techoPizarra, arbolNL, suelo, matas, gente, animarTodo } from './comun.js';

export const FILA = {
  titulo: '3 · El Institute', lista: true, propio: true,
  sub: 'el Institute for the Formation of Character (1816), la escuela (1817) y la sala de párvulos: donde pasa la educación de la época y donde vive el secreto. A y B van a 2 m por baldosa, C a 1,9 (la gente a su escala; cada tarjeta se encuadra sola). La cuarta tarjeta no es una opción: es C de noche, con el secreto preparado',
};
export const ESCALA = { cerrado: 2, sala: 2, parvulos: 1.9, noche: 1.9 };   // metros por baldosa

/* ---------- las poses que esta fila necesita (se suman a POSES de actores.js sin pisar ninguna) ---------- */
const brazosFlauta = (o, t) => {
  const a = Math.sin(t * 5);
  o['bI.x'] = -1.5; o['cI.x'] = -1.65; o['bI.z'] = 0.05;
  o['bD.x'] = -1.35; o['cD.x'] = -1.7; o['bD.z'] = -0.55 + 0.04 * a;
  o['ca.x'] = 0.1; o['ca.y'] = 0.18;
};
if (!POSES.nlFlauta) POSES.nlFlauta = (o, t) => { brazosFlauta(o, t); o['tr.x'] = -0.03; return 0; };
if (!POSES.nlFlautaAndar) POSES.nlFlautaAndar = (o, t, e, sc) => { const y = POSES.andar(o, t, e, sc); brazosFlauta(o, t); return y; };
/* de pie, dando palmas y cantando al ritmo de la ronda */
if (!POSES.nlPalmas) POSES.nlPalmas = (o, t) => {
  const c = Math.abs(Math.sin(t * 4.2));
  o['bI.x'] = o['bD.x'] = -1.3; o['bI.z'] = -0.1 + 0.35 * c; o['bD.z'] = 0.1 - 0.35 * c; o['cI.x'] = o['cD.x'] = -0.9;
  o['ca.x'] = -0.12; o['ca.z'] = 0.08 * Math.sin(t * 2.1); o['tr.z'] = 0.05 * Math.sin(t * 2.1);
  return 0.012 * c;
};
/* el violinista: el brazo del violín alzado y el del arco que va y viene */
if (!POSES.nlViolin) POSES.nlViolin = (o, t) => {
  const a = Math.sin(t * 3.2);
  o['bD.x'] = -1.45; o['bD.z'] = -0.25; o['cD.x'] = -1.5;
  o['bI.x'] = -1.15; o['bI.z'] = -0.35 - 0.35 * a; o['cI.x'] = -1.05 + 0.4 * a;
  o['ca.z'] = -0.25; o['ca.y'] = -0.35; o['ca.x'] = 0.12; o['tr.z'] = 0.04 * a;
  return 0;
};

/* ---------- ayudantes de la fila ---------- */
export function herr(K, M) {
  const bx = (par, w, h, d, x, y, z, col, op = O(0.0012)) => pon(par, caja(K, r2(M(w)), r2(M(h)), r2(M(d)), col, op), M(x), M(y), M(z));
  const cil = (par, rt, rb, h, x, y, z, col, op = O(0.001), seg = 8) => pon(par, K.malla(K.cilindro(r2(M(rt)), r2(M(rb)), r2(M(h)), seg), col, op), M(x), M(y), M(z));
  const esf = (par, r, x, y, z, col, op = O(0.001)) => { const m = K.malla(K.esfera(1, 0.6), col, op); m.scale.setScalar(M(r)); m.position.set(M(x), M(y), M(z)); par.add(m); return m; };
  return { bx, cil, esf };
}
const plano = (w, h) => propia(new THREE.PlaneGeometry(w, h));
const basico = (color, o = {}) => new THREE.MeshBasicMaterial({ color, ...o });

/* las láminas de animales (la tradición de la acuarela de Hunt, 1825): el papel con su filete, el animal pintado en
   manchas, el suelo y el rótulo en inglés */
const ANIMALES = {
  elephant: 'THE ELEPHANT', lion: 'THE LION', camel: 'THE CAMEL', tiger: 'THE TIGER',
  cow: 'THE COW', sheep: 'THE SHEEP', hen: 'THE HEN', horse: 'THE HORSE',
};
function pintaAnimal(g, tipo, cx, cy, s) {
  const E = (x, y, rx, ry, c, rot = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(cx + x * s, cy + y * s, rx * s, ry * s, rot, 0, 7); g.fill(); };
  const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(cx + x * s, cy + y * s, w * s, h * s); };
  const L = (pts, c, w) => { g.strokeStyle = c; g.lineWidth = w * s; g.lineCap = 'round'; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(cx + x * s, cy + y * s) : g.moveTo(cx + x * s, cy + y * s)); g.stroke(); };
  const ojo = (x, y) => E(x, y, 0.05, 0.05, '#221a14');
  if (tipo === 'elephant') {
    const c = '#8f8b86', d = '#6b6762';
    [-0.75, -0.35, 0.25, 0.6].forEach((x, i) => R(x, 0.2, 0.3, 0.8, i % 2 ? d : c));
    E(0, 0, 1.0, 0.62, c); E(-0.1, 0.25, 0.8, 0.3, d);
    E(1.0, -0.25, 0.45, 0.42, c); E(0.82, -0.2, 0.3, 0.38, d);
    L([[1.35, -0.1], [1.5, 0.35], [1.42, 0.8]], c, 0.18); L([[1.25, 0.12], [1.5, 0.25]], '#f3ead8', 0.06); ojo(1.12, -0.32);
  } else if (tipo === 'lion') {
    const c = '#cf9d50', d = '#8a5826';
    L([[-0.9, -0.05], [-1.3, 0.2], [-1.35, -0.2]], c, 0.07); E(-1.36, -0.24, 0.1, 0.1, d);
    [-0.65, -0.35, 0.4, 0.65].forEach((x, i) => R(x, 0.15, 0.2, 0.75, i % 2 ? '#b8873e' : c));
    E(0, 0, 0.95, 0.42, c); E(0.85, -0.35, 0.52, 0.55, d); E(0.98, -0.3, 0.3, 0.28, c); ojo(1.08, -0.38); E(1.25, -0.22, 0.07, 0.05, '#3a2a1e');
  } else if (tipo === 'camel') {
    const c = '#c9a46b', d = '#a7834e';
    [-0.6, -0.35, 0.35, 0.6].forEach((x, i) => R(x, 0.1, 0.16, 1.0, i % 2 ? d : c));
    E(0, 0, 0.85, 0.4, c); E(-0.05, -0.4, 0.45, 0.32, d); L([[0.7, -0.1], [1.0, -0.6], [1.15, -0.85]], c, 0.22); E(1.3, -0.9, 0.26, 0.14, c); ojo(1.3, -0.95);
  } else if (tipo === 'tiger') {
    const c = '#dc8b3b', d = '#2e2218';
    L([[-0.9, -0.05], [-1.35, 0.1], [-1.4, -0.3]], c, 0.08);
    [-0.65, -0.35, 0.4, 0.65].forEach(x => R(x, 0.12, 0.2, 0.72, c));
    E(0, 0, 0.95, 0.4, c); E(0, 0.18, 0.8, 0.16, '#f3e6cc');
    for (let i = 0; i < 6; i++) L([[-0.7 + i * 0.27, -0.38], [-0.62 + i * 0.27, 0.0]], d, 0.07);
    E(0.95, -0.3, 0.32, 0.28, c); L([[0.85, -0.5], [0.9, -0.3]], d, 0.05); ojo(1.05, -0.36);
  } else if (tipo === 'cow') {
    const c = '#f1ebdf', d = '#7a4c2c';
    [-0.65, -0.4, 0.35, 0.6].forEach(x => R(x, 0.15, 0.2, 0.7, c));
    E(0, 0, 0.95, 0.48, c); E(-0.35, -0.1, 0.32, 0.25, d); E(0.3, 0.1, 0.25, 0.2, d); E(0.1, 0.42, 0.18, 0.1, '#e7a6a0');
    E(1.0, -0.3, 0.3, 0.26, c); E(1.2, -0.22, 0.14, 0.12, '#e7c3b5'); L([[0.9, -0.52], [0.8, -0.7]], '#d8cdb0', 0.06); L([[1.05, -0.54], [1.15, -0.72]], '#d8cdb0', 0.06); ojo(1.02, -0.36);
  } else if (tipo === 'sheep') {
    const c = '#f3efe6', d = '#2f2a28';
    [-0.5, -0.25, 0.3, 0.5].forEach(x => R(x, 0.2, 0.1, 0.6, d));
    for (let i = 0; i < 11; i++) E(-0.6 + (i % 6) * 0.24, -0.15 + Math.floor(i / 6) * 0.3, 0.24, 0.22, i % 2 ? c : '#e3ddd0');
    E(0.85, -0.25, 0.22, 0.17, d, -0.3); ojo(0.92, -0.3);
  } else if (tipo === 'hen') {
    const c = '#c0703a', d = '#8a4a26';
    L([[0, 0.4], [0, 0.85]], '#d9a630', 0.06); L([[0.25, 0.4], [0.3, 0.85]], '#d9a630', 0.06);
    E(-0.55, -0.35, 0.35, 0.45, d, -0.6); E(0, 0.05, 0.75, 0.5, c); E(-0.1, 0.05, 0.4, 0.28, d);
    E(0.62, -0.42, 0.24, 0.25, c); E(0.62, -0.7, 0.12, 0.08, '#c8382c'); E(0.62, -0.25, 0.07, 0.1, '#c8382c'); L([[0.84, -0.42], [1.0, -0.38]], '#d9a630', 0.07); ojo(0.68, -0.46);
  } else if (tipo === 'horse') {
    const c = '#8a5a35', d = '#3e2a1c';
    L([[-0.85, -0.15], [-1.1, 0.4]], d, 0.12);
    [-0.65, -0.4, 0.4, 0.62].forEach((x, i) => R(x, 0.15, 0.14, 0.95, i % 2 ? '#74492a' : c));
    E(0, 0, 0.9, 0.38, c); L([[0.7, -0.1], [1.0, -0.7]], c, 0.3); L([[0.62, -0.25], [0.88, -0.78]], d, 0.08); E(1.15, -0.72, 0.32, 0.14, c, 0.5); ojo(1.08, -0.82);
  }
}
export const texLamina = tipo => textura('nl-lamina-' + tipo, 128, 104, (g, w, h) => {
  g.fillStyle = '#efe3c4'; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(170,140,90,.18)'; for (let i = 0; i < 40; i++) g.fillRect(h3(i, 1) * w, h3(i, 2) * h, 2, 1);   // el papel con su grano
  g.strokeStyle = '#8c6d4a'; g.lineWidth = 2; g.strokeRect(5, 5, w - 10, h - 10); g.lineWidth = 0.8; g.strokeRect(9, 9, w - 18, h - 18);
  g.fillStyle = '#d8c79a'; g.fillRect(12, 70, w - 24, 8); g.fillStyle = '#a7b37a'; for (let i = 0; i < 9; i++) g.fillRect(16 + i * 11, 68, 3, 4);
  pintaAnimal(g, tipo, 58, 48, 20);
  g.fillStyle = '#3d2c1e'; g.font = 'bold 10px Georgia, serif'; g.textAlign = 'center'; g.fillText(ANIMALES[tipo] || '', w / 2, 92);
});
/* el mapa del mundo en dos hemisferios, con los continentes pintados a la acuarela y el título */
const texMapa = () => textura('nl-mapa-mundo', 192, 120, (g, w, h) => {
  g.fillStyle = '#ecdcb6'; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#7d5f3c'; g.lineWidth = 2; g.strokeRect(4, 4, w - 8, h - 8);
  g.fillStyle = '#3d2c1e'; g.font = 'bold 11px Georgia, serif'; g.textAlign = 'center'; g.fillText('THE WORLD', w / 2, 17);
  const hemi = (cx, cy, r, tierras) => {
    g.fillStyle = '#c6d8d0'; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill();
    g.strokeStyle = 'rgba(80,90,90,.35)'; g.lineWidth = 0.6;
    for (let k = -2; k <= 2; k++) { g.beginPath(); g.ellipse(cx, cy, Math.abs(k) * r / 2.5, r, 0, 0, 7); g.stroke(); g.beginPath(); g.moveTo(cx - r * Math.cos(Math.asin(k / 3)), cy + k * r / 3); g.lineTo(cx + r * Math.cos(Math.asin(k / 3)), cy + k * r / 3); g.stroke(); }
    tierras.forEach(([x, y, rx, ry, col, sem]) => {
      g.fillStyle = col; g.strokeStyle = '#7a5a38'; g.lineWidth = 0.9; g.beginPath();
      for (let i = 0; i <= 14; i++) { const a = i / 14 * Math.PI * 2, f = 0.75 + 0.45 * h3(sem, i % 14, 3); const px = cx + (x + Math.cos(a) * rx * f) * r, py = cy + (y + Math.sin(a) * ry * f) * r; i ? g.lineTo(px, py) : g.moveTo(px, py); }
      g.closePath(); g.fill(); g.stroke();
    });
    g.strokeStyle = '#5e4630'; g.lineWidth = 1.4; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.stroke();
  };
  hemi(52, 66, 40, [[-0.1, -0.35, 0.42, 0.32, '#d9b56f', 1], [0.15, 0.35, 0.22, 0.42, '#b7c787', 2], [0.25, -0.75, 0.25, 0.12, '#e7c9b0', 3]]);
  hemi(140, 66, 40, [[-0.2, -0.38, 0.55, 0.28, '#e0a596', 4], [-0.25, 0.22, 0.28, 0.4, '#d9b56f', 5], [0.45, -0.25, 0.35, 0.3, '#b7c787', 6], [0.55, 0.5, 0.2, 0.14, '#e7c9b0', 7]]);
});
/* el cielo de una noche de invierno, con sus estrellas (el fondo de la tarjeta del secreto) */
const texCielo = () => textura('nl-cielo-noche', 64, 128, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0b1229'); gr.addColorStop(0.6, '#1b2747'); gr.addColorStop(1, '#2f3d63');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 70; i++) { const a = 0.35 + 0.6 * h3(i, 9); g.fillStyle = `rgba(235,240,255,${a})`; g.fillRect(h3(i, 1) * w, h3(i, 2) * h * 0.8, h3(i, 3) < 0.15 ? 1.5 : 0.8, h3(i, 3) < 0.15 ? 1.5 : 0.8); }
});
/* el halo: un círculo blando de oro (para la luz que cae y el brillo de la flauta) */
export const texHalo = () => textura('nl-halo', 64, 64, (g, w, h) => {
  const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(255,226,150,1)'); gr.addColorStop(0.45, 'rgba(255,205,110,.45)'); gr.addColorStop(1, 'rgba(255,190,90,0)');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
});

/* una lámina enmarcada (o el mapa, con sus varillas): mira a +z, el centro en y = 0 */
export function lamina(K, M, tex, w, h, { varillas = false } = {}) {
  const g = new THREE.Group(), { bx, cil } = herr(K, M);
  if (varillas) {
    [h / 2 + 0.04, -h / 2 - 0.04].forEach(y => { const v = cil(g, 0.035, 0.035, w + 0.25, 0, y, 0.04, NL.maderaD, O(0.0008)); v.rotation.z = Math.PI / 2; });
    [-1, 1].forEach(s => { const c = K.malla(K.cilindro(r2(M(0.008)), r2(M(0.008)), r2(M(0.45)), 3), '#6a5236', { sinTinta: true }); c.position.set(s * M(w * 0.3), M(h / 2 + 0.24), M(0.03)); c.rotation.z = -s * 0.75; g.add(c); });
  } else bx(g, w + 0.1, h + 0.1, 0.04, 0, 0, 0.0, NL.maderaD, O(0.0008));
  const p = new THREE.Mesh(plano(M(w), M(h)), K.matMapa(tex)); p.position.z = M(0.03); p.receiveShadow = true; g.add(p);
  return g;
}
/* la flauta de Buchanan: el pífano de madera con sus anillos y los agujeros (real: unos 42 cm; aquí 1,3 veces, para que
   se lea). Eje a lo largo de x, centro en el origen */
export function flauta(K, M, s = 1.3) {
  const g = new THREE.Group(), L = 0.42 * s, r = 0.016 * s;
  const tubo = K.malla(K.cilindro(r2(M(r)), r2(M(r * 0.9)), r2(M(L)), 8), '#c79a5c', O(0.0006)); tubo.rotation.z = Math.PI / 2; g.add(tubo);
  [-0.5, -0.22, 0.48].forEach(f => { const a = K.malla(K.cilindro(r2(M(r * 1.25)), r2(M(r * 1.25)), r2(M(0.025 * s)), 8), '#5a3d25', { sinTinta: true }); a.rotation.z = Math.PI / 2; a.position.x = M(f * L); g.add(a); });
  for (let i = 0; i < 6; i++) pon(g, K.malla(K.esfera(r2(M(r * 0.42)), 0.4), '#2a1e14', { sinTinta: true }), M((0.02 + i * 0.065) * L * 1.6 - L * 0.05), M(r * 0.85), 0);
  return g;
}

/* ============================================================
   A · EL INSTITUTE POR FUERA, CERRADO (a 2 m por baldosa)
   ============================================================ */
const EA = 2;
const INS = { L: 34, D: 13, hB: 4.2, h1: 4.6, h2: 3.6, vanos: 10, techo: 4.4 };
function institute(K) {
  const M = metros(EA), g = new THREE.Group(), pieza = new THREE.Group(), vivos = new THREE.Group(), gente_ = new THREE.Group(), { bx, cil } = herr(K, M);
  const { L, D, hB, h1, h2, vanos } = INS, alto = hB + h1 + h2, zf = D / 2, xf = L / 2, paso = L / vanos;
  const xs = [...Array(vanos)].map((_, i) => -L / 2 + paso * (i + 0.5));
  const C0 = 4, C1 = 6, xc0 = xs[C0] - paso / 2, xc1 = xs[C1] + paso / 2, xc = (xc0 + xc1) / 2, wc = xc1 - xc0, sale = 0.7;   // el cuerpo central (vanos 5 a 7)
  const zs = [-4.5, -1.5, 1.5, 4.5];
  // el cuerpo, el zócalo, las impostas, la cornisa
  pieza.add(piedra(K, L, alto, D, 0, alto / 2, 0, { tono: 'arenisca', esc: EA }));
  pieza.add(piedra(K, wc, alto, sale, xc, alto / 2, zf + sale / 2, { tono: 'crema', esc: EA }));
  pieza.add(piedra(K, L + 0.24, 0.8, D + 0.24, 0, 0.4, 0, { tono: 'parda', esc: EA, gr: 0.002 }));
  pieza.add(piedra(K, wc + 0.24, 0.8, sale + 0.12, xc, 0.4, zf + sale / 2 + 0.06, { tono: 'parda', esc: EA, gr: 0.002 }));
  [hB, hB + h1].forEach((y, k) => {
    bx(pieza, L + 0.12, k ? 0.16 : 0.24, 0.16, 0, y - 0.05, zf + 0.08, NL.areniscaL, O(0.0015));
    bx(pieza, 0.16, k ? 0.16 : 0.24, D + 0.12, xf + 0.08, y - 0.05, 0, NL.areniscaL, O(0.0015));
    bx(pieza, wc + 0.12, k ? 0.16 : 0.24, 0.16, xc, y - 0.05, zf + sale + 0.08, NL.areniscaL, O(0.0015));
  });
  pieza.add(piedra(K, L + 0.6, 0.5, D + 0.6, 0, alto - 0.22, 0, { tono: 'crema', esc: EA, gr: 0.002 }));
  pieza.add(piedra(K, wc + 0.6, 0.5, sale + 0.3, xc, alto - 0.22, zf + sale / 2 + 0.15, { tono: 'crema', esc: EA, gr: 0.002 }));
  bx(pieza, L + 0.4, 0.14, D + 0.4, 0, alto - 0.55, 0, NL.areniscaD, O(0.0012));   // el filete bajo la cornisa
  // las esquinas en sillares alternados (largo, corto), en las dos caras que se ven
  const esquina = (x, z, cara) => { for (let y = 0.8, i = 0; y < alto - 0.6; y += 0.55, i++) { const lg = i % 2 ? 0.55 : 0.95; if (cara !== 'x') bx(pieza, lg, 0.5, 0.06, x - Math.sign(x || 1) * lg / 2, y + 0.25, z + 0.03, NL.areniscaL, O(0.0008)); if (cara !== 'z') bx(pieza, 0.06, 0.5, lg, x + 0.03, y + 0.25, z - lg / 2, NL.areniscaL, O(0.0008)); } };
  esquina(xf, zf, 'ambas'); esquina(-xf, zf, 'z');
  for (let y = 0.8, i = 0; y < alto - 0.6; y += 0.55, i++) { const lg = i % 2 ? 0.45 : 0.8; [xc0, xc1].forEach(x => bx(pieza, lg, 0.5, 0.06, x + (x < xc ? lg / 2 : -lg / 2), y + 0.25, zf + sale + 0.03, NL.areniscaL, O(0.0008))); }
  // el frontón con su tímpano y el óculo
  const hfr = 3.0, sh = new THREE.Shape(); sh.moveTo(-M(wc / 2 + 0.3), 0); sh.lineTo(M(wc / 2 + 0.3), 0); sh.lineTo(0, M(hfr)); sh.closePath();
  const fr = K.malla(propia(new THREE.ExtrudeGeometry(sh, { depth: M(0.9), bevelEnabled: false })), NL.areniscaL, O(0.002)); fr.position.set(M(xc), M(alto), M(zf + sale - 0.75)); pieza.add(fr);
  const sh2 = new THREE.Shape(); sh2.moveTo(-M(wc / 2 - 0.25), 0); sh2.lineTo(M(wc / 2 - 0.25), 0); sh2.lineTo(0, M(hfr - 0.5)); sh2.closePath();
  const ti = K.malla(propia(new THREE.ExtrudeGeometry(sh2, { depth: M(0.1), bevelEnabled: false })), NL.arenisca, O(0.0012)); ti.position.set(M(xc), M(alto + 0.18), M(zf + sale + 0.12)); pieza.add(ti);
  const ocu = K.malla(K.cilindro(r2(M(0.5)), r2(M(0.5)), r2(M(0.08)), 16), NL.vidrio, O(0.0012)); ocu.rotation.x = Math.PI / 2; ocu.position.set(M(xc), M(alto + 1.05), M(zf + sale + 0.24)); pieza.add(ocu);
  const anillo = K.malla(K.toro(r2(M(0.56)), r2(M(0.09)), Math.PI * 2, 0.6), NL.areniscaL, O(0.001)); anillo.position.set(M(xc), M(alto + 1.05), M(zf + sale + 0.26)); pieza.add(anillo);
  // las ventanas: la planta baja, el piso noble (más altas: ahí va la sala) y el segundo
  const pisos = [{ y: 1.05, h: 2.0 }, { y: hB + 0.55, h: 2.7 }, { y: hB + h1 + 0.5, h: 1.75 }];
  pisos.forEach(({ y, h }, p) => {
    xs.forEach((x, i) => {
      if (p === 0 && i === 5) return;   // la puerta
      const z = i >= C0 && i <= C1 ? zf + sale : zf;
      enCara(pieza, ventanaGuillotina(K, 1.2, h, { esc: EA }), 'z', 1, z, x, y, EA);
      if (p === 1) bx(pieza, 1.7, 0.14, 0.2, x, y + h + 0.5, z + 0.1, NL.areniscaL, O(0.0008));   // la cornisilla del piso noble
    });
    zs.forEach(z => enCara(pieza, ventanaGuillotina(K, 1.2, h, { esc: EA }), 'x', 1, xf, z, y, EA));
  });
  // la puerta con su luneto (el abanico de vidrio), las pilastras y la escalinata
  const xP = xs[5], zP = zf + sale;
  enCara(pieza, puertaNL(K, 1.7, 2.9, { esc: EA, color: '#4c5a52' }), 'z', 1, zP, xP, 0.75, EA);
  const lun = K.malla(propia(new THREE.CircleGeometry(M(0.85), 14, 0, Math.PI)), NL.vidrio, O(0.001)); lun.position.set(M(xP), M(0.75 + 2.9 + 0.2), M(zP + 0.1)); pieza.add(lun);
  for (let i = 1; i < 6; i++) { const a = i / 6 * Math.PI, b = caja(K, r2(M(0.04)), r2(M(0.8)), r2(M(0.03)), NL.marco, { sinTinta: true }); b.position.set(M(xP + Math.cos(a) * 0.42), M(3.85 + Math.sin(a) * 0.42), M(zP + 0.13)); b.rotation.z = a - Math.PI / 2; pieza.add(b); }
  const arco = K.malla(K.toro(r2(M(0.95)), r2(M(0.13)), Math.PI, 0.6), NL.areniscaL, O(0.001)); arco.position.set(M(xP), M(3.85), M(zP + 0.1)); pieza.add(arco);
  [-1, 1].forEach(s => bx(pieza, 0.36, 3.6, 0.22, xP + s * 1.25, 0.75 + 1.8, zP + 0.11, NL.areniscaL, O(0.0012)));
  bx(pieza, 3.2, 0.26, 0.3, xP, 4.45, zP + 0.15, NL.areniscaL, O(0.0012));
  for (let k = 0; k < 3; k++) pieza.add(piedra(K, 3.6 - k * 0.3, 0.25, 1.6 - k * 0.45, xP, 0.125 + k * 0.25, zP + 0.8 - k * 0.22, { tono: 'crema', esc: EA, gr: 0.0012 }));
  // el techo a cuatro aguas y las chimeneas (los fuegos de carbón de cada sala)
  const t = techoPizarra(K, L, D, INS.techo, { esc: EA, vuelo: 0.4 }); t.position.y = M(alto); pieza.add(t);
  [[-11, -1.4], [-4.5, 1.6], [6.5, 1.6], [12, -1.4]].forEach(([x, z]) => {
    const y0 = alto + INS.techo * (1 - Math.abs(z) / (D / 2)) - 0.6;
    pieza.add(piedra(K, 0.9, 2.6, 1.8, x, y0 + 1.3, z, { tono: 'parda', esc: EA, gr: 0.0015 }));
    bx(pieza, 1.1, 0.18, 2.0, x, y0 + 2.65, z, NL.areniscaL, O(0.001));
    [-0.5, 0, 0.5].forEach(dz => cil(pieza, 0.13, 0.16, 0.5, x, y0 + 2.98, z + dz, '#b5643f', O(0.0008), 8));
  });
  // el suelo: la explanada de grava delante, el camino, el prado alrededor, el muro bajo del frente con su portón
  const X0 = -L / 2 - 7, X1 = L / 2 + 7, ZE = zf + 15.5;
  g.add(suelo(K, X1 - X0, ZE - zf - 0.2, (X0 + X1) / 2, (zf + ZE) / 2 + 0.1, { esc: EA, tipo: 'patio' }));
  g.add(suelo(K, X1 - X0, zf + D / 2 + 4, (X0 + X1) / 2, (zf - D / 2 - 4) / 2, { esc: EA, tipo: 'prado', flores: 3, semilla: 3 }));
  g.add(suelo(K, X1 - X0, 3, (X0 + X1) / 2, ZE + 1.5, { esc: EA, tipo: 'prado', semilla: 5 }));
  [[X0, xc - 2.2], [xc + 2.2, X1]].forEach(([a, b]) => { pieza.add(piedra(K, b - a, 0.9, 0.5, (a + b) / 2, 0.45, ZE - 0.2, { tono: 'parda', esc: EA, gr: 0.0015 })); bx(pieza, b - a + 0.1, 0.14, 0.62, (a + b) / 2, 0.97, ZE - 0.2, NL.areniscaL, O(0.001)); });
  [-1, 1].forEach(s => { pieza.add(piedra(K, 0.8, 1.9, 0.8, xc + s * 2.2, 0.95, ZE - 0.2, { tono: 'crema', esc: EA, gr: 0.0015 })); cil(pieza, 0.32, 0.38, 0.3, xc + s * 2.2, 2.05, ZE - 0.2, NL.areniscaL, O(0.001), 10); });
  // el camino de losas del portón a la escalinata, y el banco de piedra donde esperan las madres
  pon(g, K.malla(K.caja(r2(M(2.6)), 0.004, r2(M(ZE - zf - sale - 2.3))), NL.calzada, { sinTinta: true, sombra: false }), M(xc), 0.004, M((ZE + zf + sale + 2.3) / 2));
  for (let z = zf + sale + 2.6; z < ZE - 0.6; z += 0.9) bx(g, 2.6, 0.01, 0.04, xc, 0.006, z, NL.grava, { sinTinta: true, sombra: false });
  pieza.add(piedra(K, 2.6, 0.45, 0.55, X1 - 4.8, 0.225, zf + 11.2, { tono: 'crema', esc: EA, gr: 0.001 }));
  // los árboles: dos hayas atrás, un roble y un abedul a los lados; las matas al pie del muro
  [[X0 + 2.5, -3, 'haya', 1.6], [X1 - 3, -4, 'roble', 1.7], [X0 + 3, ZE - 4, 'abedul', 1.0], [X1 - 2.2, zf + 4.5, 'fresno', 1.2], [-6, -D / 2 - 3, 'haya', 1.8], [9, -D / 2 - 3.5, 'roble', 1.9]].forEach(([x, z, tipo, s], i) => { const a = arbolNL(K, tipo, s * 4, i + 3); a.position.set(M(x), 0, M(z)); g.add(a); });
  g.add(matas(K, X1 - X0 - 4, 1.4, (X0 + X1) / 2, ZE + 0.9, { esc: EA, semilla: 5, n: 50 }));
  // la gente: Owen en la escalinata con un visitante, dos madres que miran, el niño que llega tarde
  const P = (x, z, rot, op) => { const o = gente(K, M(x), M(z), rot, op); gente_.add(o); return o; };
  P(xP - 0.9, zP + 1.6, 0.3, { tipo: 'owen', pose: 'narrar' }); P(xP + 0.9, zP + 1.8, -0.5, { tipo: 'visitante', pose: 'quieto' });
  P(X1 - 5.6, zf + 11.2, -2.4, { tipo: 'obrera', semilla: 3, pose: 'sentado', e: { asiento: M(0.45) } }); P(X1 - 4.2, zf + 11.2, -2.2, { tipo: 'obrera', semilla: 6, pose: 'sentado', e: { asiento: M(0.45) } }); P(X1 - 4.9, zf + 10.2, -2.0, { tipo: 'nina', semilla: 9, pose: 'quieto' });
  P(X0 + 5.5, zf + 3.5, 1.2, { tipo: 'obrero', semilla: 4, pose: 'quieto' });
  // la marcha: el maestro con su flauta y los niños de túnica blanca de dos en dos, dando la vuelta a la explanada
  const OV = { cx: xc, cz: zf + 8.0, ax: 12.5, az: 4.1, r: 3.0 };
  const rx = OV.ax - OV.r, rz = OV.az - OV.r, Lrec = 4 * (rx + rz), Larc = 2 * Math.PI * OV.r, LT = Lrec + Larc;
  const enOvalo = s => {   // de la arista de adelante hacia +x, en sentido antihorario visto desde arriba
    s = ((s % LT) + LT) % LT; const tramos = [[2 * rx, 0], [Larc / 4, 1], [2 * rz, 2], [Larc / 4, 3], [2 * rx, 4], [Larc / 4, 5], [2 * rz, 6], [Larc / 4, 7]];
    for (const [l, k] of tramos) {
      if (s <= l) {
        const f = s / l;
        if (k === 0) return { x: -rx + f * 2 * rx, z: rz + OV.r, a: Math.PI / 2 };
        if (k === 2) return { x: rx + OV.r, z: rz - f * 2 * rz, a: Math.PI };
        if (k === 4) return { x: rx - f * 2 * rx, z: -rz - OV.r, a: -Math.PI / 2 };
        if (k === 6) return { x: -rx - OV.r, z: -rz + f * 2 * rz, a: 0 };
        const c = [[rx, rz], [rx, -rz], [-rx, -rz], [-rx, rz]][(k - 1) / 2], an = (k - 1) / 2 * Math.PI / 2 + f * Math.PI / 2;
        return { x: c[0] + Math.sin(an) * OV.r, z: c[1] + Math.cos(an) * OV.r, a: an + Math.PI / 2 };
      }
      s -= l;
    }
    return { x: 0, z: 0, a: 0 };
  };
  const fila = [];
  const maestro = gente(K, 0, 0, 0, { tipo: 'maestro', pose: 'nlFlautaAndar' }); maestro.userData.paso = 0; maestro.userData.lado = 0; gente_.add(maestro); fila.push(maestro);
  sostenerFlauta(K, maestro);
  for (let i = 0; i < 14; i++) { const o = gente(K, 0, 0, 0, { tipo: i % 3 === 1 || i % 4 === 2 ? 'ninaEscuela' : 'ninoEscuela', semilla: 30 + i, pose: 'andar' }); o.userData.paso = 2.2 + Math.floor(i / 2) * 1.25; o.userData.lado = i % 2 ? 0.42 : -0.42; gente_.add(o); fila.push(o); }
  const mover = tt => fila.forEach(o => {
    const p = enOvalo(tt * 1.15 - o.userData.paso), ld = o.userData.lado;   // el costado: perpendicular a la marcha
    o.position.set(M(OV.cx + p.x + Math.cos(p.a) * ld), 0, M(OV.cz + p.z - Math.sin(p.a) * ld));
    o.rotation.y = p.a;
  });
  mover(6);
  gente_.userData.animar = tt => mover(6 + tt);
  return { g, pieza, vivos, gente: gente_ };
}
/* la flauta en la boca: colgada del hueso de la cabeza, de través hacia la derecha (unidades del cuerpo, sin escala) */
export function sostenerFlauta(K, o) {
  const p = o.userData.persona; if (!p || !p.cabeza) return;
  const f = new THREE.Group(), L = 0.34;   // la cabeza del juego mide 0,2 de radio: la flauta, de la boca hacia la derecha
  const tubo = K.malla(K.cilindro(0.02, 0.018, L, 6), '#e2bb7c', { grosor: 0.005 }); tubo.rotation.z = Math.PI / 2; f.add(tubo);
  [-0.45, 0.45].forEach(k => { const a = K.malla(K.cilindro(0.025, 0.025, 0.025, 6), '#5a3d25', { sinTinta: true }); a.rotation.z = Math.PI / 2; a.position.x = k * L; f.add(a); });
  f.position.set(-0.1, -0.1, 0.21); f.rotation.set(0, 0.3, -0.18);
  p.cabeza.add(f);
}

/* ============================================================
   B · EL INSTITUTE ABIERTO: LA SALA GRANDE CON SU GALERÍA (a 2 m por baldosa)
   ============================================================ */
const EB = 2;
function sala(K) {
  const M = metros(EB), g = new THREE.Group(), pieza = new THREE.Group(), vivos = new THREE.Group(), gente_ = new THREE.Group(), { bx, cil } = herr(K, M);
  const X0 = -10, X1 = 10, Z0 = -6, Z1 = 6, e = 0.7, hB = 4.0, HH = 6.6, YC = hB + 0.9, TOP = hB + HH;
  const xi0 = X0 + e, xi1 = X1 - e, zi0 = Z0 + e, zi1 = Z1 - e, yS = hB + 0.12;   // yS: el piso de la sala
  const tapa = (w, d, x, y, z) => bx(pieza, w + 0.01, 0.05, d + 0.01, x, y + 0.02, z, NL.corte, O(0.0015));
  // la planta baja, cerrada: el bloque de sillares con sus ventanas y la puerta (afuera)
  pieza.add(piedra(K, X1 - X0, hB, Z1 - Z0, 0, hB / 2, 0, { tono: 'arenisca', esc: EB }));
  pieza.add(piedra(K, X1 - X0 + 0.24, 0.8, Z1 - Z0 + 0.24, 0, 0.4, 0, { tono: 'parda', esc: EB, gr: 0.002 }));
  bx(pieza, X1 - X0 + 0.12, 0.24, 0.16, 0, hB - 0.05, Z1 + 0.08, NL.areniscaL, O(0.0015)); bx(pieza, 0.16, 0.24, Z1 - Z0 + 0.12, X1 + 0.08, hB - 0.05, 0, NL.areniscaL, O(0.0015));
  [-8.3, -5, 1.6, 5, 8.3].forEach(x => enCara(pieza, ventanaGuillotina(K, 1.2, 2.0, { esc: EB }), 'z', 1, Z1, x, 1.05, EB));
  enCara(pieza, puertaNL(K, 1.6, 2.8, { esc: EB, color: '#4c5a52' }), 'z', 1, Z1, -1.7, 0.05, EB);
  [-3.6, 0, 3.6].forEach(z => enCara(pieza, ventanaGuillotina(K, 1.2, 2.0, { esc: EB }), 'x', 1, X1, z, 1.05, EB));
  // los muros de la sala: el del fondo y el de la izquierda enteros; el del frente y el de la derecha, cortados
  pieza.add(piedra(K, X1 - X0, HH, e, 0, hB + HH / 2, Z0 + e / 2, { tono: 'arenisca', esc: EB }));
  pieza.add(piedra(K, e, HH, Z1 - Z0 - e, X0 + e / 2, hB + HH / 2, e / 2, { tono: 'arenisca', esc: EB }));
  pieza.add(piedra(K, X1 - X0 - e, 0.9, e, e / 2, hB + 0.45, Z1 - e / 2, { tono: 'arenisca', esc: EB }));
  pieza.add(piedra(K, e, 0.9, Z1 - Z0 - e, X1 - e / 2, hB + 0.45, e / 2, { tono: 'arenisca', esc: EB }));
  tapa(X1 - X0, e, 0, TOP, Z0 + e / 2); tapa(e, Z1 - Z0 - e, X0 + e / 2, TOP, e / 2); tapa(X1 - X0 - e, e, e / 2, YC, Z1 - e / 2); tapa(e, Z1 - Z0 - e, X1 - e / 2, YC, e / 2);
  // por dentro: el enlucido claro, el arrimadero de madera con su moldura y el rodapié
  bx(pieza, xi1 - xi0, HH, 0.04, (xi0 + xi1) / 2, hB + HH / 2, zi0 + 0.02, NL.enlucido, O(0.0015));
  bx(pieza, 0.04, HH, zi1 - zi0, xi0 + 0.02, hB + HH / 2, (zi0 + zi1) / 2, NL.enlucido, O(0.0015));
  bx(pieza, xi1 - xi0, 0.9, 0.04, (xi0 + xi1) / 2, hB + 0.45, zi1 - 0.02, NL.enlucidoD, O(0.0012));
  bx(pieza, 0.04, 0.9, zi1 - zi0, xi1 - 0.02, hB + 0.45, (zi0 + zi1) / 2, NL.enlucidoD, O(0.0012));
  [[xi1 - xi0, 0.06, (xi0 + xi1) / 2, zi0 + 0.04, 'z'], [zi1 - zi0, 0.06, xi0 + 0.04, (zi0 + zi1) / 2, 'x'], [xi1 - xi0, 0.06, (xi0 + xi1) / 2, zi1 - 0.04, 'z'], [zi1 - zi0, 0.06, xi1 - 0.04, (zi0 + zi1) / 2, 'x']].forEach(([l, d, x, z, eje]) => {
    const w = eje === 'z' ? l : d, dd = eje === 'z' ? d : l;
    bx(pieza, w, 1.0, dd, x, yS + 0.5, z, NL.maderaV, O(0.0012));
    bx(pieza, eje === 'z' ? l : 0.1, 0.07, eje === 'z' ? 0.1 : l, x, yS + 1.02, z, NL.maderaL, O(0.0008));
  });
  // el piso de tablas
  pon(pieza, K.malla(K.caja(r2(M(xi1 - xi0)), r2(M(0.12)), r2(M(zi1 - zi0))), matTablas(K, M(xi1 - xi0) * 0.55, M(zi1 - zi0) * 0.55, 'maderaL'), { grosor: 0.002, sombra: false }), M((xi0 + xi1) / 2), M(hB + 0.06), M((zi0 + zi1) / 2));
  // la galería del fondo sobre sus columnas de hierro fundido, con su baranda de balaustres
  const GZ = zi0 + 2.4, GY = yS + 3.2;
  pon(pieza, K.malla(K.caja(r2(M(xi1 - xi0)), r2(M(0.1)), r2(M(GZ - zi0))), matTablas(K, M(xi1 - xi0) * 0.55, M(GZ - zi0) * 0.55, 'madera'), { grosor: 0.0015 }), M((xi0 + xi1) / 2), M(GY - 0.05), M((zi0 + GZ) / 2));
  bx(pieza, xi1 - xi0, 0.42, 0.14, (xi0 + xi1) / 2, GY - 0.26, GZ + 0.02, NL.marco, O(0.0015));   // la viga de borde, pintada
  for (let x = xi0 + 0.6; x < xi1 - 0.4; x += 0.9) bx(pieza, 0.3, 0.12, 0.05, x, GY - 0.26, GZ + 0.11, NL.enlucidoD, { sinTinta: true });   // los dentículos
  const colX = []; for (let x = xi0 + 1.7; x < xi1 - 1; x += 3.15) colX.push(x);
  const hierroC = '#3f4a47', hierroCL = '#5d6a66';
  colX.forEach(x => {
    cil(pieza, 0.09, 0.11, 3.0, x, yS + 1.6, GZ - 0.12, hierroC, O(0.001), 10);
    cil(pieza, 0.2, 0.22, 0.14, x, yS + 0.07, GZ - 0.12, hierroC, O(0.001), 10); cil(pieza, 0.15, 0.17, 0.12, x, yS + 0.2, GZ - 0.12, hierroCL, O(0.0008), 10);
    cil(pieza, 0.22, 0.12, 0.22, x, yS + 3.0, GZ - 0.12, hierroCL, O(0.001), 10); bx(pieza, 0.42, 0.06, 0.42, x, yS + 3.13, GZ - 0.12, hierroC, O(0.0008));
    const anillo = K.malla(K.toro(r2(M(0.13)), r2(M(0.025)), Math.PI * 2, 0.5), hierroCL, { sinTinta: true }); anillo.rotation.x = Math.PI / 2; anillo.position.set(M(x), M(yS + 2.6), M(GZ - 0.12)); pieza.add(anillo);
  });
  bx(pieza, xi1 - xi0, 0.08, 0.12, (xi0 + xi1) / 2, GY + 1.0, GZ - 0.02, NL.maderaD, O(0.001));
  bx(pieza, xi1 - xi0, 0.06, 0.1, (xi0 + xi1) / 2, GY + 0.1, GZ - 0.02, NL.maderaD, O(0.0008));
  for (let x = xi0 + 0.15; x < xi1 - 0.1; x += 0.24) cil(pieza, 0.025, 0.035, 0.86, x, GY + 0.56, GZ - 0.02, NL.marco, { sinTinta: true }, 5);
  // las ventanas altas del fondo (sobre la galería) y la grande de la izquierda, con la luz de adentro
  [-6.6, -2.2, 2.2, 6.6].forEach(x => enCara(pieza, ventanaGuillotina(K, 1.25, 1.85, { esc: EB, dentro: true }), 'z', 1, zi0 + 0.05, x, GY + 1.25, EB));
  [2.4].forEach(z => enCara(pieza, ventanaGuillotina(K, 1.35, 2.8, { esc: EB, dentro: true }), 'x', 1, xi0 + 0.05, z, yS + 1.15, EB));
  // los mapas y las láminas (tradición no confirmada): el mundo en dos hemisferios, Europa con sus varillas, los animales
  const pone = (o, eje, c, u, y) => enCara(pieza, o, eje, 1, c, u, y, EB);
  pone(lamina(K, M, texMapa(), 3.4, 2.1, { varillas: true }), 'x', xi0 + 0.06, -0.9, yS + 2.75);
  pone(lamina(K, M, texLamina('elephant'), 1.3, 1.05), 'x', xi0 + 0.06, 4.6, yS + 2.6);
  pone(lamina(K, M, texLamina('lion'), 1.25, 1.0), 'x', xi0 + 0.06, -2.2, yS + 5.25);
  pone(lamina(K, M, texLamina('camel'), 1.25, 1.0), 'x', xi0 + 0.06, 0.4, yS + 5.25);
  pone(lamina(K, M, texLamina('tiger'), 1.25, 1.0), 'x', xi0 + 0.06, 2.4, yS + 5.1);
  [-4.4, 0, 4.4].forEach((x, i) => pone(lamina(K, M, texLamina(['camel', 'elephant', 'lion'][i]), 1.2, 0.95), 'z', zi0 + 0.06, x, GY + 2.15));
  // los candeleros de pared con sus velas (en 1816, velas: el gas llegó después)
  const candelero = (eje, c, u, y) => { const s = new THREE.Group(); bx(s, 0.12, 0.3, 0.04, 0, 0, 0.02, NL.laton, O(0.0006)); bx(s, 0.05, 0.05, 0.22, 0, -0.08, 0.12, NL.laton, { sinTinta: true }); cil(s, 0.07, 0.05, 0.05, 0, -0.04, 0.22, NL.laton, { sinTinta: true }); cil(s, 0.025, 0.025, 0.22, 0, 0.09, 0.22, '#f4efe0', { sinTinta: true }); pone(s, eje, c, u, y); };
  [1.25, 3.6].forEach(z => candelero('x', xi0 + 0.06, z, yS + 2.0));
  // los bancos: el de la pared (los que esperan su turno) y dos en la galería
  const banco = (par, L, x, y, z, rotY = 0, h = 0.42) => { const b = new THREE.Group(); bx(b, L, 0.07, 0.36, 0, h, 0, NL.madera, O(0.0008)); [-1, 1].forEach(s => bx(b, 0.07, h, 0.3, s * (L / 2 - 0.15), h / 2, 0, NL.maderaD, O(0.0006))); b.position.set(M(x), M(y), M(z)); b.rotation.y = rotY; par.add(b); return b; };
  banco(pieza, 3.6, xi0 + 0.35, yS, 2.3, Math.PI / 2); banco(pieza, 4.5, -4.5, GY, zi0 + 0.7); banco(pieza, 4.5, 4.5, GY, zi0 + 0.7);
  // afuera: el suelo de la aldea alrededor
  g.add(suelo(K, X1 - X0 + 6, 3, 0, Z1 + 1.5, { esc: EB, tipo: 'patio' }));
  g.add(suelo(K, 3, Z1 - Z0, X1 + 1.5, 0, { esc: EB, tipo: 'prado', flores: 2 }));
  g.add(suelo(K, X1 - X0 + 6, 3, 0, Z0 - 1.5, { esc: EB, tipo: 'prado' })); g.add(suelo(K, 3, Z1 - Z0, X0 - 1.5, 0, { esc: EB, tipo: 'prado' }));
  // la gente
  const P = (x, y, z, rot, op) => { const o = gente(K, M(x), M(z), rot, op); o.position.y = M(y); gente_.add(o); return o; };
  // el violinista (el maestro de baile) junto a la pared, y los que esperan en el banco
  const vio = P(-6.2, yS, 2.7, Math.PI / 2 - 0.25, { tipo: 'maestro', semilla: 2, pose: 'nlViolin' }); sostenerViolin(K, vio);
  [[0.9, 'ninoEscuela', 11], [1.7, 'ninaEscuela', 12], [2.6, 'ninoEscuela', 13], [3.5, 'ninaEscuela', 14]].forEach(([z, tipo, s]) => P(xi0 + 0.4, yS, z, Math.PI / 2, { tipo, semilla: s, pose: 'sentado', e: { asiento: M(0.46) } }));
  // en la galería: Owen con un visitante en la baranda, dos obreras sentadas
  P(-1.2, GY, GZ - 0.55, 0.05, { tipo: 'owen', pose: 'narrar' }); P(0.2, GY, GZ - 0.6, -0.2, { tipo: 'visitante', pose: 'quieto' });
  P(4.0, GY, zi0 + 0.75, 0.1, { tipo: 'obrera', semilla: 5, pose: 'sentado', e: { asiento: M(0.46) } }); P(5.0, GY, zi0 + 0.75, -0.1, { tipo: 'obrera', semilla: 8, pose: 'sentado', e: { asiento: M(0.46) } });
  P(-6.5, GY, GZ - 0.5, 0.3, { tipo: 'obrero', semilla: 6, pose: 'quieto' });
  // bajo la galería: una madre con su chico, entre las columnas
  P(3.2, yS, GZ - 0.8, 0.4, { tipo: 'obrera', semilla: 11, pose: 'quieto' }); P(3.9, yS, GZ - 0.6, -0.2, { tipo: 'nina', semilla: 15, pose: 'quieto' });
  // junto al muro cortado de la derecha, tres que miran el baile y dan palmas
  [[7.6, 2.4, 'ninaEscuela', 16, 'nlPalmas'], [8.1, 3.4, 'ninoEscuela', 17, 'quieto'], [7.4, 4.3, 'ninaEscuela', 18, 'nlPalmas']].forEach(([x, z, tipo, s, pose]) => P(x, yS, z, -Math.PI / 2 - 0.3, { tipo, semilla: s, pose }));
  // LA CUADRILLA: cuatro parejas de niños de túnica blanca que giran por el cuadro y, cada pareja, una alrededor de la otra
  const CX = 1.8, CZ = 1.4, RQ = 2.6, bailan = [];
  for (let k = 0; k < 4; k++) for (let j = 0; j < 2; j++) {
    const o = P(0, yS, 0, 0, { tipo: j ? 'ninaEscuela' : 'ninoEscuela', semilla: 40 + k * 2 + j, pose: 'bailar', e: { estilo: (k + j) % 2 ? 2 : 1 } });
    o.userData.k = k; o.userData.j = j; bailan.push(o);
  }
  const mover = t => bailan.forEach(o => {
    const { k, j } = o.userData, A = k * Math.PI / 2 + Math.PI / 4 + t * 0.16, cx = CX + Math.sin(A) * RQ, cz = CZ + Math.cos(A) * RQ;
    const giro = t * 1.1 + k, px = Math.sin(giro + j * Math.PI) * 0.42, pz = Math.cos(giro + j * Math.PI) * 0.42;
    o.position.x = M(cx + px); o.position.z = M(cz + pz); o.rotation.y = Math.atan2(-px, -pz);
  });
  mover(3); gente_.userData.animar = t => mover(3 + t);
  return { g, pieza, vivos, gente: gente_ };
}
/* el violín apoyado en el hombro (colgado del tronco) y el arco que va y viene (unidades del cuerpo, sin escala) */
function sostenerViolin(K, o) {
  const p = o.userData.persona; if (!p || !p.cabeza) return;
  const tr = p.cabeza.parent, v = new THREE.Group();
  const cuerpo = K.malla(K.caja(0.1, 0.035, 0.2), '#8a4a22', { grosor: 0.003 }); v.add(cuerpo);
  const mastil = K.malla(K.caja(0.025, 0.025, 0.14), '#2e221a', { sinTinta: true }); mastil.position.z = 0.16; v.add(mastil);
  const vol = K.malla(K.esfera(0.018, 0.4), '#2e221a', { sinTinta: true }); vol.position.z = 0.24; v.add(vol);
  v.position.set(0.12, 0.47, 0.14); v.rotation.set(-0.15, 0.55, 0.35); tr.add(v);
  const arco = new THREE.Group(), vara = K.malla(K.cilindro(0.004, 0.004, 0.3, 4), '#5a3d25', { sinTinta: true }); vara.rotation.z = Math.PI / 2; arco.add(vara);
  arco.position.set(0.02, 0.47, 0.22); arco.rotation.y = -0.4; tr.add(arco); arco.userData.vivo = true;
  arco.userData.animar = t => { arco.position.x = 0.02 + 0.07 * Math.sin((t + p.fase) * 3.2); };
}

/* ============================================================
   C · LA SALA DE PÁRVULOS ABIERTA (a 1,9 m por baldosa), Y EL SECRETO DE NOCHE
   ============================================================ */
const EC = 1.9;
export function parvulos(K, { noche = false } = {}) {
  const M = metros(EC), g = new THREE.Group(), pieza = new THREE.Group(), vivos = new THREE.Group(), gente_ = new THREE.Group(), { bx, cil, esf } = herr(K, M);
  const X0 = -5.5, X1 = 5.5, Z0 = -4.5, Z1 = 4.5, e = 0.6, Y0 = 0.3, H = 4.4, YC = Y0 + 0.9, TOP = Y0 + H;
  const xi0 = X0 + e, xi1 = X1 - e, zi0 = Z0 + e, zi1 = Z1 - e;
  const tapa = (w, d, x, y, z) => bx(pieza, w + 0.01, 0.05, d + 0.01, x, y + 0.02, z, NL.corte, O(0.0015));
  // el zócalo de piedra sobre el que se asienta la sala, y los muros (el fondo y la izquierda enteros, los otros cortados)
  pieza.add(piedra(K, X1 - X0 + 0.2, Y0, Z1 - Z0 + 0.2, 0, Y0 / 2, 0, { tono: 'parda', esc: EC, gr: 0.002 }));
  pieza.add(piedra(K, X1 - X0, H, e, 0, Y0 + H / 2, Z0 + e / 2, { tono: 'arenisca', esc: EC }));
  pieza.add(piedra(K, e, H, Z1 - Z0 - e, X0 + e / 2, Y0 + H / 2, e / 2, { tono: 'arenisca', esc: EC }));
  pieza.add(piedra(K, X1 - X0 - e, 0.9, e, e / 2, Y0 + 0.45, Z1 - e / 2, { tono: 'arenisca', esc: EC }));
  pieza.add(piedra(K, e, 0.9, Z1 - Z0 - e, X1 - e / 2, Y0 + 0.45, e / 2, { tono: 'arenisca', esc: EC }));
  tapa(X1 - X0, e, 0, TOP, Z0 + e / 2); tapa(e, Z1 - Z0 - e, X0 + e / 2, TOP, e / 2); tapa(X1 - X0 - e, e, e / 2, YC, Z1 - e / 2); tapa(e, Z1 - Z0 - e, X1 - e / 2, YC, e / 2);
  // el enlucido de cal, el arrimadero pintado de verde gris y su moldura
  bx(pieza, xi1 - xi0, H, 0.04, (xi0 + xi1) / 2, Y0 + H / 2, zi0 + 0.02, NL.enlucido, O(0.0015));
  bx(pieza, 0.04, H, zi1 - zi0, xi0 + 0.02, Y0 + H / 2, (zi0 + zi1) / 2, NL.enlucido, O(0.0015));
  bx(pieza, xi1 - xi0, 0.9, 0.04, (xi0 + xi1) / 2, Y0 + 0.45, zi1 - 0.02, NL.enlucidoD, O(0.0012));
  bx(pieza, 0.04, 0.9, zi1 - zi0, xi1 - 0.02, Y0 + 0.45, (zi0 + zi1) / 2, NL.enlucidoD, O(0.0012));
  const ARR = '#7d8c7a', ARRL = '#9aa894';
  [[xi1 - xi0, (xi0 + xi1) / 2, zi0 + 0.05, 'z'], [zi1 - zi0, xi0 + 0.05, (zi0 + zi1) / 2, 'x'], [xi1 - xi0, (xi0 + xi1) / 2, zi1 - 0.05, 'z'], [zi1 - zi0, xi1 - 0.05, (zi0 + zi1) / 2, 'x']].forEach(([l, x, z, eje]) => {
    bx(pieza, eje === 'z' ? l : 0.05, 0.85, eje === 'z' ? 0.05 : l, x, Y0 + 0.43, z, ARR, O(0.001));
    bx(pieza, eje === 'z' ? l : 0.09, 0.06, eje === 'z' ? 0.09 : l, x, Y0 + 0.87, z, ARRL, O(0.0008));
  });
  // el piso de tablas y la alfombra trenzada redonda donde se sientan
  pon(pieza, K.malla(K.caja(r2(M(xi1 - xi0)), r2(M(0.06)), r2(M(zi1 - zi0))), matTablas(K, M(xi1 - xi0) * 0.6, M(zi1 - zi0) * 0.6, 'maderaL'), { grosor: 0.002, sombra: false }), M((xi0 + xi1) / 2), M(Y0 + 0.03), M((zi0 + zi1) / 2));
  const AL = { x: -2.3, z: -0.9 };
  ['#9a4a3a', '#c9a45a', '#5e6f52', '#b5704a'].forEach((c, i) => { const r = 1.7 - i * 0.38, a = K.malla(K.cilindro(r2(M(r)), r2(M(r)), r2(M(0.025)), 22), c, i ? { sinTinta: true, sombra: false } : { grosor: 0.001, sombra: false }); a.position.set(M(AL.x), M(Y0 + 0.07 + i * 0.004), M(AL.z)); pieza.add(a); });
  // LA VENTANA ALTA del fondo (la del secreto), con su derrame hondo y la repisa, y el banco debajo con la flauta
  const VA = { x: 1.6, y: Y0 + 2.75, w: 1.05, h: 1.15 };
  enCara(pieza, ventanaGuillotina(K, VA.w, VA.h, { esc: EC, dentro: true }), 'z', 1, zi0 + 0.05, VA.x, VA.y, EC);
  bx(pieza, VA.w + 0.4, 0.08, 0.28, VA.x, VA.y - 0.06, zi0 + 0.16, NL.maderaL, O(0.0008));
  const bnc = new THREE.Group(); bx(bnc, 2.4, 0.07, 0.42, 0, 0.45, 0, NL.madera, O(0.0008)); bx(bnc, 2.4, 0.05, 0.05, 0, 0.3, -0.15, NL.maderaD, { sinTinta: true });
  [-1, 1].forEach(s => [-1, 1].forEach(k => bx(bnc, 0.07, 0.45, 0.07, s * 1.05, 0.225, k * 0.15, NL.maderaD, O(0.0006))));
  bnc.position.set(M(VA.x), M(Y0 + 0.06), M(zi0 + 0.36)); pieza.add(bnc);
  const fl = flauta(K, M); fl.position.set(M(VA.x - 0.25), M(Y0 + 0.06 + 0.5 + 0.02), M(zi0 + 0.34)); fl.rotation.y = 0.12; vivos.add(fl); fl.userData.vivo = true;
  // el sombrero del maestro, al lado de la flauta
  const som = new THREE.Group(); cil(som, 0.2, 0.2, 0.02, 0, 0.01, 0, NL.pardoD, O(0.0006), 14); cil(som, 0.11, 0.12, 0.13, 0, 0.08, 0, NL.pardoD, O(0.0006), 12); cil(som, 0.122, 0.122, 0.025, 0, 0.04, 0, '#3a2a1e', { sinTinta: true }, 12);
  som.position.set(M(VA.x + 0.7), M(Y0 + 0.06 + 0.49), M(zi0 + 0.36)); pieza.add(som);
  // la ventana grande de la izquierda
  enCara(pieza, ventanaGuillotina(K, 1.15, 1.8, { esc: EC, dentro: true }), 'x', 1, xi0 + 0.05, -2.3, Y0 + 1.1, EC);
  // la chimenea de la izquierda, con su guardafuego de latón (para los más chicos)
  const CH = { z: 1.7 }, chi = new THREE.Group();
  bx(chi, 1.7, 1.25, 0.28, 0, 0.625, 0.14, NL.areniscaL, O(0.0012)); bx(chi, 1.0, 0.75, 0.06, 0, 0.42, 0.29, NL.hueco, { sinTinta: true });
  bx(chi, 1.95, 0.1, 0.4, 0, 1.3, 0.2, NL.areniscaL, O(0.001));
  bx(chi, 0.75, 0.22, 0.25, 0, 0.3, 0.33, NL.hierro, O(0.0008)); for (let i = 0; i < 5; i++) bx(chi, 0.03, 0.22, 0.02, -0.3 + i * 0.15, 0.3, 0.46, NL.hierroL, { sinTinta: true });
  for (let i = 0; i < 5; i++) { const c = K.malla(K.roca(r2(M(0.09)), i + 2), '#2b2420', { sinTinta: true }); c.position.set(M(-0.25 + i * 0.12), M(0.45), M(0.33)); chi.add(c); }
  if (!noche) for (let i = 0; i < 4; i++) { const b = K.malla(K.esfera(1, 0.4), basico(i % 2 ? '#ff9a3c' : '#ffcf6a'), { sinTinta: true, sombra: false }); b.scale.setScalar(M(0.06 + 0.02 * (i % 2))); b.position.set(M(-0.2 + i * 0.13), M(0.5 + 0.03 * (i % 2)), M(0.38)); chi.add(b); b.userData.brillo = true; }
  const guarda = K.malla(K.toro(r2(M(0.62)), r2(M(0.03)), Math.PI, 0.6), NL.laton, O(0.0006)); guarda.rotation.x = -Math.PI / 2; guarda.position.set(0, M(0.38), M(0.3)); chi.add(guarda);
  for (let i = 0; i <= 12; i++) { const a = i / 12 * Math.PI; cil(chi, 0.01, 0.01, 0.38, Math.cos(a) * 0.62, 0.19, 0.3 + Math.sin(a) * 0.62, NL.laton, { sinTinta: true }, 4); }
  [-0.6, 0.6].forEach(x => cil(chi, 0.06, 0.05, 0.22, x, 1.46, 0.2, NL.laton, O(0.0005), 8)); cil(chi, 0.1, 0.08, 0.2, 0, 1.45, 0.2, '#6c7f8f', O(0.0005), 10);   // los candeleros y el jarro del dintel
  enCara(pieza, chi, 'x', 1, xi0 + 0.05, CH.z, Y0 + 0.06, EC);
  // las láminas de los animales de la granja, y el estante de las cosas (conchas, piedras, un nido, piñas)
  const pone = (o, eje, c, u, y) => enCara(pieza, o, eje, 1, c, u, y, EC);
  pone(lamina(K, M, texLamina('horse'), 1.05, 0.85), 'z', zi0 + 0.06, -3.8, Y0 + 2.05);
  pone(lamina(K, M, texLamina('cow'), 1.05, 0.85), 'z', zi0 + 0.06, -1.6, Y0 + 2.05);
  pone(lamina(K, M, texLamina('hen'), 0.95, 0.78), 'z', zi0 + 0.06, 3.7, Y0 + 2.0);
  pone(lamina(K, M, texLamina('sheep'), 1.0, 0.8), 'x', xi0 + 0.06, 3.6, Y0 + 2.0);
  const est = new THREE.Group();
  bx(est, 1.8, 0.85, 0.42, 0, 0.425, 0, NL.madera, O(0.001)); bx(est, 1.9, 0.06, 0.48, 0, 0.88, 0.02, NL.maderaL, O(0.0008)); bx(est, 1.7, 0.03, 0.02, 0, 0.45, 0.215, NL.maderaD, { sinTinta: true });
  [[-0.7, '#f1e4d4', 0.07], [-0.5, '#e7b9a5', 0.06], [-0.3, '#c9c2b4', 0.08], [0.45, '#d8c9ad', 0.06], [0.62, '#f1e4d4', 0.05]].forEach(([x, c, r]) => esf(est, r, x, 0.93, 0.04, c, O(0.0005)));
  const nido = K.malla(K.toro(r2(M(0.1)), r2(M(0.045)), Math.PI * 2, 0.5), '#8a6a3e', O(0.0005)); nido.rotation.x = Math.PI / 2; nido.position.set(M(0.05), M(0.93), M(0.04)); est.add(nido);
  [-0.03, 0.06, 0.12].forEach((x, i) => esf(est, 0.03, x, 0.95, 0.02 + i * 0.02, '#c9d6d8', { sinTinta: true }));
  cil(est, 0.07, 0.09, 0.2, 0.25, 0.98, 0.0, '#7d6a8a', O(0.0005), 8);
  pone(est, 'z', zi0 + 0.05, -0.55, Y0 + 0.06);
  // el caballete con la lámina grande (el león) frente a la alfombra
  const cab = new THREE.Group();
  [[-0.35, 0.12], [0.35, 0.12], [0, -0.3]].forEach(([x, z]) => { const p = caja(K, r2(M(0.05)), r2(M(1.75)), r2(M(0.05)), NL.maderaL, O(0.0006)); p.position.set(M(x * 0.85), M(0.85), M(z * 0.6)); p.rotation.set(z < 0 ? -0.22 : 0.06, 0, -x * 0.2); cab.add(p); });
  bx(cab, 0.9, 0.05, 0.1, 0, 0.75, 0.12, NL.madera, O(0.0006));
  const lam = lamina(K, M, texLamina('lion'), 0.95, 0.78); lam.position.set(0, M(1.18), M(0.16)); lam.rotation.x = -0.08; cab.add(lam);
  cab.position.set(M(AL.x - 0.3), M(Y0 + 0.06), M(AL.z - 1.6)); cab.rotation.y = 0.15; pieza.add(cab);
  // la cesta de las cosas, en el suelo
  const CE = { x: -1.5, z: 2.2 }, ces = new THREE.Group();
  cil(ces, 0.3, 0.24, 0.22, 0, 0.11, 0, '#b48a52', O(0.0006), 12); const asa = K.malla(K.toro(r2(M(0.26)), r2(M(0.02)), Math.PI, 0.5), '#8a6a3e', { sinTinta: true }); asa.position.y = M(0.22); ces.add(asa);
  [['#f1e4d4', 0.07, -0.1, 0.05], ['#8a6a3e', 0.08, 0.1, -0.05], ['#c9c2b4', 0.06, 0.02, 0.12], ['#7a5a3a', 0.07, -0.05, -0.12]].forEach(([c, r, x, z]) => esf(ces, r, x, 0.25, z, c, O(0.0005)));
  [[0.45, 0.2, '#e7b9a5'], [-0.4, 0.3, '#c9c2b4'], [0.1, -0.5, '#6d5236']].forEach(([x, z, c]) => esf(ces, 0.06, x, 0.04, z, c, O(0.0005)));
  ces.position.set(M(CE.x), M(Y0 + 0.06), M(CE.z)); pieza.add(ces);
  // afuera: el suelo alrededor (prado de día, nieve de noche)
  const Ys = (w, d, x, z, sem) => {
    if (!noche) return g.add(suelo(K, w, d, x, z, { esc: EC, tipo: 'prado', flores: 2, semilla: sem }));
    const s = piso(K, M(w), M(d), M(x), M(z), { tipo: 'tierra', tonos: ['#eef1f5', '#e6eaf0', '#f4f6f9', '#dfe4ec'] }); s.traverse(o => { if (o.isMesh) o.userData.nieve = true; }); g.add(s);
  };
  Ys(X1 - X0 + 4.4, 2.2, 0, Z1 + 1.1, 1); Ys(2.2, Z1 - Z0, X1 + 1.1, 0, 2); Ys(X1 - X0 + 4.4, 2.2, 0, Z0 - 1.1, 3); Ys(2.2, Z1 - Z0, X0 - 1.1, 0, 4);
  if (noche) return { g, pieza, vivos, gente: gente_, VA, M, zi0, Y0, fl };
  // LA GENTE DE DÍA
  const P = (x, z, rot, op, s = 1) => { const o = gente(K, M(x), M(z), rot, op); o.position.y = M(Y0 + 0.06); if (s !== 1) o.scale.setScalar(s); gente_.add(o); return o; };
  const PEQ = 0.8;   // los párvulos, de 2 a 6 años: un poco más chicos que los niños del juego
  const mira = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
  // el corro de la lámina: la ayudante de pie junto al caballete y siete chicos sentados en la alfombra
  const ay = { x: AL.x + 0.65, z: AL.z - 1.5 }; P(ay.x, ay.z, mira(ay.x, ay.z, AL.x, AL.z + 0.4), { tipo: 'obrera', semilla: 4, pose: 'narrar' });
  for (let i = 0; i < 7; i++) { const a = -1.15 + i * 0.38, x = AL.x + Math.sin(a) * 1.2, z = AL.z + 0.15 + Math.cos(a) * 1.0; P(x, z, mira(x, z, AL.x - 0.3, AL.z - 1.5), { tipo: i % 2 ? 'nina' : 'nino', semilla: 60 + i, pose: 'suelo' }, PEQ); }
  // el corro de la cesta: cuatro chicos alrededor; uno levanta una concha
  [[0.75, 0.1], [-0.7, 0.25], [0.1, 0.7], [0.05, -0.65]].forEach(([dx, dz], i) => { const x = CE.x + dx, z = CE.z + dz, o = P(x, z, mira(x, z, CE.x, CE.z), { tipo: i % 2 ? 'nino' : 'nina', semilla: 70 + i, pose: 'suelo' }, PEQ);
    if (i === 0) { const c = K.malla(K.esfera(0.06, 0.5), '#e7b9a5', O(0.004)); c.scale.set(1, 0.6, 1.3); o.userData.persona.sostener(c, 'D').position.set(0, -0.05, 0); } });
  // LA RONDA: seis chicos de la mano giran alrededor del maestro, que da palmas y canta; su flauta quedó en el banco
  const RO = { x: 2.0, z: 1.1, r: 1.25 }, ronda = [];
  P(RO.x, RO.z, mira(RO.x, RO.z, 6, 5), { tipo: 'maestro', pose: 'nlPalmas' });
  for (let i = 0; i < 6; i++) { const o = P(0, 0, 0, { tipo: i % 2 ? 'nina' : 'nino', semilla: 80 + i, pose: 'bailar', e: { estilo: 2 } }, PEQ); o.userData.a0 = i / 6 * Math.PI * 2; ronda.push(o); }
  // y uno que se distrajo con la gallina de la lámina
  P(3.3, -2.6, Math.PI + 0.3, { tipo: 'nino', semilla: 91, pose: 'quieto' }, PEQ);
  const mover = t => ronda.forEach(o => { const a = o.userData.a0 + t * 0.32, x = RO.x + Math.sin(a) * RO.r, z = RO.z + Math.cos(a) * RO.r; o.position.x = M(x); o.position.z = M(z); o.rotation.y = mira(x, z, RO.x, RO.z); });
  mover(0); gente_.userData.animar = t => mover(t);
  return { g, pieza, vivos, gente: gente_ };
}

/* LA NOCHE DE INVIERNO: la misma sala vacía; todo en el azul de la luna, salvo la luz dorada y tenue que entra por la
   ventana alta y cae sobre el banco de la flauta, con sus motas que flotan */
export function secreto(K) {
  const S = parvulos(K, { noche: true }), { M, VA, zi0, Y0, fl } = S, brillos = new THREE.Group(); brillos.userData.vivo = true;
  fl.traverse(o => { if (o.isMesh && !o.userData.tinta) o.userData.brillo = true; });   // la flauta, tocada por la luz: no se tiñe
  const oro = (op, add = true) => basico('#ffd98a', { transparent: true, depthWrite: false, opacity: op, ...(add ? { blending: THREE.AdditiveBlending } : {}) });
  // el vidrio de la ventana, encendido
  const vid = new THREE.Mesh(plano(M(VA.w), M(VA.h)), oro(0.85, false)); vid.position.set(M(VA.x), M(VA.y + VA.h / 2), M(zi0 + 0.17)); vid.userData.brillo = true; brillos.add(vid);
  // el haz: de la ventana al banco (un tronco de pirámide abierto)
  const yB = Y0 + 0.6, zB = zi0 + 0.9, a = [[VA.x - VA.w / 2, VA.y + VA.h, zi0 + 0.1], [VA.x + VA.w / 2, VA.y + VA.h, zi0 + 0.1], [VA.x + VA.w / 2, VA.y, zi0 + 0.1], [VA.x - VA.w / 2, VA.y, zi0 + 0.1]];
  const b = [[VA.x - 1.0, yB + 0.5, zB + 0.6], [VA.x + 1.0, yB + 0.5, zB + 0.6], [VA.x + 0.9, yB, zB - 0.2], [VA.x - 0.9, yB, zB - 0.2]];
  const pos = []; for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; [a[i], a[j], b[j], a[i], b[j], b[i]].forEach(([x, y, z]) => pos.push(M(x), M(y), M(z))); }
  const gh = new THREE.BufferGeometry(); gh.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); propia(gh);
  const haz = new THREE.Mesh(gh, oro(0.13)); haz.material.side = THREE.DoubleSide; haz.userData.brillo = true; brillos.add(haz);
  // el charco de luz sobre el banco y el piso, y el brillo de la flauta
  const halo = texHalo();
  const charco = new THREE.Mesh(plano(M(3.2), M(1.8)), basico('#ffd98a', { map: halo, transparent: true, depthWrite: false, opacity: 0.75, blending: THREE.AdditiveBlending }));
  charco.rotation.x = -Math.PI / 2; charco.position.set(M(VA.x - 0.1), M(Y0 + 0.62), M(zi0 + 0.45)); charco.userData.brillo = true; brillos.add(charco);
  const piso2 = charco.clone(); piso2.material = charco.material.clone(); piso2.material.opacity = 0.4; piso2.scale.set(1.2, 1.4, 1); piso2.position.set(M(VA.x - 0.2), M(Y0 + 0.1), M(zi0 + 1.6)); brillos.add(piso2);
  const aura = new THREE.Mesh(plano(M(1.1), M(0.5)), basico('#fff0c0', { map: halo, transparent: true, depthWrite: false, opacity: 0.9, blending: THREE.AdditiveBlending }));
  aura.position.copy(fl.position); aura.position.y += M(0.04); aura.rotation.x = -Math.PI / 2; aura.userData.brillo = true; brillos.add(aura);
  // las motas de polvo que flotan en el haz
  const N = 26, motas = new THREE.InstancedMesh(K.esfera(1, 0.3), basico('#ffe9b0', { transparent: true, opacity: 0.9, depthWrite: false, blending: THREE.AdditiveBlending }), N), o3 = new THREE.Object3D();
  motas.userData.brillo = true; brillos.add(motas);
  brillos.userData.animar = t => {
    const pulso = 0.8 + 0.2 * Math.sin(t * 0.9) + 0.05 * Math.sin(t * 2.3);
    vid.material.opacity = 0.7 * pulso + 0.15; haz.material.opacity = 0.11 * pulso; charco.material.opacity = 0.7 * pulso; piso2.material.opacity = 0.35 * pulso; aura.material.opacity = 0.75 + 0.25 * Math.sin(t * 1.7);
    for (let i = 0; i < N; i++) {
      const f = ((t * 0.05 + h3(i, 1)) % 1), x = VA.x + (h3(i, 2) - 0.5) * (VA.w + f * 1.6) + 0.12 * Math.sin(t * 0.7 + i), y = VA.y + VA.h * 0.6 - f * (VA.y + VA.h * 0.6 - yB - 0.2), z = zi0 + 0.2 + f * 0.9 + 0.08 * Math.cos(t * 0.6 + i * 2);
      o3.position.set(M(x), M(y), M(z)); o3.scale.setScalar(M(0.022 + 0.014 * h3(i, 4)) * Math.min(1, f * 6, (1 - f) * 6)); o3.updateMatrix(); motas.setMatrixAt(i, o3.matrix);
    }
    motas.instanceMatrix.needsUpdate = true;
  };
  brillos.userData.animar(0);
  S.vivos.add(brillos);
  return S;
}
/* la noche: cambia cada material de la pieza por una copia teñida del azul de la luna (la nieve, menos oscura); deja la
   tinta y lo que brilla */
export function anochecer(raiz) {
  const tinte = new THREE.Color('#5a6894').multiplyScalar(0.55), tinteN = new THREE.Color('#9fb0d6').multiplyScalar(0.8), cache = new Map();
  raiz.traverse(o => {
    if (!o.isMesh || o.userData.brillo || o.userData.tinta) return;
    const m = o.material; if (!m || Array.isArray(m) || m.isShaderMaterial || !m.color) return;
    const k = m.uuid + (o.userData.nieve ? 'n' : ''); let n = cache.get(k);
    if (!n) { n = m.clone(); n.color = m.color.clone().multiply(o.userData.nieve ? tinteN : tinte); cache.set(k, n); }
    o.material = n;
  });
}
/* el cielo de fondo de la tarjeta de noche: se pone la primera vez que se anima (después de que la hoja midió el
   encuadre, así no lo agranda), lejos detrás de la pieza y de frente a la cámara de la hoja */
const DIR_HOJA = new THREE.Vector3(Math.cos(Math.PI / 6) * Math.SQRT1_2, 0.5, Math.cos(Math.PI / 6) * Math.SQRT1_2);
export function cieloDeFondo(grupo) {
  const c = new THREE.Box3().setFromObject(grupo).getCenter(new THREE.Vector3());
  const m = new THREE.Mesh(plano(400, 400), basico('#ffffff', { map: texCielo(), depthWrite: false }));
  m.position.copy(c).addScaledVector(DIR_HOJA, -45); m.lookAt(c.clone().add(DIR_HOJA)); m.renderOrder = -10; m.castShadow = m.receiveShadow = false; m.userData.brillo = true;
  grupo.add(m);
}

/* ---------- las tres opciones (y el secreto) ---------- */
export function opciones(K) {
  const A = institute(K), B = sala(K), C = parvulos(K), N = secreto(K);
  const arma = ({ g, vivos, gente: gg, pieza }) => { fundir(K, g, 0.01); fundir(K, pieza, 0.01); const r = new THREE.Group(); r.add(pieza, g, vivos, gg); return r; };
  const gA = arma(A), gB = arma(B), gC = arma(C), gN = arma(N);
  anochecer(gN);
  const vivo = grupo => (t, dt) => animarTodo(grupo, t, dt);
  let conCielo = false;
  const vivoN = (t, dt) => { if (!conCielo) { conCielo = true; cieloDeFondo(gN); } animarTodo(gN, t, dt); };
  return [
    { g: gA, pieza: A.pieza, anim: vivo(gA),
      nombre: 'El Institute por fuera, con la marcha en la explanada',
      texto: 'A 2 m por baldosa, el edificio entero y cerrado: el Institute for the Formation of Character tal como abrió el 1 de enero de 1816, clásico, de arenisca en sillares, con sus 3 pisos y 10 vanos de ventanas de guillotina (las del piso noble, más altas: detrás está la sala grande), las esquinas en sillares alternados, las impostas, la cornisa y el techo a cuatro aguas de pizarra con sus chimeneas. El cuerpo central de 3 vanos sale adelante con su frontón y su óculo; abajo, la puerta con su luneto de vidrio y la escalinata, donde Owen le explica la casa a un visitante. Delante, en la explanada de grava cerrada por el muro bajo y el portón, el maestro toca la flauta y detrás marchan de dos en dos los niños de túnica blanca de algodón, dando la vuelta; dos madres miran desde el borde.',
      nota: 'Firme (HES LB37049): la fecha de apertura, los 3 pisos (4 atrás, por la pendiente: no se ve desde aquí), los 10 vanos, el techo a cuatro aguas, el cuerpo central de 3 vanos con frontón; la marcha al son de la flauta de James Buchanan. Estimado: las medidas (unos 34 por 13 m), el alto de cada piso, las chimeneas, la puerta, el muro y la explanada. Con 10 vanos, un cuerpo central de 3 no puede quedar al medio: aquí va corrido medio vano. La túnica blanca viene de una fuente secundaria.',
      motor: 'En el juego: el Institute es el saber 4 y esta es su pieza en el tablero (a 8 m por baldosa mide unas 4 × 1,6 baldosas), por etapas: el edificio en obra, cerrado, con la explanada y, al dominarlo, con las velas de la escuela de noche en el piso noble (velas, no gas). Los niños que el modal #jornada manda a la escuela salen en fila detrás del maestro, dan la vuelta a la explanada y entran por la puerta.' },
    { g: gB, pieza: B.pieza, anim: vivo(gB),
      nombre: 'El Institute abierto: la sala grande con su galería',
      texto: 'A 2 m por baldosa, un tramo del Institute abierto como maqueta: la planta baja cerrada (sus sillares, sus ventanas y la puerta) y, arriba, la sala de conferencias y de baile a la vista, cortada a 0,9 m sobre el piso. Al fondo corre la galería sobre sus columnas de hierro fundido, con la baranda de balaustres, desde donde miran Owen y un visitante; en sus bancos, dos obreras. En el centro, la clase de baile: cuatro parejas de niños de túnica blanca bailan una cuadrilla, cada pareja girando y las cuatro dando la vuelta al cuadro, al son del violín del maestro de baile; los que esperan su turno, sentados en el banco de la pared. En los muros enlucidos, sobre el arrimadero de madera: el mapa del mundo en dos hemisferios con sus varillas, las láminas grandes del elefante, el león, el camello y el tigre, los candeleros con sus velas y las ventanas altas.',
      nota: 'Firme (HES LB37049): la sala de conferencias y de baile con su galería sobre columnas de hierro fundido; las clases diarias de baile y de canto; los miles de visitantes que llegaban a ver la escuela. Tradición no confirmada: los mapas grandes y las láminas de animales colgados (se repite mucho y sale en la acuarela de G. Hunt de 1825, pero no está documentado para 1816-1820). Estimado: que la sala esté en el primer piso, sus medidas, la galería solo en el muro del fondo, el violín y los bancos. Nada de pupitres en fila ni pizarras: la sala está vacía para bailar, que es justamente lo contrario de una escuela de Lancaster.',
      motor: 'En el juego: es la vista que se abre al tocar el Institute (como la hilandería abierta de los molinos o el patio del castillo de Yverdon): cada niño que el modal #jornada mandó a la escuela está en la sala, bailando, cantando o mirando el mapa; cuando llega un visitante, aparece en la galería. Con el saber 4 dominado, de noche, la sala se llena de los que trabajan de día.' },
    { g: gC, pieza: C.pieza, anim: vivo(gC), reco: true,
      nombre: 'La sala de párvulos, abierta y a escala de niño',
      texto: 'A 1,9 m por baldosa, más cerca, para que los de 2 a 6 años se vean: la sala de párvulos de la escuela abierta como maqueta, con el muro del fondo y el de la izquierda enteros. En la alfombra trenzada, siete chicos sentados en el suelo miran la lámina del león en el caballete mientras la ayudante les cuenta; junto a la cesta de las cosas (conchas, piedras, piñas), otros cuatro las dan vuelta y uno levanta una concha; a la derecha, seis de la mano giran en ronda alrededor del maestro tejedor, que da palmas y canta. Su flauta y su sombrero quedaron en el banco, bajo la ventana alta del fondo. En los muros, las láminas del caballo, la vaca, la gallina y la oveja; el estante con un nido y las conchas; la chimenea con su guardafuego de latón para los más chicos.',
      nota: 'Firme: la sala de párvulos de Owen (1816-1817) para los de 2 a 6 años, con canto, baile, marcha, relatos y conversación con láminas y objetos, y sin libros ni castigos; James Buchanan, el tejedor de la flauta, su primer maestro. Estimado: la sala, sus medidas, la chimenea, la ayudante y cada objeto; las láminas, como en B, son tradición no confirmada. Aquí nadie está en fila ni con pizarra: los chicos se sientan en el suelo, en corro. La ventana alta y el banco de la flauta quedan preparados para el secreto (la cuarta tarjeta).',
      motor: 'En el juego: la sala de párvulos es el saber 3; es la vista que se abre al tocar la escuela, con cada menor que el modal #jornada mandó a la escuela en uno de los corros (la lámina, la cesta, la ronda), y cuantos más chicos, más corros. Y es la sala del secreto: una noche de invierno, vacía, la flauta sobre el banco y la luz tenue en la ventana alta.' },
    { g: gN, pieza: N.pieza, anim: vivoN, etq: 'El secreto · C de noche',
      nombre: 'La misma sala, vacía, una noche de invierno',
      texto: 'No es una opción: es cómo se hallaría el secreto si eliges C. La sala de párvulos vacía, de noche, con la nieve afuera y todo en el azul de la luna; solo la ventana alta tiene una luz dorada y tenue, que cae en un haz con motas sobre el banco donde quedó la flauta del maestro. Al tocarla, la tarjeta de pergamino.',
      nota: 'El secreto (docs/era18-plan.md): el movimiento de las escuelas de párvulos que salió de New Lanark lo llevaron por Inglaterra lectores de Emanuel Swedenborg: Samuel Wilderspin se crió en la Nueva Iglesia, y de Buchanan se dice que también lo leía. Es una tesis de historiadores (Stewart y McCann, 1967; McCann y Young, 1982), no un documento: la tarjeta lo dice así, lo que algunos creen que latía detrás. No toca el balance y va al gabinete del museo.',
      motor: 'En el juego: aparece en invierno, de noche, cuando la sala de párvulos está construida: la ventana alta brilla, al tocar la flauta hay destello y campanas y se abre el #secreto con su pergamino.' },
  ];
}
