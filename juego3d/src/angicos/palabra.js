/* ============================================================
   angicos/palabra · fila 2 de la hoja: ELEGIR LA PALABRA (docs/era13-plan.md, «El gesto: ELEGIR LA PALABRA»)
   Las piezas del gesto tal como se ven en el tablero (no el modal #palabra): EL CÍRCULO DEL PUEBLO en cuatro lugares (la sala de
   una casa, el patio de una casa, la cárcel pública y bajo un árbol: el plan dice que un círculo funcionó en la cárcel; los
   otros tres son los lugares habituales de un círculo improvisado), sus CINCO ESTADOS (espera la palabra de esta noche; con la
   palabra elegida; ejercitando en pasos chicos; con una familia que se va apagando; firmando su nombre) y LA TIRA DE
   FAMILIAS silábicas (ba be bi bo bu, ta te ti to tu…) que se llena a la vista, como mural pintado en una pared o como cuerda
   con cartones colgados.
   Lo firme: la ficha proyectada con la palabra en portugués y su traducción debajo, el círculo sentado frente a ella (plan,
   «Lo que se ve sin aviso que reprenda»), las familias que se encienden al aprenderse y se apagan de a poco sin uso, la
   cartilla y la pizarra (herencia de Skinner: pasos chicos), el cierre en que el círculo firma su nombre (la prueba de Angicos
   fue escribir; las 40 horas terminaron el 2-IV-1963). Lo estimado: cuántos círculos y dónde (por verificar; solo la cárcel
   está documentada), la forma de la tira (mural o cuerda), los colores de las familias y los dibujos de las fichas.
   ESCALA: 1 = una baldosa; la gente mide ~1,0. Cada círculo cabe en 3,6 × 3 baldosas; la pared de la ficha mira a +z.
   EXPORTA (interfaz para el juego, todo en baldosas, base en y = 0, la pared de la ficha al fondo mirando a +z):
     circuloLugar(K, lugar, { estado, palabra, etapa, nombre }) → Group
        lugar: 'casa' | 'patio' | 'carcel' | 'arbol'
        estado: 'espera' | 'palabra' | 'ejercita' | 'apagandose' | 'firma'
        palabra: 'TIJOLO' (cualquiera; la traducción sale de PALABRAS) · etapa: 1 | 2 | 3 (cuánta gente) · nombre: lo que se firma
        userData: { alto, base: [w, d], lugar, estado, pantalla: { x, y, z, w, h } (la ficha), puerta: [x, z] (por donde llega la gente) }
     tiraFamilias(K, { llenas, apagandose, forma, familias, semilla }) → Group
        forma: 'mural' (pared pintada) | 'cuerda' (cartones colgados) · familias: cuántas columnas (6 a 8)
        llenas: cuántas están encendidas · apagandose: de las llenas, cuántas (las últimas) pierden color de a poco
        userData: { ancho, alto, forma, llenas, apagandose }
     LUGARES, ESTADOS, PALABRAS (palabra → traducción), FILA y opciones(K) para la hoja.
   ============================================================ */
import * as THREE from 'three';
import {
  AN, pon, r2, O, h3, fundir, animarTodo, mirar, propia, cinta, lamina, textura, matFicha, texPalabra, familias, techoTeja,
  pisoSala, suelo, mandacaru, juazeiro, algaroba, banco, silla, tamborete, mesa, proyector, bateria, farol, pote, gente, LUCES,
  casa, FACHADAS, caja,
} from './comun.js';

export const LUGARES = ['casa', 'patio', 'carcel', 'arbol'];
export const ESTADOS = ['espera', 'palabra', 'ejercita', 'apagandose', 'firma'];
export const PALABRAS = { TIJOLO: 'ladrillo', VOTO: 'voto', FEIRA: 'feria', BELOTA: 'adorno de hamaca', CHUVA: 'lluvia', POVO: 'pueblo' };

export const FILA = {
  titulo: '2 · Elegir la palabra: los círculos del pueblo y sus estados', lista: true, clase: 'ancha', propio: true,
  sub: 'las piezas del gesto en el tablero: dónde se reúne cada círculo, cómo se ve cada noche según la palabra y la tira de las familias que se llena. Cada tarjeta se encuadra sola',
};

const ZP = -1.1;                       // la pared de la ficha (z)
const PANT = { casa: [0.1, 1.05], patio: [0.1, 0.92], carcel: [0.1, 1.0], arbol: [0.1, 1.0] };

