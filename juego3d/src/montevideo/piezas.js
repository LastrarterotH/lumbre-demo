/* ============================================================
   montevideo/piezas · LAS PIEZAS, EL BARRIO VIVO Y LA GENTE de Montevideo en el juego (época id 20, la red y la pandemia,
   1995-2020: docs/era20-plan.md, «El gesto», «El año de Montevideo y lo que crece por etapas»). La hoja de etapas:
   juego3d/bocetos/montevideo-etapas.html. La geometría: el tablero A (las anclas de juego/src/09s-montevideo.js; lugares.js las
   espeja y guarda en CENTROS el origen de cada pieza). Escala del kit (1 = una baldosa; adulto ~0,9, niño ~0,65). Todo mira a
   +z. Sin marcas ni logotipos, sin destellos, sin música.

   EL CONTRATO (el molde de mit/piezas.js; epocas/epoca20.js lo consume). Todo en baldosas (x, y del juego = x, z):
   - ANCLAS[id] = { x, y, alto }: el centro de cada pieza (su origen) y la altura del rótulo.
   - PIEZAS: [{ id, i, crear(K, n, op) }]: 135 ciber (el almacén de la esquina que se vuelve cibercafé), 136 escuela (la escuela
     con la caja de las XO y su antena; op.cerrada: la escuela cerrada de 2020 con la fila de la comida y los cuadernillos), 137
     biblio (el centro donde se edita la enciclopedia, con las láminas de Mitra, Khan y los cursos masivos), 138 wifi (la plaza
     con wifi, la galería de proyectos y el árbol de los remixes), 139 estudio (la casa que se vuelve estudio de las clases en
     video), 140 vuelta (el arco de bienvenida, los niños con tapabocas y la clase en la calle). n = 0: lo de antes, sin el saber
     (la vuelta: nada); 1, 2, 3: cada etapa cambia la silueta con piezas nuevas.
   - EL HÉROE: salvoJuego(K) (el Palacio Salvo con la plaza Independencia) con userData.noche(on) (las ventanas encendidas). No
     crece: está entero desde la llegada.
   - EL BARRIO VIVO: barrioVivo(K) (las doce casas con lo que tienen, sus ventanas, las líneas, lo que corre por ellas, la emisora
     y el repartidor del papel; ver su comentario).
   - LO DEMÁS VIVO: casaOrilla(K) (una casa más de la orilla, la del secreto viejo; el secreto nuevo, las ofrendas a Iemanjá, vive
     en playa.js), cierreXO(K), herenciaRemix(K)
     y la gente: aPersona(op) (opciones para crearPersona) + decorar(K, p, op) (la moña, el tapabocas, lo que llevan, el saco de
     Brechner, el bolso de la maestra), horneado en la malla de la persona.
   ============================================================ */
import * as THREE from 'three';
import { mergeGeometries } from '../../vendor/addons/BufferGeometryUtils.js';
import { pieza } from '../piezas.js';
import { normalesDeTinta } from '../kit.js';
import { MV, pon, r2, O, h3, fundir, fundirVC, propia, textura, lamina, brillo, casa, escuela, xo, celular, cuadernillo, canasta, opcionesGente, gente as genteMv, mesa, silla, banco, poste, colgar, suelo } from './comun.js';
import { salvo, plaza } from './salvo.js';
import { casaRed, linea, pulso, reparto, emisora, mundo } from './red.js';
import { cibercafe, escuelaCeibal, plazaWifi, bibliotecaWiki, estudioVideo, escuelaCerrada } from './saberes.js';
import { pantallaRemix, placaMitra, placaKhan, placaMooc, placaNegroponte, xoPregunta } from './gente.js';
import * as L from './lugares.js';

const PI = Math.PI;
const B = (K, g, w, h, d, c, x, y, z, o = O(0.0015)) => pon(g, K.malla(K.caja(r2(w), r2(h), r2(d)), c, o), x, y + h / 2, z);
const f3 = v => +v.toFixed(3);
const texBrilloVentana = () => textura('mv-brillo-ventana', 64, 64, (q, w, h) => { const r = q.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); r.addColorStop(0, 'rgba(255,255,255,0.95)'); r.addColorStop(0.35, 'rgba(255,255,255,0.5)'); r.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = r; q.fillRect(0, 0, w, h); });
function animador(obj) { let l = null; return t => { if (!l) { l = []; obj.traverse(o => { if (o.userData.animar) l.push(o); }); } for (const o of l) o.userData.animar(t); }; }
const animarGente = (g, t, dt) => g.traverse(o => o.userData.persona && o.userData.persona.anim(t, { pose: o.userData.pose, ...(o.userData.e || {}), dt }));

/* LA CASA DEL BARRIO, FUNDIDA: lo que se asoma o se esconde (la XO, la tele, el celular de la ventana) se funde por dentro y queda
   suelto; el resto de la casa, en una malla */
export function fundirCasa(K, c) {
  const sueltos = []; c.traverse(o => { if (o !== c && o.userData.vivo && o.isGroup) sueltos.push(o); });
  for (const o of sueltos) fundirVC(K, o, 0.003);
  return fundirVC(K, c);
}
/* FUNDIR CON COLORES POR VÉRTICE: vive en comun.js (también lo usa la playa); se reexporta aquí */
export { fundirVC };

/* ============================================================
   EL TABLERO (A): los centros de las piezas y la altura de su rótulo
   ============================================================ */
const C = L.CENTROS;
const ALTO = { ciber: 1.45, escuela: 2.1, biblio: 1.5, wifi: 1.6, estudio: 1.9, vuelta: 1.1 };
export const ANCLAS = Object.fromEntries(Object.entries(ALTO).map(([id, alto]) => [id, { ...C[id], alto }]));
const A = ANCLAS;
const HUELLA = { ciber: [1.1, 1.3], escuela: [2.5, 1.9], biblio: [2.0, 1.4], wifi: [2.0, 1.7], estudio: [1.15, 1.0], vuelta: [1.2, 2.4] };
export const CUERPOS = Object.fromEntries(Object.entries(HUELLA).map(([id, [w, d]]) => { const { x, y } = C[id]; return [id, { x, y, esc: 1, ry: 0, caja: [f3(x - w / 2), f3(y - d / 2), f3(x + w / 2), f3(y + d / 2)] }]; }));

