/* ============================================================
   newlanark/molinos · fila 1 de la hoja: EL HÉROE (docs/era18-plan.md, docs/era18-referencias.md)
   Los molinos de algodón de New Lanark hacia 1816-1820, movidos por el Clyde:
   - Mill 1 (1785, rehecho en 1787 tras un incendio), Mill 2 (algo posterior), Mill 3 (c. 1790-92; SE QUEMÓ EN 1819 y se
     rehízo con hierro en 1826-33) y Mill 4 (1791-93; hilado mule desde 1813);
   - arenisca en sillares, de crema a parda; 5 a 6 pisos; unos 45-50 m por 11-12; 15 vanos por piso; el frontón central de
     3 vanos; el techo a cuatro aguas de pizarra con buhardillas chicas; tres ruedas por molino;
   - el canal (el lade) que trae el agua del azud; el río pardo de turba; nada de vapor, gas ni ferrocarril.
   A y B van a 8 m por baldosa (la escala de Yverdon); C, a 2,5 (el adentro, con la gente a su escala).
   ============================================================ */
import * as THREE from 'three';
import { NL, ESC, PIZ_M, metros, pon, caja, propia, r2, O, h3, fundir, matTablas, piedra, poligonos, matPizarra, ventanaGuillotina, enCara, puertaNL,
  techoPizarra, molino, aguaTurba, caida, canal, rueda, monitorSilencioso, ladera, arbolNL, roca, matas, suelo, sueloConHuecos, andamio,
  gente, animarTodo, juncos } from './comun.js';

export const FILA = {
  titulo: '1 · Los molinos', lista: true, clase: 'ancha', propio: true,
  sub: 'el héroe que domina el tercio del fondo: los molinos de algodón que mueve el río. A y B van a 8 m por baldosa, la escala de Yverdon (la fila de molinos mide unas 24 baldosas); C va a 2,5 para ver adentro con la gente a su escala. Cada tarjeta se encuadra sola',
};
export const ESCALA = { cuatro: 8, quemado: 8, adentro: 2.5 };   // metros por baldosa

/* ---------- A y B: la fila de los cuatro molinos junto al río ---------- */
/* los molinos (m): el largo, los pisos, la piedra, los vanos y las buhardillas; el 2 y el 4 con largo estimado */
const MOLINOS = [
  { n: 1, largo: 46, pisos: 5, tono: 'crema', vanos: 15, buh: 5 },
  { n: 2, largo: 40, pisos: 5, tono: 'arenisca', vanos: 13, buh: 4 },
  { n: 3, largo: 46, pisos: 6, tono: 'parda', vanos: 15, buh: 5 },
  { n: 4, largo: 36, pisos: 5, tono: 'arenisca', vanos: 12, buh: 3 },
];
const HUECO = 8;                                         // entre molino y molino (m)
const Z_FRENTE = 0, ANCHO = 12;                          // el frente de los molinos (el lado del río) en z = 0
const FOSO = { z0: 0, z1: 7.7, ancho: 4.4, muro: 0.6 };  // el foso de cada rueda, entre el muro del molino y el canal
const LADE = { z0: 7.7, z1: 14.1 };                      // el canal
const ORILLA = { z0: 14.1, z1: 19.1 }, RIO = { z0: 19.1, z1: 37 }, ENFRENTE = { z0: 37, z1: 41 };
const CALLE = { z0: -21, z1: -12 };
const RUEDA = { r: 3.15, y: 0.4, ancho: 3.0 }, NIVEL_LADE = -0.1, NIVEL_FOSO = -2.2;

function disponer() {
  const total = MOLINOS.reduce((s, m) => s + m.largo, 0) + HUECO * (MOLINOS.length - 1);
  let x = -total / 2;
  return MOLINOS.map(m => { const cx = x + m.largo / 2; x += m.largo + HUECO; return { ...m, cx, x0: cx - m.largo / 2, x1: cx + m.largo / 2, ruedas: [-0.33, 0, 0.33].map(f => cx + f * m.largo) }; });
}

/* la compuerta de madera sobre el muro del canal: los dos postes, el travesaño, la tabla y el torno */
export function compuerta(K, M, abierta = true) {
  const g = new THREE.Group(), w = 3.0;
  [-1, 1].forEach(s => pon(g, caja(K, r2(M(0.25)), r2(M(1.6)), r2(M(0.25)), NL.maderaD, O(0.0012)), s * M(w / 2), M(0.8 + 0.15), 0));
  pon(g, caja(K, r2(M(w + 0.5)), r2(M(0.25)), r2(M(0.3)), NL.madera, O(0.0012)), 0, M(1.75), 0);
  pon(g, K.malla(K.caja(r2(M(w - 0.2)), r2(M(1.1)), r2(M(0.12))), matTablas(K, M(w), M(1.1), 'madera'), O(0.0012)), 0, M(abierta ? 1.0 : 0.15), M(0.05));
  const torno = K.malla(K.toro(r2(M(0.4)), r2(M(0.05)), Math.PI * 2, 0.6), NL.hierro, O(0.001)); torno.position.set(M(w / 2 + 0.2), M(1.9), 0); torno.rotation.y = Math.PI / 2; g.add(torno);
  return g;
}

