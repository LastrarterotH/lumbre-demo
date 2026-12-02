/* ============================================================
   mit/piezas · LAS PIEZAS, LOS PUESTOS VIVOS, LA PALETA Y LA GENTE del MIT en el juego (época id 19, la computadora en el
   aula, 1967-1993: docs/era19-plan.md, docs/balance-epoca19.md, «El contrato con Lumbre 3D»). La hoja de etapas:
   juego3d/bocetos/mit-etapas.html. La geometría: el tablero B (las anclas de juego/src/09r-mit.js, que en este tablero son los
   CENTROS de las piezas; mit/lugares.js las espeja). Escala del kit (1 = una baldosa; persona ~0,9, niño ~0,6). Todo mira a +z.
   Sin marcas ni logotipos, sin destellos, sin música.

   EL CONTRATO (el molde de angicos/piezas.js; epocas/epoca19.js lo consume). Todo en baldosas (x, y del juego = x, z):
   - ANCLAS[id] = { x, y, alto }: el centro de cada cosa (como en el motor) y la altura del rótulo. Las de los seis saberes son el
     origen de su pieza: crear(K, n) devuelve P = pieza(ANCLAS[id]) y la época pone P.obj.position.set(ancla.x, 0, ancla.y).
   - PIEZAS: [{ id, i, crear(K, n) }]: 129 bbn (BBN y la tortuga de piso), 130 sala (la sala de computación: tocarla abre
     #tortuga; abierta, es salaAbierta de maquetas.js), 131 logo (el laboratorio Logo: los procedimientos y la depuración), 132
     parejas (la mesa del compañero que sabe), 133 hennigan (la escuela de la tortuga que se construye), 134 medialab (el
     CD-ROM). n = 0: el edificio de antes, sin el saber (un bloque de su material; la mesa de las parejas, vacía); 1, 2, 3.
   - CUERPOS[id] = { x, y, esc, ry, caja }.
   - EL HÉROE: domoJuego(K) (el Gran Domo con el patio Killian, sin los árboles del patio: son del valle) con userData.noche(on)
     (las ventanas encendidas: el laboratorio trabaja hasta tarde). No crece.
   - LA NIEVE: nieve(v) (0..1) pone la capa de nieve en los techos de todas las piezas a la vez (el invierno; ver «LA NIEVE»).
   - LO FIJO: edificio20Juego(K) con noche(on), autobus(K), material(K) (la mesa con la caja de disquetes), herencia(K) (la mesa
     con el libro de Vygotsky), fijos(K) (todo puesto). FIJOS dice dónde va.
   - LOS VIVOS: puestosVivos(K, { solo }), filaViva(K), paletaViva(K), paredDibujos(K), papertVivo(K), serTortugaVivo(K), maestraCRVivo(K)
     y cierreVivo(K) (ver sus comentarios); golemSecreto(K) (el secreto: el Golem en una ventana del edificio 20), salaAbierta(K) y
     laboratorio(K) en maquetas.js.
   - SITIOS y MAQUETAS.
   - LA GENTE: aPersona(op) y opcionesJuegoMit(op) (para crearPersona del juego) + decorar(K, p, op) (los anteojos, las mangas, el
     suéter y el pelo de Papert y de Solomon, lo que llevan; fundido en la malla de la persona); gente(K, x, z, giro, op) (la hoja);
     PAPERT, SOLOMON, FEURZEIG, KAY, MAESTRA_CR y nino70(k), nina70(k), nino80(k), nina80(k), estudiante(k), estudianta(k),
     investigador(k), investigadora(k), maestra(k).
   ============================================================ */
import * as THREE from 'three';
import { mergeGeometries } from '../../vendor/addons/BufferGeometryUtils.js';
import { pieza } from '../piezas.js';
import { crearPersona } from '../actores.js';
import { normalesDeTinta } from '../kit.js';
import { MI, pon, r2, O, h3, fundir, textura, propia, mirar, bloque, mesa, silla, micro, terminal, tortugaPiso, papelDibujo, segmento, cable, disquete, matPantalla, lamina, trazo, opcionesGente, gente as genteMi } from './comun.js';
import { domo, patio } from './domo.js';
import { carton, cuadro, ficha } from './tortuga.js';
import { bbn, laboratorioLogo, edificio20, hennigan, salaComputacion, mediaLab } from './salas.js';
import * as L from './lugares.js';
import { papert as papertH, solomon as solomonH, feurzeig as feurzeigH, kay as kayH, maestraCR as maestraCRH, serTortuga, libroVygotsky, cajaMaterial } from './gente.js';

export { salaAbierta, laboratorio, golemSecreto, SITIOS_LAB } from './maquetas.js';

const PI = Math.PI;
const bx = (g, K, w, h, d, c, x, y, z, o = O(0.002)) => pon(g, K.malla(K.caja(r2(w), r2(h), r2(d)), c, o), x, y, z);
const f3 = v => +v.toFixed(3);
const sm = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
function animador(obj) { let l = null; return t => { if (!l) { l = []; obj.traverse(o => { if (o.userData.animar) l.push(o); }); } for (const o of l) o.userData.animar(t); }; }
const animarGente = (g, t, dt) => g.traverse(o => o.userData.persona && o.userData.persona.anim(t, { pose: o.userData.pose, ...(o.userData.e || {}), dt }));
function sinGente(obj) { const q = []; obj.traverse(o => { if (o !== obj && o.userData.persona) q.push(o); }); q.forEach(o => o.parent && o.parent.remove(o)); return obj; }
const sinLuces = obj => { const q = []; obj.traverse(o => { if (o.isLight) q.push(o); }); q.forEach(o => o.parent.remove(o)); return obj; };
/* sin los árboles de los bocetos: los árboles son del valle (con sus estaciones: los arces rojos, las ramas nevadas) */
const HOJAS = new Set([MI.hoja, MI.hojaD, MI.hojaL].map(c => new THREE.Color(c).getHex()));
function sinArboles(obj) { const q = obj.children.filter(c => { if (!c.isGroup) return false; let hoja = false; c.traverse(o => { if (o.isMesh && o.material && o.material.color && HOJAS.has(o.material.color.getHex())) hoja = true; }); return hoja; }); q.forEach(c => obj.remove(c)); return obj; }
const TINTA = MI.tinta, VERDE = '#1f7a5a', ERROR = '#e2552a', AMBAR = '#ffcf4a';

/* FUNDIR CON COLORES POR VÉRTICE (como en Conwy y Angicos) */
function fundirVC(K, obj, grosor = 0.004) {
  obj.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(obj.matrixWorld).invert(), m = new THREE.Matrix4(), geos = [], quitar = [];
  const andar = o => { for (const h of o.children) {
    if (h.userData.vivo || h.userData.animar || h.userData.persona || h.isLight) continue;
    const mt = h.material, ok = h.isMesh && !h.isInstancedMesh && !h.isSkinnedMesh && !h.userData.tinta && h.visible && mt && !Array.isArray(mt) && !mt.map && !mt.transparent && !mt.vertexColors && !(mt.emissive && mt.emissive.getHex() && mt.emissiveIntensity > 0) && h.children.every(c => c.userData.tinta);
    if (ok) {
      const g = h.geometry.index ? h.geometry.toNonIndexed() : h.geometry.clone();
      for (const a of Object.keys(g.attributes)) if (a !== 'position' && a !== 'normal') g.deleteAttribute(a);
      g.applyMatrix4(m.multiplyMatrices(inv, h.matrixWorld));
      const n = g.getAttribute('position').count, cs = new Float32Array(n * 3), c = mt.color; for (let i = 0; i < n; i++) { cs[i * 3] = c.r; cs[i * 3 + 1] = c.g; cs[i * 3 + 2] = c.b; }
      g.setAttribute('color', new THREE.BufferAttribute(cs, 3)); geos.push(g); quitar.push(h);
    } else andar(h);
  } };
  andar(obj); quitar.forEach(h => h.parent.remove(h));
  if (geos.length) { const geo = mergeGeometries(geos, false); geos.forEach(g => g.dispose()); if (geo) { geo.userData.propia = true; obj.add(K.malla(geo, K.mat('#ffffff', { vertexColors: true }), { grosor })); } }
  fundir(K, obj, grosor);
  return obj;
}

/* ============================================================
   LA NIEVE DE LOS TECHOS (el invierno de ESTACIONES_MIT: el valle nieva el suelo, los árboles y Boston; los techos del campus
   son de las piezas). nieve(v) (0..1) blanquea a la vez las caras que miran al cielo de TODAS las piezas del MIT (los seis
   saberes, el domo con su cúpula, el edificio 20 y el autobús): un uniforme compartido en una copia de sus materiales, sin
   mallas nuevas ni llamadas de más; nada bajo 0,3 de alto (el césped y los papeles quedan como están). La época la llama al
   cambiar la estación: nieve(estacion() === 'invierno' ? 1 : 0) (o un valor intermedio para que caiga o se derrita).
   ============================================================ */