/* ---------- las texturas propias ---------- */
const texCartel = (clave, l1, l2, { fondo = '#efe3c4', tinta = '#2a4f9a', borde = '#b8402a', w = 192, h = 112 } = {}) => textura(clave, w, h, (g, W, H) => {
  g.fillStyle = fondo; g.fillRect(0, 0, W, H);
  g.strokeStyle = borde; g.lineWidth = 5; g.beginPath(); g.moveTo(6, 8); g.lineTo(W - 5, 6); g.lineTo(W - 7, H - 6); g.lineTo(5, H - 8); g.closePath(); g.stroke();
  g.fillStyle = tinta; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = `bold ${l2 ? 30 : 34}px "Avenir Next", Arial, sans-serif`; g.save(); g.translate(W / 2, l2 ? H * 0.36 : H / 2); g.rotate(-0.025); g.fillText(l1, 0, 0); g.restore();
  if (l2) { g.font = 'bold 24px "Avenir Next", Arial, sans-serif'; g.save(); g.translate(W / 2, H * 0.72); g.rotate(0.02); g.fillText(l2, 0, 0); g.restore(); }
});
const matTex = (K, tex) => K.matMapa(tex);
/* la galería de proyectos: seis tarjetas de colores con su figurita (sin personajes con marca) */
const texGaleria = () => textura('mv-galeria', 192, 128, (g, w, h) => {
  g.fillStyle = '#f2f5fa'; g.fillRect(0, 0, w, h); g.fillStyle = '#5b8ad8'; g.fillRect(0, 0, w, 16);
  const col = ['#ffab19', '#4c97ff', '#9966ff', '#59c059', '#ff6680', '#5cb1d6'];
  for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) {
    const x = 10 + c * 60, y = 24 + r * 50, k = r * 3 + c;
    g.fillStyle = '#fff'; g.fillRect(x, y, 52, 42); g.fillStyle = col[k]; g.fillRect(x + 3, y + 3, 46, 26);
    g.fillStyle = '#ffffff'; if (k % 2) { g.beginPath(); g.arc(x + 26, y + 16, 8, 0, 7); g.fill(); } else { g.beginPath(); g.moveTo(x + 18, y + 24); g.lineTo(x + 26, y + 8); g.lineTo(x + 34, y + 24); g.fill(); }
    g.fillStyle = '#9aa8bb'; g.fillRect(x + 4, y + 33, 30, 4);
  }
});
/* el árbol de los remixes: un proyecto arriba y sus versiones que se abren hacia abajo, unidas por líneas */
const texArbol = () => textura('mv-arbol-remix', 192, 160, (g, w, h) => {
  g.fillStyle = '#fbf6e8'; g.fillRect(0, 0, w, h);
  const col = ['#ffab19', '#4c97ff', '#9966ff', '#59c059', '#ff6680', '#5cb1d6', '#e8b83a'];
  const nodos = [[96, 22, 0], [48, 70, 1], [144, 70, 2], [24, 118, 3], [72, 118, 4], [120, 118, 5], [168, 118, 6]];
  g.strokeStyle = '#7a8aa0'; g.lineWidth = 3;
  for (const [a, b] of [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6]]) { g.beginPath(); g.moveTo(nodos[a][0], nodos[a][1] + 10); g.lineTo(nodos[b][0], nodos[b][1] - 10); g.stroke(); }
  for (const [x, y, k] of nodos) { g.fillStyle = col[k]; g.fillRect(x - 16, y - 12, 32, 24); g.fillStyle = '#fff'; g.fillRect(x - 10, y - 4, 20, 4); }
});
const texBienvenidos = () => texCartel('mv-bienvenidos', '¡BIENVENIDOS!', 'otra vez', { fondo: '#f6efd8', tinta: '#2a5bc4', borde: '#e8b83a', w: 256, h: 96 });

/* ============================================================
   LOS SEIS SABERES
   ============================================================ */
