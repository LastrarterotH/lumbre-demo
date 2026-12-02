/* ============================================================
   epocas/epoca17
   La Época 17 (Yverdon hacia 1810; en el viaje va entre Ámsterdam y el futuro) sobre el motor 3D. Como las otras: aquí vive lo
   de ESTA época (quién está dónde, su año, su noche y sus rótulos); el cómo lo pone motor3d.js. El mundo vive en
   src/yverdon/. Las anclas de la lógica (los seis saberes, la puerta del castillo, la cesta, la espera y el lugar de Rousseau,
   la torre) son las del motor (09m-yverdon), espejadas en yverdon/lugares.js.
   LA COMPOSICIÓN (la hoja juego3d/bocetos/yverdon.html, «AAAAB», 2026-10-21): el castillo cerrado de 1810 en la esquina del
   fondo, con la Grande Tour atrás y su puerta del oeste a la plaza; el ayuntamiento, la casa de las niñas y el templo; el lago
   de Neuchâtel al frente con su muelle, sus juncos y sus barcas; la colina de los castaños a la derecha, y el Jura de telón.
   LA LECCIÓN DE COSAS SE VE: cada niño de S.ninosYv es una persona. Llega del paseo con su cosa en la mano (la castaña, la hoja
   y la manzana, por el camino de la colina; la piedra, el caracol y la pluma, por el de la orilla) y espera junto a la puerta
   del castillo. Al armar la lección, él y el maestro hacen lo que dice cada paso (mirar la cosa, tocarla, contarla,
   dibujarla, nombrarla) y se nota si entiende (salta de alegría), entiende a medias o repite. El niño de Rousseau se queda en la
   colina, solo con su cosa. Al tocar el castillo se abre como maqueta (el corte de la opción A de la fila 1): la lección pasa
   en el patio. Fröbel, los maestros de Prusia y Owen llegan, miran una lección y se van. EL MOMENTO DE LAS TRES LENGUAS: el
   patio se abre y tres niños de tres lenguas nombran la misma cosa. El secreto: la carta con el búho de Minerva, en la torre
   del castillo, una noche de invierno.
   ============================================================ */
import * as THREE from 'three';
import { fundir } from '../kit.js';
import * as M from '../mundo.js';
import * as V from '../yverdon/valle.js';
import * as PZ from '../yverdon/piezas.js';
import * as L from '../yverdon/lugares.js';
import { castillo as castilloMuro } from '../yverdon/castillo.js';
import { templo, ayuntamiento, logis, puesto } from '../yverdon/plaza.js';
import * as YC from '../yverdon/comun.js';
import { conActores } from '../piezas.js';
import { fase, tiene, niv, llave } from '../motor3d.js';
import { huellasDe } from '../caminos.js';
import * as SE from '../secretos.js';

/* ---------- dónde está cada cosa ---------- */
const SI = PZ.SITIOS;
const PIEZA = i => PZ.PIEZAS.find(p => p.i === i);
const SABER_DE = { emilio: 99, castillo: 100, paseo: 101, abc: 102, ninas: 103, seminario: 104 };
/* los maestros, en el orden de sus nombres (LEX().nombres de Yverdon: Krüsi, Niederer, Schmid, von Muralt, Ramsauer, un maestro
   joven del seminario): Krüsi dirige la lección de cosas en la puerta del castillo; Niederer, el ABC de la intuición; Schmid,
   el paseo; von Muralt, el seminario; el joven, el Emilio (los maestros que llegaban a aprender). Las niñas son de Rosette */
const MAESTRO_EN = ['castillo', 'abc', 'paseo', 'seminario', null, 'emilio'];
const PUESTO_PESTALOZZI = { x: 9.05, y: 6.95 };                       // Pestalozzi, en la plaza, mirando las lecciones
const PUESTO_ROSETTE = { x: 12.2, y: 6.35 };                          // Rosette Kasthofer, delante del logis de las niñas
const ENTRADA_VISITA = { x: 17.4, y: 7.0, z: 7.0 };                           // por donde llegan (y se van) los visitantes: el camino de Berna
const MIRA_VISITA = { x: 8.7, y: 6.6 };                               // lo que miran: la lección, delante de la puerta del castillo
const PUESTOS_VISITA = [{ x: 10.5, y: 5.95 }, { x: 10.95, y: 5.9 }, { x: 10.55, y: 6.45 }, { x: 11.0, y: 6.4 }];   // a un costado de la lección (hacia el ayuntamiento): delante de la puerta tapaban la mesa y la pizarra
const SUBE_COLINA = { x: 16.6, y: 13.6, z: 13.6 };                             // el pie del camino de la colina, por donde llegan los del paseo
const SUBE_ORILLA = { x: 7.2, y: 13.7, z: 13.7 };                              // y el de la orilla
const PUERTA_PATIO = { x: 7.62, y: 6.05, z: 6.05 };                            // el pie de la escalera del castillo, de donde se entra al patio
const PATIO = { x: 5.2, y: 6.3, h: 0.125 };                           // el centro del patio (más alto que la plaza: 1 m)
const COSA_ZONA = { castana: 'colina', hoja: 'colina', manzana: 'colina', flor: 'colina', piedra: 'orilla', caracol: 'orilla', pluma: 'orilla' };
const POSE_PASO = { mirar: 'leer', tocar: 'tocar', contar: 'senal', dibujar: 'escribir', nombrar: 'narrar' };
const ICONO_PASO = { mirar: '👁️', tocar: '✋', contar: '🔢', dibujar: '✏️', nombrar: '🗣️' };
const LUCES = [[7.95, 6.7], [12.4, 7.6], [7.6, 14.35]];
const NVIS = { paseo: 9 };
const smooth = k => k * k * (3 - 2 * k);
const lerp = (a, b, k) => a + (b - a) * k;

/* ---------- los iconos que flotan sobre los niños (el paso que dan, cómo salió la lección) y las palabras del momento ---------- */
const TEX = new Map();
function texIcono(txt) {
  if (!TEX.has(txt)) {
    const c = document.createElement('canvas'); c.width = c.height = 96; const g = c.getContext('2d');
    g.fillStyle = 'rgba(255,250,238,.94)'; g.strokeStyle = '#d69a2a'; g.lineWidth = 6; g.beginPath(); g.arc(48, 48, 41, 0, 7); g.fill(); g.stroke();
    g.font = '50px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#4a3216'; g.fillText(txt, 48, 52);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; TEX.set(txt, t);
  }
  return TEX.get(txt);
}
function texPalabra(txt, borde) {
  const k = 'P|' + txt + borde;
  if (!TEX.has(k)) {
    const fuente = '700 34px "Avenir Next","Nunito",sans-serif', med = document.createElement('canvas').getContext('2d'); med.font = fuente;
    const w = Math.ceil(med.measureText(txt).width + 50), h = 64, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
    g.fillStyle = 'rgba(255,250,238,.96)'; g.strokeStyle = borde; g.lineWidth = 6;
    const r = 26; g.beginPath(); g.moveTo(r, 3); g.lineTo(w - r, 3); g.arcTo(w - 3, 3, w - 3, r, r); g.arcTo(w - 3, h - 3, w - r, h - 3, r); g.lineTo(r, h - 3); g.arcTo(3, h - 3, 3, r, r); g.arcTo(3, 3, r, 3, r); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#3a2a16'; g.font = fuente; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, w / 2, h / 2 + 2);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.userData.a = w / h; TEX.set(k, t);
  }
  return TEX.get(k);
}
const sprite = (tex, esc, y) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false, transparent: true })); s.scale.set(esc * (tex.userData.a || 1), esc, 1); s.position.y = y; s.renderOrder = 10; s.visible = false; return s; };

