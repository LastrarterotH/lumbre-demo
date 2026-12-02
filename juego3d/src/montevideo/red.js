/* ============================================================
   montevideo/red · fila 2 de la hoja: QUE LLEGUE A TODOS (docs/era20-plan.md, «El gesto»)
   Las piezas del gesto tal como se ven en el TABLERO (no el modal 2D): las casas del barrio según lo que les llega
   (laptop con internet, solo celular, celular compartido entre hermanos, tele o radio, nada); la ventana en sus estados
   (encendida, apagándose, apagada, recuperada por una visita); las líneas por donde corre el envío (el cable entre
   azoteas, la ola de la tele o la radio, el mensaje del celular, la visita de la maestra, el papel del repartidor); el
   envío mismo que viaja de casa en casa; y el cansancio de la maestra, que se nota en su paso y su postura.
   Sin letreros: cada rasgo se lee por lo que está en la azotea y en la ventana. Ningún rasgo habla de la familia: dicen
   qué llega a esa casa, no qué le falta (la casa sin conexión es una casa tranquila, con su puerta y su tanque).
   Lo que EXPORTA para el juego (cada uno con su interfaz comentada más abajo):
     casaRed(K, { conexion, ventana, compartido, etapa, ... })  la casa con su rasgo y su ventana; .userData.apagar(p)
     linea(K, a, b, tipo)         'internet' | 'ola' | 'celular' | 'visita' | 'papel'
     pulso(K, camino, { forma })  el envío que corre por un camino ('luz' o 'sobre'); .userData.ir(u)
     visita(K, camino, { ... })   la maestra que camina con su bolso (tapabocas, cansancio)
     reparto(K, a, b, { ... })    el repartidor en bicicleta con los cuadernillos
     puertaPapel(K, { n })        la canasta de alimentos junto a los cuadernillos (licencia declarada en el plan)
     emisora(K, { h })            el mástil de la tele y la radio
     manzana(K, [seis casas], …) dos hileras de casas con su calle, para la hoja y para el tablero
   Reutiliza el kit de comun.js (sin editarlo). Añade dos poses a POSES (actores.js), solo si no existen: 'andarCansada'
   y 'cansada'.
   ============================================================ */
import * as THREE from 'three';
import {
  MV, pon, r2, O, h3, propia, fundir, animarTodo, suelo, franja, arbol, poste, casa, gente, repartidor, xo, celular, tele,
  radio, cuadernillo, canasta, antenaVarillas, antenaWifi, cable, brillo, escuela, farol, LUCES,
} from './comun.js';
import { POSES } from '../actores.js';

export const FILA = {
  titulo: '2 · Que llegue a todos: las casas, su conexión y lo que viaja', lista: true, clase: 'ancha', propio: true,
  sub: 'las piezas del gesto en el tablero: las casas con lo que les llega (laptop con internet, celular, celular compartido, tele o radio, nada), la ventana que se apaga despacio y la visita que la enciende, y lo que viaja entre ellas',
};

/* ---------- las dos poses del cansancio (se registran en POSES si todavía no están) ---------- */
/* andarCansada: el paso corto y lento, el tronco inclinado, la cabeza baja, los brazos sin vuelo */
if (!POSES.andarCansada) POSES.andarCansada = (o, t) => {
  const w = Math.sin(t * 5.6);
  o['pIx.x'] = 0.3 * w; o['pDx.x'] = -0.3 * w; o['rIx.x'] = Math.max(0, w) * 0.4; o['rDx.x'] = Math.max(0, -w) * 0.4;
  o['bI.x'] = -0.16 * w; o['bD.x'] = 0.08 * w + 0.06; o['bI.z'] = 0.17; o['bD.z'] = -0.17; o['cI.x'] = -0.1; o['cD.x'] = -0.06;
  o['tr.x'] = 0.2; o['ca.x'] = 0.26;
  return 0.01 * Math.abs(Math.cos(t * 5.6)) - 0.01;
};
/* cansada: de pie, el peso en una pierna, los hombros caídos y un suspiro lento (el tronco sube y baja) */
if (!POSES.cansada) POSES.cansada = (o, t) => {
  const r = Math.sin(t * 0.9);
  o['pIx.x'] = 0.07; o['pDx.x'] = -0.05; o['bI.z'] = 0.22; o['bD.z'] = -0.22; o['bI.x'] = 0.04; o['bD.x'] = 0.1; o['cI.x'] = -0.1; o['cD.x'] = -0.1;
  o['tr.x'] = 0.17 + 0.018 * r; o['ca.x'] = 0.28 + 0.02 * r; o['ca.y'] = 0.15 * Math.sin(t * 0.35);
  return -0.012;
};

/* ---------- ayudas ---------- */
const AZUL = '#7ab8ff';
/* un material que brilla solo y se puede atenuar sin tocar los demás */
const luzMat = (K, color, k = 1, op = 1) => K.mat(color, { emissive: color, emissiveIntensity: k, transparent: op < 1, opacity: op, depthWrite: op >= 1 }).clone();
/* el punto del mundo de un punto local de una pieza puesta en (x, y, z) con giro ry */
export const mundo = (p, ry, a) => [p[0] + a[0] * Math.cos(ry) + a[2] * Math.sin(ry), p[1] + a[1], p[2] - a[0] * Math.sin(ry) + a[2] * Math.cos(ry)];
/* el recorrido de una polilínea por longitud (para que el envío corra a velocidad pareja) */
function recorrido(pts) {
  const acum = [0];
  for (let i = 1; i < pts.length; i++) acum.push(acum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]));
  const L = acum[acum.length - 1] || 1e-6;
  const en = (u, out = [0, 0, 0]) => {
    const s = Math.min(1, Math.max(0, u)) * L; let i = 1; while (i < pts.length - 1 && acum[i] < s) i++;
    const k = (s - acum[i - 1]) / Math.max(1e-6, acum[i] - acum[i - 1]), a = pts[i - 1], b = pts[i];
    out[0] = a[0] + (b[0] - a[0]) * k; out[1] = a[1] + (b[1] - a[1]) * k; out[2] = a[2] + (b[2] - a[2]) * k; return out;
  };
  return { L, en };
}
const catenaria = (a, b, flecha, n = 9) => Array.from({ length: n }, (_, i) => { const u = i / (n - 1); return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - flecha * 4 * u * (1 - u), a[2] + (b[2] - a[2]) * u]; });

/* LOS ARCOS DE SEÑAL: n arcos concéntricos que se encienden de a uno, de adentro hacia afuera (wifi, onda de radio).
   ang: hacia dónde abren (0 = arriba). Brillan solos. → Group con userData.animar */