/* la persona de una pieza (quieta: la pieza se funde con ella adentro; lo que lleva encima queda en su sitio) */
function nene(K, g, x, z, rot, tipo, s, op = {}) {
  const p = genteMv(K, x, z, rot, { tipo, semilla: s, pose: 'quieto', ...op });
  if (op.mochila) { const tr = p.userData.persona.cabeza.parent; pon(tr, K.malla(K.caja(0.24, 0.26, 0.12), op.mochila, O(0.001)), 0, 0.22, -0.2); }
  g.add(p); return p;
}
/* 135 · lo de antes: el almacén de la esquina (el toldo rojo, los cajones de fruta, el cartel) */
function almacen(K) {
  const g = new THREE.Group(), w = 1.0, d = 0.8, h = 0.62, zf = d / 2;
  B(K, g, w, h, d, '#dcc08a', 0, 0, 0, O(0.0025));
  B(K, g, w + 0.02, 0.06, 0.04, MV.pretil, 0, h, zf - 0.02, O(0.001));
  B(K, g, w - 0.04, 0.012, d - 0.04, MV.azotea, 0, h, 0, { sinTinta: true });
  B(K, g, w + 0.004, 0.08, 0.012, MV.zocalo, 0, 0, zf + 0.004, { sinTinta: true });
  B(K, g, 0.5, 0.36, 0.02, '#5a4a3a', -0.16, 0.08, zf + 0.004, O(0.001));
  B(K, g, 0.16, 0.42, 0.03, '#6a4a32', 0.34, 0, zf + 0.006, O(0.001));
  for (let i = 0; i < 6; i++) { const t = K.malla(K.caja(0.16, 0.012, 0.22), i % 2 ? '#f4f2ec' : '#c8402e', O(0.0008)); t.position.set(-0.4 + i * 0.16, 0.5, zf + 0.1); t.rotation.x = 0.35; g.add(t); }
  for (const [x, c] of [[-0.3, '#e8b84a'], [-0.1, '#9cc44a'], [0.1, '#d9583a']]) { B(K, g, 0.17, 0.08, 0.14, '#b8956a', x, 0, zf + 0.22, O(0.0008)); for (let k = 0; k < 4; k++) pon(g, K.malla(K.esfera(0.03, 0.4), c, { sinTinta: true }), x - 0.05 + (k % 2) * 0.09, 0.1, zf + 0.18 + Math.floor(k / 2) * 0.07); }
  const c = lamina(K, matTex(K, texCartel('mv-almacen', 'ALMACÉN', null, { fondo: '#f1e6c8', tinta: '#8a3a2a', borde: '#8a3a2a' })), 0.62, 0.2); c.position.set(0, h + 0.13, zf - 0.005); g.add(c);
  B(K, g, 0.66, 0.24, 0.02, '#7a5a3a', 0, h + 0.01, zf - 0.02, O(0.001));
  g.userData.alto = h + 0.3; return g;
}
function ciber(K, n) {
  if (!n) return almacen(K);
  const g = cibercafe(K, { etapa: n });
  if (n >= 3) [['ninoCasa', 0.62, 0.62], ['nina', 0.74, 0.85], ['ninaCasa', 0.62, 1.05]].forEach(([t, x, z], i) => nene(K, g, x, z, -0.4, t, 30 + i, { lleva: i === 1 ? 'celular' : null }));   // la fila de los chicos: una hora de internet, a turnos
  return g;
}
/* 136 · la escuela: 0 la escuela pública de 1995; 1 la caja de las XO; 2 la antena alta; 3 la segunda antena y el panel. Cerrada (2020):
   las ventanas oscuras de día, el portón trancado y la mesa de la puerta con la fila de la comida y los cuadernillos */
function escuelaPieza(K, n, { cerrada = false } = {}) {
  const g = new THREE.Group();
  if (cerrada) {
    g.add(escuelaCerrada(K, { fila: true }));
  } else g.add(n ? escuelaCeibal(K, { etapa: n }) : escuela(K, { antena: false, abierta: true, semilla: 3 }));
  // 2 · internet hasta la vereda: dos niños sentados contra la fachada con su XO abierta
  if (n >= 2) [[0.62, 'nina', 5], [0.9, 'nino', 6]].forEach(([x, t, sm]) => { nene(K, g, x, 0.74, 0, t, sm, { pose: 'sentado', e: { asiento: 0.06 } }); const l = xo(K, { s: 1.3, abierta: 1.95 }); l.position.set(x, 0.0, 0.86); l.rotation.y = PI; g.add(l); });
  // 3 · el aula de arriba: la sala de las laptops sobre la azotea, con sus ventanas azules y su antena
  if (n >= 3 && !cerrada) {
    B(K, g, 0.9, 0.34, 0.5, MV.escuelaD, -0.55, 1.14, -0.18, O(0.002));
    B(K, g, 0.95, 0.04, 0.55, MV.escuelaT, -0.55, 1.48, -0.18, O(0.001));
    for (let i = 0; i < 3; i++) B(K, g, 0.18, 0.16, 0.012, '#7ab8e8', -0.83 + i * 0.28, 1.22, 0.075, { sinTinta: true });
  }
  if (n >= 1 && !cerrada) { const p = placaNegroponte(K); p.position.set(-1.45, 0, 0.62); p.rotation.y = 0.5; p.scale.setScalar(0.8); g.add(p); }
  g.userData.alto = 1.14 + (n >= 2 ? 1.1 : 0.3); return g;
}
/* 137 · el centro de la enciclopedia: 0 una casa vieja cerrada; 1-3 bibliotecaWiki; con la 2, la lámina del agujero en la pared; con la
   3, la clase grabada y los cursos masivos */
