/* ============================================================
   santiniketan/maquetas · lo que se abre al tocar y el secreto (Santiniketan, época id 11, la escuela de Tagore, hacia 1922-1925)
   docs/era11-santiniketan-plan.md («El lugar», «El secreto»); la hoja de etapas: juego3d/bocetos/santiniketan-etapas.html.
   - temploAbierto(K, { encendido }): el Upasana Griha abierto EN SU SITIO, en el mismo marco que templo() de templo.js (el plinto
     centrado en el origen, la Chhatimtala en +x, el frente a +z, sin escalar): la época lo pone donde va el héroe
     (MAQUETAS.templo de piezas.js, sobre la meseta) y oculta el templo cerrado. Sin techo y sin las fachadas del frente y de la
     derecha (las de la cámara): se ve el piso de mármol, las fachadas del fondo y de la izquierda con sus vidrios por dentro, los
     charcos de luz de colores que dejan en el piso y las esteras de la oración del miércoles en filas. Adentro, nada más: ni
     imágenes ni altares (lo firme de las fuentes). Trae su propia Chhatimtala (la de templo.js no se exporta), igual en medidas.
     userData.sitios: las esteras (dónde se sienta la gente, en el marco de la maqueta), userData.anim(t).
   - salaArte(K): la clase de Kala Bhavana abierta (el taller de Nandalal Bose, 1919), en el marco de kalaBhavana() de casas.js
     (centrado, frente a +z, sin escalar): el piso de barro apisonado bajo el galpón sin techo, el muro del fondo con su mural de
     figuras santal (estimado, a la manera de los relieves de Kala Bhavana), las tablas bajas donde se pinta sentado en el suelo
     con sus hojas, los cuencos de color y los pinceles, el bastidor del batik con su cera, el torno con una vasija y las
     esculturas de barro secándose. userData.sitios: los puestos de los alumnos y el del maestro.
   - baulSecreto(K): EL SECRETO: el baul sentado en su estera con la ektara junto a un fuego chico (sin luz puntual: un halo que
     suma, para no cambiar el número de luces de la escena). Va en BAUL de lugares.js, bajo el mango del borde derecho.
     userData.actualizar(t, ve, hallado): aparece y se va suave (ve: baulVisibleSn()); userData.toque: el punto que se toca (la
     ektara, en el marco de la pieza: { x, y, z }); userData.destello(t): el brillo del hallazgo.
   Cada maqueta devuelve un THREE.Group; lo que no se mueve ya va fundido.
   ============================================================ */
import * as THREE from 'three';
import { SN, pon, propia, r2, O, h3, fundir, textura, celosia, matVidrio, laminaVanos, matMarmol, estera, arbol, gente } from './comun.js';
import { M as MT } from './templo.js';
import { baul as baulHoja, fogata } from './feria.js';
import { opacidad } from '../kit.js';

const PI = Math.PI;
const bx = (g, K, w, h, d, c, x, y, z, o = O(0.002)) => pon(g, K.malla(K.caja(r2(w), r2(h), r2(d)), c, o), x, y, z);
function animador(obj) { let l = null; return t => { if (!l) { l = []; obj.traverse(o => { if (o.userData.animar) l.push(o); }); } for (const o of l) o.userData.animar(t); }; }

/* ============================================================
   EL TEMPLO ABIERTO
   ============================================================ */
