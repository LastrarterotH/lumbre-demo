/* ============================================================
   mit/comun
   Lo que comparten las piezas del MIT (época id 19, la computadora en el aula, 1967-1993, vista desde Cambridge,
   Massachusetts, a orillas del río Charles; docs/era19-plan.md). Aquí viven: la paleta (la caliza clara de los edificios de
   Bosworth y la cúpula gris verdosa, el césped del patio Killian, el ladrillo de Cambridge, el hormigón de los sesenta, el
   azul del Charles, los beiges y naranjas de las máquinas de los setenta y ochenta y el verde fósforo de las pantallas), sus
   texturas (la fachada con su grilla de ventanas, encendidas o no; el agua; la pantalla verde con texto o con la tortuga; la
   cinta de papel perforada), los EDIFICIOS paramétricos (el bloque de caliza con pilastras, el de ladrillo y el de hormigón;
   la columna jónica), los árboles de Nueva Inglaterra con su variante de otoño, el velero del Charles, el suelo y el río,
   LA GENTE (niños y niñas de los setenta y de los ochenta, estudiantes, investigadoras e investigadores, la maestra de
   escuela pública) y LAS MÁQUINAS: el teletipo, la terminal de pantalla verde, la microcomputadora de 8 bits con su monitor
   y su disquetera (genérica, sin marcas), los disquetes de 5¼ y de 3½, la cinta de papel perforada, el carro de la sala y
   LA TORTUGA en sus dos formas: la de piso (la cúpula transparente con ruedas, el lápiz y el cable; o la amarilla, la
   primera) y la de pantalla (el triángulo que deja trazo). Y el trazo que deja la tortuga: trazo(figura) lo calcula con
   una tortuga de verdad (AVANZA, GIRA, REPITE) y papelDibujo(K, figura) lo dibuja en el papel, con su avance.
   ESCALA: 1 = una baldosa; una persona mide ~0,9 y un niño ~0,6. El frente de cada pieza mira a +z.
   Reutiliza de conwy/comun.js: pon, caja, propia, textura, fundir, h3, r2, O, matRep, memoGeo, animarTodo, conSuelo, mirar
   y cinta; la gente sale de crearPersona (actores.js).
   ============================================================ */
import * as THREE from 'three';
import { pon, caja, propia, textura, fundir, h3, r2, O, matRep, memoGeo, animarTodo, conSuelo, mirar, cinta } from '../conwy/comun.js';
import { crearPersona } from '../actores.js';

export { pon, caja, propia, textura, fundir, h3, r2, O, matRep, memoGeo, animarTodo, conSuelo, mirar, cinta };

/* LA PALETA. La caliza de Bosworth es clara y apenas cálida; la cúpula, gris verdosa; el césped del patio, verde claro
   (nunca oliva); el ladrillo de Cambridge, rojo anaranjado con su junta clara; el Charles, azul. Las máquinas de los
   setenta son beige, crema y marrón con alguna tecla naranja; las pantallas, verde fósforo sobre negro verdoso. La ropa
   de los setenta: mostaza, naranja, marrón, verde oliva y el jean; la de los ochenta: turquesa, rosa, rojo, violeta. */
export const MI = {
  // la caliza y la cúpula
  caliza: '#e6dfd0', calizaL: '#f2ede3', calizaD: '#d2cab9', calizaS: '#b7ae9d', granito: '#aaa59b', granitoD: '#8f8a80',
  cupula: '#a9b6ad', cupulaL: '#c0cbc3', cupulaD: '#8c9a91', techo: '#9f9c94',
  // el ladrillo y el hormigón
  ladrillo: '#a85a42', ladrilloL: '#bd6c50', ladrilloD: '#874431', hormigon: '#cdc8bc', hormigonD: '#aaa598',
  // el césped, la grava, el asfalto
  cesped: '#9cc46c', cespedD: '#86b05a', pav: '#dcd6c8', asfalto: '#8e8e8c', tierra: '#a8916e', tierraD: '#8a7558',
  // el Charles
  rio: '#5a88ae', rioL: '#7ea6c6', rioD: '#3d6589', espuma: '#e6f0f6',
  // los árboles
  hoja: '#5f9a4c', hojaL: '#78b05e', hojaD: '#4b843f', tronco: '#6e5a48', troncoD: '#54453a',
  otA: '#d4552e', otB: '#e8a03a', otC: '#c23f2a', otD: '#ebc64a', otE: '#b7682e',
  // las máquinas
  beige: '#e2d7bd', beigeL: '#eee6d2', beigeD: '#c9bb98', crema: '#f0ead8', marron: '#7a5a3c', naranja: '#d9782f',
  tecla: '#3a3634', teclaL: '#5a5552', metal: '#7d8790', metalL: '#a5adb4', metalD: '#555d65', gris: '#9a9a96',
  fosforo: '#6cff8a', fosforoD: '#163a20', pantalla: '#0c160f', papel: '#f7f4ec', papelD: '#e4ded0', cinta: '#efe2a6',
  tinta: '#26338a', lapiz: '#c8392b', placa: '#2f7a46', amarillo: '#e9c23a', amarilloD: '#c9a028',
  // la ropa de los setenta y de los ochenta
  mostaza: '#c9a03a', naranja70: '#d0703a', marron70: '#8a5a3a', oliva: '#7a8040', jean: '#3e5a86', jeanL: '#5b78a6',
  pana: '#7a5e44', turquesa: '#36aaa8', rosa80: '#e2689a', rojo80: '#d23a3a', amarillo80: '#efc63a', violeta: '#7a5ab0',
  celeste: '#b8cfe2', blanco: '#f4f2ec', marino: '#2f3a55', grisPan: '#5d6068',
};
export const TONOS_CESPED = ['#9cc46c', '#a3c873', '#94bd66', '#a9cc7a', '#98c06a', '#a0c470'];
export const TONOS_OTONO = ['#a9bd6a', '#b2c272', '#a0b663', '#b8c47a', '#a6ba68'];
export const TONOS_PAV = ['#dcd6c8', '#d6d0c1', '#e1dbce', '#d9d3c5'];
export const TONOS_ASF = ['#8e8e8c', '#888886', '#939391', '#8a8a88'];

/* ---------- las texturas ---------- */
/* LA FACHADA: el paño del muro con su grilla de ventanas (cols × pisos), la banda de la cornisa arriba y el zócalo abajo.
   caliza: las juntas de la sillería y las pilastras entre las ventanas; ladrillo: el aparejo con su junta y el remate de
   caliza; hormigón: la grilla de losas y pilares. Con emis: el mapa de las ventanas encendidas (las cálidas y, una de cada
   tres, el verde de las pantallas), luz = la fracción encendida. alta: pisos más altos (la planta noble). */