function biblio(K, n) {
  if (!n) { const c = casa(K, { w: 1.5, d: 0.95, pisos: 1, color: '#cdb894', conexion: 'nada', ventana: 'apagada', semilla: 5, conTanque: true }); return c; }
  const g = bibliotecaWiki(K, { etapa: n });
  const lam = (f, x, z, r) => { const p = f(K); p.position.set(x, 0, z); p.rotation.y = r; p.scale.setScalar(0.85); g.add(p); };
  if (n >= 2) lam(placaMitra, 1.05, 0.65, -0.35);
  if (n >= 3) { lam(placaKhan, 0.62, 0.95, -0.2); lam(placaMooc, 1.25, 0.15, -0.6); }
  return g;
}
/* 138 · la plaza con wifi: 0 el baldío con un banco; 1-3 plazaWifi; con la 2, la galería de proyectos; con la 3, el árbol de los remixes */
function panel(K, tex, w, h, alto) {
  const g = new THREE.Group();
  for (const s of [-1, 1]) pon(g, K.malla(K.cilindro(0.016, 0.018, alto + h, 5), '#5a5f66', { sinTinta: true }), s * (w / 2 - 0.03), (alto + h) / 2, 0);
  B(K, g, w + 0.04, h + 0.04, 0.03, '#4a5060', 0, alto - 0.02, 0, O(0.001));
  const l = lamina(K, matTex(K, tex), w, h); l.position.set(0, alto + h / 2, 0.017); g.add(l);
  return g;
}
function wifi(K, n) {
  if (!n) {
    const g = new THREE.Group(); g.add(suelo(K, 1.9, 1.6, 0, 0, { tipo: 'pasto', semilla: 9, losa: false, y: 0.004 }));
    const b = banco(K, { L: 0.62 }); b.position.set(-0.4, 0, 0.1); g.add(b);
    const p = poste(K, { h: 1.0 }); p.position.set(0.6, 0, -0.5); g.add(p);
    g.userData.alto = 1.1; return g;
  }
  const g = plazaWifi(K, { etapa: n });
  if (n >= 2) { const p = panel(K, texGaleria(), 0.62, 0.42, 0.3); p.position.set(-0.55, 0, 0.62); p.rotation.y = 0.35; g.add(p); }
  if (n >= 3) { const p = panel(K, texArbol(), 0.6, 0.5, 0.62); p.position.set(0.88, 0, -0.62); p.rotation.y = -0.4; g.add(p); }
  return g;
}
/* 139 · la casa que se vuelve estudio: 0 la casa de dos plantas; 1-3 estudioVideo */
function estudio(K, n) {
  if (!n) return casa(K, { w: 1.05, d: 0.85, pisos: 2, color: '#e2b5b8', conexion: 'nada', ventana: 'apagada', semilla: 2, conTanque: true });
  const g = estudioVideo(K, { etapa: n });
  nene(K, g, 0.2, 0.36, PI + 0.3, 'maestra', 4, { pose: 'narrar' }).position.y = 1.23;   // la maestra que graba su clase en la azotea, frente a la luz de aro
  if (n === 2) nene(K, g, -0.2, -0.25, 0.8, 'vecino', 7, { pose: 'senal' }).position.y = 1.23;   // el técnico que instala la parabólica
  return g;
}
/* 140 · la vuelta: 0 nada; 1 el arco de bienvenida con su cartel y la mesita del alcohol; 2 los niños con tapabocas y mochila que suben
   por la calle; 3 la guirnalda de banderines y la clase en la calle (el pizarrón y dos pupitres con sus XO) */
function vuelta(K, n) {
  const g = new THREE.Group();
  if (!n) { g.userData.alto = 0; return g; }
  const zA = -0.35;
  for (const s of [-1, 1]) pon(g, K.malla(K.cilindro(0.025, 0.03, 1.0, 6), '#e8e4dc', O(0.001)), s * 0.55, 0.5, zA);
  B(K, g, 1.14, 0.03, 0.04, '#e8e4dc', 0, 0.98, zA, O(0.001));
  const ct = lamina(K, matTex(K, texBienvenidos()), 0.96, 0.32); ct.position.set(0, 0.78, zA + 0.02); g.add(ct);
  B(K, g, 0.18, 0.26, 0.12, '#b8956a', 0.42, 0, zA + 0.32, O(0.0008));                                            // la mesita
  pon(g, K.malla(K.cilindro(0.025, 0.025, 0.09, 8), '#bfe0f0', { sinTinta: true }), 0.42, 0.31, zA + 0.32);         // el alcohol
  if (n >= 2) [['nino', -0.25, 0.25, '#3a6ab0'], ['nina', 0.2, 0.55, '#d9583a'], ['nino', -0.15, 0.95, '#5a9a5a'], ['nina', 0.28, 1.15, '#8a5ab0']].forEach(([t, x, z, m], i) => nene(K, g, x, z, PI, t, 40 + i, { tapabocas: true, mochila: m, pose: 'andar' }));
  if (n >= 3) {
    for (const s of [-1, 1]) pon(g, K.malla(K.cilindro(0.02, 0.024, 1.0, 6), '#e8e4dc', O(0.001)), s * 0.55, 0.5, 1.25);
    for (const s of [-1, 1]) {   // la guirnalda: de la punta de un poste a la del otro, en zigzag
      const a = [s * 0.55, 0.98, zA], b = [s * 0.55, 0.98, 1.25]; g.add(colgar(K, a, b, { flecha: 0.12, r: 0.004, color: '#8a7a6a' }));
      for (let k = 1; k < 8; k++) { const u = k / 8, y = 0.98 - 0.12 * 4 * u * (1 - u) - 0.03; const f = K.malla(K.cono(0.035, 0.07, 3), ['#d9583a', '#e8b84a', '#3a7ac0', '#5a9a5a'][k % 4], { sinTinta: true }); f.position.set(s * 0.55, y, zA + (1.25 - zA) * u); f.rotation.x = PI; g.add(f); }
    }
    const pz = new THREE.Group(); pz.position.set(-0.42, 0, 0.75); pz.rotation.y = 0.5; g.add(pz);   // el pizarrón en su caballete
    for (const [x, rz] of [[-0.12, 0.1], [0.12, -0.1]]) { const p = K.malla(K.caja(0.02, 0.6, 0.02), '#7a5a3a', { sinTinta: true }); p.position.set(x, 0.3, 0); p.rotation.z = rz; pz.add(p); }
    B(K, pz, 0.34, 0.24, 0.02, '#2f4a3e', 0, 0.32, 0.015, O(0.001));
    for (const z of [0.3, 0.62]) { const m = mesa(K, { w: 0.26, d: 0.18, h: 0.24 }); m.position.set(0.42, 0, z); g.add(m); const l = xo(K, { s: 1.15, abierta: 1.95 }); l.position.set(0.42, 0.24, z); l.rotation.y = -PI / 2; g.add(l); }
  }
  g.userData.alto = 1.1; return g;
}
const FN = { ciber, escuela: escuelaPieza, biblio, wifi, estudio, vuelta };
const etapaDe = n => Math.max(0, Math.min(3, Math.round(n || 0)));
function saber(id) {
  return (K, n, op = {}) => {
    const P = Object.assign(pieza(A[id]), { K }), e = etapaDe(n);
    const g = FN[id](K, e, op);
    const { x, y } = C[id];
    // las láminas de los visitantes (Negroponte, Mitra, Khan, los cursos masivos) se tocan: dónde quedó cada una, antes de fundir
    g.updateMatrixWorld(true); P.placas = [];
    g.traverse(o => { if (o.userData.placa) { const w = o.getWorldPosition(new THREE.Vector3()); P.placas.push({ x: x + w.x, y: y + w.z, k: o.userData.placa }); } });
    fundirVC(K, g);
    g.position.copy(P.en(x, y)); P.obj.add(g); P.vivos.push(animador(g));
    return P;
  };
}
export const PIEZAS = [
  { id: 'ciber', i: 135, crear: saber('ciber') },
  { id: 'escuela', i: 136, crear: saber('escuela') },
  { id: 'biblio', i: 137, crear: saber('biblio') },
  { id: 'wifi', i: 138, crear: saber('wifi') },
  { id: 'estudio', i: 139, crear: saber('estudio') },
  { id: 'vuelta', i: 140, crear: saber('vuelta') },
];

