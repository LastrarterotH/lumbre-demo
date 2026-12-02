/* ============================================================
   epocas/epoca16
   La Época 16 (Florencia hacia 1470; en el viaje va entre París y Tenochtitlan) sobre el motor 3D. Como las otras: aquí
   vive lo de ESTA época (quién está dónde, su año, su noche y sus rótulos); el cómo lo pone motor3d.js. El mundo vive en
   src/florencia/. Las anclas de la lógica (los seis saberes, la botica, la espera y el lugar de Vittorino, la villa de
   Careggi) son las del motor (09l-florencia), espejadas en florencia/lugares.js.
   LA COMPOSICIÓN (la hoja juego3d/bocetos/florencia.html, ABABB, 2026-10-20): el Duomo con su campanile y su Baptisterio
   por el borde izquierdo, la cúpula al fondo; Orsanmichele en el centro de la ciudad; el Arno en diagonal, verde, y el
   Ponte Vecchio con sus tiendas de carniceros a la derecha; del otro lado, el Oltrarno de los artesanos con la bottega en
   su patio, y las colinas de olivos con la villa de Careggi.
   EL RETABLO SE VE: cada aprendiz de S.aprendicesFl es una persona. Llega por el puente; si no pinta, espera en el patio (el
   que todavía muele colores, en la moleta de la loggia); si pinta, se para en el puesto de su parte (la tabla en el
   caballete de enyesar, el oro arriba en la torre, el paisaje y los ropajes en el tablado, el ángel a un costado) y cada
   panel del retablo se va pintando con el avance de su parte. El maestro pinta la figura, o retoca a los que pintan al
   borde. El que llega arriba se va: cruza el puente y abre su taller en la ciudad, y desde ahí se lo ve pintar delante de
   su casa. De noche, a casa. Plautilla mira desde afuera del patio (a ellas no las recibía ninguna bottega). Vittorino
   llega por la calle del norte y, recibido, cruza el puente y enseña junto a los studia humanitatis. AL CERRAR LA ÉPOCA,
   la grúa de Brunelleschi sube la bola de cobre de Verrocchio a la linterna (27 de mayo de 1471) y la ciudad sale a la
   plaza a mirar. El secreto: Ficino lee a Hermes para Cosimo, en Careggi, las noches de invierno.
   ============================================================ */
import * as THREE from 'three';
import { fundir } from '../kit.js';
import * as M from '../mundo.js';
import * as V from '../florencia/valle.js';
import * as PZ from '../florencia/piezas.js';
import * as L from '../florencia/lugares.js';
import { duomo, campanile, battistero, colonnaZanobi } from '../florencia/cupula.js';
import { ponteVecchio } from '../florencia/rio.js';
import { orsanmichele } from '../florencia/plaza.js';
import { FL } from '../florencia/comun.js';
import { conActores } from '../piezas.js';
import { fase, tiene, niv, llave } from '../motor3d.js';
import { huellasDe } from '../caminos.js';
import * as SE from '../secretos.js';

/* ---------- dónde está cada cosa ---------- */
const SI = PZ.SITIOS;
const PIEZA = i => PZ.PIEZAS.find(p => p.i === i);
/* los maestros, en el orden de sus nombres (LEX().nombres de Florencia: Verrocchio, Ghirlandaio, Filippo Lippi, Neri di
   Bicci, Pollaiuolo, el maestro de la esquina): Verrocchio es el de la bottega (lo mueve el retablo); Ghirlandaio, el de los
   frescos en perspectiva, junto a la tabla de Brunelleschi; el fraile Lippi con los studia; Neri di Bicci, el de las
   Ricordanze, con el libro del arte; Pollaiuolo, el de la anatomía, en la Academia; el de la esquina, con el ábaco */
const MAESTRO_EN = [null, 'perspectiva', 'studia', 'libro', 'academia', 'abaco'];
const SABER_DE = { libro: 93, bottega: 94, abaco: 95, perspectiva: 96, studia: 97, academia: 98 };
const PLAUTILLA_EN = { x: 14.95, y: 17.25 };                        // afuera del patio, mirando adentro
const ENTRADA_VITTORINO = { x: 11.2, y: 2.3 };                      // la calle del norte, del lado de la ciudad
const LLEGA_OLTRARNO = { x: 16.3, y: 10.4 };                        // el pie del puente del lado del Oltrarno: por ahí llegan los aprendices
const SALE_CIUDAD = { x: 11.7, y: 5.6 };                            // la cabeza del puente del lado de la ciudad
const PLAZA_DUOMO = { x: 7.6, y: 8.6 };                             // donde se junta la ciudad a mirar subir la bola
/* los talleres que abren los que llegan arriba: delante de una casa, un caballete al sol y el nuevo maestro pintando */
const TALLERES_CAND = [[13.3, 5.3], [2.95, 13.95], [3.85, 15.95], [8.0, 16.75], [14.0, 3.55], [9.4, 12.6], [16.6, 9.3], [5.2, 13.6], [11.2, 3.0], [6.6, 16.6], [16.8, 15.0], [4.4, 17.2]];
const LUCES = [[7.6, 12.0], [13.3, 5.0], [L.PUENTE.x, L.PUENTE.y], [L.ANCLA_BOTTEGA.x, L.ANCLA_BOTTEGA.y - 0.8]];
const NVIS = { paseo: 12, espera: 4 };