/* la luz de colores que los vidrios dejan en el piso: una fila de arcos de color, borrosa (se suma, no tapa) */
const texCharcos = () => textura('sn-mq-charcos', 256, 64, (g, w, h) => {
  g.clearRect(0, 0, w, h);
  const col = ['255,90,90', '255,190,80', '90,140,255', '110,210,130', '190,120,255', '255,200,90', '255,110,110'];
  for (let i = 0; i < 7; i++) {
    const cx = (i + 0.5) * w / 7, gr = g.createRadialGradient(cx, h * 0.55, 2, cx, h * 0.55, w / 12);
    gr.addColorStop(0, `rgba(${col[i]},0.85)`); gr.addColorStop(0.6, `rgba(${col[i]},0.35)`); gr.addColorStop(1, `rgba(${col[i]},0)`);
    g.fillStyle = gr; g.fillRect(cx - w / 12, 0, w / 6, h);
  }
});
/* una fachada vista desde adentro: la lámina blanca con sus vanos y el vidrio detrás (la misma de templo.js, rehecha) */
function fachadaDentro(K, L, n, { encendido }) {
  const g = new THREE.Group(), H = MT.sala.h;
  const lam = K.malla(laminaVanos(L, H, n, { abre: 0.74, base: 0.11, techo: 0.07, prof: 0.03 }), SN.blanco, O(0.003)); lam.position.set(0, H / 2, 0); g.add(lam);
  const geo = propia(new THREE.PlaneGeometry(L, H)), uv = geo.getAttribute('uv');
  for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * n);
  const vid = new THREE.Mesh(geo, matVidrio(K, { encendido })); vid.position.set(0, H / 2, -0.03); g.add(vid);
  for (let i = 1; i < n; i++) { const x = -L / 2 + L * i / n; bx(g, K, 0.045, H, 0.035, SN.blancoL, x, H / 2, 0.025, O(0.002)); }
  bx(g, K, L, 0.05, 0.05, SN.blancoD, 0, 0.025, 0.02);
  bx(g, K, L + 0.06, 0.09, 0.07, SN.blanco, 0, H - 0.045, 0.025, O(0.0025));
  return g;
}
/* la fachada cortada (las de la cámara): el zócalo y los muñones de las pilastras, para que se lea el corte */
function fachadaCortada(K, L, n) {
  const g = new THREE.Group();
  bx(g, K, L, 0.07, 0.05, SN.blancoD, 0, 0.035, 0.02);
  for (let i = 0; i <= n; i++) { const x = -L / 2 + L * i / n; bx(g, K, 0.05, 0.16 + h3(i, n, 3) * 0.06, 0.04, SN.blancoL, x, 0.09, 0.025, O(0.0015)); }
  return g;
}
/* LA CHHATIMTALA (la misma de templo.js, en sus medidas: la plataforma, el asiento de mármol, la baranda, el portón y los dos chhatim) */
export function chhatimtala(K, { semilla = 4, flor = false } = {}) {
  const g = new THREE.Group(), T = MT.chhatimtala, w = T.w, d = T.d;
  bx(g, K, w + 0.1, 0.05, d + 0.1, SN.blancoS, 0, 0.025, 0, O(0.003));
  bx(g, K, w, 0.07, d, SN.blancoD, 0, 0.085, 0, O(0.003));
  bx(g, K, 0.82, 0.06, 0.52, SN.marmolS, 0.05, 0.15, -0.05);
  pon(g, K.malla(K.caja(0.7, 0.1, 0.42), matMarmol(K, 0.7, 0.1), O(0.0025)), 0.05, 0.23, -0.05);
  const C = celosia(), y0 = 0.12, hb = 0.3, ax = w / 2 - 0.04, az = d / 2 - 0.04;
  const tramo = (a, b) => {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / 0.22));
    C.barra([a[0], y0 + hb, a[1]], [b[0], y0 + hb, b[1]], 0.02, SN.blanco).barra([a[0], y0 + hb * 0.45, a[1]], [b[0], y0 + hb * 0.45, b[1]], 0.014, SN.blancoD);
    for (let i = 0; i <= n; i++) { const f = i / n; C.barra([a[0] + (b[0] - a[0]) * f, y0, a[1] + (b[1] - a[1]) * f], [a[0] + (b[0] - a[0]) * f, y0 + hb + 0.03, a[1] + (b[1] - a[1]) * f], 0.022, SN.blanco); }
  };
  tramo([-ax, -az], [ax, -az]); tramo([-ax, az], [ax, az]); tramo([-ax, -az], [-ax, az]); tramo([ax, -az], [ax, -0.28]); tramo([ax, 0.28], [ax, az]);
  g.add(C.malla(K, { grosor: 0.0015 }));
  const px = w / 2 + 0.02;
  for (const s of [-1, 1]) { bx(g, K, 0.12, 0.72, 0.12, SN.blancoL, px, 0.48, s * 0.3, O(0.0025)); bx(g, K, 0.16, 0.05, 0.16, SN.blancoD, px, 0.865, s * 0.3); pon(g, K.malla(K.esfera(0.045, 0.5), SN.blancoL, O(0.0015)), px, 0.93, s * 0.3); }
  const arco = K.malla(K.toro(0.3, 0.035, PI, 0.6), SN.blanco, O(0.002)); arco.position.set(px, 0.84, 0); arco.rotation.y = PI / 2; g.add(arco);
  bx(g, K, 0.025, 0.11, 0.3, '#5a463a', px + 0.01, 0.98, 0, O(0.0012));
  const a1 = arbol(K, 'chhatim', 'grande', { semilla, flor }); a1.position.set(-0.52, 0.12, 0.28); g.add(a1);
  const a2 = arbol(K, 'chhatim', 'grande', { semilla: semilla + 5, escala: 0.88, flor }); a2.position.set(0.58, 0.12, -0.48); g.add(a2);
  return g;
}
/* las esteras de la oración: filas mirando al fondo de la sala, con el pasillo del medio libre (en el marco de la maqueta) */
export const SITIOS_TEMPLO = (() => {
  const P = MT.plinto, l = [];
  for (let f = 0; f < 3; f++) for (const x of [-1.35, -0.95, -0.55, 0.55, 0.95, 1.35]) l.push({ x, z: -0.55 + f * 0.48, alto: P.h + 0.02, mira: [x * 0.4, -1.4], sentado: true, asiento: 0 });
  return l;
})();
export function temploAbierto(K, { encendido = false } = {}) {
  const g = new THREE.Group(), solido = new THREE.Group(), vivos = new THREE.Group(), P = MT.plinto, S = MT.sala;
  // el plinto de mármol con sus escalinatas (las de los cuatro lados) y el piso de la sala
  bx(solido, K, P.w + 0.12, 0.06, P.d + 0.12, SN.marmolS, 0, 0.03, 0, O(0.003));
  pon(solido, K.malla(K.caja(P.w, 0.22, P.d), matMarmol(K, P.w, 0.22), O(0.004)), 0, 0.17, 0);
  bx(solido, K, P.w + 0.08, 0.04, P.d + 0.08, SN.marmolL, 0, P.h - 0.02, 0, O(0.003));
  pon(solido, K.malla(K.caja(S.w - 0.06, 0.012, S.d - 0.06), matMarmol(K, S.w, S.d), { sinTinta: true, sombra: false }), 0, P.h + 0.006, 0);
  const escalera = (ancho, giro, dist) => {
    const e = new THREE.Group();
    for (let k = 0; k < 3; k++) { const y = 0.08 * (k + 1), prof = (3 - k) * 0.11; bx(e, K, ancho, y, prof, k % 2 ? SN.marmolL : SN.marmol, 0, y / 2, prof / 2, O(0.0025)); }
    e.rotation.y = giro; e.position.set(Math.sin(giro) * dist, 0, Math.cos(giro) * dist); solido.add(e);
  };
  escalera(1.2, 0, P.d / 2); escalera(1.2, PI, P.d / 2); escalera(0.9, PI / 2, P.w / 2); escalera(0.9, -PI / 2, P.w / 2);
  // la sala: el fondo y la izquierda enteros (vistos desde adentro), el frente y la derecha cortados
  const sala = new THREE.Group(); sala.position.y = P.h; solido.add(sala);
  const pone = (f, x, z, giro) => { f.position.set(x, 0, z); f.rotation.y = giro; sala.add(f); };
  pone(fachadaDentro(K, S.w, S.frente, { encendido }), 0, -S.d / 2 + 0.035, 0);
  pone(fachadaDentro(K, S.d, S.costado, { encendido }), -S.w / 2 + 0.035, 0, PI / 2);
  pone(fachadaCortada(K, S.w, S.frente), 0, S.d / 2, 0);
  pone(fachadaCortada(K, S.d, S.costado), S.w / 2, 0, PI / 2);
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1]]) bx(sala, K, 0.11, S.h + 0.02, 0.11, SN.blancoL, sx * S.w / 2, (S.h + 0.02) / 2, sz * S.d / 2, O(0.0025));
  bx(sala, K, 0.11, 0.3, 0.11, SN.blancoL, S.w / 2, 0.15, S.d / 2, O(0.0025));
  // el friso de arriba, solo sobre lo que queda en pie (el fondo y la izquierda)
  bx(solido, K, S.w + 0.08, 0.1, 0.1, SN.blanco, 0, P.h + S.h + 0.05, -S.d / 2, O(0.003));
  bx(solido, K, 0.1, 0.1, S.d + 0.08, SN.blanco, -S.w / 2, P.h + S.h + 0.05, 0, O(0.003));
  // las esteras
  for (const s of SITIOS_TEMPLO) { const e = estera(K, { w: 0.32, d: 0.26, color: (s.x * 7 + s.z * 3) % 2 > 0.5 ? SN.estera : '#cdb06e' }); e.position.set(s.x, s.alto - 0.006, s.z); solido.add(e); }
  // la Chhatimtala, en su sitio
  const ch = chhatimtala(K); ch.position.set(MT.chhatimtala.x, 0, MT.chhatimtala.z); solido.add(ch);
  fundir(K, solido, 0.005);
  // los charcos de luz de colores que dejan los vidrios en el piso (se suman: no tapan a la gente)
  const mat = new THREE.MeshBasicMaterial({ map: texCharcos(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: encendido ? 0.75 : 0.5 });
  const c1 = new THREE.Mesh(propia(new THREE.PlaneGeometry(S.w - 0.2, 0.7)), mat); c1.rotation.x = -PI / 2; c1.position.set(0, P.h + 0.014, -S.d / 2 + 0.55); vivos.add(c1);
  const c2 = new THREE.Mesh(propia(new THREE.PlaneGeometry(S.d - 0.2, 0.55)), mat); c2.rotation.set(-PI / 2, 0, PI / 2); c2.position.set(-S.w / 2 + 0.45, P.h + 0.015, 0); vivos.add(c2);
  vivos.userData.vivo = true;
  g.add(solido, vivos);
  g.userData = { sitios: SITIOS_TEMPLO, anim: () => {}, alto: P.h + S.h + 0.1 };
  g.userData.ficha = { titulo: 'Adentro del templo de vidrio', texto: 'Nada de imágenes ni altares: el piso de mármol, los vidrios de colores y la gente sentada para la oración del miércoles.' };
  g.name = 'templo-abierto';
  return g;
}

