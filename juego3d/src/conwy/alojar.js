/* ============================================================
   conwy/alojar · fila 2 de la hoja: «HACER SITIO» (docs/era12-plan.md, «El gesto: HACER SITIO»)
   Las piezas del gesto tal como se ven en el tablero (no el modal #alojar): la SALA DEL PUEBLO donde esperan los niños
   (por fuera, y por dentro como maqueta abierta al tocarla: las mesas del té del WVS, los bancos con los niños, la lista en
   la pared) y las CASAS que los reciben: cinco tipos que se distinguen por lo que ofrecen (la granja, la casa con libros, la
   casa donde se habla galés, la casa con sitio para hermanos, la tienda), con los ESTADOS que el juego muestra sin letreros:
   vacía, con un niño bien recibido, con hermanos juntos, con un niño que extraña su casa, la casa de la que alguien volvió,
   y el buzón con la carta (el material de la época). Sobrio: nada de violencia a la vista.
   ESCALA: la misma que pueblo.js (ESCALA = 1.4, exportada también aquí): cada casa se arma como en comun.js y sale ×1,4; los niños
   y los adultos quedan en el tamaño del kit (niño ~0,64, adulto ~0,9). Como la puerta de casaGalesa queda baja, se agranda la
   PUERTA (×1,7, una hoja más alta delante de la original) y no la casa. La sala se arma a tamaño real de persona por dentro
   (adulto ~0,9 bajo un muro de 1,5): úsese tal cual junto a lo de pueblo.js, no hay que escalarla.
   INTERFAZ PARA EL JUEGO (todo devuelve un Group con la base en y = 0; el frente a +z, el costado visible a +x):
     sala(K, { etapa = 1 | 2 | 3, abierta = false | true | 'tapa', gente = false })
         etapa 1: la sala; 2: suma la mesa del té afuera y el tablón de avisos; 3: suma la cocina anexa.
         abierta: true = maqueta sin techo (se ve el interior); 'tapa' = el techo levantado en bisagra por el borde de atrás.
         gente: pone la gente del boceto (el juego pone la suya con `gente()` de comun.js). userData: { w, d, puerta: [x, z],
         asientos: [[x, z, rot]...] (los bancos, en coordenadas del grupo, con y = userData.piso) }
     casaTipo(K, tipo, { estado = 'vacia', etapa = 1, gente = true })
         tipo: 'granja' | 'libros' | 'galesa' | 'hermanos' | 'tienda' (TIPOS)
         estado: 'vacia' | 'recibido' | 'hermanos' | 'extraña' | 'volvio' (ESTADOS)
         etapa: 1 | 2 | 3 (el «Cava por la victoria»: 2 suma la parcela, 3 la parcela con trigo y papas)
         userData: { tipo, estado, w, d, E, puerta: [x, z] (donde se para el niño), escalon: [x, z], camas }
         Con `gente: false` no pone niños (el juego pone los suyos en `userData.puerta`).
     buzonCarta(K, { carta = true })   el buzón rojo (a escala de la gente) con la carta asomando de la boca
     aviso(K, texto, w, h)             un rótulo de tela o cartón con texto (la sala, la tienda, «Croeso»)
   Lo que se anima (humo de la chimenea) lleva userData.animar: úsese con animarTodo(grupo, t, dt).
   ============================================================ */
import * as THREE from 'three';
import {
  CW, pon, r2, O, h3, fundir, animarTodo, textura, propia, matM, cajaM, cinta,
  techoPizarra, geoHastial, chimenea, ventana, puerta, buzon, maleta, gente as persona, suelo, casaGalesa,
} from './comun.js';

export const FILA = {
  titulo: '2 · La sala del pueblo y las casas del gesto', clase: 'tablero', propio: true,
  sub: '«hacer sitio»: la sala donde los niños esperan con el té del WVS, y las casas que los reciben, cada una con lo que ofrece y con sus estados. Cada tarjeta se encuadra sola',
};
export const TIPOS = ['granja', 'libros', 'galesa', 'hermanos', 'tienda'];
export const ESTADOS = ['vacia', 'recibido', 'hermanos', 'extraña', 'volvio'];
export const ESCALA = 1.4;
const E = ESCALA;                       // cuánto se agranda cada casa respecto de la de comun.js
const C = { madera: '#8a6a48', maderaD: '#6e5238', maderaL: '#b08c62', tela: '#efeadf', paja: '#d8b45a', pajaD: '#bf9a45', tierra: '#6e5a44', col: '#6a9a46', colD: '#4f7d38', papel: '#efe4c8' };