function arcos(K, { n = 3, r0 = 0.06, dr = 0.05, color = AZUL, ang = 0, abre = 1.5, tubo = 0.011, vel = 2.6 } = {}) {
  const g = new THREE.Group(), ms = [];
  for (let i = 0; i < n; i++) {
    const m = K.malla(K.toro(r0 + i * dr, tubo, abre, 0.6), luzMat(K, color, 1), { sinTinta: true, sombra: false });
    m.rotation.z = Math.PI / 2 - abre / 2; g.add(m); ms.push(m);
  }
  g.rotation.z = -ang;
  g.userData.vivo = true; g.userData.encendido = true;
  g.userData.animar = t => ms.forEach((m, i) => { m.material.emissiveIntensity = g.userData.encendido ? 0.25 + 1.0 * Math.pow(Math.max(0, Math.sin(t * vel - i * 0.9)), 2) : 0.0; m.visible = g.userData.encendido; });
  return g;
}
/* UNA TÚNICA TENDIDA: el cuerpo blanco con sus mangas y la moña azul (cuelga de un broche) */
function tunicaTendida(K) {
  const g = new THREE.Group();
  pon(g, K.malla(K.caja(0.075, 0.1, 0.012), MV.tunica, O(0.0006)), 0, -0.05, 0);
  for (const s of [-1, 1]) { const m = K.malla(K.caja(0.04, 0.034, 0.012), MV.tunica, O(0.0005)); m.position.set(s * 0.052, -0.022, 0); m.rotation.z = s * -0.45; g.add(m); }
  pon(g, K.malla(K.caja(0.026, 0.016, 0.016), MV.mona, { sinTinta: true }), 0, -0.014, 0.004);
  pon(g, K.malla(K.caja(0.01, 0.012, 0.012), '#8a6a3a', { sinTinta: true }), 0, 0.004, 0);
  return g;
}

/* ============================================================
   LA CASA DE LA RED
   casaRed(K, { conexion: 'laptop' | 'celular' | 'tele' | 'radio' | 'nada', ventana: 'encendida' | 'apagandose' | 'apagada'
   | 'recuperada', compartido (el celular es uno para varios hermanos: tres túnicas tendidas y una sola lucecita), etapa 1-3
   (cuántos arcos de señal tiene el wifi: la red crece), w, d, pisos, semilla, color, puerta, jardin })
   El rasgo de cada una, a la vista desde la cámara isométrica:
     laptop: la antena de wifi en la azotea con sus tres arcos de señal que se encienden de adentro hacia afuera, y la XO
       abierta en el alféizar con la lección;
     celular: la lucecita de un celular (con su halo) en la ventana y, en la azotea, la túnica tendida (compartido: tres);
     tele: la antena de varillas alta con su luz que parpadea y la tele en el alféizar;
     radio: el mástil fino con ondas ámbar a los lados y la radio en el alféizar;
     nada: la azotea limpia con su tanque, la puerta y la ventana.
   LA VENTANA: userData.apagar(p), p de 0 (encendida, le llegó) a 1 (apagada). Baja la luz y corre la cortina a la vez,
   despacio y sin parpadeo: 0,55 es «apagándose» (la luz a la mitad, la cortina a medio correr). Con p >= 0,6 se calla
   también lo que brillaba (la pantalla, el parpadeo de la antena). userData.estado('recuperada') = encendida otra vez.
   userData.cambiar({ conexion, ... }) rehace la casa con otra conexión (la red cambia: de nada a celular, a laptop).
   → Group (la base en y = 0, el frente a +z) con userData { alto, p, apagar, estado, cambiar, cable (para el cable de la
   calle), techo (la punta de lo que emite, para la ola y el mensaje), puerta: [x, z], conexion }.
   Es animable: ponle `g.userData.vivo = true` ya está; la hoja la anima con animarTodo. */