/* ============================================================
   EL HÉROE: el Palacio Salvo con la plaza Independencia (de día y de noche, con las ventanas encendidas). Entero desde la llegada
   ============================================================ */
export function salvoJuego(K) {
  const g = new THREE.Group(), dia = salvo(K, { etapa: 1, luz: 0 }), noche = salvo(K, { etapa: 3, luz: 1 });
  const s = new THREE.Group(); s.position.set(L.SALVO.x, 0, L.SALVO.y); s.add(dia, noche); g.add(s);
  const pz = plaza(K, { w: 3.9, d: 1.8, semilla: 3 }); pz.position.set(L.PLAZA.x, 0.012, L.PLAZA.y); fundirVC(K, pz); g.add(pz);
  noche.visible = false; g.userData.noche = on => { noche.visible = !!on; dia.visible = !on; };
  g.userData.alto = dia.userData.alto; g.name = 'salvo-mvd';
  return g;
}

/* ============================================================
   EL BARRIO VIVO
   barrioVivo(K) → Group (en el origen del tablero) con actualizar(E, t, dt):
     E = { conexion(id) → 'laptop' | 'celular' | 'compartido' | 'tele' | 'radio' | 'nada',
           ventana(id) → p de 0 (encendida: le llegó) a 1 (apagada), que la casa sigue despacio,
           lineas: [{ a, b }] (las que existen), recorrido: S.recorridoMvd o null, edad (segundos reales desde el envío),
           cierre (la tele y la radio también llevan: la emisora y sus ondas), papel (el repartidor de los cuadernillos), etapa (1-3: los
           arcos del wifi) }
   Las casas son casaRed (red.js) con lo que tienen, fundidas; cuando cambia su conexión, se rehacen. Las líneas se rehacen cuando
   cambian. EL ENVÍO SE VE: al llegar un recorrido nuevo, una lucecita sale de la antena de la escuela hacia cada casa por donde entra
   y, casa por casa, corre por las líneas en el orden en que llegó (la luz por el cable, el sobre por el celular); a 1 s por paso.
   ============================================================ */