/* ---------- un rótulo con texto (canvas) ---------- */
export function aviso(K, texto, w = 0.5, h = 0.12, { fondo = '#2f4a3a', tinta = '#f2efe6', borde = '#d9c9a0' } = {}) {
  const tex = textura(`cw-av-${texto}-${fondo}`, 256, Math.max(16, Math.round(256 * h / w)), (g, cw, ch) => {
    g.fillStyle = fondo; g.fillRect(0, 0, cw, ch); g.strokeStyle = borde; g.lineWidth = 5; g.strokeRect(5, 5, cw - 10, ch - 10);
    g.fillStyle = tinta; g.font = `bold ${Math.round(ch * 0.5)}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(texto, cw / 2, ch / 2 + 2);
  });
  return new THREE.Mesh(propia(new THREE.PlaneGeometry(w, h)), K.matMapa(tex));
}
const caja = (g, K, w, h, d, color, x, y, z, op = {}) => pon(g, K.malla(K.caja(r2(w), r2(h), r2(d)), color, op.sin ? { sinTinta: true } : O(op.gr ?? 0.0015)), x, y, z);

/* ---------- las piezas chicas ---------- */
/* el escalón de la puerta, la parcela del huerto, la vaca, la bicicleta, la tendedera... en la escala de comun.js (se agrandan con la casa) */
function vaca(K) {
  const g = new THREE.Group();
  caja(g, K, 0.3, 0.14, 0.13, '#ece8dc', 0, 0.2, 0);
  caja(g, K, 0.1, 0.15, 0.135, '#2b2b2e', -0.06, 0.205, 0); caja(g, K, 0.08, 0.1, 0.133, '#2b2b2e', 0.09, 0.21, 0);
  caja(g, K, 0.09, 0.09, 0.09, '#e6e0d2', 0.19, 0.25, 0); caja(g, K, 0.04, 0.045, 0.06, '#d9a8a0', 0.245, 0.235, 0);
  for (const [x, z] of [[-0.11, -0.045], [-0.11, 0.045], [0.11, -0.045], [0.11, 0.045]]) caja(g, K, 0.03, 0.14, 0.03, '#d9d3c4', x, 0.07, z);
  caja(g, K, 0.012, 0.1, 0.012, '#2b2b2e', -0.16, 0.2, 0);
  return g;
}
function bici(K) {
  const g = new THREE.Group();
  for (const x of [-0.11, 0.11]) { const r = K.malla(K.toro(0.07, 0.008, Math.PI * 2, 0.5), '#2d2d30', O(0.001)); r.position.set(x, 0.078, 0); g.add(r); }
  g.add(cinta(K, [-0.11, 0.078, 0], [0, 0.07, 0], 0.012, CW.puertaAzul, { sinTinta: true }));
  g.add(cinta(K, [0, 0.07, 0], [0.07, 0.17, 0], 0.012, CW.puertaAzul, { sinTinta: true }));
  g.add(cinta(K, [-0.11, 0.078, 0], [-0.04, 0.17, 0], 0.012, CW.puertaAzul, { sinTinta: true }));
  g.add(cinta(K, [-0.04, 0.17, 0], [0.07, 0.17, 0], 0.012, CW.puertaAzul, { sinTinta: true }));
  g.add(cinta(K, [0.11, 0.078, 0], [0.075, 0.18, 0], 0.01, '#2d2d30', { sinTinta: true }));
  caja(g, K, 0.07, 0.05, 0.08, C.maderaL, 0.13, 0.21, 0);                         // la canasta delantera
  caja(g, K, 0.06, 0.012, 0.03, '#2d2d30', -0.045, 0.185, 0, { sin: true });
  return g;
}
function cajonManzanas(K) {
  const g = new THREE.Group();
  caja(g, K, 0.14, 0.06, 0.1, C.maderaL, 0, 0.03, 0);
  for (let i = 0; i < 6; i++) pon(g, K.malla(K.esfera(0.02, 0.5), i % 3 ? CW.rojo : '#d8b04a', { sinTinta: true }), -0.045 + (i % 3) * 0.045, 0.072, (i < 3 ? -1 : 1) * 0.024);
  return g;
}
/* la tendedera de ropa chica entre dos postes (a lo largo de x): camisas, pantalones cortos y calcetines */
function tendedera(K, L = 0.5, { prendas = 4, una = false } = {}) {
  const g = new THREE.Group(), y = 0.46;
  for (const s of [-1, 1]) caja(g, K, 0.014, y + 0.03, 0.014, C.maderaD, s * L / 2, y / 2, 0, { sin: true });
  g.add(cinta(K, [-L / 2, y, 0], [L / 2, y, 0], 0.005, '#d8d2c0', { sinTinta: true }));
  const ropa = [['#c4423a', 0.1, 0.12], ['#e6b73c', 0.08, 0.09], ['#3f6fb0', 0.1, 0.12], ['#f2efe6', 0.09, 0.1], ['#c4423a', 0.07, 0.08], ['#3f9a5a', 0.09, 0.11]];
  const lista = una ? [['#3f6fb0', 0.09, 0.11]] : ropa.slice(0, prendas);
  lista.forEach(([c, w, hh], i) => caja(g, K, w, hh, 0.008, c, una ? L * 0.15 : -L / 2 + L * (i + 0.65) / (lista.length + 0.3), y - hh / 2, 0, { sin: true }));
  return g;
}
/* la parcela del «Cava por la victoria»: tierra con surcos; etapa 1 solo pasto, 2 repollos, 3 con trigo dorado y papas */
function parcela(K, w, d, etapa) {
  const g = new THREE.Group();
  caja(g, K, w, 0.02, d, C.tierra, 0, 0.01, 0);
  const filas = Math.max(2, Math.round(d / 0.09));
  for (let f = 0; f < filas; f++) {
    const z = -d / 2 + d * (f + 0.5) / filas;
    caja(g, K, w * 0.96, 0.012, 0.025, '#5a4a38', 0, 0.024, z, { sin: true });
    const n = Math.max(2, Math.round(w / 0.07));
    for (let i = 0; i < n; i++) {
      const x = -w / 2 + w * (i + 0.5) / n;
      if (etapa >= 3 && f % 2) pon(g, K.malla(K.cono(0.012, 0.13, 4), '#d9b84a', { sinTinta: true }), x, 0.085, z);
      else pon(g, K.malla(K.esfera(0.028, 0.5), f % 2 ? C.colD : C.col, { sinTinta: true }), x, 0.045, z);
    }
  }
  return g;
}
function pajar(K) {
  const g = new THREE.Group();
  pon(g, K.malla(K.cilindro(0.1, 0.11, 0.05, 10), C.pajaD, O(0.0012)), 0, 0.025, 0);
  pon(g, K.malla(K.cono(0.12, 0.24, 10), C.paja, O(0.002)), 0, 0.17, 0);
  return g;
}
/* una vallita de tablas */
function valla(K, L) {
  const g = new THREE.Group(), n = Math.max(2, Math.round(L / 0.12));
  for (let i = 0; i <= n; i++) caja(g, K, 0.016, 0.1, 0.016, C.maderaD, -L / 2 + L * i / n, 0.05, 0, { sin: true });
  for (const y of [0.04, 0.08]) caja(g, K, L, 0.012, 0.01, C.maderaL, 0, y, 0, { sin: true });
  return g;
}
/* los dos paños de cortina de tela atados a los lados de una ventana (miran a +z) */
function cortinas(K, w, h, color = '#d9c9a4') {
  const g = new THREE.Group();
  for (const s of [-1, 1]) { const c = caja(g, K, w * 0.26, h * 0.95, 0.014, color, s * w * 0.36, 0, 0.003, { sin: true }); c.rotation.z = -s * 0.06; }
  return g;
}
/* el dragón rojo de Gales (Y Ddraig Goch) sobre el blanco y el verde */
const texBandera = () => textura('cw-ddraig', 96, 64, (g, w, h) => {
  g.fillStyle = '#f2efe6'; g.fillRect(0, 0, w, h / 2); g.fillStyle = '#2f7a3f'; g.fillRect(0, h / 2, w, h / 2);
  g.fillStyle = '#c22a2e';
  g.beginPath(); g.moveTo(14, 44); g.quadraticCurveTo(22, 20, 44, 26); g.quadraticCurveTo(52, 14, 70, 18); g.lineTo(80, 12); g.lineTo(76, 24); g.quadraticCurveTo(66, 30, 56, 34);
  g.quadraticCurveTo(66, 48, 48, 54); g.lineTo(52, 48); g.quadraticCurveTo(36, 44, 24, 54); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(40, 26); g.lineTo(32, 10); g.lineTo(52, 22); g.closePath(); g.fill();    // el ala
});
function bandera(K) {
  const g = new THREE.Group();
  pon(g, K.malla(K.cilindro(0.008, 0.01, 0.62, 6), '#cfc7b4', { sinTinta: true }), 0, 0.31, 0);
  pon(g, K.malla(K.esfera(0.016, 0.4), '#c9a54a', { sinTinta: true }), 0, 0.63, 0);
  const f = new THREE.Mesh(propia(new THREE.PlaneGeometry(0.26, 0.17)), K.matMapa(texBandera())); f.material.side = THREE.DoubleSide; f.position.set(0.13, 0.54, 0.004); g.add(f);
  return g;
}
/* el libro abierto del cartel (dos tapas y sus hojas) y el estante de la ventana */
function libroAbierto(K) {
  const g = new THREE.Group();
  for (const s of [-1, 1]) { const m = caja(g, K, 0.09, 0.014, 0.12, '#f2efe6', s * 0.047, 0.012, 0, {}); m.rotation.z = -s * 0.2; caja(g, K, 0.095, 0.01, 0.13, s > 0 ? '#2f4a7a' : '#7a2e3a', s * 0.05, 0.003, 0, { sin: true }).rotation.z = -s * 0.2; }
  return g;
}
const LOMOS = ['#7a2e3a', '#2f4a7a', '#d6b35c', '#3f5e4a', '#8a5a48', '#e4d9bf', '#5d6c57'];
function estante(K, w = 0.15, h = 0.2) {
  const g = new THREE.Group();
  caja(g, K, w + 0.02, h + 0.02, 0.05, C.maderaD, 0, 0, 0.025);
  for (let f = 0; f < 3; f++) for (let i = 0; i < 6; i++) {
    const alto = 0.045 + h3(f, i, 4) * 0.02;
    caja(g, K, 0.017, alto, 0.04, LOMOS[(f * 3 + i * 2) % LOMOS.length], -w / 2 + 0.017 + i * 0.022, -h / 2 + 0.04 + f * 0.062 - (0.0675 - alto) / 2 + 0.01, 0.04, { sin: true });
  }
  return g;
}
function toldo(K, w) {
  const g = new THREE.Group(), n = Math.max(4, Math.round(w / 0.045));
  const pl = new THREE.Group(); pl.rotation.x = 0.55; g.add(pl);
  for (let i = 0; i < n; i++) caja(pl, K, w / n, 0.012, 0.15, i % 2 ? '#f2efe6' : CW.rojo, -w / 2 + w * (i + 0.5) / n, 0, 0.075, { sin: true });
  for (const s of [-1, 1]) caja(g, K, 0.012, 0.2, 0.012, C.maderaD, s * (w / 2 - 0.008), -0.09, 0.115, { sin: true });
  return g;
}

/* ============================================================
   LAS CASAS
   ============================================================ */
const CASA = {
  granja:   { w: 1.25, d: 0.62, pisos: 1, muro: 'piedra', puerta: CW.puertaVerde, techoH: 0.3, chimeneas: 1, semilla: 4 },
  libros:   { w: 1.0, d: 0.6, pisos: 2, muro: 'crema', puerta: CW.puertaAzul, semilla: 7 },
  galesa:   { w: 0.95, d: 0.6, pisos: 2, muro: 'piedra', puerta: CW.puertaRoja, semilla: 9 },
  hermanos: { w: 1.55, d: 0.62, pisos: 2, muro: 'cal', puerta: CW.puertaVerde, semilla: 12 },
  tienda:   { w: 1.2, d: 0.6, pisos: 2, muro: 'cal', puerta: CW.puertaRoja, semilla: 15 },
};
/* dónde caen las ventanas de casaGalesa (el mismo reparto: n huecos, la puerta en el del medio) */
function huecos(w, pisos) {
  const n = Math.max(2, Math.round(w / 0.32)), paso = w / n, ip = Math.floor(n / 2), v = [];
  for (let i = 0; i < n; i++) {
    const x = -w / 2 + paso * (i + 0.5);
    if (i === ip) continue;
    v.push({ x, y: pisos === 2 ? 0.22 : 0.24, h: 0.17, piso: 0, i });
    if (pisos === 2) v.push({ x, y: 0.58, h: 0.15, piso: 1, i });
  }
  return { v, xp: -w / 2 + paso * (ip + 0.5), n, paso, ip };
}
/* sobre cada ventana: el vidrio cálido (la casa habitada de día), los POSTIGOS cerrados (la casa vacía) o la cortina negra a
   medio correr arriba (de esa casa alguien volvió) */
function luzVentanas(K, g, w, d, pisos, modo) {
  const { v } = huecos(w, pisos);
  for (const q of v) {
    const z = d / 2 + 0.006;
    if (modo === 'calida') caja(g, K, 0.112, q.h - 0.012, 0.004, '#f5d88c', q.x, q.y, z + 0.0125, { sin: true });
    if (modo === 'postigos') {
      for (const s of [-1, 1]) {
        caja(g, K, 0.066, q.h + 0.012, 0.012, '#3f6a85', q.x + s * 0.034, q.y, z + 0.016, { sin: true });
        for (const k of [-1, 0, 1]) caja(g, K, 0.06, 0.006, 0.014, '#2c4c62', q.x + s * 0.034, q.y + k * q.h * 0.28, z + 0.0165, { sin: true });
      }
    }
    if (modo === 'volvio' && q.piso === 1) caja(g, K, 0.067, q.h - 0.01, 0.006, CW.cortina, q.x + 0.032, q.y, z + 0.0125, { sin: true });
  }
}
/* la puerta se agranda (no la casa): una hoja más alta delante de la de casaGalesa, para que un niño pase por ella */
function puertaGrande(K, g, tipo, x, zf, color) {
  const p = puerta(K, { color }); p.scale.setScalar(1.7); p.position.set(x, 0, zf + 0.012); g.add(p);
}
/* la verja del jardín con su portillo: cerrado (la hoja cruza el hueco) o abierto (la hoja gira hacia afuera) */
function verja(K, w0, xp, zf, abierta) {
  const g = new THREE.Group(), z = zf + 0.5, x0 = -w0 / 2 - 0.12, x1 = w0 / 2 + 0.12, gap = 0.16;
  const tramo = (a, b) => { const n = Math.max(2, Math.round((b - a) / 0.07)); for (let i = 0; i <= n; i++) caja(g, K, 0.012, 0.13, 0.012, '#eae4d4', a + (b - a) * i / n, 0.065, z, { sin: true }); for (const y of [0.04, 0.1]) caja(g, K, b - a, 0.012, 0.01, '#eae4d4', (a + b) / 2, y, z, { sin: true }); };
  tramo(x0, xp - gap); tramo(xp + gap, x1);
  const hoja = new THREE.Group(); hoja.position.set(xp - gap, 0, z);
  const L = gap * 2; for (let i = 0; i <= 4; i++) caja(hoja, K, 0.012, 0.12, 0.012, '#eae4d4', L * i / 4, 0.06, 0, { sin: true }); for (const y of [0.04, 0.1]) caja(hoja, K, L, 0.012, 0.01, '#eae4d4', L / 2, y, 0, { sin: true });
  hoja.rotation.y = abierta ? -1.35 : 0; g.add(hoja);
  return g;
}

/* la casa de un tipo, sin estado, a escala de comun.js: { h: Group, d, w, ... } */
function armarCasa(K, tipo, etapa) {
  const op = CASA[tipo], h = new THREE.Group(), { w, d, pisos } = op;
  const casa = casaGalesa(K, op); h.add(casa);
  const hm = pisos === 2 ? 0.78 : 0.5, hz = huecos(w, pisos), zf = d / 2;
  const ex = new THREE.Group(); h.add(ex);
  if (tipo === 'granja') {
    // el establo anexo al oeste, con su portón y el techo bajo; el pajar; la vaca; el huerto y la valla
    const an = new THREE.Group(); an.position.set(-w / 2 - 0.3, 0, -0.04);
    pon(an, K.malla(cajaM(0.6, 0.4, 0.5, 'mamp'), matM(K, 'mamp'), O(0.003)), 0, 0.2, 0);
    pon(an, K.malla(geoHastial(0.6, 0.5, 0.14), matM(K, 'mamp'), O(0.003)), 0, 0.4, 0);
    const t = techoPizarra(K, 0.7, 0.58, 0.16); t.position.y = 0.38; an.add(t);
    caja(an, K, 0.26, 0.3, 0.02, C.maderaD, 0, 0.15, 0.255); caja(an, K, 0.24, 0.02, 0.022, C.maderaL, 0, 0.2, 0.256, { sin: true });
    ex.add(an);
    pon(ex, pajar(K), w / 2 + 0.28, 0, -0.05);
    { const v = pon(ex, vaca(K), -w / 2 - 0.14, 0, zf + 0.3); v.rotation.y = 0.35; v.scale.setScalar(1.7); }
    pon(ex, parcela(K, 0.62, 0.34, Math.max(2, etapa)), w / 2 + 0.2, 0, zf + 0.34);
    pon(ex, valla(K, 0.62), w / 2 + 0.2, 0, zf + 0.58);
    pon(ex, valla(K, 0.5), -w / 2 - 0.1, 0, zf + 0.5);
  }
  if (tipo === 'libros') {
    // el estante lleno de libros en la ventana de abajo, el cartel con el libro abierto y los libros apilados en el escalón
    const q = hz.v.find(v => v.piso === 0 && v.i === 0), es = estante(K); es.position.set(q.x, q.y + 0.01, zf + 0.026); ex.add(es);
    const q2 = hz.v.find(v => v.piso === 0 && v.i === hz.n - 1); const es2 = estante(K); es2.position.set(q2.x, q2.y + 0.01, zf + 0.026); ex.add(es2);
    const br = new THREE.Group(); br.position.set(hz.xp + 0.16, 0.42, zf + 0.01); ex.add(br);
    caja(br, K, 0.012, 0.012, 0.14, C.maderaD, 0, 0, 0.07, { sin: true });
    const car = aviso(K, 'LIBROS', 0.17, 0.065, { fondo: '#f2efe6', tinta: '#2f4a7a', borde: '#2f4a7a' }); car.position.set(0, -0.045, 0.135); br.add(car);
    const lb = libroAbierto(K); lb.position.set(0, 0.03, 0.135); br.add(lb);
    [[0, '#7a2e3a'], [1, '#2f4a7a'], [2, '#d6b35c'], [3, '#3f5e4a']].forEach(([i, c]) => caja(ex, K, 0.1 - i * 0.008, 0.022, 0.07, c, hz.xp - 0.2, 0.06 + i * 0.022, zf + 0.1, {}));
  }
  if (tipo === 'galesa') {
    // la bandera del dragón, el aviso «CROESO» (bienvenido, en galés) sobre la puerta y la turba apilada
    { const bd = pon(ex, bandera(K), -w / 2 - 0.2, 0, zf + 0.22); bd.scale.setScalar(1.35); }
    const cr = aviso(K, 'CROESO', 0.2, 0.06, { fondo: '#2f6a3f', tinta: '#f2efe6', borde: '#f2efe6' }); cr.position.set(hz.xp, 0.38, zf + 0.026); ex.add(cr);
    for (let f = 0; f < 3; f++) for (let i = 0; i < 4 - f; i++) caja(ex, K, 0.06, 0.035, 0.05, f % 2 ? '#4a3b2e' : '#3d3126', -w / 2 - 0.1 + (i - (3 - f) / 2) * 0.063, 0.02 + f * 0.036, zf - 0.08, { sin: true });
  }
  if (tipo === 'hermanos') {
    // el anexo del este con su propia puerta y dos ventanas, y dos buhardillas con dos camas
    const an = casaGalesa(K, { w: 0.78, d: 0.54, pisos: 1, muro: 'cal', puerta: CW.puertaAzul, techoH: 0.27, chimeneas: 1, semilla: 3 });
    an.position.set(w / 2 + 0.36, 0, 0.0); ex.add(an);
    for (const s of [-1, 1]) {
      const bx = s * 0.45, bu = new THREE.Group(); bu.position.set(bx, 0, 0);
      caja(bu, K, 0.17, 0.15, 0.15, CW.cal, 0, hm + 0.2, 0.17); const t = techoPizarra(K, 0.2, 0.2, 0.09); t.rotation.y = Math.PI / 2; t.position.set(0, hm + 0.275, 0.17); bu.add(t);
      const vv = ventana(K, { w: 0.09, h: 0.09 }); vv.position.set(0, hm + 0.2, 0.17 + 0.075 + 0.005); bu.add(vv);
      ex.add(bu);
    }
    ex.userData.annex = true;
  }
  if (tipo === 'tienda') {
    // el toldo a rayas sobre el escaparate, el rótulo, los cajones de manzanas y la bicicleta de reparto
    const q = hz.v.find(v => v.piso === 0 && v.i === 0), tw = toldo(K, 0.44); tw.position.set(-w / 2 + 0.27, 0.36, zf + 0.012); ex.add(tw);
    const ro = aviso(K, 'STORES', 0.34, 0.08, { fondo: '#3b3a45', tinta: '#e9d9a8', borde: '#e9d9a8' }); ro.position.set(-w / 2 + 0.3, 0.435, zf + 0.012); ex.add(ro);
    caja(ex, K, 0.34, 0.06, 0.1, C.maderaD, -w / 2 + 0.27, 0.03, zf + 0.09);
    pon(ex, cajonManzanas(K), -w / 2 + 0.18, 0.06, zf + 0.09); pon(ex, cajonManzanas(K), -w / 2 + 0.34, 0.06, zf + 0.09);
    const bb = bici(K); bb.scale.setScalar(1.8); bb.position.set(hz.xp + 0.45, 0, zf + 0.14); bb.rotation.y = 0.45; ex.add(bb);
    void q;
  }
  // el «Cava por la victoria»: desde la etapa 2 una parcela chica junto a las casas que no son la granja
  if (etapa >= 2 && tipo !== 'granja') pon(ex, parcela(K, 0.5, 0.26, etapa), -w / 2 - 0.34, 0, zf + 0.2);
  const ancho = tipo === 'hermanos' ? w + 0.78 : w;
  h.userData = { w: ancho, d, xp: hz.xp, zf, hm, paso: hz.paso, w0: w };
  return h;
}

/* LA CASA DE UN TIPO EN UN ESTADO (ver la interfaz arriba). Cinco señales grandes, una por estado:
   vacia: postigos azules cerrados, sin humo, jardín sin nada y la verja cerrada
   recibido: humo en la chimenea, ropa chica de color tendida y un niño jugando con su pelota delante
   hermanos: tres niños, más ropa tendida (dos tendederas) y humo
   extraña: el niño solo sentado en el escalón, de frente, con la maleta al lado; sin humo y sin luz
   volvio: la verja abierta, sin maleta, la ropa descolgada salvo una prenda olvidada, la cortina de arriba a medio correr */
export function casaTipo(K, tipo = 'granja', { estado = 'vacia', etapa = 1, gente = true, verja: conVerja = true } = {}) {
  const out = new THREE.Group(), base = armarCasa(K, tipo, etapa), U = base.userData, op = CASA[tipo];
  const hab = estado === 'recibido' || estado === 'hermanos';
  luzVentanas(K, base, op.w, op.d, op.pisos, hab ? 'calida' : estado === 'vacia' ? 'postigos' : estado === 'volvio' ? 'volvio' : null);
  puertaGrande(K, base, tipo, U.xp, U.zf, op.puerta);
  caja(base, K, 0.34, 0.07, 0.2, CW.piedraD, U.xp, 0.035, U.zf + 0.1);          // el escalón
  if (conVerja) base.add(verja(K, U.w0, U.xp, U.zf, estado === 'volvio'));
  // la ropa chica: bien colorida donde vive un niño; una sola prenda olvidada donde alguien volvió
  const tx = U.w0 / 2 + (tipo === 'hermanos' ? 1.0 : tipo === 'granja' ? 0.8 : 0.5), tz = U.zf + 0.22;
  if (hab) { const t = tendedera(K, 0.48, { prendas: estado === 'hermanos' ? 6 : 4 }); t.position.set(tx, 0, tz); base.add(t); if (estado === 'hermanos') { const t2 = tendedera(K, 0.48, { prendas: 5 }); t2.position.set(tx, 0, tz + 0.2); base.add(t2); } }
  if (estado === 'volvio') { const t = tendedera(K, 0.48, { una: true }); t.position.set(tx, 0, tz); base.add(t); }
  base.scale.setScalar(E); out.add(base);
  if (hab) {
    const hm = U.hm, H = op.techoH ?? op.d * 0.55, humo = new THREE.Group();
    for (let i = 0; i < 5; i++) humo.add(K.malla(K.esfera(0.06, 0.5), i % 2 ? CW.humo : CW.humoD, { sinTinta: true, sombra: false }));
    const x0 = op.w / 2 - 0.06, y0 = hm + H + 0.2;
    const mover = t => humo.children.forEach((b, i) => { const f = ((t * 0.22 + i / 5) % 1); b.position.set(x0 + f * 0.2, y0 + f * 0.6, Math.sin(i * 2 + t) * 0.015); b.scale.setScalar((0.6 + f * 1.2) * 0.95); });
    mover(0); humo.userData.vivo = true; humo.userData.animar = t => mover(t); base.add(humo);
  }
  const px = U.xp * E, pz = (U.zf + 0.2) * E;
  out.userData = { tipo, estado, w: U.w * E, d: op.d * E, E, puerta: [px, pz], escalon: [px, (U.zf + 0.1) * E], camas: tipo === 'hermanos' ? 2 : 1 };
  if (!gente) return out;
  const sem = { granja: 3, libros: 8, galesa: 11, hermanos: 14, tienda: 20 }[tipo], zj = (U.zf + 0.36) * E;
  const chico = (x, z, r, t, s, pose = 'quieto') => persona(K, x, z, r, { tipo: t, semilla: sem + s, pose, etiqueta: false, mascara: false, maleta: false });
  const pelota = (x, z) => { const b = K.malla(K.esfera(0.07, 0.5), CW.rojo, { sinTinta: true }); b.position.set(x, 0.07, z); b.userData.maleta = true; return b; };
  if (estado === 'recibido') { out.add(chico(px - 0.1, zj, Math.PI / 4, tipo === 'galesa' ? 'evacuada' : 'evacuado', 1, 'andar')); out.add(pelota(px + 0.3, zj + 0.08)); }
  if (estado === 'hermanos') {
    out.add(chico(px - 0.3, zj, Math.PI / 4, 'evacuado', 1, 'andar')); out.add(chico(px + 0.05, zj + 0.05, Math.PI / 4 + 0.15, 'evacuada', 2)); out.add(chico(px + 0.4, zj, Math.PI / 4 - 0.2, 'evacuado', 4, 'andar'));
  }
  if (estado === 'extraña') {
    // solo en el escalón, de frente a la cámara, con su maleta a un lado; sentado y quieto
    const [ex, ez] = out.userData.escalon;
    const n = persona(K, ex, ez + 0.02, Math.PI / 4, { tipo: 'evacuado', semilla: sem + 3, pose: 'sentado', e: { asiento: 0.09 }, etiqueta: true, mascara: true, maleta: false }); n.position.y = 0.1; out.add(n);
    const m = maleta(K); m.userData.maleta = true; m.position.set(ex + 0.38, 0.11, ez + 0.12); m.rotation.y = 0.5; out.add(m);
  }
  return out;
}

/* ============================================================
   EL BUZÓN CON LA CARTA
   ============================================================ */
export function buzonCarta(K, { carta = true } = {}) {
  const g = new THREE.Group(), b = buzon(K); g.add(b);
  if (carta) {
    const c = caja(b, K, 0.075, 0.045, 0.006, '#f6f1e2', 0.0, 0.3, 0.083, { sin: true }); c.rotation.z = -0.25;
    caja(b, K, 0.03, 0.02, 0.007, '#c22a2e', 0.012, 0.298, 0.087, { sin: true }).rotation.z = -0.25;     // el sello
  }
  g.scale.setScalar(1.9);
  return g;
}

/* ============================================================
   LA SALA DEL PUEBLO
   ============================================================ */
const SW = 4.4, SD = 2.4, SHM = 1.5, SHT = 0.95, Y0 = 0.08, VS = 3.4;
const texLista = () => textura('cw-lista', 96, 128, (g, w, h) => {
  g.fillStyle = '#efe4c8'; g.fillRect(0, 0, w, h); g.fillStyle = '#7a2e3a'; g.fillRect(0, 0, w, 16);
  g.fillStyle = '#f2efe6'; g.font = 'bold 12px sans-serif'; g.textAlign = 'center'; g.fillText('BILLETING', w / 2, 12);
  g.fillStyle = '#6a6252';
  for (let i = 0; i < 9; i++) { const y = 26 + i * 11; g.fillRect(8, y, 14, 3); g.fillRect(28, y, 36 + (i * 7) % 24, 2); g.fillRect(w - 20, y - 1, 8, 5); }
});
function banco(g, K, x, z, L) {
  caja(g, K, L, 0.045, 0.26, C.maderaL, x, Y0 + 0.2, z);
  for (const s of [-1, 1]) caja(g, K, 0.04, 0.18, 0.22, C.maderaD, x + s * (L / 2 - 0.1), Y0 + 0.09, z);
}
function mesaTe(g, K, x, z, L) {
  caja(g, K, L, 0.04, 0.5, C.tela, x, Y0 + 0.52, z);
  caja(g, K, L, 0.012, 0.52, '#c9d3da', x, Y0 + 0.5, z, { sin: true });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) caja(g, K, 0.035, 0.5, 0.035, C.maderaD, x + sx * (L / 2 - 0.08), Y0 + 0.25, z + sz * 0.2, { sin: true });
  // la tetera grande, la urna de té, las tazas y los sándwiches
  pon(g, K.malla(K.cilindro(0.075, 0.09, 0.2, 10), '#b8b4aa', O(0.0015)), x - L * 0.3, Y0 + 0.64, z);
  pon(g, K.malla(K.cilindro(0.04, 0.04, 0.025, 8), '#8a8680', { sinTinta: true }), x - L * 0.3, Y0 + 0.76, z);
  caja(g, K, 0.1, 0.02, 0.025, '#b8b4aa', x - L * 0.3 + 0.11, Y0 + 0.66, z, { sin: true });
  const n = Math.max(3, Math.round(L / 0.2));
  for (let i = 0; i < n; i++) {
    const px = x - L * 0.12 + i * (L * 0.5 / n) + 0.04, pz = z + (i % 2 ? 0.1 : -0.08);
    pon(g, K.malla(K.cilindro(0.035, 0.028, 0.045, 8), '#f4f1e8', O(0.001)), px, Y0 + 0.565, pz);
    if (i % 3 === 0) caja(g, K, 0.16, 0.02, 0.12, '#f4f1e8', px + 0.08, Y0 + 0.552, z - pz * 0 + 0.02, { sin: true });
  }
  pon(g, K.malla(K.cilindro(0.09, 0.09, 0.14, 10), '#9aa0a6', O(0.0015)), x + L * 0.38, Y0 + 0.62, z);
}
function interior(K, g) {
  // el piso de tablas y el zócalo
  caja(g, K, SW, 0.02, SD, '#c9a878', 0, Y0 + 0.008, 0, { sin: true });
  for (let i = 0; i < 9; i++) caja(g, K, SW, 0.004, 0.012, '#a88a60', 0, Y0 + 0.02, -SD / 2 + 0.2 + i * (SD - 0.4) / 8, { sin: true });
  // la lista del oficial de alojamiento en la pared de atrás, con su cartel del WVS
  const li = new THREE.Mesh(propia(new THREE.PlaneGeometry(0.62, 0.84)), K.matMapa(texLista())); li.position.set(0.3, Y0 + 1.0, -SD / 2 + 0.16 + 0.006); g.add(li);
  for (const [dx, dy] of [[-0.27, 0.4], [0.27, 0.4]]) pon(g, K.malla(K.esfera(0.018, 0.4), '#c22a2e', { sinTinta: true }), 0.3 + dx, Y0 + 1.0 + dy, -SD / 2 + 0.16 + 0.014);
  const wv = aviso(K, 'W.V.S.', 0.5, 0.14, { fondo: CW.verdeWvs, tinta: '#f2efe6', borde: CW.burdeo }); wv.position.set(1.65, Y0 + 1.22, -SD / 2 + 0.16 + 0.006); g.add(wv);
  // las ventanas del fondo, con su cinta
  for (const x of [-1.55, 1.1]) { const v = ventana(K, { cinta: true }); v.scale.setScalar(VS * 0.9); v.position.set(x, Y0 + 0.9, -SD / 2 + 0.16 + 0.03); g.add(v); }
  // los bancos del fondo, donde esperan, y las mesas del té a la derecha
  banco(g, K, -1.2, -0.82, 1.9);
  mesaTe(g, K, 1.25, -0.5, 1.9);
  banco(g, K, 1.25, 0.1, 1.5);
}
/* los asientos de los bancos del fondo, en coordenadas del grupo */
const ASIENTOS = [[-1.85, -0.8, 0], [-1.5, -0.8, 0.05], [-1.15, -0.8, -0.05], [-0.8, -0.8, 0.05]];
function sala(K, { etapa = 1, abierta = false, gente: conGente = false } = {}) {
  const g = new THREE.Group(), cerrada = !abierta;
  const piedra = (w, h, d) => K.malla(cajaM(w, h, d, 'mamp'), matM(K, 'mamp'), O(0.003));
  caja(g, K, SW + 0.14, Y0, SD + 0.14, CW.piedraD, 0, Y0 / 2, 0);                                        // el zócalo corrido
  if (cerrada) {
    pon(g, piedra(SW, SHM, SD), 0, Y0 + SHM / 2, 0);
    const ha = K.malla(geoHastial(SW, SD, SHT), matM(K, 'mamp'), O(0.003)); ha.position.y = Y0 + SHM; g.add(ha);
  } else {
    pon(g, piedra(SW, SHM, 0.16), 0, Y0 + SHM / 2, -SD / 2 + 0.08);                                       // el muro de atrás, entero
    pon(g, piedra(0.16, SHM, SD), -SW / 2 + 0.08, Y0 + SHM / 2, 0);                                       // el costado de atrás
    const ha = K.malla(geoHastial(0.16, SD, SHT), matM(K, 'mamp'), O(0.003)); ha.position.set(-SW / 2 + 0.08, Y0 + SHM, 0); g.add(ha);
    pon(g, piedra(SW, 0.22, 0.16), 0, Y0 + 0.11, SD / 2 - 0.08);                                          // los frentes, cortados bajo
    pon(g, piedra(0.16, 0.22, SD), SW / 2 - 0.08, Y0 + 0.11, 0);
    interior(K, g);
  }
  // el techo de pizarra: entero, quitado o levantado en bisagra
  if (cerrada || abierta === 'tapa') {
    const t = techoPizarra(K, SW + 0.2, SD + 0.26, SHT + 0.06);
    if (abierta === 'tapa') { const piv = new THREE.Group(); piv.position.set(0, Y0 + SHM - 0.02, -(SD + 0.26) / 2); t.position.z = (SD + 0.26) / 2; piv.add(t); piv.rotation.x = -1.2; g.add(piv); }
    else { t.position.y = Y0 + SHM - 0.02; g.add(t); }
  }
  const ch = chimenea(K, { w: 0.34, d: 0.26, h: 0.62 }); ch.position.set(-SW / 2 + 0.25, Y0 + SHM + SHT * 0.55, -0.1); g.add(ch);
  if (cerrada) {
    // el porche de piedra con su frontón, la puerta verde de dos hojas y el cartel
    pon(g, piedra(1.3, 1.35, 0.8), 0, Y0 + 1.35 / 2, SD / 2 + 0.4);
    const pt = techoPizarra(K, 0.92, 1.56, 0.4); pt.rotation.y = Math.PI / 2; pt.position.set(0, Y0 + 1.33, SD / 2 + 0.4); g.add(pt);
    const ph = K.malla(geoHastial(0.04, 1.3, 0.38), matM(K, 'mamp'), O(0.002)); ph.rotation.y = Math.PI / 2; ph.position.set(0, Y0 + 1.35, SD / 2 + 0.78); g.add(ph);
    const pu = puerta(K, { color: CW.puertaVerde, w: 0.2 }); pu.scale.setScalar(3.4); pu.position.set(0, Y0, SD / 2 + 0.8 + 0.005); g.add(pu);
    const car = aviso(K, 'PARISH HALL', 0.9, 0.2, { fondo: '#f2efe6', tinta: '#2f4a3a', borde: '#2f4a3a' }); car.position.set(0, Y0 + 1.22, SD / 2 + 0.8 + 0.012); g.add(car);
    for (const x of [-1.4, -0.9, 0.9, 1.4]) { const v = ventana(K, { cinta: true }); v.scale.setScalar(VS * 0.95); v.position.set(x, Y0 + 0.82, SD / 2 + 0.03); g.add(v); }
    for (const z of [-0.5, 0.5]) { const v = ventana(K, { cinta: true }); v.scale.setScalar(VS * 0.95); v.rotation.y = Math.PI / 2; v.position.set(SW / 2 + 0.03, Y0 + 0.82, z); g.add(v); }
  }
  // etapa 2: la mesa del té afuera y el tablón de avisos; etapa 3: la cocina anexa del costado
  if (etapa >= 2 && cerrada) {
    mesaTe(g, K, -1.5, SD / 2 + 0.7, 1.3); g.children[g.children.length - 1].position.y += 0;
    const tab = caja(g, K, 0.7, 0.5, 0.04, C.maderaD, -1.9, Y0 + 1.1, SD / 2 + 0.07); caja(g, K, 0.62, 0.42, 0.01, C.papel, -1.9, Y0 + 1.1, SD / 2 + 0.1, { sin: true }); void tab;
  }
  if (etapa >= 3 && cerrada) {
    const an = new THREE.Group(); an.position.set(SW / 2 + 0.45, 0, -0.1);
    pon(an, piedra(0.9, 0.95, 1.2), 0, Y0 + 0.475, 0);
    const t = techoPizarra(K, 1.05, 1.34, 0.38); t.rotation.y = 0; t.position.y = Y0 + 0.93; an.add(t);
    const c2 = chimenea(K, { w: 0.24, d: 0.2, h: 0.4 }); c2.position.set(0.15, Y0 + 1.1, -0.2); an.add(c2);
    const v = ventana(K, { cinta: true }); v.scale.setScalar(VS * 0.8); v.rotation.y = Math.PI / 2; v.position.set(0.45 + 0.02, Y0 + 0.55, 0.1); an.add(v);
    g.add(an);
  }
  g.userData = { w: SW, d: SD, puerta: [0, SD / 2 + 1.2], asientos: ASIENTOS, piso: Y0 + 0.01 };
  if (conGente) {
    const gt = new THREE.Group(); gt.name = 'gente';
    const P4 = Math.PI / 4;
    if (abierta) {
      // los cuatro del banco, con su etiqueta y su maleta a los pies; las señoras del té; el oficial con su lista; los que esperan
      gt.position.y = Y0 + 0.01;
      ASIENTOS.forEach(([x, z, r], i) => {
        gt.add(persona(K, x, z, r, { tipo: i % 2 ? 'evacuada' : 'evacuado', semilla: 40 + i, pose: 'sentado', e: { asiento: 0.22 }, maleta: false }));
        const m = maleta(K, { color: i % 2 ? CW.maletaL : CW.maleta }); m.scale.setScalar(0.8); m.position.set(x + 0.1, 0.1, z + 0.4 + (i % 2) * 0.05); m.rotation.y = 0.3 * i; gt.add(m);
      });
      gt.add(persona(K, 0.9, -0.98, 0, { tipo: 'wvs', semilla: 61, pose: 'quieto' }));
      gt.add(persona(K, 1.65, -0.98, 0, { tipo: 'wvs', semilla: 62, pose: 'narrar' }));
      gt.add(persona(K, 0.1, -0.35, Math.PI / 4, { tipo: 'maestra', semilla: 63, pose: 'quieto' }));
      gt.add(persona(K, 1.0, 0.55, P4 + 0.2, { tipo: 'evacuado', semilla: 44, pose: 'quieto' }));
      gt.add(persona(K, 1.5, 0.52, P4 - 0.2, { tipo: 'evacuada', semilla: 45, pose: 'quieto', maleta: false }));
      gt.add(persona(K, 1.9, 0.6, P4, { tipo: 'evacuado', semilla: 46, pose: 'quieto', maleta: false }));
    } else {
      // afuera: la cola ante el porche y las señoras del té
      [[0.3, 2.9, 0.2, 50], [-0.4, 3.1, -0.2, 51], [0.9, 3.15, 0.4, 52], [-1.0, 2.95, 0.2, 53], [1.4, 3.0, 0.1, 54]]
        .forEach(([x, z, r, s], i) => gt.add(persona(K, x, z, r, { tipo: i % 2 ? 'evacuada' : 'evacuado', semilla: s, pose: 'quieto', maleta: i % 3 === 2 ? false : undefined })));
      gt.add(persona(K, -1.1, SD / 2 + 1.35, 0.6, { tipo: 'wvs', semilla: 64, pose: 'quieto' }));
      gt.add(persona(K, -1.95, SD / 2 + 1.1, -0.3, { tipo: 'wvs', semilla: 65, pose: 'narrar' }));
    }
    g.add(gt);
  }
  return g;
}
export { sala };

/* ============================================================
   LAS TRES TARJETAS
   ============================================================ */
export function opciones(K) {
  const vivo = grupo => (t, dt) => animarTodo(grupo, t, dt);
  const tri = o => { let n = 0; o.traverseVisible(h => { if (h.isMesh && h.geometry) { const q = h.geometry.index ? h.geometry.index.count : h.geometry.getAttribute('position').count; n += q / 3 * (h.isInstancedMesh ? h.count : 1); } }); return Math.round(n / 1000) + ' k'; };
  const camino = (g, x, z, w, d) => g.add(pon(new THREE.Group(), K.malla(K.caja(r2(w), 0.03, r2(d)), CW.grava, { sinTinta: true, sombra: false }), x, 0.015, z));
  /* pone los grupos en hilera a lo largo de x, uno tras otro (cada uno con su caja), centrados en x = 0 */
  const hilera = (grupos, z, hueco = 0.5, x0 = 0) => {  // → el largo total
    const cajas = grupos.map(o => new THREE.Box3().setFromObject(o)), total = cajas.reduce((a, b) => a + b.max.x - b.min.x, 0) + hueco * (grupos.length - 1);
    let x = -total / 2 + x0;
    grupos.forEach((o, i) => { o.position.x += x - cajas[i].min.x; o.position.z = z; x += cajas[i].max.x - cajas[i].min.x + hueco; });
    return total;
  };
  const alt = new URLSearchParams(location.search).get('sala') === 'b' ? 'tapa' : true;

  // A: la sala por fuera (la cola, el té, la cocina anexa) y por dentro (la maqueta abierta al tocarla)
  const gA = new THREE.Group(), eA = new THREE.Group();
  eA.add(suelo(K, 12.2, 7.6, 0, 1.9, { semilla: 3, matas: 0.35 }));
  camino(eA, 0, 4.2, 11.8, 1.5);
  const sf = sala(K, { etapa: 3, gente: false }), sa = sala(K, { etapa: 1, abierta: alt, gente: false });
  sf.position.set(-3.3, 0, 0.2); sa.position.set(3.4, 0, 0.2); eA.add(sf, sa);
  const bz = buzonCarta(K, { carta: true }); bz.position.set(-0.05, 0, 3.9); bz.rotation.y = 0.3; eA.add(bz);
  fundir(K, eA, 0.005); gA.add(eA);
  for (const [pos, op] of [[sf.position, { etapa: 3 }], [sa.position, { etapa: 1, abierta: alt }]]) {
    const gt = sala(K, { ...op, gente: true }).getObjectByName('gente'); gt.position.add(pos); gA.add(gt);
  }

  // B: las cinco casas tipo, cada una con su rasgo
  /* el suelo justo de un grupo de casas: su caja más medio margen, con el camino en el borde del frente */
  const sueloJusto = (e, grupo, sem, m = 0.55) => {
    const c = new THREE.Box3().setFromObject(grupo), w = c.max.x - c.min.x + m * 2, d = c.max.z - c.min.z + m * 2, cx = (c.max.x + c.min.x) / 2, cz = (c.max.z + c.min.z) / 2;
    e.add(suelo(K, r2(w), r2(d), cx, cz, { semilla: sem, matas: 0.3 })); camino(e, cx, c.max.z + m * 0.45, w, 0.7);
  };
  const gB = new THREE.Group(), eB = new THREE.Group();
  const casasB = TIPOS.map(tp => casaTipo(K, tp, { estado: 'libre', etapa: 2, gente: false, verja: false })), cB = new THREE.Group();
  hilera([casasB[2], casasB[3]], -3.3, 0.5, 0.4); hilera([casasB[0], casasB[1], casasB[4]], 0, 0.5, 0); casasB.forEach(c => cB.add(c)); sueloJusto(eB, cB, 5); eB.add(cB);
  fundir(K, eB, 0.005); gB.add(eB);

  // C: una misma casa en sus estados, lado a lado, y el buzón con la carta
  const gC = new THREE.Group(), eC = new THREE.Group(), movil = [], cC = new THREE.Group();
  const casasC = ESTADOS.map(es => casaTipo(K, 'galesa', { estado: es, etapa: 1, gente: true }));
  const LC = Math.max(hilera([casasC[0], casasC[1]], -3.0, 0.5, 0), hilera([casasC[2], casasC[3], casasC[4]], 0, 0.5, 0));
  const bzC = buzonCarta(K, { carta: true }); bzC.position.set(LC / 2 + 0.5, 0, 1.3); bzC.rotation.y = -0.3; cC.add(bzC);
  casasC.forEach(c => {
    c.children.filter(h => h.userData.persona || h.userData.maleta).forEach(p => { c.remove(p); p.position.add(c.position); movil.push(p); });
    cC.add(c);
  });
  sueloJusto(eC, cC, 7); eC.add(cC);
  fundir(K, eC, 0.005); gC.add(eC); movil.forEach(p => gC.add(p));

  return [
    { g: gA, pieza: gA, anim: vivo(gA), reco: true,
      nombre: 'A · La sala del pueblo, por fuera y abierta',
      texto: 'A la izquierda, la sala parroquial (la «parish hall») de piedra y pizarra, con su porche, su cartel y la cinta en los vidrios; la cola de niños con su etiqueta espera ante la puerta, las señoras del WVS ponen la mesa del té y, en la etapa 3, se suma la cocina anexa. A la derecha, la misma sala abierta como maqueta al tocarla: sin techo, con los cuatro niños sentados en el banco con su etiqueta y su maleta a los pies, las mesas del té con la tetera grande, la urna y las tazas, las dos señoras del WVS, la lista del alojamiento con sus chinches en la pared y el oficial que la lee. Al pie, el buzón con la carta.',
      nota: 'a (recomendada): maqueta sin techo, se ve todo desde la cámara isométrica. b: el techo levantado en bisagra por el borde de atrás, como la tapa de una caja (abre la hoja con ?fila=2&sala=b); queda más «objeto» pero el techo tapa el fondo. Firme: las salas parroquiales y los salones de iglesia recibieron a los evacuados, y el WVS servía té en ellas; la etiqueta y la maleta. Licencia: el cartel PARISH HALL (en Conwy sería «Neuadd» y su nombre).',
      motor: 'En el juego: la sala crece por etapas (1 la sala; 2 la mesa del té afuera y el tablón; 3 la cocina). El rótulo «los niños esperan» abre #alojar; al abrirlo, la maqueta se abre y los niños que esperan están en el banco. ' + tri(gA) + ' triángulos.' },
    { g: gB, pieza: gB, anim: vivo(gB), reco: true,
      nombre: 'B · Las cinco casas, cada una con lo que ofrece',
      texto: 'De izquierda a derecha, según el plan: la GRANJA (casa baja de piedra con el establo anexo, la vaca, el pajar y el huerto con su vallita: «nunca vio el campo»); la casa de los LIBROS (encalada, con estantes llenos en las dos ventanas de abajo, el cartel del libro abierto y libros apilados en el escalón: «todavía no lee bien»); la casa GALESA (piedra, la bandera del dragón, el aviso CROESO sobre la puerta y la turba apilada: «aquí se habla galés»); la casa de los HERMANOS (ancha, con un anexo de puerta propia y dos buhardillas, dos camas: «viene con su hermano»); y la TIENDA (toldo a rayas, rótulo STORES, cajones de manzanas y la bicicleta de reparto).',
      nota: 'Los cinco se leen por su silueta y su objeto, sin letrero (los avisos CROESO, LIBROS y STORES son parte de la casa). El plan pide «la del maestro o la tienda»: aquí es la tienda con su bicicleta de reparto; la casa del maestro no tiene tipo propio y los libros van en la casa de los libros. Estimado: los colores y las medidas. Firme: en 1939 muchas casas del norte de Gales hablaban galés en casa y las granjas recibían evacuados.',
      motor: 'En el juego: cada casa del tablero es uno de estos cinco tipos (casaTipo); sus iconos de la tarjeta de #alojar salen de aquí. Las etapas suman la parcela del «Cava por la victoria» (aquí en etapa 2). ' + tri(gB) + ' triángulos.' },
    { g: gC, pieza: gC, anim: vivo(gC),
      nombre: 'C · Una misma casa en sus estados',
      texto: 'La casa galesa en sus cinco estados (fila de atrás, y luego la de adelante): VACÍA (los postigos azules cerrados, sin humo, el jardín sin nada y la verja cerrada); BIEN RECIBIDO (humo en la chimenea, ropa chica de colores tendida y un niño jugando con su pelota delante); HERMANOS (tres niños, dos tendederas llenas y humo); EXTRAÑA SU CASA (un niño solo sentado en el escalón, de frente, con su maleta al lado, sin humo y sin luz en las ventanas); y la casa de la que alguien VOLVIÓ (la verja abierta, sin maleta, la ropa descolgada salvo una prenda olvidada y la cortina de arriba a medio correr). A la derecha, el buzón rojo con la carta asomando.',
      nota: 'Sin letreros ni caritas tristes: el que extraña se reconoce por estar solo con su maleta, sentado ante su puerta; es sobrio. Firme: hacia enero de 1940, cerca de la mitad de los evacuados había vuelto a su casa; la cama de ese niño queda libre.',
      motor: 'En el juego: casaTipo(K, tipo, { estado }) dibuja cada estado; el niño se pone en userData.puerta o userData.escalon. ' + tri(gC) + ' triángulos.' },
  ];
}