const FONDO = { caliza: MI.caliza, ladrillo: MI.ladrillo, hormigon: MI.hormigon };
export function texFachada(tipo, cols, pisos, { luz = 0, semilla = 1, emis = false, alta = false } = {}) {
  const cw = 24, ph = alta ? 44 : 30, base = 14, att = 12, W = cols * cw, H = pisos * ph + base + att;
  const clave = `mi-fach-${tipo}-${cols}-${pisos}-${alta ? 'a' : 'b'}` + (emis ? `-e${luz}-${semilla}` : '');
  return textura(clave, W, H, g => {
    if (emis) { g.fillStyle = '#000'; g.fillRect(0, 0, W, H); }
    else {
      g.fillStyle = FONDO[tipo]; g.fillRect(0, 0, W, H);
      if (tipo === 'caliza') { g.fillStyle = 'rgba(120,105,80,0.11)'; for (let y = att; y < H - base; y += 6) g.fillRect(0, y, W, 1); }
      else if (tipo === 'ladrillo') {
        for (let y = att; y < H - base; y += 4) { g.fillStyle = 'rgba(235,220,200,0.22)'; g.fillRect(0, y, W, 1); for (let x = ((y / 4) % 2) * 6; x < W; x += 12) g.fillRect(x, y, 1, 4); }
        for (let i = 0; i < W * H / 90; i++) { g.fillStyle = h3(i, 1) > 0.5 ? 'rgba(200,120,85,0.35)' : 'rgba(110,50,35,0.3)'; g.fillRect(Math.floor(h3(i, 2) * W / 12) * 12 + 1, att + Math.floor(h3(i, 3) * (H - att - base) / 4) * 4 + 1, 11, 3); }
      } else { g.fillStyle = 'rgba(80,75,65,0.28)'; for (let f = 0; f <= pisos; f++) g.fillRect(0, att + f * ph - 2, W, 3); for (let c = 0; c <= cols; c++) g.fillRect(c * cw - 1, att, 2, pisos * ph); }
      g.fillStyle = tipo === 'ladrillo' ? MI.calizaD : 'rgba(255,255,255,0.4)'; g.fillRect(0, 0, W, att - 3);
      g.fillStyle = 'rgba(90,80,60,0.25)'; g.fillRect(0, att - 3, W, 2);
      g.fillStyle = tipo === 'ladrillo' ? MI.calizaS : 'rgba(90,80,60,0.22)'; g.fillRect(0, H - base, W, base);
      if (tipo === 'caliza') for (let c = 0; c <= cols; c++) { g.fillStyle = 'rgba(255,255,255,0.5)'; g.fillRect(c * cw - 2, att, 4, pisos * ph); g.fillStyle = 'rgba(90,75,55,0.2)'; g.fillRect(c * cw + 2, att, 1, pisos * ph); }
    }
    for (let f = 0; f < pisos; f++) for (let c = 0; c < cols; c++) {
      const x = c * cw + 6, y = att + f * ph + 5, w = cw - 12, h = ph - 10;
      if (emis) {
        if (h3(semilla, f * 31 + c, 7) < luz) { g.fillStyle = h3(c, f, semilla) < 0.33 ? '#8dffa6' : '#ffd88a'; g.fillRect(x, y, w, h); g.fillStyle = '#000'; g.fillRect(x + w / 2 - 0.5, y, 1, h); }
        continue;
      }
      g.fillStyle = '#4a5a68'; g.fillRect(x, y, w, h);
      g.fillStyle = 'rgba(200,220,235,0.35)'; g.fillRect(x + 1, y + 1, w - 2, 3);
      g.fillStyle = 'rgba(235,232,222,0.85)'; g.fillRect(x + w / 2 - 0.5, y, 1, h); g.fillRect(x, y + Math.round(h * 0.42), w, 1);
      g.fillStyle = 'rgba(255,255,255,0.55)'; g.fillRect(x - 1, y + h, w + 2, 2);
    }
  });
}
/* EL AGUA del Charles: el azul con las ondas claras y algún brillo */
export const texAgua = () => textura('mi-agua', 128, 128, (g, w, h) => {
  g.fillStyle = MI.rio; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 70; i++) { const x = h3(i, 1) * w, y = h3(i, 2) * h, L = 6 + h3(i, 3) * 14; g.strokeStyle = h3(i, 4) > 0.7 ? 'rgba(235,245,255,0.55)' : 'rgba(150,190,220,0.5)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + L / 2, y - 2, x + L, y); g.stroke(); }
}, { repetir: true });
/* LA CINTA DE PAPEL PERFORADA: la tira crema con la fila de agujeritos de arrastre y los agujeros del código */
export const texCinta = () => textura('mi-cinta', 128, 16, (g, w, h) => {
  g.fillStyle = MI.cinta; g.fillRect(0, 0, w, h);
  g.fillStyle = '#3a3226';
  for (let i = 0; i < 32; i++) { const x = i * 4 + 2; g.fillRect(x - 0.5, 7, 1, 1); for (let b = 0; b < 8; b++) if (h3(i, b, 5) > 0.55) { const y = b < 3 ? 2 + b * 1.6 : 9 + (b - 3) * 1.4; g.beginPath(); g.arc(x, y, 0.8, 0, 7); g.fill(); } }
}, { repetir: true });

/* ---------- LA TORTUGA QUE CALCULA EL TRAZO ----------
   Una tortuga de Logo de verdad: AVANZA, GIRADERECHA (rumbo en grados, 0 = arriba en el papel, crece a la derecha).
   trazo(figura) → los puntos [x, y] del camino, centrado y con su lado mayor = 1. Figuras: 'cuadrado' (REPITE 4 [AV 1
   GD 90]), 'estrella' (REPITE 5 [AV 1 GD 144]), 'casa' (de un trazo, sin repetir lados: la pared, el piso, la otra pared,
   el techo y los dos aleros), 'espiral' (cuadrada, cada lado más largo) y 'flor' (REPITE 12 [CUADRADO GD 30]). */
const PROG = {
  cuadrado: t => { for (let i = 0; i < 4; i++) { t.av(1); t.gd(90); } },
  estrella: t => { for (let i = 0; i < 5; i++) { t.av(1); t.gd(144); } },
  casa: t => { t.gd(180); t.av(1); t.gd(-90); t.av(1); t.gd(-90); t.av(1); t.gd(-90); t.av(1); t.gd(120); t.av(1); t.gd(120); t.av(1); },
  espiral: t => { for (let i = 1; i <= 16; i++) { t.av(i * 0.1); t.gd(90); } },
  flor: t => { for (let k = 0; k < 12; k++) { for (let i = 0; i < 4; i++) { t.av(1); t.gd(90); } t.gd(30); } },
};
export const FIGURAS = Object.keys(PROG);
export function trazo(figura = 'cuadrado') {
  const pts = [[0, 0]]; let x = 0, y = 0, rumbo = 0;
  const t = { av: d => { x += Math.sin(rumbo * Math.PI / 180) * d; y += Math.cos(rumbo * Math.PI / 180) * d; pts.push([x, y]); }, gd: a => { rumbo += a; } };
  (PROG[figura] || PROG.cuadrado)(t);
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), s = 1 / Math.max(x1 - x0, y1 - y0);
  return pts.map(([a, b]) => [(a - (x0 + x1) / 2) * s, (b - (y0 + y1) / 2) * s]);
}
/* el camino partido en tramos cortos (para dibujarlo de a poco): [{ a, b, rumbo }] en las unidades del papel */
function tramos(pts, w, d, paso) {
  const out = [];
  for (let i = 1; i < pts.length; i++) {
    const ax = pts[i - 1][0] * w, az = -pts[i - 1][1] * d, bx = pts[i][0] * w, bz = -pts[i][1] * d, L = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.ceil(L / paso));
    for (let k = 0; k < n; k++) out.push({ a: [ax + (bx - ax) * k / n, az + (bz - az) * k / n], b: [ax + (bx - ax) * (k + 1) / n, az + (bz - az) * (k + 1) / n], rumbo: Math.atan2(bx - ax, bz - az) });
  }
  return out;
}
/* LA PANTALLA VERDE: modo 'texto' (el procedimiento escrito: PARA CUADRADO / REPITE 4 [AVANZA 50 GIRADERECHA 90] / FIN,
   con el cursor) o 'tortuga' (el trazo de la figura y el triángulo de la tortuga en la punta, como en la pantalla de Logo).
   avance: cuánto del trazo va hecho (0..1). El texto no se lee a escala de juego: se ve como renglones. */
export const texPantalla = (modo = 'texto', figura = 'casa', avance = 1) => textura(`mi-pant-${modo}-${figura}-${avance}`, 160, 120, (g, w, h) => {
  const rg = g.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w * 0.7); rg.addColorStop(0, '#12301a'); rg.addColorStop(1, MI.pantalla);
  g.fillStyle = rg; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(0,0,0,0.25)'; for (let y = 0; y < h; y += 3) g.fillRect(0, y, w, 1);
  g.fillStyle = MI.fosforo; g.strokeStyle = MI.fosforo; g.shadowColor = MI.fosforo; g.shadowBlur = 4;
  if (modo === 'texto') {
    g.font = 'bold 13px Menlo, Courier, monospace'; g.textBaseline = 'top';
    ['PARA CUADRADO', ' REPITE 4 [AV 50', '   GD 90]', 'FIN', '', '? CUADRADO'].forEach((l, i) => g.fillText(l, 8, 8 + i * 17));
    g.fillRect(8, 8 + 6 * 17, 8, 13);
    return;
  }
  const P = trazo(figura), T = tramos(P, 1, 1, 0.02), n = Math.round(T.length * avance), s = Math.min(w, h) * 0.66, cx = w / 2, cy = h / 2;
  g.lineWidth = 2; g.beginPath();
  for (let i = 0; i < n; i++) { const { a, b } = T[i]; if (i === 0) g.moveTo(cx + a[0] * s, cy + a[1] * s); g.lineTo(cx + b[0] * s, cy + b[1] * s); }
  g.stroke();
  const u = T[Math.max(0, n - 1)], px = cx + u.b[0] * s, py = cy + u.b[1] * s, r = u.rumbo, L = 12;   // el triángulo: la punta mira hacia donde va
  const dx = Math.sin(r), dy = Math.cos(r);
  g.beginPath(); g.moveTo(px + dx * L, py + dy * L); g.lineTo(px - dx * L * 0.4 + dy * L * 0.55, py - dy * L * 0.4 - dx * L * 0.55); g.lineTo(px - dx * L * 0.4 - dy * L * 0.55, py - dy * L * 0.4 + dx * L * 0.55); g.closePath(); g.lineWidth = 1.6; g.stroke();
});