function reservar() {
  const R = V.RESERVAS; R.length = 0;
  for (const [k, A] of Object.entries(PZ.ANCLAS)) R.push({ x: A.x, z: A.y, r: 0.85, pieza: k });   // lo que pisen lo marcan sus huellas
  for (const k of ['libro', 'abaco', 'perspectiva', 'studia', 'academia']) if (SI[k]) R.push({ x: SI[k].x, z: SI[k].y, r: 0.3, maestro: true });
  [PLAUTILLA_EN, L.LUGAR_VITTORINO, L.ESPERA_VITTORINO].forEach(m => R.push({ x: m.x, z: m.y, r: 0.28, sitio: true }));
}
const smooth = k => k * k * (3 - 2 * k);
/* lo que trae una pieza de la hoja: sus figuritas (la gentecita a otra escala) se sacan, porque el juego pone personas */
function sinGentecita(obj) { const fuera = []; obj.traverse(o => { if (o.userData.gente) fuera.push(o); }); fuera.forEach(o => o.parent && o.parent.remove(o)); return obj; }
/* el héroe: el Duomo con su campanile, su Baptisterio y la columna de San Zanobi (la opción A de la hoja), con la grúa de
   Brunelleschi en lo alto de la linterna: la bola espera abajo y sube al cerrar la época. En metros, a 25 m por baldosa */
const Mt = m => m / 25;
function heroeFl(K) {
  const g = new THREE.Group(), inn = new THREE.Group(); inn.position.z = Mt(44.35); g.add(inn);
  const at = (o, x, y, z, ry = 0) => { o.position.set(Mt(x), Mt(y), Mt(z)); o.rotation.y = ry; inn.add(o); return o; };
  const du = at(duomo(K, { grua: true }), 0, 0, -76.5);
  at(campanile(K), 29.2, 0, -7.6); at(battistero(K), 0, 0, 45, Math.PI); at(colonnaZanobi(K), -18, 0, 41);
  g.userData.animar = du.userData.animar;
  return sinGentecita(g);
}