const NIEVE = { value: 0 }, COPIAS = new WeakMap();
export function nieve(v = 1) { NIEVE.value = Math.max(0, Math.min(1, +v || 0)); }
function conNieve(K, obj) {
  if (!COPIAS.has(K)) COPIAS.set(K, new Map());
  const C = COPIAS.get(K);
  const copia = m => {
    if (!m || m.isShaderMaterial || m.isMeshBasicMaterial || m.transparent || m.userData.nieve) return m;
    if (!C.has(m)) {
      const n = m.clone(); n.userData.nieve = true;
      n.onBeforeCompile = sh => {
        sh.uniforms.uNieve = NIEVE;
        sh.vertexShader = 'varying float vNieve;\n' + sh.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
  { vec4 pw = modelMatrix * vec4(transformed, 1.0);
  #ifdef USE_INSTANCING
    pw = modelMatrix * instanceMatrix * vec4(transformed, 1.0);
  #endif
  vec3 nw = normalize(mat3(modelMatrix) * objectNormal);
  vNieve = smoothstep(0.5, 0.82, nw.y) * smoothstep(0.25, 0.4, pw.y); }`);
        sh.fragmentShader = 'uniform float uNieve;\nvarying float vNieve;\n' + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.93, 0.95, 0.99), clamp(vNieve * uNieve, 0.0, 1.0));`);
      };
      n.customProgramCacheKey = () => 'mit-nieve';
      C.set(m, n);
    }
    return C.get(m);
  };
  obj.traverse(o => { if (o.isMesh && !o.userData.tinta && !o.isSkinnedMesh && !o.userData.persona) o.material = Array.isArray(o.material) ? o.material.map(copia) : copia(o.material); });
  return obj;
}

/* ============================================================
   EL TABLERO (B): las anclas del motor, que aquí son los centros
   ============================================================ */
const xy = p => ({ x: p.x, y: p.y });
export const LUGAR = {
  domo: xy(L.DOMO), secreto: xy(L.SECRETO), medialab: xy(L.MEDIALAB), bbn: xy(L.BBN), logo: xy(L.LOGO), sala: xy(L.SALA), hennigan: xy(L.HENNIGAN), bus: xy(L.BUS),
  puestos: L.PUESTOS.map(xy), fila: xy(L.FILA), paleta: xy(L.PALETA), solomon: xy(L.SOLOMON), material: xy(L.MATERIAL), parejas: xy(L.PAREJAS),
  herencia: xy(L.HERENCIA), esperaPapert: xy(L.ESPERA_PAPERT), lugarPapert: xy(L.LUGAR_PAPERT), cierre: xy(L.CIERRE),
  pared: { x: 16.75, y: 8.45 }, serTortuga: { x: 5.3, y: 12.0 },   // las dos que suma el 3D: la pared de los dibujos (entre Hennigan y los puestos) y el juego de ser la tortuga (en el patio, a la izquierda del cierre)
};
const ALTO = { bbn: 1.7, sala: 1.4, logo: 1.9, parejas: 1.25, hennigan: 1.6, medialab: 2.0 };
export const ANCLAS = (() => {
  const A = {};
  for (const id of Object.keys(ALTO)) A[id] = { ...LUGAR[id], alto: ALTO[id] };
  Object.assign(A, { domo: { ...LUGAR.domo, alto: 3.55 }, secreto: { ...LUGAR.secreto, alto: 1.35 }, fila: { ...LUGAR.fila, alto: 1.0 }, paleta: { ...LUGAR.paleta, alto: 1.9 }, solomon: { ...LUGAR.solomon, alto: 1.35 }, material: { ...LUGAR.material, alto: 1.15 }, herencia: { ...LUGAR.herencia, alto: 1.3 }, cierre: { ...LUGAR.cierre, alto: 1.2 }, bus: { ...LUGAR.bus, alto: 0.9 } });
  LUGAR.puestos.forEach((p, i) => { A['puesto' + i] = { ...p, alto: 1.0 }; });
  return A;
})();
const A = ANCLAS;
const HUELLA = { bbn: [2.2, 1.4], sala: [2.7, 1.7], logo: [2.4, 1.6], parejas: [1.6, 1.0], hennigan: [2.4, 1.6], medialab: [2.6, 1.6] };
export const CUERPOS = (() => { const C = {}; for (const [id, [w, d]] of Object.entries(HUELLA)) { const { x, y } = LUGAR[id]; C[id] = { x, y, esc: 1, ry: 0, caja: [f3(x - w / 2), f3(y - d / 2), f3(x + w / 2), f3(y + d / 2)] }; } return C; })();
export const FIJOS = {
  domo: { x: LUGAR.domo.x, z: LUGAR.domo.y, ry: 0 }, edificio20: { x: LUGAR.secreto.x, z: LUGAR.secreto.y, ry: 0 }, bus: { x: LUGAR.bus.x, z: LUGAR.bus.y, ry: PI },
  material: { x: LUGAR.material.x, z: LUGAR.material.y, ry: 0 }, herencia: { x: LUGAR.herencia.x, z: LUGAR.herencia.y, ry: -0.3 },
  paleta: { x: LUGAR.paleta.x, z: LUGAR.paleta.y, ry: 0 }, pared: { x: LUGAR.pared.x, z: LUGAR.pared.y, ry: 0 }, fila: { x: LUGAR.fila.x, z: LUGAR.fila.y, ry: 0 },
};
export const MAQUETAS = {
  sala: { x: LUGAR.sala.x, y: 0, z: LUGAR.sala.y, esc: 1, ry: 0 },
  laboratorio: { x: LUGAR.logo.x, y: 0, z: LUGAR.logo.y + 0.2, esc: 0.75, ry: 0 },
  secreto: { x: LUGAR.secreto.x, y: 0, z: LUGAR.secreto.y, esc: 1, ry: 0 },
};

/* ============================================================
   LOS SEIS SABERES
   ============================================================ */
function cuerpo(P, id, obj, K) { fundirVC(K, obj); conNieve(K, obj); P.nieve = nieve; const { x, y } = LUGAR[id]; obj.position.copy(P.en(x, y)); P.obj.add(obj); P.vivos.push(animador(obj)); return obj; }
const etapaDe = n => Math.max(0, Math.min(3, Math.round(n || 0)));
const ANTES = { bbn: ['ladrillo', 1.9, 1.0, 0.9], sala: ['caliza', 1.4, 1.1, 0.8], logo: ['hormigon', 2.0, 1.1, 1.2], hennigan: ['ladrillo', 2.0, 1.1, 0.9], medialab: ['hormigon', 2.1, 1.2, 1.0] };
const FN = { bbn, sala: salaComputacion, logo: laboratorioLogo, hennigan, medialab: mediaLab };
/* LA MESA DE LAS PAREJAS (132): 0 la mesa vacía; 1 una máquina con dos taburetes; 2 dos máquinas y cuatro taburetes; 3 la
   alfombra, el pizarrón chico del compañero y la repisa de disquetes (la gente la pone el motor: SITIOS.parejas) */
function mesaParejas(K, e) {
  const g = new THREE.Group();
  if (e >= 3) bx(g, K, 1.7, 0.008, 1.1, '#86a4b4', 0, 0.004, 0.25, { sinTinta: true, sombra: false });
  const m = mesa(K, { w: 1.0, d: 0.36, h: 0.38 }); g.add(m);
  const xs = e >= 2 ? [-0.25, 0.25] : e >= 1 ? [0] : [];
  xs.forEach((x, i) => { const mi = micro(K, { figura: i ? 'casa' : 'cuadrado', avance: 0.5 + i * 0.3 }); mi.scale.setScalar(0.85); mi.position.set(x, 0.38, -0.02); g.add(mi); for (const s of [-1, 1]) { const st = silla(K); st.scale.setScalar(0.8); st.position.set(x + s * 0.13, 0, 0.42); st.rotation.y = PI; g.add(st); } });
  if (e >= 3) {
    for (const s of [-1, 1]) bx(g, K, 0.03, 0.75, 0.03, MI.marron, 0.62 + s * 0.2, 0.375, -0.1, O(0.001));
    const pz = new THREE.Mesh(propia(new THREE.PlaneGeometry(0.42, 0.3)), K.matMapa(textura('mit-pz-comp', 96, 64, (c, w, h) => { c.fillStyle = '#2f4a3c'; c.fillRect(0, 0, w, h); c.strokeStyle = '#f0ecdc'; c.lineWidth = 3; c.strokeRect(14, 12, 26, 26); c.beginPath(); c.moveTo(56, 40); c.lineTo(68, 16); c.lineTo(80, 40); c.closePath(); c.stroke(); c.fillStyle = '#f0ecdc'; c.font = 'bold 9px monospace'; c.fillText('?', 44, 54); }))); pz.position.set(0.62, 0.6, -0.08); g.add(pz);
    bx(g, K, 0.46, 0.34, 0.02, '#8a6a48', 0.62, 0.6, -0.095, O(0.001));
  }
  g.userData.alto = 0.9;
  return g;
}
function saber(id) {
  return (K, n) => {
    const P = Object.assign(pieza(A[id]), { K }), e = etapaDe(n);
    let g;
    if (id === 'parejas') g = mesaParejas(K, e);
    else if (!e) { const [tipo, w, d, h] = ANTES[id]; g = bloque(K, { tipo, w, d, h, pisos: Math.max(1, Math.round(h / 0.32)), semilla: 3 }); }
    else g = sinArboles(sinLuces(sinGente(FN[id](K, { etapa: e }))));
    cuerpo(P, id, g, K);
    return P;
  };
}
export const bbnPieza = saber('bbn'), salaPieza = saber('sala'), logoPieza = saber('logo'), parejasPieza = saber('parejas'), henniganPieza = saber('hennigan'), medialabPieza = saber('medialab');
export const PIEZAS = [
  { id: 'bbn', i: 129, crear: bbnPieza },
  { id: 'sala', i: 130, crear: salaPieza },
  { id: 'logo', i: 131, crear: logoPieza },
  { id: 'parejas', i: 132, crear: parejasPieza },
  { id: 'hennigan', i: 133, crear: henniganPieza },
  { id: 'medialab', i: 134, crear: medialabPieza },
];

/* ============================================================
   EL HÉROE Y LO FIJO
   ============================================================ */