const MATS = new WeakMap();
function cache(K, clave, f) { let m = MATS.get(K); if (!m) MATS.set(K, m = new Map()); if (!m.has(clave)) m.set(clave, f()); return m.get(clave); }
/* la fachada como material: de día, solo el mapa; con luz, las ventanas encendidas brillan solas */
export const matFachada = (K, tipo, cols, pisos, { luz = 0, semilla = 1, alta = false } = {}) => cache(K, `fach${tipo}${cols}_${pisos}_${luz}_${semilla}_${alta}`, () => {
  const t = texFachada(tipo, cols, pisos, { alta });
  return luz > 0 ? K.matMapa(t, { emissive: '#ffffff', emissiveMap: texFachada(tipo, cols, pisos, { alta, emis: true, luz, semilla }), emissiveIntensity: 1 }) : K.matMapa(t);
});
/* la pantalla encendida: brilla sola (el verde fósforo); apagada, el vidrio gris verdoso */
export const matPantalla = (K, modo = 'texto', figura = 'casa', avance = 1, encendida = true) => cache(K, `pant${modo}${figura}${avance}${encendida}`, () => {
  if (!encendida) return K.mat('#2c3a33');
  const t = texPantalla(modo, figura, avance); return K.matMapa(t, { emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.9 });
});
/* un rectángulo con textura, mirando a +z */
export function lamina(K, mat, w, h) { const m = new THREE.Mesh(propia(new THREE.PlaneGeometry(w, h)), mat); m.receiveShadow = true; return m; }
/* lo que brilla de noche: un color emisivo */
export const brillo = (K, color = '#ffd88a', k = 0.9) => K.mat(color, { emissive: color, emissiveIntensity: k });
/* un tubo que sigue unos puntos (el cable de la tortuga, el cable de la terminal) */
export function cable(K, puntos, { r = 0.008, color = '#2a2a2e', lados = 5 } = {}) {
  const curva = new THREE.CatmullRomCurve3(puntos.map(p => new THREE.Vector3(...p)));
  return K.malla(propia(new THREE.TubeGeometry(curva, Math.max(8, puntos.length * 8), r, lados, false)), color, { sinTinta: true });
}
/* un tramo recto que se reubica entre dos puntos (el cable que sigue a la tortuga cuando camina): seg.set(a, b) */
export function segmento(K, { r = 0.008, color = '#2a2a2e' } = {}) {
  const m = K.malla(K.cilindro(r, r, 1, 5), color, { sinTinta: true }), A = new THREE.Vector3(), B = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0);
  m.set = (a, b) => { A.fromArray(a); B.fromArray(b); const d = B.clone().sub(A), L = d.length(); m.position.copy(A).addScaledVector(d, 0.5); m.scale.set(1, Math.max(0.001, L), 1); m.quaternion.setFromUnitVectors(Y, d.normalize()); };
  return m;
}

/* ---------- LOS EDIFICIOS ---------- */
/* el paño de una fachada (mira a +z, la base en y = 0): cols × pisos ventanas */
export function fachada(K, w, h, { tipo = 'caliza', cols = null, pisos = 4, luz = 0, semilla = 1, alta = false } = {}) {
  const c = cols ?? Math.max(1, Math.round(w / 0.34)), geo = new THREE.PlaneGeometry(w, h); geo.translate(0, h / 2, 0);
  const m = new THREE.Mesh(propia(geo), matFachada(K, tipo, c, pisos, { luz, semilla, alta })); m.receiveShadow = true;
  return m;
}
/* EL BLOQUE: la caja del edificio con sus fachadas en las caras que se ven (caras: 'z', 'x', '-x', '-z'), la azotea de
   grava, la cornisa (caliza), el remate (ladrillo) y el zócalo de granito. tipo: 'caliza' | 'ladrillo' | 'hormigon'.
   → Group (la base en y = 0, centrado) con userData { alto } */
export function bloque(K, { tipo = 'caliza', w = 2, d = 1, h = 1.4, pisos = 4, luz = 0, semilla = 1, caras = ['z', 'x'], alta = false } = {}) {
  const g = new THREE.Group(), e = 0.004;
  pon(g, K.malla(K.caja(r2(w), r2(h), r2(d)), FONDO[tipo], O(0.004)), 0, h / 2, 0);
  const lados = { z: [0, d / 2 + e, 0, w], x: [w / 2 + e, 0, Math.PI / 2, d], '-x': [-w / 2 - e, 0, -Math.PI / 2, d], '-z': [0, -d / 2 - e, Math.PI, w] };
  caras.forEach((k, i) => { const [x, z, ry, L] = lados[k], f = fachada(K, L, h, { tipo, pisos, luz, semilla: semilla + i * 7, alta }); f.position.set(x, 0, z); f.rotation.y = ry; g.add(f); });
  pon(g, K.malla(K.caja(r2(w - 0.06), 0.02, r2(d - 0.06)), MI.techo, { sinTinta: true }), 0, h + 0.008, 0);
  if (tipo === 'caliza') { pon(g, K.malla(K.caja(r2(w + 0.06), 0.05, r2(d + 0.06)), MI.calizaL, O(0.0015)), 0, h - 0.02, 0); pon(g, K.malla(K.caja(r2(w + 0.02), 0.06, r2(d + 0.02)), MI.calizaD, O(0.0012)), 0, h + 0.025, 0); }
  else if (tipo === 'ladrillo') pon(g, K.malla(K.caja(r2(w + 0.02), 0.035, r2(d + 0.02)), MI.calizaD, O(0.0012)), 0, h + 0.012, 0);
  pon(g, K.malla(K.caja(r2(w + 0.02), 0.07, r2(d + 0.02)), tipo === 'ladrillo' ? MI.calizaS : MI.granito, O(0.0012)), 0, 0.035, 0);
  g.userData = { alto: h + 0.06 };
  return g;
}
/* LA COLUMNA JÓNICA: la basa, el fuste con su éntasis, el capitel con las volutas (el rollo a lo ancho, mirando a +z) y el
   ábaco. h: el alto total; r: el radio del fuste abajo */
export function columnaJonica(K, h = 1.1, r = 0.07, color = MI.caliza) {
  const g = new THREE.Group(), hb = r * 0.7, hc = r * 1.1, hf = h - hb - hc;
  pon(g, K.malla(K.caja(r2(r * 2.7), r2(hb * 0.45), r2(r * 2.7)), MI.calizaD, O(0.0008)), 0, hb * 0.22, 0);
  pon(g, K.malla(K.cilindro(r * 1.2, r * 1.3, r2(hb * 0.55), 12), color, O(0.0008)), 0, hb * 0.72, 0);
  pon(g, K.malla(K.cilindro(r * 0.84, r, r2(hf), 12), color, O(0.0012)), 0, hb + hf / 2, 0);
  const v = K.malla(K.cilindro(r * 0.45, r * 0.45, r2(r * 2.7), 10), MI.calizaL, O(0.0008)); v.rotation.z = Math.PI / 2; v.position.set(0, hb + hf + hc * 0.42, 0.01); g.add(v);
  for (const s of [-1, 1]) pon(g, K.malla(K.cilindro(r * 0.5, r * 0.5, r2(r * 0.9), 10), MI.calizaS, { sinTinta: true }), s * r * 1.32, hb + hf + hc * 0.42, 0.012).rotation.x = Math.PI / 2;
  pon(g, K.malla(K.caja(r2(r * 2.6), r2(hc * 0.3), r2(r * 2.6)), MI.calizaL, O(0.0008)), 0, h - hc * 0.15, 0);
  return g;
}