export default {
  era: 16,
  nombre: 'Florencia',
  piezas: PZ.PIEZAS,
  construir(mo) {
    const { K, raiz, dyn, vivos, ranura, ranuras, persona, ubicar, ver, animar, opacidad, tocP } = mo;
    const oficio = (i, f) => conActores(fase(i) === 'meseta', f);
    reservar(); L.verificarEspejo();
    /* lo que cada saber va a ocupar cuando crezca (su última etapa): el valle no pone árboles ni casas ahí */
    for (const d of PZ.PIEZAS) { const P = d.crear(K, 3); P.obj.position.set(P.ancla.x, 0, P.ancla.y); for (const h of huellasDe(P.obj, 0.05)) V.RESERVAS.push({ ...h, futuro: true }); mo.liberar(P.obj); }

    /* ---------- el héroe, el puente y Orsanmichele: sus huellas se miden antes de fundirlos (por ahí no se camina) ---------- */
    const heroe = heroeFl(K); heroe.position.set(L.HEROE.x, 0, L.HEROE.y);
    for (const h of huellasDe(heroe, 0.06)) V.RESERVAS.push({ ...h, heroe: true });
    fundir(K, heroe, 0.01); raiz.add(heroe);
    const puente = sinGentecita(ponteVecchio(K)); puente.position.set(L.PUENTE.x, 0, L.PUENTE.y); puente.rotation.y = Math.atan2(L.PUENTE.nx, L.PUENTE.ny);
    fundir(K, puente, 0.01); raiz.add(puente);
    const orsan = sinGentecita(orsanmichele(K)); orsan.position.set(L.PLAZA.x, 0, L.PLAZA.y);
    for (const h of huellasDe(orsan, 0.05)) V.RESERVAS.push({ ...h, heroe: true });
    fundir(K, orsan, 0.01); raiz.add(orsan);

    /* ---------- las casas, el valle: lo quieto se funde; el suelo y el agua se repintan con el año ---------- */
    const quieto = new THREE.Group();
    const casas = V.casas(K);
    for (const c of casas.userData.puestas) V.RESERVAS.push({ x0: c.x - c.w / 2 - 0.06, x1: c.x + c.w / 2 + 0.06, z0: c.z - c.d / 2 - 0.06, z1: c.z + c.d / 2 + 0.06, casa: true });
    /* la barca de un pescador, amarrada en la orilla del Oltrarno */
    const orillaDe = (x, z) => { const u = L.uDe(x, z), q = L.enEje(u); let nx = -q.tz, nz = q.tx; if ((x - q.x) * nx + (z - q.z) * nz < 0) { nx = -nx; nz = -nz; } return { q, nx, nz, u }; };
    const navicello = (largo = 1.0) => {
      const b = new THREE.Group(), h = largo * 0.09;
      const casco = K.malla(K.caja(largo, h, largo * 0.24), FL.maderaD, { grosor: 0.002 }); casco.position.y = h / 2; b.add(casco);
      [-1, 1].forEach(l => { const p = K.malla(K.cono(largo * 0.12, largo * 0.16, 4), FL.maderaD, { grosor: 0.002 }); p.rotation.z = l * Math.PI / 2; p.rotation.x = Math.PI / 4; p.position.set(l * largo * 0.56, h / 2, 0); b.add(p); });
      const fondo = K.malla(K.caja(largo * 0.86, 0.01, largo * 0.18), FL.madera, { sinTinta: true }); fondo.position.y = h * 0.7; b.add(fondo);
      return b;
    };
    { const o = orillaDe(8.6, 15.2), b = navicello(0.95); b.position.set(o.q.x + o.nx * (o.q.ancho / 2 - 0.3), V.NIVEL - 0.01, o.q.z + o.nz * (o.q.ancho / 2 - 0.3)); b.rotation.y = Math.atan2(o.q.tz, -o.q.tx); quieto.add(b); }
    const suelo = V.suelo(K), agua = V.agua(K, vivos);
    const veg = V.vegetacion(K, vivos, (x, z, r) => !V.reservado(x, z, r));
    const ARB = veg.puestos;
    quieto.add(V.losa(K), casas, veg.g);
    fundir(K, quieto);
    raiz.add(suelo, agua.g, quieto);
    const nubes = M.nubes(K, vivos); raiz.add(nubes.g);
    const luciernagas = M.luciernagas(vivos); raiz.add(luciernagas);
    /* las luces de la noche: la botica, la casa del orfebre, el puente y la loggia de la bottega */
    const luces = LUCES.map(([x, z], i) => { const l = new THREE.PointLight('#ffb35c', 0, i === 2 ? 4.5 : 3.6, 1.6); l.position.set(x, 0.9, z); raiz.add(l); return l; });

    /* ---------- la barca que baja por el Arno (un navicello con su barquero de pértiga) ---------- */
    const LB = 1.1, barca = navicello(LB); barca.userData.vivo = true; dyn.add(barca);
    const barquero = persona(PZ.vecino(5, { colorRopa: '#6b7a8a' }), { pose: 'pertiga' }); barquero.obj.scale.setScalar(0.7);
    { const pt = K.malla(K.cilindro(0.012, 0.014, 1.2, 5), FL.maderaD, { grosor: 0.003 }); pt.position.y = -0.2; barquero.sostener?.(pt, 'D'); }
    barca.add(barquero.obj); barquero.obj.position.set(LB * 0.3, LB * 0.09, 0); barquero.obj.rotation.y = -Math.PI / 2;
    const uPuente = L.uDe(L.PUENTE.x, L.PUENTE.y);
    let uBarca = 0.3;

    /* ---------- el año de Florencia (ESTACIONES_FLORENCIA del motor) ---------- */
    let pasoVestido = -1;
    function vestir() {
      const e = mo.estacionHoy();
      if (e.paso === pasoVestido) return; pasoVestido = e.paso;
      const k = e.k || 0, sig = e.sig || e, j = sig.i ?? ((e.i + 1) % 4);
      suelo.userData.pintar({ i: e.i, j, k });
      veg.vestir(e.i, k, j);
      const cr = (e.crecida || 1) + ((sig.crecida || 1) - (e.crecida || 1)) * k;
      agua.rio.position.y = V.NIVEL + (cr - 1) * 0.1;
    }

    /* ---------- los que siempre están ---------- */
    const guias = PZ.MAESTROS.map(o => persona({ ...o }, { pose: 'narrar' }));
    const plautilla = persona({ ...PZ.PLAUTILLA }, { pose: 'quieto' });
    const vit = persona({ ...PZ.VITTORINO }, { pose: 'quieto' });
    { const pe = K.malla(K.esfera(0.05, 0.5), '#b8402e', { grosor: 0.0015 }); vit.sostener?.(pe, 'I'); }   // la pelota de cuero de la Casa Giocosa
    let vAntes = -1, vCamino = null, vT0 = -99;
    const paseo = mo.paseantes(NVIS.paseo, { opciones: i => PZ.vecino(i + 3), inicio: i => ({ x: 8.0 + (i % 4) * 0.5, z: 8.6 + Math.floor(i / 4) * 0.4 }), semilla: 1616 });
    const anilloBottega = SE.ondas(2, 0.6, '#ffd76a'); anilloBottega.position.set(L.ANCLA_BOTTEGA.x, 0.02, L.ANCLA_BOTTEGA.y); dyn.add(anilloBottega);

    /* ---------- por dónde se camina: la ciudad, el puente y el Oltrarno; el agua, el Duomo, Orsanmichele, las casas, la
       colina empinada y las piezas no ---------- */
    const enRect = (x, z, r) => x > r.x0 && x < r.x1 && z > r.z0 && z < r.z1;
    let claveObst = '', corros = [], plazaSitios = [], talleres = [];
    function rehacerPaso() {
      const RECTS = V.RESERVAS.filter(r => r.x0 !== undefined && !r.futuro);
      const circulos = [...V.RESERVAS.filter(r => r.r && r.bloquea).map(r => ({ x: r.x, z: r.z, r: r.r })), ...ARB.map(a => ({ x: a.x, z: a.z, r: a.r }))];
      const base = (x, z) => (V.altura(x, z) < -0.03 && !L.enPuente(x, z)) || V.altura(x, z) > 0.62 || RECTS.some(r => enRect(x, z, r)) || x < 2.25 || z < 2.25 || x > 17.75 || z > 17.75
        || (x < L.DUOMO.x0 + 0.1 && z < L.DUOMO.y1 + 0.2) || (z < L.PLAZA.y0 + 0.4 && x < L.PLAZA.x1 + 0.3);   // detrás y al costado del Duomo y de Orsanmichele no se camina: desde la cámara, el que pasa por ahí parece parado sobre la cúpula
      mo.rehacerCaminos({ circulos, bloquea: base });
      /* lo libre que no se alcanza desde el patio de la bottega (rincones entre piezas) se cierra, para que nadie quiera ir y
         cruce un muro */
      const PASO = 0.25, X0 = 2.1, NC = Math.ceil((17.9 - X0) / PASO), C = mo.caminos, celda = (i, j) => C.libre(X0 + (i + 0.5) * PASO, X0 + (j + 0.5) * PASO), visto = new Uint8Array(NC * NC);
      let i0 = Math.floor((L.ANCLA_BOTTEGA.x - X0) / PASO), j0 = Math.floor((L.ANCLA_BOTTEGA.y - X0) / PASO);
      for (let r = 0; r < 8 && !celda(i0, j0); r++) j0++;
      const cola = [[i0, j0]]; visto[i0 * NC + j0] = 1;
      while (cola.length) { const [i, j] = cola.pop(); for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = i + di, b = j + dj; if (a < 0 || b < 0 || a >= NC || b >= NC || visto[a * NC + b] || !celda(a, b)) continue; visto[a * NC + b] = 1; cola.push([a, b]); } }
      const islas = new Set(); for (let i = 0; i < NC; i++) for (let j = 0; j < NC; j++) if (!visto[i * NC + j] && celda(i, j)) islas.add(i * NC + j);
      if (islas.size) mo.rehacerCaminos({ circulos, bloquea: (x, z) => base(x, z) || islas.has(Math.floor((x - X0) / PASO) * NC + Math.floor((z - X0) / PASO)) });
      paseo.rehacer();
      const usados = [];
      corros = [buscarAsientos(L.LUGAR_VITTORINO, 5, usados), buscarAsientos(SI.abaco || L.ABACO, 4, usados)];
      plazaSitios = buscarAsientos({ x: PLAZA_DUOMO.x, y: PLAZA_DUOMO.y }, NVIS.paseo, usados, 0.4).map(s => ({ ...s, mira: { x: L.CUPULA.x, y: L.CUPULA.y }, pose: 'quieto' }));
      talleres = TALLERES_CAND.filter(([x, z]) => mo.caminos.libre(x, z) && L.distArno(x, z) > 0.5 && !V.reservado(x, z, 0.25)).slice(0, 8);
      for (const f of FIG.values()) f.clave = null;                 // que cada uno busque su sitio de nuevo
    }
    const ocupadoSitio = (x, z) => V.RESERVAS.some(r => !r.maestro && !r.sitio && !r.pieza && !r.futuro && (r.r ? Math.hypot(x - r.x, z - r.z) < r.r + 0.03 : x > r.x0 - 0.03 && x < r.x1 + 0.03 && z > r.z0 - 0.03 && z < r.z1 + 0.03));
    function buscarAsientos(m, cupo, usados, r0 = 0.5) {
      const cand = [];
      for (const r of [r0, r0 + 0.3, r0 + 0.6, r0 + 0.9]) for (let k = 0; k < 20; k++) { const a = Math.PI / 4 + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * (0.38 / r); cand.push({ x: m.x + Math.sin(a) * r, z: m.y + Math.cos(a) * r, d: Math.ceil(k / 2) * 0.38 + r * 2.2 }); }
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

    /* ---------- EL RETABLO: una persona por cada aprendiz de S.aprendicesFl, y el maestro ---------- */
    const FIG = new Map(), POSE = { tabla: 'raspar', dorado: 'pintar', paisaje: 'pintar', ropaje: 'pintar', angel: 'pintar', figura: 'pintar', moler: 'frotar' };
    const figura = (a, x, z, alfa) => {
      const p = persona(PZ.aprendiz(a.k), { pose: 'quieto' });
      p.obj.position.set(x, V.alturaPaso(x, z), z); opacidad(p.obj, alfa);
      const f = { k: a.k, a, p, x, z, cola: [], alfa, clave: null, llega: false, vel: 0.7 + (a.k % 5) * 0.04, sale: null, h: 0 };
      FIG.set(a.k, f); return f;
    };
    const quitar = f => { dyn.remove(f.p.obj); mo.liberar(f.p.obj); FIG.delete(f.k); };
    /* los puestos bajo la loggia (el que muele, los que esperan a la sombra) quedan dentro de la huella de la bottega: el A*
       llega al punto libre más cercano y el último tramo se camina derecho */
    const rutaA = (o, s) => { const r = mo.caminos.ruta(o, s), u = r[r.length - 1]; if (!u || Math.hypot(u.x - s.x, u.z - s.z) > 0.05) r.push({ x: s.x, z: s.z }); return r; };
    function caminar(f, dt) {   // un paso por su cola; true si sigue andando (sobre el puente, a la altura de la calle)
      if (!f.cola.length) return false;
      const d = f.cola[0], dx = d.x - f.x, dz = d.z - f.z, D = Math.hypot(dx, dz);
      if (D < 0.04) { f.cola.shift(); return f.cola.length > 0; }
      const s = Math.min(D, f.vel * dt); f.x += dx / D * s; f.z += dz / D * s;
      let da = Math.atan2(dx, dz) - f.p.obj.rotation.y; da = Math.atan2(Math.sin(da), Math.cos(da)); f.p.obj.rotation.y += da * Math.min(1, dt * 8);
      f.p.obj.position.set(f.x, V.alturaPaso(f.x, f.z), f.z);
      return true;
    }
    const nombreDe = n => { const i = typeof APRENDICES_FL !== 'undefined' ? APRENDICES_FL.indexOf(n) : -1; return i >= 0 ? i : 0; };
    let talleresAntes = -1, encP = null, encN = -1, angelPrev = null, angelT = -99;
    const luzAngel = new THREE.PointLight('#ffd27a', 0, 3.4, 1.4); dyn.add(luzAngel);
    function retablo(t, dt, e16, deNoche) {
      const P = ranuras.bottega && ranuras.bottega.P, pu = P && P.puestos;
      const lista = e16 && pu ? (S.aprendicesFl || []) : [], vivosK = new Set(), enc = e16 ? encargoFl() : null, partes = enc ? enc.partes : [];
      if (P && P.encargo && enc && (P !== encP || enc.n !== encN)) { P.encargo(partes.map(p => p.k)); encP = P; encN = enc.n; }   // lo que el encargo no lleva lo pinta otra parte (sin oro, el fondo es paisaje)
      /* el lugar de cada uno: el puesto de la parte que pinta; si no pinta, el que muele en la moleta y los demás esperando */
      const lugar = new Map(); let esperaJ = 0, moliendo = false;
      for (const a of [...lista].sort((u, v) => u.k - v.k)) {
        vivosK.add(a.k);
        const parte = partes.find(p => p.quien === a.k && !p.lista);
        let s = null;
        const enS = (q, pose) => ({ x: q.x, z: q.y, mira: q.mira, h: q.h || 0, pose });   // los puestos de la pieza vienen en (x, y) del motor
        if (parte && pu[parte.k]) s = enS(pu[parte.k], esperaTablaFl(parte) ? 'quieto' : POSE[parte.k]);   // la tabla primero: los demás esperan en su puesto
        else if (a.p === 0 && !moliendo && pu.moler) { s = enS(pu.moler, POSE.moler); moliendo = true; }
        else if (pu.espera && pu.espera[esperaJ]) s = enS(pu.espera[esperaJ++], 'quieto');
        if (deNoche) s = null;                                       // de noche, a casa
        lugar.set(a.k, s);
      }
      for (const a of lista) {
        let f = FIG.get(a.k);
        const s = lugar.get(a.k);
        if (!f) {
          if (nacimientosVivos && s) { f = figura(a, LLEGA_OLTRARNO.x, LLEGA_OLTRARNO.y, 0); f.llega = true; f.cola = rutaA({ x: f.x, z: f.z }, s); f.clave = s.x.toFixed(2) + ',' + s.z.toFixed(2); }   // llega por el puente
          else f = figura(a, s ? s.x : L.ANCLA_BOTTEGA.x, s ? s.z : L.ANCLA_BOTTEGA.y, nacimientosVivos ? 0 : 1);
        }
        f.a = a;
        if (!s) {                                                    // a su casa: se desvanece y queda en su sitio
          f.alfa = Math.max(0, f.alfa - dt * 1.4);
          if (f.alfa <= 0) { ver(f.p, false); f.cola = []; f.clave = null; continue; }
        } else { ver(f.p, true); f.alfa = Math.min(1, f.alfa + dt * 1.2); }
        opacidad(f.p.obj, f.alfa);
        const clave = s ? s.x.toFixed(2) + ',' + s.z.toFixed(2) : null;
        if (s && clave !== f.clave) { f.clave = clave; f.cola = f.alfa > 0.3 ? rutaA({ x: f.x, z: f.z }, s) : [{ x: s.x, z: s.z }]; if (f.alfa <= 0.3) { f.x = s.x; f.z = s.z; } }
        if (caminar(f, dt)) f.p.e.pose = 'andar';
        else if (s) {
          if (f.llega) f.llega = false;
          f.p.obj.position.set(f.x, (s.h || 0) + V.alturaPaso(f.x, f.z), f.z);
          const m = s.mira || { x: L.ANCLA_BOTTEGA.x, y: L.ANCLA_BOTTEGA.y }; f.p.obj.rotation.y = Math.atan2(m.x - f.x, m.y - f.z);
          f.p.e.pose = s.pose;
        }
        animar(f.p, t, dt);
        if (f.alfa > 0.5) tocP(f.x, f.z, { k: 'alumno', i: nombreDe(a.n) }, f.p);
      }
      /* los que ya no están: llegaron arriba y abrieron su taller. Cruzan el puente hacia la ciudad y se desvanecen */
      for (const f of [...FIG.values()]) {
        if (vivosK.has(f.k)) continue;
        if (!e16 || !nacimientosVivos) { quitar(f); continue; }
        if (!f.sale) { f.sale = { t: 0 }; f.cola = f.alfa > 0.3 ? mo.caminos.ruta({ x: f.x, z: f.z }, { x: SALE_CIUDAD.x, z: SALE_CIUDAD.y }) : []; }
        f.alfa = Math.min(1, f.alfa + dt); if (f.cola.length) { ver(f.p, true); opacidad(f.p.obj, f.alfa); }
        if (caminar(f, dt)) { f.p.e.pose = 'andar'; animar(f.p, t, dt); continue; }
        f.alfa -= dt * 1.2; if (f.alfa <= 0) { quitar(f); continue; } opacidad(f.p.obj, f.alfa); f.p.e.pose = 'quieto'; animar(f.p, t, dt);
      }
      /* los paneles del retablo, pintados con el avance de cada parte del encargo (lo terminado queda terminado) */
      if (P && P.paneles) for (const [k, pa] of Object.entries(P.paneles)) {
        const p = partes.find(x => x.k === k);
        pa.pintar?.(!enc ? 0 : !p ? 1 : p.lista ? 1 : p.quien != null ? Math.min(0.95, p.t) : 0);
      }
      /* EL MOMENTO DEL ÁNGEL: el retablo se enciende de oro unos segundos (jugando como Luis: era solo un aviso entre otros) */
      const va = !!S.vioAngel;
      if (angelPrev === false && va && P && P.toc) { angelT = t; const c = P.toc[0]; luzAngel.position.set(c.x, V.altura(c.x, c.y) + 1.2, c.y + 0.35); }
      angelPrev = va;
      const ka = t - angelT, env = ka < 0 || ka > 11 ? 0 : ka < 1.2 ? ka / 1.2 : ka < 8 ? 1 : (11 - ka) / 3;
      luzAngel.intensity = 4 * env * (0.92 + 0.08 * Math.sin(t * 5));
      return { P, pu, partes };
    }

    /* ---------- los talleres de la ciudad: un caballete y el nuevo maestro pintando delante de su casa ---------- */
    const tallerFig = [];
    function caballete() {
      const g = new THREE.Group();
      [[-0.07, 0.12], [0.07, 0.12], [0, -0.1]].forEach(([x, z]) => { const p = K.malla(K.cilindro(0.008, 0.01, 0.62, 4), FL.maderaD, { grosor: 0.0015 }); p.position.set(x, 0.3, z); p.rotation.x = z > 0 ? -0.18 : 0.25; g.add(p); });
      const tb = K.malla(K.caja(0.26, 0.32, 0.018), FL.madera, { grosor: 0.0015 }); tb.position.set(0, 0.46, 0.06); tb.rotation.x = -0.16; g.add(tb);
      const pin = K.malla(K.caja(0.22, 0.28, 0.006), ['#c9a24a', '#2a4f9e', '#a8322c'][tallerFig.length % 3], { sinTinta: true }); pin.position.set(0, 0.465, 0.071); pin.rotation.x = -0.16; g.add(pin);
      return g;
    }
    function talleresVer(t, dt, e16, deNoche) {
      const n = e16 ? Math.min(talleres.length, talleresFl()) : 0;
      while (tallerFig.length < n) {
        const j = tallerFig.length, [x, z] = talleres[j], cab = caballete(); cab.position.set(x + 0.18, V.altura(x, z), z + 0.12); cab.rotation.y = Math.atan2(-1, -1) + Math.PI; dyn.add(cab);
        const p = persona(PZ.aprendiz(100 + j, { bonete: FL.luccoD }), { pose: 'pintar' });
        const nace = talleresAntes >= 0 && nacimientosVivos ? t : t - 9;
        tallerFig.push({ p, cab, x, z, nace });
      }
      tallerFig.forEach((q, j) => {
        const on = j < n;
        q.cab.visible = on;
        if (!ver(q.p, on && !deNoche)) return;
        opacidad(q.p.obj, Math.min(1, (t - q.nace) / 1.5));
        ubicar(q.p, q.x, q.z, { x: q.x + 0.18, y: q.z + 0.12 }, V.altura(q.x, q.z)); animar(q.p, t, dt);
        tocP(q.x, q.z, { k: 'docente', i: 5 }, q.p);
      });
      talleresAntes = n;
    }

    /* ---------- EL SECRETO DE LA ÉPOCA: Ficino lee a Hermes. Las noches de invierno, en la loggia de la villa de Careggi, el
       viejo Cosimo de Médici escucha, sentado, y Ficino le lee en latín lo que acaba de traducir del griego, a la luz de una
       lámpara ---------- */
    const secretoHermes = (() => {
      const x = L.VILLA.x - 0.55, z = L.VILLA.y + 0.62, y0 = V.altura(x, z), g = new THREE.Group(); g.position.set(x, y0, z); g.rotation.y = 0.4; dyn.add(g);
      const mesa = K.malla(K.caja(0.32, 0.03, 0.2), FL.maderaD, { grosor: 0.0015 }); mesa.position.set(0, 0.32, 0); g.add(mesa);
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => { const p = K.malla(K.caja(0.02, 0.32, 0.02), FL.maderaD, { sinTinta: true }); p.position.set(a * 0.14, 0.16, b * 0.08); g.add(p); });
      const libro = K.malla(K.caja(0.14, 0.015, 0.1), '#e8dcc0', { grosor: 0.001 }); libro.position.set(-0.04, 0.345, 0.02); libro.rotation.y = 0.3; g.add(libro);
      const lamp = K.malla(K.esfera(0.03, 0.5), '#ffcf7a', { sinTinta: true, sombra: false, emissive: '#ff9a4a', emissiveIntensity: 1.3 }); lamp.position.set(0.1, 0.38, -0.03); g.add(lamp);
      const ch = SE.chispitas(6, 0.22, 0.5); ch.position.set(x, y0 + 0.05, z); dyn.add(ch);
      const luzS = new THREE.PointLight('#ffb35c', 0, 2.4, 1.6); luzS.position.set(x, y0 + 0.5, z); raiz.add(luzS);
      const ficino = persona({ ...PZ.FICINO }, { pose: 'leer' }), cosimo = persona({ ...PZ.COSIMO }, { pose: 'sentado' });
      const p0 = new THREE.Vector3(-0.3, 0, 0.05).applyAxisAngle(new THREE.Vector3(0, 1, 0), 0.4), p1 = new THREE.Vector3(0.32, 0, 0.12).applyAxisAngle(new THREE.Vector3(0, 1, 0), 0.4);
      return (t, dt, luz, on) => {
        const ve = on && luz < 0.4 && estacion().i === 3;
        g.visible = ve; ch.visible = ve && !secretoHallado('ficino');
        if (ver(ficino, ve)) { ubicar(ficino, x + p0.x, z + p0.z, { x: x + p1.x, y: z + p1.z }, y0); animar(ficino, t, dt); }
        if (ver(cosimo, ve)) { ubicar(cosimo, x + p1.x, z + p1.z, { x: x + p0.x, y: z + p0.z }, y0); animar(cosimo, t, dt); }
        luzS.intensity = ve ? 1.1 + 0.2 * Math.sin(t * 5) : 0; lamp.scale.setScalar(1 + 0.12 * Math.sin(t * 7));
        if (!ve) return;
        ch.userData.titilar(t);
        secretoALaVista('ficino'); tocable(x, z, { k: 'secreto', id: 'ficino', x, y: z }, { rx: 26, ry: 18, dy: 14 });
      };
    })();

    /* ---------- la bola de Verrocchio: al cerrar la época, la grúa la sube a la linterna ---------- */
    let tBola = null;
    const animarBola = heroe.userData.animar;

    /* ---------- cada cuadro ---------- */
    function sincronizar(t, dt) {
      const e16 = S.era === 16, luz = luzDia(), noche = nocheCasa(), deNoche = noche > 0.5, oscuro = luz < 0.5;
      vestir();
      const lk = Math.max(0, Math.min(1, (0.55 - luz) / 0.25));
      luciernagas.userData.k = estacion().i === 1 ? lk * lk * (3 - 2 * lk) * 0.3 : 0; luciernagas.visible = luciernagas.userData.k > 0.01;

      // --- las ranuras de los saberes: cada una con sus etapas (florencia/piezas.js) ---
      for (const [id, i] of Object.entries(SABER_DE)) ranura(id, tiene(i) ? llave(i) : null, () => oficio(i, () => PIEZA(i).crear(K, niv(i))));
      const clave = mo.claveRanuras() + '|' + S.docentes + '|' + (e16 ? estadoPensador('vittorino') : 0) + '|' + !!vCamino;
      if (clave !== claveObst) { claveObst = clave; rehacerPaso(); }
      mo.animarRanuras(t, dt);

      // --- los tocables: las piezas y el mundo ---
      for (const r of Object.values(ranuras)) if (r.P && r.P.toc) for (const q of r.P.toc) tocP(q.x, q.y, { k: q.k }, q.p);
      tocable(L.HEROE.x, L.HEROE.y - 2.4, { k: 'duomoFl' }, { rx: 70, ry: 40, dy: 120 });
      tocable(L.HEROE.x + 1.15, L.HEROE.y + 1.4, { k: 'campanileFl' }, { rx: 22, ry: 16, dy: 110 });
      tocable(L.HEROE.x, L.HEROE.y + 3.5, { k: 'battisteroFl' }, { rx: 34, ry: 20, dy: 30 });
      tocable(L.PUENTE.x, L.PUENTE.y, { k: 'puenteFl' }, { rx: 40, ry: 26, dy: 18 });
      tocable(L.PLAZA.x, L.PLAZA.y, { k: 'orsanmicheleFl' }, { rx: 44, ry: 28, dy: 60 });
      tocable(6.4, 15.6, { k: 'arnoFl' }, { rx: 30, ry: 12, dy: 0 });
      tocable(17.6, 13.8, { k: 'colinasFl' }, { rx: 30, ry: 18, dy: 10 });
      for (const c of casas.userData.puestas) if (c.ficha) tocable(c.x, c.z, { k: c.ficha }, { rx: 26, ry: 18, dy: 22 });

      // --- el Arno: el navicello baja con la corriente, pasa bajo el puente y vuelve a entrar arriba ---
      uBarca = (uBarca + dt * 0.1) % L.LARGO_ARNO;
      const qb = L.enEje(uBarca), yAgua = agua.rio.position.y, lado = 0.2 * qb.ancho;
      barca.position.set(qb.x - qb.tz * lado, yAgua + 0.01 + 0.006 * Math.sin(t * 1.2), qb.z + qb.tx * lado); barca.rotation.y = Math.atan2(qb.tz, -qb.tx);
      const bordes = Math.min(1, uBarca / 0.6, (L.LARGO_ARNO - uBarca) / 0.6), bajoPuente = Math.abs(uBarca - uPuente) < 0.5;
      if (e16) { barca.visible = true; opacidad(barca, Math.max(0, bordes)); barquero.obj.scale.setScalar(bajoPuente ? 0.62 : 0.7); animar(barquero, t, dt); } else barca.visible = false;

      // --- el retablo: los aprendices y el maestro ---
      const rt = retablo(t, dt, e16, deNoche);
      const pintaM = rt.partes.find(p => p.quien === 'm' && !p.lista);
      if (ver(guias[0], !!(e16 && rt.pu && bottegaFl() && !deNoche))) {   // !!: three.js solo esconde con false (con undefined, el maestro quedaba en el origen, sobre la cúpula)
        const retoca = rt.partes.find(p => p.quien != null && p.quien !== 'm' && !p.lista && p.modo === 'borde');
        const s = pintaM ? rt.pu[pintaM.k] : retoca && rt.pu[retoca.k] ? { ...rt.pu[retoca.k], x: rt.pu[retoca.k].x + 0.35, y: rt.pu[retoca.k].y + 0.25 } : rt.pu.figura;
        if (s) { ubicar(guias[0], s.x, s.y, s.mira || { x: L.ANCLA_BOTTEGA.x, y: L.ANCLA_BOTTEGA.y - 1 }, (pintaM && s.h) || 0); guias[0].e.pose = pintaM ? 'pintar' : 'narrar'; animar(guias[0], t, dt); tocP(s.x, s.y, { k: 'docente', i: 0 }, guias[0]); }
      }
      // --- los otros maestros, cada uno con su saber dominado (de noche, a casa) ---
      guias.forEach((p, i) => {
        if (!i) return;
        const k = MAESTRO_EN[i], s = SI[k], on = e16 && s && tiene(SABER_DE[k]) && fase(SABER_DE[k]) === 'meseta' && !deNoche;
        if (!ver(p, !!on)) return;
        ubicar(p, s.x, s.y, s.mira || { x: s.x + 1, y: s.y + 1 }); p.e.pose = 'narrar'; animar(p, t, dt); tocP(s.x, s.y, { k: 'docente', i }, p);
      });
      talleresVer(t, dt, e16, deNoche);
      const esperan = e16 && bottegaFl() ? partesEsperan() : 0;
      anilloBottega.visible = esperan > 0 && !deNoche; if (anilloBottega.visible) anilloBottega.userData.latir(t);

      // --- la bola: al cerrar la época, la grúa la sube (una vez); antes espera abajo, en la plataforma ---
      if (animarBola) {
        if (e16 && S.ganadoFl && tBola === null) tBola = nacimientosVivos ? t : t - 30;
        animarBola(tBola === null ? 0 : Math.min(19.5, t - tBola));
      }
      const mirando = tBola !== null && t - tBola < 22 && !deNoche;

      // --- la gente de la ciudad: pasea de día; algunos se sientan con Vittorino y en la escuela de ábaco; cuando sube la bola, todos a la plaza ---
      const vis = deNoche ? 0 : Math.min(S.alumnos, NVIS.paseo), plan = [], planM = [];
      corros.forEach((sitios, c) => { if (c === 0 && !(e16 && estadoPensador('vittorino') === 2)) return; if (c === 1 && !(tiene(95) && fase(95) === 'meseta')) return; for (const s of sitios.slice(0, 4)) { if (plan.length >= vis) break; plan.push(s); planM.push(c); } });
      paseo.paso(t, dt, vis, { asiento: deNoche ? () => null : mirando ? i => plazaSitios[i] || null : i => plan[i] || null, mira: { x: L.LUGAR_VITTORINO.x, y: L.LUGAR_VITTORINO.y } }, a => ({ k: 'alumno', i: a.i + 3, con: planM[a.i] === 0 ? 'Vittorino da Feltre' : planM[a.i] === 1 ? LEX().nombres[5] : undefined }));
      for (const a of paseo.lista) if (a.p.obj.visible) a.p.obj.position.y += V.alturaPaso(a.p.obj.position.x, a.p.obj.position.z);   // sobre el puente, en la calle; en la colina, en su ladera

      // --- Plautilla: mira la bottega desde afuera (a ellas no las recibía ninguna) ---
      if (ver(plautilla, e16 && !deNoche && bottegaFl())) {
        ubicar(plautilla, PLAUTILLA_EN.x, PLAUTILLA_EN.y, { x: L.ANCLA_BOTTEGA.x, y: L.ANCLA_BOTTEGA.y }); plautilla.e.pose = 'quieto'; animar(plautilla, t, dt);
        tocP(PLAUTILLA_EN.x, PLAUTILLA_EN.y, { k: 'bottegaFl' }, plautilla);
      }

      // --- Vittorino: llega por la calle del norte, espera en la cabeza del puente y, recibido, cruza y enseña junto a los studia ---
      const estV = e16 ? estadoPensador('vittorino') : 0;
      if (estV === 1 && vAntes !== 1) vT0 = vAntes === -1 || !nacimientosVivos ? t - 99 : t;
      if (estV === 2 && vAntes === 1 && nacimientosVivos) vCamino = { cola: mo.caminos.ruta({ x: L.ESPERA_VITTORINO.x, z: L.ESPERA_VITTORINO.y }, { x: L.LUGAR_VITTORINO.x, z: L.LUGAR_VITTORINO.y }), x: L.ESPERA_VITTORINO.x, z: L.ESPERA_VITTORINO.y };
      vAntes = estV;
      const uV = Math.min(1, (t - vT0) / 6), kV = smooth(uV);
      if (ver(vit, e16 && estV >= 1)) {
        let px, pz, anda = false, mira, h = 0;
        if (estV === 1) { px = ENTRADA_VITTORINO.x + (L.ESPERA_VITTORINO.x - ENTRADA_VITTORINO.x) * kV; pz = ENTRADA_VITTORINO.y + (L.ESPERA_VITTORINO.y - ENTRADA_VITTORINO.y) * kV; anda = uV < 1; mira = anda ? { x: px, y: pz + 1 } : { x: px + 0.7, y: pz + 0.7 }; opacidad(vit.obj, Math.min(1, uV * 3)); }
        else {
          px = L.LUGAR_VITTORINO.x; pz = L.LUGAR_VITTORINO.y; mira = { x: px + 0.8, y: pz + 1 }; h = V.alturaPaso(px, pz);
          if (vCamino) {
            const c = vCamino, d = c.cola[0];
            if (!d) vCamino = null;
            else { const dx = d.x - c.x, dz = d.z - c.z, D = Math.hypot(dx, dz); if (D < 0.05) c.cola.shift(); else { const s = Math.min(D, 0.55 * dt); c.x += dx / D * s; c.z += dz / D * s; } px = c.x; pz = c.z; anda = true; mira = { x: px + dx, y: pz + dz }; h = V.alturaPaso(px, pz); }
          }
        }
        ubicar(vit, px, pz, mira, h); vit.e.pose = anda ? 'andar' : estV === 2 && !deNoche ? 'narrar' : 'quieto'; animar(vit, t, dt);
        tocP(px, pz, { k: 'pensador', id: 'vittorino' }, vit);
      }

      // --- la noche: la botica, la casa del orfebre, el puente y la loggia de la bottega (los que se quedan a terminar) ---
      const n1 = 1 - luz, carnaval = estacion().i === 3;
      luces.forEach((l, i) => { l.intensity = oscuro ? n1 * (i === 3 ? (retabloEnCurso() ? 2.4 : 0.8) : carnaval ? 2.4 : 1.8) * (0.9 + 0.1 * Math.sin(t * 7 + i)) : 0; });

      secretoHermes(t, dt, luz, e16);
      mo.luces(t);
      vivos.forEach(f => f(t, dt));
      return { luz, brasa: 0 };
    }

    /* ---------- el estado de cada saber y los globos: el pase 2D ---------- */
    const ALTO = { 93: 36, 94: 44, 95: 36, 96: 36, 97: 38, 98: 40 };
    const DONDE = { 93: PZ.ANCLAS.libro, 94: PZ.ANCLAS.bottega, 95: PZ.ANCLAS.abaco, 96: PZ.ANCLAS.perspectiva, 97: PZ.ANCLAS.studia, 98: PZ.ANCLAS.academia };
    function superponer(t) {
      for (const i of [93, 94, 95, 96, 97, 98]) { if (!tiene(i)) continue; const a = DONDE[i], p = P(a.x, a.y, ALTO[i]); estadoTec(i, { x: p.x, y: p.y }, t); }
      if (S.era !== 16) return;
      if (estadoPensador('vittorino') === 1 && VISITAS.vittorino && !vCamino) drawGlobo(L.ESPERA_VITTORINO.x, L.ESPERA_VITTORINO.y, t);
    }

    /* ---------- los rótulos de acción: lo que se toca en Florencia ---------- */
    function rotulos(ancla, t, tocarEn) {
      const e16 = S.era === 16, n = e16 && bottegaFl() ? partesEsperan() : 0;
      ancla('retablo', n > 0, 14.7, 16.3, 18, `el retablo · ${n} ${n === 1 ? 'parte espera' : 'partes esperan'}`, 'accion', () => abrirRetablo());
      // sin nada que repartir el rótulo no se va (juego de los agentes: «a veces desaparece»): muestra cómo va el encargo, y se toca igual
      const enc = e16 && bottegaFl() && n === 0 ? encargoFl() : null, hechas = enc ? enc.partes.filter(p => p.lista).length : 0;
      const av = enc ? enc.partes.reduce((a, p) => a + (p.lista ? 1 : p.quien != null ? p.t : 0), 0) / enc.partes.length : Math.min(1, (S.encT || 0) / (S.encSigFl ? ENCARGO_PAUSA_FL : 4));
      ancla('retablo-va', e16 && bottegaFl() && n === 0, 14.7, 16.3, 18, `<span>${enc ? `el retablo · ${hechas} de ${enc.partes.length} partes` : 'el retablo · ya viene un encargo'}</span><i style="--p:${(av * 100).toFixed(0)}%"></i>`, 'progreso', () => abrirRetablo());
      const estV = e16 ? estadoPensador('vittorino') : 0;
      ancla('recibir', estV === 1 && S.apr >= (VISITAS.vittorino?.costo || 0), L.ESPERA_VITTORINO.x, L.ESPERA_VITTORINO.y, 52, 'recibir a Vittorino', 'accion', () => tocarEn(L.ESPERA_VITTORINO.x, L.ESPERA_VITTORINO.y));
    }

    /* las caras de quienes firman la consejera en esta época */
    const caras = {
      'Plautilla Nelli': { ...PZ.PLAUTILLA },
      'Vittorino da Feltre': { ...PZ.VITTORINO },
    };
    return { quieto, nubes, sincronizar, superponer, rotulos, caras, aprendices: paseo, get corros() { return corros; }, get retabloVisibles() { return [...FIG.values()].filter(f => f.p.obj.visible).length; } };
  },
};