export function domoJuego(K) {
  const g = new THREE.Group(), dia = domo(K, { etapa: 1, luz: 0 }), noche = domo(K, { etapa: 3, luz: 1 });
  for (const d of [dia, noche]) { sinLuces(d); g.add(d); }
  const pt = patio(K, { arboles: false, semilla: 2 }); fundirVC(K, pt); g.add(pt);
  conNieve(K, g); g.userData.nieve = nieve;
  noche.visible = false; g.userData.noche = on => { noche.visible = !!on; dia.visible = !on; };
  g.position.set(FIJOS.domo.x, 0, FIJOS.domo.z);
  g.userData.ficha = { titulo: 'El Gran Domo', texto: 'El edificio 10 del MIT (1916), con su cúpula sobre el patio Killian, mirando al río Charles.' };
  g.name = 'domo-mit';
  return g;
}
export function edificio20Juego(K) {
  const g = new THREE.Group(), dia = edificio20(K, { etapa: 1, luz: 0 }), noche = edificio20(K, { etapa: 1, luz: 1 });
  for (const d of [dia, noche]) { sinLuces(d); fundirVC(K, d); g.add(d); }
  conNieve(K, g); g.userData.nieve = nieve;
  noche.visible = false; g.userData.noche = on => { noche.visible = !!on; dia.visible = !on; };
  g.position.set(FIJOS.edificio20.x, 0, FIJOS.edificio20.z);
  g.userData.ficha = { titulo: 'El edificio 20', texto: 'De madera, de 1943, «temporal» por cincuenta años. Aquí estaba el Club de Modelos de Trenes, donde la palabra «hacker» tomó su uso en la computación.' };
  return g;
}
/* el autobús amarillo de la escuela (genérico, sin letreros) */
export function autobus(K) {
  const g = new THREE.Group(), L = 1.0, W = 0.34, H = 0.32, y0 = 0.08, am = '#f0be2e';
  bx(g, K, L, H, W, am, 0, y0 + H / 2, 0, O(0.0018)); bx(g, K, 0.18, 0.18, W - 0.02, am, L / 2 + 0.09, y0 + 0.09, 0, O(0.0015));
  bx(g, K, L - 0.12, 0.1, W + 0.006, '#2c3644', -0.02, y0 + H - 0.09, 0, { sinTinta: true });
  for (const yy of [0.1, 0.17]) bx(g, K, L + 0.006, 0.014, W + 0.008, '#2a2a2a', 0, y0 + yy, 0, { sinTinta: true });
  for (const [x, z] of [[0.32, 1], [0.32, -1], [-0.32, 1], [-0.32, -1]]) { const w = K.malla(K.cilindro(0.065, 0.065, 0.05, 12), '#222', O(0.001)); w.rotation.x = PI / 2; w.position.set(x, 0.065, z * W / 2); g.add(w); }
  fundirVC(K, g); conNieve(K, g);
  g.userData.ficha = { titulo: 'El autobús de la escuela', texto: 'Trae a los niños de la escuela pública a la sala.' };
  return g;
}
export function material(K) { const g = new THREE.Group(), m = mesa(K, { w: 0.5, d: 0.34, h: 0.3 }); g.add(m); fundirVC(K, m); const c = cajaMaterial(K); c.scale.setScalar(2.4); c.position.y = 0.3; g.add(c); g.userData.ficha = c.userData.ficha; return g; }
export function herencia(K) { const g = new THREE.Group(), m = mesa(K, { w: 0.42, d: 0.32, h: 0.34 }); g.add(m); fundirVC(K, m); const l = libroVygotsky(K); l.scale.setScalar(1.6); l.position.y = 0.34; g.add(l); g.userData.ficha = l.userData.ficha; return g; }
export function fijos(K) {
  const g = new THREE.Group(), F = FIJOS, put = (o, f) => { o.position.set(f.x, 0, f.z); o.rotation.y = f.ry || 0; g.add(o); return o; };
  const d = domoJuego(K); g.add(d); const e = edificio20Juego(K); g.add(e);
  const b = put(autobus(K), F.bus), m = put(material(K), F.material), h = put(herencia(K), F.herencia);
  g.userData = { domo: d, edificio20: e, bus: b, material: m, herencia: h, noche: on => { d.userData.noche(on); e.userData.noche(on); }, nieve };
  g.name = 'fijos-mit';
  return g;
}

/* ============================================================
   LOS SITIOS
   ============================================================ */
const mira = (p, x, y) => ({ ...p, mira: { x: f3(x), y: f3(y) } });
export const SITIOS = {
  sala: { puerta: mira({ x: LUGAR.sala.x - 0.3, y: LUGAR.sala.y + 1.1, alto: 0 }, LUGAR.sala.x, LUGAR.sala.y) },
  puestos: LUGAR.puestos.map(p => ({ nino: mira({ x: f3(p.x - 0.62), y: f3(p.y + 0.52), alto: 0 }, p.x + 0.4, p.y + 0.46), papel: { x: f3(p.x + 0.3), y: f3(p.y + 0.46) }, maestro: mira({ x: f3(p.x + 1.0), y: f3(p.y + 0.95), alto: 0 }, p.x + 0.3, p.y + 0.46) })),
  fila: [0, 1, 2].map(i => mira({ x: f3(LUGAR.fila.x + i * 0.98), y: f3(LUGAR.fila.y + i * 0.06), alto: 0 }, LUGAR.fila.x + i * 0.98 + 0.5, LUGAR.fila.y + 1)),
  paleta: mira({ x: LUGAR.paleta.x + 0.4, y: LUGAR.paleta.y + 0.75, alto: 0 }, LUGAR.paleta.x, LUGAR.paleta.y),
  parejas: [[-0.38, 0.45], [-0.12, 0.45], [0.12, 0.45], [0.38, 0.45]].map(([x, z]) => ({ x: f3(LUGAR.parejas.x + x), y: f3(LUGAR.parejas.y + z), alto: 0, mira: { x: f3(LUGAR.parejas.x + x), y: f3(LUGAR.parejas.y - 0.5) }, sentado: true, asiento: 0.2 })),
  solomon: mira({ x: LUGAR.solomon.x, y: LUGAR.solomon.y, alto: 0 }, 15.0, 9.8),
  papert: { espera: mira({ x: LUGAR.esperaPapert.x, y: LUGAR.esperaPapert.y, alto: 0 }, LUGAR.lugarPapert.x, LUGAR.lugarPapert.y), lugar: mira({ x: LUGAR.lugarPapert.x, y: LUGAR.lugarPapert.y, alto: 0 }, 12.35, 9.65) },
  material: mira({ x: LUGAR.material.x + 0.45, y: LUGAR.material.y + 0.3, alto: 0 }, LUGAR.material.x, LUGAR.material.y),
  herencia: mira({ x: LUGAR.herencia.x - 0.45, y: LUGAR.herencia.y + 0.2, alto: 0 }, LUGAR.herencia.x, LUGAR.herencia.y),
  cierre: { x: LUGAR.cierre.x, y: LUGAR.cierre.y, alto: 0 },
  secreto: { toque: { x: f3(LUGAR.secreto.x - 0.8), y: f3(LUGAR.secreto.y + 0.39), alto: 0.74 } },
};

/* ============================================================
   LA GENTE DE 1967-1993
   ============================================================ */