/* ---------- los árboles de Nueva Inglaterra ---------- */
function copa(K, g, s, semilla, cols, { y0 = 0.7, ancho = 0.4, chata = 0.8, n = 6 } = {}) {
  for (let i = 0; i < n; i++) {
    const a = i * 2.4 + h3(semilla, i) * 0.6, d = i ? ancho * (0.45 + h3(i, semilla) * 0.25) : 0, rr = ancho * (i ? 0.62 : 0.8) * (0.9 + h3(semilla, i, 2) * 0.2);
    const m = K.malla(K.esfera(1, 0.55), cols[i % cols.length], O(0.004)); m.scale.set(rr * s, rr * chata * s, rr * s);
    m.position.set(Math.sin(a) * d * s, (y0 + (i ? 0.04 + h3(i, 4) * 0.12 : 0.12)) * s, Math.cos(a) * d * s); g.add(m);
  }
}
/* EL ÁRBOL: 'arce' (la copa redonda; en otoño, rojo y naranja), 'olmo' (el tronco alto que se abre en vaso y la copa ancha;
   en otoño, amarillo) y 'roble' (bajo y ancho; en otoño, cobre). otono: true para el color de octubre. */
export function arbol(K, s = 1, semilla = 1, { especie = 'arce', otono = false } = {}) {
  const g = new THREE.Group();
  const verde = [MI.hoja, MI.hojaD, MI.hojaL], OT = { arce: [MI.otA, MI.otB, MI.otC, MI.otD], olmo: [MI.otD, MI.otB, '#d8b440', MI.otD], roble: [MI.otE, MI.otA, '#9a5a2a', MI.otB] };
  const cols = otono ? OT[especie] : verde;
  if (especie === 'olmo') {
    g.add(cinta(K, [0, 0, 0], [0, 0.55 * s, 0], 0.06 * s, MI.tronco, { gr: 0.002 }));
    for (const sx of [-1, 1]) g.add(cinta(K, [0, 0.5 * s, 0], [sx * 0.18 * s, 0.85 * s, sx * 0.05 * s], 0.04 * s, MI.tronco, { gr: 0.0015 }));
    copa(K, g, s, semilla, cols, { y0: 0.98, ancho: 0.5, chata: 0.62, n: 7 });
  } else if (especie === 'roble') {
    g.add(cinta(K, [0, 0, 0], [0.03 * s, 0.4 * s, 0], 0.08 * s, MI.troncoD, { gr: 0.002 }));
    copa(K, g, s, semilla, cols, { y0: 0.62, ancho: 0.5, chata: 0.7, n: 7 });
  } else {
    pon(g, K.malla(K.cilindro(0.045 * s, 0.065 * s, 0.5 * s, 7), MI.tronco, O(0.002)), 0, 0.25 * s, 0);
    copa(K, g, s, semilla, cols, { y0: 0.72, ancho: 0.42, chata: 0.9, n: 6 });
  }
  g.rotation.y = h3(semilla, 9) * 6.28;
  return g;
}

/* ---------- el suelo, el camino y el río ---------- */
/* el suelo con su losa: 'cesped', 'otono' (el césped de octubre), 'pav' (el pavimento) o 'asfalto'; en baldosas */
export function suelo(K, w, d, x = 0, z = 0, { tipo = 'cesped', semilla = 1, losa = true } = {}) {
  const g = new THREE.Group(), T = { cesped: TONOS_CESPED, otono: TONOS_OTONO, pav: TONOS_PAV, asfalto: TONOS_ASF }[tipo] || TONOS_CESPED;
  const geo = new THREE.PlaneGeometry(w, d, Math.max(1, Math.ceil(w * 2)), Math.max(1, Math.ceil(d * 2))).toNonIndexed(); geo.rotateX(-Math.PI / 2);
  const col = [], c = new THREE.Color(), pos = geo.getAttribute('position');
  for (let i = 0; i < pos.count; i += 3) {
    const px = (pos.getX(i) + pos.getX(i + 1) + pos.getX(i + 2)) / 3 + x, pz = (pos.getZ(i) + pos.getZ(i + 1) + pos.getZ(i + 2)) / 3 + z;
    c.set(T[Math.floor(h3(Math.floor(px * 2), Math.floor(pz * 2), semilla) * T.length)]); for (let j = 0; j < 3; j++) col.push(c.r, c.g, c.b);
  }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.computeVertexNormals();
  const top = K.malla(propia(geo), '#ffffff', { vertexColors: true, sinTinta: true, sombra: false }); top.position.set(x, 0, z); g.add(top);
  if (losa) {
    const capa = (y0, y1, color) => { const b = K.malla(K.caja(r2(w), r2(y1 - y0), r2(d)), color, { grosor: 0.025, sombra: false, recibe: false }); b.position.set(x, (y0 + y1) / 2, z); g.add(b); };
    capa(-0.08, -0.006, tipo === 'pav' || tipo === 'asfalto' ? MI.granito : MI.tierra); capa(-0.26, -0.08, MI.tierraD); capa(-0.4, -0.26, MI.granitoD);
  }
  return g;
}
/* una franja plana encima del suelo (la vereda, la calle, el sendero) */
export const franja = (K, w, d, x, z, color = MI.pav, y = 0.006) => pon(new THREE.Group(), K.malla(K.caja(r2(w), 0.012, r2(d)), color, { sinTinta: true, sombra: false }), x, y, z).parent;
/* EL RÍO: el agua del Charles (w a lo largo de x, d de ancho), el lecho que se ve en el corte de la losa y el muro de
   granito de la orilla del lado de -z (el malecón de Memorial Drive). → Group (el agua en y = -0.1) */
export function rio(K, w, d, x = 0, z = 0, { muro = true } = {}) {
  const g = new THREE.Group();
  const geo = new THREE.PlaneGeometry(w, d); geo.rotateX(-Math.PI / 2);
  const ag = new THREE.Mesh(propia(geo), matRep(K, 'mi-agua', texAgua(), w / 1.4, d / 1.4)); ag.position.set(x, -0.1, z); ag.receiveShadow = true; g.add(ag);
  pon(g, K.malla(K.caja(r2(w), 0.3, r2(d)), MI.rioD, { grosor: 0.025, sombra: false, recibe: false }), x, -0.255, z);
  pon(g, K.malla(K.caja(r2(w), 0.06, r2(d)), MI.granitoD, { grosor: 0.02, sombra: false, recibe: false }), x, -0.43, z);
  if (muro) { pon(g, K.malla(K.caja(r2(w), 0.44, 0.1), MI.granito, O(0.002)), x, -0.2, z - d / 2 + 0.05); pon(g, K.malla(K.caja(r2(w), 0.03, 0.12), MI.calizaD, O(0.0012)), x, 0.03, z - d / 2 + 0.05); }
  return g;
}
/* EL VELERO del Charles (el bote chico del club de vela, de una vela mayor y un foque): el casco, el mástil, las velas.
   Proa a +x. Con vel, navega a lo largo de x entre x0 - L/2 y x0 + L/2 y se mece (userData.animar). */