const CASA = Object.fromEntries(L.BARRIO.casas.map((c, i) => [c.id, i]));
const rangoRed = c => c === 'laptop' ? 2 : (c === 'celular' || c === 'compartido') ? 1 : 0;
const tipoLinea = (a, b) => { const m = Math.min(rangoRed(a), rangoRed(b)); return m === 2 ? 'internet' : m === 1 ? 'celular' : 'visita'; };
export function barrioVivo(K) {
  const g = new THREE.Group(); g.userData.vivo = true; g.name = 'barrio-mvd';
  const casas = L.BARRIO.casas.map((c, i) => {
    const h = casaRed(K, { conexion: 'nada', ventana: 'apagada', etapa: 2, semilla: i + 2, pisos: [1, 4, 7, 9].includes(i) ? 2 : 1, puerta: i % 2 ? 'der' : 'izq', alConstruir: cc => fundirCasa(K, cc) });
    h.position.set(L.BARRIO.x + c.p[0], 0, L.BARRIO.y + c.p[1]); h.userData.id = c.id; h.userData.con = 'nada'; h.userData.pv = 1; g.add(h);
    return h;
  });
  const W = (i, a) => mundo(casas[i].position.toArray(), 0, a);
  const az = i => W(i, casas[i].userData.azotea), te = i => W(i, casas[i].userData.techo), pu = i => W(i, [casas[i].userData.puerta[0], 0.02, casas[i].userData.puerta[1]]);
  // el poste de la esquina con los cables de la calle a dos casas (quieto)
  const quieto = new THREE.Group(); g.add(quieto);
  { const po = poste(K); po.position.set(L.BARRIO.x - 0.75, 0, L.BARRIO.y + 3.75); quieto.add(po); const pt = [po.position.x, po.userData.punta[1], po.position.z];
    for (const i of [CASA.B4, CASA.B3]) quieto.add(colgar(K, pt, W(i, casas[i].userData.cable), { flecha: 0.06 })); }
  // la antena de la escuela: de donde sale lo que manda la maestra
  const ANT = [L.BARRIO.x + 0.85, 2.15, L.BARRIO.y - 0.1];
  const lineasG = new THREE.Group(); g.add(lineasG);
  const pulsos = new THREE.Group(); pulsos.userData.vivo = true; g.add(pulsos);
  const em = emisora(K, { h: 1.5 }); em.position.set(L.EMISORA.x, 0, L.EMISORA.y); em.visible = false; g.add(em);
  const olas = new THREE.Group(); olas.userData.vivo = true; g.add(olas);
  const rep = reparto(K, [L.BARRIO.x - 0.6, L.BARRIO.y + 4.35], [L.BARRIO.x - 4.2, L.BARRIO.y + 4.35], { vel: 0.4, n: 4 }); rep.visible = false; g.add(rep);
  const tirar = grp => { for (const h of [...grp.children]) { grp.remove(h); h.traverse(o => { if (o.geometry?.userData?.propia) o.geometry.dispose(); }); } };
  let claveL = '', claveR = null, lista = [], hayCierre = false;
  /* EL BRILLO DE DÍA (trío del 2026-12-01): cuando a una casa le llega un envío, su ventana brilla un momento, suave, para que el gesto se
     lea también con luz (de noche ya lo dice la ventana azul). Un halo por casa, delante de la ventana; llega cuando llega el pulso */
  const gH = propia(new THREE.PlaneGeometry(0.72, 0.72));
  const brillos = casas.map(() => { const m = new THREE.Mesh(gH, new THREE.MeshBasicMaterial({ map: texBrilloVentana(), color: '#74baff', transparent: true, opacity: 0, depthWrite: false })); m.visible = false; m.renderOrder = 3; m.userData.vivo = true; g.add(m); return m; });
  let llegadas = {};   // id → segundo (en la edad del envío) en que le llega
  const caminos = {};
  function rehacerLineas(E) {
    tirar(lineasG); tirar(olas); for (const k in caminos) delete caminos[k];
    for (const { a, b } of E.lineas) {
      const ia = CASA[a], ib = CASA[b], tipo = tipoLinea(casas[ia].userData.con, casas[ib].userData.con);
      const l = tipo === 'internet' ? linea(K, az(ia), az(ib), 'internet', { flecha: 0.09 }) : tipo === 'celular' ? linea(K, te(ia), te(ib), 'celular') : linea(K, pu(ia), pu(ib), 'visita');
      lineasG.add(l); caminos[a + b] = { c: l.userData.camino, tipo }; caminos[b + a] = { c: [...l.userData.camino].reverse(), tipo };
    }
    if (E.cierre) { const p = [L.EMISORA.x, 1.53, L.EMISORA.y]; casas.forEach((h, i) => { if (h.userData.con === 'tele' || h.userData.con === 'radio') olas.add(linea(K, p, te(i), 'ola')); }); }
  }
  /* el recorrido de un envío: [{ pulso, t0, dur }] */
  function armarRecorrido(R) {
    tirar(pulsos); lista = []; llegadas = {};
    if (!R || !R.orden || !R.op) return;
    const orden = R.orden, PASO = 1.0;
    for (const id in orden) if (R.v && R.v[id] > 0 && !(R.op.tipo === 'visita' && R.op.id === id)) llegadas[id] = PASO * orden[id] + 0.9;   // la casa visitada la enciende la maestra al llegar
    const semillas = R.op.tipo === 'semillas' ? [...new Set(R.op.ids || [])] : R.op.tipo === 'visita' ? [] : Object.keys(orden).filter(id => orden[id] === 0);
    for (const id of semillas) {   // de la antena de la escuela a la casa por donde entra
      const i = CASA[id]; if (i === undefined || orden[id] === undefined) continue;
      const b = az(i), m = [(ANT[0] + b[0]) / 2, Math.max(ANT[1], b[1]) + 0.5, (ANT[2] + b[2]) / 2];
      const p = pulso(K, [ANT, [(ANT[0] + m[0]) / 2, (ANT[1] + m[1]) / 2 + 0.15, (ANT[2] + m[2]) / 2], m, [(m[0] + b[0]) / 2, (m[1] + b[1]) / 2 + 0.15, (m[2] + b[2]) / 2], b], { forma: 'luz', auto: false, color: '#dff0ff' });
      pulsos.add(p); lista.push({ p, t0: 0, dur: PASO * 0.9 });
    }
    for (const k in caminos) {   // por cada línea, del que recibió antes al siguiente
      const a = k.slice(0, 2), b = k.slice(2); if (orden[a] === undefined || orden[b] === undefined || orden[b] !== orden[a] + 1) continue;
      const { c, tipo } = caminos[k]; if (tipo === 'visita') continue;
      const p = pulso(K, c, { forma: tipo === 'internet' ? 'luz' : 'sobre', auto: false }); pulsos.add(p); lista.push({ p, t0: PASO * (orden[a] + 1), dur: PASO * 0.9 });
    }
  }
  g.userData.actualizar = (E, t, dt = 0.016) => {
    // las conexiones (la red cambia)
    let cambio = false;
    casas.forEach(h => { const c = E.conexion(h.userData.id); if (c !== h.userData.con) { h.userData.con = c; h.userData.cambiar({ conexion: c === 'compartido' ? 'celular' : c, compartido: c === 'compartido', etapa: E.etapa || 2 }); cambio = true; } });
    const cl = E.lineas.map(l => l.a + l.b).join(',') + '|' + casas.map(h => h.userData.con).join(',') + '|' + !!E.cierre;
    if (cambio || cl !== claveL) { claveL = cl; rehacerLineas(E); claveR = null; g.userData.vivos = null; }
    // el envío que corre
    const R = E.recorrido, clave = R ? R.t + '|' + claveL : null;
    if (clave !== claveR) { claveR = clave; armarRecorrido(R); }
    const ed = E.edad ?? 99;
    for (const q of lista) q.p.userData.ir((ed - q.t0) / q.dur);
    // el brillo de día: cuánto (0 a 1) a cada casa, mientras le llega el envío
    const dia = E.dia ?? 0;
    const pico = h => { const ta = llegadas[h.userData.id], u = ta === undefined ? -1 : (ed - ta) / 1.6; return dia > 0.02 && u >= 0 && u < 1 ? dia * Math.sin(Math.PI * u) * (1 - 0.3 * u) : 0; };
    // las ventanas: siguen despacio lo que les toca; la que recibe de día se enciende un momento (como de noche, sin destellos)
    const k = Math.min(1, dt * 1.2);
    casas.forEach((h, i) => {
      const obj = E.ventana(h.userData.id), a = pico(h), b = brillos[i]; h.userData.pv += (obj - h.userData.pv) * k;
      h.userData.apagar(Math.min(h.userData.pv, 1 - 0.9 * a)); h.userData.animar(t);
      b.visible = a > 0.01 && !!h.userData.vent; if (!b.visible) return;
      const [vx, vy, vz] = h.userData.vent; b.position.set(h.position.x + vx, vy, h.position.z + vz + 0.11);   // delante de la reja y de lo que se asoma en el alféizar
      b.material.opacity = 0.85 * a;
    });
    // la emisora y el papel (desde el cierre)
    em.visible = olas.visible = !!E.cierre; if (em.visible) em.userData.animar(t);
    if (olas.visible) for (const o of olas.children) o.userData.animar && o.userData.animar(t);
    rep.visible = !!E.papel; if (rep.visible) { rep.userData.animar(t); animarGente(rep, t, dt); }
    for (const h of casas) {   // lo que se mueve en cada casa (los arcos del wifi y de la radio)
      if (!h.userData.anims || h.userData.anims.con !== h.userData.con) { const l = []; h.traverse(o => { if (o !== h && o.userData.animar) l.push(o); }); l.con = h.userData.con; h.userData.anims = l; }
      for (const o of h.userData.anims) o.userData.animar(t);
    }
  };
  g.userData.casas = casas; g.userData.brillos = brillos;
  g.userData.puerta = id => pu(CASA[id]);
  return g;
}

