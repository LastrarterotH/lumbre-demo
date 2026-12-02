/* ============================================================
   epocas/epoca18
   La Época 18 (New Lanark hacia 1816-1818; en el viaje va entre Yverdon y el futuro) sobre el motor 3D. Como las otras: aquí
   vive lo de ESTA época (quién está dónde, su año, su noche y sus rótulos); el cómo lo pone motor3d.js. El mundo vive en
   src/newlanark/. Las anclas de la lógica (la campana, la puerta de la hilandería, la explanada, la espera y el lugar de Owen,
   la ventana alta) son las del motor (09n-newlanark), espejadas en newlanark/lugares.js.
   LA COMPOSICIÓN (el tablero A de la hoja juego3d/bocetos/newlanark.html, «la escuela al frente», elegido por el trío el
   2026-11-16): al fondo, contra el Clyde, los cuatro molinos con sus ruedas (la pieza 105, que llega de a uno) y el canal; en la
   esquina el azud sobre Dundaff Linn y la compuerta, con Corra Linn de telón; al medio, el Institute (108) con su explanada;
   a la izquierda, Caithness Row con la Counting House y sus huertos; a la derecha, la casa de Owen.
   LA CAMPANA SE VE: cada niño de S.ninosNl es una persona. Al sonar la campana salen de las hileras y esperan junto a ella (el
   taco de cada uno encima, con el monitor silencioso); el rótulo abre #jornada. Al empezar la jornada caminan por el camino
   marcado: unos cruzan la pasarela hasta la puerta de la hilandería (y entran), otros bajan por el costado del Institute al
   portillo de la explanada y marchan detrás de la flauta; los párvulos, a su corro, a bailar. Durante el turno el tablero del
   monitor muestra el color de cada uno. Al tocar los molinos se abre el molino (la C de la fila 1): los que hoy fueron a hilar,
   en sus puestos, con la cara de su taco; al tocar el Institute, la sala de párvulos. EL SECRETO: de noche, en invierno, la
   ventana alta del Institute se enciende tenue; al tocarla se abre la sala de noche, y la flauta o el libro de Swedenborg lo
   hallan.
   ============================================================ */
import * as THREE from 'three';
import { fundir } from '../kit.js';
import * as M from '../mundo.js';
import * as V from '../newlanark/valle.js';
import * as PZ from '../newlanark/piezas.js';
import * as L from '../newlanark/lugares.js';
import { conActores } from '../piezas.js';
import { fase, tiene, niv, llave } from '../motor3d.js';
import { huellasDe } from '../caminos.js';

/* ---------- dónde está cada cosa ---------- */
const SI = PZ.SITIOS;
const PIEZA = i => PZ.PIEZAS.find(p => p.i === i);
/* la etapa que se arma de cada saber: la del motor (su nivel), salvo el Institute, que mientras se crea es la obra con su andamio y,
   aprendido, ya es el edificio entero (etapa 2); cada pulido suma lo suyo (3: el frontón y la explanada; 4: los bancos y los faroles
   de aceite; 5: los tilos jóvenes y la lámina grande junto a la puerta) */
const etapa = i => i === 108 ? (fase(i) === 'formando' ? 0 : Math.min(5, niv(i) + 2)) : niv(i);
const SABER_DE = { hilanderia: 105, monitor: 106, parvulos: 107, institute: 108, lancaster: 109, ley: 110 };
/* los maestros, cada uno con su saber dominado: el encargado a la puerta de la hilandería y el del monitor; el maestro de la
   flauta (un tejedor) en el corro de los párvulos; el del Institute en la escalinata; el monitor mayor ante el cartel de
   Lancaster; el inspector de la Ley de 1833 con su cartera */
const MAESTROS = [['hilanderia', PZ.ENCARGADO, 'senal'], ['monitor', { tipo: 'encargado', semilla: 5 }, 'leer'], ['parvulos', PZ.MAESTRO_FLAUTA, 'nlFlauta'], ['institute', { tipo: 'encargado', semilla: 8, vestir: { sombrero: null } }, 'narrar'], ['lancaster', { tipo: 'ninoEscuela', semilla: 61 }, 'senal'], ['ley', PZ.INSPECTOR, 'leer']];
const LUCES = [[L.COUNTING.x + 0.4, L.COUNTING.y + 0.5], [L.ESCUELA.x, L.ESCUELA.y + 0.2], [L.CAMPANA.x + 0.2, L.CAMPANA.y], [L.CASA_OWEN.x, L.CASA_OWEN.y + 0.7]];
const NVIS = 9;
const MOL = { esc: 0.5, x: 12.3, z: 3.0, y: 0.8 };            // el molino abierto (a 2,5 m por baldosa, a la mitad): sobre su losa, en el sitio de la fila
const SALA = { esc: 0.6, x: 10.2, z: 9.6 };                    // la sala de párvulos (a 1,9 m por baldosa), en el sitio del Institute
const TACO_IC = { blanco: '⬜', amarillo: '🟨', azul: '🟦', negro: '⬛' };
const TACO_COL = { blanco: '#f6f3ea', amarillo: '#e5c13d', azul: '#3d6aa8', negro: '#2b2827' };
const smooth = k => k * k * (3 - 2 * k);
const lerp = (a, b, k) => a + (b - a) * k;
const tReal = () => performance.now() / 1000;

/* ---------- los iconos que flotan sobre los niños (el taco) y los nombres del molino abierto ---------- */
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