export function velero(K, { s = 1, vela = '#f6f3ea', casco = '#f0ece2', franja: fr = MI.marino, semilla = 1, vel = 0, L = 4 } = {}) {
  const g = new THREE.Group(), b = new THREE.Group(); g.add(b);
  const sh = new THREE.Shape(); sh.moveTo(-0.24, -0.08); sh.lineTo(0.12, -0.085); sh.quadraticCurveTo(0.26, -0.05, 0.3, 0); sh.quadraticCurveTo(0.26, 0.05, 0.12, 0.085); sh.lineTo(-0.24, 0.08); sh.closePath();
  const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.06, bevelEnabled: false, curveSegments: 6 }); geo.rotateX(-Math.PI / 2); geo.translate(0, -0.03, 0);
  b.add(K.malla(propia(geo), casco, O(0.0015)));
  pon(b, K.malla(K.caja(0.5, 0.012, 0.172), fr, { sinTinta: true }), 0.02, 0.018, 0);
  pon(b, K.malla(K.cilindro(0.008, 0.008, 0.62, 5), '#8a8a86', { sinTinta: true }), 0.06, 0.34, 0);
  const tri = (pts, color) => { const s2 = new THREE.Shape(); s2.moveTo(...pts[0]); s2.lineTo(...pts[1]); s2.lineTo(...pts[2]); s2.closePath(); return K.malla(propia(new THREE.ShapeGeometry(s2)), color, { side: THREE.DoubleSide, grosor: 0.002 }); };
  b.add(tri([[0.055, 0.07], [0.055, 0.64], [-0.22, 0.09]], vela));
  b.add(tri([[0.07, 0.56], [0.07, 0.09], [0.27, 0.06]], vela));
  pon(b, K.malla(K.cilindro(0.006, 0.006, 0.28, 4), '#8a8a86', { sinTinta: true }), -0.08, 0.085, 0).rotation.z = Math.PI / 2;   // la botavara
  g.scale.setScalar(s);
  if (vel) { const x0 = 0, off = h3(semilla, 3) * L; g.userData.animar = t => { g.position.x = g.userData.x0 + ((t * vel + off) % L) - L / 2; b.rotation.x = Math.sin(t * 1.3 + semilla) * 0.06; b.rotation.z = Math.sin(t * 0.9 + semilla) * 0.03; }; g.userData.x0 = x0; }
  b.rotation.x = 0.05;
  return g;
}

/* ---------- los muebles de la sala ---------- */
/* LA MESA de la sala: la cubierta de laminado claro con su canto y las patas de caño */
export function mesa(K, { w = 0.6, d = 0.34, h = 0.38, color = MI.beigeL } = {}) {
  const g = new THREE.Group();
  pon(g, K.malla(K.caja(w, 0.025, d), color, O(0.0012)), 0, h - 0.012, 0);
  pon(g, K.malla(K.caja(r2(w + 0.004), 0.008, r2(d + 0.004)), MI.marron, { sinTinta: true }), 0, h - 0.022, 0);
  for (const [x, z] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) pon(g, K.malla(K.cilindro(0.01, 0.01, h - 0.02, 5), MI.metalD, { sinTinta: true }), x * (w / 2 - 0.03), (h - 0.02) / 2, z * (d / 2 - 0.03));
  return g;
}
/* LA SILLA de la escuela: el asiento y el respaldo de plástico de color sobre el caño (mira a +z) */
export function silla(K, { color = MI.naranja } = {}) {
  const g = new THREE.Group(), a = 0.17;
  for (const [x, z] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) pon(g, K.malla(K.cilindro(0.007, 0.007, 0.2, 4), MI.metalD, { sinTinta: true }), x * (a / 2 - 0.01), 0.1, z * (a / 2 - 0.01));
  pon(g, K.malla(K.caja(a, 0.02, a), color, O(0.001)), 0, 0.205, 0);
  pon(g, K.malla(K.caja(a, 0.12, 0.018), color, O(0.001)), 0, 0.33, -a / 2 + 0.01).rotation.x = -0.12;
  return g;
}
/* EL CARRO de la sala (el carrito de metal con ruedas donde viajaba la terminal o el proyector): dos bandejas y cuatro
   ruedas. La bandeja de arriba a la altura h (ahí va la máquina). */
export function carro(K, { w = 0.42, d = 0.32, h = 0.4 } = {}) {
  const g = new THREE.Group();
  for (const y of [0.1, h]) pon(g, K.malla(K.caja(w, 0.02, d), '#56636e', O(0.0012)), 0, y, 0);
  for (const [x, z] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) { pon(g, K.malla(K.cilindro(0.008, 0.008, h - 0.03, 5), MI.metalL, { sinTinta: true }), x * (w / 2 - 0.015), (h + 0.03) / 2, z * (d / 2 - 0.015)); pon(g, K.malla(K.esfera(0.02, 0.4), '#2a2a2a', { sinTinta: true }), x * (w / 2 - 0.015), 0.02, z * (d / 2 - 0.015)); }
  g.userData.alto = h + 0.01;
  return g;
}

/* ---------- LAS MÁQUINAS (genéricas, sin marcas ni logotipos) ---------- */
/* EL TECLADO: la caja beige con las filas de teclas oscuras y alguna tecla naranja (mira a +z, apoya en y = 0) */
export function teclado(K, { w = 0.28, d = 0.1, color = MI.beige } = {}) {
  const g = new THREE.Group();
  pon(g, K.malla(K.caja(w, 0.025, d), color, O(0.001)), 0, 0.0125, 0);
  pon(g, K.malla(K.caja(r2(w - 0.03), 0.008, r2(d - 0.03)), MI.tecla, { sinTinta: true }), 0, 0.028, 0.004);
  for (let f = 0; f < 3; f++) pon(g, K.malla(K.caja(r2(w - 0.04), 0.002, 0.004), MI.teclaL, { sinTinta: true }), 0, 0.033, -d / 2 + 0.03 + f * 0.022);
  pon(g, K.malla(K.caja(0.03, 0.01, 0.016), MI.naranja, { sinTinta: true }), w / 2 - 0.035, 0.03, 0.02);
  return g;
}
/* LA TERMINAL DE PANTALLA VERDE: la caja beige del tubo con su panza atrás, el marco oscuro, la pantalla que brilla (con el
   procedimiento escrito o con la tortuga) y el teclado suelto delante. modo/figura/avance: lo que muestra la pantalla.
   → Group (apoya en y = 0, la pantalla a +z) con userData { pantalla: [x, y, z], conector: [x, y, z] (atrás, para el cable) } */
export function terminal(K, { encendida = true, modo = 'texto', figura = 'casa', avance = 1, conTeclado = true, color = MI.beige } = {}) {
  const g = new THREE.Group();
  pon(g, K.malla(K.caja(0.16, 0.03, 0.15), MI.beigeD, O(0.001)), 0, 0.015, -0.04);
  pon(g, K.malla(K.caja(0.26, 0.22, 0.18), color, O(0.0015)), 0, 0.14, -0.02);
  pon(g, K.malla(K.caja(0.19, 0.16, 0.12), MI.beigeD, O(0.0012)), 0, 0.14, -0.16);                           // la panza del tubo
  pon(g, K.malla(K.caja(0.22, 0.17, 0.012), '#3a3a36', O(0.001)), 0, 0.15, 0.07);                             // el marco
  const p = lamina(K, matPantalla(K, modo, figura, avance, encendida), 0.19, 0.142); p.position.set(0, 0.15, 0.077); g.add(p);
  for (let i = 0; i < 4; i++) pon(g, K.malla(K.caja(0.005, 0.06, 0.012), MI.beigeD, { sinTinta: true }), 0.131, 0.16, -0.08 + i * 0.03);   // la rejilla del costado
  pon(g, K.malla(K.esfera(0.008, 0.4), encendida ? brillo(K, '#7dff8a', 1) : K.mat('#3a5a3a'), { sinTinta: true }), 0.1, 0.045, 0.072);
  if (conTeclado) { const t = teclado(K, { color }); t.position.set(0, 0, 0.17); t.rotation.x = 0.06; g.add(t); }
  g.userData = { pantalla: [0, 0.15, 0.08], conector: [0, 0.12, -0.22] };
  return g;
}
/* LA MICROCOMPUTADORA DE 8 BITS de las salas de los ochenta (genérica): la caja del teclado en cuña, el monitor encima con
   la pantalla verde (la tortuga dibujando) y, al lado, las dos disqueteras apiladas con su ranura y su luz roja.
   → Group (apoya en y = 0, mira a +z) */