/* ---------- la tira de familias ---------- */
const FAM = [['B', '#e0735a'], ['T', '#e8a23d'], ['L', '#6fae6a'], ['V', '#4f93b8'], ['F', '#b784c2'], ['M', '#d96f8f'], ['P', '#c9b24a'], ['S', '#5fb09a']];
const VOC = ['A', 'E', 'I', 'O', 'U'];
const vidaDe = (n, llenas, apag) => Array.from({ length: n }, (_, i) => {
  if (i >= llenas) return 0;
  const j = llenas - 1 - i; return j < apag ? Math.max(0.22, 0.55 - 0.2 * j) : 1;   // las últimas llenas se van apagando de a poco
});
const clavev = vida => vida.map(v => Math.round(v * 10)).join('.');
/* una familia (la consonante grande y sus cinco sílabas) en (x0, y0); v = 0 vacía, 0..1 cuánto color le queda */
function dibujaFam(g, x0, y0, i, v, cw, ch, hh) {
  const [c, col] = FAM[i % FAM.length], R = (x, y, w, h) => { g.beginPath(); g.roundRect(x, y, w, h, 7); };
  g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let r = -1; r < 5; r++) {
    const y = r < 0 ? y0 : y0 + hh + r * ch, hc = r < 0 ? hh : ch, txt = r < 0 ? c : c + VOC[r];
    R(x0 + 4, y + 3, cw - 8, hc - 6);
    if (v <= 0) { g.fillStyle = 'rgba(255,255,255,0.35)'; g.fill(); g.strokeStyle = '#d3c7ab'; g.lineWidth = 3; g.setLineDash([8, 6]); g.stroke(); g.setLineDash([]); continue; }
    g.fillStyle = '#fbf6e8'; g.fill(); g.globalAlpha = v; g.fillStyle = col; g.fill(); g.globalAlpha = 1;
    g.strokeStyle = 'rgba(70,40,20,' + (0.25 + 0.5 * v) + ')'; g.lineWidth = 3; g.stroke();
    g.fillStyle = 'rgba(40,26,16,' + (0.28 + 0.72 * v) + ')'; g.font = `900 ${r < 0 ? hh * 0.66 : ch * 0.52}px "Avenir Next","Arial Black",Arial,sans-serif`;
    g.fillText(txt, x0 + cw / 2, y + hc / 2 + 2);
  }
}
const CW = 96, CH = 64, HH = 88, MG = 24;
const texMural = (n, vida) => textura(`an-mural-${n}-${clavev(vida)}`, n * CW + MG * 2, MG * 2 + HH + 5 * CH, (g, w, h) => {
  g.fillStyle = '#f6f0e0'; g.fillRect(0, 0, w, h);
  g.strokeStyle = AN.ocre; g.lineWidth = 12; g.strokeRect(8, 8, w - 16, h - 16);
  vida.forEach((v, i) => dibujaFam(g, MG + i * CW, MG, i, v, CW, CH, HH));
});
const texCarton = (i, v) => textura(`an-carton-${i}-${Math.round(v * 10)}`, 120, HH + 5 * CH + 24, (g, w, h) => {
  g.fillStyle = v > 0 ? '#e9dcbd' : '#d6bd8e'; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(100,70,35,0.5)'; g.lineWidth = 6; g.strokeRect(3, 3, w - 6, h - 6);
  dibujaFam(g, 12, 12, i, v, 96, CH, HH);
});