/* la fila entera: los cuatro molinos (o el Mill 3 quemado), los fosos, el canal, la orilla, el río y la ladera */
function frente(K, { quemado = false } = {}) {
  const M = metros(ESC), g = new THREE.Group(), vivos = new THREE.Group(), gente_ = new THREE.Group(), pieza = new THREE.Group(), D = disponer();
  const X0 = D[0].x0 - 6, X1 = D[D.length - 1].x1 + 14;
  // los molinos
  for (const m of D) {
    const roto = quemado && m.n === 3;
    const mo = molino(K, { esc: ESC, largo: m.largo, ancho: ANCHO, pisos: m.pisos, vanos: m.vanos, tono: m.tono, buhardillas: m.buh, estado: roto ? 'quemado' : 'entero', semilla: m.n, puerta: m.n === 4 || m.n === 3 });
    mo.position.set(M(m.cx), 0, M(Z_FRENTE - ANCHO / 2)); pieza.add(mo);
  }
  // el suelo: el patio de los molinos con los huecos de los fosos y del canal; la calle de atrás; la orilla
  const huecos = D.flatMap(m => m.ruedas.map(x => [x - FOSO.ancho / 2 - FOSO.muro, x + FOSO.ancho / 2 + FOSO.muro, FOSO.z0, FOSO.z1]));
  huecos.push([X0, X1, LADE.z0, LADE.z1]);
  g.add(sueloConHuecos(K, X0, X1, CALLE.z1, LADE.z1, huecos, { esc: ESC, tipo: 'patio' }));
  g.add(suelo(K, X1 - X0, CALLE.z1 - CALLE.z0, (X0 + X1) / 2, (CALLE.z0 + CALLE.z1) / 2, { esc: ESC, tipo: 'calle' }));
  g.add(suelo(K, X1 - X0, ORILLA.z1 - ORILLA.z0, (X0 + X1) / 2, (ORILLA.z0 + ORILLA.z1) / 2, { esc: ESC, tipo: 'prado', flores: 6, semilla: 4 }));
  // el camino de la orilla, pisado
  pon(g, K.malla(K.caja(r2(M(X1 - X0)), 0.004, r2(M(2.2))), NL.camino, { sinTinta: true, sombra: false }), M((X0 + X1) / 2), 0.003, M(16.2));
  g.add(suelo(K, X1 - X0, ENFRENTE.z1 - ENFRENTE.z0, (X0 + X1) / 2, (ENFRENTE.z0 + ENFRENTE.z1) / 2, { esc: ESC, tipo: 'prado', semilla: 7 }));
  // el canal y el río (corren hacia -x: el agua se toma río arriba)
  vivos.add(canal(K, X1 - X0, LADE.z1 - LADE.z0, (X0 + X1) / 2, (LADE.z0 + LADE.z1) / 2, { esc: ESC, nivel: NIVEL_LADE, vel: 0.1, flujo: [-1, 0] }));
  const rio = aguaTurba(K, X1 - X0, RIO.z1 - RIO.z0, (X0 + X1) / 2, (RIO.z0 + RIO.z1) / 2, { esc: ESC, nivel: -0.5, flujo: [-1, 0.06], vel: 0.035 }); vivos.add(rio);
  // las riberas de cantos y las rocas con espuma en el río
  [[ORILLA.z1, 1], [ENFRENTE.z0, -1]].forEach(([z, s]) => { const b = K.malla(K.caja(r2(M(X1 - X0)), r2(M(0.5)), r2(M(1.4))), '#cbbf9f', { grosor: 0.004 }); b.position.set(M((X0 + X1) / 2), -M(0.25), M(z + s * 0.4)); b.rotation.x = s * 0.35; g.add(b); });
  for (let i = 0; i < 16; i++) { const x = X0 + 8 + h3(i, 3) * (X1 - X0 - 16), z = RIO.z0 + 2 + h3(i, 4) * (RIO.z1 - RIO.z0 - 4), r = 0.8 + h3(i, 5) * 1.4, ro = roca(K, r, { esc: ESC, semilla: i, musgo: i % 3 === 0 }); ro.position.set(M(x), -M(0.6), M(z)); g.add(ro);
    const es = K.malla(K.esfera(1, 0.5), NL.espuma, { grosor: 0.002, sombra: false }); es.scale.set(M(r * 1.3), M(0.12), M(r * 0.9)); es.position.set(M(x + r * 0.9), -M(0.45), M(z)); g.add(es); }
  // las ruedas en sus fosos, con el agua que cae del canal
  for (const m of D) for (const xw of m.ruedas) {
    const quieta = quemado && m.n === 3, f = new THREE.Group(); f.position.set(M(xw), 0, 0); g.add(f);
    const zc = (FOSO.z0 + FOSO.muro + FOSO.z1) / 2, zr = zc - 0.4, hm = 0.15 + 0.34 * ESC;
    [-1, 1].forEach(s => f.add(piedra(K, FOSO.muro, hm, FOSO.z1 - FOSO.z0, s * (FOSO.ancho / 2 + FOSO.muro / 2), 0.15 - hm / 2, (FOSO.z0 + FOSO.z1) / 2, { tono: 'parda', esc: ESC, gr: 0.002 })));
    [-1, 1].forEach(s => f.add(piedra(K, FOSO.muro + 0.14, 0.22, FOSO.z1 - FOSO.z0, s * (FOSO.ancho / 2 + FOSO.muro / 2), 0.11, (FOSO.z0 + FOSO.z1) / 2, { tono: 'crema', esc: ESC, gr: 0.0015 })));
    f.add(piedra(K, FOSO.ancho, hm, FOSO.muro, 0, 0.15 - hm / 2, FOSO.z0 + FOSO.muro / 2, { tono: 'parda', esc: ESC, gr: 0.002 }));
    const agua = aguaTurba(K, FOSO.ancho, FOSO.z1 - FOSO.z0 - FOSO.muro, 0, zc, { esc: ESC, nivel: NIVEL_FOSO, flujo: [0, -1], vel: quieta ? 0 : 0.25 }); f.add(agua); f.userData.agua = agua;
    const ru = rueda(K, { esc: ESC, r: RUEDA.r, ancho: RUEDA.ancho, vel: quieta ? 0 : -0.06 - h3(xw, 1) * 0.02 }); ru.position.set(0, M(RUEDA.y), M(zr)); f.add(ru);
    if (!quieta) {
      const ca = caida(K, { esc: ESC, ancho: 2.8, alto: 1.9, avance: 0.45 }); ca.rotation.y = Math.PI; ca.position.set(0, M(NIVEL_LADE), M(FOSO.z1 - 0.02)); f.add(ca);
      const es = K.malla(K.esfera(1, 0.5), NL.espuma, { grosor: 0.002, sombra: false }); es.scale.set(M(1.8), M(0.18), M(0.7)); es.position.set(0, M(NIVEL_FOSO + 0.05), M(FOSO.z1 - 0.55)); f.add(es);
    }
    const co = compuerta(K, M, !quieta); co.position.set(0, M(0.15), M(LADE.z0 + 0.4)); f.add(co);
  }
  // la ladera arbolada detrás de la calle
  const lad = ladera(K, X1 - X0, [[CALLE.z0, 0], [CALLE.z0 - 3, 1.2], [CALLE.z0 - 7, 4.5], [CALLE.z0 - 11, 8.5], [CALLE.z0 - 15, 11]], (X0 + X1) / 2, { esc: ESC }); g.add(lad);
  for (let i = 0; i < 34; i++) {
    const x = X0 + 4 + h3(i, 11) * (X1 - X0 - 8), dz = 2 + h3(i, 12) * 12, z = CALLE.z0 - dz, y = dz < 3 ? dz * 0.4 : dz < 7 ? 1.2 + (dz - 3) * 0.83 : dz < 11 ? 4.5 + (dz - 7) : 8.5 + (dz - 11) * 0.62;
    const a = arbolNL(K, ['roble', 'fresno', 'haya', 'roble', 'abedul'][i % 5], 1.5 + h3(i, 13) * 0.8, i + 1); a.position.set(M(x), M(y) - 0.02, M(z)); g.add(a);
  }
  const yLad = z => { const dz = CALLE.z0 - z; return dz < 3 ? dz * 0.4 : dz < 7 ? 1.2 + (dz - 3) * 0.83 : dz < 11 ? 4.5 + (dz - 7) : 8.5 + (dz - 11) * 0.62; };
  g.add(matas(K, X1 - X0 - 10, 11, (X0 + X1) / 2, CALLE.z0 - 7, { esc: ESC, semilla: 3, n: 110, yDe: yLad }));
  // la orilla: pocos árboles (al frente tapan los molinos), alisos y abedules chicos, juncos y helechos
  [[X0 + 3, 39.6, 'aliso', 0.9], [X1 - 4, 39.4, 'abedul', 0.8], [D[1].x1 + HUECO / 2, 18.4, 'aliso', 0.85], [D[0].x1 + HUECO / 2, 18.3, 'abedul', 0.75], [D[2].x1 + HUECO / 2, 18.5, 'aliso', 0.8]].forEach(([x, z, t, s], i) => { const a = arbolNL(K, t, s, i + 40); a.position.set(M(x), 0, M(z)); g.add(a); });
  g.add(matas(K, X1 - X0 - 6, 1.6, (X0 + X1) / 2, ENFRENTE.z0 + 1.6, { esc: ESC, semilla: 8, n: 60 }));
  for (let i = 0; i < 5; i++) { const j = juncos(K, M(10), M(1.2), { semilla: i + 2, alto: 0.16 }); j.position.set(M(X0 + 20 + i * 38), 0, M(ORILLA.z1 - 0.8)); g.add(j); }
  // la obra del Mill 3 (B): en el frente, entre los fosos, donde la cámara la ve
  const D3 = D[2], D4 = D[3], c3 = D3.cx;
  if (quemado) {
    const an = andamio(K, 8.4, 17.2, { esc: ESC, sale: 1.6, pisos: 5 }); an.position.set(M(c3 - 7.6), 0, M(Z_FRENTE)); g.add(an);
    const an2 = andamio(K, 8, 6.9, { esc: ESC, sale: 1.4, pisos: 2, escalera: false }); an2.position.set(M(c3 + 7.6), 0, M(Z_FRENTE)); g.add(an2);
    // la cabria: el mástil con sus vientos, la pluma y la piedra colgando delante del muro
    const ca = new THREE.Group(); ca.position.set(M(c3 + 9.2), 0, M(4.8)); ca.rotation.y = -Math.PI / 2;
    pon(ca, K.malla(K.cilindro(r2(M(0.14)), r2(M(0.18)), r2(M(14)), 6), NL.maderaL, O(0.0012)), 0, M(7), 0);
    const pl = K.malla(K.cilindro(r2(M(0.1)), r2(M(0.12)), r2(M(6.6)), 5), NL.madera, O(0.001)); pl.position.set(-M(2.1), M(11.5), 0); pl.rotation.z = Math.atan2(4.2, 5); ca.add(pl);
    pon(ca, K.malla(K.cilindro(r2(M(0.035)), r2(M(0.035)), r2(M(5.6)), 3), '#d9cfb8', { sinTinta: true }), -M(4.2), M(11.2), 0);
    ca.add(piedra(K, 0.9, 0.6, 1.3, -4.2, 8.1, 0, { tono: 'parda', esc: ESC, gr: 0.0015 }));
    [[1, 1], [1, -1], [-0.3, 0]].forEach(([dx, dz]) => { const v = K.malla(K.cilindro(r2(M(0.06)), r2(M(0.06)), r2(M(14.4)), 4), NL.maderaV, O(0.001)); v.position.set(M(dx * 2.2), M(7), M(dz * 2.2)); v.rotation.set(dz * 0.16, 0, -dx * 0.16); ca.add(v); });
    g.add(ca);
    // la piedra nueva apilada, la madera labrada, el escombro sacado de adentro y la carretilla
    for (let i = 0; i < 9; i++) g.add(piedra(K, 1.2, 0.6, 0.8, c3 - 11.4 + (i % 3) * 1.3, 0.3 + Math.floor(i / 3) * 0.6, 4.4 + (i % 2) * 0.15, { tono: 'parda', esc: ESC, gr: 0.0015 }));
    for (let i = 0; i < 6; i++) pon(g, K.malla(K.caja(r2(M(4.2)), r2(M(0.35)), r2(M(0.35))), NL.maderaL, O(0.0012)), M(c3 - 5.6), M(0.18 + Math.floor(i / 3) * 0.35), M(4.4 + (i % 3) * 0.4));
    for (let i = 0; i < 8; i++) { const o = K.malla(K.roca(r2(M(0.9 + h3(i, 2) * 0.7)), i + 2), ['#6d6359', '#554c44', '#7f7466', '#8a7c6a'][i % 4], O(0.002)); o.scale.y = 0.5; o.position.set(M(c3 + 3.8 + h3(i, 3) * 2.2), M(0.2), M(2.4 + h3(i, 4) * 1.6)); g.add(o); }
    for (let i = 0; i < 3; i++) { const o = caja(K, r2(M(0.3)), r2(M(0.3)), r2(M(3.4)), NL.carbon, O(0.0012)); o.position.set(M(c3 + 4.6 + i * 0.5), M(0.5), M(3.2)); o.rotation.set(0.25, 0.4 + i * 0.5, 0.1); g.add(o); }
    const carre = new THREE.Group(); pon(carre, K.malla(K.caja(r2(M(1.1)), r2(M(0.4)), r2(M(0.7))), matTablas(K, M(1.1), M(0.7), 'madera'), O(0.0012)), 0, M(0.55), 0); const ru = K.malla(K.cilindro(r2(M(0.3)), r2(M(0.3)), r2(M(0.1)), 10), NL.maderaD, O(0.001)); ru.rotation.x = Math.PI / 2; ru.position.set(M(0.7), M(0.3), 0); carre.add(ru); [-1, 1].forEach(s => pon(carre, caja(K, r2(M(1.6)), r2(M(0.07)), r2(M(0.07)), NL.madera, O(0.001)), -M(0.5), M(0.6), s * M(0.3)));
    for (let i = 0; i < 3; i++) { const o = K.malla(K.roca(r2(M(0.35)), i + 5), '#6d6359', { sinTinta: true }); o.position.set(M(-0.1 + i * 0.25), M(0.78), 0); carre.add(o); }
    carre.position.set(M(c3 + 6.4), 0, M(5.2)); carre.rotation.y = 2.6; g.add(carre);
  }
  // la gente
  const P = (x, z, rot, op, y = 0) => { const o = gente(K, M(x), M(z), rot, op); o.position.y = y; gente_.add(o); return o; };
  const puertaZ = Z_FRENTE - ANCHO / 8;
  // los que entran a la hilandería por la puerta del Mill 4
  [[D4.x1 + 2.2, puertaZ, 'obrero', 1], [D4.x1 + 4.4, puertaZ + 1.4, 'nino', 2], [D4.x1 + 6.0, puertaZ - 1.1, 'nina', 3], [D4.x1 + 7.8, puertaZ + 0.5, 'obrera', 4], [D4.x1 + 9.6, puertaZ + 2.2, 'nino', 5], [D4.x1 + 11.2, puertaZ - 0.6, 'nina', 6]].forEach(([x, z, tipo, s]) => P(x, z, -Math.PI / 2, { tipo, semilla: s, pose: 'andar' }));
  // el que cuida la compuerta; dos obreras entre los fosos del Mill 1; Owen y un visitante en la orilla
  P(D[1].ruedas[1] + 2.4, LADE.z0 + 0.4, Math.PI, { tipo: 'obrero', semilla: 7, pose: 'pertiga' }, M(0.15));
  P(D[0].cx - 7.2, 3.4, 0.9, { tipo: 'obrera', semilla: 8, pose: 'narrar' }); P(D[0].cx - 5.6, 4.2, -2.2, { tipo: 'obrera', semilla: 9, pose: 'quieto' });
  P(D[1].cx + 7.4, 4.6, Math.PI / 2, { tipo: 'obrero', semilla: 10, pose: 'cargar' });
  P(c3 + 2, 18.2, Math.PI + 0.5, { tipo: 'owen', pose: quemado ? 'senal' : 'quieto' }); P(c3 + 4.6, 18.4, Math.PI + 0.2, { tipo: 'visitante', pose: 'quieto' });
  if (quemado) {
    // los obreros de la obra: en el andamio, con la carretilla, con la piedra y en la cuerda de la cabria
    const niv = 17.2 / 5;
    // (en el suelo: la gente del juego mide ~0,85 baldosas y en los pisos del andamio se vería gigante)
    [[c3 - 10.6, 2.6, 11, 'raspar', Math.PI], [c3 - 4.2, 2.4, 12, 'senal', -2.4]].forEach(([x, z, s, pose, rot]) => P(x, z, rot, { tipo: 'obrero', semilla: s, pose }));
    P(c3 + 7.4, 5.9, -2.0, { tipo: 'obrero', semilla: 14, pose: 'raspar' }); P(c3 - 7.4, 5.8, Math.PI / 2, { tipo: 'obrero', semilla: 15, pose: 'cargar' });
    P(c3 + 10.6, 6.0, -0.6, { tipo: 'obrero', semilla: 19, pose: 'pertiga' });
    P(c3 + 7.8, 17.9, Math.PI, { tipo: 'nino', semilla: 16, pose: 'quieto' });
  }
  // los niños de la escuela, con su túnica blanca, detrás del maestro por el camino de la orilla (caminan hacia +x)
  const fila = [];
  const cam = [{ tipo: 'maestro' }, ...[...Array(8)].map((_, i) => ({ tipo: i % 3 === 1 ? 'ninaEscuela' : 'ninoEscuela', semilla: 20 + i }))];
  cam.forEach((op, i) => { const o = gente(K, 0, 0, Math.PI / 2, { ...op, pose: 'andar' }); o.userData.paso = i === 0 ? 0 : 2.4 + Math.floor((i - 1) / 2) * 1.6; o.userData.lado = i === 0 ? 0 : ((i - 1) % 2 ? 0.55 : -0.55); gente_.add(o); fila.push(o); });
  const XA = D[0].x0 + 2, XB = D4.x1 + 12, span = XB - XA;
  const mover = t => fila.forEach(o => {
    const s = ((t * 1.6 - o.userData.paso) % span + span) % span, x = XA + s, borde = Math.min(1, s / 6, (span - s) / 6);
    o.position.set(M(x), 0, M(16.2 + o.userData.lado)); o.scale.setScalar(Math.max(0.001, borde));
  });
  mover(24);
  gente_.userData.animar = (t, dt) => mover(24 + t);
  return { g, vivos, gente: gente_, pieza };
}