/* ============================================================
   LO DEMÁS VIVO
   ============================================================ */
/* LA CASA DE LA ORILLA (en el borde del frente): una casa más, con la ventana apagada. Hasta el 2026-12-01 fue la del secreto viejo
   («lo que enseña un desconocido»: la ventana azul de una noche de invierno); el secreto de la época es ahora la playa (playa.js) */
export function casaOrilla(K) {
  const g = new THREE.Group(); g.position.set(L.CASA_ORILLA.x, 0, L.CASA_ORILLA.y); g.name = 'casa-orilla-mvd';
  const c = casaRed(K, { conexion: 'nada', ventana: 'apagada', w: 0.85, d: 0.75, pisos: 1, color: '#c3d4de', semilla: 9, puerta: 'der', alConstruir: cc => fundirCasa(K, cc) });
  c.userData.apagar(1); g.add(c);
  return g;
}
/* LA XO DEL CIERRE: la pregunta en la barra de búsqueda con el cursor que parpadea (grande, para que se lea desde el tablero) */
export function cierreXO(K) { const l = xoPregunta(K, { s: 3.2 }); l.userData.vivo = true; return l; }
/* LA HERENCIA DE RESNICK: la mesita con la laptop del remix (la pantalla de bloques) */
export function herenciaRemix(K) {
  const g = new THREE.Group(), m = mesa(K, { w: 0.4, d: 0.3, h: 0.3 }); g.add(m); fundirVC(K, m);
  const l = pantallaRemix(K, { s: 2.0 }); l.position.set(0, 0.3, 0); g.add(l);
  g.position.set(L.HERENCIA.x, 0.012, L.HERENCIA.y); g.rotation.y = -0.4; return g;
}
/* una XO suelta (la del niño del cordón, las de los niños de la noche) */
export const xoSuelta = (K, s = 1.5) => { const l = xo(K, { s, abierta: 1.95 }); l.userData.vivo = true; return l; };

/* ============================================================
   LA GENTE DE 1995-2020
   aPersona(op) → las opciones de crearPersona (la ropa de comun.js: la túnica blanca con la moña, la ropa de casa, la maestra);
   decorar(K, p, op) le pone encima lo que no es ropa (la moña, el tapabocas, lo que lleva, el saco de Brechner, el bolso de la
   maestra, los lentes de Resnick) y lo hornea en la malla de la persona.
   ============================================================ */