const NOMBRADOS = {
  papert: () => ({ ...opcionesGente('investigador', 2), colorRopa: '#8d6a52', pantalon: MI.grisPan, piel: 0, pelo: 'despeinado', colorPelo: '#c4c0b6', barba: '#d2cec4', titulo: 'Seymour Papert (1928-2016)', texto: 'Matemático sudafricano; trabajó con Piaget en Ginebra antes del MIT. Su regla: depurar, no borrar. ⚖️ Sus promesas fueron grandes y los estudios de la época encontraron poca transferencia (Pea y Kurland, 1984).' }),
  solomon: () => ({ ...opcionesGente('investigadora', 3), colorRopa: '#4f7a8c', pantalon: MI.marino, piel: 0, pelo: 'melena', colorPelo: '#5a3e2a', titulo: 'Cynthia Solomon', texto: 'Del equipo que creó Logo en 1967; enseñó Logo a los niños con sus propias manos.' }),
  feurzeig: () => ({ ...opcionesGente('investigador', 4), colorRopa: '#e8e1cf', pantalon: '#4a4a52', piel: 0, pelo: 'corto', colorPelo: '#4a3a2c', titulo: 'Wally Feurzeig', texto: 'De BBN, coautor de Logo (1967).' }),
  kay: () => ({ ...opcionesGente('investigador', 5), colorRopa: '#7a6448', pantalon: '#5a5648', piel: 0, pelo: 'corto', colorPelo: '#5a4430', titulo: 'Alan Kay', texto: 'Vio clases de Logo en 1968-69 y soñó el Dynabook (1972). Licencia declarada: su visita mezcla fechas.' }),
  maestraCR: () => ({ ...opcionesGente('maestra', 1), colorRopa: '#2f8a8c', piel: 2, pelo: 'moño', colorPelo: '#2a1f1a', titulo: 'Una maestra de Costa Rica', texto: 'En 1988 el Programa de Informática Educativa y la Fundación Omar Dengo, guiados por Papert, llevaron la tortuga a las escuelas de Costa Rica.' }),
};
export function aPersona(op = {}) {
  const { tipo = 'nino70', semilla = 0, lleva, anteojos, escala, pose, e, ...resto } = op;
  const base = NOMBRADOS[tipo] ? NOMBRADOS[tipo]() : opcionesGente(tipo, semilla);
  return { ...base, ...resto };
}
export const opcionesJuegoMit = op => aPersona(op);
/* HORNEAR LO QUE LLEVA ENCIMA en la malla con esqueleto (dos llamadas por persona): el mismo de Conwy y Angicos */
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
function lentes(K, cab) { for (const s of [-1, 1]) { const m = K.malla(K.toro(0.05, 0.01, PI * 2, 0.5), '#2a2522', { sinTinta: true }); m.position.set(s * 0.078, 0, 0.19); cab.add(m); } }
function mangas(K, p, color) { for (const codo of [p.manoD.parent, p.manoI.parent]) { pon(codo.parent, K.malla(K.capsula(0.056, 0.06, 0.6), color, O(0.0015)), 0, -0.07, 0); pon(codo, K.malla(K.capsula(0.052, 0.05, 0.6), color, O(0.0015)), 0, -0.065, 0); } }
function cuello(K, p, color, v = false) { const tr = p.cabeza.parent; pon(tr, K.malla(K.toro(0.1, 0.034, PI * 2, 0.5), color, { sinTinta: true }), 0, 0.345, 0).rotation.x = PI / 2; if (v) pon(tr, K.malla(K.caja(0.075, 0.12, 0.014), '#efe9da', { sinTinta: true }), 0, 0.3, 0.18).rotation.x = -0.1; pon(tr, K.malla(K.cilindro(0.19, 0.19, 0.05, 12), color, { sinTinta: true }), 0, -0.04, 0); }
function rizado(K, p, color) { for (let i = 0; i < 11; i++) { const a = i * 2.4, yy = 0.1 + 0.14 * Math.abs(Math.sin(i * 1.7)), r = 0.14 + 0.05 * h3(i, 4); pon(p.cabeza, K.malla(K.esfera(0.062 + 0.012 * h3(i, 2), 0.5), color, { sinTinta: true }), Math.sin(a) * r, yy, Math.cos(a) * r * 0.9 - 0.06); } }
export function decorar(K, p, op = {}, { hornear = true } = {}) {
  if (!p || !p.cabeza) return p;
  const desde = new Set(); p.obj.traverse(o => desde.add(o));
  const { tipo = 'nino70', semilla: s = 0, lleva = null } = op, cab = p.cabeza;
  const conLentes = op.anteojos ?? (['papert', 'solomon', 'feurzeig', 'kay'].includes(tipo) || (tipo === 'investigador' && s % 3 !== 2) || (tipo === 'investigadora' && s % 2) || (tipo === 'maestra' && s % 2));
  if (conLentes) lentes(K, cab);
  if (tipo === 'papert') { mangas(K, p, '#8d6a52'); cuello(K, p, '#7a5a44', true); rizado(K, p, '#c9c5bb'); if (op.libro !== false) { const l = K.malla(K.caja(0.15, 0.21, 0.035), '#2f4f86', O(0.0015)); l.position.set(0, -0.12, 0.07); p.sostener(l, 'I'); } }
  if (tipo === 'solomon') { mangas(K, p, '#4f7a8c'); cuello(K, p, '#3f6678'); }
  if (tipo === 'feurzeig' || tipo === 'kay') mangas(K, p, tipo === 'kay' ? '#7a6448' : '#e8e1cf');
  if (tipo === 'maestraCR') { const tr = cab.parent; pon(tr, K.malla(K.cilindro(0.2, 0.2, 0.03, 12), '#efe6cf', { sinTinta: true }), 0, 0.33, 0).scale.set(1, 1, 0.9); }
  if (lleva === 'disquete') { const d = disquete(K, {}); d.rotation.x = PI / 2; d.scale.setScalar(1.6); d.position.set(0, -0.12, 0.05); p.sostener(d, 'D'); }
  if (lleva === 'listado' || tipo === 'feurzeig') { const l = K.malla(K.caja(0.22, 0.03, 0.17), MI.papel, O(0.0015)); l.position.set(0, -0.1, 0.08); p.sostener(l, 'I'); }
  if (lleva === 'libro') { const l = K.malla(K.caja(0.15, 0.2, 0.03), '#3a5a8a', O(0.0015)); l.position.set(0, -0.12, 0.06); p.sostener(l, 'I'); }
  if (lleva === 'caja') { const c = K.malla(K.caja(0.16, 0.08, 0.15), '#3a3a3e', O(0.001)); c.position.set(0, -0.12, 0.12); p.sostener(c, 'D'); }
  if (hornear) hornearEncima(p, desde);
  return p;
}
export function gente(K, x, z, rot = 0, op = {}) {
  const { tipo = 'nino70', semilla = 0, pose = 'quieto', e = {}, lleva = null } = op, ex = { semilla, pose, e };
  if (tipo === 'papert') return papertH(K, x, z, rot, ex);
  if (tipo === 'solomon') return solomonH(K, x, z, rot, ex);
  if (tipo === 'feurzeig') return feurzeigH(K, x, z, rot, ex);
  if (tipo === 'kay') return kayH(K, x, z, rot, ex);
  if (tipo === 'maestraCR') return maestraCRH(K, x, z, rot, ex);
  return genteMi(K, x, z, rot, { tipo, semilla, pose, e, lleva });
}
function personaJuego(K, op) { const p = crearPersona(K, aPersona(op)); decorar(K, p, op); p.obj.userData.persona = p; return p; }
export const PAPERT = { tipo: 'papert' }, SOLOMON = { tipo: 'solomon' }, FEURZEIG = { tipo: 'feurzeig' }, KAY = { tipo: 'kay' }, MAESTRA_CR = { tipo: 'maestraCR' };
const tipoK = t => (k, x = {}) => ({ tipo: t, semilla: k, ...x });
export const nino70 = tipoK('nino70'), nina70 = tipoK('nina70'), nino80 = tipoK('nino80'), nina80 = tipoK('nina80'), estudiante = tipoK('estudiante'), estudianta = tipoK('estudianta'), investigador = tipoK('investigador'), investigadora = tipoK('investigadora'), maestra = tipoK('maestra');

/* ============================================================
   LOS PUESTOS VIVOS
   puestosVivos(K) → Group (userData.vivo; en el tablero: se agrega en el origen) con actualizar(puestos, t, { etapa }):
   puestos = puestosMit() ({ p, t, total, espera, errorPend, usoProc }); etapa: 'piso' | 'inalambrica' | 'pantalla' (si no se
   da: 'pantalla' con la sala en su etapa 2 o más, 'inalambrica' con BBN en la 2 o más, si no 'piso'). Cada puesto, SIN letreros:
   - vacío (sin proyecto): la mesa, la máquina y la alfombra, sin niño;
   - esperando (espera): el niño de pie con el cartón de su idea en las manos y el papel en blanco;
   - DIBUJANDO: la tortuga AVANZA de verdad sobre el papel y el trazo crece con el progreso (1 − t / total); la de piso arrastra
     su cable al terminal; la inalámbrica lleva su antena; con la de pantalla, la pantalla de la micro dibuja y el papel es la
     hoja que imprime; con un procedimiento (usoProc) el trazo sale verde;
   - CON UN ERROR (errorPend): el dibujo se detiene, el último tramo sale de otro color (naranja) sobre un disco ámbar y el niño
     se agacha a mirarlo, con curiosidad (pose agachado);
   - terminado: el dibujo colgado en su panel y el niño contento (narrar); con procedimiento: la figura repetida tres veces, verde
     y limpia, y la ficha del procedimiento sobre la mesa.
   ============================================================ */