/* ---------- C: adentro de la hilandería (a 2,5 m por baldosa) ---------- */
const EC = 2.5;
const SEC = { x0: -15, x1: 0, z0: -6, z1: 6, e: 0.8, hB: 3.6, hP: 3.2, pisos: 5 };   // el tramo del molino (m)
const yPiso = p => p === 0 ? 0 : SEC.hB + (p - 1) * SEC.hP;                          // el piso de cada planta
const ALTO_C = SEC.hB + SEC.hP * (SEC.pisos - 1);

/* el water frame de Arkwright: el bastidor de madera, el cilindro de estiraje, las bobinas de mecha arriba y los husos con
   su hilo blanco a los dos lados; la polea de la correa en el extremo +x. L en m, a lo largo de x; base en y = 0 */
export function marcoAgua(K, M, L = 4.5) {
  const g = new THREE.Group();
  [-1, 1].forEach(s => { pon(g, caja(K, r2(M(0.14)), r2(M(1.45)), r2(M(0.95)), NL.maderaD, O(0.0015)), s * M(L / 2), M(0.725), 0); });
  [-1, 1].forEach(s => {
    pon(g, caja(K, r2(M(L)), r2(M(0.12)), r2(M(0.12)), NL.madera, O(0.0012)), 0, M(0.14), s * M(0.4));
    pon(g, caja(K, r2(M(L)), r2(M(0.1)), r2(M(0.16)), NL.madera, O(0.0012)), 0, M(0.58), s * M(0.38));     // el banco de los husos
    pon(g, caja(K, r2(M(L)), r2(M(0.08)), r2(M(0.1)), NL.maderaL, O(0.001)), 0, M(1.25), s * M(0.3));
    for (let i = 0; i < Math.floor(L / 0.24); i++) {
      const x = -L / 2 + 0.2 + i * 0.24; if (x > L / 2 - 0.15) break;
      pon(g, K.malla(K.cilindro(r2(M(0.012)), r2(M(0.012)), r2(M(0.36)), 4), NL.hierroL, { sinTinta: true }), M(x), M(0.82), s * M(0.4));
      pon(g, K.malla(K.cilindro(r2(M(0.045)), r2(M(0.03)), r2(M(0.15)), 6), NL.algodon, O(0.0008)), M(x), M(0.72), s * M(0.4));   // la mazorca de hilo
    }
  });
  pon(g, caja(K, r2(M(L)), r2(M(0.14)), r2(M(0.36)), NL.maderaV, O(0.0012)), 0, M(1.08), 0);              // el cilindro de estiraje
  [-1, 1].forEach(s => pon(g, K.malla(K.cilindro(r2(M(0.035)), r2(M(0.035)), r2(M(L - 0.2)), 6), NL.hierroL, { sinTinta: true }), 0, M(1.1), s * M(0.2)).rotation.z = Math.PI / 2);
  for (let i = 0; i < Math.floor(L / 0.32); i++) [-1, 1].forEach(s => pon(g, K.malla(K.cilindro(r2(M(0.07)), r2(M(0.07)), r2(M(0.2)), 8), i % 3 ? NL.algodonD : NL.algodon, O(0.0008)), M(-L / 2 + 0.25 + i * 0.32), M(1.42), s * M(0.12)));   // las bobinas de mecha
  const po = K.malla(K.cilindro(r2(M(0.32)), r2(M(0.32)), r2(M(0.12)), 14), NL.maderaL, O(0.0012)); po.rotation.z = Math.PI / 2; po.position.set(M(L / 2 + 0.14), M(1.1), 0); g.add(po);
  return g;
}
/* la mule de Crompton: la viga fija de los cilindros con su fileta de bobinas, el cabezal en el medio y el CARRO de los
   husos que sale tirando del hilo y vuelve; a lo largo de x (L m); el carro sale hacia +z. userData.animar */