export function micro(K, { encendida = true, modo = 'tortuga', figura = 'casa', avance = 0.7, color = MI.beige } = {}) {
  const g = new THREE.Group();
  const cu = new THREE.Shape(); cu.moveTo(-0.13, 0); cu.lineTo(0.12, 0); cu.lineTo(0.12, 0.035); cu.lineTo(-0.04, 0.075); cu.lineTo(-0.13, 0.075); cu.closePath();   // el perfil de la cuña (z, y)
  const geo = new THREE.ExtrudeGeometry(cu, { depth: 0.34, bevelEnabled: false }); geo.rotateY(-Math.PI / 2); geo.translate(0.17, 0, 0);
  g.add(K.malla(propia(geo), color, O(0.0015)));
  const tk = K.malla(K.caja(0.3, 0.008, 0.13), MI.tecla, { sinTinta: true }); tk.position.set(0, 0.056, 0.04); tk.rotation.x = Math.atan2(0.04, 0.16); g.add(tk);
  for (let f = 0; f < 3; f++) { const l = K.malla(K.caja(0.27, 0.002, 0.004), MI.teclaL, { sinTinta: true }); l.position.set(0, 0.062 - f * 0.009, 0.0 + f * 0.035); l.rotation.x = tk.rotation.x; g.add(l); }
  // el monitor encima, un poco atrás
  pon(g, K.malla(K.caja(0.26, 0.21, 0.2), MI.beigeL, O(0.0015)), 0, 0.075 + 0.105, -0.06);
  pon(g, K.malla(K.caja(0.2, 0.14, 0.1), MI.beigeD, O(0.0012)), 0, 0.18, -0.2);
  pon(g, K.malla(K.caja(0.21, 0.16, 0.012), '#34342f', O(0.001)), 0, 0.185, 0.042);
  const p = lamina(K, matPantalla(K, modo, figura, avance, encendida), 0.18, 0.134); p.position.set(0, 0.185, 0.049); g.add(p);
  // las dos disqueteras, a la derecha
  for (let i = 0; i < 2; i++) {
    const y = 0.035 + i * 0.07;
    pon(g, K.malla(K.caja(0.15, 0.065, 0.22), MI.beigeL, O(0.0012)), 0.27, y, -0.03);
    pon(g, K.malla(K.caja(0.1, 0.008, 0.006), '#2a2a28', { sinTinta: true }), 0.27, y + 0.006, 0.083);
    pon(g, K.malla(K.caja(0.012, 0.03, 0.01), MI.beigeD, { sinTinta: true }), 0.33, y, 0.083);
    pon(g, K.malla(K.caja(0.008, 0.006, 0.004), i === 0 && encendida ? brillo(K, '#ff4a3a', 1) : K.mat('#7a2a24'), { sinTinta: true }), 0.215, y - 0.02, 0.083);
  }
  g.userData = { pantalla: [0, 0.185, 0.05] };
  return g;
}
/* EL TELETIPO (la máquina de escribir conectada, de pie sobre su pedestal): el pedestal, la máquina con su tapa redondeada,
   el teclado de teclas redondas, el papel que sube del rollo con los renglones impresos y, a la izquierda, el perforador
   con la cinta de papel que sale. → Group (apoya en y = 0, mira a +z) */
export function teletipo(K, { color = '#d8cfb6' } = {}) {
  const g = new THREE.Group();
  pon(g, K.malla(K.caja(0.36, 0.34, 0.28), MI.beigeD, O(0.0015)), 0, 0.17, -0.02);
  pon(g, K.malla(K.caja(0.46, 0.14, 0.38), color, O(0.0015)), 0, 0.41, 0);
  const tapa = K.malla(K.cilindro(0.11, 0.11, 0.44, 12), color, O(0.0012)); tapa.rotation.z = Math.PI / 2; tapa.scale.set(1, 1, 0.9); tapa.position.set(0, 0.47, -0.08); g.add(tapa);
  pon(g, K.malla(K.caja(0.36, 0.03, 0.15), MI.beigeD, O(0.001)), 0, 0.485, 0.12).rotation.x = 0.12;
  for (let f = 0; f < 3; f++) for (let i = 0; i < 8; i++) pon(g, K.malla(K.cilindro(0.011, 0.011, 0.012, 6), MI.tecla, { sinTinta: true }), -0.14 + i * 0.04 + f * 0.01, 0.503 - f * 0.004, 0.08 + f * 0.032);
  // el rollo y el papel impreso que sube
  const ro = K.malla(K.cilindro(0.04, 0.04, 0.3, 10), MI.papel, O(0.001)); ro.rotation.z = Math.PI / 2; ro.position.set(0, 0.56, -0.12); g.add(ro);
  const hoja = lamina(K, K.matMapa(textura('mi-impreso', 64, 64, (c, w, h) => { c.fillStyle = MI.papel; c.fillRect(0, 0, w, h); c.fillStyle = '#5a5a60'; for (let y = 6; y < h - 4; y += 6) c.fillRect(4, y, 10 + h3(y, 1) * 44, 2); })), 0.28, 0.2);
  hoja.position.set(0, 0.67, -0.1); hoja.rotation.x = -0.2; hoja.material.side = THREE.DoubleSide; g.add(hoja);
  // el perforador con la cinta
  pon(g, K.malla(K.caja(0.1, 0.1, 0.16), MI.beigeD, O(0.0012)), -0.28, 0.4, 0.02);
  const c = cintaPapel(K, { L: 0.35, rollo: false }); c.rotation.z = -Math.PI / 2 + 0.25; c.position.set(-0.33, 0.43, 0.04); g.add(c);
  g.userData = { alto: 0.78 };
  return g;
}
/* LA CINTA DE PAPEL PERFORADA: la tira (de largo L, a lo largo de x, plana en y = 0) y, con rollo, el rollo enrollado en la
   punta (el programa que se pasaba de mano en mano). */
export function cintaPapel(K, { L = 0.5, rollo = true } = {}) {
  const g = new THREE.Group(), w = 0.04;
  const geo = new THREE.PlaneGeometry(L, w); geo.rotateX(-Math.PI / 2);
  const uv = geo.getAttribute('uv'); for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * L / 0.16);
  const m = new THREE.Mesh(propia(geo), cache(K, 'cinta', () => K.matMapa(texCinta(), { side: THREE.DoubleSide }))); m.position.set(L / 2, 0.003, 0); m.receiveShadow = true; g.add(m);
  if (rollo) { const r = K.malla(K.cilindro(0.045, 0.045, w, 14), MI.cinta, O(0.001)); r.rotation.x = Math.PI / 2; r.position.set(L, 0.045, 0); g.add(r); pon(g, K.malla(K.cilindro(0.015, 0.015, w + 0.002, 8), '#8a7a50', { sinTinta: true }), L, 0.045, 0).rotation.x = Math.PI / 2; }
  return g;
}
/* EL DISQUETE: '5' (el de 5¼, flexible, negro, con el agujero del centro, la ventana de lectura y la etiqueta) o '3' (el de
   3½, rígido, de color, con la persiana de metal). Plano, en y = 0. etiqueta: el color de la etiqueta. */
export function disquete(K, { tipo = '5', color = null, etiqueta = '#f2efe4' } = {}) {
  const g = new THREE.Group();
  if (tipo === '3') {
    const s = 0.09, c = color || '#34467a';
    pon(g, K.malla(K.caja(s, 0.007, s * 1.03), c, O(0.0006)), 0, 0.0035, 0);
    pon(g, K.malla(K.caja(0.045, 0.002, 0.03), MI.metalL, { sinTinta: true }), 0.005, 0.0075, -s / 2 + 0.017);
    pon(g, K.malla(K.caja(0.065, 0.002, 0.04), etiqueta, { sinTinta: true }), 0, 0.0075, 0.018);
  } else {
    const s = 0.13, c = color || '#1f1f23';
    pon(g, K.malla(K.caja(s, 0.004, s), c, O(0.0006)), 0, 0.002, 0);
    pon(g, K.malla(K.cilindro(0.017, 0.017, 0.005, 12), '#6a6a70', { sinTinta: true }), 0, 0.003, 0);
    pon(g, K.malla(K.caja(0.012, 0.005, 0.035), '#5a5048', { sinTinta: true }), 0, 0.003, 0.038);
    pon(g, K.malla(K.caja(0.08, 0.002, 0.026), etiqueta, { sinTinta: true }), 0, 0.0045, -0.045);
  }
  return g;
}
/* LA CAJA DE DISQUETES: la cajita con su tapa abierta y los disquetes de pie */
export function cajaDisquetes(K, { n = 6 } = {}) {
  const g = new THREE.Group();
  pon(g, K.malla(K.caja(0.16, 0.08, 0.15), '#3a3a3e', O(0.001)), 0, 0.04, 0);
  for (let i = 0; i < n; i++) { const d = disquete(K, { etiqueta: ['#f2efe4', '#e9d27a', '#9fc4e8', '#f0a8a0'][i % 4] }); d.rotation.x = Math.PI / 2 - 0.15; d.position.set(0, 0.11, -0.06 + i * 0.022); g.add(d); }
  const tapa = K.malla(K.caja(0.16, 0.12, 0.008), '#8fa8b8', { transparent: true, opacity: 0.55, sinTinta: true }); tapa.position.set(0, 0.12, -0.085); tapa.rotation.x = -0.35; g.add(tapa);
  return g;
}