const PROG = { encendida: 0, apagandose: 0.55, apagada: 1, recuperada: 0 };
export function casaRed(K, op = {}) {
  const raiz = new THREE.Group(); raiz.userData.vivo = true;
  const S = { conexion: 'nada', ventana: 'encendida', compartido: false, etapa: 1, w: 0.9, d: 0.8, pisos: 1, semilla: 1, color: null, puerta: 'izq', jardin: false, ...op };
  let p = PROG[S.ventana] ?? 0;
  const U = raiz.userData;
  let vista = null;   // lo de la casa construida: { aplicar, animar }
  const construir = () => {
    for (const h of [...raiz.children]) raiz.remove(h);
    const { conexion, w, d, pisos } = S;
    const c = casa(K, { w, d, pisos, color: S.color, conexion: 'nada', ventana: 'apagada', jardin: S.jardin, semilla: S.semilla, puerta: S.puerta });
    raiz.add(c);
    const h = pisos === 2 ? 1.22 : 0.66, zf = d / 2, sp = S.puerta === 'izq' ? -1 : 1, ali = c.userData.alfeizar, xv = ali[0], yv = 0.36, wv = 0.22, hv = 0.3;
    U.vent = [xv, yv, zf];   // dónde está la ventana (local): el brillo de día cuando le llega un envío (barrioVivo)
    // el vidrio de la ventana: la casa trae el suyo (con su propia animación, que aquí se reemplaza)
    let vid = null; c.traverse(o => { if (o.isMesh && o.userData.animar) vid = o; });
    delete vid.userData.animar; delete vid.userData.vivo;
    const cOn = new THREE.Color('#a8d4ff'), cOff = new THREE.Color('#3a434c'), eOn = new THREE.Color('#6aa8f0'), eOff = new THREE.Color('#000000');
    // la cortina: dos paños que corren desde los lados
    const cortM = K.mat('#e8dcc0').clone(), cortL = K.malla(K.caja(1, hv - 0.02, 0.006), cortM, { sinTinta: true, sombra: false }), cortR = K.malla(K.caja(1, hv - 0.02, 0.006), cortM, { sinTinta: true, sombra: false });
    cortL.position.set(xv, yv, zf + 0.022); cortR.position.set(xv, yv, zf + 0.022); c.add(cortL, cortR);
    const cCort1 = new THREE.Color('#ece0c4'), cCort2 = new THREE.Color('#aaa088');
    // la luz que sale: un resplandor sobre el muro alrededor de la ventana y la mancha de luz sobre la vereda
    const glow = new THREE.Mesh(propia(new THREE.PlaneGeometry(0.42, 0.48)), luzMat(K, '#8cc4ff', 1, 0.34)); glow.position.set(xv, yv, zf + 0.0136); c.add(glow);
    const cristal = new THREE.Mesh(propia(new THREE.PlaneGeometry(wv + 0.02, hv + 0.02)), luzMat(K, '#5aaeff', 1.1, 0.5)); cristal.position.set(xv, yv, zf + 0.043); c.add(cristal);
    const mancha = new THREE.Mesh(propia(new THREE.PlaneGeometry(0.4, 0.34).rotateX(-Math.PI / 2)), luzMat(K, '#8cc4ff', 1, 0.3)); mancha.position.set(xv, 0.014, zf + 0.26); mancha.renderOrder = 1; c.add(mancha);
    // lo que hay en la azotea y en el alféizar (lo que se apaga se asoma o se esconde con p)
    const encend = [], apagado = [], parpadeo = [], arcosG = [];
    const alf = (o, on) => { o.position.set(...o.position.toArray()); (on ? encend : apagado).push(o); c.add(o); return o; };
    let halo = null;
    if (conexion === 'laptop') {
      const a = antenaWifi(K); a.scale.setScalar(1.25); a.position.set(sp * w * 0.3, h, zf - 0.12); c.add(a);
      const ar = arcos(K, { n: Math.min(3, 1 + S.etapa), r0: 0.085, dr: 0.07, color: AZUL, ang: 0, abre: 1.9, tubo: 0.016 }); ar.position.set(sp * w * 0.3, h + 0.36, zf - 0.1); c.add(ar); arcosG.push(ar);
      c.add(cable(K, [[sp * (w / 2 - 0.03), h + 0.02, zf + 0.012], [sp * (w / 2 - 0.03), h * 0.5, zf + 0.012], [sp * (w / 2 - 0.08), h * 0.42, zf + 0.012]], { r: 0.005 }));
      pon(c, K.malla(K.caja(0.05, 0.035, 0.015), '#f0f0ec', O(0.0005)), sp * (w / 2 - 0.08), h * 0.42, zf + 0.01);
      for (const on of [true, false]) { const l = xo(K, { s: 1.45, encendida: on }); l.position.set(xv, ali[1], zf + 0.075); alf(l, on); }
    } else if (conexion === 'celular') {
      // la lucecita y su halo (una sola, aunque en la azotea haya tres túnicas)
      for (const on of [true, false]) { const ce = celular(K, { s: 1.9, encendido: on }); ce.position.set(xv + 0.02, ali[1] + 0.012, zf + 0.075); ce.rotation.x = -0.28; alf(ce, on); }
      halo = new THREE.Mesh(propia(new THREE.CircleGeometry(0.13, 14)), luzMat(K, '#a8d8ff', 1, 0.42)); halo.position.set(xv + 0.02, ali[1] + 0.085, zf + 0.062); c.add(halo);
      // la azotea: el tendedero con su túnica (compartido: tres, una por hermano)
      const n = S.compartido ? 3 : 1, zt = zf - 0.3, L = w * 0.62, x0 = -sp * 0.0 - L / 2 + sp * w * 0.04;
      for (const s of [-1, 1]) pon(c, K.malla(K.cilindro(0.006, 0.006, 0.3, 4), '#6a6a68', { sinTinta: true }), x0 + L / 2 + s * L / 2, h + 0.15, zt);
      c.add(cable(K, [[x0, h + 0.3, zt], [x0 + L / 2, h + 0.285, zt], [x0 + L, h + 0.3, zt]], { r: 0.0035, color: '#6a6458' }));
      for (let i = 0; i < n; i++) { const t = tunicaTendida(K); t.scale.setScalar(1.4); t.position.set(n === 1 ? x0 + L / 2 : x0 + L * (0.2 + 0.3 * i), h + 0.292, zt); t.rotation.z = (h3(S.semilla, i) - 0.5) * 0.12; c.add(t); }
    } else if (conexion === 'tele') {
      const a = antenaVarillas(K, { h: 0.5 }); a.scale.setScalar(1.45); a.position.set(sp * w * 0.25, h, -d * 0.05); a.rotation.y = 0.7; c.add(a);
      const lam = K.malla(K.esfera(0.026, 0.5), luzMat(K, '#9cc8ff', 1), { sinTinta: true, sombra: false }); lam.position.set(sp * w * 0.25, h + 0.76, -d * 0.05); c.add(lam); parpadeo.push(lam);
      for (const on of [true, false]) { const t = tele(K, { encendida: on }); t.scale.setScalar(0.62); t.position.set(xv, ali[1], zf + 0.06); t.rotation.y = 0.12; alf(t, on); }
    } else if (conexion === 'radio') {
      const m = K.malla(K.cilindro(0.0045, 0.0045, 0.78, 4), '#c8ccd0', { sinTinta: true }); m.position.set(sp * w * 0.25, h + 0.39, -d * 0.05); c.add(m);
      const tp = K.malla(K.esfera(0.02, 0.4), luzMat(K, '#ffb868', 1), { sinTinta: true, sombra: false }); tp.position.set(sp * w * 0.25, h + 0.8, -d * 0.05); c.add(tp); parpadeo.push(tp);
      for (const s of [-1, 1]) { const ar = arcos(K, { n: 3, r0: 0.08, dr: 0.065, color: '#ffb868', ang: s * Math.PI / 2, abre: 1.3, tubo: 0.014, vel: 2.2 }); ar.position.set(sp * w * 0.25, h + 0.8, -d * 0.05); c.add(ar); arcosG.push(ar); }
      const ra = radio(K); ra.scale.setScalar(1.15); ra.position.set(xv, ali[1], zf + 0.08); alf(ra, true);
    }
    const A = { cOn, cOff, eOn, eOff };
    // lo que se mueve o se asoma no se funde (el juego funde la casa con S.alConstruir: la cortina se corre, lo de la ventana se esconde)
    for (const o of [vid, cortL, cortR, ...encend, ...apagado, ...parpadeo]) o.userData.vivo = true;
    const aplicar = (t = 0) => {
      const luz = 1 - p, quieto = p >= 0.6;
      let k = 1.05 * luz;
      if (conexion === 'tele' && !quieto) k *= 0.82 + 0.18 * Math.sin(t * 7.3) * Math.sin(t * 2.1 + S.semilla);
      else if (p > 0.05 && !quieto) k *= 1 + 0.07 * Math.sin(t * 0.5 + S.semilla);   // el que se apaga, muy lento y sin parpadeo
      vid.material.color.copy(A.cOn).lerp(A.cOff, p); vid.material.emissive.copy(A.eOn).lerp(A.eOff, p); vid.material.emissiveIntensity = k;
      const anch = wv * (0.07 + 0.4 * p);
      cortL.scale.x = cortR.scale.x = anch; cortL.position.x = xv - wv / 2 + anch / 2; cortR.position.x = xv + wv / 2 - anch / 2;
      cortM.color.copy(cCort1).lerp(cCort2, p);
      const l2 = luz * luz; cristal.visible = glow.visible = mancha.visible = luz > 0.03; cristal.material.opacity = 0.55 * luz * (0.3 + 0.7 * luz); glow.material.opacity = 0.34 * l2; mancha.material.opacity = 0.3 * l2;
      for (const o of encend) o.visible = !quieto;
      for (const o of apagado) o.visible = quieto;
      if (halo) { halo.visible = !quieto; halo.scale.setScalar(0.6 + 0.4 * luz); halo.material.opacity = 0.42 * luz; }
      for (const ar of arcosG) ar.userData.encendido = !quieto;
      for (const l of parpadeo) { l.visible = !quieto; l.material.emissiveIntensity = (Math.sin(t * 5.2 + S.semilla) > 0.35 ? 1.1 : 0.15); }
    };
    aplicar(0);
    vista = { aplicar };
    if (S.alConstruir) S.alConstruir(c);
    U.alto = c.userData.alto; U.cable = c.userData.cable; U.puerta = c.userData.puerta; U.conexion = conexion;
    U.techo = [sp * w * 0.3, h + (conexion === 'tele' ? 0.78 : conexion === 'radio' ? 0.8 : conexion === 'laptop' ? 0.5 : 0.3), zf - 0.1];
    U.azotea = [sp * (w / 2 - 0.03), h + 0.02, zf + 0.012];
  };
  construir();
  U.p = p;
  U.apagar = q => { p = Math.min(1, Math.max(0, q)); U.p = p; };
  U.estado = e => { U.apagar(PROG[e] ?? 0); U.nombre = e; };
  U.cambiar = nuevo => {
    Object.assign(S, nuevo); construir();
    for (let o = raiz.parent; o; o = o.parent) o.userData.vivos = null;   // la lista de lo animable se rearma
  };
  U.animar = t => vista.aplicar(t);
  return raiz;
}