/* ============================================================
   LA SALA DE ARTE DE KALA BHAVANA
   ============================================================ */
/* el mural del fondo: figuras santal que danzan de la mano, un árbol, un buey y la franja de motivos (estimado) */
const texMural = () => textura('sn-mq-mural', 256, 96, (g, w, h) => {
  g.fillStyle = '#e8d7b4'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#c98a52'; g.fillRect(0, h - 14, w, 14); g.fillStyle = '#7a4a2a';
  for (let x = 4; x < w; x += 16) { g.beginPath(); g.moveTo(x, h - 3); g.lineTo(x + 6, h - 11); g.lineTo(x + 12, h - 3); g.fill(); }
  g.strokeStyle = '#6b3a22'; g.lineWidth = 3; g.lineCap = 'round';
  for (let i = 0; i < 6; i++) {   // las bailarinas de la mano
    const x = 22 + i * 26, y = 52;
    g.fillStyle = i % 2 ? '#3d4f7a' : '#a8432e';
    g.beginPath(); g.arc(x, y - 22, 5, 0, PI * 2); g.fill();
    g.beginPath(); g.moveTo(x - 7, y + 18); g.lineTo(x, y - 14); g.lineTo(x + 7, y + 18); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(x - 13, y - 6); g.lineTo(x, y - 10); g.lineTo(x + 13, y - 6); g.stroke();
  }
  g.fillStyle = '#4f7a4f'; g.beginPath(); g.arc(204, 34, 20, 0, PI * 2); g.fill(); g.fillStyle = '#6b3a22'; g.fillRect(201, 40, 6, 32);
  g.fillStyle = '#8a6a4a'; g.beginPath(); g.ellipse(236, 62, 14, 8, 0, 0, PI * 2); g.fill(); g.fillRect(224, 62, 3, 14); g.fillRect(244, 62, 3, 14);
});
/* una hoja de papel pintada (para las tablas): un paisaje simple de colores */
const texHoja = () => textura('sn-mq-hoja', 32, 24, (g, w, h) => { g.fillStyle = '#f6efdc'; g.fillRect(0, 0, w, h); g.fillStyle = '#e9b844'; g.beginPath(); g.arc(24, 7, 4, 0, PI * 2); g.fill(); g.fillStyle = '#4f7a4f'; g.fillRect(3, 14, 26, 3); g.fillStyle = '#b8343a'; g.fillRect(6, 9, 4, 6); g.fillStyle = '#3d4f7a'; g.fillRect(14, 11, 6, 4); });
export const SITIOS_ARTE = (() => {
  const l = [];
  for (const [x, z] of [[-1.5, 0.15], [-0.85, 0.2], [-0.2, 0.15], [-1.2, 0.95], [-0.5, 1.0]]) l.push({ x, z: z + 0.3, mira: [x, z - 0.5], sentado: true, asiento: 0, puesto: 'tabla' });
  l.push({ x: 1.25, z: 1.3, mira: [1.25, 0.95], puesto: 'torno', sentado: true, asiento: 0.12 });
  l.push({ x: 0.75, z: 0.35, mira: [0.6, -0.4], puesto: 'batik' });
  l.push({ x: 0.2, z: -0.55, mira: [-0.8, 0.6], puesto: 'maestro' });
  return l;
})();
export function salaArte(K) {
  const g = new THREE.Group(), s = new THREE.Group();
  // el piso de barro apisonado, con su borde de ladrillo, y los postes del galpón sin techo
  bx(s, K, 4.4, 0.06, 3.0, SN.lateritaD, 0, 0.03, 0.2, O(0.003));
  bx(s, K, 4.2, 0.012, 2.8, '#d6a074', 0, 0.066, 0.2, { sinTinta: true, sombra: false });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) bx(s, K, 0.06, 0.9, 0.06, '#8a6a4a', sx * 2.1, 0.45, 0.2 + sz * 1.4, O(0.0015));
  bx(s, K, 4.3, 0.05, 0.06, '#6e5037', 0, 0.9, -1.2, O(0.0015));
  // el muro del fondo con el mural
  bx(s, K, 4.0, 0.95, 0.12, SN.blancoD, 0, 0.475, -1.2, O(0.003));
  const mu = new THREE.Mesh(propia(new THREE.PlaneGeometry(3.4, 0.75)), K.matMapa(texMural())); mu.position.set(0, 0.5, -1.135); s.add(mu);
  bx(s, K, 4.1, 0.05, 0.18, SN.blanco, 0, 0.97, -1.2);
  // las tablas bajas con sus hojas, los cuencos de color y los pinceles
  const hoja = K.matMapa(texHoja());
  for (const p of SITIOS_ARTE.filter(q => q.puesto === 'tabla')) {
    const tz = p.z - 0.32;
    bx(s, K, 0.42, 0.05, 0.3, '#8a6a4a', p.x, 0.09, tz, O(0.0015));
    const hj = new THREE.Mesh(propia(new THREE.PlaneGeometry(0.3, 0.22)), hoja); hj.rotation.x = -PI / 2; hj.position.set(p.x, 0.117, tz); s.add(hj);
    [SN.rojoSari, SN.basanti, SN.indigo].forEach((c, i) => { pon(s, K.malla(K.cilindro(0.03, 0.022, 0.025, 8), '#efe2c0', O(0.001)), p.x + 0.25, 0.08, tz - 0.1 + i * 0.08); pon(s, K.malla(K.cilindro(0.024, 0.024, 0.006, 8), c, { sinTinta: true }), p.x + 0.25, 0.095, tz - 0.1 + i * 0.08); });
    const pin = K.malla(K.cilindro(0.005, 0.005, 0.16, 4), '#6e5037', { sinTinta: true }); pin.rotation.z = PI / 2; pin.position.set(p.x - 0.05, 0.122, tz + 0.08); s.add(pin);
  }
  // el bastidor del batik: la tela tendida con su dibujo de cera y el cuenco de cera
  for (const x of [0.35, 1.15]) bx(s, K, 0.04, 0.75, 0.04, '#6e5037', x, 0.375, -0.45, O(0.0012));
  bx(s, K, 0.84, 0.035, 0.04, '#6e5037', 0.75, 0.74, -0.45, O(0.0012));
  bx(s, K, 0.72, 0.55, 0.012, SN.basanti, 0.75, 0.43, -0.45, { sinTinta: true });
  for (let i = 0; i < 5; i++) bx(s, K, 0.08, 0.08, 0.014, i % 2 ? SN.indigo : SN.rojoSari, 0.5 + i * 0.13, 0.43 + (i % 2) * 0.12 - 0.06, -0.445, { sinTinta: true });
  pon(s, K.malla(K.cilindro(0.06, 0.05, 0.08, 8), '#8a4a2a', O(0.0015)), 0.6, 0.1, -0.05);
  // el torno con su vasija y las esculturas de barro secándose
  pon(s, K.malla(K.cilindro(0.16, 0.16, 0.05, 14), '#6e5037', O(0.0015)), 1.25, 0.09, 0.95);
  pon(s, K.malla(K.esfera(0.09, 0.6), SN.ladrillo, O(0.0015)), 1.25, 0.18, 0.95);
  for (let i = 0; i < 4; i++) { const v = K.malla(K.esfera(0.07 + i * 0.012, 0.5), i % 2 ? SN.laterita : SN.ladrillo, O(0.0015)); v.scale.set(1, 1.25, 1); v.position.set(1.7 + (i % 2) * 0.2, 0.15, -0.6 + Math.floor(i / 2) * 0.32); s.add(v); }
  const busto = K.malla(K.capsula(0.07, 0.12, 0.6), '#b98a62', O(0.0015)); busto.position.set(-1.75, 0.22, -0.7); s.add(busto); pon(s, K.malla(K.esfera(0.06, 0.6), '#b98a62', O(0.0015)), -1.75, 0.38, -0.7);
  bx(s, K, 0.22, 0.12, 0.22, SN.blancoD, -1.75, 0.06, -0.7);
  fundir(K, s, 0.004);
  g.add(s);
  g.userData = { sitios: SITIOS_ARTE, anim: () => {}, alto: 1.0 };
  g.userData.ficha = { titulo: 'La clase de Kala Bhavana', texto: 'Con Nandalal Bose (desde 1919) se pinta sentado en el suelo, se tiñe con cera y se modela el barro: el arte se aprende haciendo.' };
  g.name = 'sala-arte';
  return g;
}