const FIG = { casa: 'casa', calle: 'casa', estrella: 'estrella', piramide: 'estrella', flor: 'flor', margarita: 'flor', ramo: 'flor', sol: 'espiral', escalera: 'espiral', camino: 'espiral', tren: 'cuadrado', auto: 'cuadrado', grua: 'cuadrado', semaforo: 'cuadrado' };
const figuraDe = k => FIG[k] || (['casa', 'estrella', 'flor', 'espiral', 'cuadrado'].includes(k) ? k : 'casa');
function etapaPorDefecto() {
  const tecs = typeof S !== 'undefined' && S && S.tecs ? S.tecs : null, niv = i => tecs && tecs[i] && tecs[i].fase !== 'sin' ? (tecs[i].nivel || 1) : 0;
  return niv(130) >= 2 ? 'pantalla' : niv(129) >= 2 ? 'inalambrica' : 'piso';
}
function antena(K, h = 0.24) {
  const g = new THREE.Group();
  pon(g, K.malla(K.cilindro(0.008, 0.01, h, 6), '#4a4a50', { sinTinta: true }), 0, h / 2, 0);
  pon(g, K.malla(K.esfera(0.022, 0.4), '#e2552a', { sinTinta: true }), 0, h + 0.012, 0);
  for (const [r, o] of [[0.07, 0.8], [0.11, 0.55], [0.15, 0.35]]) pon(g, K.malla(K.toro(r, 0.005, PI * 2, 0.4), '#3a8fd0', { sinTinta: true, transparent: true, opacity: o }), 0, h + 0.012, 0).rotation.x = PI / 2;
  return g;
}
export function puestosVivos(K, { solo = null } = {}) {
  const raiz = new THREE.Group(); raiz.name = 'puestos-vivos'; raiz.userData.vivo = true;
  const PAP = { w: 1.3, d: 1.0, x: 0.3, z: 0.46 };
  const Q = LUGAR.puestos.map((L0, i) => [L0, i]).filter(([, i]) => !solo || solo.includes(i)).map(([L0, i]) => {
    const g = new THREE.Group(); g.position.set(L0.x, 0, L0.y); raiz.add(g);
    const s = new THREE.Group(); bx(s, K, 1.95, 0.008, 1.95, '#86a4b4', -0.025, 0.004, 0.18, { sinTinta: true, sombra: false }); const M = mesa(K, { w: 0.9, d: 0.5, h: 0.38 }); M.position.set(-0.15, 0, -0.62); s.add(M); fundirVC(K, s); g.add(s);
    const term = fundirVC(K, terminal(K, { modo: 'tortuga', figura: 'casa', avance: 0.01 })); term.scale.setScalar(1.3); term.position.set(-0.15, 0.38, -0.6); g.add(term);
    const mic = fundirVC(K, micro(K, { encendida: true, modo: 'tortuga', figura: 'casa', avance: 0.01 })); mic.scale.setScalar(1.45); mic.position.set(-0.16, 0.38, -0.62); g.add(mic);
    const pantT = lamina(K, matPantalla(K, 'tortuga', 'casa', 0.1, true), 0.19, 0.142); pantT.position.set(0, 0.15, 0.079); term.add(pantT);
    const pantM = lamina(K, matPantalla(K, 'tortuga', 'casa', 0.1, true), 0.18, 0.134); pantM.position.set(0, 0.185, 0.051); mic.add(pantM);
    const trans = new THREE.Group(); bx(trans, K, 0.15, 0.09, 0.1, '#4a4a50', 0, 0.045, 0, O(0.001)); const an = antena(K, 0.26); an.position.y = 0.09; trans.add(an); trans.position.set(0.2, 0.38, -0.58); fundirVC(K, trans); g.add(trans);
    const tPiso = tortugaPiso(K, { r: 0.145, variante: 'amarilla' }), tInal = tortugaPiso(K, { r: 0.145, variante: 'transparente' }); const an2 = antena(K, 0.18); an2.position.set(0, tInal.userData.conector[1], -0.03); tInal.add(an2); fundirVC(K, tPiso); fundirVC(K, tInal); g.add(tPiso, tInal);
    const A0 = [0.5, 0.012, -0.1], cn0 = [-0.15, 0.38 + 0.12 * 1.3, -0.6 - 0.22 * 1.3];
    const cab = new THREE.Group(); cab.add(cable(K, [cn0, [cn0[0], 0.22, cn0[2] - 0.08], [0.5, 0.012, cn0[2] - 0.06], [0.5, 0.012, -0.3], A0], { r: 0.011 })); const s1 = segmento(K, { r: 0.011 }), s2 = segmento(K, { r: 0.011 }); cab.add(s1, s2); g.add(cab);
    const err = K.malla(K.caja(1, 0.006, 0.04), ERROR, { sinTinta: true, sombra: false }); err.visible = false; g.add(err);
    const halo = K.malla(K.cilindro(0.26, 0.26, 0.0018, 24), K.mat(AMBAR, { transparent: true, opacity: 0.55, emissive: AMBAR, emissiveIntensity: 0.5, depthWrite: false }), { sinTinta: true, sombra: false }); halo.visible = false; g.add(halo);
    const ninos = { 70: personaJuego(K, { tipo: i % 2 ? 'nina70' : 'nino70', semilla: 3 + i * 2 }), 80: personaJuego(K, { tipo: i % 2 ? 'nina80' : 'nino80', semilla: 3 + i * 2 }) };
    for (const n of Object.values(ninos)) { n.obj.visible = false; g.add(n.obj); }
    return { i, g, term, mic, pantT, pantM, trans, tPiso, tInal, cab, s1, s2, A0, err, halo, ninos, papeles: new Map(), cartones: new Map(), cuadros: new Map(), fichas: new Map(), actual: null, carton: null, cuadro: null, ficha: null, pantQ: '' };
  });
  const papelDe = (q, fig, verde) => { const k = fig + (verde ? 'v' : ''); if (!q.papeles.has(k)) { const p = papelDibujo(K, fig, { w: PAP.w, d: PAP.d, avance: 0.5, color: verde ? VERDE : TINTA, grueso: 0.03, margen: 0.15 }); p.position.set(PAP.x, 0.008, PAP.z); p.traverse(o => { o.userData.vivo = true; }); p.visible = false; q.g.add(p); q.papeles.set(k, p); } return q.papeles.get(k); };
  const de = (mapa, k, crear, padre) => { if (!mapa.has(k)) { const o = crear(); o.visible = false; padre.add(o); mapa.set(k, o); } return mapa.get(k); };
  const mostrar = (q, campo, o) => { if (q[campo] && q[campo] !== o) q[campo].visible = false; if (o) o.visible = true; q[campo] = o; };
  let tPrev = null;
  raiz.userData.actualizar = raiz.actualizar = (puestos = [], t = 0, op = {}) => {
    const dt = tPrev === null ? 0.016 : Math.min(0.1, Math.max(0, t - tPrev)); tPrev = t;
    const etapa = op.etapa || etapaPorDefecto(), pant = etapa === 'pantalla';
    for (const q of Q) {
      const u = puestos[q.i] || { p: null }, hay = !!u.p, fig = figuraDe(u.p), proc = !!u.usoProc;
      const estado = !hay ? 'vacio' : u.espera ? 'espera' : u.errorPend ? 'error' : (u.t ?? 0) > 0 ? 'dibujando' : proc ? 'procedimiento' : 'terminado';
      const f = estado === 'espera' ? 0 : estado === 'dibujando' ? Math.max(0.02, Math.min(1, 1 - (u.t || 0) / Math.max(1, u.total || 1))) : estado === 'error' ? Math.max(0.35, Math.min(0.9, 1 - (u.t || 0) / Math.max(1, u.total || 1))) : 1;
      q.term.visible = !pant; q.mic.visible = pant; q.trans.visible = etapa === 'inalambrica';
      // el papel con su trazo
      const papel = hay && estado !== 'espera' ? papelDe(q, fig, proc && estado !== 'error') : null; mostrar(q, 'actual', papel);
      let punta = null;
      if (papel) { papel.userData.avance(f); const [px, pz, r] = papel.userData.punto(f); punta = [PAP.x + px, PAP.z + pz, r]; }
      // el error: desde un poco antes de la punta, el tramo se desvía (naranja) y la tortuga queda al final del desvío
      let desvio = null;
      if (estado === 'error' && papel) { const a = papel.userData.punto(Math.max(0.01, f - 0.1)), ax = PAP.x + a[0], az = PAP.z + a[1], ang = Math.atan2(punta[1] - az, punta[0] - ax) + 0.55, Ld = Math.max(0.24, Math.hypot(punta[0] - ax, punta[1] - az) * 1.1); papel.userData.avance(Math.max(0.01, f - 0.1)); desvio = { ax, az, ex: ax + Math.cos(ang) * Ld, ez: az + Math.sin(ang) * Ld, ang, Ld }; punta = [desvio.ex, desvio.ez, Math.atan2(Math.cos(ang), Math.sin(ang))]; }
      // la pantalla (en pasos de una décima)
      const pq = hay ? fig + ':' + (Math.round(f * 10) / 10) : 'vacia';
      if (pq !== q.pantQ) { const m = matPantalla(K, 'tortuga', hay ? fig : 'cuadrado', hay ? Math.max(0.02, Math.round(f * 10) / 10) : 0.02, true); q.pantT.material = m; q.pantM.material = m; q.pantQ = pq; }
      // la tortuga de piso (con su cable) o la inalámbrica; con la de pantalla no hay tortuga en el piso
      const tort = etapa === 'piso' ? q.tPiso : etapa === 'inalambrica' ? q.tInal : null;
      q.tPiso.visible = tort === q.tPiso && !!punta; q.tInal.visible = tort === q.tInal && !!punta; q.cab.visible = q.tPiso.visible;
      if (tort && punta) {
        const [x, z, r] = punta; tort.position.set(x - Math.sin(r) * 0.02, 0.015, z - Math.cos(r) * 0.02); tort.rotation.y = r;
        if (q.cab.visible) { const cn = [tort.position.x, tort.position.y + tort.userData.conector[1], tort.position.z], B = [(q.A0[0] + cn[0]) / 2, 0.2, (q.A0[2] + cn[2]) / 2]; q.s1.set(q.A0, B); q.s2.set(B, cn); }
      }
      // el tramo torcido (naranja) sobre el disco ámbar
      q.err.visible = q.halo.visible = !!desvio;
      if (desvio) { const { ax, az, ex, ez, ang, Ld } = desvio; q.err.position.set((ax + ex) / 2, 0.02, (az + ez) / 2); q.err.scale.set(Ld, 1, 1); q.err.rotation.y = -ang; q.halo.position.set((ax + ex) / 2, 0.019, (az + ez) / 2); }
      // el dibujo colgado y la ficha del procedimiento
      const cd = estado === 'terminado' || estado === 'procedimiento' ? de(q.cuadros, fig + estado, () => { const c = estado === 'procedimiento' ? cuadro(K, fig, { w: 1.0, h: 0.48, copias: 3, color: VERDE }) : cuadro(K, fig, { w: 0.56, h: 0.5 }); c.position.set(estado === 'procedimiento' ? 1.1 : 1.0, 0, -0.6); c.rotation.y = -0.1; return fundirVC(K, c); }, q.g) : null; mostrar(q, 'cuadro', cd);
      const fi = estado === 'procedimiento' ? de(q.fichas, fig, () => { const c = ficha(K, fig === 'espiral' ? 'cuadrado' : fig, { w: 0.34, h: 0.37 }); c.position.set(-0.62, 0.57, -0.5); c.rotation.set(-0.12, 0.35, 0); return fundirVC(K, c); }, q.g) : null; mostrar(q, 'ficha', fi);
      // el niño (de los setenta o de los ochenta, según la etapa) y su cartón
      const nn = q.ninos[pant ? 80 : 70], otro = q.ninos[pant ? 70 : 80]; otro.obj.visible = false; nn.obj.visible = hay;
      if (hay) {
        const pos = { espera: [-0.78, 0.45, 0.75, 'leer'], dibujando: [-0.62, 0.52, null, 'senal'], error: [-0.5, 0.5, null, 'agachado'], terminado: [-0.7, 0.28, 0.85, 'narrar'], procedimiento: [-0.7, 0.28, 0.85, 'narrar'] }[estado];
        nn.obj.position.set(pos[0], 0, pos[1]); nn.obj.rotation.y = pos[2] ?? (punta ? mirar(pos[0], pos[1], punta[0], punta[1]) : 0.5);
        nn.anim(t, { pose: pos[3], dt });
      }
      const ct = estado === 'espera' ? de(q.cartones, fig, () => { const c = carton(K, fig, { w: 0.26 }); c.position.set(0, 0.4, 0.17); c.rotation.x = -0.28; return c; }, nn.obj) : null;
      if (q.carton && (q.carton !== ct)) q.carton.visible = false; if (ct) { if (ct.parent !== nn.obj) nn.obj.add(ct); ct.visible = true; } q.carton = ct;
    }
  };
  return raiz;
}