export function mule(K, M, L = 12) {
  const g = new THREE.Group();
  pon(g, caja(K, r2(M(L)), r2(M(0.3)), r2(M(0.4)), NL.maderaD, O(0.0015)), 0, M(0.95), 0);
  for (let x = -L / 2 + 0.3; x < L / 2 - 0.2; x += 0.45) pon(g, K.malla(K.cilindro(r2(M(0.08)), r2(M(0.08)), r2(M(0.22)), 8), NL.algodon, O(0.0008)), M(x), M(1.3), 0);
  for (let x = -L / 2; x <= L / 2 + 0.01; x += L / 4) pon(g, caja(K, r2(M(0.12)), r2(M(1.1)), r2(M(0.12)), NL.madera, O(0.001)), M(x), M(0.55), 0);
  pon(g, caja(K, r2(M(1.3)), r2(M(1.5)), r2(M(2.0)), NL.maderaV, O(0.0015)), 0, M(0.75), M(0.9));            // el cabezal
  const vol = K.malla(K.toro(r2(M(0.45)), r2(M(0.05)), Math.PI * 2, 0.7), NL.hierro, O(0.001)); vol.rotation.y = Math.PI / 2; vol.position.set(M(0.7), M(1.0), M(1.2)); g.add(vol);
  [-1, 1].forEach(s => { for (let k = 0; k < 2; k++) pon(g, caja(K, r2(M(0.08)), r2(M(0.03)), r2(M(3.2)), NL.hierro, { sinTinta: true }), M(s * (L / 2 - 0.4) + k * 0.15 * s), M(0.015), M(1.8)); });   // los rieles
  const carro = new THREE.Group();
  [-1, 1].forEach(sx => pon(carro, caja(K, r2(M(L / 2 - 0.85)), r2(M(0.28)), r2(M(0.45)), NL.madera, O(0.0015)), sx * M((L / 2 + 0.85) / 2), M(0.5), 0));
  for (let x = -L / 2 + 0.2; x < L / 2 - 0.1; x += 0.3) { if (Math.abs(x) < 0.95) continue; pon(carro, K.malla(K.cilindro(r2(M(0.012)), r2(M(0.012)), r2(M(0.42)), 4), NL.hierroL, { sinTinta: true }), M(x), M(0.86), -M(0.1)); pon(carro, K.malla(K.cilindro(r2(M(0.04)), r2(M(0.025)), r2(M(0.14)), 6), NL.algodon, { sinTinta: true }), M(x), M(0.72), -M(0.1)); }
  [-1, 1].forEach(s => { const r = K.malla(K.cilindro(r2(M(0.16)), r2(M(0.16)), r2(M(0.06)), 10), NL.hierro, O(0.001)); r.rotation.z = Math.PI / 2; r.position.set(M(s * (L / 2 - 0.35)), M(0.16), 0); carro.add(r); pon(carro, caja(K, r2(M(0.1)), r2(M(0.35)), r2(M(0.1)), NL.maderaD, O(0.001)), M(s * (L / 2 - 0.35)), M(0.33), 0); });
  fundir(K, carro, 0.006); carro.userData.vivo = true; g.add(carro);
  const hilos = new THREE.Group(); hilos.userData.vivo = true; g.add(hilos);
  for (let x = -L / 2 + 0.35; x < L / 2 - 0.2; x += 0.6) { if (Math.abs(x) < 0.95) continue; const h = K.malla(K.caja(r2(M(0.012)), r2(M(0.012)), 1), NL.algodon, { sinTinta: true, sombra: false }); h.position.x = M(x); hilos.add(h); }
  const z0 = 0.5, z1 = 2.2;
  g.userData.vivo = true;
  g.userData.animar = t => {
    const c = (t % 9) / 9, f = c < 0.7 ? Math.sin(c / 0.7 * Math.PI / 2) : Math.cos((c - 0.7) / 0.3 * Math.PI / 2), z = z0 + (z1 - z0) * f;
    carro.position.z = M(z);
    const zA = M(0.2), zB = M(z - 0.1), yA = M(0.95), yB = M(0.95);
    hilos.children.forEach(h => { h.scale.z = Math.max(0.001, zB - zA); h.position.set(h.position.x, (yA + yB) / 2, (zA + zB) / 2); });
  };
  return g;
}
/* la devanadera: el aspa hexagonal que gira y recoge las madejas blancas, sobre sus dos caballetes. Eje a lo largo de x */
export function devanadera(K, M, vel = 0.25) {
  const g = new THREE.Group(), L = 1.8, R = 0.6;
  [-1, 1].forEach(s => { [-1, 1].forEach(k => { const p = caja(K, r2(M(0.08)), r2(M(1.25)), r2(M(0.08)), NL.madera, O(0.001)); p.position.set(s * M(L / 2 + 0.1), M(0.6), k * M(0.28)); p.rotation.x = -k * 0.25; g.add(p); }); });
  const aspa = new THREE.Group(); aspa.position.y = M(1.15); g.add(aspa);
  pon(aspa, K.malla(K.cilindro(r2(M(0.04)), r2(M(0.04)), r2(M(L + 0.4)), 6), NL.maderaD, O(0.001)), 0, 0, 0).rotation.z = Math.PI / 2;
  for (let i = 0; i < 6; i++) {
    const a = i / 6 * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
    pon(aspa, caja(K, r2(M(L)), r2(M(0.07)), r2(M(0.12)), NL.algodon, O(0.001)), 0, M(c * R), M(s * R)).rotation.x = -a;
    [-1, 1].forEach(k => { const b = caja(K, r2(M(0.04)), r2(M(R)), r2(M(0.04)), NL.maderaL, { sinTinta: true }); b.position.set(k * M(L / 2 - 0.1), M(c * R / 2), M(s * R / 2)); b.rotation.x = -a; aspa.add(b); });
  }
  g.userData.vivo = true; aspa.userData.vivo = true;
  g.userData.animar = t => { aspa.rotation.x = t * vel * Math.PI * 2; };
  return g;
}
/* el fardo de algodón: la arpillera con sus zunchos y los copos que asoman */
export function fardo(K, M, s = 1) {
  const g = new THREE.Group();
  pon(g, caja(K, r2(M(1.1 * s)), r2(M(0.85 * s)), r2(M(0.7 * s)), NL.arpillera, O(0.0012)), 0, M(0.425 * s), 0);
  [-0.3, 0, 0.3].forEach(f => pon(g, caja(K, r2(M(0.04)), r2(M(0.87 * s)), r2(M(0.72 * s)), NL.arpilleraD, { sinTinta: true }), M(f * s), M(0.425 * s), 0));
  for (let i = 0; i < 3; i++) pon(g, K.malla(K.esfera(r2(M(0.13 * s)), 0.5), NL.algodon, O(0.0008)), M((i - 1) * 0.3 * s), M(0.85 * s), M((h3(i, 2) - 0.5) * 0.3 * s));
  return g;
}