export default {
  era: 18,
  nombre: 'New Lanark',
  piezas: PZ.PIEZAS,
  construir(mo) {
    const { K, raiz, dyn, vivos, ranura, ranuras, ubicar, ver, animar, opacidad, tocP } = mo;
    /* la gente de 1816: la escala de cada uno (los niños según su edad) y, junto a los molinos, algo más chica (encargo del historiador) */
    const persona = (op, extra, esc = 1) => { const p = mo.persona(PZ.opcionesJuegoNL(op), extra); p.base = p.obj.scale.x * esc; p.obj.scale.setScalar(p.base); return p; };
    const escalar = (p, x, z) => p.obj.scale.setScalar(p.base * PZ.escalaGente(x, z));
    mo.alturaLuces = (x, z) => V.alturaPaso(x, z);
    if (typeof FICHAS_FIJAS !== 'undefined' && typeof FICHA_VENTANA_NL !== 'undefined' && !FICHAS_FIJAS.ventanaNl) FICHAS_FIJAS.ventanaNl = FICHA_VENTANA_NL;
    const oficio = (i, f) => conActores(fase(i) === 'meseta', f);
    V.RESERVAS.length = 0; L.verificarEspejo();
    const R = V.RESERVAS;
    for (const [k, A] of Object.entries(PZ.ANCLAS)) R.push({ x: A.x, z: A.y, r: 0.85, pieza: k });
    for (const d of PZ.PIEZAS) { const P = d.crear(K, d.i === 108 ? 5 : 3); P.obj.position.set(P.ancla.x, 0, P.ancla.y); for (const h of huellasDe(P.obj, 0.05)) R.push({ ...h, futuro: true }); mo.liberar(P.obj); }
    const E = PZ.EXPLANADA; R.push({ x0: E.x0, x1: E.x1, z0: E.y0, z1: E.y1, futuro: true, explanada: true });
    for (let i = 0; i < L.RUMBO_ESC.length - 1; i++) { const [ax, az] = L.RUMBO_ESC[i], [bx, bz] = L.RUMBO_ESC[i + 1]; for (let f = 0; f <= 1; f += 0.25) R.push({ x: lerp(ax, bx, f), z: lerp(az, bz, f), r: 0.3, camino: true }); }

    /* ---------- el valle: lo quieto se funde; el suelo se repinta con el año ---------- */
    const quieto = new THREE.Group();
    const aldea = V.aldea(K); for (const c of aldea.puestas) R.push({ ...c, casa: true });
    const suelo = V.suelo(K);
    const veg = V.vegetacion(K, (x, z, r) => !V.reservado(x, z, r) && !V.enPatio(x, z) && !V.enLade(x, z));
    const ARB = veg.puestos;
    quieto.add(V.losa(K), V.fila(K, vivos), aldea.g, veg.g, V.rio(K, vivos), V.caminoMarcado(K));
    fundir(K, quieto);
    const tapas = V.tapasFosos(K); fundir(K, tapas, 0.01);
    raiz.add(suelo, quieto, tapas);
    const nubes = M.nubes(K, vivos); raiz.add(nubes.g);
    const luciernagas = M.luciernagas(vivos); raiz.add(luciernagas);
    const luces = LUCES.map(([x, z]) => { const l = new THREE.PointLight('#ffb35c', 0, 3.2, 1.6); l.position.set(x, 0.8, z); raiz.add(l); return l; });

    /* ---------- LA CAMPANA: el campanario de dos postes en la calle del canal, con su campana de bronce y la cuerda ---------- */
    const campana = (() => {
      const g = new THREE.Group(), o = { grosor: 0.0015 }, m = (geo, c, x, y, z, op = o) => { const q = K.malla(geo, c, op); q.position.set(x, y, z); g.add(q); return q; };
      [-0.16, 0.16].forEach(x => m(K.caja(0.05, 0.78, 0.05), '#634329', x, 0.39, 0));
      m(K.caja(0.42, 0.05, 0.07), '#94683f', 0, 0.79, 0); const tj = m(K.caja(0.46, 0.025, 0.14), '#525a63', 0, 0.84, 0); tj.rotation.z = 0;
      const bal = new THREE.Group(); bal.position.set(0, 0.76, 0); g.add(bal);
      const cb = K.malla(K.cono(0.085, 0.13, 10), '#b0883e', { grosor: 0.002 }); cb.position.y = -0.07; bal.add(cb);
      const bo = K.malla(K.cilindro(0.09, 0.09, 0.02, 10), '#8e6a2c', { sinTinta: true }); bo.position.y = -0.135; bal.add(bo);
      const ba = K.malla(K.esfera(0.018, 0.4), '#46433f', { sinTinta: true }); ba.position.y = -0.15; bal.add(ba);
      const cu = K.malla(K.cilindro(0.005, 0.005, 0.5, 4), '#d9cfb8', { sinTinta: true }); cu.position.set(0.04, -0.38, 0); bal.add(cu);
      g.position.set(L.CAMPANA.x, V.alturaPaso(L.CAMPANA.x, L.CAMPANA.y), L.CAMPANA.y - 0.18); g.rotation.y = 0.15; g.userData.vivo = true; dyn.add(g);
      R.push({ x: L.CAMPANA.x, z: L.CAMPANA.y - 0.18, r: 0.2, bloquea: true });
      let t0 = -99;
      return { tocar: t => { t0 = t; }, paso: t => { const k = t - t0; bal.rotation.z = k >= 0 && k < 4 ? Math.sin(k * 9) * 0.5 * (1 - k / 4) : 0; } };
    })();

    /* ---------- los que siempre están ---------- */
    const guias = MAESTROS.map(([k, op, pose]) => ({ k, pose, p: persona({ ...op }, { pose }, k === 'lancaster' ? 0.88 : 1) }));
    const flautaDe = p => { if (!p.cabeza) return; const f = new THREE.Group(), tubo = K.malla(K.cilindro(0.02, 0.018, 0.34, 6), '#e2bb7c', { grosor: 0.005 }); tubo.rotation.z = Math.PI / 2; f.add(tubo); f.position.set(-0.1, -0.1, 0.21); f.rotation.set(0, 0.3, -0.18); p.cabeza.add(f); };
    flautaDe(guias[2].p);
    const lider = persona({ ...PZ.MAESTRO_FLAUTA, semilla: 9 }, { pose: 'nlFlautaAndar' }); flautaDe(lider);   // el que lleva la marcha en la explanada
    const owen = persona({ ...PZ.OWEN }, { pose: 'quieto' });
    const anne = persona({ ...PZ.ANNE }, { pose: 'quieto' });
    const cajero = persona({ tipo: 'encargado', semilla: 4 }, { pose: 'leer' });
    const cola = [0, 1, 2, 3].map(i => persona(i % 2 ? PZ.obrera(12 + i) : PZ.obrero(11 + i), { pose: 'quieto' }));
    const paseo = mo.paseantes(NVIS, { opciones: i => PZ.opcionesJuegoNL(i % 3 === 1 ? PZ.obrera(30 + i) : i % 3 === 2 ? PZ.obrero(40 + i) : PZ.obrera(50 + i, { chal: null })), inicio: i => ({ x: 6.3 + (i % 3) * 0.5, z: 7.0 + Math.floor(i / 3) * 0.5 }), semilla: 1816 });

    /* ---------- por dónde se camina: el patio, la pasarela, las calles y el prado; el agua, los molinos, las casas y las piezas no ---------- */
    let claveObst = '', esperaSpots = [], corroPar = [], corroEsc = [], parSpots = [];
    function rehacerPaso() {
      const RECTS = R.filter(r => r.x0 !== undefined && !r.futuro && !r.huerto && !r.jardin);
      const circulos = [...R.filter(r => r.r && r.bloquea).map(r => ({ x: r.x, z: r.z, r: r.r })), ...ARB.map(a => ({ x: a.x, z: a.z, r: a.r }))];
      mo.rehacerCaminos({ circulos, bloquea: (x, z) => !V.pisable(x, z) || RECTS.some(r => x > r.x0 && x < r.x1 && z > r.z0 && z < r.z1) });
      paseo.rehacer();
      const usados = [];
      esperaSpots = buscarAsientos({ x: L.CAMPANA.x + 0.1, y: L.CAMPANA.y + 0.15 }, 9, usados, 0.42, Math.PI * 0.35);
      const C = SI.corro; parSpots = [...Array(6)].map((_, i) => { const a = i / 6 * Math.PI * 2; return { x: C.x + Math.sin(a) * 0.36, z: C.y + Math.cos(a) * 0.36, mira: { x: C.x, y: C.y } }; });
      const ex = tiene(108) && etapa(108) >= 3;
      const cE = ex ? { x: E.c.x, y: E.c.y + 0.1 } : tiene(108) ? { x: L.ESCUELA.x, y: L.ESCUELA.y + 0.75 } : { x: E.c.x, y: E.c.y };
      corroEsc = [...Array(9)].map((_, i) => { const a = -Math.PI * 0.85 + i / 8 * Math.PI * 1.7, r = 0.5 + (i % 2) * 0.22; return { x: cE.x + Math.sin(a) * r, z: cE.y + Math.cos(a) * r * 0.75, mira: { x: cE.x, y: cE.y - 0.15 } }; });
      corroPar = parSpots;
      for (const f of FIG.values()) f.clave = null;
    }
    const ocupadoSitio = (x, z) => R.some(r => !r.pieza && !r.futuro && !r.camino && (r.r ? Math.hypot(x - r.x, z - r.z) < r.r + 0.03 : x > r.x0 - 0.03 && x < r.x1 + 0.03 && z > r.z0 - 0.03 && z < r.z1 + 0.03));
    function buscarAsientos(m, cupo, usados, r0 = 0.5, a0 = Math.PI / 4) {
      const cand = [];
      for (const r of [r0, r0 + 0.28, r0 + 0.56, r0 + 0.84]) for (let k = 0; k < 20; k++) { const a = a0 + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * (0.36 / r); cand.push({ x: m.x + Math.sin(a) * r, z: m.y + Math.cos(a) * r, d: Math.ceil(k / 2) * 0.36 + r * 2.2 }); }
      cand.sort((u, v) => u.d - v.d);
      const lista = [];
      for (const c of cand) {
        if (lista.length >= cupo) break;
        if (![[0, 0], [0.12, 0], [-0.12, 0], [0, 0.12], [0, -0.12]].every(([a, b]) => mo.caminos.libre(c.x + a, c.z + b)) || ocupadoSitio(c.x, c.z)) continue;
        if (usados.some(u => Math.hypot(u.x - c.x, u.z - c.z) < 0.26)) continue;
        const q = { x: c.x, z: c.z, mira: { x: L.CAMPANA.x, y: L.CAMPANA.y - 0.2 } }; lista.push(q); usados.push(q);
      }
      return lista;
    }

    /* ---------- LOS NIÑOS DE LA ALDEA: una persona por cada niño de S.ninosNl ---------- */
    const FIG = new Map();
    const escEdad = e => 0.76 + Math.min(8, Math.max(0, e - 5)) * 0.025;
    const hogar = n => { const h = L.HOGARES[n.k % L.HOGARES.length]; return { x: h[0] + 0.35, z: h[1] + 0.1 }; };
    const figura = (n, x, z, alfa) => {
      const p = persona(n.nina ? PZ.nina(n.k * 7 + 3) : PZ.nino(n.k * 7 + 3), { pose: 'quieto' }, escEdad(n.e));
      p.obj.position.set(x, V.alturaPaso(x, z), z); opacidad(p.obj, alfa);
      const ico = sprite(texIcono('⬜'), 0.2, 0.95); p.obj.add(ico);
      const f = { k: n.k, n, p, x, z, cola: [], alfa, clave: null, vel: 0.6 + (n.k % 4) * 0.05, dentro: false, modo: null, ico, taco: null, marcha: false };
      FIG.set(n.k, f); return f;
    };
    const quitar = f => { f.ico.material.dispose(); dyn.remove(f.p.obj); mo.liberar(f.p.obj); FIG.delete(f.k); };
    const rutaA = (o, s) => { const r = mo.caminos.ruta(o, s), u = r[r.length - 1]; if (!u || Math.hypot(u.x - s.x, u.z - s.z) > 0.05) r.push({ x: s.x, z: s.z }); return r; };
    const pl = lista => lista.map(([x, z]) => ({ x, z }));
    function caminar(f, dt) {
      if (!f.cola.length) return false;
      const d = f.cola[0], dx = d.x - f.x, dz = d.z - f.z, D = Math.hypot(dx, dz);
      if (D < 0.04) { f.cola.shift(); return f.cola.length > 0; }
      const s = Math.min(D, f.vel * dt); f.x += dx / D * s; f.z += dz / D * s;
      let da = Math.atan2(dx, dz) - f.p.obj.rotation.y; da = Math.atan2(Math.sin(da), Math.cos(da)); f.p.obj.rotation.y += da * Math.min(1, dt * 8);
      f.p.obj.position.set(f.x, V.alturaPaso(f.x, f.z), f.z);
      return true;
    }
    /* la marcha: el óvalo de la explanada (SITIOS.marcha) recorrido detrás del maestro de la flauta, de dos en dos */
    const MA = SI.marcha, PER = 2 * Math.PI * Math.sqrt((MA.ax * MA.ax + MA.ay * MA.ay) / 2);
    const enOvalo = (t, paso, lado) => { const ph = (t * 0.42 - paso) / PER * 2 * Math.PI, lx = MA.ax * Math.cos(ph), lz = MA.ay * Math.sin(ph), tx = -MA.ax * Math.sin(ph), tz = MA.ay * Math.cos(ph), tl = Math.hypot(tx, tz); return { x: MA.x + lx + tz / tl * lado, z: MA.y + lz - tx / tl * lado, rot: Math.atan2(tx, tz) }; };
    let enMarcha = 0;
    /* adónde va cada niño ahora: { modo, x, z, mira, pose } o null (en casa) */
    function destino(n, i, fase_, deNoche, iEsc, iPar) {
      if (fase_ === 'campana') { const s = esperaSpots[i % Math.max(1, esperaSpots.length)]; return s ? { modo: 'espera', x: s.x, z: s.z, mira: s.mira, pose: 'quieto' } : null; }
      if (fase_ !== 'turno' || deNoche) return null;
      const d = n.hoy || destinoNl(n);
      if (d === 'hil') return { modo: 'hil' };
      if (d === 'par') { const s = corroPar[iPar % corroPar.length]; return s ? { modo: 'par', x: s.x, z: s.z, mira: s.mira, pose: 'nlPalmas' } : null; }
      const ex = tiene(108) && etapa(108) >= 3;
      if (ex) return { modo: 'marcha', i: iEsc };
      const s = corroEsc[iEsc % corroEsc.length]; return s ? { modo: 'esc', x: s.x, z: s.z, mira: s.mira, pose: 'suelo' } : null;
    }
    function ninos(t, dt, e18, deNoche, ninosHoy) {
      const vivosK = new Set(), J = e18 ? S.jornadaNl : null, fz = J ? J.fase : null;
      let iEsc = 0, iPar = 0; enMarcha = 0;
      ninosHoy.forEach((n, i) => {
        vivosK.add(n.k);
        const des = destino(n, i, fz, deNoche, (n.hoy || destinoNl(n)) === 'esc' ? iEsc++ : 0, (n.hoy || destinoNl(n)) === 'par' ? iPar++ : 0);
        let f = FIG.get(n.k);
        if (!f) {
          const h = hogar(n);
          if (nacimientosVivos && des) { f = figura(n, h.x, h.z, 0); }                // sale de su casa en la hilera
          else if (des && des.x !== undefined) f = figura(n, des.x, des.z, 1);
          else f = figura(n, h.x, h.z, 0);
        }
        f.n = n;
        const modo = des ? des.modo : 'casa', clave = des ? modo + (des.x !== undefined ? des.x.toFixed(2) + ',' + des.z.toFixed(2) : des.i ?? '') : 'casa';
        if (clave !== f.clave) {
          f.clave = clave; f.modo = modo; f.marcha = false;
          const desde = f.dentro ? { x: L.RUMBO_HIL[L.RUMBO_HIL.length - 1][0], z: L.RUMBO_HIL[L.RUMBO_HIL.length - 1][1] } : { x: f.x, z: f.z };
          if (f.dentro) { f.x = desde.x; f.z = desde.z; f.cola = pl(L.RUMBO_HIL.slice().reverse().slice(1, 4)); f.dentro = false; }   // sale por la pasarela
          else f.cola = [];
          const ult = f.cola.length ? f.cola[f.cola.length - 1] : desde;
          if (modo === 'hil') f.cola.push(...rutaA(ult, { x: L.RUMBO_HIL[2][0], z: L.RUMBO_HIL[2][1] }), ...pl(L.RUMBO_HIL.slice(3)));
          else if (modo === 'marcha' || modo === 'esc') {
            const lejos = Math.hypot(ult.x - L.CAMPANA.x, ult.z - L.CAMPANA.y) < 1.3;
            if (lejos) f.cola.push(...pl(L.RUMBO_ESC.slice(1)), { x: L.PORTILLO.x + 0.6, z: L.PORTILLO.y + 0.1 });   // el camino marcado, hasta el portillo
            if (modo === 'esc') f.cola.push(...rutaA(f.cola.length ? f.cola[f.cola.length - 1] : ult, des));
          } else if (modo === 'casa') { const h = hogar(n); f.cola.push(...rutaA(ult, h)); }
          else f.cola.push(...rutaA(ult, des));
          if (f.alfa < 0.3 && modo !== 'casa' && !f.cola.length) { f.x = des.x ?? f.x; f.z = des.z ?? f.z; }
        }
        /* la marcha: va detrás del maestro, a su lugar en el óvalo */
        let pose = 'quieto', mira = des && des.mira, andando = false;
        if (modo === 'marcha' && salaAbierta) { ver(f.p, false); f.ico.visible = false; return; }   // la sala de párvulos ocupa el sitio del Institute y su explanada: la marcha sigue adentro
        if (modo === 'marcha') {
          enMarcha++;
          const q = enOvalo(t, 0.75 + Math.floor(des.i / 2) * 0.5, des.i % 2 ? 0.17 : -0.17);
          if (!f.marcha && !f.cola.length) { const D = Math.hypot(q.x - f.x, q.z - f.z); if (D < 0.18) f.marcha = true; else { f.cola = [{ x: q.x, z: q.z }]; } }
          if (f.marcha) { f.x = q.x; f.z = q.z; f.p.obj.position.set(f.x, V.alturaPaso(f.x, f.z), f.z); f.p.obj.rotation.y = q.rot; pose = 'andar'; andando = true; }
          else if (f.cola.length === 1 && f.cola[0] && Math.hypot(f.cola[0].x - q.x, f.cola[0].z - q.z) > 0.01 && Math.hypot(f.x - E.c.x, f.z - E.c.y) < 2.6) f.cola[0] = { x: q.x, z: q.z };
        }
        if (!f.marcha) { andando = caminar(f, dt); if (andando) pose = 'andar'; }
        /* la hilandería: al llegar a la puerta entra (se desvanece); en casa también */
        const llego = !f.cola.length && !andando;
        if ((modo === 'hil' && llego) || (modo === 'casa' && llego)) { f.alfa = Math.max(0, f.alfa - dt * 1.5); if (f.alfa <= 0) { f.dentro = modo === 'hil'; ver(f.p, false); f.ico.visible = false; return; } }
        else { f.alfa = Math.min(1, f.alfa + dt * 1.2); if (modo !== 'hil' && modo !== 'casa') f.dentro = false; }
        ver(f.p, true); opacidad(f.p.obj, f.alfa);
        if (!andando && des && des.pose) { pose = des.pose; if (mira) f.p.obj.rotation.y = Math.atan2(mira.x - f.x, mira.y - f.z); f.p.obj.position.set(f.x, V.alturaPaso(f.x, f.z), f.z); }
        if (modo === 'par' && !andando) pose = (Math.floor(t * 0.5 + n.k) % 3) ? 'nlPalmas' : 'bailar';
        f.p.e.pose = pose; escalar(f.p, f.x, f.z);
        /* el taco sobre su cabeza mientras espera (con el monitor silencioso): el color de cuántos días seguidos lleva */
        const taco = modo === 'espera' && monitorNl() && n.taco ? n.taco : null;
        if (taco !== f.taco) { f.taco = taco; if (taco) { f.ico.material.map = texIcono(TACO_IC[taco]); f.ico.material.needsUpdate = true; } }
        f.ico.visible = !!taco && f.alfa > 0.5;
        animar(f.p, t, dt);
        if (f.alfa > 0.5 && modo === 'espera') tocP(f.x, f.z, { k: 'campanaNl' }, f.p);
      });
      for (const f of [...FIG.values()]) if (!vivosK.has(f.k)) quitar(f);
    }

    /* ---------- EL MOLINO ABIERTO (la C de la fila 1): se arma la primera vez que se tocan los molinos ---------- */
    const VIS0 = new WeakMap();
    function ocultar(g, v) {
      if (!g || (g.visible === v && VIS0.has(g))) return;
      g.visible = v; g.traverse(o => { if (!o.isMesh) return; if (!VIS0.has(o)) VIS0.set(o, o.visible); o.visible = v && VIS0.get(o); });
      VIS0.set(g, true);
    }
    let molino = null, molinoHasta = -1, molinoAbierto = false, firmaMol = '';
    function armarMolino() {
      molino = PZ.molinoAbierto(K); molino.scale.setScalar(MOL.esc); molino.position.set(MOL.x, MOL.y, MOL.z); raiz.add(molino);
      molino.userData.nombres = molino.userData.ninos.map(o => { const s = sprite(texPalabra('·', '#d69a2a'), 0.6, 1.3); o.add(s); return s; });
      ocultar(molino, false);
    }
    function molinoVer(t, dt, abre, hoyHil) {
      if (abre && !molino) armarMolino();
      if (!molino) return;
      if (abre && !molinoAbierto) { window.__focoNl = { t: tReal(), x: MOL.x - 1.6, y: MOL.z + 1.6 }; molinoHasta = Math.max(molinoHasta, tReal() + 12); if (typeof ocultarFicha === 'function' && String(typeof fichaActiva !== 'undefined' && fichaActiva).startsWith('molinosNl')) ocultarFicha(); }
      ocultar(molino, abre); molinoAbierto = abre;
      const P = ranuras.hilanderia && ranuras.hilanderia.P; if (P) ocultar(P.obj, !abre);
      if (!abre) { firmaMol = ''; return; }
      /* los que hoy fueron a hilar, en sus puestos, con la cara de su taco (los demás puestos quedan vacíos) */
      const firma = hoyHil.map(n => n.n + (n.taco || '')).join('|');
      if (firma !== firmaMol) {
        firmaMol = firma;
        molino.userData.ninos.forEach((o, i) => {
          const n = hoyHil[i], pu = molino.userData.puestos[i];
          o.visible = !!n; o.traverse(q => { if (q.isMesh) q.visible = !!n; });
          const sp = molino.userData.nombres[i]; sp.visible = !!n;
          if (n) { sp.material.map = texPalabra(n.n, TACO_COL[n.taco || 'blanco'] === '#f6f3ea' ? '#d69a2a' : TACO_COL[n.taco || 'blanco']); sp.material.needsUpdate = true; sp.scale.set(0.6 * sp.material.map.userData.a, 0.6, 1); }
          if (pu && pu.monitor) { pu.monitor.cara(n ? (n.taco || 'blanco') : 'blanco'); pu.monitor.obj.visible = true; }
        });
      }
      molino.userData.anim(t, dt);
    }

    /* ---------- LA SALA DE PÁRVULOS (la C de la fila 3): de día con sus corros; de noche de invierno, vacía, con la flauta y el libro ---------- */
    let salaDia = null, salaNoche = null, salaHasta = -1, salaNocheAbierta = false, salaHallada = -1, salaAbierta = false, salaEsNoche = false;
    const armarSala = noche => {
      const s = PZ.salaParvulos(K, { noche, oscurecer: false }); s.scale.setScalar(SALA.esc); s.position.set(SALA.x, 0.004, SALA.z);
      if (s.children[1]) s.children[1].visible = false;                 // el prado (o la nieve) de alrededor de la maqueta: afuera ya está el del valle
      if (noche && s.userData.flauta) { const l = new THREE.PointLight('#ffc070', 1.5, 1.35, 1.5); l.position.copy(s.userData.flauta).add(new THREE.Vector3(0.1, 1.2, 0.5)); s.add(l); }   // la luz dorada de la ventana alta sobre el banco
      if (noche) {   // la flauta y el libro, con un brillo propio tenue (la luz de la ventana que los toca), para que se encuentren en el banco
        const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 2, 32, 32, 31);
        gr.addColorStop(0, 'rgba(255,236,190,1)'); gr.addColorStop(0.45, 'rgba(255,214,140,.45)'); gr.addColorStop(1, 'rgba(255,200,120,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
        const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
        s.userData.halos = [s.userData.flauta, s.userData.libro].filter(Boolean).map((v, i) => { const h = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, opacity: 0.5 })); h.position.copy(v).add(new THREE.Vector3(0, 0.12, 0)); h.scale.setScalar(i ? 0.95 : 1.15); h.renderOrder = 9; h.userData.vivo = true; s.add(h); return h; });
      }
      raiz.add(s); ocultar(s, false); return s;
    };
    const enSala = v => v && new THREE.Vector3(SALA.x + v.x * SALA.esc, v.y * SALA.esc, SALA.z + v.z * SALA.esc);
    function salaVer(t, dt, abreDia, abreNoche) {
      if (abreDia && !salaDia) salaDia = armarSala(false);
      if (abreNoche && !salaNoche) salaNoche = armarSala(true);
      if (salaDia) ocultar(salaDia, abreDia && !abreNoche);
      if (salaNoche) ocultar(salaNoche, abreNoche);
      if ((abreDia || abreNoche) && (!salaAbierta || abreNoche !== salaEsNoche)) window.__focoNl = abreNoche ? { t: tReal(), x: 10.72, y: 8.62, zoom: 3.9, mientras: () => salaNocheAbierta } : { t: tReal(), x: SALA.x, y: SALA.z + 0.3 };
      salaAbierta = abreDia || abreNoche; salaEsNoche = abreNoche;
      const P = ranuras.institute && ranuras.institute.P; if (P) ocultar(P.obj, !salaAbierta);
      const s = abreNoche ? salaNoche : abreDia ? salaDia : null;
      if (s) s.userData.anim(t, dt);
      if (s && s.userData.halos) s.userData.halos.forEach((h, i) => { h.material.opacity = 0.34 + 0.14 * Math.sin(t * 1.3 + i * 1.7); });
      if (abreNoche && salaNoche) {   // la flauta y el libro, bajo la luz: tocarlos halla el secreto
        for (const v of [salaNoche.userData.flauta, salaNoche.userData.libro]) { const w = enSala(v); if (w) tocable(w.x, w.z, { k: 'secreto', id: 'swedenborg', x: w.x, y: w.z }, { rx: 26, ry: 22, dy: w.y * 52 }); }
      }
    }

    /* ---------- EL SECRETO: la ventana alta del Institute, encendida tenue de noche en invierno ---------- */
    const ventana = PZ.ventanaSecreto(K); ventana.position.set(SI.ventana.x, SI.ventana.alto, SI.ventana.y); dyn.add(ventana);
    let hallAntes = null;
    /* LA NOCHE DE INVIERNO: el año cambia de estación a medianoche (estacionCruda), así que el invierno se lleva media noche al empezar
       y media al terminar; cuentan las dos noches enteras (la última del otoño y la primera de la primavera) */
    const nocheDeInvierno = luz => { if (luz >= 0.45) return false; const e = estacion(); return e.i === 3 || (e.i === 2 && e.f > 0.6) || (e.i === 0 && e.f < 0.4); };
    function secreto(t, luz, e18) {
      const hallado = typeof secretoHallado === 'function' && secretoHallado('swedenborg');
      if (hallAntes === false && hallado) { ventana.userData.destello(t); if (salaNocheAbierta) salaHallada = tReal(); }
      hallAntes = hallado;
      const ve = e18 && nocheDeInvierno(luz) && tiene(108) && etapa(108) >= 1 && !salaAbierta;
      ventana.userData.actualizar(t, ve, hallado);
      if (!ve) return;
      secretoALaVista('swedenborg');
      tocable(SI.ventana.x + 0.05, SI.ventana.y, { k: 'ventanaNl' }, { rx: 24, ry: 22, dy: SI.ventana.alto * 52 });
    }

    /* ---------- EL TABLERO DEL MONITOR durante el turno: el color de cada uno de los que hilan hoy ---------- */
    const tableroVivo = (() => {
      const c = document.createElement('canvas'); c.width = 256; c.height = 72; const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false, transparent: true })); s.scale.set(1.35, 0.38, 1); s.renderOrder = 10; s.visible = false;
      s.position.set(PZ.ANCLAS.monitor.x, 1.25, PZ.ANCLAS.monitor.y); dyn.add(s);
      let firma = '';
      return (lista, on) => {
        s.visible = on && lista.length > 0; if (!s.visible) return;
        const f = lista.map(n => n.taco || 'blanco').join(','); if (f === firma) return; firma = f;
        const g = c.getContext('2d'); g.clearRect(0, 0, 256, 72);
        g.fillStyle = 'rgba(255,250,238,.94)'; g.strokeStyle = '#7a5538'; g.lineWidth = 5; g.beginPath(); g.roundRect ? g.roundRect(3, 3, 250, 66, 18) : g.rect(3, 3, 250, 66); g.fill(); g.stroke();
        const n = lista.length, w = Math.min(34, 220 / n), x0 = 128 - (n * w) / 2;
        lista.forEach((q, i) => { g.fillStyle = TACO_COL[q.taco || 'blanco']; g.strokeStyle = '#3a2a16'; g.lineWidth = 2.5; g.fillRect(x0 + i * w + 3, 18, w - 6, 36); g.strokeRect(x0 + i * w + 3, 18, w - 6, 36); });
        tex.needsUpdate = true;
      };
    })();

    /* ---------- Owen: llega como visita y se queda, al borde de la explanada, mirando la marcha ---------- */
    let oAntes = -1, oCamino = null, oT0 = -99;
    const luzOwen = new THREE.PointLight('#ffb35c', 0, 2.4, 1.6); luzOwen.position.set(15.6, 0.75, 9.95); raiz.add(luzOwen);   // el farol de su puerta, mientras espera de noche
    function owenVer(t, dt, e18, deNoche) {
      const est = e18 ? estadoPensador('owen') : 0;
      if (est === 1 && oAntes !== 1) oT0 = oAntes === -1 || !nacimientosVivos ? t - 99 : t;
      if (est === 2 && oAntes === 1 && nacimientosVivos) oCamino = { cola: mo.caminos.ruta({ x: L.ESPERA_OWEN.x, z: L.ESPERA_OWEN.y }, { x: L.LUGAR_OWEN.x, z: L.LUGAR_OWEN.y }), x: L.ESPERA_OWEN.x, z: L.ESPERA_OWEN.y };
      oAntes = est;
      luzOwen.intensity = e18 && est === 1 && luzDia() < 0.5 ? 1.6 * (1 - luzDia()) : 0;
      if (!ver(owen, e18 && est >= 1 && (!deNoche || est === 1))) return;
      let px, pz, anda = false, mira;
      const salida = { x: 15.6, y: 9.95 };
      if (est === 1) { const u = Math.min(1, (t - oT0) / 5), kk = smooth(u); px = lerp(salida.x, L.ESPERA_OWEN.x, kk); pz = lerp(salida.y, L.ESPERA_OWEN.y, kk); anda = u < 1; mira = anda ? { x: L.ESPERA_OWEN.x, y: L.ESPERA_OWEN.y } : { x: px - 1, y: pz + 0.8 }; opacidad(owen.obj, Math.min(1, u * 3)); }
      else {
        px = L.LUGAR_OWEN.x; pz = L.LUGAR_OWEN.y; mira = { x: E.c.x, y: E.c.y };
        if (oCamino) { const c = oCamino, d = c.cola[0]; if (!d) oCamino = null; else { const dx = d.x - c.x, dz = d.z - c.z, D = Math.hypot(dx, dz); if (D < 0.05) c.cola.shift(); else { const s = Math.min(D, 0.55 * dt); c.x += dx / D * s; c.z += dz / D * s; } px = c.x; pz = c.z; anda = true; mira = { x: px + dx, y: pz + dz }; } }
      }
      ubicar(owen, px, pz, mira, V.alturaPaso(px, pz)); owen.e.pose = anda ? 'andar' : enMarcha && est === 2 ? 'senal' : 'quieto'; animar(owen, t, dt);
      tocP(px, pz, { k: 'pensador', id: 'owen' }, owen);
    }

    /* ---------- cada cuadro ---------- */
    let pasoVestido = -1, campAntes = false;
    function vestir() {
      const e = mo.estacionHoy();
      if (e.paso === pasoVestido) return; pasoVestido = e.paso;
      const k = e.k || 0, sig = e.sig || e, j = sig.i ?? ((e.i + 1) % 4);
      suelo.userData.pintar({ i: e.i, j, k }); veg.vestir(e.i, k, j);
    }
    function sincronizar(t, dt) {
      const e18 = S.era === 18, luz = luzDia(), noche = nocheCasa(), deNoche = noche > 0.5, oscuro = luz < 0.5;
      vestir();
      const lk = Math.max(0, Math.min(1, (0.55 - luz) / 0.25));
      luciernagas.userData.k = estacion().i === 1 ? lk * lk * (3 - 2 * lk) * 0.3 : 0; luciernagas.visible = luciernagas.userData.k > 0.01;

      // --- las ranuras de los saberes: cada una con sus etapas (newlanark/piezas.js) ---
      for (const [id, i] of Object.entries(SABER_DE)) ranura(id, tiene(i) ? llave(i) + '|' + etapa(i) : null, () => oficio(i, () => PIEZA(i).crear(K, etapa(i))));
      const clave = mo.claveRanuras() + '|' + (e18 ? estadoPensador('owen') : 0);
      if (clave !== claveObst) { claveObst = clave; rehacerPaso(); }
      mo.animarRanuras(t, dt);

      // --- los tocables: las piezas y el mundo ---
      for (const r of Object.values(ranuras)) if (r.P && r.P.toc) for (const q of r.P.toc) tocP(q.x, q.y, { k: q.k }, q.p);
      if (tiene(105)) for (const m of L.MOLINOS) tocable(m.x, m.y + 0.5, { k: 'molinosNl' }, { rx: 46, ry: 30, dy: 70 });
      if (tiene(108) && !salaEsNoche) tocable(L.INSTITUTE.x, L.INSTITUTE.y + 0.3, { k: 'instituteNl' }, { rx: 64, ry: 30, dy: 50 });
      if (tiene(107)) tocable(PZ.ANCLAS.parvulos.x, PZ.ANCLAS.parvulos.y - 0.4, { k: 'escuelaNl' }, { rx: 36, ry: 22, dy: 28 });
      tocable(L.CAMPANA.x, L.CAMPANA.y - 0.18, { k: 'campanaNl' }, { rx: 16, ry: 12, dy: 30 });
      tocable(4.6, 5.3, { k: 'canalNl' }, { rx: 30, ry: 10, dy: 0 });
      tocable(aldea.ch.x, aldea.ch.y, { k: 'countingNl' }, { rx: 34, ry: 22, dy: 40 });
      tocable(4.0, 12.2, { k: 'hilerasNl' }, { rx: 30, ry: 40, dy: 40 });

      // --- los niños: la campana, el camino marcado y el turno ---
      const lista = e18 ? ninosNl() : [];
      const camp = e18 && campanaNl(), turno = e18 && turnoNl();
      if (camp && !campAntes) campana.tocar(t); campAntes = camp; campana.paso(t);
      ninos(t, dt, e18, deNoche, lista);
      const hoyHil = lista.filter(n => turno ? (n.hoy || destinoNl(n)) === 'hil' : n.ayer === 'hil');
      tableroVivo(hoyHil, turno && monitorNl() && tiene(106) && !deNoche);

      // --- las maquetas: el molino abierto y la sala de párvulos (mientras su ficha está abierta, y 8 s después) ---
      const fa = typeof fichaActiva !== 'undefined' && fichaActiva ? String(fichaActiva) : '';
      if (e18 && fa.startsWith('molinosNl')) molinoHasta = Math.max(molinoHasta, tReal() + 8);
      if (e18 && (fa.startsWith('instituteNl') || fa.startsWith('escuelaNl'))) salaHasta = Math.max(salaHasta, tReal() + 8);
      const nocheInv = nocheDeInvierno(luz);
      /* la sala de noche se abre al tocar la ventana y se queda abierta (aunque amanezca o cambie la estación) hasta que se halla el
         secreto (y 6 s más), se cierra con su rótulo o se toca otra cosa del mundo */
      if (e18 && fa.startsWith('ventanaNl')) salaNocheAbierta = true;
      if (salaNocheAbierta && (!e18 || !tiene(108) || (fa && !fa.startsWith('ventanaNl') && !fa.startsWith('secreto')) || (salaHallada > 0 && tReal() - salaHallada > 6))) { salaNocheAbierta = false; salaHallada = -1; }
      molinoVer(t, dt, e18 && tiene(105) && tReal() < molinoHasta, hoyHil);
      ocultar(tapas, !(tiene(105) && !molinoAbierto));
      salaVer(t, dt, e18 && tiene(108) && tReal() < salaHasta && !nocheInv && !salaNocheAbierta, salaNocheAbierta);

      // --- los maestros, cada uno con su saber dominado (el de la flauta, con los párvulos) ---
      guias.forEach(({ k, pose, p }, i) => {
        const s = SI[k], on = e18 && s && tiene(SABER_DE[k]) && fase(SABER_DE[k]) === 'meseta' && !deNoche && !(k === 'institute' && salaAbierta) && !(k === 'hilanderia' && molinoAbierto);
        if (!ver(p, !!on)) return;
        const mira = s.mira || (k === 'parvulos' ? { x: SI.corro.x, y: SI.corro.y } : { x: s.x + 1, y: s.y + 1 });
        ubicar(p, s.x, s.y, mira, V.alturaPaso(s.x, s.y)); p.e.pose = pose; escalar(p, s.x, s.y); animar(p, t, dt); tocP(s.x, s.y, { k: 'docente', i }, p);
      });
      // --- la marcha: el maestro de la flauta adelante ---
      if (ver(lider, e18 && enMarcha > 0 && !salaAbierta)) { const q = enOvalo(t, 0, 0); ubicar(lider, q.x, q.z, { x: q.x + Math.sin(q.rot), y: q.z + Math.cos(q.rot) }, V.alturaPaso(q.x, q.z)); lider.e.pose = 'nlFlautaAndar'; animar(lider, t, dt); }
      // --- Anne Caroline Dale (en la escalinata del Institute o, antes, junto a la Counting House) y Owen ---
      const an = tiene(108) ? SI.anne : { x: aldea.ch.frente.x + 0.5, y: aldea.ch.frente.y + 0.35 };
      if (ver(anne, e18 && !deNoche && !(tiene(108) && salaAbierta))) { ubicar(anne, an.x, an.y, { x: E.c.x, y: E.c.y }, V.alturaPaso(an.x, an.y)); anne.e.pose = 'quieto'; animar(anne, t, dt); }
      owenVer(t, dt, e18, deNoche);
      // --- el día de pago en la Counting House (cada tres días, de día): la cola de los obreros ante la mesa del cajero ---
      const dia = Math.floor((S.tiempoJuego || 0) / 150), pago = e18 && dia % 3 === 2 && luz > 0.55 && tiene(105);
      const fr = aldea.ch.frente;
      if (ver(cajero, pago)) { ubicar(cajero, fr.x + 0.32, fr.y - 0.06, { x: fr.x + 1.3, y: fr.y + 0.6 }, V.alturaPaso(fr.x, fr.y)); cajero.e.pose = 'leer'; animar(cajero, t, dt); tocP(fr.x + 0.32, fr.y - 0.06, { k: 'countingNl' }, cajero); }
      cola.forEach((p, i) => { const x = fr.x + 0.75 + i * 0.3, z = fr.y + 0.32 + i * 0.16; if (ver(p, pago)) { ubicar(p, x, z, { x: fr.x + 0.32, y: fr.y + 0.1 }, V.alturaPaso(x, z)); p.e.pose = i === 0 ? 'senal' : 'quieto'; animar(p, t, dt); } });

      // --- la gente de la aldea: obreros y obreras que van y vienen, de día ---
      const vis = deNoche ? 0 : Math.min(NVIS, 3 + Math.floor((S.alumnos || 0) / 6));
      paseo.paso(t, dt, vis, null, a => ({ k: 'alumno', i: a.i + 3 }));
      for (const a of paseo.lista) if (a.p.obj.visible) { const o = a.p.obj; if (a.p.base === undefined) a.p.base = o.scale.x; o.position.y += V.alturaPaso(o.position.x, o.position.z); o.scale.setScalar(a.p.base * PZ.escalaGente(o.position.x, o.position.z)); }

      // --- la noche: la Counting House, la puerta del Institute, la campana y la casa de Owen; el secreto ---
      const n1 = 1 - luz, invierno = estacion().i === 3;
      luces.forEach((l, i) => { l.intensity = oscuro ? n1 * (invierno ? 2.2 : 1.7) * (0.9 + 0.1 * Math.sin(t * 7 + i)) : 0; });
      secreto(t, luz, e18);
      mo.luces(t);
      vivos.forEach(f => f(t, dt));
      return { luz, brasa: 0 };
    }

    /* ---------- el estado de cada saber y los globos: el pase 2D ---------- */
    const ALTO = { 105: 70, 106: 34, 107: 34, 108: 60, 109: 30, 110: 34 };
    const DONDE = { 105: PZ.ANCLAS.hilanderia, 106: PZ.ANCLAS.monitor, 107: PZ.ANCLAS.parvulos, 108: PZ.ANCLAS.institute, 109: PZ.ANCLAS.lancaster, 110: PZ.ANCLAS.ley };
    function superponer(t) {
      for (const i of [105, 106, 107, 108, 109, 110]) { if (!tiene(i)) continue; const a = DONDE[i], p = P(a.x, a.y, ALTO[i]); estadoTec(i, { x: p.x, y: p.y }, t); }
      if (S.era !== 18) return;
      if (estadoPensador('owen') === 1 && VISITAS.owen && !oCamino) drawGlobo(L.ESPERA_OWEN.x, L.ESPERA_OWEN.y, t);
    }

    /* ---------- los rótulos de acción: lo que se toca en New Lanark ---------- */
    function rotulos(ancla, t, tocarEn) {
      const e18 = S.era === 18, camp = e18 && campanaNl(), tur = e18 && turnoNl(), N = e18 ? ninosNl().length : 0;
      ancla('jornada', camp && N > 0, L.CAMPANA.x, L.CAMPANA.y, 62, `la campana · ${N === 1 ? 'un niño espera' : N + ' niños esperan'}`, 'accion', () => abrirJornada());
      const c = tur ? cuentaNl() : null;
      ancla('jornada-va', tur && N > 0 && nocheCasa() <= 0.5, L.CAMPANA.x, L.CAMPANA.y, 62, c ? `<span>el turno · 🏭 ${c.hil} · 📖 ${c.esc}${c.par ? ' · 🎵 ' + c.par : ''}</span>` : '', 'progreso', () => abrirJornada());
      ancla('cerrarSala', e18 && salaNocheAbierta && salaHallada < 0, SALA.x + 1.9, SALA.z + 1.5, 20, '✕ cerrar la sala', 'progreso', () => { salaNocheAbierta = false; });
      const est = e18 ? estadoPensador('owen') : 0;
      ancla('recibir', est === 1 && S.apr >= (VISITAS.owen?.costo || 0), L.ESPERA_OWEN.x, L.ESPERA_OWEN.y, 52, 'recibir a Owen', 'accion', () => tocarEn(L.ESPERA_OWEN.x, L.ESPERA_OWEN.y));
    }

    /* las caras de quienes firman la consejera en esta época */
    const caras = { 'Anne Caroline Dale': { ...PZ.opcionesJuegoNL(PZ.ANNE) }, 'Robert Owen': { ...PZ.opcionesJuegoNL(PZ.OWEN) } };
    if (typeof MODO_LAB !== 'undefined' && MODO_LAB) window.__nl = {
      ninos: () => [...FIG.values()].map(f => ({ n: f.n.n, modo: f.modo, x: +f.x.toFixed(2), z: +f.z.toFixed(2), alfa: +f.alfa.toFixed(2), vis: f.p.obj.visible, cola: f.cola.length, dentro: f.dentro, marcha: f.marcha, taco: f.taco })),
      molino: () => ({ abierto: molinoAbierto, hasta: +(molinoHasta - tReal()).toFixed(1), puestos: molino ? molino.userData.ninos.filter(o => o.visible).length : 0 }),
      sala: () => ({ abierta: salaAbierta, noche: salaEsNoche, nocheAbierta: salaNocheAbierta, libro: salaNoche && enSala(salaNoche.userData.libro)?.toArray().map(v => +v.toFixed(2)), flauta: salaNoche && enSala(salaNoche.userData.flauta)?.toArray().map(v => +v.toFixed(2)) }),
      ventana: () => ({ vis: ventana.visible, x: SI.ventana.x, y: SI.ventana.y, alto: SI.ventana.alto }),
      spots: () => ({ esperaSpots, corroEsc, corroPar }),
      pago: () => ({ dia: Math.floor((S.tiempoJuego || 0) / 150) % 3, cajero: cajero.obj.visible, cola: cola.filter(p => p.obj.visible).length }),
    };
    return { quieto, nubes, sincronizar, superponer, rotulos, caras, aprendices: paseo, get niños() { return [...FIG.values()].filter(f => f.p.obj.visible).length; } };
  },
};