/* la pizarra de las familias de la palabra, con la tiza ajustada al ancho (las series de cada sílaba, una por renglón) */
const texPizarra = P => textura('an-pizarra2-' + P, 384, 280, (g, w, h) => {
  g.fillStyle = '#2f3b33'; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(255,255,255,0.05)'; for (let i = 0; i < 30; i++) g.fillRect(h3(i, 1) * w, h3(i, 2) * h, 30, 3);
  const F = familias(P); g.fillStyle = '#eeeadc'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 ${Math.min(52, Math.floor(h / (F.length + 0.9)))}px "Avenir Next", Arial, sans-serif`;
  F.forEach((fila, i) => g.fillText(fila.join('  '), w / 2, h * (i + 0.65) / (F.length + 0.3)));
});
/* LA TIRA: mural (la pared encalada de la plaza con las familias pintadas, una columna por familia) o cuerda (cartones
   colgados con pinzas). Base en y = 0, centrada en x, la cara mira a +z. */
export function tiraFamilias(K, { llenas = 0, apagandose = 0, forma = 'mural', familias = 8, semilla = 1 } = {}) {
  const g = new THREE.Group(), solido = new THREE.Group(), vivos = new THREE.Group(), n = familias, vida = vidaDe(n, llenas, Math.min(apagandose, llenas));
  const colW = 0.42, ancho = n * colW + 0.12;
  if (forma === 'mural') {
    const alto = 2.45, d = 0.14, mat = K.matMapa(texMural(n, vida));
    pon(solido, K.malla(K.caja(r2(ancho + 0.14), alto, d), AN.cal, { grosor: 0.004 }), 0, alto / 2, 0);
    pon(solido, K.malla(K.caja(r2(ancho + 0.2), 0.12, d + 0.04), AN.ocre, O(0.002)), 0, 0.06, 0);
    const t = techoTeja(K, ancho + 0.3, d + 0.34, 0.1); t.position.set(0, alto - 0.02, 0); solido.add(t);
    const l = lamina(K, mat, ancho, ancho * (MG * 2 + HH + 5 * CH) / (n * CW + MG * 2)); l.position.set(0, 0.2 + l.geometry.parameters.height / 2, d / 2 + 0.003); vivos.add(l);
    // el tarro de pintura y el pincel al pie
    const p = pote(K); p.position.set(ancho / 2 + 0.3, 0, 0.3); p.scale.setScalar(0.8); solido.add(p);
    g.userData = { ancho: ancho + 0.2, alto: alto + 0.1, forma, llenas, apagandose };
  } else {
    const alto = 1.9, y0 = 1.72, cart = 0.34, hC = cart * (HH + 5 * CH + 24) / 120, sag = 0.16, L = ancho + 0.3;
    for (const s of [-1, 1]) {
      pon(solido, K.malla(K.caja(0.1, alto, 0.1), AN.maderaD, O(0.0015)), s * L / 2, alto / 2, 0);
      pon(solido, K.malla(K.caja(0.34, 0.1, 0.34), AN.rocaD, O(0.0015)), s * L / 2, 0.05, 0);
    }
    const yc = x => y0 - sag * (1 - Math.pow(2 * x / L, 2));
    const N = 14; for (let k = 0; k < N; k++) { const a = -L / 2 + L * k / N, b = -L / 2 + L * (k + 1) / N; solido.add(cinta(K, [a, yc(a), 0], [b, yc(b), 0], 0.018, AN.palhaD, { sinTinta: true })); }
    for (let i = 0; i < n; i++) {
      const x = -ancho / 2 + colW * (i + 0.5) + 0.06, v = vida[i], y = yc(x);
      const pend = new THREE.Group(); pend.position.set(x, y - 0.04, 0.02); pend.rotation.z = (h3(i, semilla) - 0.5) * 0.07; vivos.add(pend);
      const c = lamina(K, K.matMapa(texCarton(i, v)), cart, hC); c.position.set(0, -hC / 2, 0); pend.add(c);
      const sombra = K.malla(K.caja(cart + 0.02, hC + 0.02, 0.012), AN.maderaL, O(0.001)); sombra.position.set(0, -hC / 2, -0.008); pend.add(sombra);
      for (const s of [-1, 1]) pon(pend, K.malla(K.caja(0.035, 0.1, 0.05), AN.maderaD, O(0.001)), s * 0.09, 0.0, 0.01);
    }
    g.userData = { ancho: L + 0.3, alto, forma, llenas, apagandose };
  }
  fundir(K, solido, 0.005); g.add(solido, vivos);
  return g;
}

/* ---------- la luz de la ficha (el haz del proyector a las cuatro esquinas) ---------- */
function haz(a, F, z, k) {
  const v = [[F.x - F.w / 2, F.y - F.h / 2], [F.x + F.w / 2, F.y - F.h / 2], [F.x + F.w / 2, F.y + F.h / 2], [F.x - F.w / 2, F.y + F.h / 2]].map(([x, y]) => [x, y, z]);
  const pos = []; for (let i = 0; i < 4; i++) pos.push(...a, ...v[i], ...v[(i + 1) % 4]);
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  const m = new THREE.Mesh(propia(geo), new THREE.MeshBasicMaterial({ color: '#ffd896', transparent: true, opacity: k, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
  m.castShadow = false; m.receiveShadow = false; m.renderOrder = 5; return m;
}

/* ---------- los cuatro lugares: la envolvente (paredes, piso, árbol) sin gente ni ficha ---------- */
function envolvente(K, lugar) {
  const g = new THREE.Group(), [px, py] = PANT[lugar];
  if (lugar === 'casa') {
    const W = 3.5, h = 1.5, cum = 2.5, gr = 0.12, L = 2.7, zc = (ZP + 1.6) / 2;
    const s = new THREE.Shape(); s.moveTo(-W / 2, 0); s.lineTo(W / 2, 0); s.lineTo(W / 2, h); s.lineTo(0, cum); s.lineTo(-W / 2, h); s.closePath();
    const geo = new THREE.ExtrudeGeometry(s, { depth: gr, bevelEnabled: false }); geo.translate(0, 0, -gr / 2);
    pon(g, K.malla(propia(geo), AN.cal, O(0.004)), 0, 0, ZP);
    for (const sx of [-1, 1]) {
      const Ls = Math.hypot(W / 2, cum - h) + 0.12, a = Math.atan2(cum - h, W / 2);
      const t = K.malla(K.caja(r2(Ls), 0.05, 0.3), AN.teja, O(0.002)); t.position.set(sx * W / 4, (h + cum) / 2 + 0.05, ZP - 0.03); t.rotation.z = -sx * a; g.add(t);
    }
    pon(g, K.malla(K.caja(0.07, 0.07, 0.5), AN.maderaD, O(0.0015)), 0, cum - 0.06, ZP + 0.25);
    pon(g, K.malla(K.caja(gr, h, L), AN.cal, O(0.004)), -W / 2 + gr / 2, h / 2, zc);
    pon(g, K.malla(K.caja(0.008, 0.16, L - 0.12), AN.ocre, { sinTinta: true }), -W / 2 + gr + 0.004, 0.08, zc);
    const ven = new THREE.Group(); ven.position.set(-W / 2 + gr + 0.004, 0.75, 0.3); ven.rotation.y = Math.PI / 2; g.add(ven);
    pon(ven, K.malla(K.caja(0.3, 0.36, 0.01), '#1c2034', { sinTinta: true }), 0, 0, 0);
    for (const sx of [-1, 1]) pon(ven, K.malla(K.caja(0.15, 0.36, 0.016), AN.anil, O(0.001)), sx * 0.2, 0, 0.03);
    const corte = (x, z, w, d) => { pon(g, K.malla(K.caja(w, 0.24, d), AN.cal, O(0.003)), x, 0.12, z); pon(g, K.malla(K.caja(w + 0.002, 0.012, d + 0.002), AN.calS, { sinTinta: true }), x, 0.245, z); };
    corte(-W / 2 * 0.55 - 0.45 * 0.5 + 0.05, 1.6, W * 0.45 - 0.45, gr); corte(0.45 + (W / 2 - 0.45) / 2, 1.6, W / 2 - 0.45, gr); corte(W / 2, zc, gr, L);
    const piso = pisoSala(K, W, L); piso.position.set(0, 0.004, zc); g.add(piso);
    const pt = pote(K); pt.position.set(-W / 2 + 0.28, 0, ZP + 0.3); g.add(pt);
  } else if (lugar === 'patio') {
    const W = 3.5, h = 1.5, gr = 0.14;
    pon(g, K.malla(K.caja(W, h, gr), AN.cal, O(0.004)), 0, h / 2, ZP);
    pon(g, K.malla(K.caja(W + 0.02, 0.1, gr + 0.02), AN.verdeAgua, O(0.002)), 0, 0.05, ZP);
    for (const s of [-1, 1]) {
      pon(g, K.malla(K.caja(0.2, h + 0.18, 0.22), AN.cal, O(0.004)), s * (W / 2 - 0.05), (h + 0.18) / 2, ZP);
      pon(g, K.malla(K.caja(0.26, 0.06, 0.28), AN.ocre, O(0.002)), s * (W / 2 - 0.05), h + 0.21, ZP);
      pon(g, K.malla(K.esfera(0.08, 0.6), AN.calD, O(0.002)), s * (W / 2 - 0.05), h + 0.3, ZP);
    }
    const cap = techoTeja(K, W - 0.2, 0.34, 0.05); cap.position.set(0, h, ZP); g.add(cap);
    pon(g, K.malla(K.caja(W - 0.2, 0.04, 0.2), AN.tejaD, O(0.0015)), 0, h + 0.02, ZP);
    const j = juazeiro(K, 1.15, 5); j.position.set(1.2, 0, ZP - 0.8); g.add(j);       // el juazeiro del patio de atrás, asoma sobre la pared
    const m = mandacaru(K, 0.9, 3); m.position.set(-1.65, 0, 1.2); g.add(m);
    for (const [x, z, a] of [[-1.15, 1.35, 0.3], [0.2, 1.5, 1.4], [1.55, 1.0, 0.8]]) pon(g, K.malla(K.caja(0.34, 0.05, 0.24), AN.rocaL, O(0.002)), x, 0.025, z, a);
    const p1 = pote(K); p1.position.set(-1.35, 0, ZP + 0.3); g.add(p1);
  } else if (lugar === 'carcel') {
    const W = 3.5, h = 1.75, gr = 0.18, zf = 1.55, zc = (ZP + zf) / 2, L = zf - ZP;
    pon(g, K.malla(K.caja(W, h, gr), AN.calD, O(0.004)), 0, h / 2, ZP);
    pon(g, K.malla(K.caja(W + 0.02, 0.55, gr + 0.03), AN.rocaL, O(0.004)), 0, 0.275, ZP);                  // el zócalo de piedra
    pon(g, K.malla(K.caja(0.5, 0.26, 0.02), '#1c2034', { sinTinta: true }), 1.45, 1.45, ZP + gr / 2 + 0.006);   // la ventanita alta
    for (let k = -2; k <= 2; k++) pon(g, K.malla(K.caja(0.02, 0.26, 0.03), AN.negro, { sinTinta: true }), 1.45 + k * 0.1, 1.45, ZP + gr / 2 + 0.02);
    pon(g, K.malla(K.caja(gr, h, L), AN.calD, O(0.004)), -W / 2 + gr / 2, h / 2, zc);
    pon(g, K.malla(K.caja(gr + 0.03, 0.55, L), AN.rocaL, O(0.004)), -W / 2 + gr / 2, 0.275, zc);
    // el techo de teja de una agua que cae hacia adelante, con su alero
    const t = new THREE.Group(); t.position.set(0, h + 0.02, ZP - 0.1); t.rotation.x = 0.16;
    pon(t, K.malla(K.caja(W + 0.3, 0.05, 0.75), AN.teja, O(0.002)), 0, 0, 0.35); pon(t, K.malla(K.caja(W + 0.3, 0.03, 0.76), AN.tejaD, { sinTinta: true }), 0, 0.035, 0.35); g.add(t);
    // la reja del frente y del costado: barrotes finos entre dos travesaños, con la puerta (el portón con candado)
    const reja = (x0, z0, x1, z1, hh, n) => {
      for (const y of [0.06, hh]) g.add(cinta(K, [x0, y, z0], [x1, y, z1], 0.03, AN.negro, { sinTinta: true }));
      for (let k = 0; k <= n; k++) { const f = k / n, x = x0 + (x1 - x0) * f, z = z0 + (z1 - z0) * f; g.add(cinta(K, [x, 0.04, z], [x, hh, z], 0.012, AN.metalD, { sinTinta: true })); }
    };
    reja(-W / 2 + gr, zf, W / 2, zf, 1.25, 26); reja(W / 2, ZP + gr / 2, W / 2, zf, 1.25, 16);
    for (const [x, z] of [[-W / 2 + gr, zf], [W / 2, zf], [W / 2, ZP + gr / 2]]) pon(g, K.malla(K.caja(0.1, 1.38, 0.1), AN.rocaD, O(0.002)), x, 0.69, z);
    pon(g, K.malla(K.caja(0.04, 1.2, 0.04), AN.negro, { sinTinta: true }), 0.55, 0.65, zf + 0.01);           // la hoja de la puerta
    const piso = K.malla(K.caja(W - gr, 0.02, L - gr / 2), AN.rocaL, O(0.002)); piso.position.set(gr / 2, 0.01, zc + gr / 4); g.add(piso);
  } else {
    // bajo el árbol: la sábana atada entre un tronco y un palo, la algaroba grande a la izquierda
    const a = algaroba(K, 1.3, 7); a.position.set(-1.6, 0, ZP + 0.05); g.add(a);
    pon(g, K.malla(K.caja(0.1, 1.85, 0.1), AN.maderaD, O(0.0015)), 1.12, 0.925, ZP + 0.02);
    pon(g, K.malla(K.caja(0.1, 1.85, 0.1), AN.maderaD, O(0.0015)), -0.92, 0.925, ZP + 0.02);
    pon(g, K.malla(K.caja(2.12, 0.025, 0.012), AN.palha, { sinTinta: true }), 0.1, 1.72, ZP + 0.02);
    pon(g, K.malla(K.caja(2.12, 0.025, 0.012), AN.palha, { sinTinta: true }), 0.1, 0.45, ZP + 0.02);
    const sab = lamina(K, K.mat('#f4efe2', { sinTinta: true }), 1.95, 1.2); sab.position.set(0.1, 1.05, ZP + 0.012); g.add(sab);
    for (const [x, z] of [[-1.0, 1.35], [1.5, 1.2], [0.4, 1.7]]) { const r = K.malla(K.roca(0.13, x * 7), AN.rocaL, O(0.002)); r.position.set(x, 0.05, z); g.add(r); }
  }
  return g;
}

/* ---------- los asientos ---------- */
const ANG1 = [-82, -62, -42, -22, -2], ANG2 = [-62, -42, -22, 0];
const T1 = ['lavandera', 'campesino', 'albanil', 'campesina', 'vaquero'], T2 = ['campesina', 'mayor', 'senor', 'campesino'];
const enArco = (R, gr) => { const a = gr * Math.PI / 180; return [PANT.casa[0] + R * Math.sin(a), ZP + R * Math.cos(a)]; };
function asientos(K, { n, cuaderno = false, vacias = 0, semilla = 1 }) {
  const m = new THREE.Group(), gs = [], lista = [];
  ANG1.forEach((a, i) => lista.push([1.15, a, T1[i], 1]));
  ANG2.forEach((a, i) => lista.push([1.8, a, T2[i], 2]));
  lista.forEach(([R, a, t, fila], i) => {
    const [x, z] = enArco(R, a), r = mirar(x, z, PANT.casa[0], ZP + 0.3);
    if (i % 3 === 1 || fila === 1 && i === lista.length) { const q = tamborete(K); q.position.set(x, 0, z); m.add(q); }
    else if (fila === 1) { const b = banco(K, { L: 0.5 }); b.position.set(x, 0, z); b.rotation.y = a * Math.PI / 180; m.add(b); }
    else { const s = silla(K, { asiento: i % 2 ? '#c9a46a' : undefined }); s.position.set(x, 0, z); s.rotation.y = r; m.add(s); }
    if (i < n && i >= vacias) gs.push(gente(K, x, z, r, { tipo: t, semilla: semilla + i, pose: 'sentado', e: { asiento: i % 3 === 1 ? 0.19 : fila === 1 ? 0.225 : 0.23 }, lleva: cuaderno && fila === 1 ? 'cuaderno' : null }));
  });
  return { muebles: m, gente: gs };
}

/* ---------- EL CÍRCULO DEL PUEBLO ---------- */
export function circuloLugar(K, lugar = 'casa', { estado = 'palabra', palabra = 'TIJOLO', etapa = 2, nombre = 'Antônio', semilla = 1 } = {}) {
  const P = palabra.toUpperCase(), [px, py] = PANT[lugar], F = { x: px, y: py, w: 1.8, h: 1.12 }, zf = ZP + (lugar === 'arbol' ? 0.026 : lugar === 'carcel' ? 0.09 + 0.004 : lugar === 'casa' ? 0.064 : 0.074);
  const g = new THREE.Group(), solido = new THREE.Group(), vivos = new THREE.Group(), enc = estado === 'palabra';
  solido.add(envolvente(K, lugar));
  // la pantalla en blanco (la pared encalada o la sábana) con su borde de cal más clara: es lo que se ve en la espera
  if (lugar !== 'arbol') { const bl = lamina(K, K.mat('#fbf8ee', { sinTinta: true }), F.w + 0.1, F.h + 0.1); bl.position.set(F.x, F.y, zf - 0.002); solido.add(bl); }
  // la gente y los asientos
  const nSent = estado === 'espera' ? 2 : estado === 'apagandose' ? 3 : [4, 6, 9][Math.max(0, Math.min(2, etapa - 1))];
  const A = asientos(K, { n: nSent, cuaderno: estado === 'ejercita', vacias: estado === 'apagandose' ? 1 : 0, semilla: semilla * 10 });
  solido.add(A.muebles); A.gente.forEach(p => vivos.add(p));
  // el proyector (encendido solo con la palabra), la mesa y la batería
  const Q = { x: 1.2, z: ZP + 1.05 };
  const mz = mesa(K, { w: 0.42, d: 0.32, h: 0.5 }); mz.position.set(Q.x, 0, Q.z); solido.add(mz);
  pon(solido, K.malla(K.caja(0.24, 0.16, 0.24), AN.maderaL, O(0.0015)), Q.x, 0.58, Q.z);
  const rot = mirar(Q.x, Q.z, F.x, zf), pr = proyector(K, { encendido: enc }); pr.position.set(Q.x, 0.66, Q.z); pr.rotation.y = rot; solido.add(pr);
  const ba = bateria(K); ba.position.set(Q.x + 0.3, 0, Q.z + 0.1); solido.add(ba);
  // el farol de la reunión (encendido de noche, la espera lo trae el coordinador)
  const fa = farol(K, { encendido: estado !== 'palabra' }); fa.position.set(lugar === 'arbol' ? -0.92 : -1.2, lugar === 'patio' ? 0.9 : 1.0, ZP + (lugar === 'arbol' ? 0.1 : 0.12)); solido.add(fa);
  // EL COORDINADOR (o los que llegan, en la espera)
  const kx = F.x + F.w / 2 + 0.38, kz = ZP + 0.4;
  if (estado === 'espera') {
    vivos.add(gente(K, 0.5, ZP + 2.15 - (lugar === 'carcel' ? 0.5 : 0), 0.4, { tipo: 'coordinador', semilla: semilla + 3, pose: 'quieto', lleva: 'farol' }));
    [['campesino', -1.0, 1.1, 'silla'], ['campesina', 0.1, 1.1, 'tamborete'], ['nino', -0.4, 1.35, null]].forEach(([t, x, z, l], i) => vivos.add(gente(K, x - (lugar === 'carcel' ? 0.3 : 0), z + (lugar === 'carcel' ? -0.1 : 0.5), 3.5 - i * 0.2, { tipo: t, semilla: semilla + 30 + i, pose: 'andar', lleva: l })));
  } else if (estado === 'firma') {
    vivos.add(gente(K, F.x + 0.55, ZP + 0.35, mirar(F.x + 0.55, ZP + 0.35, F.x + 0.55, ZP - 1), { tipo: 'campesina', semilla: semilla + 51, pose: 'narrar' }));
    vivos.add(gente(K, F.x - 0.75, ZP + 0.42, mirar(F.x - 0.75, ZP + 0.42, F.x + 0.55, ZP + 0.35), { tipo: 'coordinador', semilla: semilla + 3, pose: 'quieto' }));
  } else vivos.add(gente(K, kx, kz, mirar(kx, kz, 0, ZP + 0.8), { tipo: 'coordinador', semilla: semilla + 3, pose: 'narrar' }));
  // LO QUE HAY EN LA PANTALLA según el estado
  const sobre = (m, w, h, dx = 0, dy = 0, dz = 0.004) => { const l = lamina(K, m, w, h); l.position.set(F.x + dx, F.y + dy, zf + dz); return l; };
  if (estado === 'palabra') {
    const fi = sobre(matFicha(K, P, true), F.w, F.h); fi.userData.vivo = true; vivos.add(fi);
    const tr = textura(`an-trad-${P}`, 512, 90, (c, w, h) => {
      c.fillStyle = '#efe2c2'; c.fillRect(0, 0, w, h); c.strokeStyle = '#b89c6a'; c.lineWidth = 5; c.strokeRect(2.5, 2.5, w - 5, h - 5);
      c.fillStyle = '#2d1f16'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '700 44px "Avenir Next", Arial, sans-serif'; c.fillText(`${P.toLowerCase()} · ${PALABRAS[P] || ''}`, w / 2, h / 2 + 2);
    });
    vivos.add(sobre(K.matMapa(tr), 1.0, 0.176, 0, -F.h / 2 - 0.13));
    const lw = new THREE.Vector3(...pr.userData.lente).applyAxisAngle(new THREE.Vector3(0, 1, 0), rot).add(pr.position);
    vivos.add(haz([lw.x, lw.y, lw.z], F, zf + 0.002, 0.15));
    const reb = new THREE.PointLight('#ffc27a', 2.4, 3.6, 1.4); reb.position.set(F.x, 0.95, zf + 0.8); vivos.add(reb);
  } else if (estado === 'ejercita') {
    // la pizarra de las familias en la pared y los pasos chicos (cinco tarjetas que suben como escalones)
    pon(solido, K.malla(K.caja(1.6, 1.2, 0.03), AN.madera, O(0.0015)), F.x - 0.1, F.y, zf + 0.012);
    vivos.add(sobre(K.matMapa(texPizarra(P)), 1.5, 1.1, -0.1, 0, 0.032));
    ['BA', 'BE', 'BI', 'BO', 'BU'].forEach((s, i) => { const l = sobre(K.matMapa(texPalabra(s)), 0.3, 0.11, 0.97 + i * 0.12, -F.y + 0.32 + i * 0.13, 0.01 + i * 0.001); vivos.add(l); });
  } else if (estado === 'apagandose') {
    const vida = vidaDe(5, 5, 3), m = lamina(K, K.matMapa(texMural(5, vida)), 1.9, 1.9 * (MG * 2 + HH + 5 * CH) / (5 * CW + MG * 2));
    m.position.set(F.x, 0.15 + m.geometry.parameters.height / 2, zf + 0.004); vivos.add(m);
  } else if (estado === 'firma') {
    const tf = textura(`an-firma-${nombre}`, 640, 300, (c, w, h) => {
      c.fillStyle = '#f7f1e0'; c.fillRect(0, 0, w, h); c.strokeStyle = '#b89c6a'; c.lineWidth = 8; c.strokeRect(5, 5, w - 10, h - 10);
      c.fillStyle = '#2a2a30'; c.textAlign = 'center'; c.textBaseline = 'middle';
      let t = 150; c.font = `italic 700 ${t}px "Bradley Hand","Snell Roundhand","Brush Script MT","Segoe Script",cursive`;
      const a = c.measureText(nombre).width; if (a > w * 0.86) { t = Math.floor(t * w * 0.86 / a); c.font = `italic 700 ${t}px "Bradley Hand","Snell Roundhand","Segoe Script",cursive`; }
      c.fillText(nombre, w / 2, h * 0.52);
      c.strokeStyle = '#2a2a30'; c.lineWidth = 6; c.beginPath(); c.moveTo(w * 0.12, h * 0.82); c.lineTo(w * 0.88, h * 0.82); c.stroke();
    });
    vivos.add(sobre(K.matMapa(tf), 1.7, 0.8, 0, 0, 0.01));
  }
  vivos.userData.vivo = true;
  fundir(K, solido, 0.005);
  g.add(solido, vivos);
  const alto = { casa: 2.6, patio: 1.9, carcel: 1.95, arbol: 2.3 }[lugar];
  g.userData = { alto, base: [3.6, 3.0], lugar, estado, pantalla: { x: F.x, y: F.y, z: zf, w: F.w, h: F.h }, puerta: [0.0, 1.6] };
  return g;
}

/* ---------- las tres tarjetas ---------- */
export function opciones(K) {
  const vivo = grupo => (t, dt) => animarTodo(grupo, t, dt);
  const tri = o => { let n = 0; o.traverseVisible(h => { if (h.isMesh && h.geometry) { const q = h.geometry.index ? h.geometry.index.count : h.geometry.getAttribute('position').count; n += q / 3 * (h.isInstancedMesh ? h.count : 1); } }); return Math.round(n / 1000); };
  const conSuelo = (piezas, cx, cz, w, d, semilla) => {
    const e = new THREE.Group(); e.add(suelo(K, w, d, cx, cz, { semilla, matas: 0.25, libre: () => true })); fundir(K, e, 0.005); return e;
  };
  const rejilla = (lista, [mx, mz0, mz1] = [2.0, 1.4, 1.75]) => {
    const g = new THREE.Group(); lista.forEach(([o, x, z]) => { o.position.set(x, 0, z); g.add(o); });
    const xs = lista.map(l => l[1]), zs = lista.map(l => l[2]);
    const x0 = Math.min(...xs) - mx, x1 = Math.max(...xs) + mx, z0 = Math.min(...zs) - mz0, z1 = Math.max(...zs) + mz1;
    g.add(conSuelo(null, (x0 + x1) / 2, (z0 + z1) / 2, x1 - x0, z1 - z0, 4)); return g;
  };
  const pal = ['TIJOLO', 'VOTO', 'FEIRA', 'BELOTA'];
  // A: los cuatro lugares
  const gA = rejilla(LUGARES.map((l, i) => [circuloLugar(K, l, { estado: 'palabra', palabra: pal[i], etapa: 2, semilla: 3 + i * 5 }), (i % 2 ? 1 : -1) * 2.55, (i < 2 ? -1 : 1) * 2.0]), [1.9, 1.3, 1.5]);
  // B: un mismo círculo (la sala) en sus cinco estados
  const gB = rejilla(ESTADOS.map((e, i) => [circuloLugar(K, 'casa', { estado: e, palabra: 'TIJOLO', etapa: 3, semilla: 11 }), [-4.6, 0, 4.6, -2.3, 2.3][i], [-2.9, -2.9, -2.9, 2.5, 2.5][i]]), [1.9, 1.3, 1.6]);
  // C: la tira en tres momentos, mural (atrás) y cuerda (adelante)
  const momentos = [[0, 0], [4, 0], [6, 2]];
  const gC = rejilla([
    ...momentos.map(([l, a], i) => [tiraFamilias(K, { llenas: l, apagandose: a, forma: 'mural', familias: 6 }), -3.6 + i * 3.6, -1.5]),
    ...momentos.map(([l, a], i) => [tiraFamilias(K, { llenas: l, apagandose: a, forma: 'cuerda', familias: 6, semilla: i }), -3.6 + i * 3.6, 1.7]),
  ], [2.0, 0.8, 0.9]);
  [[1.0, 2.2, 'nina', 3.2], [0.0, 1.2, 'campesina', 2.8]].forEach(([x, z, t, r], i) => gC.add(gente(K, x - 1.0, z - 0.1 - i * 0.4, r, { tipo: t, semilla: 70 + i, pose: i ? 'narrar' : 'quieto' })));
  window.__angicos = Object.assign(window.__angicos || {}, { palabra: { A: tri(gA), B: tri(gB), C: tri(gC) } });
  return [
    { g: gA, pieza: gA, anim: vivo(gA), luz: LUCES.anochecer,
      nombre: 'Dónde se reúne un círculo: la sala, el patio, la cárcel y el árbol',
      texto: 'Los cuatro lugares lado a lado, cada uno con su ficha encendida (tijolo, voto, feira, belota) y su gente: la sala de una casa con su hastial de teja y su ventana; el patio con la pared baja encalada, el juazeiro de atrás y el mandacaru; la cárcel pública de piedra y cal con su reja y la gente sentada adentro; y el árbol, con la sábana atada entre el tronco y un palo. Se distinguen por la silueta: techo a dos aguas, pared baja con pilares, reja negra y copa grande.',
      nota: 'Firme: un círculo funcionó en la cárcel pública (coordinado por Marcos Guerra). Estimado: los otros tres lugares, cuántos círculos hubo y dónde (por verificar), la sábana y el patio.',
      motor: 'En el juego: cada casa del círculo toma su lugar; el motor elige la variante. Cada ficha lleva su traducción chica debajo.' },
    { g: gB, pieza: gB, anim: vivo(gB), luz: LUCES.anochecer,
      nombre: 'Un círculo en sus cinco estados',
      texto: 'De izquierda a derecha y de atrás adelante: espera su palabra (la pared en blanco, el proyector apagado, la gente llegando con su silla y el farol del coordinador); con la palabra elegida (la ficha de tijolo encendida con su traducción debajo, el haz y la luz que alumbra las caras); ejercitando (la pizarra de las familias en vez de la ficha, los cuadernos y las cinco tarjetas que suben como escalones: pasos chicos); una familia que se apaga (el mural con las columnas que palidecen y una silla vacía, sin reproche); y el círculo que firma su nombre (alguien de pie escribe en la pared mientras los demás miran).',
      nota: 'Firme: la ficha proyectada con la palabra y su traducción; la cartilla y los pasos chicos (herencia de Skinner); el olvido que se ve venir; la firma como cierre. Estimado: todo el dibujo de cada estado.',
      motor: 'En el juego: el estado lo dicen S.palabra del círculo y su reloj; el mismo grupo se reemplaza al cambiar de estado.' },
    { g: gC, pieza: gC, anim: vivo(gC), reco: true, luz: null,
      nombre: 'La tira de familias, en tres momentos y dos formas',
      texto: 'Atrás, forma a: un mural pintado en una pared encalada de la plaza, con tejadillo, una columna por familia (la consonante grande y BA BE BI BO BU debajo). Adelante, forma b: una cuerda entre dos postes con un cartón por familia. Cada fila va vacía, a medias (cuatro encendidas) y llena (seis, las dos últimas empalideciendo: lo que no se usa se apaga de a poco). Se muestran seis familias por tarjeta; la tira real crece hasta ocho.',
      nota: 'RECOMENDADA: forma a, el mural. Es lo más grande y legible desde la cámara, se pinta color a color como se aprende (crece, no se cambia) y la familia que se apaga se ve de un vistazo como color lavado. La cuerda es más liviana y móvil pero los cartones chicos se leen peor. Estimado: ambas formas y los colores.',
      motor: 'En el juego: tiraFamilias(K, { llenas, apagandose, forma }) se reconstruye cuando cambian las familias aprendidas; el mural vive junto a la plaza.' },
  ];
}