/* ============================================================
   LA FILA, LA PALETA Y LA PARED DE LOS DIBUJOS
   ============================================================ */
/* filaViva(K) → Group (ya en FIJOS.fila) con actualizar(fila, t): fila = filaMit() (las tres claves de los proyectos que vienen).
   Tres niños de pie con el cartón de su idea; delante de cada uno, en el piso, las fichas que pide (fichasMit(k) del motor;
   VERDES si un procedimiento ya le sirve, ámbar si no). Cuando la fila avanza, los niños dan un paso a la izquierda (el primero
   se va a su puesto) y el nuevo entra por la derecha. */
const PROYECTOS_BASE = { casa: 6 + 8 + 6, estrella: 2 + 20, flor: 4 + 32, calle: 8 + 24 + 18, sol: 2 + 10 + 12, escalera: 4 + 20, margarita: 4 + 48 + 10, camino: 4 + 12, tren: 6 + 32 + 40, piramide: 4 + 24 + 8, ramo: 6 + 64, auto: 6 + 20, grua: 8 + 10 + 16, semaforo: 6 + 16 + 30 };
export function filaViva(K) {
  const raiz = new THREE.Group(); raiz.name = 'fila-viva'; raiz.userData.vivo = true;
  const ninos = [0, 1, 2, 3].map(i => { const p = personaJuego(K, { tipo: ['nino80', 'nina80', 'nino70', 'nina70'][i], semilla: 7 + i * 3 }); p.obj.visible = false; raiz.add(p.obj); return { p, x: 0, k: null, carton: null, cartones: new Map() }; });
  const fichas = [0, 1, 2].map(() => { const ims = [VERDE, '#e0b43a'].map(c => { const m = K.instancias(K.caja(0.07, 0.02, 0.1), c, 18, { grosor: 0.001 }); m.count = 0; m.frustumCulled = false; raiz.add(m); return m; }); return ims; });
  const o3 = new THREE.Object3D(); let previa = [], tPrev = null, orden = [0, 1, 2, 3];
  raiz.userData.actualizar = raiz.actualizar = (fila = [], t = 0) => {
    const dt = tPrev === null ? 1 : Math.min(0.1, Math.max(0, t - tPrev)); tPrev = t;
    if (previa.length && fila[0] === previa[1] && fila[1] === previa[2]) { const sale = orden.shift(); orden.push(sale); ninos[sale].x = 3.4; }   // avanzó: el primero se va, el de atrás entra por la derecha
    previa = fila.slice();
    fila.slice(0, 3).forEach((k, j) => {
      const n = ninos[orden[j]], meta = j * 0.98; if (n.k !== k) { n.k = k; if (n.carton) n.carton.visible = false; const fg = figuraDe(k); if (!n.cartones.has(fg)) { const c = carton(K, fg, { w: 0.3 }); c.position.set(0, 0.4, 0.17); c.rotation.x = -0.28; n.p.obj.add(c); n.cartones.set(fg, c); } n.carton = n.cartones.get(fg); n.carton.visible = true; if (!n.p.obj.visible) n.x = meta + 0.98; }
      const d = meta - n.x; n.x += Math.sign(d) * Math.min(Math.abs(d), 0.9 * dt); n.p.obj.visible = true;
      n.p.obj.position.set(n.x, 0, j * 0.06); n.p.obj.rotation.y = Math.abs(d) > 0.02 ? -PI / 2 : 0.5; n.p.anim(t, { pose: Math.abs(d) > 0.02 ? 'andar' : 'leer', dt });
      // las fichas que pide
      const pide = typeof fichasMit === 'function' && typeof proyectoMit === 'function' && proyectoMit(k) ? fichasMit(proyectoMit(k)) : (PROYECTOS_BASE[k] || 12), base = PROYECTOS_BASE[k] || pide, sirve = pide < base, cuantas = Math.max(1, Math.min(18, Math.round(pide / 3)));
      const [mv, ma] = fichas[j], m = sirve ? mv : ma; (sirve ? ma : mv).count = 0;
      for (let c = 0; c < cuantas; c++) { const col = c % 6, f = Math.floor(c / 6); o3.position.set(meta + (col - 2.5) * 0.085 - 0.1, 0.012, 0.34 + f * 0.13 + j * 0.06); o3.rotation.set(0, 0.5, 0); o3.updateMatrix(); m.setMatrixAt(c, o3.matrix); }
      m.count = cuantas; m.instanceMatrix.needsUpdate = true; if (m.userData.casco) m.userData.casco.count = cuantas;
    });
    orden.slice(Math.min(3, fila.length)).forEach(i => { ninos[i].p.obj.visible = false; ninos[i].k = null; });
    for (let j = fila.length; j < 3; j++) fichas[j].forEach(m => { m.count = 0; if (m.userData.casco) m.userData.casco.count = 0; });
  };
  const F = FIJOS.fila; raiz.position.set(F.x, 0, F.z);
  raiz.userData.ficha = { titulo: 'La fila: lo que viene', texto: 'Los proyectos que traen los niños. Cuándo conviene definir un procedimiento depende de lo que viene en la fila.' };
  return raiz;
}
/* las fichas de la paleta: el nombre del procedimiento y su dibujo, con el borde verde */
const DIBUJA = {
  cuadrado: c => c.strokeRect(-24, -24, 48, 48), triangulo: c => { c.beginPath(); c.moveTo(0, -28); c.lineTo(28, 22); c.lineTo(-28, 22); c.closePath(); c.stroke(); },
  circulo: c => { c.beginPath(); c.arc(0, 0, 26, 0, PI * 2); c.stroke(); }, petalo: c => { c.beginPath(); c.ellipse(0, 0, 12, 28, 0, 0, PI * 2); c.stroke(); },
  escalon: c => { c.beginPath(); c.moveTo(-28, 24); c.lineTo(-28, 8); c.lineTo(-8, 8); c.lineTo(-8, -8); c.lineTo(12, -8); c.lineTo(12, -24); c.lineTo(28, -24); c.stroke(); },
  motor: c => { c.beginPath(); for (let i = 0; i < 16; i++) { const a = i / 16 * PI * 2, r = i % 2 ? 26 : 19; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.stroke(); c.beginPath(); c.arc(0, 0, 7, 0, PI * 2); c.stroke(); },
  sensor: c => { c.beginPath(); c.ellipse(0, 0, 28, 15, 0, 0, PI * 2); c.stroke(); c.beginPath(); c.arc(0, 0, 8, 0, PI * 2); c.fill(); },
  punta: c => { c.beginPath(); c.moveTo(-26, 22); c.lineTo(0, -28); c.lineTo(26, 22); c.stroke(); },
  rayo: c => { c.beginPath(); c.moveTo(-26, 0); for (let i = 1; i <= 6; i++) c.lineTo(-26 + i * 8.7, i % 2 ? -10 : 10); c.stroke(); },
  zigzag: c => { c.beginPath(); c.moveTo(-26, 20); c.lineTo(-10, -20); c.lineTo(6, 20); c.lineTo(22, -20); c.stroke(); },
};
const NOMBRE = { cuadrado: 'CUADRADO', triangulo: 'TRIÁNGULO', circulo: 'CÍRCULO', petalo: 'PÉTALO', escalon: 'ESCALÓN', motor: 'MOTOR', sensor: 'SENSOR', punta: 'PUNTA', rayo: 'RAYO', zigzag: 'ZIGZAG' };
const texProc = q => textura('mitpz-proc-' + q, 128, 140, (c, w, h) => {
  c.fillStyle = '#f8f3e2'; c.fillRect(0, 0, w, h); c.strokeStyle = VERDE; c.lineWidth = 8; c.strokeRect(4, 4, w - 8, h - 8);
  c.fillStyle = VERDE; c.fillRect(4, 4, w - 8, 30); c.fillStyle = '#f2f7f0'; c.textAlign = 'center'; c.textBaseline = 'middle'; let f = 20; c.font = `800 ${f}px Menlo, monospace`; const t = NOMBRE[q] || q.toUpperCase(); while (c.measureText(t).width > w - 16 && f > 10) { f--; c.font = `800 ${f}px Menlo, monospace`; } c.fillText(t, w / 2, 20);
  c.save(); c.translate(w / 2, 86); c.strokeStyle = MI.tinta; c.fillStyle = MI.tinta; c.lineWidth = 5; c.lineJoin = 'round'; (DIBUJA[q] || DIBUJA.cuadrado)(c); c.restore();
});
/* paletaViva(K) → Group (ya en FIJOS.paleta) con actualizar(procs, t): procs = S.procsMit (las claves definidas, en orden). La
   pared de corcho con su cabecera verde y diez huecos (dos filas de cinco): la ficha nueva ENTRA GRANDE delante de la pared, con
   un marco ámbar, y en dos segundos y medio se encoge hasta su hueco. Es el marcador de progreso de la época. */
export function paletaViva(K) {
  const raiz = new THREE.Group(); raiz.name = 'paleta-viva'; raiz.userData.vivo = true;
  const W = 2.5, H = 1.25, y0 = 0.25, s = new THREE.Group();
  const corcho = K.matMapa(textura('mitpz-corcho', 128, 128, (g, w, h) => { g.fillStyle = '#c99a62'; g.fillRect(0, 0, w, h); for (let i = 0; i < 380; i++) { g.fillStyle = h3(i, 3) > 0.5 ? 'rgba(120,80,40,0.28)' : 'rgba(240,205,150,0.35)'; g.fillRect(h3(i, 1) * w, h3(i, 2) * h, 1 + h3(i, 4) * 2.5, 1 + h3(i, 5) * 2); } }, { repetir: true }));
  pon(s, K.malla(K.caja(W, H, 0.05), corcho, O(0.0012)), 0, y0 + H / 2, 0);
  for (const [w, h, x, y] of [[W + 0.12, 0.07, 0, H / 2 + 0.035], [W + 0.12, 0.07, 0, -H / 2 - 0.035], [0.07, H, -W / 2 - 0.035, 0], [0.07, H, W / 2 + 0.035, 0]]) bx(s, K, w, h, 0.07, '#8a5a35', x, y0 + H / 2 + y, 0.005, O(0.0015));
  bx(s, K, W + 0.12, 0.12, 0.08, VERDE, 0, y0 + H + 0.13, 0.005, O(0.0015));
  for (const sg of [-1, 1]) bx(s, K, 0.08, y0 + 0.05, 0.12, '#6a4a2a', sg * (W / 2 - 0.2), (y0 + 0.05) / 2 - 0.01, -0.03, O(0.0012));
  const slot = i => [-W / 2 + 0.25 + (i % 5) * (W - 0.5) / 4, y0 + H / 2 + (i < 5 ? 0.3 : -0.3)];
  for (let i = 0; i < 10; i++) { const [x, y] = slot(i); for (const [w, h, dx, dy] of [[0.44, 0.02, 0, 0.26], [0.44, 0.02, 0, -0.26], [0.02, 0.52, -0.21, 0], [0.02, 0.52, 0.21, 0]]) bx(s, K, w, h, 0.004, '#8a5f33', x + dx, y + dy, 0.027, { sinTinta: true, sombra: false }); }
  fundirVC(K, s); raiz.add(s);
  const marco = K.malla(K.caja(0.56, 0.62, 0.01), K.mat(AMBAR, { emissive: AMBAR, emissiveIntensity: 0.8 }), { sinTinta: true, sombra: false }); marco.visible = false; raiz.add(marco);
  /* las fichas que ya tomaron su hueco van pintadas en una lámina sobre el corcho (una llamada para todas); solo la que entra
     es un objeto aparte, hasta que llega a su hueco */
  const cv = document.createElement('canvas'); cv.width = 640; cv.height = 320; const cx = cv.getContext('2d');
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.userData.propia = true;
  const lam = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.95 })); lam.geometry.userData.propia = true; lam.position.set(0, y0 + H / 2, 0.03); lam.renderOrder = 2; raiz.add(lam);
  const pintar = lista => {
    cx.clearRect(0, 0, 640, 320);
    lista.forEach((q, i) => { const [x, y] = slot(i), px = (x + W / 2) / W * 640, py = (y0 + H - y) / H * 320, w = 0.4 / W * 640, h = 0.44 / H * 320;
      cx.save(); cx.translate(px, py); cx.rotate(-(h3(i, 7) - 0.5) * 0.07); cx.fillStyle = 'rgba(60,40,20,0.35)'; cx.fillRect(-w / 2 + 3, -h / 2 + 4, w, h); cx.drawImage(texProc(q).image, -w / 2, -h / 2, w, h);
      cx.fillStyle = '#d23a3a'; cx.beginPath(); cx.arc(0, -h / 2 + 7, 5, 0, PI * 2); cx.fill(); cx.restore(); });
    tex.needsUpdate = true;
  };
  const carta = new THREE.Group(); bx(carta, K, 0.4, 0.44, 0.014, '#f8f3e2', 0, 0, 0, O(0.0012)); const cl = new THREE.Mesh(propia(new THREE.PlaneGeometry(0.4, 0.44)), K.matMapa(texProc('cuadrado'))); cl.position.z = 0.0075; carta.add(cl); pon(carta, K.malla(K.esfera(0.018, 0.4), '#d23a3a', { sinTinta: true }), 0, 0.19, 0.02); carta.visible = false; raiz.add(carta);
  const mapas = new Map(), mapaDe = q => { if (!mapas.has(q)) mapas.set(q, K.matMapa(texProc(q))); return mapas.get(q); };
  let n0 = 0, tEntra = -99, tPrev = 0, ahora = 0, clave = null;
  raiz.userData.actualizar = raiz.actualizar = (procs = [], t = 0) => {
    const dt = Math.min(0.1, Math.max(0, t - tPrev)); tPrev = t; ahora += dt;
    const L = procs.slice(0, 10);
    if (L.length > n0) tEntra = ahora; n0 = L.length;
    const k = L.length ? sm(0, 2.5, ahora - tEntra) : 1, entrando = L.length && k < 1;
    const fijas = entrando ? L.slice(0, -1) : L, kk = fijas.join('|'); if (kk !== clave) { clave = kk; pintar(fijas); }
    carta.visible = !!entrando;
    if (entrando) { const i = L.length - 1, [x, y] = slot(i), big = 2.1; cl.material = mapaDe(L[i]); carta.position.set(x * k, (y0 + H / 2 + 0.2) * (1 - k) + y * k, 0.7 * (1 - k) + 0.04); carta.scale.setScalar(big * (1 - k) + k); carta.rotation.z = (h3(i, 7) - 0.5) * 0.07 * k; }
    marco.visible = L.length > 0 && ahora - tEntra < 4.5; if (marco.visible) { const [x, y] = slot(L.length - 1); marco.position.set(x, y, 0.028); }
  };
  const F = FIJOS.paleta; raiz.position.set(F.x, 0, F.z); raiz.scale.setScalar(1.0);
  raiz.userData.ficha = { titulo: 'La paleta de procedimientos', texto: 'Cada procedimiento que la clase define (PARA CUADRADO…) entra a la paleta y acorta los proyectos que lo usan.' };
  return raiz;
}
/* paredDibujos(K) → Group (ya en FIJOS.pared) con actualizar(hechos): hechos = S.hechosMit (los últimos { t, v, k }). El panel
   de los dibujos de la clase: los doce más recientes, pegados con su chinche; el que salió torcido (v < 1) lleva su tramo
   naranja: un dibujo torcido sigue siendo un dibujo. Se redibuja solo cuando cambia */