/* ============================================================
   LAS LÍNEAS
   linea(K, a, b, tipo, { flecha, semilla }) → Group con userData { tipo, camino: [[x, y, z], …] (por donde corre el
   envío; pásalo a pulso), a, b }. a y b son puntos del mundo [x, y, z].
     'internet': el cable colgado entre azoteas o postes, con tres cuentitas azules que brillan (la fibra);
     'ola': la tele o la radio. Anillos de onda que salen de a (la punta de la antena) hacia b y se apagan al llegar;
     'celular': el mensaje. Un arco de puntitos celestes en el aire, de teléfono a teléfono (el envío va como sobre);
     'visita': el camino de la maestra, huellas claras sobre la vereda (a y b a ras de suelo);
     'papel': el camino del repartidor, marcas amarillas del cuadernillo sobre la calle. */
export function linea(K, a, b, tipo = 'internet', { flecha = 0.1 } = {}) {
  const g = new THREE.Group(), d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(...d);
  g.userData = { tipo, a, b };
  if (tipo === 'internet') {
    const pts = catenaria(a, b, flecha); g.add(cable(K, pts, { r: 0.0065, color: '#2c3a58' }));
    for (let i = 1; i <= 3; i++) { const q = pts[Math.round(i * (pts.length - 1) / 4)]; const bola = K.malla(K.esfera(0.021, 0.4), luzMat(K, AZUL, 1.2), { sinTinta: true, sombra: false }); bola.position.set(...q); g.add(bola); }
    g.userData.camino = pts;
  } else if (tipo === 'ola') {
    const dir = new THREE.Vector3(...d).normalize(), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), dir), anillos = [], N = 4;
    for (let i = 0; i < N; i++) { const m = K.malla(K.toro(1, 0.16, Math.PI * 2, 0.5), luzMat(K, '#8ec0ff', 1.2, 0.9), { sinTinta: true, sombra: false }); m.quaternion.copy(q); m.userData.i = i; g.add(m); anillos.push(m); }
    g.userData.vivo = true;
    g.userData.animar = t => anillos.forEach(m => {
      const u = ((t * 0.34 + m.userData.i / N) % 1), r = 0.05 + 0.11 * u;
      m.position.set(a[0] + d[0] * u, a[1] + d[1] * u, a[2] + d[2] * u); m.scale.set(r, r, r * 0.4);
      m.material.opacity = 0.9 * Math.pow(1 - u, 0.8) * Math.min(1, u * 6); m.visible = m.material.opacity > 0.02;
    });
    g.userData.camino = [a, b];
  } else if (tipo === 'celular') {
    const pts = Array.from({ length: 9 }, (_, i) => { const u = i / 8; return [a[0] + d[0] * u, a[1] + d[1] * u + Math.sin(u * Math.PI) * Math.min(0.35, L * 0.28), a[2] + d[2] * u]; });
    for (let i = 1; i < 8; i++) { const m = K.malla(K.esfera(0.019 + 0.007 * Math.sin(i / 8 * Math.PI), 0.4), luzMat(K, '#9fd4ff', 1.3), { sinTinta: true, sombra: false }); m.position.set(...pts[i]); g.add(m); }
    g.userData.camino = pts;
  } else {
    const col = tipo === 'papel' ? '#e8b84a' : '#fbf6e6', n = Math.max(2, Math.round(L / 0.2));
    for (let i = 0; i < n; i++) { const u = (i + 0.5) / n; const m = K.malla(K.caja(0.1, 0.008, 0.045), col, { sinTinta: true, sombra: false }); m.position.set(a[0] + d[0] * u, a[1] + 0.012, a[2] + d[2] * u); m.rotation.y = Math.atan2(d[0], d[2]) + Math.PI / 2; g.add(m); }
    g.userData.camino = [[a[0], a[1] + 0.05, a[2]], [b[0], b[1] + 0.05, b[2]]];
  }
  return g;
}

/* ============================================================
   EL ENVÍO QUE VIAJA
   pulso(K, camino, { forma: 'luz' | 'sobre', vel (baldosas por segundo), auto, color }) → Group (userData.vivo)
   camino: lista de puntos [x, y, z] (el userData.camino de una línea, o varias unidas). forma:
     'luz': una lucecita con su estela de tres cuentas que se achican;
     'sobre': un sobre blanco con su solapa azul, que se mece mientras corre (el mensaje de un celular).
   auto (por defecto true): corre solo y vuelve a empezar. Con auto: false se maneja a mano: userData.ir(u), u de 0 a 1
   (fuera de 0..1 se esconde), que es lo que usa el juego cuando una casa recibe el envío. userData.largo = longitud. */