function adentro(K) {
  const M = metros(EC), g = new THREE.Group(), vivos = new THREE.Group(), gente_ = new THREE.Group(), ed = new THREE.Group();   // ed: el edificio (la pieza que se mide)
  const { x0, x1, z0, z1, e } = SEC, xi = x1 - e, zi = z0 + e, zf = z1 - e;   // xi: la cara de adentro del muro del este; zi, zf: las del fondo y del frente
  const XT = -10.5;            // de x0 a XT, el tramo entero (cortado de lado); de XT a x1, el tramo abierto a la altura del primer piso
  const YC = SEC.hB + 0.9, YF = SEC.hB + SEC.hP - 0.3;   // el corte del frente y del este (0,9 m sobre el primer piso); el del fondo (bajo el techo del primer piso)
  const PIT = { x0: 0.4, x1: 5.6, z0: -4.6, z1: 4.6, muro: 0.6 }, CANAL_Z = [8.0, 12.4], ENTRA = { x0: 1.6, x1: 4.4 };
  const RW = { r: 3.3, y: -0.5, x: (PIT.x0 + PIT.x1) / 2, z: 0, ancho: 3.0 };
  const BX0 = -16.5, BX1 = 7.5, BZ0 = -7.5, BZ1 = 14.5, FONDO = -1.6;   // la losa de esta maqueta es honda (el foso de la rueda baja 4 m)
  const tapa = (par, w, d, x, y, z) => pon(par, caja(K, r2(M(w)) + 0.002, 0.008, r2(M(d)) + 0.002, NL.corte, O(0.0015)), M(x), M(y) + 0.004, M(z));
  // el suelo (con los huecos del foso, la entrada del agua y el canal) y la losa honda debajo (con el hueco del foso)
  g.add(sueloConHuecos(K, BX0, BX1, BZ0, CANAL_Z[1], [[PIT.x0, PIT.x1, PIT.z0, PIT.z1], [ENTRA.x0 - 0.5, ENTRA.x1 + 0.5, PIT.z1, CANAL_Z[0] + 0.01], [BX0, BX1, CANAL_Z[0], CANAL_Z[1]]], { esc: EC, tipo: 'patio' }));
  g.add(suelo(K, BX1 - BX0, BZ1 - CANAL_Z[1], (BX0 + BX1) / 2, (CANAL_Z[1] + BZ1) / 2, { esc: EC, tipo: 'prado', flores: 3 }));
  const YM = (FONDO - 0.34) / 2, capaB = (a0, a1, b0, b1, ya, yb, c) => pon(g, K.malla(K.caja(r2(M(a1 - a0)), r2(yb - ya), r2(M(b1 - b0))), c, { grosor: 0.025, sombra: false, recibe: false }), M((a0 + a1) / 2), (ya + yb) / 2, M((b0 + b1) / 2));
  const base = (a0, a1, b0, b1) => { capaB(a0, a1, b0, b1, YM, -0.34, '#a3815b'); capaB(a0, a1, b0, b1, FONDO, YM, '#8f6f4d'); };   // dos capas de tierra
  base(BX0, PIT.x0, BZ0, BZ1); base(PIT.x1, BX1, BZ0, BZ1); base(PIT.x0, PIT.x1, BZ0, PIT.z0); base(PIT.x0, PIT.x1, PIT.z1, BZ1);
  pon(g, K.malla(K.caja(r2(M(BX1 - BX0)), 0.05, r2(M(BZ1 - BZ0))), '#86684a', { grosor: 0.025, sombra: false, recibe: false }), M((BX0 + BX1) / 2), FONDO + 0.025, M((BZ0 + BZ1) / 2));
  // ---- el tramo abierto (de XT a x1): la planta baja cerrada y, encima, el primer piso a la vista
  ed.add(piedra(K, x1 - XT, YC, e, (XT + x1) / 2, YC / 2, z1 - e / 2, { tono: 'arenisca', esc: EC }));             // el muro del frente, cortado
  ed.add(piedra(K, e, YC, z1 - z0, x1 - e / 2, YC / 2, 0, { tono: 'arenisca', esc: EC }));                         // el del este, cortado
  ed.add(piedra(K, x1 - XT, YF, e, (XT + x1) / 2, YF / 2, z0 + e / 2, { tono: 'arenisca', esc: EC }));             // el del fondo, más alto
  tapa(ed, x1 - XT - e, e, (XT + xi) / 2, YC, z1 - e / 2); tapa(ed, e, z1 - z0, x1 - e / 2, YC, 0); tapa(ed, x1 - XT, e, (XT + x1) / 2, YF, z0 + e / 2);
  ed.add(piedra(K, x1 - XT + 0.12, 0.9, e + 0.24, (XT + x1) / 2 + 0.06, 0.45, z1 - e / 2 + 0.12, { tono: 'parda', esc: EC, gr: 0.002 }));
  ed.add(piedra(K, e + 0.24, 0.9, z1 - z0 + 0.24, x1 - e / 2 + 0.12, 0.45, 0, { tono: 'parda', esc: EC, gr: 0.002 }));
  pon(ed, caja(K, r2(M(x1 - XT)), r2(M(0.18)), r2(M(0.14)), NL.areniscaL, O(0.0015)), M((XT + x1) / 2), M(SEC.hB - 0.05), M(z1 + 0.07));
  pon(ed, caja(K, r2(M(0.14)), r2(M(0.18)), r2(M(z1 - z0)), NL.areniscaL, O(0.0015)), M(x1 + 0.07), M(SEC.hB - 0.05), 0);
  pon(ed, K.malla(K.caja(r2(M(x1 - XT - e)), r2(M(YF - SEC.hB)), r2(M(0.04))), NL.enlucido, O(0.002)), M((XT + xi) / 2), M((YF + SEC.hB) / 2), M(zi + 0.02));
  // las ventanas de la planta baja (afuera) y las del primer piso en el muro del fondo (adentro, con la luz)
  [-7.5, -4.5, -1.5].forEach(x => enCara(ed, ventanaGuillotina(K, 1.1, 1.65, { esc: EC }), 'z', 1, z1, x, 0.95, EC));
  [-4.5, -1.5, 1.5, 4.5].forEach(z => enCara(ed, ventanaGuillotina(K, 1.1, 1.65, { esc: EC }), 'x', 1, x1, z, 0.95, EC));
  [-7.5, -4.5, -1.5].forEach(x => enCara(ed, ventanaGuillotina(K, 1.1, 1.7, { esc: EC, dentro: true }), 'z', 1, zi + 0.04, x, SEC.hB + 0.75, EC));
  // el piso del primer piso (de tablas, sigue bajo el tramo entero), los pilares del medio y la viga que lleva el eje
  pon(ed, K.malla(K.caja(r2(M(xi - x0)), r2(M(0.3)), r2(M(zf - zi))), matTablas(K, M(xi - x0), M(zf - zi), 'maderaL'), { grosor: 0.002, sombra: false }), M((x0 + xi) / 2), M(SEC.hB - 0.15), 0);
  [-9, -6, -3].forEach(x => pon(ed, caja(K, r2(M(0.3)), r2(M(YF - SEC.hB)), r2(M(0.3)), NL.madera, O(0.0015)), M(x), M((YF + SEC.hB) / 2), 0));
  pon(ed, caja(K, r2(M(xi - XT + 0.2)), r2(M(0.36)), r2(M(0.34)), NL.maderaV, O(0.0015)), M((XT + xi) / 2 - 0.1), M(YF + 0.18), 0);
  // ---- el tramo entero (de x0 a XT): los cinco pisos y el techo, cortados de lado (la cara del corte mira a +x)
  const ALTO = ALTO_C;
  ed.add(piedra(K, XT - x0, ALTO, e, (x0 + XT) / 2, ALTO / 2, z1 - e / 2, { tono: 'arenisca', esc: EC }));
  ed.add(piedra(K, XT - x0, ALTO, e, (x0 + XT) / 2, ALTO / 2, z0 + e / 2, { tono: 'arenisca', esc: EC }));
  ed.add(piedra(K, XT - x0 + 0.12, 0.9, e + 0.24, (x0 + XT) / 2, 0.45, z1 - e / 2 + 0.12, { tono: 'parda', esc: EC, gr: 0.002 }));
  ed.add(piedra(K, XT - x0, 0.45, e + 0.5, (x0 + XT) / 2, ALTO - 0.2, z1 - e / 2 + 0.25, { tono: 'crema', esc: EC, gr: 0.002 }));
  pon(ed, caja(K, r2(M(XT - x0)), r2(M(0.18)), r2(M(0.14)), NL.areniscaL, O(0.0015)), M((x0 + XT) / 2), M(SEC.hB - 0.05), M(z1 + 0.07));
  for (let p = 0; p < SEC.pisos; p++) [-13.6, -11.6].forEach(x => enCara(ed, ventanaGuillotina(K, 1.1, p === SEC.pisos - 1 ? 1.45 : p === 0 ? 1.65 : 1.7, { esc: EC }), 'z', 1, z1, x, yPiso(p) + (p === 0 ? 0.95 : 0.75), EC));
  [[z1 - e / 2], [z0 + e / 2]].forEach(([z]) => pon(ed, caja(K, r2(M(0.06)), r2(M(ALTO)), r2(M(e)), NL.corte, O(0.002)), M(XT + 0.03), M(ALTO / 2), M(z)));   // el corte de los muros
  pon(ed, K.malla(K.caja(r2(M(0.04)), r2(M(ALTO - SEC.hB)), r2(M(zf - zi))), NL.enlucidoD, { sinTinta: true }), M(x0 + 0.02), M((ALTO + SEC.hB) / 2), 0);
  for (let p = 2; p <= SEC.pisos; p++) {
    const y = p === SEC.pisos ? ALTO : yPiso(p);
    pon(ed, K.malla(K.caja(r2(M(XT - x0)), r2(M(0.3)), r2(M(zf - zi))), matTablas(K, M(XT - x0), M(zf - zi), 'maderaL'), { grosor: 0.002, sombra: false }), M((x0 + XT) / 2), M(y - 0.15), 0);
    pon(ed, caja(K, r2(M(0.08)), r2(M(0.32)), r2(M(z1 - z0)), NL.corte, { grosor: 0.0015, sombra: false }), M(XT + 0.04), M(y - 0.15), 0);
    pon(ed, caja(K, r2(M(XT - x0)), r2(M(0.4)), r2(M(0.34)), NL.maderaV, { grosor: 0.0015, sombra: false }), M((x0 + XT) / 2), M(y - 0.5), 0);
  }
  for (let p = 1; p < SEC.pisos; p++) [-13.5, -11].forEach(x => { const h = SEC.hP - 0.7; pon(ed, caja(K, r2(M(0.3)), r2(M(h)), r2(M(0.3)), NL.madera, O(0.0015)), M(x), M(yPiso(p) + h / 2), 0); });
  // el techo del tramo entero: los dos faldones de pizarra, el corte a la vista, la cumbrera de plomo y las cerchas
  const v = 0.35, b = (z1 - z0) / 2 + v, Hh = 4.4, k = Hh / ((z1 - z0) / 2), y0 = ALTO - v * k, s = PIZ_M / EC;
  const T = (x, y, z) => [M(x), M(y), M(z)];
  ed.add(K.malla(poligonos([[T(x0, y0, b), T(XT, y0, b), T(XT, ALTO + Hh, 0), T(x0, ALTO + Hh, 0)], [T(XT, y0, -b), T(x0, y0, -b), T(x0, ALTO + Hh, 0), T(XT, ALTO + Hh, 0)], [T(x0, y0, -b), T(XT, y0, -b), T(XT, y0, b), T(x0, y0, b)]], s), matPizarra(K), { grosor: 0.003, sombra: false }));
  ed.add(K.malla(poligonos([[T(XT + 0.02, y0, b), T(XT + 0.02, y0, -b), T(XT + 0.02, ALTO + Hh, 0)]], s), NL.corte, O(0.002)));
  pon(ed, caja(K, r2(M(XT - x0)), r2(M(0.3)), r2(M(0.36)), NL.plomo, O(0.0015)), M((x0 + XT) / 2), M(ALTO + Hh + 0.1), 0);
  // ---- la rueda en su foso, el agua que entra del canal y cae sobre ella
  const hm = 0.15 - FONDO * EC;
  [[PIT.x0 + PIT.muro / 2, PIT.muro, PIT.z1 - PIT.z0, (PIT.z0 + PIT.z1) / 2], [PIT.x1 - PIT.muro / 2, PIT.muro, PIT.z1 - PIT.z0, (PIT.z0 + PIT.z1) / 2], [(PIT.x0 + PIT.x1) / 2, PIT.x1 - PIT.x0, PIT.muro, PIT.z0 + PIT.muro / 2]].forEach(([x, w, d, z]) => { g.add(piedra(K, w, hm, d, x, 0.15 - hm / 2, z, { tono: 'parda', esc: EC, gr: 0.002 })); g.add(piedra(K, w + 0.14, 0.22, d + 0.14, x, 0.11, z, { tono: 'crema', esc: EC, gr: 0.0015 })); });
  [[PIT.x0, ENTRA.x0 - 0.5], [ENTRA.x1 + 0.5, PIT.x1]].forEach(([xa, xb]) => { const x = (xa + xb) / 2; g.add(piedra(K, xb - xa, hm, PIT.muro, x, 0.15 - hm / 2, PIT.z1 - PIT.muro / 2, { tono: 'parda', esc: EC, gr: 0.002 })); g.add(piedra(K, xb - xa + 0.14, 0.22, PIT.muro + 0.14, x, 0.11, PIT.z1 - PIT.muro / 2, { tono: 'crema', esc: EC, gr: 0.0015 })); });
  const hc = 0.15 + 0.34 * EC;
  [ENTRA.x0 - 0.25, ENTRA.x1 + 0.25].forEach(x => { g.add(piedra(K, 0.5, hc, CANAL_Z[0] - PIT.z1 + 0.6, x, 0.15 - hc / 2, (PIT.z1 - 0.6 + CANAL_Z[0]) / 2, { tono: 'parda', esc: EC, gr: 0.002 })); g.add(piedra(K, 0.64, 0.22, CANAL_Z[0] - PIT.z1 + 0.6, x, 0.11, (PIT.z1 - 0.6 + CANAL_Z[0]) / 2, { tono: 'crema', esc: EC, gr: 0.0015 })); });
  vivos.add(aguaTurba(K, ENTRA.x1 - ENTRA.x0, CANAL_Z[0] - PIT.z1 + 0.62, (ENTRA.x0 + ENTRA.x1) / 2, (PIT.z1 - 0.62 + CANAL_Z[0]) / 2, { esc: EC, nivel: -0.4, flujo: [0, -1], vel: 0.3 }));
  vivos.add(aguaTurba(K, PIT.x1 - PIT.x0 - 2 * PIT.muro, PIT.z1 - PIT.z0 - 2 * PIT.muro, (PIT.x0 + PIT.x1) / 2, (PIT.z0 + PIT.z1) / 2, { esc: EC, nivel: -1.7, flujo: [0, -1], vel: 0.35 }));
  vivos.add(canal(K, BX1 - BX0, CANAL_Z[1] - CANAL_Z[0], (BX0 + BX1) / 2, (CANAL_Z[0] + CANAL_Z[1]) / 2, { esc: EC, nivel: -0.3, vel: 0.12, flujo: [1, 0] }));
  const ru = rueda(K, { esc: EC, r: RW.r, ancho: RW.ancho, vel: -0.07, rayos: 10, cangilones: 36 }); ru.position.set(M(RW.x), M(RW.y), M(RW.z)); vivos.add(ru);
  const ca = caida(K, { esc: EC, ancho: ENTRA.x1 - ENTRA.x0 - 0.2, alto: 1.6, avance: 0.7, vel: 1.1 }); ca.rotation.y = Math.PI; ca.position.set(M((ENTRA.x0 + ENTRA.x1) / 2), M(-0.4), M(PIT.z1 - PIT.muro + 0.02)); vivos.add(ca);
  const es = K.malla(K.esfera(1, 0.5), NL.espuma, { grosor: 0.002, sombra: false }); es.scale.set(M(1.3), M(0.14), M(0.5)); es.position.set(M(RW.x), M(-1.65), M(PIT.z1 - PIT.muro - 0.45)); g.add(es);
  const co = compuerta(K, M, true); co.position.set(M((ENTRA.x0 + ENTRA.x1) / 2), M(0.15), M(CANAL_Z[0] + 0.4)); g.add(co);
  const ejeR = K.malla(K.cilindro(r2(M(0.22)), r2(M(0.22)), r2(M(RW.x - x1 + 1.2)), 8), NL.hierroL, O(0.0012)); ejeR.rotation.z = Math.PI / 2; ejeR.position.set(M((RW.x + x1) / 2 - 0.3), M(RW.y), M(RW.z)); g.add(ejeR);
  // ---- la transmisión: el eje vertical sube del foso al primer piso; arriba, los engranajes y el eje de línea bajo la viga
  const eng = new THREE.Group(); vivos.add(eng);
  const EV = { x: -1.7, z: -0.6 }, YE = YF - 0.55;
  const eje = new THREE.Group(); eje.position.set(M(EV.x), 0, M(EV.z)); eng.add(eje);
  pon(eje, caja(K, r2(M(0.34)), r2(M(YE + 0.2 - SEC.hB)), r2(M(0.34)), NL.maderaV, O(0.0015)), 0, M((YE + 0.2 + SEC.hB) / 2), 0);
  const cor = K.malla(K.cilindro(r2(M(0.5)), r2(M(0.5)), r2(M(0.2)), 12), NL.hierro, O(0.0012)); cor.position.y = M(SEC.hB + 0.1); g.add(cor); cor.position.x = M(EV.x); cor.position.z = M(EV.z);
  const piñon = K.malla(K.cilindro(r2(M(0.55)), r2(M(0.45)), r2(M(0.3)), 14), NL.maderaD, O(0.0012)); piñon.position.y = M(YE - 0.1); eje.add(piñon);
  for (let i = 0; i < 12; i++) { const an = i / 12 * Math.PI * 2; pon(eje, caja(K, r2(M(0.09)), r2(M(0.2)), r2(M(0.09)), NL.maderaL, { sinTinta: true }), Math.cos(an) * M(0.56), M(YE - 0.1), Math.sin(an) * M(0.56)); }
  const linea = new THREE.Group(); linea.position.set(M((x0 + EV.x) / 2), M(YE), M(EV.z)); eng.add(linea);
  pon(linea, caja(K, r2(M(EV.x - x0)), r2(M(0.22)), r2(M(0.22)), NL.maderaV, O(0.0012)), 0, 0, 0);
  const tambores = [-12.6, -8.6, -4.6], tamb = [];
  tambores.forEach(x => { const t = K.malla(K.cilindro(r2(M(0.42)), r2(M(0.42)), r2(M(0.5)), 12), NL.maderaL, O(0.0012)); t.rotation.z = Math.PI / 2; t.position.x = M(x - (x0 + EV.x) / 2); linea.add(t); tamb.push(t); });
  [-9, -6, -3].forEach(x => { pon(g, caja(K, r2(M(0.1)), r2(M(0.5)), r2(M(0.1)), NL.hierro, { sinTinta: true }), M(x), M(YE + 0.3), M(EV.z)); pon(g, caja(K, r2(M(0.1)), r2(M(0.1)), r2(M(0.6)), NL.hierro, { sinTinta: true }), M(x), M(YF - 0.02), M(EV.z / 2)); });   // las colgaderas de la viga
  // ---- las máquinas y la gente del primer piso (a la vista desde arriba)
  const P = (x, y, z, rot, op) => { const o = gente(K, M(x), M(z), rot, op); o.position.y = M(y); gente_.add(o); return o; };
  const MON = (x, y, z, cara) => { const m = new THREE.Group(); pon(m, K.malla(K.cilindro(r2(M(0.04)), r2(M(0.05)), r2(M(1.95)), 5), NL.maderaD, O(0.001)), 0, M(0.975), 0); const t = monitorSilencioso(K, cara, { esc: EC, tam: 0.42 }); t.position.set(0, M(1.86), M(0.08)); m.add(t); pon(m, caja(K, r2(M(0.3)), r2(M(0.05)), r2(M(0.08)), NL.maderaD, O(0.001)), 0, M(1.9), M(0.04)); m.position.set(M(x), M(y), M(z)); g.add(m); return m; };
  const correa = (x, yA, yB, zA, zB) => { const L2 = Math.hypot(yA - yB, zA - zB), c = caja(K, r2(M(0.12)), r2(M(L2)), r2(M(0.025)), '#5e4630', { sinTinta: true }); c.position.set(M(x), M((yA + yB) / 2), M((zA + zB) / 2)); c.rotation.x = Math.atan2(zA - zB, yA - yB); g.add(c); };
  const y1 = SEC.hB;
  [[-12.6, -3.1], [-8.6, -3.1], [-4.6, -3.1], [-12.6, 2.6], [-8.6, 2.6], [-4.6, 2.6]].forEach(([x, z]) => { const m = marcoAgua(K, M, 3.4); m.position.set(M(x), M(y1), M(z)); g.add(m); });
  tambores.forEach(x => { correa(x + 1.84, YE, y1 + 1.1, EV.z, -3.1); correa(x + 1.84 - 0.05, YE, y1 + 1.1, EV.z, 2.6); });
  [[-12.4, -2.15, 'nino', 41, 'amarillo'], [-8.1, -2.15, 'nina', 42, 'blanco'], [-4.2, -2.15, 'nino', 43, 'azul'], [-9.4, 1.65, 'nina', 44, 'amarillo'], [-5.4, 1.65, 'nino', 45, 'negro'], [-8.0, 3.55, 'nina', 46, 'blanco'], [-3.9, 3.55, 'nino', 47, 'amarillo']].forEach(([x, z, tipo, sm, cara]) => {
    const mira = z < -1 ? Math.PI : z < 2.5 ? 0 : Math.PI; P(x, y1, z, mira + (h3(sm, 1) - 0.5) * 0.4, { tipo, semilla: sm, pose: 'raspar' }); MON(x + 0.72, y1, z + (z < -1 ? 0.3 : z < 2.5 ? -0.3 : 0.3), cara);
  });
  P(-10.6, y1, 0.9, 0.6, { tipo: 'obrera', semilla: 48, pose: 'quieto' });
  P(-3.9, y1, 0.65, -Math.PI / 2 - 0.4, { tipo: 'owen', pose: 'narrar' }); P(-4.7, y1, 1.25, -Math.PI / 2 - 0.9, { tipo: 'encargado', semilla: 49, pose: 'quieto' });
  const cargador = P(-9, y1, 4.25, Math.PI / 2, { tipo: 'nino', semilla: 33, pose: 'cargar' });
  // ---- los pisos de arriba del tramo entero, que se ven por el corte: water frames, la mule (su carro sale hacia el corte) y las devanaderas
  { const y = yPiso(2); [[-12.8, -3.1], [-12.8, 2.6]].forEach(([x, z]) => { const m = marcoAgua(K, M, 3.4); m.position.set(M(x), M(y), M(z)); g.add(m); });
    P(-11.0, y, -2.1, -Math.PI / 2 - 0.6, { tipo: 'nina', semilla: 51, pose: 'raspar' }); MON(-10.9, y, -1.2, 'azul');
    P(-11.1, y, 1.6, -Math.PI / 2 + 0.5, { tipo: 'nino', semilla: 52, pose: 'raspar' }); }
  { const y = yPiso(3), mu = mule(K, M, 9.6); mu.rotation.y = Math.PI / 2; mu.position.set(M(-14.3), M(y), 0); vivos.add(mu);
    P(-11.0, y, -2.6, -Math.PI / 2, { tipo: 'nino', semilla: 53, pose: 'raspar' }); P(-11.0, y, 2.4, -Math.PI / 2, { tipo: 'nina', semilla: 54, pose: 'raspar' }); MON(-10.9, y, 3.3, 'blanco'); }
  { const y = yPiso(4); [-2.4, 2.4].forEach((z, i) => { const d = devanadera(K, M, 0.22 + i * 0.05); d.rotation.y = Math.PI / 2; d.position.set(M(-12.6), M(y), M(z)); vivos.add(d); });
    P(-11.1, y, -2.4, -Math.PI / 2, { tipo: 'obrera', semilla: 61, pose: 'raspar' }); P(-11.1, y, 2.4, -Math.PI / 2, { tipo: 'nina', semilla: 62, pose: 'raspar' }); MON(-10.9, y, 3.4, 'amarillo'); }
  for (let i = 0; i < 3; i++) { const f = fardo(K, M, 0.9); f.position.set(M(-13.6 + (i % 2) * 1.4), M(ALTO), M(-2.6 + i * 1.6)); f.rotation.y = h3(i, 3) * 0.4; g.add(f); }
  // ---- afuera: el que mira la rueda; los niños de la escuela pasan con su maestro por la orilla del canal
  P(6.7, 0, 2.4, -Math.PI / 2 - 0.3, { tipo: 'obrero', semilla: 71, pose: 'quieto' });
  const fila = [{ tipo: 'maestro' }, { tipo: 'ninoEscuela', semilla: 72 }, { tipo: 'ninaEscuela', semilla: 73 }, { tipo: 'ninoEscuela', semilla: 74 }].map((op, i) => { const o = gente(K, 0, 0, Math.PI / 2, { ...op, pose: 'andar' }); o.userData.paso = i === 0 ? 0 : 1.6 + (i - 1) * 1.2; gente_.add(o); return o; });
  // ---- lo que se mueve: el engranaje con la rueda; el muchacho de la cinta va y viene; la fila de la escuela
  const wv = -0.07;
  eng.userData.vivo = true;
  eng.userData.animar = t => { eje.rotation.y = t * wv * Math.PI * 2 * 2.4; linea.rotation.x = t * wv * Math.PI * 2 * 3.1; };
  const XA = BX0 + 1, span = BX1 - 1 - XA;
  const mover = t => {
    const c = (t * 0.07) % 2, f = c < 1 ? c : 2 - c; cargador.position.x = M(-11.6 + f * 9.4); cargador.rotation.y = c < 1 ? Math.PI / 2 : -Math.PI / 2;
    fila.forEach(o => { const sx = ((t * 0.9 - o.userData.paso) % span + span) % span; o.position.set(M(XA + sx), 0, M(13.4)); o.scale.setScalar(Math.max(0.001, Math.min(1, sx / 2, (span - sx) / 2))); });
  };
  gente_.userData.animar = t => mover(t + 8); mover(8);
  return { g, vivos, gente: gente_, pieza: ed };
}