/* ============================================================
   EL SECRETO: el baul junto al fuego chico
   ============================================================ */
const texHalo = () => textura('sn-mq-halo', 64, 64, (q, w, h) => { const gr = q.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(255,200,120,0.9)'); gr.addColorStop(0.4, 'rgba(255,160,80,0.35)'); gr.addColorStop(1, 'rgba(255,140,60,0)'); q.fillStyle = gr; q.fillRect(0, 0, w, h); });
export function baulSecreto(K) {
  const g = new THREE.Group(), cuerpo = new THREE.Group(); g.add(cuerpo);
  const est = estera(K, { w: 0.7, d: 0.55, color: '#c9a45c' }); est.position.set(0, 0, 0.05); cuerpo.add(est);
  const b = baulHoja(K, 0, 0.05, PI / 4 + 0.15, { sentado: true }); cuerpo.add(b);
  const f = fogata(K, { luz: false }); f.position.set(0.55, 0, 0.42); cuerpo.add(f);
  // el resplandor del fuego en el suelo y en el aire (se suma: no hay luz puntual)
  const mat = new THREE.MeshBasicMaterial({ map: texHalo(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.7 });
  const charco = new THREE.Mesh(propia(new THREE.PlaneGeometry(2.0, 2.0)), mat); charco.rotation.x = -PI / 2; charco.position.set(0.4, 0.015, 0.35); cuerpo.add(charco);
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: texHalo(), color: '#ffcf8a', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.55 })); sp.scale.set(1.1, 1.1, 1); sp.position.set(0.55, 0.35, 0.42); cuerpo.add(sp);
  // el destello del hallazgo
  const des = new THREE.Sprite(new THREE.SpriteMaterial({ map: texHalo(), color: '#fff2cf', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 })); des.scale.set(2, 2, 1); des.position.set(-0.05, 0.55, 0.25); g.add(des);
  g.traverse(o => { o.userData.vivo = true; });
  const anim = animador(g), p = b.userData.persona;
  let alfa = 0, tPrev = null, tDes = -99;
  g.userData.toque = { x: -0.07, y: 0.45, z: 0.25 };
  g.userData.destello = t => { tDes = t; };
  g.userData.actualizar = (t, ve = true, hallado = false) => {
    const dt = tPrev === null ? 1 : Math.min(0.1, Math.max(0, t - tPrev)); tPrev = t;
    alfa += ((ve ? 1 : 0) - alfa) * Math.min(1, dt * 1.6);
    if (alfa < 0.01) { cuerpo.visible = false; } else {
      cuerpo.visible = true; opacidad(b, alfa);
      mat.opacity = 0.7 * alfa * (0.9 + 0.1 * Math.sin(t * 9)); sp.material.opacity = 0.55 * alfa * (0.85 + 0.15 * Math.sin(t * 13));
      f.scale.setScalar(Math.max(0.01, alfa));
      p.anim(t, { pose: 'baulSentado', dt });
      anim(t);
    }
    const d = t - tDes; des.material.opacity = d >= 0 && d < 1.6 ? Math.sin(Math.min(1, d / 1.6) * PI) * 0.9 : 0;
    g.userData.hallado = hallado;
  };
  g.userData.actualizar(0, false);
  g.userData.ficha = { titulo: 'Un fuego chico al borde de la feria', texto: 'Lejos de los puestos, alguien con ropa de retazos canta bajito. A su lado, una ektara de una sola cuerda.' };
  g.name = 'baul-secreto';
  return g;
}