export function pulso(K, camino, { forma = 'luz', vel = 0.9, auto = true, color = '#bfe0ff' } = {}) {
  const g = new THREE.Group(), R = recorrido(camino), q = [0, 0, 0], q2 = [0, 0, 0];
  g.userData = { largo: R.L, vivo: true, forma };
  const cuerpo = new THREE.Group(); g.add(cuerpo);
  let estela = [];
  if (forma === 'sobre') {
    pon(cuerpo, K.malla(K.caja(0.075, 0.048, 0.012), '#f8f3e4', O(0.0006)), 0, 0, 0);
    const sol = K.malla(K.cono(0.04, 0.03, 4), luzMat(K, '#4d90e8', 0.8), { sinTinta: true, sombra: false }); sol.rotation.set(Math.PI / 2, Math.PI / 4, 0); sol.scale.set(1.1, 1, 0.65); sol.position.set(0, 0.012, 0.0075); cuerpo.add(sol);
    const hal = new THREE.Mesh(propia(new THREE.CircleGeometry(0.08, 12)), luzMat(K, color, 1, 0.35)); hal.position.z = -0.01; cuerpo.add(hal);
    cuerpo.scale.setScalar(1.8);
  } else {
    pon(cuerpo, K.malla(K.esfera(0.045, 0.5), luzMat(K, color, 1.3), { sinTinta: true, sombra: false }), 0, 0, 0);
    cuerpo.add(new THREE.Mesh(propia(new THREE.SphereGeometry(0.1, 10, 8)), luzMat(K, color, 1, 0.22)));
    for (let i = 1; i <= 3; i++) { const m = K.malla(K.esfera(0.028 - i * 0.006, 0.4), luzMat(K, color, 1, 0.85 - i * 0.2), { sinTinta: true, sombra: false }); g.add(m); estela.push(m); }
  }
  const ir = u => {
    g.visible = u > 0 && u < 1;
    if (!g.visible) return;
    R.en(u, q); cuerpo.position.set(q[0], q[1], q[2]);
    R.en(Math.min(1, u + 0.01), q2); const dx = q2[0] - q[0], dz = q2[2] - q[2];
    if (forma === 'sobre') { cuerpo.rotation.set(0, Math.atan2(dx, dz) - Math.PI / 2 + Math.PI / 2, 0); cuerpo.rotation.z = 0.25 * Math.sin(u * 40); cuerpo.position.y += 0.012 * Math.sin(u * 60); }
    estela.forEach((m, i) => { R.en(Math.max(0, u - (i + 1) * 0.028 * 1.2 / Math.max(0.3, R.L)), q2); m.position.set(q2[0], q2[1], q2[2]); });
  };
  g.userData.ir = ir; g.userData.largo = R.L;
  if (auto) g.userData.animar = t => ir(((t * vel / R.L) % 1 + 1) % 1); else ir(0);
  return g;
}

/* ============================================================
   LA VISITA
   visita(K, camino, { vel, tapabocas (2020), cansancio 0..1, bolso, semilla, espera }) → Group
   La maestra camina por camino [[x, z], …] con su bolso al hombro y su carpeta, hasta la última (la puerta de la casa), se
   queda un rato junto a ella y vuelve a salir. Con un solo punto se queda ahí (la maestra en la puerta). cansancio sube
   de 0 a 1 al final de un día de muchas visitas: el paso se alarga en el tiempo, se vuelve corto, el tronco se inclina
   y la cabeza baja (pose andarCansada; en la puerta, la pose cansada: el suspiro). No hay aviso ni barra: es la postura.
   gira: cómo mira cuando se queda (por defecto, hacia la puerta). */
export function bolso(K) {
  const g = new THREE.Group();
  pon(g, K.malla(K.caja(0.15, 0.12, 0.055), '#8a5a3a', O(0.0008)), 0, -0.075, 0.03);
  pon(g, K.malla(K.caja(0.15, 0.025, 0.06), '#6e4528', { sinTinta: true }), 0, -0.02, 0.03);
  const asa = K.malla(K.toro(0.045, 0.008, Math.PI, 0.5), '#5a3a22', { sinTinta: true }); asa.position.set(0, -0.015, 0.03); g.add(asa);
  return g;
}
export function visita(K, camino, { vel = 0.5, tapabocas = false, cansancio = 0, semilla = 8, espera = 3, gira = null } = {}) {
  const g = new THREE.Group(), cans = Math.min(1, Math.max(0, cansancio));
  const m = gente(K, camino[0][0], camino[0][1], 0, { tipo: 'maestra', semilla, pose: camino.length > 1 ? 'andar' : (cans > 0.5 ? 'cansada' : 'quieto'), tapabocas, lleva: 'carpeta' });
  m.position.set(0, 0, 0); g.add(m);
  const bo = bolso(K); bo.scale.setScalar(1.5); bo.position.set(0, -0.2, 0.0); bo.rotation.x = 0.1; m.userData.persona.sostener(bo, 'D');
  const V = camino.map(q => [q[0], 0, q[1]]), R = recorrido(V), sv = vel * (1 - 0.45 * cans);
  const tiempo = R.L / sv, T = tiempo + espera;
  g.position.set(camino[0][0], 0, camino[0][1]); g.scale.setScalar(0.8);
  const girar = gira ?? (camino.length > 1 ? Math.atan2(V[V.length - 1][0] - V[V.length - 2][0], V[V.length - 1][2] - V[V.length - 2][2]) : 0);
  m.rotation.y = girar;
  g.userData = { vivo: true, persona: m.userData.persona };
  if (camino.length > 1) {
    const a = [0, 0, 0], b = [0, 0, 0];
    g.userData.animar = t => {
      const s = (t + semilla * 0.37) % T, u = Math.min(1, s / tiempo), camina = s < tiempo;
      R.en(u, a); R.en(Math.min(1, u + 0.02), b);
      g.position.set(a[0], 0, a[2]);
      m.rotation.y = camina && R.L > 0 ? Math.atan2(b[0] - a[0], b[2] - a[2]) : girar;
      m.userData.pose = camina ? (cans > 0.35 ? 'andarCansada' : 'andar') : (cans > 0.35 ? 'cansada' : 'quieto');
    };
  }
  return g;
}

