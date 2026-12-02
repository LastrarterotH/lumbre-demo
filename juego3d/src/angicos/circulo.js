/* ============================================================
   angicos/circulo · fila 1 de la hoja: EL EMBLEMA (docs/era13-plan.md, «El lugar» y «La hoja de bocetos»)
   EL CÍRCULO DE CULTURA de las 40 horas de Angicos (enero a abril de 1963): los adultos del pueblo sentados en semicírculo,
   en bancos y en las sillas que traían de su casa, frente a la pared encalada donde se proyecta la ficha de la palabra
   generadora (la primera fue «belota», del levantamiento del universo vocabular), con su dibujo, la palabra y la palabra
   partida en sílabas; el coordinador (un estudiante universitario de Natal) de pie al costado de la luz; el proyector de
   diapositivas sobre una mesa, detrás de la gente.
   Lo firme: «belota» como primera palabra (28-I-1963); unos 300 adultos (domésticas, obreros, trabajadores rurales,
   albañiles, artesanos, lavanderas, choferes); los coordinadores, estudiantes en su mayoría universitarios; el método
   proyectaba en las paredes de salas improvisadas las fichas con escenas y palabras de la vida local (revista Darcy, UnB;
   los «slides de la experiencia de Angicos» se conservan y se han estudiado); la Matriz de São José (1836) en la plaza
   José da Penha; el Pico do Cabugi, el cono de 590 m del municipio.
   Lo estimado (dicho en cada tarjeta): la sala (una casa del pueblo, abierta para mirar adentro como se abren las piezas en
   el juego), que las clases fueran de noche, la luz (si había corriente o batería: por verificar), el modelo del proyector,
   el dibujo de la ficha (la hamaca con sus belotas: se repite que la belota es el adorno colgante de la hamaca o de los
   arreos), la forma de la Matriz (no se encontraron fotos) y que el Cabugi se vea desde el pueblo (está a unos kilómetros,
   junto a la BR-304).
   A escala de juego: la sala mide 4,1 × 3 baldosas, el hastial de la ficha sube a 2,7 y la ficha mide 2 × 1,25; la gente
   mide 0,9 de pie. Lo que crece por etapas: 1, siete en los bancos; 2, la segunda fila con las sillas de cada casa y la
   pizarra de las familias; 3, el círculo lleno (veinte), los niños en el piso y la pared de las palabras ya aprendidas.
   Exporta circulo(K, { etapa, palabra, encendido }) para el juego, FILA y opciones(K) para la hoja.
   ============================================================ */
import * as THREE from 'three';
import {
  AN, pon, r2, O, h3, fundir, animarTodo, mirar, propia, cinta, lamina, brillo, matFicha, texPalabra, techoTeja, pisoSala,
  casa, FACHADAS, matriz, cruzeiro, cabugi, serras, suelo, mandacaru, xiquexique, juazeiro, algaroba, carnauba, matorral, lajedo,
  banco, silla, tamborete, mesa, proyector, bateria, farol, pizarra, pote, gente, LUCES, geoHastial,
} from './comun.js';

export const FILA = {
  titulo: '1 · El círculo de cultura', lista: true, clase: 'ancha', propio: true,
  sub: 'el emblema: el círculo de las 40 horas de Angicos (1963), los adultos en semicírculo frente a la pared encalada con la ficha de «belota» proyectada, el coordinador junto a la luz, la Matriz de São José y el Pico do Cabugi. Cada tarjeta se encuadra sola',
};

/* ---------- las medidas, en baldosas ---------- */
export const M = {
  sala: { x0: -2.0, x1: 2.0, z0: -1.4, z1: 1.5, h: 1.5, cumbre: 2.7, grueso: 0.12 },
  ficha: { x: 0.2, y: 1.37, w: 2.0, h: 1.25 },      // el centro de la ficha sobre el hastial
  proy: { x: 1.25, z: 0.5, mesa: 0.5, caja: 0.16 },  // la mesa del proyector, detrás de la gente
  coord: [1.47, -1.02],                            // el coordinador, de pie al costado derecho de la luz
};
const C = () => [M.ficha.x, M.sala.z0 + M.sala.grueso / 2];   // el centro del semicírculo: la ficha en la pared