/* ---------- las tres opciones ---------- */
export function opciones(K) {
  const A = frente(K), B = frente(K, { quemado: true }), C = adentro(K);
  const arma = ({ g, vivos, gente: gg, pieza }) => { fundir(K, g, 0.01); fundir(K, pieza, 0.01); const r = new THREE.Group(); r.add(pieza, g, vivos, gg); return r; };
  const gA = arma(A), gB = arma(B), gC = arma(C);
  const vivo = grupo => (t, dt) => animarTodo(grupo, t, dt);
  return [
    { g: gA, pieza: A.pieza, anim: vivo(gA),
      nombre: 'Los cuatro molinos, enteros y andando',
      texto: 'A 8 m por baldosa, con las medidas de las fuentes: los cuatro molinos en línea junto al río, como estaban entre 1816 y 1818, de 36 a 46 m de largo, 12 de ancho y 5 o 6 pisos (el Mill 3 es el más alto), de arenisca en sillares, de crema a parda, con sus 12 a 15 vanos de ventanas de guillotina, el frontón central de tres vanos con su óculo y el techo a cuatro aguas de pizarra con buhardillas chicas. Al pie, cada molino tiene sus tres ruedas de pecho en su foso, que giran con el agua que cae del canal; más allá, el camino de la orilla y el Clyde, pardo de turba, y detrás, la calle y la ladera de robles, fresnos y abedules. Por el camino pasan los niños de la escuela con su túnica blanca detrás del maestro, mientras los obreros y los niños de la hilandería entran por la puerta del Mill 4; un hombre cuida la compuerta y Owen mira desde la orilla con un visitante.',
      nota: 'Es la aldea fábrica entera, la que encontró Owen: la fila más fiel al plan. Firme: cuatro molinos hacia 1816 con sus años, de 5 a 6 pisos, unos 15 vanos y tres ruedas cada uno. Estimado: el largo de los molinos 2 y 4, el frontón en todos (es firme solo para el Mill 3 rehecho), que el canal corra entre los molinos y el río y que las ruedas se vieran en fosos abiertos (las referencias no lo confirman). Ojo: la fila mide unos 190 m, 24 baldosas, más que un tablero de 16: o los molinos van en diagonal al fondo, o el tablero pasa a unos 12 m por baldosa.',
      motor: 'En el juego: los molinos son el héroe del tercio del fondo; las ruedas giran mientras hay niños en la hilandería y se detienen si nadie hila, las luces del algodón nacen en el patio de los molinos, y la puerta del Mill 4 es adonde caminan los que el modal #jornada manda a hilar; el camino de la orilla, por donde salen en fila los que van a la escuela.' },
    { g: gB, pieza: B.pieza, anim: vivo(gB), reco: true,
      nombre: 'Tres molinos andando y el Mill 3 quemado, con su andamio',
      texto: 'La misma fila a la misma escala, en 1819-1820: el Mill 3 se quemó. Queda el casco de piedra sin techo ni pisos, con el hollín sobre las ventanas y las vigas carbonizadas en el escombro; sus tres ruedas están quietas y sus compuertas, cerradas. Delante de la fachada, entre los fosos, el andamio de rollizos con sus tablas y la cabria que sube la piedra; al pie, la piedra nueva apilada, la madera labrada, el escombro que sale de adentro y la carretilla, con los obreros de la obra. Los otros tres molinos siguen hilando con sus ruedas girando; los niños de la escuela pasan por la orilla y Owen señala la obra.',
      nota: 'Firme: el Mill 3 se quemó en 1819 y se rehízo entre 1826 y 1833, ya con hierro (HES LB37053). Estimado: el aspecto exacto de la ruina y que hubiera obra antes de 1826; el andamio, la cabria y el escombro son del oficio de la época. La gracia: el héroe no está terminado, y la época puede cerrarse cuando el Mill 3 vuelve a estar entero, el año de la Ley de Fábricas (1833). Recomiendo esta porque la regla del juego pide que subir de nivel se vea, y aquí lo que crece es la fábrica misma. El largo de la fila es el mismo problema que en A.',
      motor: 'En el juego: el Mill 3 es una pieza POR ETAPAS, como Notre-Dame en París o la casa consistorial de Ámsterdam: el casco quemado al llegar, el andamio y los muros repuestos, los pisos y el techo, y al cerrar la época el molino entero con sus ruedas andando; cada etapa cambia la silueta. Los otros tres molinos hacen lo de A (ruedas, luces del algodón, la puerta del Mill 4).' },
    { g: gC, pieza: C.pieza, anim: vivo(gC),
      nombre: 'Adentro de la hilandería: un molino abierto como maqueta',
      texto: 'A 2,5 m por baldosa (más cerca que A y B, para que la gente quepa en pisos de 3,2 m): el extremo este de un molino, abierto como maqueta. El tramo de adelante está cortado a la altura del primer piso, y desde arriba se ve la sala de hilar entera: las dos filas de water frames de Arkwright con sus bobinas blancas, los niños que atienden los husos, la encargada, Owen que recorre la sala con el capataz y un muchacho que va y viene con el canasto; junto a cada puesto cuelga un monitor silencioso con su cara de color (negro, azul, amarillo o blanco). Sobre los pilares, la viga lleva el eje de línea, que gira con la rueda y baja la fuerza a cada máquina por sus correas; el eje vertical sube desde la rueda, que gira afuera en su foso con el agua que entra del canal. El tramo del fondo queda entero, con sus cinco pisos y el techo de pizarra, cortado de lado: por el corte se ven los pisos de arriba, con la mule cuyo carro sale y vuelve tirando del hilo, y las devanaderas de las madejas. Por la orilla del canal pasan los niños de la escuela con su maestro.',
      nota: 'Es la vista del gesto: aquí se ve a quién mandó el jugador a la hilandería. Firme: el monitor de cuatro caras de Owen (negro, malo; azul, indiferente; amarillo, bueno; blanco, excelente), la mule en el Mill 4 desde 1813 y que todo lo movía el agua. Estimado: qué máquina iba en qué piso, el eje de línea y las correas, la estructura de madera y dónde iba la rueda; el monitor está agrandado unas ocho veces para que se lea (el real mide unos 5 × 2,5 cm). Ojo: desde la cámara del juego, a 30°, un piso de 3,2 m solo deja ver 2,4 m hacia adentro; por eso el corte es por arriba y no por el frente. Un molino entero, a esta escala, mide 18 baldosas: no cabe en el tablero.',
      motor: 'En el juego: no va en el tablero; es la vista que se abre al tocar un molino (como el patio del castillo de Yverdon), con cada niño que la jornada mandó a la hilandería en un puesto y su monitor con la cara que le tocó; con Owen adoptado, los menores de 10 salen de esta sala.' },
  ];
}