export function paredDibujos(K) {
  const raiz = new THREE.Group(); raiz.name = 'pared-dibujos'; raiz.userData.vivo = true;
  const W = 1.9, H = 0.95, y0 = 0.3, s = new THREE.Group();
  bx(s, K, W + 0.1, H + 0.1, 0.05, '#8a5a35', 0, y0 + H / 2, 0, O(0.0015));
  for (const sg of [-1, 1]) bx(s, K, 0.06, y0 + 0.05, 0.1, '#6a4a2a', sg * (W / 2 - 0.15), (y0 + 0.05) / 2, -0.02, O(0.0012));
  fundirVC(K, s); raiz.add(s);
  const cv = document.createElement('canvas'); cv.width = 600; cv.height = 300; const c = cv.getContext('2d');
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.userData.propia = true;
  const lam = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.95 })); lam.geometry.userData.propia = true; lam.position.set(0, y0 + H / 2, 0.028); raiz.add(lam);
  let clave = null;
  raiz.userData.actualizar = raiz.actualizar = (hechos = []) => {
    const ult = hechos.slice(-12), k = ult.map(h => (h.k || '') + (h.v >= 1 ? '' : '~')).join('|'); if (k === clave) return; clave = k;
    c.fillStyle = '#c99a62'; c.fillRect(0, 0, 600, 300);
    ult.forEach((h, i) => {
      const x = 12 + (i % 6) * 98, y = 12 + Math.floor(i / 6) * 144, fg = figuraDe(h.k), P = trazo(fg);
      c.save(); c.translate(x + 44, y + 64); c.rotate((h3(i, 5) - 0.5) * 0.12); c.fillStyle = ['#f7f1dc', '#f3e6c0', '#e4eef4', '#f6dfd6', '#e8f0d8'][i % 5]; c.fillRect(-44, -64, 88, 122);
      c.strokeStyle = MI.tinta; c.lineWidth = 3; c.lineJoin = 'round'; c.beginPath(); P.forEach(([px, py], j) => { const X = px * 62, Y = -py * 62 - 4; j ? c.lineTo(X, Y) : c.moveTo(X, Y); }); c.stroke();
      if (!(h.v >= 1)) { const a = P[P.length - 2], b = P[P.length - 1]; c.strokeStyle = ERROR; c.lineWidth = 4; c.beginPath(); c.moveTo(a[0] * 62, -a[1] * 62 - 4); c.lineTo(b[0] * 62 + 10, -b[1] * 62 + 6); c.stroke(); }
      c.fillStyle = '#d23a3a'; c.beginPath(); c.arc(0, -56, 5, 0, PI * 2); c.fill(); c.restore();
    });
    tex.needsUpdate = true;
  };
  raiz.userData.actualizar([]);
  const F = FIJOS.pared; raiz.position.set(F.x, 0, F.z);
  raiz.userData.ficha = { titulo: 'Los dibujos de la clase', texto: 'Los dibujos que hizo la tortuga, pegados en la pared. Un dibujo torcido sigue siendo un dibujo: el error se busca.' };
  return raiz;
}