const NOMBRADOS = {
  brechner: () => ({ ...opcionesGente('padre', 4), colorRopa: '#4d5563', pantalon: '#3b414d', zapato: '#2a2420', piel: 0, pelo: 'corto', colorPelo: '#a09c94', barba: false }),
  ines: () => ({ ...opcionesGente('maestra', 3), colorPelo: '#3a2c22' }),   // el pelo oscuro: el castaño claro de la semilla 3 se confundía con la piel y en el retrato parecía calva (QA a mano, 2026-11-30)
  resnick: () => ({ ...opcionesGente('padre', 6), colorRopa: '#3f5f8a', pantalon: '#4a4a52', zapato: '#2a2420', piel: 0, pelo: 'corto', colorPelo: '#8a8478', barba: false }),
};
export function aPersona(op = {}) {
  const { tipo = 'madre', semilla = 0, lleva, tapabocas, mochila, pose, e, ...resto } = op;
  const base = NOMBRADOS[tipo] ? NOMBRADOS[tipo]() : opcionesGente(tipo, semilla);
  return { ...base, ...resto };
}
export const opcionesJuegoMvd = op => aPersona(op);
/* HORNEAR LO QUE LLEVA ENCIMA en la malla con esqueleto (dos llamadas por persona): el mismo del MIT */
function hornearEncima(p, desde) {
  let malla = null, casco = null; p.obj.traverse(o => { if (o.isSkinnedMesh) { if (o.userData.tinta) casco = o; else if (!malla) malla = o; } });
  if (!malla) return;
  const sk = malla.skeleton, bones = sk.bones, invBind = new THREE.Matrix4().copy(malla.bindMatrix).invert();
  p.obj.updateMatrixWorld(true);
  const nuevas = [], quitar = [];
  p.obj.traverse(o => {
    if (desde.has(o) || !o.isMesh || o.isSkinnedMesh || o.isInstancedMesh || o.userData.tinta || !o.material || Array.isArray(o.material) || o.material.map || o.material.transparent || (o.material.emissive && o.material.emissive.getHex() && o.material.emissiveIntensity > 0)) return;
    let b = o.parent; while (b && !b.isBone) b = b.parent; if (!b) return;
    const bi = bones.indexOf(b); if (bi < 0) return;
    const rel = new THREE.Matrix4().copy(b.matrixWorld).invert().multiply(o.matrixWorld);
    const M = invBind.clone().multiply(new THREE.Matrix4().copy(sk.boneInverses[bi]).invert()).multiply(rel);
    const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
    for (const a of Object.keys(g.attributes)) if (a !== 'position' && a !== 'normal') g.deleteAttribute(a);
    g.applyMatrix4(M);
    const n = g.getAttribute('position').count, cs = new Float32Array(n * 3), si = new Uint16Array(n * 4), sw = new Float32Array(n * 4), c = o.material.color;
    for (let i = 0; i < n; i++) { cs[i * 3] = c.r; cs[i * 3 + 1] = c.g; cs[i * 3 + 2] = c.b; si[i * 4] = bi; sw[i * 4] = 1; }
    g.setAttribute('color', new THREE.BufferAttribute(cs, 3)); g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4));
    nuevas.push(g); quitar.push(o);
  });
  if (!nuevas.length) return;
  const base = malla.geometry.clone(); for (const a of Object.keys(base.attributes)) if (!['position', 'normal', 'color', 'skinIndex', 'skinWeight'].includes(a)) base.deleteAttribute(a);
  const geo = mergeGeometries([base, ...nuevas], false); if (!geo) return;
  normalesDeTinta(geo); geo.userData.propia = true;
  const vieja = malla.geometry; malla.geometry = geo; if (casco) casco.geometry = geo; vieja.dispose(); base.dispose(); nuevas.forEach(g => g.dispose());
  for (const o of quitar) o.parent && o.parent.remove(o);
}
function mona(K, tronco) {
  const g = new THREE.Group(); g.position.set(0, 0.4, 0.16); tronco.add(g);
  for (const s of [-1, 1]) { const l = K.malla(K.cono(0.07, 0.14, 4), MV.mona, O(0.0006)); l.rotation.z = s * PI / 2; l.scale.set(1, 1, 0.45); l.position.set(s * 0.07, 0, 0); g.add(l); }
  pon(g, K.malla(K.esfera(0.035, 0.4), MV.monaD, { sinTinta: true }), 0, 0, 0.005);
}
export function decorar(K, p, op = {}, { hornear = true } = {}) {
  if (!p || !p.cabeza) return p;
  const desde = new Set(); p.obj.traverse(o => desde.add(o));
  const { tipo = 'madre', lleva = null, tapabocas = false, mochila = null } = op, cab = p.cabeza, tronco = cab.parent;
  if (tipo === 'nino' || tipo === 'nina') mona(K, tronco);
  if (tapabocas) { pon(cab, K.malla(K.caja(0.2, 0.11, 0.06), '#cfe4f0', O(0.0006)), 0, -0.07, 0.17); for (const s of [-1, 1]) pon(cab, K.malla(K.caja(0.01, 0.012, 0.14), '#f4f4f0', { sinTinta: true }), s * 0.17, 0.0, 0.07); }
  if (mochila) pon(tronco, K.malla(K.caja(0.24, 0.26, 0.12), mochila, O(0.001)), 0, 0.22, -0.2);
  if (tipo === 'brechner') {
    pon(tronco, K.malla(K.caja(0.1, 0.17, 0.012), '#f4f2ec', O(0.0006)), 0, 0.34, 0.172);
    for (const s of [-1, 1]) { const s1 = K.malla(K.caja(0.06, 0.2, 0.014), '#3c4350', O(0.0006)); s1.position.set(s * 0.075, 0.32, 0.176); s1.rotation.z = s * 0.28; tronco.add(s1); }
    const l = xo(K, { abierta: false, s: 1.7, orejas: false }); l.rotation.set(0, 0, PI / 2); l.position.set(0.01, -0.1, 0.1); p.sostener(l, 'I');
  }
  if (tipo === 'ines') { const b = new THREE.Group(); b.position.set(0.02, -0.12, 0); pon(b, K.malla(K.caja(0.2, 0.15, 0.075), '#8a5a3a', O(0.0012)), 0, 0, 0); pon(b, K.malla(K.caja(0.2, 0.03, 0.08), '#6e4630', { sinTinta: true }), 0, 0.075, 0); p.sostener(b, 'I'); }
  if (tipo === 'resnick') { for (const s of [-1, 1]) { const m = K.malla(K.toro(0.05, 0.01, PI * 2, 0.5), '#2a2522', { sinTinta: true }); m.position.set(s * 0.078, 0, 0.19); cab.add(m); } }
  if (lleva === 'xo' || tipo === 'resnick') { const l = xo(K, { abierta: false, s: 1.4, orejas: false }); l.rotation.set(PI / 2, 0, 0); l.position.set(0, -0.2, 0.02); p.sostener(l, 'D'); }
  if (lleva === 'celular' || tipo === 'ines') { const c = celular(K, { s: 1.5, encendido: false }); c.position.set(0, -0.08, 0.06); c.rotation.x = -0.6; p.sostener(c, 'D'); }
  if (lleva === 'carpeta') { const l = K.malla(K.caja(0.18, 0.24, 0.02), '#3a6ab0', O(0.0015)); l.position.set(0, -0.12, 0.06); p.sostener(l, 'I'); }
  if (lleva === 'cuadernillo') { const c = cuadernillo(K, { n: 2 }); c.scale.setScalar(1.5); c.rotation.x = PI / 2; c.position.set(0, -0.12, 0.06); p.sostener(c, 'I'); }
  if (lleva === 'canasta') { const c = canasta(K); c.scale.setScalar(1.4); c.position.set(0, -0.28, 0.08); p.sostener(c, 'I'); }
  if (hornear) hornearEncima(p, desde);
  return p;
}
export const BRECHNER = { tipo: 'brechner' }, INES = { tipo: 'ines' }, RESNICK = { tipo: 'resnick' };