/* ---------- las cosas del paseo en la mano de un niño (o grandes, sobre el banquito del momento de las lenguas) ---------- */
function objCosa(K, k) {
  const g = new THREE.Group(), O = { sinTinta: true, sombra: false };
  const m = (geo, c, x, y, z) => { const o = K.malla(geo, c, O); o.position.set(x, y, z); g.add(o); return o; };
  if (k === 'castana') { m(K.esfera(0.075, 0.4), '#7d9a3c', 0, 0, 0); m(K.esfera(0.045, 0.4), '#6d5230', 0.05, 0.03, 0.04); m(K.esfera(0.04, 0.4), '#6d5230', -0.04, 0.045, 0.045); }
  else if (k === 'hoja') { const a = m(K.caja(0.2, 0.014, 0.15), '#6f9a44', 0, 0, 0); a.rotation.z = 0.25; const b = m(K.caja(0.19, 0.016, 0.014), '#d3e3a2', 0, 0.004, 0); b.rotation.z = 0.25; }
  else if (k === 'piedra') { m(K.roca(0.075, 301), '#9aa6b0', 0, 0, 0); m(K.roca(0.05, 302), '#b3bcc4', 0.09, -0.01, 0.03); m(K.roca(0.04, 303), '#8f99a2', -0.07, -0.015, 0.05); }
  else if (k === 'caracol') { const a = m(K.toro(0.06, 0.04, Math.PI * 2, 0.5), '#d9c9a0', 0, 0, 0); a.rotation.x = Math.PI / 2; m(K.esfera(0.035, 0.4), '#c9b88a', 0, 0, 0); m(K.esfera(0.028, 0.4), '#a8a08a', 0.07, -0.03, 0); }
  else if (k === 'pluma') { const a = m(K.cono(0.025, 0.26, 4), '#f1ede2', 0, 0, 0); a.rotation.z = 1.2; const b = m(K.cilindro(0.006, 0.006, 0.3, 4), '#bdb8a8', 0, 0, 0); b.rotation.z = 1.2; }
  else if (k === 'manzana') { m(K.esfera(0.075, 0.5), '#c9453a', 0, 0, 0); m(K.cilindro(0.006, 0.006, 0.05, 4), '#6d5230', 0, 0.075, 0); m(K.esfera(0.02, 0.4), '#e8dcb0', 0.06, 0.02, 0.04); }
  else { m(K.cilindro(0.007, 0.007, 0.16, 4), '#6f9a44', 0, -0.07, 0); [0, 1, 2, 3, 4].forEach(i => m(K.esfera(0.032, 0.4), '#f3eed8', Math.cos(i * 1.256) * 0.05, 0.02, Math.sin(i * 1.256) * 0.05)); m(K.esfera(0.028, 0.4), '#f0d36a', 0, 0.03, 0); }
  return g;
}