/* ============================================================
   PAPERT, SER LA TORTUGA, LA MAESTRA DE COSTA RICA Y EL CIERRE
   papertVivo(K).actualizar(S.papert, t): 0 no está; 1 espera al final del puente de Harvard (ESPERA_PAPERT); 2 camina a los
   puestos (LUGAR_PAPERT) y se queda mirándolos, con su libro.
   serTortugaVivo(K).actualizar(activo, t): activo = papertMitActivo(); en el patio, un niño camina la figura sobre el papel con
   los brazos abiertos y otro le dicta (serTortuga de gente.js).
   maestraCRVivo(K).actualizar(activo, t): la maestra de Costa Rica (1988): llega por la avenida, se queda mirando la tortuga
   entre los puestos, pasa por la mesa de los disquetes, se lleva una caja y se va por Memorial Drive; un ciclo de ~50 s cada
   vez que activo pasa a verdadero.
   cierreVivo(K).actualizar(u, t): el cierre (la tortuga sale de la sala, CIERRE_MIT): con u > 0, en el patio, la gran hoja con
   la flor de cuadrados que dibuja la tortuga inalámbrica, cuatro niños alrededor, Cynthia Solomon agachada junto al papel y
   Papert mirando.
   ============================================================ */
function caminante(K, op) { const p = personaJuego(K, op); p.obj.visible = false; return p; }
export function papertVivo(K) {
  const raiz = new THREE.Group(); raiz.name = 'papert-vivo'; raiz.userData.vivo = true;
  const p = caminante(K, { tipo: 'papert' }); raiz.add(p.obj); p.obj.userData.ficha = { titulo: 'Seymour Papert', texto: NOMBRADOS.papert().texto };
  const E = LUGAR.esperaPapert, Lp = LUGAR.lugarPapert, RUTA = [[E.x, E.y], [10.4, 5.5], [10.6, 8.6], [Lp.x, Lp.y]];
  let d = 0, tPrev = null; const largo = RUTA.reduce((s, q, i) => i ? s + Math.hypot(q[0] - RUTA[i - 1][0], q[1] - RUTA[i - 1][1]) : 0, 0);
  const en = dd => { for (let i = 1; i < RUTA.length; i++) { const a = RUTA[i - 1], b = RUTA[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (dd <= l) { const f = dd / l; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, Math.atan2(b[0] - a[0], b[1] - a[1])]; } dd -= l; } return [Lp.x, Lp.y, 0]; };
  raiz.userData.actualizar = raiz.actualizar = (estado = 0, t = 0) => {
    const dt = tPrev === null ? 0.016 : Math.min(0.1, Math.max(0, t - tPrev)); tPrev = t;
    p.obj.visible = estado >= 1; if (!estado) { d = 0; return; }
    const meta = estado >= 2 ? largo : 0, antes = d; d += Math.sign(meta - d) * Math.min(Math.abs(meta - d), 0.6 * dt);
    const [x, z, r] = en(d), anda = Math.abs(d - antes) > 1e-4; p.obj.position.set(x, 0, z); p.obj.rotation.y = anda ? r : estado >= 2 ? mirar(x, z, 12.35, 9.65) : mirar(x, z, 10.4, 5.5);
    p.anim(t, { pose: anda ? 'andar' : estado >= 2 ? 'narrar' : 'quieto', dt });
  };
  return raiz;
}
export function serTortugaVivo(K) {
  const raiz = new THREE.Group(); raiz.name = 'ser-tortuga'; raiz.userData.vivo = true;
  const s = serTortuga(K, LUGAR.serTortuga.x, LUGAR.serTortuga.y, 0.25, { figura: 'cuadrado', semilla: 6, w: 1.45, d: 1.15 }); raiz.add(s); s.visible = false;
  let tPrev = null;
  raiz.userData.actualizar = raiz.actualizar = (activo = false, t = 0) => {
    const dt = tPrev === null ? 0.016 : Math.min(0.1, Math.max(0, t - tPrev)); tPrev = t;
    s.visible = !!activo; if (!activo) return;
    s.traverse(o => { if (o.userData.animar) o.userData.animar(t); }); animarGente(s, t, dt);
  };
  return raiz;
}
export function maestraCRVivo(K) {
  const raiz = new THREE.Group(); raiz.name = 'maestra-cr'; raiz.userData.vivo = true;
  const p = caminante(K, { tipo: 'maestraCR' }); raiz.add(p.obj); p.obj.userData.ficha = { titulo: 'Una maestra de Costa Rica', texto: NOMBRADOS.maestraCR().texto };
  const caja = K.malla(K.caja(0.16, 0.08, 0.15), '#3a3a3e', O(0.001)); caja.position.set(0, -0.12, 0.12); p.sostener(caja, 'D'); caja.visible = false;
  const TRAMOS = [[[18.6, 5.5], [13.6, 5.5], [13.6, 10.85]], null, [[13.6, 10.85], [12.2, 13.0], [12.2, 13.85]], null, [[12.2, 13.85], [13.0, 14.45], [18.6, 14.45]]];
  const DUR = [12, 16, 6, 3, 12];
  let t0 = null, antes = false;
  const en = (ruta, f) => { let tot = 0; const L = []; for (let i = 1; i < ruta.length; i++) { const l = Math.hypot(ruta[i][0] - ruta[i - 1][0], ruta[i][1] - ruta[i - 1][1]); L.push(l); tot += l; } let d = f * tot; for (let i = 1; i < ruta.length; i++) { if (d <= L[i - 1]) { const a = ruta[i - 1], b = ruta[i], k = d / L[i - 1]; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, Math.atan2(b[0] - a[0], b[1] - a[1])]; } d -= L[i - 1]; } const b = ruta.at(-1); return [b[0], b[1], 0]; };
  let tPrev = null;
  raiz.userData.actualizar = raiz.actualizar = (activo = false, t = 0) => {
    const dt = tPrev === null ? 0.016 : Math.min(0.1, Math.max(0, t - tPrev)); tPrev = t;
    if (activo && !antes) t0 = t; antes = !!activo;
    if (t0 === null) { p.obj.visible = false; return; }
    let u = t - t0, k = 0; while (k < DUR.length && u > DUR[k]) { u -= DUR[k]; k++; }
    if (k >= DUR.length) { p.obj.visible = false; return; }
    p.obj.visible = true; caja.visible = k >= 4 || (k === 3 && u > 1.5);
    if (TRAMOS[k]) { const [x, z, r] = en(TRAMOS[k], u / DUR[k]); p.obj.position.set(x, 0, z); p.obj.rotation.y = r; p.anim(t, { pose: 'andar', dt }); }
    else { const q = k === 1 ? [13.6, 10.85, mirar(13.6, 10.85, 12.65, 10.1)] : [12.2, 13.85, mirar(12.2, 13.85, 11.75, 13.9)]; p.obj.position.set(q[0], 0, q[1]); p.obj.rotation.y = q[2]; p.anim(t, { pose: k === 1 ? 'quieto' : 'agachado', dt }); }
  };
  return raiz;
}
export function cierreVivo(K) {
  const raiz = new THREE.Group(); raiz.name = 'cierre-mit'; raiz.userData.vivo = true;
  const g = new THREE.Group(); g.position.set(LUGAR.cierre.x, 0, LUGAR.cierre.y); raiz.add(g); g.visible = false;
  const papel = papelDibujo(K, 'flor', { w: 2.0, d: 1.5, avance: 0.5, grueso: 0.04 }); papel.traverse(o => { o.userData.vivo = true; }); g.add(papel);
  const tort = tortugaPiso(K, { r: 0.18, variante: 'transparente' }); const an = antena(K, 0.2); an.position.set(0, tort.userData.conector[1], -0.03); tort.add(an); fundirVC(K, tort); g.add(tort);
  const gente_ = [[-1.25, 0.4, 'nino80', 'agachado'], [1.2, -0.2, 'nina80', 'senal'], [0.9, 1.05, 'nino70', 'quieto'], [-0.6, 1.1, 'nina70', 'narrar'], [-1.15, -0.55, 'solomon', 'agachado'], [1.5, 0.75, 'papert', 'quieto']].map(([x, z, tipo, pose], i) => { const p = personaJuego(K, { tipo, semilla: 20 + i }); p.obj.position.set(x, 0, z); g.add(p.obj); return { p, pose }; });
  let tPrev = null;
  raiz.userData.actualizar = raiz.actualizar = (u = 0, t = 0) => {
    const dt = tPrev === null ? 0.016 : Math.min(0.1, Math.max(0, t - tPrev)); tPrev = t;
    g.visible = u > 0; if (!g.visible) return;
    const f = 0.05 + 0.93 * ((t / 30) % 1); papel.userData.avance(f); const [px, pz, r] = papel.userData.punto(f); tort.position.set(px, 0.008, pz); tort.rotation.y = r;
    for (const { p, pose } of gente_) { p.obj.rotation.y = mirar(p.obj.position.x, p.obj.position.z, px, pz); p.anim(t, { pose, dt }); }
  };
  raiz.userData.ficha = { titulo: 'La tortuga sale de la sala', texto: 'En 1988 la tortuga llegó a las escuelas de Costa Rica. Lo que quedó fue una regla: depurar, no borrar. ⚖️ Las promesas fueron grandes y la transferencia medida, poca.' };
  return raiz;
}