/* ---------- LA TORTUGA ---------- */
/* LA TORTUGA DE PISO: la base oscura con el paragolpes, las dos ruedas a los costados, la placa verde con sus piezas a la
   vista bajo LA CÚPULA TRANSPARENTE, el lápiz rojo en el centro que baja al papel y, arriba, el conector del cable.
   variante 'amarilla': la primera, la del MIT de 1969-70, con la cúpula amarilla opaca. r: el radio (0,13 ya exagera un
   poco el real, para que se lea a escala de juego). → Group (apoya en y = 0, la nariz a +z) con userData { conector,
   lapiz } */
export function tortugaPiso(K, { r = 0.13, variante = 'transparente', lapiz = true } = {}) {
  const g = new THREE.Group(), y0 = 0.035;
  pon(g, K.malla(K.cilindro(r, r * 1.02, 0.03, 20), '#33343a', O(0.0012)), 0, y0, 0);
  pon(g, K.malla(K.toro(r * 1.02, 0.008, Math.PI * 2, 0.5), '#1f2024', { sinTinta: true }), 0, y0 + 0.012, 0).rotation.x = Math.PI / 2;
  for (const s of [-1, 1]) {
    const rw = r2(r * 0.38), w = K.malla(K.cilindro(rw, rw, 0.024, 14), '#1e1e20', O(0.001)); w.rotation.z = Math.PI / 2; w.position.set(s * (r + 0.006), rw, 0); g.add(w);
    const c = K.malla(K.cilindro(r2(rw * 0.45), r2(rw * 0.45), 0.026, 8), MI.metalL, { sinTinta: true }); c.rotation.z = Math.PI / 2; c.position.set(s * (r + 0.008), rw, 0); g.add(c);
  }
  pon(g, K.malla(K.esfera(0.014, 0.4), MI.metalL, { sinTinta: true }), 0, 0.014, r * 0.75);                // la rueda loca de la nariz
  // adentro: la placa, los motores, unas piezas de colores
  pon(g, K.malla(K.caja(r * 1.3, 0.008, r * 1.1), MI.placa, { sinTinta: true }), 0, y0 + 0.025, -0.01);
  for (const s of [-1, 1]) pon(g, K.malla(K.cilindro(0.02, 0.02, 0.05, 8), MI.metal, { sinTinta: true }), s * r * 0.45, y0 + 0.04, -r * 0.3).rotation.z = Math.PI / 2;
  [['#d23a3a', -0.03, 0.03], ['#efc63a', 0.03, 0.04], ['#2a2a2a', 0.0, -0.05], ['#3a6ad0', 0.045, -0.02]].forEach(([c, x, z]) => pon(g, K.malla(K.caja(0.022, 0.016, 0.018), c, { sinTinta: true }), x, y0 + 0.037, z));
  // la cúpula: transparente (con su aro y su tapa para que se lea) o amarilla
  const dg = propia(new THREE.SphereGeometry(r * 0.97, 22, 10, 0, Math.PI * 2, 0, Math.PI / 2));
  if (variante === 'amarilla') g.add(pon(new THREE.Group(), K.malla(dg, MI.amarillo, O(0.0015)), 0, y0 + 0.014, 0).parent);
  else {
    const dm = new THREE.Mesh(dg, K.mat('#d6eefc', { transparent: true, opacity: 0.45, depthWrite: false })); dm.position.y = y0 + 0.014; dm.scale.y = 0.85; dm.renderOrder = 4; g.add(dm);
    for (const k of [0.35, 0.72]) { const a = Math.asin(k), rr = r * 0.97 * Math.cos(a); pon(g, K.malla(K.toro(rr, 0.004, Math.PI * 2, 0.4), '#f4fbff', { sinTinta: true, transparent: true, opacity: 0.8 }), 0, y0 + 0.014 + r * 0.97 * k * 0.85, 0).rotation.x = Math.PI / 2; }
  }
  const hT = y0 + 0.014 + r * 0.97 * (variante === 'amarilla' ? 1 : 0.85);
  pon(g, K.malla(K.cilindro(0.022, 0.026, 0.026, 10), '#2a2a2e', O(0.0008)), 0, hT + 0.01, 0);
  // el lápiz: el tubo con el portalápiz y la punta en el papel
  if (lapiz) { pon(g, K.malla(K.cilindro(0.008, 0.008, hT - 0.005, 6), MI.lapiz, { sinTinta: true }), 0, (hT - 0.005) / 2 + 0.004, 0.02); pon(g, K.malla(K.cono(0.008, 0.012, 6), '#2a2a2a', { sinTinta: true }), 0, 0.005, 0.02).rotation.x = Math.PI; }
  g.userData.conector = [0, hT + 0.025, 0]; g.userData.lapiz = [0, 0, 0.02];
  return g;
}
/* LA TORTUGA DE PANTALLA: la pantalla verde con el trazo de la figura y el triángulo en la punta (w de ancho, proporción
   4:3, mira a +z). Para la pared de la sala o la franja del modal. */
export function tortugaPantalla(K, { figura = 'casa', avance = 0.7, w = 0.4 } = {}) {
  const g = new THREE.Group();
  pon(g, K.malla(K.caja(r2(w + 0.04), r2(w * 0.75 + 0.04), 0.02), '#34342f', O(0.001)), 0, 0, -0.012);
  g.add(lamina(K, matPantalla(K, 'tortuga', figura, avance, true), w, w * 0.75));
  return g;
}
/* EL PAPEL CON EL DIBUJO: la hoja grande en el piso (w × d, apoyada en y = 0) y el trazo que deja el lápiz de la tortuga.
   avance: cuánto va dibujado (0..1). userData.avance(f) lo cambia (para animar) y userData.punto(f) → [x, z, rumbo] dice
   dónde está la punta (para poner ahí la tortuga, con rotation.y = rumbo). La figura ocupa el papel menos el margen. */
export function papelDibujo(K, figura = 'casa', { w = 1.4, d = 1.0, avance = 1, color = MI.tinta, grueso = 0.022, margen = 0.16 } = {}) {
  const g = new THREE.Group();
  pon(g, K.malla(K.caja(r2(w), 0.006, r2(d)), MI.papel, O(0.0015)), 0, 0.003, 0);
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) pon(g, K.malla(K.caja(0.07, 0.002, 0.03), '#e8dfae', { sinTinta: true }), sx * (w / 2 - 0.02), 0.007, sz * (d / 2 - 0.01)).rotation.y = sx * sz * 0.6;   // la cinta adhesiva
  const pts = trazo(figura), bw = Math.max(...pts.map(p => p[0])) - Math.min(...pts.map(p => p[0])), bh = Math.max(...pts.map(p => p[1])) - Math.min(...pts.map(p => p[1]));
  const lado = Math.min((w - margen * 2) / bw, (d - margen * 2) / bh), T = tramos(pts, lado, lado, 0.03), hw = grueso / 2, pos = [];
  for (const { a, b } of T) {
    const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz) || 1, ux = dx / L, uz = dz / L, nx = -uz * hw, nz = ux * hw;
    const a0 = [a[0] - ux * hw, a[1] - uz * hw], b0 = [b[0] + ux * hw, b[1] + uz * hw], y = 0.0075;
    pos.push(a0[0] + nx, y, a0[1] + nz, a0[0] - nx, y, a0[1] - nz, b0[0] + nx, y, b0[1] + nz, b0[0] + nx, y, b0[1] + nz, a0[0] - nx, y, a0[1] - nz, b0[0] - nx, y, b0[1] - nz);
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.computeVertexNormals();
  const linea = new THREE.Mesh(propia(geo), K.mat(color, { side: THREE.DoubleSide })); linea.receiveShadow = true; g.add(linea);
  const fijar = f => { const n = Math.max(1, Math.round(T.length * Math.min(1, Math.max(0, f)))); geo.setDrawRange(0, n * 6); g.userData.n = n; };
  g.userData.avance = fijar;
  g.userData.punto = f => { const n = Math.max(1, Math.round(T.length * Math.min(1, Math.max(0, f)))), u = T[n - 1]; return [u.b[0], u.b[1], u.rumbo]; };
  fijar(avance);
  if (avance < 1) linea.userData.vivo = true;
  return g;
}