export default {
  era: 17,
  nombre: 'Yverdon',
  piezas: PZ.PIEZAS,
  construir(mo) {
    const { K, raiz, dyn, vivos, ranura, ranuras, ubicar, ver, animar, opacidad, tocP } = mo;
    const persona = (op, extra) => mo.persona(YC.opcionesJuego(op), extra);
    mo.alturaLuces = (x, z) => V.alturaPaso(x, z);                // las luces del suelo se posan sobre la colina (a y = 0 quedaban enterradas y el toque no las alcanzaba)
    const oficio = (i, f) => conActores(fase(i) === 'meseta', f);
    V.RESERVAS.length = 0; L.verificarEspejo();
    const R = V.RESERVAS;
    for (const [k, A] of Object.entries(PZ.ANCLAS)) R.push({ x: A.x, z: A.y, r: 0.85, pieza: k });   // lo que pisen lo marcan sus huellas
    for (const k of ['castillo', 'abc', 'paseo', 'seminario', 'emilio']) if (SI[k]) R.push({ x: SI[k].x, z: SI[k].y, r: 0.3, maestro: true });
    [PUESTO_PESTALOZZI, PUESTO_ROSETTE, L.LUGAR_ROUSSEAU, L.ESPERA_ROUSSEAU].forEach(m => R.push({ x: m.x, z: m.y, r: 0.28, sitio: true }, { x: m.x, z: m.y, r: 0.6, pieza: 'sitio', arbol: true }));
    /* lo que cada saber va a ocupar cuando crezca (su última etapa): el valle no pone árboles ni casas ahí */
    for (const d of PZ.PIEZAS) { const P = d.crear(K, 3); P.obj.position.set(P.ancla.x, 0, P.ancla.y); for (const h of huellasDe(P.obj, 0.05)) R.push({ ...h, futuro: true }); mo.liberar(P.obj); }

    /* ---------- el héroe y los edificios de la plaza: sus huellas se miden antes de fundirlos (por ahí no se camina) ---------- */
    const Ca = V.TABLERO.castillo;
    const heroe = new THREE.Group(), muro = castilloMuro(K); heroe.add(muro);
    heroe.position.set(L.CASTILLO.x, 0, L.CASTILLO.y); heroe.rotation.y = Ca.ry;
    R.push({ x0: L.CASTILLO.x0 - 0.05, x1: L.CASTILLO.x1 + 0.05, z0: L.CASTILLO.y0 - 0.05, z1: L.CASTILLO.y1 + 0.05, heroe: true });
    fundir(K, heroe, 0.012); raiz.add(heroe);
    let heroeAbierto = null, suelitoPatio = null, tablaPatio = null;                                          // la maqueta abierta (la opción A de la fila 1), que se arma la primera vez que se toca el castillo
    const edificios = new THREE.Group();
    for (const E of V.TABLERO.edificios) {
      const o = { templo, ayuntamiento, logis }[E.pieza](K, E.op || {}); o.position.set(E.x, 0, E.z); o.rotation.y = E.ry;
      for (const h of huellasDe(o, 0.05)) R.push({ ...h, heroe: true });
      fundir(K, o, 0.012); edificios.add(o);
    }
    raiz.add(edificios);

    /* ---------- el valle: lo quieto se funde; el suelo y el agua se repintan con el año ---------- */
    const quieto = new THREE.Group();
    const casas = V.casas(K, r => R.some(q => q.futuro && q.x0 !== undefined && r.x0 < q.x1 && r.x1 > q.x0 && r.z0 < q.z1 && r.z1 > q.z0));
    for (const c of casas.userData.puestas) R.push({ x0: c.x - c.w / 2 - 0.08, x1: c.x + c.w / 2 + 0.08, z0: c.z - c.d / 2 - 0.08, z1: c.z + c.d / 2 + 0.08, casa: true });
    const suelo = V.suelo(K), agua = V.agua(K, vivos);
    const veg = V.vegetacion(K, vivos, (x, z, r) => !V.reservado(x, z, r));
    const ARB = veg.puestos;
    const orilla = V.orillaLago(K);
    /* la plaza: el empedrado, la fuente, un par de puestos del mercado (la Grenette) y un carro */
    const plaza = V.plazaVida(K);
    const fuente = YC.fuente(K, { L: 0.3 }); fuente.position.set(13.7, 0.003, 7.35); fuente.rotation.y = 0.15; plaza.add(fuente); R.push({ x0: 13.4, x1: 14.05, z0: 7.15, z1: 7.55, casa: true });
    [[15.4, 7.25, 0.3, 'manzanas'], [16.35, 7.05, -0.25, 'coles']].forEach(([x, z, ry, c], i) => { const p = puesto(K, { w: 0.62, d: 0.3, cosas: [c, 'queso'], semilla: 5 + i }); p.position.set(x, 0.003, z); p.rotation.y = ry; plaza.add(p); R.push({ x0: x - 0.4, x1: x + 0.4, z0: z - 0.3, z1: z + 0.3, casa: true }); });
    const carro = YC.carro(K); carro.position.set(11.7, 0.003, 8.9); carro.rotation.y = 0.7; plaza.add(carro);
    const cosasP = V.cosasDelPaseo(K);
    quieto.add(V.losa(K), casas, veg.g, orilla, plaza, cosasP, V.bosqueJura(K), V.colinaVida(K));
    fundir(K, quieto);
    raiz.add(suelo, agua.g, quieto);
    const nubes = M.nubes(K, vivos); raiz.add(nubes.g);
    const luciernagas = M.luciernagas(vivos); raiz.add(luciernagas);
    const luces = LUCES.map(([x, z], i) => { const l = new THREE.PointLight('#ffb35c', 0, i === 1 ? 4 : 3.4, 1.6); l.position.set(x, 0.9, z); raiz.add(l); return l; });
    /* las barcas amarradas se mecen; la de carga cruza el lago con su vela y su barquero */
    const amarradas = orilla.userData.amarradas || []; amarradas.forEach(b => { b.userData.vivo = true; b.userData.y0 = b.position.y; });
    const barca = V.barcaViaje(K); barca.userData.vivo = true; dyn.add(barca);
    const barquero = persona({ tipo: 'campesino' }, { pose: 'quieto' }); barca.add(barquero.obj); barquero.obj.position.set(-0.7, 0.04, 0.1); barquero.obj.rotation.y = 1.4;
    let uBarca = 0.15;

    /* ---------- el año de Yverdon (ESTACIONES_YVERDON del motor) ---------- */
    let pasoVestido = -1;
    function vestir() {
      const e = mo.estacionHoy();
      if (e.paso === pasoVestido) return; pasoVestido = e.paso;
      const k = e.k || 0, sig = e.sig || e, j = sig.i ?? ((e.i + 1) % 4);
      suelo.userData.pintar({ i: e.i, j, k });
      veg.vestir(e.i, k, j);
      const cr = (e.crecida || 1) + ((sig.crecida || 1) - (e.crecida || 1)) * k;
      agua.plano.position.y = V.NIVEL + (cr - 1) * 0.1;
      agua.plano.material.color.set('#ffffff').lerp(new THREE.Color(e.i === 3 ? '#d8e4ea' : '#ffffff'), 0.5);
    }

    /* ---------- los que siempre están ---------- */
    const guias = PZ.MAESTROS.map(o => persona({ ...o }, { pose: 'narrar' }));
    const pest = persona({ ...PZ.PESTALOZZI }, { pose: 'quieto' });
    const rosette = persona({ ...PZ.KASTHOFER }, { pose: 'quieto' });
    const rousseau = persona({ ...PZ.ROUSSEAU }, { pose: 'quieto' });
    const paseo = mo.paseantes(NVIS.paseo, { opciones: i => YC.opcionesJuego(PZ.vecino(i + 3)), inicio: i => ({ x: 9.0 + (i % 4) * 0.5, z: 8.9 + Math.floor(i / 4) * 0.4 }), semilla: 1710 });
    const anilloCastillo = SE.ondas(2, 0.6, '#ffd76a'); anilloCastillo.position.set(L.ANCLA_CASTILLO.x, 0.02, L.ANCLA_CASTILLO.y); dyn.add(anilloCastillo);

    /* ---------- por dónde se camina: la plaza, la costa, los caminos y la colina; el agua, el castillo, los edificios, las casas y
       las piezas no ---------- */
    const enRect = (x, z, r) => x > r.x0 && x < r.x1 && z > r.z0 && z < r.z1;
    let claveObst = '', lessonSpots = [], queueSpots = [], hillSpots = [], plazaSitios = [];
    function rehacerPaso() {
      const RECTS = R.filter(r => r.x0 !== undefined && !r.futuro);
      const circulos = [...R.filter(r => r.r && r.bloquea).map(r => ({ x: r.x, z: r.z, r: r.r })), ...ARB.map(a => ({ x: a.x, z: a.z, r: a.r }))];
      const base = (x, z) => (V.altura(x, z) < -0.03 && !L.enMuelle(x, z)) || V.altura(x, z) > 0.78 || RECTS.some(r => enRect(x, z, r)) || x < 2.25 || z < 2.25 || x > 17.75 || z > 17.75;
      mo.rehacerCaminos({ circulos, bloquea: base });
      /* lo libre que no se alcanza desde la plaza (rincones entre piezas) se cierra, para que nadie quiera ir y cruce un muro */
      const PASO = 0.25, X0 = 2.1, NC = Math.ceil((17.9 - X0) / PASO), C = mo.caminos, celda = (i, j) => C.libre(X0 + (i + 0.5) * PASO, X0 + (j + 0.5) * PASO), visto = new Uint8Array(NC * NC);
      let i0 = Math.floor((10.5 - X0) / PASO), j0 = Math.floor((7.0 - X0) / PASO);
      for (let r = 0; r < 8 && !celda(i0, j0); r++) j0++;
      const cola = [[i0, j0]]; visto[i0 * NC + j0] = 1;
      while (cola.length) { const [i, j] = cola.pop(); for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = i + di, b = j + dj; if (a < 0 || b < 0 || a >= NC || b >= NC || visto[a * NC + b] || !celda(a, b)) continue; visto[a * NC + b] = 1; cola.push([a, b]); } }
      const islas = new Set(); for (let i = 0; i < NC; i++) for (let j = 0; j < NC; j++) if (!visto[i * NC + j] && celda(i, j)) islas.add(i * NC + j);
      if (islas.size) mo.rehacerCaminos({ circulos, bloquea: (x, z) => base(x, z) || islas.has(Math.floor((x - X0) / PASO) * NC + Math.floor((z - X0) / PASO)) });
      paseo.rehacer();
      const usados = [];
      lessonSpots = buscarAsientos(SI.castillo, 6, usados, 0.5);
      queueSpots = buscarAsientos(SI.castillo, 8, usados, 1.25);
      hillSpots = buscarAsientos(L.LUGAR_ROUSSEAU, 4, usados, 0.8, -0.8)   // a su costado, no detrás: Rousseau tapaba al primero.map(s => ({ ...s, mira: { x: s.x + (s.x - L.LUGAR_ROUSSEAU.x) * 2, y: s.z + (s.z - L.LUGAR_ROUSSEAU.y) * 2 } }));
      plazaSitios = buscarAsientos({ x: L.PUERTA.x + 0.6, y: L.PUERTA.y + 0.5 }, NVIS.paseo, usados, 2.0).map(s => ({ ...s, mira: { x: PATIO.x + 1.5, y: PATIO.y }, pose: 'quieto' }));
      for (const f of FIG.values()) f.clave = null;                 // que cada uno busque su sitio de nuevo
    }
    const ocupadoSitio = (x, z) => R.some(r => !r.maestro && !r.sitio && !r.pieza && !r.futuro && (r.r ? Math.hypot(x - r.x, z - r.z) < r.r + 0.03 : x > r.x0 - 0.03 && x < r.x1 + 0.03 && z > r.z0 - 0.03 && z < r.z1 + 0.03));
    function buscarAsientos(m, cupo, usados, r0 = 0.5, a0 = Math.PI / 4) {
      const cand = [];
      for (const r of [r0, r0 + 0.3, r0 + 0.6, r0 + 0.9]) for (let k = 0; k < 20; k++) { const a = a0 + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * (0.38 / r); cand.push({ x: m.x + Math.sin(a) * r, z: m.y + Math.cos(a) * r, d: Math.ceil(k / 2) * 0.38 + r * 2.2 }); }
      cand.sort((u, v) => u.d - v.d);
      const lista = [];
      for (const c of cand) {
        if (lista.length >= cupo) break;
        if (![[0, 0], [0.15, 0], [-0.15, 0], [0, 0.15], [0, -0.15]].every(([a, b]) => mo.caminos.libre(c.x + a, c.z + b)) || V.altura(c.x, c.z) < -0.02 || ocupadoSitio(c.x, c.z)) continue;
        if (usados.some(u => Math.hypot(u.x - c.x, u.z - c.z) < 0.27)) continue;
        const q = { x: c.x, z: c.z, mira: { x: m.x, y: m.y } }; lista.push(q); usados.push(q);
      }
      return lista;
    }
    /* el patio: la rueda de la lección alrededor del maestro, dentro del castillo abierto (se llega por la escalera de la puerta) */
    const patioSpots = [...Array(6)].map((_, i) => { const a = Math.PI / 4 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.62, r = 0.52; return { x: PATIO.x + Math.sin(a) * r, z: PATIO.y + Math.cos(a) * r, mira: { x: PATIO.x, y: PATIO.y }, patio: true }; });

    /* ---------- LA LECCIÓN DE COSAS: una persona por cada niño de S.ninosYv ---------- */
    const FIG = new Map();
    const hDe = (x, z) => L.enCastillo(x, z, -0.25) ? PATIO.h : (x > 7.1 && x < 7.62 && Math.abs(z - 6.05) < 0.45) ? PATIO.h * (7.62 - x) / 0.52 : V.alturaPaso(x, z);
    const origenDe = n => n.solo || COSA_ZONA[n.c] === 'colina' ? SUBE_COLINA : SUBE_ORILLA;
    const nombreDe = n => { const i = typeof NOMBRES_YVERDON !== 'undefined' ? NOMBRES_YVERDON.indexOf(n.n) : -1; return i >= 0 ? i : (n.k || 0) % 18; };
    const figura = (n, x, z, alfa) => {
      const p = persona(n.nina ? PZ.nina(n.k) : PZ.nino(n.k), { pose: 'quieto' });
      p.obj.position.set(x, hDe(x, z), z); opacidad(p.obj, alfa);
      const ico = sprite(texIcono('💡'), 0.2, 0.92); p.obj.add(ico);
      const f = { k: n.k, n, p, x, z, h: hDe(x, z), cola: [], alfa, clave: null, vel: 0.62 + (n.k % 5) * 0.04, sale: null, cosa: undefined, prop: null, pLen: n.p.length, paso: null, ico, icoHasta: -1, r: n.r };
      FIG.set(n.k, f); return f;
    };
    const quitar = f => { f.ico.material.dispose(); dyn.remove(f.p.obj); mo.liberar(f.p.obj); FIG.delete(f.k); };
    /* un camino por la plaza (y, si hace falta, por la escalera hacia el patio del castillo abierto o desde él) */
    const rutaA = (o, s) => { const r = mo.caminos.ruta(o, s), u = r[r.length - 1]; if (!u || Math.hypot(u.x - s.x, u.z - s.z) > 0.05) r.push({ x: s.x, z: s.z }); return r; };
    function rutaHacia(f, s) {
      const dentro = L.enCastillo(f.x, f.z, -0.25), cola = [];
      if (dentro) cola.push({ x: 6.3, z: 6.1 }, { x: 7.05, z: 6.05 }, { x: PUERTA_PATIO.x, z: PUERTA_PATIO.y });
      const a = dentro ? PUERTA_PATIO : { x: f.x, z: f.z };
      if (s.patio) cola.push(...rutaA(a, PUERTA_PATIO), { x: 7.05, z: 6.05 }, { x: 6.3, z: 6.1 }, { x: s.x, z: s.z });
      else cola.push(...rutaA(a, s));
      return cola;
    }
    function caminar(f, dt) {   // un paso por su cola; true si sigue andando
      if (!f.cola.length) return false;
      const d = f.cola[0], dx = d.x - f.x, dz = d.z - f.z, D = Math.hypot(dx, dz);
      if (D < 0.04) { f.cola.shift(); return f.cola.length > 0; }
      const s = Math.min(D, f.vel * dt); f.x += dx / D * s; f.z += dz / D * s;
      let da = Math.atan2(dx, dz) - f.p.obj.rotation.y; da = Math.atan2(Math.sin(da), Math.cos(da)); f.p.obj.rotation.y += da * Math.min(1, dt * 8);
      f.h = hDe(f.x, f.z); f.p.obj.position.set(f.x, f.h, f.z);
      return true;
    }
    const ponerCosa = f => {
      if (f.cosa === f.n.c) return;
      if (f.prop) { f.p.manoD.remove(f.prop); f.prop = null; }
      f.cosa = f.n.c;
      if (f.cosa) { f.prop = objCosa(K, f.cosa); f.prop.position.y = -0.03; f.p.sostener(f.prop, 'D'); }
    };
    const mostrarIcono = (f, txt, t, dur = 2.4) => { f.ico.material.map = texIcono(txt); f.ico.material.needsUpdate = true; f.icoHasta = t + dur; };
    const REACC = { entiende: ['💡', 'bailar'], medias: ['½', 'quieto'], repite: ['🔁', 'quieto'] };
    let reaccionMaestro = null;                                  // el maestro mira al niño al que se le acaba de dar un paso
    let abiertoHasta = -1, momentoLenguas = null;
    const tReal = () => performance.now() / 1000;
    let castilloAbierto = false;                                 // lo ven los rótulos: con el castillo abierto no tapan el patio

    /* ---------- el castillo abierto (la maqueta de la opción A) y cerrado ---------- */
    /* mostrar u ocultar un conjunto entero, también en sus mallas (un rayo no se detiene en el .visible del padre: la pizarra de pruebas
       «veía» el castillo cerrado detrás de quien está en el patio abierto) */
    const VIS0 = new WeakMap();
    function ocultar(g, v) {
      if (g.visible === v && VIS0.has(g)) return;
      g.visible = v; g.traverse(o => { if (!o.isMesh) return; if (!VIS0.has(o)) VIS0.set(o, o.visible); o.visible = v && VIS0.get(o); });
      VIS0.set(g, true);
    }
    function abrirMaqueta(abre) {
      if (abre && !heroeAbierto) {
        heroeAbierto = new THREE.Group(); heroeAbierto.add(castilloMuro(K, { cortadas: ['N', 'O'], torreCortada: 'A' }));
        heroeAbierto.position.copy(heroe.position); heroeAbierto.rotation.y = heroe.rotation.y; fundir(K, heroeAbierto, 0.012); raiz.add(heroeAbierto);
        const sp = K.malla(K.caja(2.0, 0.006, 2.9), '#d9cdb0', { sinTinta: true, sombra: false }); sp.position.set(PATIO.x, PATIO.h + 0.004, PATIO.y);
        suelitoPatio = new THREE.Group(); suelitoPatio.add(sp); raiz.add(suelitoPatio);
        /* la pizarra de la lección, al fondo del patio (de frente a la cámara): lo que la cosa enseña, con tiza; detrás de los maestros */
        tablaPatio = new THREE.Group(); tablaPatio.position.set(PATIO.x - 0.3, PATIO.h, PATIO.y - 0.3); tablaPatio.rotation.y = Math.PI / 4; suelitoPatio.add(tablaPatio);
        const bx = (w, h, d, c, x, y, z, op = { grosor: 0.0015 }) => { const o = K.malla(K.caja(w, h, d), c, op); o.position.set(x, y, z); tablaPatio.add(o); return o; };
        bx(1.1, 0.2, 0.1, '#9a6c44', 0, 0.1, 0.03); bx(1.14, 0.02, 0.13, '#c79c6c', 0, 0.21, 0.03);   // la mesa baja, con la pizarra encima
        bx(1.0, 0.3, 0.02, '#2f4a40', 0, 0.38, -0.02); bx(1.04, 0.02, 0.03, '#7a5538', 0, 0.54, -0.02); bx(1.04, 0.02, 0.03, '#7a5538', 0, 0.23, -0.02);
        [-0.51, 0.51].forEach(x => bx(0.02, 0.32, 0.03, '#7a5538', x, 0.38, -0.02));
        [[-0.3, 0.45, 0.18], [0.0, 0.4, 0.07], [0.25, 0.36, 0.12], [-0.12, 0.31, 0.1], [0.34, 0.45, 0.05]].forEach(([x, y, w]) => bx(w, 0.012, 0.004, '#f1ede2', x, y, -0.005, { sinTinta: true, sombra: false }));   // en el marco del mundo (dentro de heroeAbierto, que está girado y movido, caía flotando detrás de la torre)
      }
      if (heroeAbierto) ocultar(heroeAbierto, abre);
      if (suelitoPatio) suelitoPatio.visible = abre;
      if (tablaPatio) tablaPatio.visible = !momentoLenguas;   // en el momento de las lenguas ahí van los tres niños
      ocultar(heroe, !abre);
    }

    /* ---------- cada cuadro de la lección: los niños, el maestro, lo que dicen los pasos ---------- */
    let cuentaVista = 0;
    function leccion(t, dt, e17, deNoche, abierto, ninos, modalAbierto) {
      const vivosK = new Set();
      const solos = ninos.filter(n => n.solo).sort((u, v) => u.k - v.k);
      const espera = ninos.filter(n => !n.solo && !n.en).sort((u, v) => u.k - v.k);
      const dentro = ninos.filter(n => !n.solo && n.en).sort((u, v) => u.k - v.k);
      const lugar = new Map();
      const sitio = (n, lista, i, pose) => { const s = lista[i % Math.max(1, lista.length)]; return s ? { x: s.x, z: s.z, mira: s.mira, pose, patio: !!s.patio } : null; };
      solos.forEach((n, i) => lugar.set(n.k, deNoche ? null : sitio(n, hillSpots, i, 'quieto')));
      espera.forEach((n, i) => lugar.set(n.k, deNoche ? null : sitio(n, queueSpots, i, 'quieto')));
      dentro.forEach((n, i) => lugar.set(n.k, deNoche ? null : sitio(n, abierto && !momentoLenguas ? patioSpots : lessonSpots, i, 'quieto')));
      for (const n of ninos) {
        vivosK.add(n.k);
        let f = FIG.get(n.k);
        const s = lugar.get(n.k);
        if (!f) {
          if (nacimientosVivos && s) { const o = origenDe(n); f = figura(n, o.x, o.y, 0); f.cola = rutaHacia(f, s); f.clave = s.x.toFixed(2) + ',' + s.z.toFixed(2); }   // llega del paseo
          else f = figura(n, s ? s.x : L.PUERTA.x + 1, s ? s.z : L.PUERTA.y, nacimientosVivos ? 0 : 1);
        }
        f.n = n; f.r = n.r || f.r; ponerCosa(f);
        if (!s) {                                                    // de noche, a casa: se desvanece y queda en su sitio
          f.alfa = Math.max(0, f.alfa - dt * 1.4);
          if (f.alfa <= 0) { ver(f.p, false); f.cola = []; f.clave = null; continue; }
        } else { ver(f.p, true); f.alfa = Math.min(1, f.alfa + dt * 1.2); }
        opacidad(f.p.obj, f.alfa);
        const clave = s ? s.x.toFixed(2) + ',' + s.z.toFixed(2) : null;
        if (s && clave !== f.clave) { f.clave = clave; if (f.alfa > 0.3) f.cola = rutaHacia(f, s); else { f.cola = []; f.x = s.x; f.z = s.z; f.h = hDe(s.x, s.z); } }
        /* el paso que acaba de darse: el niño lo hace y se ve su icono; el maestro lo señala */
        const paso = n.en ? n.p[Math.min(2, Math.floor(n.t * 3))] : n.p[n.p.length - 1];
        if (paso && (paso !== f.paso || (!n.en && n.p.length !== f.pLen))) { f.paso = paso; if (f.alfa > 0.5) { mostrarIcono(f, ICONO_PASO[paso], t); if (!n.en) reaccionMaestro = { t, k: n.k }; } }
        if (!paso) f.paso = null;
        f.pLen = n.p.length;
        const andando = caminar(f, dt);
        if (andando) f.p.e.pose = 'andar';
        else if (s) {
          f.h = hDe(f.x, f.z); f.p.obj.position.set(f.x, f.h, f.z);
          const m = s.mira; if (m) f.p.obj.rotation.y = Math.atan2(m.x - f.x, m.y - f.z);
          f.p.e.pose = n.en || (n.p.length && t < f.icoHasta) || n.solo ? (paso ? POSE_PASO[paso] : 'quieto') : 'quieto';
          if (n.solo && !n.en) f.p.e.pose = 'agachado';
          if (!n.en && !n.c) f.p.e.pose = 'senal';                  // sin cosa, mira la cesta
        }
        if (n.en && n.t > 0.9 && !andando && f.alfa > 0.5) { const [ic, po] = REACC[n.r] || REACC.medias; f.p.e.pose = po; if (f.icoHasta < t) mostrarIcono(f, ic, t, 3); }
        if (modalAbierto && f.paso) f.icoHasta = Math.max(f.icoHasta, t + 3);   // con la ventana abierta el tiempo se detiene: el icono espera a que se cierre
        f.ico.visible = t < f.icoHasta && f.alfa > 0.5;
        animar(f.p, t, dt);
        if (f.alfa > 0.5) tocP(f.x - 1.22 * f.h, f.z - 1.22 * f.h, { k: 'alumno', i: nombreDe(n) }, f.p);   // el toque va donde se ve a quien está en lo alto (la colina, el patio)
      }
      /* los que ya no están: terminaron su lección. Un rato con cómo les salió y se van por el paseo */
      for (const f of [...FIG.values()]) {
        if (vivosK.has(f.k)) continue;
        if (!e17 || !nacimientosVivos || f.alfa < 0.3) { quitar(f); continue; }
        if (!f.sale) { const out = f.k % 2 ? SUBE_ORILLA : SUBE_COLINA; f.sale = { t0: t, out }; f.ico.visible = false; }
        const k = t - f.sale.t0, [ic, po] = REACC[f.r] || REACC.medias;
        if (k < 3) { f.p.e.pose = po; if (k < 0.1) mostrarIcono(f, ic, t, 3); f.ico.visible = true; f.p.obj.position.set(f.x, f.h, f.z); animar(f.p, t, dt); continue; }
        f.ico.visible = false;
        if (!f.sale.sale) { f.sale.sale = true; f.cola = rutaHacia(f, f.sale.out); f.vel = 0.75; }
        if (caminar(f, dt)) { f.p.e.pose = 'andar'; animar(f.p, t, dt); continue; }
        f.alfa -= dt * 1.2; if (f.alfa <= 0) { quitar(f); continue; } opacidad(f.p.obj, f.alfa); f.p.e.pose = 'quieto'; animar(f.p, t, dt);
      }
      return { espera, dentro };
    }

    /* ---------- los visitantes: Fröbel, los maestros de Prusia y Owen llegan por el camino de Berna, miran una lección y se van ---------- */
    const visitantes = {};
    const VISITAS_OPC = { froebel: [PZ.FROEBEL], prusia: PZ.PRUSIANOS, owen: [PZ.OWEN] };
    function crearVisita(k) {
      const lista = VISITAS_OPC[k].map((o, i) => { const p = persona({ ...o }, { pose: 'quieto' }); p.x = ENTRADA_VISITA.x; p.z = ENTRADA_VISITA.y; p.cola = []; p.alfa = 0; p.vel = 0.7; p.i = i; ver(p, false); return p; });
      return { k, lista, estado: 'fuera' };
    }
    function visitas(t, dt, e17, deNoche) {
      const K2 = e17 && S.visitaYv && !deNoche ? S.visitaYv.k : null;
      for (const k of Object.keys(VISITAS_OPC)) {
        const V2 = visitantes[k] || (K2 === k ? (visitantes[k] = crearVisita(k)) : null); if (!V2) continue;
        const quiere = K2 === k;
        for (const p of V2.lista) {
          const s = PUESTOS_VISITA[p.i % PUESTOS_VISITA.length];
          if (quiere && V2.estado !== 'ahí') { /* llega */ }
          if (quiere) {
            if (V2.estado === 'fuera') { V2.estado = 'llega'; if (!nacimientosVivos) { p.x = s.x; p.z = s.y; } else { p.x = ENTRADA_VISITA.x; p.z = ENTRADA_VISITA.y; p.cola = rutaA({ x: p.x, z: p.z }, { x: s.x, z: s.y }); p.alfa = 0; } }
            p.alfa = Math.min(1, p.alfa + dt * 1.2);
          } else {
            if (V2.estado !== 'fuera' && V2.estado !== 'sale') { V2.estado = 'sale'; p.cola = p.alfa > 0.3 ? rutaA({ x: p.x, z: p.z }, ENTRADA_VISITA) : []; }
          }
          const anda = p.cola.length ? caminarP(p, dt) : false;
          if (V2.estado === 'sale' && !anda) { p.alfa -= dt * 1.2; if (p.alfa <= 0) { p.alfa = 0; ver(p, false); if (p.i === V2.lista.length - 1) V2.estado = 'fuera'; continue; } }
          if (p.alfa <= 0) continue;
          ver(p, true); opacidad(p.obj, p.alfa);
          if (anda) p.e.pose = 'andar';
          else { p.e.pose = V2.estado === 'sale' ? 'quieto' : (k === 'froebel' ? 'quieto' : 'quieto'); p.obj.rotation.y = Math.atan2(MIRA_VISITA.x - p.x, MIRA_VISITA.y - p.z); p.obj.position.set(p.x, V.alturaPaso(p.x, p.z), p.z); }
          animar(p, t, dt);
        }
      }
    }
    function caminarP(p, dt) {
      const d = p.cola[0], dx = d.x - p.x, dz = d.z - p.z, D = Math.hypot(dx, dz);
      if (D < 0.04) { p.cola.shift(); return p.cola.length > 0; }
      const s = Math.min(D, p.vel * dt); p.x += dx / D * s; p.z += dz / D * s;
      let da = Math.atan2(dx, dz) - p.obj.rotation.y; da = Math.atan2(Math.sin(da), Math.cos(da)); p.obj.rotation.y += da * Math.min(1, dt * 8);
      p.obj.position.set(p.x, V.alturaPaso(p.x, p.z), p.z); return true;
    }

    /* ---------- Rousseau: llega como llega una herencia, por el camino del paseo, y se queda recibido en la colina ---------- */
    let rAntes = -1, rCamino = null, rT0 = -99;
    function rousseauVer(t, dt, e17, deNoche) {
      const est = e17 ? estadoPensador('rousseau') : 0;
      if (est === 1 && rAntes !== 1) rT0 = rAntes === -1 || !nacimientosVivos ? t - 99 : t;
      if (est === 2 && rAntes === 1 && nacimientosVivos) rCamino = { cola: mo.caminos.ruta({ x: L.ESPERA_ROUSSEAU.x, z: L.ESPERA_ROUSSEAU.y }, { x: L.LUGAR_ROUSSEAU.x, z: L.LUGAR_ROUSSEAU.y }), x: L.ESPERA_ROUSSEAU.x, z: L.ESPERA_ROUSSEAU.y };
      rAntes = est;
      const u = Math.min(1, (t - rT0) / 7), kk = smooth(u);
      if (!ver(rousseau, e17 && est >= 1 && !deNoche)) return;
      let px, pz, anda = false, mira, h = 0;
      if (est === 1) { px = lerp(SUBE_COLINA.x, L.ESPERA_ROUSSEAU.x, kk); pz = lerp(SUBE_COLINA.y, L.ESPERA_ROUSSEAU.y, kk); anda = u < 1; mira = anda ? { x: px, y: pz - 1 } : { x: px + 0.6, y: pz + 0.8 }; opacidad(rousseau.obj, Math.min(1, u * 3)); h = V.alturaPaso(px, pz); }
      else {
        px = L.LUGAR_ROUSSEAU.x; pz = L.LUGAR_ROUSSEAU.y; mira = { x: px + 0.8, y: pz + 0.9 }; h = V.alturaPaso(px, pz);
        if (rCamino) {
          const c = rCamino, d = c.cola[0];
          if (!d) rCamino = null;
          else { const dx = d.x - c.x, dz = d.z - c.z, D = Math.hypot(dx, dz); if (D < 0.05) c.cola.shift(); else { const s = Math.min(D, 0.55 * dt); c.x += dx / D * s; c.z += dz / D * s; } px = c.x; pz = c.z; anda = true; mira = { x: px + dx, y: pz + dz }; h = V.alturaPaso(px, pz); }
        }
      }
      ubicar(rousseau, px, pz, mira, h); rousseau.e.pose = anda ? 'andar' : 'quieto'; animar(rousseau, t, dt);
      tocP(px - 1.22 * h, pz - 1.22 * h, { k: 'pensador', id: 'rousseau' }, rousseau);
    }

    /* ---------- AL CERRAR LA ÉPOCA: el seminario. Los maestros que manda Prusia cargan sus libros y vuelven a su país con el método:
       salen de la casa del seminario por el camino de Berna, con el carro, y el castillo queda con los suyos ---------- */
    let salida = null, ganadoAntes = null;
    function partida(t, dt, e17) {
      const ganado = e17 && !!S.ganadoYv;
      if (ganadoAntes === null) ganadoAntes = ganado;                // al cargar una partida ya cerrada, ya se fueron
      if (ganado && !ganadoAntes && nacimientosVivos && !salida) {
        const base = SI.seminario || L.SEMINARIO, carroG = YC.carro(K); carroG.scale.setScalar(1.4); carroG.userData.vivo = true; dyn.add(carroG);
        [[0.1, '#7a4a2a'], [-0.05, '#e9dfc4']].forEach(([dx, c], i) => { const b = K.malla(K.caja(0.1, 0.07, 0.07), c, { sinTinta: true }); b.position.set(dx * 0.6, 0.12, 0); carroG.add(b); });
        const ps = PZ.PRUSIANOS.map((o, i) => {
          const p = persona({ ...o }, { pose: 'quieto' }); const l = { p, x: base.x - 0.2 + i * 0.28, z: base.y + 0.1 + (i % 2) * 0.2, cola: [], alfa: 0, vel: 0.62 };
          p.obj.position.set(l.x, V.alturaPaso(l.x, l.z), l.z); const fardo = K.malla(K.caja(0.1, 0.07, 0.08), '#7a4a2a', { sinTinta: true }); fardo.position.y = -0.04; p.sostener(fardo, 'D'); return l;
        });
        salida = { t0: t, ps, carro: carroG, x: base.x + 0.5, z: base.y + 0.1, cola: rutaA({ x: base.x + 0.5, z: base.y + 0.1 }, ENTRADA_VISITA) };
        const fin = mo.caminos.ruta({ x: base.x, z: base.y }, ENTRADA_VISITA); ps.forEach((q, i) => { q.cola = [...fin].map(c => ({ x: c.x, z: c.z + (i - 1) * 0.18 })); });
      }
      ganadoAntes = ganado;
      if (!salida) return;
      const k = t - salida.t0;
      const a = Math.min(1, k / 1.2);
      let todos = true;
      salida.ps.forEach((q, i) => {
        const sale = k > 4 + i * 1.1; if (sale && !q.cola.length) q.fuera = true; q.alfa = q.fuera ? Math.max(0, q.alfa - dt * 1.2) : Math.min(q.alfa + dt * 1.2, a);
        if (sale && q.cola.length) { const d = q.cola[0], dx = d.x - q.x, dz = d.z - q.z, D = Math.hypot(dx, dz); if (D < 0.05) q.cola.shift(); else { const s = Math.min(D, q.vel * dt); q.x += dx / D * s; q.z += dz / D * s; q.p.obj.rotation.y = Math.atan2(dx, dz); } q.p.e.pose = 'andar'; }
        else { q.p.e.pose = sale ? 'quieto' : 'narrar'; if (!sale) q.p.obj.rotation.y = Math.atan2(1, -0.6); }
        q.p.obj.position.set(q.x, V.alturaPaso(q.x, q.z), q.z); opacidad(q.p.obj, q.alfa); ver(q.p, q.alfa > 0.02); animar(q.p, t, dt);
        if (!(sale && !q.cola.length && q.alfa <= 0)) todos = false;
      });
      const lider = salida.ps[0];
      if (k > 4) { salida.x = lider.x - 0.35; salida.z = lider.z - 0.1; }
      salida.carro.position.set(salida.x, V.alturaPaso(salida.x, salida.z), salida.z); salida.carro.rotation.y = lider.p.obj.rotation.y + 1.5; opacidad(salida.carro, Math.min(a, lider.alfa + 0.05)); salida.carro.visible = lider.alfa > 0.02 || k < 4;
      if (todos || k > 60) { salida.ps.forEach(q => { dyn.remove(q.p.obj); mo.liberar(q.p.obj); }); dyn.remove(salida.carro); salida = null; }
    }

    /* ---------- EL MOMENTO DE LAS TRES LENGUAS: el patio se abre y tres niños de tres lenguas miran la misma cosa y la nombran ---------- */
    let trio = null, lenguasVista = 0;
    const BORDES = { de: '#c9a24a', fr: '#3c5478', es: '#a9473b' };
    function armarTrio(Lg) {
      const g = new THREE.Group(); g.userData.vivo = true; dyn.add(g);
      const banco = K.malla(K.caja(0.2, 0.1, 0.2), YC.YV.maderaD, { grosor: 0.002 }); banco.position.set(PATIO.x - 0.05, PATIO.h + 0.05, PATIO.y - 0.1); g.add(banco);
      const cosa = objCosa(K, Lg.c); cosa.scale.setScalar(1.35); cosa.position.set(PATIO.x - 0.05, PATIO.h + 0.17, PATIO.y - 0.1); g.add(cosa);
      const personas = Lg.ls.slice(0, 3).map((l, i) => {
        const nombre = Lg.ns[i] || '', sem = [...nombre].reduce((a, c) => a + c.charCodeAt(0), 0);
        const p = persona(i === 1 ? PZ.nina(sem) : PZ.nino(sem), { pose: 'quieto' });
        const a = -2.4 + (i - 1) * 1.45, x = PATIO.x - 0.05 + Math.sin(a) * 0.5, z = PATIO.y - 0.1 + Math.cos(a) * 0.5;
        p.obj.position.set(x, PATIO.h, z); p.obj.rotation.y = Math.atan2(PATIO.x - 0.05 - x, PATIO.y - 0.1 - z);
        const pal = (COSAS_YV[Lg.c] && COSAS_YV[Lg.c].palabras[l]) || '';
        const et = sprite(texPalabra(pal, BORDES[l] || '#d69a2a'), 0.26, 0.98); p.obj.add(et);
        dyn.add(p.obj); return { p, et, l, x, z };
      });
      return { g, personas, t0: 0, Lg };
    }
    function soltarTrio() { if (!trio) return; dyn.remove(trio.g); trio.personas.forEach(q => { q.et.material.dispose(); dyn.remove(q.p.obj); mo.liberar(q.p.obj); }); trio = null; }
    function lenguas(t, dt, e17) {
      const Lg = e17 ? S.lenguasYv : null;
      const reciente = Lg && S.tiempoJuego - Lg.t >= -1 && S.tiempoJuego - Lg.t < 25;   // el momento recién pasado (en el laboratorio el reloj se corre: solo vale lo de hace segundos)
      if (Lg && Lg.t !== lenguasVista && reciente && nacimientosVivos) {
        lenguasVista = Lg.t; soltarTrio(); trio = armarTrio(Lg); trio.t0 = tReal(); abiertoHasta = Math.max(abiertoHasta, tReal() + 24); momentoLenguas = true;
      } else if (Lg && Lg.t !== lenguasVista && !reciente) lenguasVista = Lg.t;
      if (!trio) { momentoLenguas = null; return; }
      const k = tReal() - trio.t0;   // el momento se mide en tiempo REAL: a ×5 el reloj de animación corre cinco veces y duraba 5 s
      if (k > 23) { soltarTrio(); momentoLenguas = null; return; }
      const a = Math.min(1, k / 1.5, (23 - k) / 1.5);
      trio.personas.forEach((q, i) => {
        opacidad(q.p.obj, a); ver(q.p, a > 0.02);
        const habla = k > 2 + i * 3.5, ya = k > 13 + i * 0.3;
        q.et.visible = habla && a > 0.5;
        q.p.e.pose = ya ? 'senal' : k > 1.5 + i * 3.5 && k < 5 + i * 3.5 ? 'narrar' : 'quieto';
        animar(q.p, t, dt);
      });
      trio.g.visible = a > 0.02; opacidad(trio.g, a);
    }

    /* ---------- EL SECRETO DE LA ÉPOCA: la carta con el búho de Minerva. Una noche de invierno, en una ventana de la Grande Tour del
       castillo, una lámpara, una carta con su sello y un búho; Pestalozzi entró de joven a la orden de los Iluminados ---------- */
    const secretoMinerva = (() => {
      const g = new THREE.Group(), y0 = 2.35, tx = L.TORRE.x + 0.18, tz = L.TORRE.y - 0.12; g.position.set(tx, y0, tz); g.rotation.y = Math.PI / 4; dyn.add(g);
      const rep = K.malla(K.caja(0.26, 0.025, 0.12), YC.YV.molasaL, { grosor: 0.002 }); rep.position.set(0, 0, 0.08); g.add(rep);
      const marco = K.malla(K.caja(0.14, 0.22, 0.01), '#3a2a22', { sinTinta: true }); marco.position.set(0, 0.14, 0.02); g.add(marco);
      const vent = K.malla(K.caja(0.1, 0.18, 0.012), '#ffcf7a', { sinTinta: true, sombra: false, emissive: '#ff9a4a', emissiveIntensity: 1.4 }); vent.position.set(0, 0.14, 0.03); g.add(vent);
      const carta = K.malla(K.caja(0.11, 0.006, 0.08), '#efe4c8', { sinTinta: true }); carta.position.set(0.05, 0.02, 0.1); carta.rotation.y = 0.3; g.add(carta);
      const sello = K.malla(K.cilindro(0.014, 0.014, 0.006, 8), '#a8261e', { sinTinta: true }); sello.position.set(0.05, 0.03, 0.1); g.add(sello);
      const buho = new THREE.Group(); buho.position.set(-0.07, 0.03, 0.09); g.add(buho);          // el búho de Minerva: cuerpo, cabeza, dos ojos grandes y dos penachos
      const b = (geo, c, x, y, z, s = [1, 1, 1]) => { const o = K.malla(geo, c, { sinTinta: true, sombra: false }); o.position.set(x, y, z); o.scale.set(...s); buho.add(o); return o; };
      b(K.esfera(0.055, 0.5), '#8a6f52', 0, 0.05, 0, [1, 1.25, 0.9]); b(K.esfera(0.045, 0.5), '#a88a68', 0, 0.12, 0.005); b(K.esfera(0.022, 0.4), '#f6efd8', -0.02, 0.125, 0.04); b(K.esfera(0.022, 0.4), '#f6efd8', 0.02, 0.125, 0.04);
      b(K.esfera(0.01, 0.3), '#241a14', -0.02, 0.125, 0.057); b(K.esfera(0.01, 0.3), '#241a14', 0.02, 0.125, 0.057); b(K.cono(0.012, 0.03, 4), '#d9a441', 0, 0.105, 0.05, [1, 1, 1]); b(K.cono(0.012, 0.035, 4), '#8a6f52', -0.03, 0.17, 0); b(K.cono(0.012, 0.035, 4), '#8a6f52', 0.03, 0.17, 0);
      const ch = SE.chispitas(6, 0.25, 0.5); ch.position.set(tx, y0 + 0.05, tz); dyn.add(ch);
      const luzS = new THREE.PointLight('#ffb35c', 0, 2.6, 1.6); luzS.position.set(tx + 0.2, y0 + 0.2, tz + 0.2); raiz.add(luzS);
      return (t, dt, luz, on) => {
        const ve = on && luz < 0.45 && estacion().i === 3;
        g.visible = ve; ch.visible = ve && !secretoHallado('minerva');
        luzS.intensity = ve ? 1.3 + 0.25 * Math.sin(t * 5) : 0;
        if (!ve) return;
        ch.userData.titilar(t); buho.rotation.y = Math.sin(t * 0.7) * 0.4;
        secretoALaVista('minerva'); tocable(tx, tz, { k: 'secreto', id: 'minerva', x: tx, y: tz }, { rx: 26, ry: 20, dy: 120 });
      };
    })();

    /* ---------- la cesta de las cosas del paseo, junto a la puerta: lleva tantas como haya en S.mats.cosas ---------- */
    const cesta = (() => {
      const g = new THREE.Group(); g.position.set(L.CESTA.x, V.alturaPaso(L.CESTA.x, L.CESTA.y), L.CESTA.y);
      pon(g, K.malla(K.cilindro(0.1, 0.08, 0.1, 12), '#c39a5c', { grosor: 0.002 }), 0, 0.05, 0);
      pon(g, K.malla(K.toro(0.1, 0.012, Math.PI * 2, 0.5), '#a87f45', { sinTinta: true }), 0, 0.1, 0).rotation.x = Math.PI / 2;
      pon(g, K.malla(K.toro(0.085, 0.01, Math.PI, 0.5), '#a87f45', { grosor: 0.001 }), 0, 0.1, 0);
      const bolas = [...Array(8)].map((_, i) => { const m = K.malla(K.esfera(0.032, 0.4), ['#7a4a2a', '#8a5a32', '#9aa3a6', '#d9a441', '#6f9a4c'][i % 5], { sinTinta: true, sombra: false }); m.position.set(Math.cos(i * 2.3) * 0.045, 0.115 + (i > 4 ? 0.03 : 0), Math.sin(i * 2.3) * 0.045); g.add(m); return m; });
      g.userData.vivo = true; dyn.add(g);
      return n => { bolas.forEach((b, i) => { b.visible = i < Math.min(8, n); }); };
    })();
    function pon(g, o, x, y, z) { o.position.set(x, y, z); g.add(o); return o; }

    /* ---------- cada cuadro ---------- */
    let pasoMaestro = { t: -9 };
    function sincronizar(t, dt) {
      const e17 = S.era === 17, luz = luzDia(), noche = nocheCasa(), deNoche = noche > 0.5, oscuro = luz < 0.5;
      vestir();
      const lk = Math.max(0, Math.min(1, (0.55 - luz) / 0.25));
      luciernagas.userData.k = estacion().i === 1 ? lk * lk * (3 - 2 * lk) * 0.3 : 0; luciernagas.visible = luciernagas.userData.k > 0.01;

      // --- las ranuras de los saberes: cada una con sus etapas (yverdon/piezas.js) ---
      for (const [id, i] of Object.entries(SABER_DE)) ranura(id, tiene(i) ? llave(i) : null, () => oficio(i, () => PIEZA(i).crear(K, niv(i))));
      const clave = mo.claveRanuras() + '|' + S.docentes + '|' + (e17 ? estadoPensador('rousseau') : 0);
      if (clave !== claveObst) { claveObst = clave; rehacerPaso(); }
      mo.animarRanuras(t, dt);

      // --- los tocables: las piezas y el mundo ---
      for (const r of Object.values(ranuras)) if (r.P && r.P.toc) for (const q of r.P.toc) tocP(q.x, q.y, { k: q.k }, q.p);
      tocable(L.CASTILLO.x + 0.7, L.CASTILLO.y + 0.4, { k: 'castilloYv' }, { rx: 70, ry: 40, dy: 70 });
      tocable(L.TEMPLO.x, L.TEMPLO.y - 0.9, { k: 'temploYv' }, { rx: 44, ry: 26, dy: 60 });
      tocable(L.AYUNTAMIENTO.x, L.AYUNTAMIENTO.y - 0.9, { k: 'ayuntamientoYv' }, { rx: 44, ry: 26, dy: 40 });
      tocable(L.LOGIS.x, L.LOGIS.y - 0.7, { k: 'logisYv' }, { rx: 40, ry: 24, dy: 36 });
      tocable(L.MUELLE.x, L.MUELLE.y, { k: 'muelleYv' }, { rx: 26, ry: 14, dy: 0 });
      tocable(12.5, 17.0, { k: 'lagoYv' }, { rx: 60, ry: 16, dy: 0 });
      tocable(11.0, 2.2, { k: 'juraYv' }, { rx: 90, ry: 26, dy: 20 });
      tocable(17.4, 13.4, { k: 'colinaYv' }, { rx: 34, ry: 20, dy: 22 });
      tocable(L.CESTA.x, L.CESTA.y, { k: 'cestaYv' }, { rx: 16, ry: 12, dy: 10 });

      // --- el lago: la barca de carga cruza con su vela; las amarradas se mecen ---
      uBarca = (uBarca + dt * 0.012) % 1;
      const bx = lerp(3.2, 16.6, uBarca), bz = 17.2 + 0.5 * Math.sin(uBarca * 6.28), borde = Math.min(1, uBarca / 0.06, (1 - uBarca) / 0.06);
      barca.position.set(bx, agua.plano.position.y + 0.02 + 0.008 * Math.sin(t * 1.3), bz); barca.rotation.y = Math.PI / 2 * 0 + 0.12 * Math.sin(uBarca * 6.28 + 1) + 0 ; barca.rotation.z = 0.015 * Math.sin(t * 1.1);
      if (e17) { barca.visible = true; opacidad(barca, Math.max(0, borde)); barquero.e.pose = 'pertiga'; animar(barquero, t, dt); } else barca.visible = false;
      amarradas.forEach((b, i) => { b.position.y = b.userData.y0 + 0.006 * Math.sin(t * 1.2 + i * 2); b.rotation.z = 0.01 * Math.sin(t * 0.9 + i); });

      // --- la cesta, la lección y el castillo abierto ---
      const ninos = e17 ? ninosYv() : [];
      cesta(e17 ? (S.mats.cosas || 0) : 0);
      const modal = document.getElementById('leccion'), modalOn = !!(modal && modal.style.display === 'flex');
      const fichaCastillo = typeof fichaActiva !== 'undefined' && fichaActiva && String(fichaActiva).startsWith('castilloYv');
      if (e17 && (modalOn || fichaCastillo)) abiertoHasta = Math.max(abiertoHasta, tReal() + 8);
      const abierto = e17 && (!!momentoLenguas || (!deNoche && (tReal() < abiertoHasta || enLeccionYv() > 0)));   // abierto mientras haya lecciones en curso, de día
      abrirMaqueta(abierto); castilloAbierto = abierto;
      lenguas(t, dt, e17);
      const { espera, dentro } = leccion(t, dt, e17, deNoche, abierto, ninos, modalOn);
      anilloCastillo.visible = espera.filter(n => n.c && !n.p.length).length > 0 && !deNoche; if (anilloCastillo.visible) anilloCastillo.userData.latir(t);

      // --- los maestros: Krüsi dirige la lección (en el patio, con el castillo abierto); los demás, cada uno con su saber dominado ---
      guias.forEach((p, i) => {
        const k = MAESTRO_EN[i], s = k && SI[k], on = e17 && s && tiene(SABER_DE[k]) && fase(SABER_DE[k]) === 'meseta' && !deNoche;
        if (!ver(p, !!on)) return;
        let x = s.x, y = s.y, mira = s.mira || { x: s.x + 1, y: s.y + 1 }, h = 0, pose = 'narrar';
        if (i === 0) {
          if (abierto && dentro.length && !momentoLenguas) { x = PATIO.x; y = PATIO.y; mira = { x: PATIO.x + 1, y: PATIO.y + 1 }; h = PATIO.h; pose = 'narrar'; }
          const q = reaccionMaestro && t - reaccionMaestro.t < 1.8 && FIG.get(reaccionMaestro.k);
          if (q && !(abierto && dentro.length)) { mira = { x: q.x, y: q.z }; pose = 'senal'; }
          else if (dentro.length || espera.length) mira = { x: dentro.length && !abierto ? lessonSpots[0]?.x ?? mira.x : mira.x, y: dentro.length && !abierto ? lessonSpots[0]?.z ?? mira.y : mira.y };
        }
        ubicar(p, x, y, mira, h); p.e.pose = pose; animar(p, t, dt); tocP(x, y, { k: 'docente', i }, p);
      });
      // --- Pestalozzi (mira las lecciones desde la plaza), Rosette Kasthofer (delante de las niñas), Rousseau en la colina ---
      const castilloOn = e17 && tiene(100);
      if (ver(pest, !!(castilloOn && !deNoche))) {
        // con la lección en el patio, está dentro con los niños (de pie detrás de Krüsi; en el momento de las lenguas, al otro lado del banquito); si no, en la plaza mirando la puerta
        const enPatio = abierto && (dentro.length > 0 || momentoLenguas);
        const px = enPatio ? PATIO.x + (momentoLenguas ? 0.62 : -0.5) : PUESTO_PESTALOZZI.x, py = enPatio ? PATIO.y + (momentoLenguas ? 0.12 : 0.2) : PUESTO_PESTALOZZI.y;
        ubicar(pest, px, py, enPatio ? { x: PATIO.x, y: PATIO.y } : { x: lessonSpots[0] ? lessonSpots[0].x : 8.4, y: lessonSpots[0] ? lessonSpots[0].z : 6.7 }, enPatio ? PATIO.h : 0);
        pest.e.pose = enPatio ? (Math.sin(t * 0.5) > 0.4 ? 'senal' : 'narrar') : 'narrar'; animar(pest, t, dt); tocP(px, py, { k: 'pestalozziYv' }, pest);
      }
      if (ver(rosette, !!(e17 && tiene(103) && !deNoche))) { ubicar(rosette, PUESTO_ROSETTE.x, PUESTO_ROSETTE.y, { x: L.NINAS.x, y: L.NINAS.y - 1 }); rosette.e.pose = 'quieto'; animar(rosette, t, dt); tocP(PUESTO_ROSETTE.x, PUESTO_ROSETTE.y, { k: 'logisYv' }, rosette); }
      rousseauVer(t, dt, e17, deNoche);
      visitas(t, dt, e17, deNoche);
      partida(t, dt, e17);

      // --- la gente de Yverdon: pasea de día; cuando se dice la palabra en tres lenguas, la ciudad se acerca a mirar ---
      const vis = deNoche ? 0 : Math.min(S.alumnos, NVIS.paseo);
      paseo.paso(t, dt, vis, { asiento: deNoche || !momentoLenguas ? () => null : i => plazaSitios[i] || null, mira: { x: PATIO.x + 1.5, y: PATIO.y } }, a => ({ k: 'alumno', i: a.i + 3 }));
      for (const a of paseo.lista) if (a.p.obj.visible) a.p.obj.position.y += V.alturaPaso(a.p.obj.position.x, a.p.obj.position.z);

      // --- la noche: la puerta del castillo, la fuente de la plaza y el muelle ---
      const n1 = 1 - luz, invierno = estacion().i === 3;
      luces.forEach((l, i) => { l.intensity = oscuro ? n1 * (invierno ? 2.3 : 1.8) * (0.9 + 0.1 * Math.sin(t * 7 + i)) : 0; });
      secretoMinerva(t, dt, luz, e17);
      mo.luces(t);
      vivos.forEach(f => f(t, dt));
      return { luz, brasa: 0 };
    }

    /* ---------- el estado de cada saber y los globos: el pase 2D ---------- */
    const ALTO = { 99: 34, 100: 44, 101: 34, 102: 34, 103: 40, 104: 36 };
    const DONDE = { 99: PZ.ANCLAS.emilio, 100: PZ.ANCLAS.castillo, 101: PZ.ANCLAS.paseo, 102: PZ.ANCLAS.abc, 103: PZ.ANCLAS.ninas, 104: PZ.ANCLAS.seminario };
    function superponer(t) {
      for (const i of [99, 100, 101, 102, 103, 104]) { if (!tiene(i)) continue; const a = DONDE[i], p = P(a.x, a.y, ALTO[i]); estadoTec(i, { x: p.x, y: p.y }, t); }
      if (S.era !== 17) return;
      if (estadoPensador('rousseau') === 1 && VISITAS.rousseau && !rCamino && nocheCasa() <= 0.5) drawGlobo(L.ESPERA_ROUSSEAU.x, L.ESPERA_ROUSSEAU.y, t);
    }

    /* ---------- los rótulos de acción: lo que se toca en Yverdon ---------- */
    function rotulos(ancla, t, tocarEn) {   // el rótulo de la lección no cambia de altura al abrirse el castillo (bajaba y volvía a subir: en el celular el botón se iba de debajo del dedo)
      const e17 = S.era === 17, nE = e17 && castilloYv() ? esperanYv() : 0, nL = e17 && castilloYv() ? enLeccionYv() : 0;
      ancla('leccion', nE > 0, L.ANCLA_CASTILLO.x + 0.7, L.ANCLA_CASTILLO.y + 0.7, 66, `la lección · ${nE} ${nE === 1 ? 'niño espera' : 'niños esperan'}`, 'accion', () => { abiertoHasta = Math.max(abiertoHasta, performance.now() / 1000 + 8); abrirLeccion(); });
      ancla('leccion-va', e17 && castilloYv() && nE === 0 && nL > 0, L.ANCLA_CASTILLO.x + 0.7, L.ANCLA_CASTILLO.y + 0.7, 66, `<span>${nL === 1 ? 'una lección en curso' : nL + ' lecciones en curso'}</span>`, 'progreso', () => abrirLeccion());
      const est = e17 ? estadoPensador('rousseau') : 0;
      ancla('recibir', est === 1 && nocheCasa() <= 0.5 && S.apr >= (VISITAS.rousseau?.costo || 0), L.ESPERA_ROUSSEAU.x, L.ESPERA_ROUSSEAU.y, 52, 'recibir a Rousseau', 'accion', () => tocarEn(L.ESPERA_ROUSSEAU.x, L.ESPERA_ROUSSEAU.y));
    }

    /* las caras de quienes firman la consejera en esta época */
    const caras = {
      'Rosette Kasthofer': { ...YC.opcionesJuego(PZ.KASTHOFER) },
      'Jean-Jacques Rousseau': { ...YC.opcionesJuego(PZ.ROUSSEAU) },
    };
    if (typeof MODO_LAB !== 'undefined' && MODO_LAB) window.__yv = { trio: () => !!trio, abierto: () => ({ ab: !!(heroeAbierto && heroeAbierto.visible), hasta: +(abiertoHasta - tReal()).toFixed(1), curso: enLeccionYv() }), pest: () => ({ vis: pest.obj.visible, p: pest.obj.position.toArray().map(v => +v.toFixed(2)), s: pest.obj.scale.x }), arboles: () => veg.puestos.map(p => ({ x: +p.x.toFixed(2), z: +p.z.toFixed(2) })), pintarMs: () => { const a = performance.now(); suelo.userData.pintar({ i: 0, j: 1, k: 0.5 }); const b = performance.now() - a; pasoVestido = -1; return b; }, niños: () => [...FIG.values()].map(f => ({ n: f.n.n, x: +f.x.toFixed(2), z: +f.z.toFixed(2), alfa: +f.alfa.toFixed(2), vis: f.p.obj.visible, cola: f.cola.length, clave: f.clave, en: f.n.en })), spots: () => ({ lessonSpots, queueSpots, hillSpots, patioSpots }) };   // para el QA
    return { quieto, nubes, sincronizar, superponer, rotulos, caras, aprendices: paseo, get niños() { return [...FIG.values()].filter(f => f.p.obj.visible).length; } };
  },
};