/* ---------- la sala ---------- */
/* el hastial de la ficha (la pared del fondo, que sube hasta la cumbrera), la pared de la ventana, los muros cortados del
   frente y del costado, el piso de ladrillo y el canto de teja del alero sobre el hastial */
function sala(K, { etapa = 1, palabra = 'BELOTA', noche = true } = {}) {
  const g = new THREE.Group(), S = M.sala, W = S.x1 - S.x0 + S.grueso, gz = S.z0;
  // EL HASTIAL: un muro de cal con su pico (la casa no tiene cielo raso: la teja se ve desde adentro)
  const s = new THREE.Shape(); s.moveTo(-W / 2, 0); s.lineTo(W / 2, 0); s.lineTo(W / 2, S.h); s.lineTo(0, S.cumbre); s.lineTo(-W / 2, S.h); s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, { depth: S.grueso, bevelEnabled: false }); geo.translate(0, 0, -S.grueso / 2);
  pon(g, K.malla(propia(geo), AN.cal, O(0.004)), 0, 0, gz);
  // el canto de teja del alero, que sigue el pico del hastial, y la cumbrera de madera que asoma
  for (const sx of [-1, 1]) {
    const L = Math.hypot(W / 2, S.cumbre - S.h) + 0.12, a = Math.atan2(S.cumbre - S.h, W / 2);
    const t = K.malla(K.caja(r2(L), 0.05, 0.3), AN.teja, O(0.002)); t.position.set(sx * W / 4, (S.h + S.cumbre) / 2 + 0.05, gz - 0.03); t.rotation.z = -sx * a; g.add(t);
    const tt = K.malla(K.caja(r2(L), 0.03, 0.31), AN.tejaD, { sinTinta: true }); tt.position.set(sx * W / 4, (S.h + S.cumbre) / 2 + 0.085, gz - 0.03); tt.rotation.z = -sx * a; g.add(tt);
  }
  const cum = K.malla(K.caja(0.07, 0.07, 0.5), AN.maderaD, O(0.0015)); cum.position.set(0, S.cumbre - 0.06, gz + 0.25); g.add(cum);
  // LA PARED DE LA VENTANA (a la izquierda, mira a +x), con su ventana y el farol colgado
  const L = S.z1 - S.z0;
  pon(g, K.malla(K.caja(S.grueso, S.h, L), AN.cal, O(0.004)), S.x0, S.h / 2, (S.z0 + S.z1) / 2);
  pon(g, K.malla(K.caja(0.008, 0.16, L - 0.12), AN.ocre, { sinTinta: true }), S.x0 + S.grueso / 2 + 0.004, 0.08, (S.z0 + S.z1) / 2);   // la barra pintada de adentro
  pon(g, K.malla(K.caja(r2(W), 0.16, 0.008), AN.ocre, { sinTinta: true }), 0, 0.08, gz + S.grueso / 2 + 0.004);
  const ven = new THREE.Group(); ven.position.set(S.x0 + S.grueso / 2 + 0.004, 0.72, 0.5); ven.rotation.y = Math.PI / 2; g.add(ven);
  pon(ven, K.malla(K.caja(0.3, 0.36, 0.01), noche ? '#1c2034' : '#c9d6dc', { sinTinta: true }), 0, 0, 0);
  for (const sx of [-1, 1]) { const p = new THREE.Group(); p.position.set(sx * 0.15, 0, 0.01); p.rotation.y = -sx * 1.3; ven.add(p); pon(p, K.malla(K.caja(0.15, 0.36, 0.016), AN.anil, O(0.001)), sx * 0.075, 0, 0); }
  pon(ven, K.malla(K.caja(0.36, 0.025, 0.05), AN.calS, O(0.001)), 0, -0.19, 0.02);
  // LOS MUROS CORTADOS del frente (con el vano de la puerta) y del costado derecho: bajos, con el corte más oscuro
  const corte = (x, z, w, d) => { pon(g, K.malla(K.caja(w, 0.24, d), AN.cal, O(0.003)), x, 0.12, z); pon(g, K.malla(K.caja(w + 0.002, 0.012, d + 0.002), AN.calS, { sinTinta: true }), x, 0.245, z); };
  corte((S.x0 + -0.45) / 2, S.z1, -0.45 - S.x0, S.grueso); corte((0.45 + S.x1) / 2, S.z1, S.x1 - 0.45, S.grueso);
  corte(S.x1, (S.z0 + S.z1) / 2, S.grueso, L);
  pon(g, K.malla(K.caja(0.9, 0.03, 0.2), AN.calS, O(0.0015)), 0, 0.015, S.z1 + 0.04);                                  // la soleira de la puerta
  // el piso de ladrillo
  const piso = pisoSala(K, S.x1 - S.x0, L); piso.position.set((S.x0 + S.x1) / 2, 0.004, (S.z0 + S.z1) / 2); g.add(piso);
  // el pote del agua en el rincón y la soga con la ropa colgada no: la sala es sobria
  const pt = pote(K); pt.position.set(S.x0 + 0.25, 0, S.z0 + 0.28); g.add(pt);
  // LA PARED DE LAS PALABRAS (etapa 3): las fichas de las palabras ya trabajadas, clavadas en la pared de la ventana
  if (etapa >= 3) ['BELOTA', 'VOTO'].forEach((p, i) => { const l = lamina(K, K.matMapa(texPalabra(p)), 0.4, 0.15); l.position.set(S.x0 + S.grueso / 2 + 0.006, 1.12, -0.6 + i * 0.5); l.rotation.y = Math.PI / 2; g.add(l); });
  return g;
}