/* ---------- LA GENTE de 1967-1993 ----------
   gente(K, x, z, giro, { tipo, semilla, pose, e, lleva, anteojos }) → el objeto de la persona. Giro 0 mira a +z. Tipos:
   'nino70' y 'nina70' (los de la escuela pública de los setenta: la camisa o el vestido mostaza, naranja, marrón u oliva, el
   pelo largo), 'nino80' y 'nina80' (los de los ochenta: la polera turquesa, roja o amarilla, el jean, el pelo con rulos),
   'estudiante' y 'estudianta' (el jean y la camiseta), 'investigador' (la camisa clara, el pantalón de pana, la barba y los
   anteojos) e 'investigadora' (el suéter, el pantalón, la melena), 'maestra' (la maestra de escuela pública: la falda, el
   cárdigan, el moño). lleva: 'disquete', 'listado' (el papel continuo de la impresora), 'libro', 'carpeta'. */
const ROPA70 = [MI.mostaza, MI.naranja70, MI.marron70, MI.oliva, '#b84a3a'], ROPA80 = [MI.turquesa, MI.rojo80, MI.amarillo80, MI.violeta, MI.rosa80];
export function opcionesGente(tipo, s = 0) {
  const piel = Math.floor(h3(s, 2) * 3.99), pelos = ['#3a2c22', '#6a4a2e', '#1f1a17', '#a8743a', '#4a3426', '#c99a5a'], colorPelo = pelos[s % pelos.length];
  const camisas = [MI.celeste, MI.blanco, '#e8dcc2', '#d9e2d0', '#e6c9b0'];
  if (tipo === 'nino70') return { edad: 'nino', ropa: 'corta', sinFlecos: true, colorRopa: ROPA70[s % ROPA70.length], pantalon: s % 2 ? MI.jean : MI.pana, zapato: '#5a3a28', piel, pelo: s % 3 ? 'revuelto' : 'greñas', colorPelo };
  if (tipo === 'nina70') return { edad: 'nino', ropa: 'falda', colorRopa: ROPA70[(s + 1) % ROPA70.length], zapato: '#5a3a28', piel, pelo: s % 2 ? 'melena' : 'trenza', colorPelo };
  if (tipo === 'nino80') return { edad: 'nino', ropa: 'corta', sinFlecos: true, colorRopa: ROPA80[s % ROPA80.length], pantalon: MI.jean, zapato: '#e8e6e0', piel, pelo: 'corto', colorPelo };
  if (tipo === 'nina80') return { edad: 'nino', ropa: 'corta', sinFlecos: true, colorRopa: ROPA80[(s + 2) % ROPA80.length], pantalon: s % 2 ? MI.jeanL : MI.rosa80, zapato: '#e8e6e0', piel, pelo: s % 2 ? 'rizos' : 'melena', colorPelo };
  if (tipo === 'estudiante') return { ropa: 'corta', sinFlecos: true, colorRopa: [MI.rojo80, MI.marino, '#5a7a4a', MI.mostaza][s % 4], pantalon: MI.jean, zapato: '#4a3a2a', piel, pelo: s % 2 ? 'despeinado' : 'corto', colorPelo, barba: s % 3 === 1 ? colorPelo : false };
  if (tipo === 'estudianta') return { ropa: 'corta', sinFlecos: true, colorRopa: [MI.turquesa, '#c96a4a', MI.violeta, MI.blanco][s % 4], pantalon: MI.jean, zapato: '#4a3a2a', piel, pelo: s % 2 ? 'melena' : 'rizos', colorPelo };
  if (tipo === 'investigador') return { ropa: 'corta', sinFlecos: true, colorRopa: camisas[s % camisas.length], pantalon: s % 2 ? MI.pana : MI.grisPan, zapato: '#3a2a20', piel, pelo: s % 2 ? 'despeinado' : 'corto', colorPelo: s % 3 ? colorPelo : '#9a948a', barba: s % 2 ? (s % 3 ? colorPelo : '#9a948a') : false };
  if (tipo === 'investigadora') return { ropa: 'corta', sinFlecos: true, colorRopa: ['#7a4a5a', '#4a6a8a', MI.mostaza, '#6a7a5a'][s % 4], pantalon: s % 2 ? MI.marino : MI.pana, zapato: '#3a2a20', piel, pelo: s % 3 ? 'melena' : 'rizos', colorPelo };
  if (tipo === 'maestra') return { ropa: 'falda', colorRopa: ['#5a6a8a', '#8a5a4a', '#6a7a5a'][s % 3], zapato: '#3a2a20', piel, pelo: 'moño', colorPelo };
  return {};
}
function lentes(K, cabeza) { for (const s of [-1, 1]) { const m = K.malla(K.toro(0.05, 0.01, Math.PI * 2, 0.5), '#2a2522', { sinTinta: true }); m.position.set(s * 0.078, 0.0, 0.19); cabeza.add(m); } }
export function gente(K, x, z, rot = 0, op = {}) {
  const { tipo = 'estudiante', semilla = 0, pose = 'quieto', e = {}, lleva = null, anteojos = null, ...resto } = op;
  const p = crearPersona(K, { ...opcionesGente(tipo, semilla), ...resto });
  const cab = p.cabeza, tronco = cab.parent;
  if (anteojos ?? ((tipo === 'investigador' && semilla % 3 !== 2) || (tipo === 'investigadora' && semilla % 2) || (tipo === 'maestra' && semilla % 2))) lentes(K, cab);
  if (lleva === 'disquete') { const d = disquete(K, {}); d.rotation.x = Math.PI / 2; d.scale.setScalar(1.6); d.position.set(0, -0.12, 0.05); p.sostener(d, 'D'); }
  if (lleva === 'listado') { const l = K.malla(K.caja(0.22, 0.03, 0.17), MI.papel, O(0.0015)); l.position.set(0, -0.1, 0.08); p.sostener(l, 'I'); }
  if (lleva === 'libro') { const l = K.malla(K.caja(0.15, 0.2, 0.03), '#3a5a8a', O(0.0015)); l.position.set(0, -0.12, 0.06); p.sostener(l, 'I'); }
  if (lleva === 'carpeta') { const l = K.malla(K.caja(0.18, 0.22, 0.02), MI.naranja, O(0.0015)); l.position.set(0, -0.12, 0.06); p.sostener(l, 'I'); }
  p.anim(0, { pose, instantaneo: true, ...e });
  p.obj.position.set(x, 0, z); p.obj.rotation.y = rot;
  p.obj.userData.persona = p; p.obj.userData.pose = pose; p.obj.userData.e = e;
  return p.obj;
}

/* ---------- las luces de la hoja ---------- */
export const LUCES = {
  dia: { cielo: ['#eef6ff', '#a8b48e', 1.12], sol: ['#fff4e0', 3.2], dir: [-0.55, 1, 0.8],
    fondo: 'linear-gradient(180deg, #9cc1e4 0%, #cde0ef 55%, #eef0e6 100%)' },
  otono: { cielo: ['#f0dcd2', '#8a8088', 1.12], sol: ['#ff9a58', 1.45], dir: [0.85, 0.42, 0.35],
    fondo: 'radial-gradient(1px 1px at 18% 9%, #fff 60%, transparent), radial-gradient(1px 1px at 70% 6%, #fff 60%, transparent), linear-gradient(180deg, #3e4a86 0%, #8a72a0 34%, #e2946a 66%, #f5c68e 100%)' },
  noche: { cielo: ['#48557f', '#201c22', 0.42], sol: ['#7080b8', 0.16], dir: [-0.4, 1, 0.6],
    fondo: 'radial-gradient(1.5px 1.5px at 14% 14%, #fff 60%, transparent), radial-gradient(1px 1px at 30% 26%, #fff 60%, transparent), radial-gradient(1.5px 1.5px at 58% 10%, #fff 60%, transparent), radial-gradient(1px 1px at 72% 22%, #fff 60%, transparent), radial-gradient(1px 1px at 86% 12%, #fff 60%, transparent), linear-gradient(180deg, #121833 0%, #26305a 55%, #4a4a6e 100%)' },
};