/* ============================================================
   EL PAPEL
   reparto(K, a, b, { vel, n, semilla }) → Group. El repartidor en bicicleta va de a a b y vuelve ([x, z] en el suelo),
   con los cuadernillos en la parrilla y la caja a la espalda. n: cuántos cuadernillos lleva.
   puertaPapel(K, { n }) → Group. La mesita de la puerta de la escuela con la canasta de alimentos junto a los cuadernillos.
   (Licencia declarada en el plan: la canasta se reparte en la escuela y no siempre junto a los cuadernillos.) */
export function reparto(K, a, b, { vel = 0.45, n = 4, semilla = 3 } = {}) {
  const g = new THREE.Group(), r = repartidor(K, 0, 0, 0, { semilla });
  const pila = cuadernillo(K, { n, color: '#e8b84a' }); pila.scale.setScalar(1.7); pila.position.set(0.19, 0.27, 0); pila.rotation.y = Math.PI / 2; r.add(pila);
  g.add(r);
  const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), ang = -Math.atan2(dz, dx), T = L / vel;
  g.position.set(a[0], 0, a[1]); g.rotation.y = ang;
  g.userData = { vivo: true };
  g.userData.animar = t => {
    const s = (t * 0.5 + semilla) % 2 * 1, ph = ((t / T / 2 + semilla * 0.13) % 1) * 2, ida = ph < 1, u = ida ? ph : 2 - ph;
    g.position.set(a[0] + dx * u, 0.012 * Math.abs(Math.sin(t * 6)), a[1] + dz * u); g.rotation.y = ida ? ang : ang + Math.PI; void s;
  };
  return g;
}
export function puertaPapel(K, { n = 3 } = {}) {
  const g = new THREE.Group();
  pon(g, K.malla(K.caja(0.62, 0.03, 0.26), '#b8956a', O(0.001)), 0, 0.2, 0);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) pon(g, K.malla(K.caja(0.03, 0.2, 0.03), '#8a6a44', { sinTinta: true }), sx * 0.27, 0.1, sz * 0.1);
  const c = canasta(K); c.scale.setScalar(1.6); c.position.set(-0.16, 0.215, 0); g.add(c);
  for (const [x, nn] of [[0.12, n], [0.25, Math.max(2, n - 1)]]) { const q = cuadernillo(K, { n: nn }); q.scale.setScalar(1.6); q.position.set(x, 0.215, 0); q.rotation.y = x * 2; g.add(q); }
  return g;
}

/* EL MÁSTIL DE LA TELE Y LA RADIO: la torre de celosía con sus franjas, la cabina al pie y la luz que parpadea arriba.
   userData.punta: la punta (para la ola) */
export function emisora(K, { h = 1.4 } = {}) {
  const g = new THREE.Group(), b = 0.11;
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const m = K.malla(K.cilindro(0.008, 0.01, h, 4), '#c6c8ca', { sinTinta: true }); m.position.set(sx * b / 2 * 0.35, h / 2, sz * b / 2 * 0.35); m.rotation.set(sz * 0.0, 0, 0); g.add(m); }
  for (let i = 0; i < 7; i++) { const y = 0.1 + i * h / 7.4, a = b * (1 - i / 9) * 0.5; pon(g, K.malla(K.caja(a * 1.4, 0.008, 0.008), i % 2 ? '#d8564a' : '#f0eee8', { sinTinta: true }), 0, y, a * 0.35).rotation.z = i % 2 ? 0.5 : -0.5; pon(g, K.malla(K.caja(0.008, 0.008, a * 1.4), '#c6c8ca', { sinTinta: true }), a * 0.35, y + 0.05, 0); }
  pon(g, K.malla(K.caja(0.25, 0.16, 0.2), '#a8a090', O(0.001)), 0.2, 0.08, 0.05);
  pon(g, K.malla(K.caja(0.08, 0.12, 0.012), '#5a4a38', { sinTinta: true }), 0.2, 0.06, 0.155);
  const lam = K.malla(K.esfera(0.03, 0.5), luzMat(K, '#ff8a6a', 1), { sinTinta: true, sombra: false }); lam.position.y = h + 0.03; g.add(lam);
  g.userData = { vivo: true, punta: [0, h + 0.03, 0], animar: t => { lam.material.emissiveIntensity = Math.sin(t * 3.4) > 0.2 ? 1.2 : 0.12; } };
  return g;
}

/* ============================================================
   LA MANZANA
   manzana(K, casas, { s, x0, zF, dz, desfase }) → { g, casas: [Group], pos: [[x, z]], zF, zB, s }. Seis casaRed en dos
   hileras de cara a +z (lo que ve la cámara isométrica del tablero): la del frente (las tres primeras opciones, de
   izquierda a derecha) y la del fondo (las otras tres), con la calle del medio. Con menos de seis, el resto queda libre.
   Cada casa lleva su semilla de color; los pisos y demás van en su opción. */
export function manzana(K, ops, { s = 1.05, x0 = -1.05, zF = 0, dz = 1.65, desfase = 0.35, colores = null } = {}) {
  const g = new THREE.Group(), cs = [], pos = [], zB = zF - dz;
  ops.forEach((o, i) => {
    const fila = i < 3, x = x0 + (i % 3) * s + (fila ? 0 : desfase), z = fila ? zF : zB;
    const c = casaRed(K, { semilla: i + 2, w: 0.9, d: 0.8, pisos: o.pisos || 1, puerta: i % 2 ? 'der' : 'izq', color: colores ? colores[i] : null, ...o });
    c.position.set(x, 0, z); g.add(c); cs.push(c); pos.push([x, z]);
  });
  return { g, casas: cs, pos, zF, zB, s, x0, desfase };
}
/* el suelo de la manzana: la vereda bajo las casas y las dos calles (la del frente y la del medio), a lo justo */
function sueloManzana(K, E, { xa = null, xb = null } = {}) {
  const e = new THREE.Group(), a = xa ?? E.x0 - 0.65, b = xb ?? E.x0 + 2 * E.s + E.desfase + 0.65;
  const zf1 = E.zF + 1.2, zb0 = E.zB - 0.5;
  e.add(suelo(K, b - a, zf1 - zb0, (a + b) / 2, (zf1 + zb0) / 2, { tipo: 'vereda', semilla: 6 }));
  const calles = [[E.zF + 0.5, zf1], [E.zB + 0.5, E.zF - 0.5]];
  for (const [za, zb] of calles) {
    e.add(suelo(K, b - a, zb - za, (a + b) / 2, (za + zb) / 2, { tipo: 'asfalto', semilla: 4, losa: false, y: 0.005 }));
    for (let i = 0; i < Math.floor((b - a) / 0.55); i++) e.add(franja(K, 0.26, 0.025, a + 0.3 + i * 0.55, (za + zb) / 2, MV.linea, 0.012));
  }
  return e;
}