/* ---------- la luz de la ficha ---------- */
/* EL HAZ: la pirámide de luz del objetivo a las cuatro esquinas de la ficha (aditiva, sin escribir profundidad) */
function haz(K, a, F, z, { k = 0.16 } = {}) {
  const v = [[F.x - F.w / 2, F.y - F.h / 2], [F.x + F.w / 2, F.y - F.h / 2], [F.x + F.w / 2, F.y + F.h / 2], [F.x - F.w / 2, F.y + F.h / 2]].map(([x, y]) => [x, y, z]);
  const pos = [];
  for (let i = 0; i < 4; i++) pos.push(...a, ...v[i], ...v[(i + 1) % 4]);
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  const m = new THREE.Mesh(propia(geo), new THREE.MeshBasicMaterial({ color: '#ffd896', transparent: true, opacity: k, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
  m.castShadow = false; m.receiveShadow = false; m.renderOrder = 5;
  return m;
}

/* ---------- la gente del círculo ---------- */
/* los asientos: dos filas en arco alrededor de la ficha, abiertas hacia el lado del proyector (la luz pasa por el hueco y nadie
   le tapa la ficha a la cámara del juego). Fila 1, bancos; fila 2, las sillas de cada casa; el piso, los niños. */
const FILA1 = [-92, -74, -56, -38, -20, -2, 14], FILA2 = [-87, -72, -57, -42, -27, -12, 3], PISO = [-60, -40];
const TIPOS1 = ['lavandera', 'campesino', 'albanil', 'campesina', 'vaquero', 'mayor', 'campesino'];
const TIPOS2 = ['campesina', 'albanil', 'senor', 'campesino', 'campesina', 'lavandera', 'campesino'];
function enArco(R, gr) { const [cx, cz] = C(), a = gr * Math.PI / 180; return [cx + R * Math.sin(a), cz + R * Math.cos(a)]; }
function asientos(K, etapa, semilla) {
  const g = new THREE.Group(), gente_ = [], [cx, cz] = C(), fy = M.ficha.y;
  const mira = (x, z) => mirar(x, z, cx, cz);
  // fila 1: los bancos de a dos (el último, un tamborete)
  for (let i = 0; i < FILA1.length; i += 2) {
    const a = FILA1[i], b = FILA1[i + 1];
    if (b === undefined) { const [x, z] = enArco(1.26, a); const t = tamborete(K); t.position.set(x, 0, z); g.add(t); continue; }
    const [x, z] = enArco(1.26, (a + b) / 2), bc = banco(K, { L: 0.6 }); bc.position.set(x, 0, z); bc.rotation.y = (a + b) / 2 * Math.PI / 180; g.add(bc);
  }
  FILA1.forEach((a, i) => { const [x, z] = enArco(1.26, a); gente_.push(gente(K, x, z, mira(x, z), { tipo: TIPOS1[i], semilla: semilla + i, pose: 'sentado', e: { asiento: i === FILA1.length - 1 ? 0.19 : 0.225 } })); });
  if (etapa >= 2) FILA2.forEach((a, i) => {
    const [x, z] = enArco(1.98, a), r = mira(x, z);
    if (i % 3 === 1) { const t = tamborete(K); t.position.set(x, 0, z); g.add(t); } else { const s = silla(K, { asiento: i % 2 ? '#c9a46a' : undefined }); s.position.set(x, 0, z); s.rotation.y = r; g.add(s); }
    gente_.push(gente(K, x, z, r, { tipo: TIPOS2[i], semilla: semilla + 20 + i, pose: 'sentado', e: { asiento: i % 3 === 1 ? 0.19 : 0.23 } }));
  });
  if (etapa >= 3) PISO.forEach((a, i) => { const [x, z] = enArco(0.82, a); gente_.push(gente(K, x, z, mira(x, z), { tipo: i % 2 ? 'nina' : 'nino', semilla: semilla + 40 + i, pose: 'suelo' })); });
  // el coordinador, de pie al costado de la luz, con la varita que señala la palabra
  const [kx, kz] = M.coord, co = gente(K, kx, kz, mirar(kx, kz, 0.2, 1.4), { tipo: 'coordinador', semilla: semilla + 3, pose: 'narrar' });
  gente_.push(co);
  // la coordinadora que anota (etapa 3), sentada junto al proyector
  if (etapa >= 3) { const [x, z] = [M.proy.x + 0.12, M.proy.z + 0.45], s = tamborete(K); s.position.set(x, 0, z); g.add(s); gente_.push(gente(K, x, z, mirar(x, z, cx, cz), { tipo: 'coordinadora', semilla: semilla + 7, pose: 'sentado', e: { asiento: 0.19 }, lleva: 'cuaderno' })); }
  return { muebles: g, gente: gente_ };
}

/* ---------- EL EMBLEMA ----------
   circulo(K, { etapa: 1 | 2 | 3, palabra: 'BELOTA', encendido: true, noche: true, haz: 0..1 }) → Group (la base en y = 0;
   la ficha en el hastial del fondo, mirando a +z; la sala abierta por el frente y por el costado +x). userData: { alto, base,
   etapa, ficha: [x, y, z] (el centro de la ficha), asientos } */
export function circulo(K, { etapa = 1, palabra = 'BELOTA', encendido = true, noche = true, haz: kHaz = 1, semilla = 1 } = {}) {
  const g = new THREE.Group(), solido = new THREE.Group(), vivos = new THREE.Group(), F = M.ficha, S = M.sala, zf = S.z0 + S.grueso / 2 + 0.003;
  solido.add(sala(K, { etapa, palabra, noche }));
  // LA FICHA en la pared: encendida es la luz de la sala; apagada, un rectángulo de cal con el dibujo apenas
  const fi = lamina(K, matFicha(K, palabra, encendido), F.w, F.h); fi.position.set(F.x, F.y, zf); fi.userData.vivo = true; vivos.add(fi);
  // EL PROYECTOR sobre la mesa y el cajón, mirando a la ficha; la batería en el piso con su cable
  const P = M.proy, mz = mesa(K, { w: 0.42, d: 0.32, h: P.mesa }); mz.position.set(P.x, 0, P.z); solido.add(mz);
  pon(solido, K.malla(K.caja(0.24, P.caja, 0.24), AN.maderaL, O(0.0015)), P.x, P.mesa + P.caja / 2, P.z);
  const rot = mirar(P.x, P.z, F.x, zf), pr = proyector(K, { encendido }); pr.position.set(P.x, P.mesa + P.caja, P.z); pr.rotation.y = rot; solido.add(pr);
  const ba = bateria(K); ba.position.set(P.x + 0.3, 0, P.z + 0.1); ba.rotation.y = 0.4; solido.add(ba);
  solido.add(cinta(K, [P.x + 0.27, 0.12, P.z + 0.1], [P.x + 0.12, P.mesa, P.z + 0.08], 0.012, '#2a2a2e', { sinTinta: true }));
  // la pizarra de las familias (etapa 2), a la izquierda de la ficha, vuelta hacia la gente
  if (etapa >= 2) { const pz = pizarra(K, { palabra }); pz.position.set(-1.25, 0, -1.0); pz.rotation.y = 0.55; solido.add(pz); }
  // el farol de la sala, colgado en la pared de la ventana (apagado cuando la ficha es la única luz)
  const fa = farol(K, { encendido: !noche && false }); fa.position.set(S.x0 + 0.12, 1.0, -0.15); solido.add(fa);
  pon(solido, K.malla(K.caja(0.1, 0.02, 0.03), AN.maderaD, O(0.001)), S.x0 + 0.1, 1.2, -0.15);
  // LA GENTE y sus asientos
  const A = asientos(K, etapa, semilla); solido.add(A.muebles); A.gente.forEach(p => vivos.add(p));
  // LA LUZ: el haz, el cono de la luz que pinta la pared (y la sombra de las cabezas) y el rebote cálido de la ficha
  if (encendido) {
    const lw = new THREE.Vector3(...pr.userData.lente).applyAxisAngle(new THREE.Vector3(0, 1, 0), rot).add(pr.position);
    if (kHaz > 0) vivos.add(haz(K, [lw.x, lw.y, lw.z], F, zf + 0.002, { k: 0.15 * kHaz }));
    const sp = new THREE.SpotLight('#ffd49a', noche ? 9 : 3, 6, 0.36, 0.45, 1.1); sp.position.copy(lw); sp.target.position.set(F.x, F.y, zf);
    sp.castShadow = true; sp.shadow.mapSize.set(1024, 1024); sp.shadow.bias = -0.0008; sp.shadow.camera.near = 0.2;
    vivos.add(sp, sp.target);
    const reb = new THREE.PointLight('#ffc27a', noche ? 2.2 : 0.6, 3.4, 1.4); reb.position.set(F.x, 0.95, zf + 0.75); vivos.add(reb);
  }
  vivos.userData.vivo = true;
  fundir(K, solido, 0.005);
  g.add(solido, vivos);
  g.userData = { alto: S.cumbre + 0.1, base: [S.x1 - S.x0 + 0.2, S.z1 - S.z0 + 0.3], etapa, ficha: [F.x, F.y, zf], asientos: A.gente.length };
  return g;
}

/* ---------- lo de la hoja: el pueblo, la plaza, la Matriz y el Cabugi ---------- */
/* la plaza de la Matriz: el piso claro, el cruzeiro, los bancos y dos algarobas */
function plaza(K, x, z, { semilla = 1 } = {}) {
  const g = new THREE.Group();
  const m = matriz(K); m.position.set(x, 0, z); g.add(m);
  const cz = cruzeiro(K); cz.position.set(x + 0.9, 0, z + 1.75); g.add(cz);
  [[x - 1.2, z + 1.6, 0.85], [x + 1.6, z + 0.6, 0.8]].forEach(([ax, az, s], i) => { const a = algaroba(K, s, semilla + i); a.position.set(ax, 0, az); g.add(a); });
  return g;
}
/* el telón del horizonte: el Cabugi con las serras bajas a los lados */
function horizonte(K, x, z, { alto = 2.7, r = 2.1 } = {}) {
  const g = new THREE.Group();
  const c = cabugi(K, { alto, r }); c.position.set(x, 0, z); g.add(c);
  const s1 = serras(K, 2.4, { alto: 0.5, semilla: 2, n: 3 }); s1.position.set(x - 2.5, 0, z + 0.3); g.add(s1);
  return g;
}
/* la caatinga suelta de la hoja: mandacarus, xique-xiques, el matorral y las lajas */
function caatinga(K, sitios, { semilla = 1, verde = false } = {}) {
  const g = new THREE.Group(), mat = [];
  sitios.forEach(([t, x, z, s = 1], i) => {
    if (t === 'm') { const p = mandacaru(K, s, semilla + i); p.position.set(x, 0, z); g.add(p); }
    else if (t === 'x') { const p = xiquexique(K, s, semilla + i); p.position.set(x, 0, z); g.add(p); }
    else if (t === 'j') { const p = juazeiro(K, s, semilla + i); p.position.set(x, 0, z); g.add(p); }
    else if (t === 'a') { const p = algaroba(K, s, semilla + i); p.position.set(x, 0, z); g.add(p); }
    else if (t === 'c') { const p = carnauba(K, s, semilla + i); p.position.set(x, 0, z); g.add(p); }
    else if (t === 'l') g.add(lajedo(K, x, z, { s, semilla: semilla + i }));
    else mat.push([x, z, s]);
  });
  if (mat.length) g.add(matorral(K, mat, { verde, semilla }));
  return g;
}

/* ---------- las tres opciones ---------- */
export function opciones(K) {
  const vivo = grupo => (t, dt) => animarTodo(grupo, t, dt);
  const tri = o => { let n = 0; o.traverseVisible(h => { if (h.isMesh && h.geometry) { const q = h.geometry.index ? h.geometry.index.count : h.geometry.getAttribute('position').count; n += q / 3 * (h.isInstancedMesh ? h.count : 1); } }); return Math.round(n); };
  const k = n => Math.round(n / 1000) + ' k', S = M.sala;
  const libreSala = (x, z) => !(x > S.x0 - 0.2 && x < S.x1 + 0.2 && z > S.z0 - 0.2 && z < S.z1 + 0.25);

  // A: de noche, el círculo lleno y la ficha encendida como única luz
  const cA = circulo(K, { etapa: 3, noche: true, semilla: 1 });
  const gA = new THREE.Group(), eA = new THREE.Group();
  eA.add(suelo(K, 4.75, 3.6, 0.02, 0.1, { semilla: 3, matas: 0.5, libre: libreSala }));
  eA.add(caatinga(K, [['m', 2.2, -1.25, 0.85], ['x', 2.2, 1.68, 0.8], ['b', -2.2, 1.75, 0.7], ['b', 2.22, 0.3, 0.6]], { semilla: 4 }));
  fundir(K, eA, 0.005); gA.add(cA, eA);

  /* el fondo de B y C: la Matriz en la esquina de atrás a la izquierda, con su fachada a +x (hacia la plaza), y el Cabugi en
     el borde de atrás, a la derecha: la mitad de adelante de su falda apoya en la tierra (como los montes de Conwy) */
  const fondo = (e, { semilla = 1 } = {}) => {
    const m = matriz(K); m.rotation.y = Math.PI / 2; m.position.set(-3.15, 0, -2.45); e.add(m);
    pon(e, K.malla(K.caja(1.3, 0.012, 1.7), AN.polvo, { sinTinta: true, sombra: false }), -1.25, 0.006, -2.5);     // el piso claro del atrio
    const cz = cruzeiro(K); cz.position.set(-0.75, 0, -2.15); e.add(cz);
    e.add(horizonte(K, 1.45, -3.35, { alto: 2.6, r: 1.55 }));
    return e;
  };
  const libreFondo = (x, z) => !(x < -1.1 && z < -1.55) && Math.hypot(x - 1.45, z + 3.35) > 1.65;

  // B: al atardecer: el círculo en su casa, con la plaza de la Matriz y el Cabugi detrás
  const cB = circulo(K, { etapa: 2, noche: false, haz: 0.45, semilla: 11 });
  const gB = new THREE.Group(), eB = new THREE.Group();
  eB.add(suelo(K, 7.3, 6.3, -0.7, -0.95, { semilla: 5, matas: 0.35, libre: (x, z) => libreSala(x, z) && libreFondo(x, z) && !(x < -2.4 && z > -1.0) }));
  fondo(eB, { semilla: 6 });
  const cB1 = casa(K, { w: 1.0, d: 0.8, muro: FACHADAS[1][0], barra: FACHADAS[1][1], puerta: FACHADAS[1][2], semilla: 30, abierta: true }); cB1.position.set(-3.6, 0, 0.35); cB1.rotation.y = Math.PI / 2; eB.add(cB1);
  eB.add(caatinga(K, [['m', 2.45, -1.45, 0.95], ['x', 2.45, 1.6], ['b', 2.5, 0.2, 0.8], ['c', -0.25, -2.75, 1.0], ['j', -3.75, -0.9, 0.85], ['b', -3.9, 1.6, 0.8], ['m', 2.95, -2.2, 0.8], ['b', -0.5, -3.4], ['l', -2.0, -3.2, 0.7]], { semilla: 7 }));
  fundir(K, eB, 0.005); gB.add(cB, eB);
  [['vaquero', -2.6, -1.2, 1.2, 'quieto'], ['senor', -1.6, -1.85, 2.2, 'andar'], ['campesina', -2.95, 1.25, 1.2, 'andar']]
    .forEach(([t, x, z, r, pose], i) => gB.add(gente(K, x, z, r, { tipo: t, semilla: 60 + i, pose, lleva: i === 2 ? 'silla' : null })));

  // C: LA LLEGADA: la calle del pueblo al caer la tarde, la gente que llega con su silla o su banco hacia la sala donde ya
  // está encendida la ficha; la Matriz y el Cabugi al fondo
  const cC = circulo(K, { etapa: 1, noche: false, haz: 0.8, semilla: 21 });
  const gC = new THREE.Group(), eC = new THREE.Group();
  const calle = { z0: 1.72, z1: 2.72 };
  eC.add(suelo(K, 7.7, 7.15, -0.55, -0.42, { semilla: 9, matas: 0.35, libre: (x, z) => libreSala(x, z) && libreFondo(x, z) && !(z > calle.z0 - 0.1 && z < calle.z1 + 0.1) && !(z > 0.6 && z < 1.65 && (x < -2.1 || x > 2.15)) }));
  pon(eC, K.malla(K.caja(7.7, 0.012, calle.z1 - calle.z0), AN.calle, { sinTinta: true, sombra: false }), -0.55, 0.006, (calle.z0 + calle.z1) / 2);   // la calle de tierra pisada
  // las casas a los dos lados de la sala, frente a la calle
  [[-3.4, 1.0, 1, -1, false], [2.8, 0.8, 4, 1, true]].forEach(([x, w, f, lado, plat], i) => {
    const [mu, ba, pu] = FACHADAS[f];
    const c = casa(K, { w, d: 0.8, muro: mu, barra: ba, puerta: pu, semilla: 40 + i, abierta: true, platibanda: plat, lado, ventanas: 1 }); c.position.set(x, 0, 1.1); eC.add(c);
  });
  fondo(eC, { semilla: 8 });
  eC.add(caatinga(K, [['x', -2.4, 3.2, 0.8], ['b', 0.9, 3.25, 0.6], ['m', 3.0, 3.1, 0.8], ['m', 2.5, -1.4, 0.95], ['j', -3.75, -0.7, 0.85], ['c', -0.25, -2.75, 1.0], ['b', 2.6, 0.1, 0.7], ['b', -0.5, -3.4], ['l', -2.0, -3.2, 0.7], ['m', 2.95, -2.2, 0.8]], { semilla: 10 }));
  fundir(K, eC, 0.005); gC.add(cC, eC);
  // los que llegan por la calle: con la silla al hombro, con el banco, con el tamborete; la lavandera, los niños
  const P = [
    ['campesino', 2.95, 2.15, -1.45, 'andar', 'silla'], ['campesina', 2.35, 2.42, -1.5, 'andar', 'silla'], ['albanil', 1.7, 2.12, -1.6, 'andar', 'banco'],
    ['nino', 1.25, 2.5, -1.3, 'andar', null], ['vaquero', 0.95, 2.05, -2.6, 'quieto', null],
    ['mayor', -0.95, 2.2, 2.4, 'andar', 'tamborete'], ['campesino', -1.75, 2.4, 1.6, 'andar', 'banco'], ['nina', -2.3, 2.15, 1.5, 'andar', null], ['lavandera', -3.0, 2.45, 1.45, 'andar', 'silla'],
  ];
  P.forEach(([t, x, z, r, pose, lleva], i) => gC.add(gente(K, x, z, r, { tipo: t, semilla: 80 + i, pose, lleva })));
  // la coordinadora que espera en la puerta, con su cuaderno
  gC.add(gente(K, 0.5, 1.72, 0.5, { tipo: 'coordinadora', semilla: 95, pose: 'quieto', lleva: 'cuaderno' }));

  const nA = tri(cA);
  window.__angicos = Object.assign(window.__angicos || {}, { circulo: { A: nA, B: tri(cB), C: tri(cC) } });
  return [
    { g: gA, pieza: cA, anim: vivo(gA), luz: LUCES.noche,
      nombre: 'De noche, la ficha como única luz',
      texto: 'La sala de una casa del pueblo, abierta para mirar adentro: veinte adultos del pueblo en semicírculo (en los bancos, en las sillas y en los tamboretes que cada uno trajo de su casa; los niños en el piso), de frente al hastial encalado donde está proyectada la ficha de la primera palabra: la hamaca con sus belotas, «BELOTA» y debajo «BE-LO-TA». El coordinador, de pie al costado de la luz, conversa con ellos; la coordinadora anota junto al proyector. El haz cruza la sala desde la mesa del fondo, y es la única luz: la ficha alumbra las caras. A la izquierda, la pizarra con las familias (BA BE BI BO BU, LA LE LI LO LU, TA TE TI TO TU) y, en la pared, las palabras ya trabajadas.',
      nota: `Firme: «belota» la primera palabra (28-I-1963); los coordinadores, estudiantes universitarios; la ficha proyectada en la pared de una sala improvisada; las familias silábicas. Estimado: que fuera de noche, la luz (corriente o batería: por verificar), el modelo del proyector, el dibujo de la ficha (se repite que la belota es el adorno colgante de la hamaca) y la sala. El círculo: ${k(nA)} triángulos.`,
      motor: 'En el juego: así se ve un círculo abierto (se toca la casa y se abre). Por etapas: siete en los bancos; la segunda fila con las sillas y la pizarra; el círculo lleno, los niños y la pared de las palabras. La ficha cambia con la palabra elegida.' },
    { g: gB, pieza: cB, anim: vivo(gB), luz: LUCES.atardecer,
      nombre: 'Al atardecer, con la Matriz y el Cabugi',
      texto: 'Lo mismo, a la hora en que se vuelve del trabajo: el cielo naranja, la ficha ya encendida (el haz apenas se ve con la luz del día) y la segunda fila llegando con sus sillas. Detrás, la plaza con la Matriz de São José, blanca, de una torre, con el cruzeiro delante, y en el horizonte el Pico do Cabugi, el cono que el pueblo llama volcán, recortado contra el cielo, con las serras bajas a los lados. La caatinga gris de la seca, los mandacarus y las carnaúbas.',
      nota: 'Firme: la Matriz en la plaza José da Penha (la parroquia es de 1836); el Cabugi, cono de 590 m en el municipio. Estimado: la forma de la Matriz (no se encontraron fotos: torre única, frontón de volutas y pilastras amarillas, típicos del sertón), que el Cabugi se vea desde el pueblo (está junto a la BR-304) y las distancias, apretadas para que entren en la tarjeta.',
      motor: 'En el juego: el atardecer es la hora de la llegada y de cada día (los adultos trabajan de día; de noche se encienden los círculos). La Matriz va al fondo con la plaza; el Cabugi, de telón.' },
    { g: gC, pieza: cC, anim: vivo(gC), reco: true, luz: LUCES.anochecer,
      nombre: 'La llegada: la calle del pueblo al caer la tarde',
      texto: 'La primera vista de la época: la calle de tierra con sus casas bajas de colores (fachada plana, zócalo pintado, puerta y ventanas de madera, teja colonial) y, en medio, la casa del círculo abierta, con la ficha de «belota» ya encendida en la pared y los primeros sentados. Por la calle llega la gente con lo que trae para sentarse: la silla al hombro, el banco, el tamborete en la mano; un vaquero con su sombrero de cuero, una lavandera, una señora mayor, los niños. La coordinadora espera en la puerta con su cuaderno. Al fondo, la Matriz y el Cabugi contra el cielo del anochecer.',
      nota: 'Recomiendo esta para la llegada: se reconoce el lugar (la Matriz, el Cabugi, la caatinga, las casas del sertón) y se entiende qué pasa (la gente va hacia la luz de la palabra) sin leer nada. Firme: los oficios de los alumnos (Germano, 1997). Estimado: que cada uno llevara su asiento (es lo habitual en las fotos de los círculos de la época, sin confirmar para Angicos), la calle y la casa abierta.',
      motor: 'En el juego: así abre la época en el celular. Al anochecer, la gente del pueblo camina con su silla hacia los círculos abiertos; cada círculo que se abre enciende su ficha.' },
  ];
}