/* ============================================================
   LAS TRES TARJETAS
   ============================================================ */
const tri = o => { let n = 0; o.traverseVisible(h => { if (h.isMesh && h.geometry) { const q = h.geometry.index ? h.geometry.index.count : h.geometry.getAttribute('position').count; n += q / 3 * (h.isInstancedMesh ? h.count : 1); } }); return Math.round(n); };
const kt = n => Math.round(n / 1000) + ' k';
const RT = (() => { try { const v = new URLSearchParams(location.search).get('rt'); return v === null ? null : Number(v); } catch (e) { return null; } })();
const arbolito = (K, x, z, esp, s, k) => { const a = arbol(K, k, s, { especie: esp }); a.position.set(x, 0, z); return a; };

export function opciones(K) {
  const gentePeq = (...a) => { const p = gente(K, ...a); p.scale.setScalar(0.8); return p; };
  // A: LAS CASAS POR SU CONEXIÓN. Seis casas en dos hileras, cada una con lo suyo en la azotea y en la ventana
  const casasA = [
    { conexion: 'laptop', ventana: 'encendida', etapa: 3 }, { conexion: 'celular', ventana: 'encendida' }, { conexion: 'celular', compartido: true, ventana: 'encendida' },
    { conexion: 'tele', ventana: 'encendida' }, { conexion: 'radio', ventana: 'encendida' }, { conexion: 'nada', ventana: 'encendida' },
  ];
  const EA = manzana(K, casasA);
  const gA = new THREE.Group(), eA = new THREE.Group();
  eA.add(sueloManzana(K, EA));
  eA.add(arbolito(K, EA.x0 - 0.62, EA.zB + 0.15, 'platano', 3, 0.8));
  fundir(K, eA, 0.005); gA.add(eA, EA.g);
  const pA = new THREE.Group(); pA.userData.vivo = true; gA.add(pA);
  pA.add(gentePeq(EA.x0 + 0.1, EA.zF + 0.9, 0.5, { tipo: 'nina', semilla: 2, pose: 'quieto', lleva: 'xo' }));
  pA.add(gentePeq(EA.x0 + 2 * EA.s + EA.desfase + 0.55, EA.zF + 0.7, -0.9, { tipo: 'madre', semilla: 3, pose: 'quieto' }));

  // B: UNA MISMA CASA EN LOS ESTADOS DE SU VENTANA, y la visita
  const estB = ['encendida', 'apagandose', 'apagada', 'recuperada'];
  const gB = new THREE.Group(), eB = new THREE.Group(), cB = [], sB = 1.05, x0B = -1.6;
  estB.forEach((e, i) => { const c = casaRed(K, { conexion: 'laptop', ventana: e, etapa: 2, semilla: 5, color: '#e6c49a', puerta: 'izq' }); c.position.set(x0B + i * sB, 0, 0); gB.add(c); cB.push(c); });
  eB.add(suelo(K, 4.3, 1.55, x0B + 1.5 * sB, 0.38, { tipo: 'vereda', semilla: 6 }));
  fundir(K, eB, 0.005); gB.add(eB);
  // el cable de internet entre las azoteas; las dos primeras y la recuperada lo tienen vivo, la que se apaga y la apagada no
  for (let i = 0; i < 3; i++) gB.add(linea(K, mundo(cB[i].position.toArray(), 0, cB[i].userData.azotea), mundo(cB[i + 1].position.toArray(), 0, cB[i + 1].userData.azotea), 'internet', { flecha: 0.07 }));
  // la visita: la maestra con tapabocas en la puerta de la cuarta, con una niña que sale a recibirla
  const c4 = cB[3], pu = c4.userData.puerta;
  gB.add(visita(K, [[c4.position.x + pu[0] + 0.2, pu[1] + 0.34]], { tapabocas: true, semilla: 8, gira: Math.PI + 0.9 }));
  { const nn = gentePeq(c4.position.x + pu[0] - 0.12, pu[1] + 0.24, 0.5, { tipo: 'nina', semilla: 4, pose: 'quieto', tapabocas: true, lleva: 'xo' }); gB.add(nn); }

  // C: UNA MANZANA CON SUS LÍNEAS Y UN ENVÍO QUE CORRE; llegó a todas menos a una
  const casasC = [
    { conexion: 'laptop', ventana: 'apagada', etapa: 2 }, { conexion: 'laptop', ventana: 'apagada', etapa: 2 }, { conexion: 'nada', ventana: 'apagandose' },
    { conexion: 'celular', ventana: 'apagada' }, { conexion: 'celular', compartido: true, ventana: 'apagada' }, { conexion: 'tele', ventana: 'apagada' },
  ];
  const EC = manzana(K, casasC), zFr = EC.zF + 1.0, zAc = EC.zF + 0.62, xEnd = EC.x0 + 2 * EC.s + EC.desfase + 0.6, x5 = EC.pos[5][0];
  const gC = new THREE.Group(), eC = new THREE.Group();
  eC.add(sueloManzana(K, EC, { xa: EC.x0 - 1.2, xb: x5 + 1.25 }));
  const em = emisora(K, { h: 1.4 }); em.position.set(x5 + 0.95, 0, EC.zB + 0.1); gC.add(em);
  fundir(K, eC, 0.005); gC.add(eC, EC.g);
  const W = (i, a) => mundo([EC.pos[i][0], 0, EC.pos[i][1]], 0, a), an = i => W(i, EC.casas[i].userData.azotea), te = i => W(i, EC.casas[i].userData.techo);
  const l1 = linea(K, an(0), an(1), 'internet', { flecha: 0.08 }), l2 = linea(K, te(1), te(3), 'celular'), l3 = linea(K, te(3), te(4), 'celular');
  const l4 = linea(K, [em.position.x, 1.43, em.position.z], te(5), 'ola');
  gC.add(l1, l2, l3, l4);
  // la maestra, ya cansada, por la vereda del frente hasta la puerta de la casa que no recibió; el repartidor por la calle
  const pd = W(2, [EC.casas[2].userData.puerta[0], 0, EC.casas[2].userData.puerta[1]]);
  gC.add(linea(K, [EC.x0 - 0.35, 0.02, zAc], [pd[0], 0.02, zAc], 'visita'));
  gC.add(visita(K, [[EC.x0 - 0.35, zAc], [pd[0], zAc]], { cansancio: 0.95, tapabocas: true, semilla: 8, espera: 6, vel: 0.5, gira: Math.PI * 0.6 }));
  gC.add(linea(K, [EC.x0 - 0.5, 0.014, zFr], [xEnd - 0.2, 0.014, zFr], 'papel'));
  { const r = reparto(K, [EC.x0 - 0.5, zFr], [xEnd - 0.2, zFr], { vel: 0.5, n: 4 }); r.scale.setScalar(0.85); gC.add(r); }
  { const pp = puertaPapel(K, { n: 3 }); pp.position.set(EC.x0 - 0.9, 0, EC.zF + 0.1); pp.rotation.y = 1.2; gC.add(pp); }
  // los envíos: la luz por el cable, el sobre por los mensajes, la ola a la tele
  const pl = pulso(K, l1.userData.camino, { forma: 'luz', auto: false }), ps1 = pulso(K, l2.userData.camino, { forma: 'sobre', auto: false }), ps2 = pulso(K, l3.userData.camino, { forma: 'sobre', auto: false });
  gC.add(pl, ps1, ps2);
  const T = 12, ent = { 0: 0.3, 1: 2.5, 3: 3.9, 4: 5.4, 5: 1.3 }, vent = new THREE.Group(); vent.userData.vivo = true; gC.add(vent);   // cuándo le llega a cada casa (la 3.ª del frente no recibe)
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), seg = (t, a, b) => clamp((t - a) / (b - a));
  vent.userData.animar = t0 => {
    const t = (RT !== null ? RT : t0) % T, borra = seg(t, T - 0.9, T);
    for (const k in ent) EC.casas[k].userData.apagar(1 - seg(t, ent[k], ent[k] + 0.9) * (1 - borra));
    EC.casas[2].userData.apagar(0.6);
    pl.userData.ir(seg(t, 0.0, 2.4) || -1); ps1.userData.ir(seg(t, 2.4, 3.9) || -1); ps2.userData.ir(seg(t, 3.9, 5.4) || -1);
    l4.visible = t > 0.3 && t < T - 1.2;
  };

  window.__mvd = Object.assign(window.__mvd || {}, { red: { A: tri(EA.g), B: tri(gB), C: tri(gC) } });
  return [
    { g: gA, pieza: EA.g, anim: (t, dt) => animarTodo(gA, t, dt), luz: LUCES.dia, etq: 'Opción A',
      nombre: 'Las casas por lo que les llega',
      texto: 'Seis casas en dos hileras, cada una con su rasgo a la vista. Delante, de izquierda a derecha: la laptop con internet (la antena de wifi con sus tres arcos de señal y la laptop verde y blanca en el alféizar), el celular (su lucecita en la ventana y una túnica tendida) y el celular compartido (tres túnicas y una sola lucecita). Detrás: la tele (la antena de varillas con su luz que parpadea), la radio (el mástil fino con ondas ámbar) y la casa sin conexión: la azotea limpia, el tanque, la puerta; sin marca ni aviso, porque es una casa y nada más.',
      nota: 'Firme (plan): los cuatro tipos de conexión y que el celular puede ser compartido entre hermanos; cada rasgo dice qué llega, no qué falta. Estimado: las antenas y los arcos van exagerados para leerse a escala de juego; el tendedero de túnicas es mi manera de decir compartido sin letrero. ' + `${kt(tri(EA.g))} triángulos.`,
      motor: 'En el juego: cada casa de las 12 es una casaRed; casa.userData.cambiar({ conexion }) la rehace cuando la red cambia (de nada a celular, de celular a laptop con los saberes); etapa suma arcos de señal.' },
    { g: gB, pieza: gB, anim: (t, dt) => animarTodo(gB, t, dt), luz: LUCES.dia, etq: 'Opción B',
      nombre: 'Una misma casa y los estados de su ventana, con la visita',
      texto: 'La misma casa cuatro veces, de izquierda a derecha: encendida (le llegó la lección: el azul, la luz que cae sobre la vereda y la cortina recogida); apagándose (hace rato que no le llega nada: la luz a la mitad y la cortina a medio correr, sin parpadeo, muy despacio); apagada (la cortina casi cerrada, la pantalla en reposo y la antena quieta); y recuperada: la maestra con tapabocas en la puerta, una niña con su laptop que sale a recibirla y la ventana otra vez azul. Entre las azoteas, el cable de internet.',
      nota: 'Firme (plan): la ventana se apaga despacio, nunca se dice se desconectó; una visita la vuelve a encender. Estimado: los tiempos de la luz y la cortina (apagar(p) va de 0 a 1 y el juego lo mueve a su ritmo); el tapabocas celeste, de 2020. ' + `${kt(tri(gB))} triángulos.`,
      motor: 'En el juego: la ventana de una casa que pasa varios envíos sin recibir sube su p de a poco (apagar(p)); la visita (visita(K, camino, { tapabocas })) la lleva a 0.' },
    { g: gC, pieza: gC, anim: (t, dt) => animarTodo(gC, t, dt), reco: true, luz: LUCES.dia, etq: 'Opción C',
      nombre: 'Una manzana con sus líneas y un envío que corre',
      texto: 'Seis casas y todas las líneas del gesto. El envío entra por dos casas: por la laptop de la primera, de donde corre una lucecita por el cable hasta la segunda y sigue como un sobre celeste por el aire, de celular a celular; y por la torre de la tele y la radio, cuya ola llega a la antena de la casa de la tele. A medida que llega, cada ventana se enciende. Una casa de la hilera del frente no recibe por la red: su ventana sigue apagándose despacio, y por la vereda viene la maestra, ya cansada (el paso corto, el tronco inclinado, la cabeza baja), con su bolso y su tapabocas, por su senda de huellas. En la calle del frente, el repartidor en bicicleta con los cuadernillos, y la mesita de reparto con la canasta de alimentos junto a ellos.',
      nota: 'Recomiendo esta: en una sola vista se entiende el gesto (la red llega rápido a los que ya están conectados; la visita y el papel alcanzan al resto) y se ven las cuatro vías sin un solo letrero. Alternativa a/b del envío: la lucecita va por el cable y el sobre por los mensajes; si se prefiere uno solo, pulso(K, camino, { forma }) lo cambia a luz o a sobre en todas. Licencia declarada: la canasta de alimentos junto a los cuadernillos, que en la realidad no siempre iban juntos (aquí la mesita está en la esquina, sin escuela). ' + `${kt(tri(gC))} triángulos.`,
      motor: 'En el juego: pulso(K, linea.userData.camino, { auto: false }).userData.ir(u) mueve el envío al ritmo de la animación de 3 s; cada casa que recibe llama a casa.userData.apagar(0); la que no, sigue su p.' },
  ];
}
