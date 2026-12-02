/* ============================================================
   newlanark/maquetas
   Las dos vistas que se abren al tocar (como el patio del castillo de Yverdon) y la ventana del secreto, para que la época
   (epoca18.js) las muestre y las oculte:
   - molinoAbierto(K): el molino abierto, la C de la fila 1 (molinos.js) con los encargos del trío
     (docs/decisiones-trio-2026-11-16.md): el tramo entero lleva TECHO A CUATRO AGUAS con su limatesa y sus BUHARDILLAS,
     como los molinos del tablero, y los MONITORES SILENCIOSOS van GRANDES y nítidos junto a cada puesto, de cara a la
     cámara, con la cara que le toca a cada uno (se puede cambiar: userData.monitores[i].cara('blanco')). A 2,5 m por baldosa.
   - salaParvulos(K, { noche }): la sala de párvulos, la C de la fila 3 (institute.js). De día, los tres corros; de noche de
     invierno, vacía, con la luz dorada y tenue de la ventana alta sobre el banco donde quedaron la flauta (más grande y
     más visible que en la hoja de bocetos) y, junto a ella, un libro cerrado de tapas de cuero: el de quien decía hablar
     con ángeles (Heaven and Hell, en inglés desde 1778). Sin ángeles dibujados. A 1,9 m por baldosa.
   - ventanaSecreto(K): la pieza del tablero: el vidrio de la ventana alta del Institute que se enciende tenue de noche en
     invierno, con su halo, sus chispitas y su luz, y el destello cuando se halla (como la torre de Minerva en epoca17.js).
   Cada una devuelve un THREE.Group con userData.anim(t, dt) (y lo propio de cada una, abajo; no se llama `animar` para que
   animarTodo de un grupo de arriba no la llame dos veces). Lo que no se mueve ya va fundido.
   ============================================================ */
import * as THREE from 'three';
import * as SE from '../secretos.js';
import { NL, metros, pon, caja, propia, r2, O, h3, fundir, matTablas, piedra, poligonos, matPizarra, ventanaGuillotina, enCara, buhardilla,
  aguaTurba, caida, canal, rueda, monitorSilencioso, suelo, sueloConHuecos, gente, animarTodo, PIZ_M } from './comun.js';
import { compuerta, marcoAgua, mule, devanadera, fardo } from './molinos.js';
import { parvulos, secreto, anochecer, texHalo } from './institute.js';

const PI = Math.PI;

/* ============================================================
   EL MOLINO ABIERTO (a 2,5 m por baldosa)
   El extremo este de un molino: el tramo de adelante (de XT a x1) cortado a la altura del primer piso, con la sala de
   hilar a la vista; el tramo de atrás (de x0 a XT), entero, con sus cinco pisos y el techo a cuatro aguas, cortado de lado
   (por el corte se ven los pisos de arriba: los water frames, la mule y las devanaderas). Afuera, la rueda en su foso, el
   agua que entra del canal y los niños de la escuela que pasan con su maestro.
   ============================================================ */
const EM = 2.5;
const SEC = { x0: -24, x1: 0, z0: -6, z1: 6, e: 0.8, hB: 3.6, hP: 3.2, pisos: 5 };
const yPiso = p => p === 0 ? 0 : SEC.hB + (p - 1) * SEC.hP;
const ALTO_M = SEC.hB + SEC.hP * (SEC.pisos - 1);
const ORDEN = ['negro', 'azul', 'amarillo', 'blanco'];

export function molinoAbierto(K) {
  const M = metros(EM), g = new THREE.Group(), vivos = new THREE.Group(), gente_ = new THREE.Group(), ed = new THREE.Group();
  const { x0, x1, z0, z1, e } = SEC, xi = x1 - e, zi = z0 + e, zf = z1 - e;
  const XT = -10.5, YC = SEC.hB + 0.9, YF = SEC.hB + SEC.hP - 0.3;
  const PIT = { x0: 0.4, x1: 5.6, z0: -4.6, z1: 4.6, muro: 0.6 }, CANAL_Z = [8.0, 12.4], ENTRA = { x0: 1.6, x1: 4.4 };
  const RW = { r: 3.3, y: -0.5, x: (PIT.x0 + PIT.x1) / 2, z: 0, ancho: 3.0 };
  const BX0 = x0 - 1.5, BX1 = 7.5, BZ0 = -7.5, BZ1 = 14.5, FONDO = -1.6;
  const tapa = (par, w, d, x, y, z) => pon(par, caja(K, r2(M(w)) + 0.002, 0.008, r2(M(d)) + 0.002, NL.corte, O(0.0015)), M(x), M(y) + 0.004, M(z));
  // el suelo (con los huecos del foso, la entrada del agua y el canal) y la losa honda
  g.add(sueloConHuecos(K, BX0, BX1, BZ0, CANAL_Z[1], [[PIT.x0, PIT.x1, PIT.z0, PIT.z1], [ENTRA.x0 - 0.5, ENTRA.x1 + 0.5, PIT.z1, CANAL_Z[0] + 0.01], [BX0, BX1, CANAL_Z[0], CANAL_Z[1]]], { esc: EM, tipo: 'patio' }));
  g.add(suelo(K, BX1 - BX0, BZ1 - CANAL_Z[1], (BX0 + BX1) / 2, (CANAL_Z[1] + BZ1) / 2, { esc: EM, tipo: 'prado', flores: 3 }));
  const YM = (FONDO - 0.34) / 2, capaB = (a0, a1, b0, b1, ya, yb, c) => pon(g, K.malla(K.caja(r2(M(a1 - a0)), r2(yb - ya), r2(M(b1 - b0))), c, { grosor: 0.025, sombra: false, recibe: false }), M((a0 + a1) / 2), (ya + yb) / 2, M((b0 + b1) / 2));
  const base = (a0, a1, b0, b1) => { capaB(a0, a1, b0, b1, YM, -0.34, '#a3815b'); capaB(a0, a1, b0, b1, FONDO, YM, '#8f6f4d'); };
  base(BX0, PIT.x0, BZ0, BZ1); base(PIT.x1, BX1, BZ0, BZ1); base(PIT.x0, PIT.x1, BZ0, PIT.z0); base(PIT.x0, PIT.x1, PIT.z1, BZ1);
  pon(g, K.malla(K.caja(r2(M(BX1 - BX0)), 0.05, r2(M(BZ1 - BZ0))), '#86684a', { grosor: 0.025, sombra: false, recibe: false }), M((BX0 + BX1) / 2), FONDO + 0.025, M((BZ0 + BZ1) / 2));
  // ---- el tramo abierto (de XT a x1): la planta baja cerrada y, encima, el primer piso a la vista
  ed.add(piedra(K, x1 - XT, YC, e, (XT + x1) / 2, YC / 2, z1 - e / 2, { tono: 'arenisca', esc: EM }));
  ed.add(piedra(K, e, YC, z1 - z0, x1 - e / 2, YC / 2, 0, { tono: 'arenisca', esc: EM }));
  ed.add(piedra(K, x1 - XT, YF, e, (XT + x1) / 2, YF / 2, z0 + e / 2, { tono: 'arenisca', esc: EM }));
  tapa(ed, x1 - XT - e, e, (XT + xi) / 2, YC, z1 - e / 2); tapa(ed, e, z1 - z0, x1 - e / 2, YC, 0); tapa(ed, x1 - XT, e, (XT + x1) / 2, YF, z0 + e / 2);
  ed.add(piedra(K, x1 - XT + 0.12, 0.9, e + 0.24, (XT + x1) / 2 + 0.06, 0.45, z1 - e / 2 + 0.12, { tono: 'parda', esc: EM, gr: 0.002 }));
  ed.add(piedra(K, e + 0.24, 0.9, z1 - z0 + 0.24, x1 - e / 2 + 0.12, 0.45, 0, { tono: 'parda', esc: EM, gr: 0.002 }));
  pon(ed, caja(K, r2(M(x1 - XT)), r2(M(0.18)), r2(M(0.14)), NL.areniscaL, O(0.0015)), M((XT + x1) / 2), M(SEC.hB - 0.05), M(z1 + 0.07));
  pon(ed, caja(K, r2(M(0.14)), r2(M(0.18)), r2(M(z1 - z0)), NL.areniscaL, O(0.0015)), M(x1 + 0.07), M(SEC.hB - 0.05), 0);
  pon(ed, K.malla(K.caja(r2(M(x1 - XT - e)), r2(M(YF - SEC.hB)), r2(M(0.04))), NL.enlucido, O(0.002)), M((XT + xi) / 2), M((YF + SEC.hB) / 2), M(zi + 0.02));
  [-7.5, -4.5, -1.5].forEach(x => enCara(ed, ventanaGuillotina(K, 1.1, 1.65, { esc: EM }), 'z', 1, z1, x, 0.95, EM));
  [-4.5, -1.5, 1.5, 4.5].forEach(z => enCara(ed, ventanaGuillotina(K, 1.1, 1.65, { esc: EM }), 'x', 1, x1, z, 0.95, EM));
  [-7.5, -4.5, -1.5].forEach(x => enCara(ed, ventanaGuillotina(K, 1.1, 1.7, { esc: EM, dentro: true }), 'z', 1, zi + 0.04, x, SEC.hB + 0.75, EM));
  pon(ed, K.malla(K.caja(r2(M(xi - x0)), r2(M(0.3)), r2(M(zf - zi))), matTablas(K, M(xi - x0), M(zf - zi), 'maderaL'), { grosor: 0.002, sombra: false }), M((x0 + xi) / 2), M(SEC.hB - 0.15), 0);
  [-9, -6, -3].forEach(x => pon(ed, caja(K, r2(M(0.3)), r2(M(YF - SEC.hB)), r2(M(0.3)), NL.madera, O(0.0015)), M(x), M((YF + SEC.hB) / 2), 0));
  pon(ed, caja(K, r2(M(xi - XT + 0.2)), r2(M(0.36)), r2(M(0.34)), NL.maderaV, O(0.0015)), M((XT + xi) / 2 - 0.1), M(YF + 0.18), 0);
  // ---- el tramo entero (de x0 a XT): los cinco pisos, cortados de lado en XT; el muro del oeste lo cierra
  const ALTO = ALTO_M;
  ed.add(piedra(K, XT - x0, ALTO, e, (x0 + XT) / 2, ALTO / 2, z1 - e / 2, { tono: 'arenisca', esc: EM }));
  ed.add(piedra(K, XT - x0, ALTO, e, (x0 + XT) / 2, ALTO / 2, z0 + e / 2, { tono: 'arenisca', esc: EM }));
  ed.add(piedra(K, e, ALTO, z1 - z0 - 2 * e, x0 + e / 2, ALTO / 2, 0, { tono: 'arenisca', esc: EM }));
  ed.add(piedra(K, XT - x0 + 0.12, 0.9, e + 0.24, (x0 + XT) / 2, 0.45, z1 - e / 2 + 0.12, { tono: 'parda', esc: EM, gr: 0.002 }));
  ed.add(piedra(K, XT - x0, 0.45, e + 0.5, (x0 + XT) / 2, ALTO - 0.2, z1 - e / 2 + 0.25, { tono: 'crema', esc: EM, gr: 0.002 }));
  pon(ed, caja(K, r2(M(XT - x0)), r2(M(0.18)), r2(M(0.14)), NL.areniscaL, O(0.0015)), M((x0 + XT) / 2), M(SEC.hB - 0.05), M(z1 + 0.07));
  const VX = [-22.4, -19.9, -17.4, -14.9, -12.4];
  for (let p = 0; p < SEC.pisos; p++) VX.forEach(x => enCara(ed, ventanaGuillotina(K, 1.1, p === SEC.pisos - 1 ? 1.45 : p === 0 ? 1.65 : 1.7, { esc: EM }), 'z', 1, z1, x, yPiso(p) + (p === 0 ? 0.95 : 0.75), EM));
  [[z1 - e / 2], [z0 + e / 2]].forEach(([z]) => pon(ed, caja(K, r2(M(0.06)), r2(M(ALTO)), r2(M(e)), NL.corte, O(0.002)), M(XT + 0.03), M(ALTO / 2), M(z)));
  pon(ed, K.malla(K.caja(r2(M(0.04)), r2(M(ALTO - SEC.hB)), r2(M(zf - zi))), NL.enlucidoD, { sinTinta: true }), M(x0 + e + 0.02), M((ALTO + SEC.hB) / 2), 0);
  for (let p = 2; p <= SEC.pisos; p++) {
    const y = p === SEC.pisos ? ALTO : yPiso(p);
    pon(ed, K.malla(K.caja(r2(M(XT - x0)), r2(M(0.3)), r2(M(zf - zi))), matTablas(K, M(XT - x0), M(zf - zi), 'maderaL'), { grosor: 0.002, sombra: false }), M((x0 + XT) / 2), M(y - 0.15), 0);
    pon(ed, caja(K, r2(M(0.08)), r2(M(0.32)), r2(M(z1 - z0)), NL.corte, { grosor: 0.0015, sombra: false }), M(XT + 0.04), M(y - 0.15), 0);
    pon(ed, caja(K, r2(M(XT - x0)), r2(M(0.4)), r2(M(0.34)), NL.maderaV, { grosor: 0.0015, sombra: false }), M((x0 + XT) / 2), M(y - 0.5), 0);
  }
  for (let p = 1; p < SEC.pisos; p++) [-13.5, -11].forEach(x => { const h = SEC.hP - 0.7; pon(ed, caja(K, r2(M(0.3)), r2(M(h)), r2(M(0.3)), NL.madera, O(0.0015)), M(x), M(yPiso(p) + h / 2), 0); });
  // EL TECHO A CUATRO AGUAS: el faldón del frente y el de atrás llegan a la cumbrera, el del oeste es la limatesa (el agua del
  // extremo), y el corte de la maqueta queda en XT; las limatesas y la cumbrera de plomo; las buhardillas del frente
  const v = 0.35, Dm = (z1 - z0) / 2, b = Dm + v, Hh = 4.4, k = Hh / Dm, y0 = ALTO - v * k, s = PIZ_M / EM, xh = x0 - v, xr = x0 + Dm;
  const T = (x, y, z) => [M(x), M(y), M(z)];
  ed.add(K.malla(poligonos([
    [T(xh, y0, b), T(XT, y0, b), T(XT, ALTO + Hh, 0), T(xr, ALTO + Hh, 0)],
    [T(XT, y0, -b), T(xh, y0, -b), T(xr, ALTO + Hh, 0), T(XT, ALTO + Hh, 0)],
    [T(xh, y0, -b), T(xh, y0, b), T(xr, ALTO + Hh, 0)],
    [T(xh, y0, -b), T(XT, y0, -b), T(XT, y0, b), T(xh, y0, b)],
  ], s), matPizarra(K), { grosor: 0.003, sombra: false }));
  ed.add(K.malla(poligonos([[T(XT + 0.02, y0, b), T(XT + 0.02, y0, -b), T(XT + 0.02, ALTO + Hh, 0)]], s), NL.corte, O(0.002)));
  pon(ed, caja(K, r2(M(XT - xr)), r2(M(0.3)), r2(M(0.36)), NL.plomo, O(0.0015)), M((xr + XT) / 2), M(ALTO + Hh + 0.08), 0);
  [1, -1].forEach(sz => { const A = new THREE.Vector3(M(xh), M(y0), M(sz * b)), B = new THREE.Vector3(M(xr), M(ALTO + Hh), 0), L = A.distanceTo(B), o = caja(K, r2(M(0.3)), r2(M(0.2)), r2(L), NL.plomo, O(0.0012)); o.position.copy(A).lerp(B, 0.5); o.position.y += M(0.06); o.lookAt(B.x, B.y + M(0.06), B.z); ed.add(o); });
  [-19.9, -14.9].forEach(x => { const zb = Dm - 1.6, bu = buhardilla(K, { esc: EM }); bu.position.set(M(x), M(y0 + (b - zb) * k - 0.25), M(zb)); ed.add(bu); });
  // ---- la rueda en su foso, el agua que entra del canal y cae sobre ella
  const hm = 0.15 - FONDO * EM;
  [[PIT.x0 + PIT.muro / 2, PIT.muro, PIT.z1 - PIT.z0, (PIT.z0 + PIT.z1) / 2], [PIT.x1 - PIT.muro / 2, PIT.muro, PIT.z1 - PIT.z0, (PIT.z0 + PIT.z1) / 2], [(PIT.x0 + PIT.x1) / 2, PIT.x1 - PIT.x0, PIT.muro, PIT.z0 + PIT.muro / 2]].forEach(([x, w, d, z]) => { g.add(piedra(K, w, hm, d, x, 0.15 - hm / 2, z, { tono: 'parda', esc: EM, gr: 0.002 })); g.add(piedra(K, w + 0.14, 0.22, d + 0.14, x, 0.11, z, { tono: 'crema', esc: EM, gr: 0.0015 })); });
  [[PIT.x0, ENTRA.x0 - 0.5], [ENTRA.x1 + 0.5, PIT.x1]].forEach(([xa, xb]) => { const x = (xa + xb) / 2; g.add(piedra(K, xb - xa, hm, PIT.muro, x, 0.15 - hm / 2, PIT.z1 - PIT.muro / 2, { tono: 'parda', esc: EM, gr: 0.002 })); g.add(piedra(K, xb - xa + 0.14, 0.22, PIT.muro + 0.14, x, 0.11, PIT.z1 - PIT.muro / 2, { tono: 'crema', esc: EM, gr: 0.0015 })); });
  const hc = 0.15 + 0.34 * EM;
  [ENTRA.x0 - 0.25, ENTRA.x1 + 0.25].forEach(x => { g.add(piedra(K, 0.5, hc, CANAL_Z[0] - PIT.z1 + 0.6, x, 0.15 - hc / 2, (PIT.z1 - 0.6 + CANAL_Z[0]) / 2, { tono: 'parda', esc: EM, gr: 0.002 })); g.add(piedra(K, 0.64, 0.22, CANAL_Z[0] - PIT.z1 + 0.6, x, 0.11, (PIT.z1 - 0.6 + CANAL_Z[0]) / 2, { tono: 'crema', esc: EM, gr: 0.0015 })); });
  vivos.add(aguaTurba(K, ENTRA.x1 - ENTRA.x0, CANAL_Z[0] - PIT.z1 + 0.62, (ENTRA.x0 + ENTRA.x1) / 2, (PIT.z1 - 0.62 + CANAL_Z[0]) / 2, { esc: EM, nivel: -0.4, flujo: [0, -1], vel: 0.3 }));
  vivos.add(aguaTurba(K, PIT.x1 - PIT.x0 - 2 * PIT.muro, PIT.z1 - PIT.z0 - 2 * PIT.muro, (PIT.x0 + PIT.x1) / 2, (PIT.z0 + PIT.z1) / 2, { esc: EM, nivel: -1.7, flujo: [0, -1], vel: 0.35 }));
  vivos.add(canal(K, BX1 - BX0, CANAL_Z[1] - CANAL_Z[0], (BX0 + BX1) / 2, (CANAL_Z[0] + CANAL_Z[1]) / 2, { esc: EM, nivel: -0.3, vel: 0.12, flujo: [1, 0] }));
  const ru = rueda(K, { esc: EM, r: RW.r, ancho: RW.ancho, vel: -0.07, rayos: 10, cangilones: 36 }); ru.position.set(M(RW.x), M(RW.y), M(RW.z)); vivos.add(ru);
  const ca = caida(K, { esc: EM, ancho: ENTRA.x1 - ENTRA.x0 - 0.2, alto: 1.6, avance: 0.7, vel: 1.1 }); ca.rotation.y = PI; ca.position.set(M((ENTRA.x0 + ENTRA.x1) / 2), M(-0.4), M(PIT.z1 - PIT.muro + 0.02)); vivos.add(ca);
  const es = K.malla(K.esfera(1, 0.5), NL.espuma, { grosor: 0.002, sombra: false }); es.scale.set(M(1.3), M(0.14), M(0.5)); es.position.set(M(RW.x), M(-1.65), M(PIT.z1 - PIT.muro - 0.45)); g.add(es);
  const co = compuerta(K, M, true); co.position.set(M((ENTRA.x0 + ENTRA.x1) / 2), M(0.15), M(CANAL_Z[0] + 0.4)); g.add(co);
  const ejeR = K.malla(K.cilindro(r2(M(0.22)), r2(M(0.22)), r2(M(RW.x - x1 + 1.2)), 8), NL.hierroL, O(0.0012)); ejeR.rotation.z = PI / 2; ejeR.position.set(M((RW.x + x1) / 2 - 0.3), M(RW.y), M(RW.z)); g.add(ejeR);
  // ---- la transmisión: el eje vertical sube del foso al primer piso; arriba, el engranaje y el eje de línea bajo la viga
  const eng = new THREE.Group(); vivos.add(eng);
  const EV = { x: -1.7, z: -0.6 }, YE = YF - 0.55;
  const eje = new THREE.Group(); eje.position.set(M(EV.x), 0, M(EV.z)); eng.add(eje);
  pon(eje, caja(K, r2(M(0.34)), r2(M(YE + 0.2 - SEC.hB)), r2(M(0.34)), NL.maderaV, O(0.0015)), 0, M((YE + 0.2 + SEC.hB) / 2), 0);
  const cor = K.malla(K.cilindro(r2(M(0.5)), r2(M(0.5)), r2(M(0.2)), 12), NL.hierro, O(0.0012)); cor.position.set(M(EV.x), M(SEC.hB + 0.1), M(EV.z)); g.add(cor);
  const pin = K.malla(K.cilindro(r2(M(0.55)), r2(M(0.45)), r2(M(0.3)), 14), NL.maderaD, O(0.0012)); pin.position.y = M(YE - 0.1); eje.add(pin);
  for (let i = 0; i < 12; i++) { const an = i / 12 * PI * 2; pon(eje, caja(K, r2(M(0.09)), r2(M(0.2)), r2(M(0.09)), NL.maderaL, { sinTinta: true }), Math.cos(an) * M(0.56), M(YE - 0.1), Math.sin(an) * M(0.56)); }
  const XL = -14.2, linea = new THREE.Group(); linea.position.set(M((XL + EV.x) / 2), M(YE), M(EV.z)); eng.add(linea);
  pon(linea, caja(K, r2(M(EV.x - XL)), r2(M(0.22)), r2(M(0.22)), NL.maderaV, O(0.0012)), 0, 0, 0);
  const tambores = [-12.6, -8.6, -4.6];
  tambores.forEach(x => { const t = K.malla(K.cilindro(r2(M(0.42)), r2(M(0.42)), r2(M(0.5)), 12), NL.maderaL, O(0.0012)); t.rotation.z = PI / 2; t.position.x = M(x - (XL + EV.x) / 2); linea.add(t); });
  [-9, -6, -3].forEach(x => { pon(g, caja(K, r2(M(0.1)), r2(M(0.5)), r2(M(0.1)), NL.hierro, { sinTinta: true }), M(x), M(YE + 0.3), M(EV.z)); pon(g, caja(K, r2(M(0.1)), r2(M(0.1)), r2(M(0.6)), NL.hierro, { sinTinta: true }), M(x), M(YF - 0.02), M(EV.z / 2)); });
  // ---- las máquinas, los puestos y los MONITORES GRANDES del primer piso
  const P = (x, y, z, rot, op) => { const o = gente(K, M(x), M(z), rot, op); o.position.y = M(y); gente_.add(o); return o; };
  const monitores = [];
  /* el monitor grande: el poste con su ménsula, la tablilla clara detrás (para que el color se lea sobre cualquier fondo) y
     el taco de cuatro caras girado hacia la cámara; cara(c) lo gira para mostrar otra cara */
  const MON = (x, y, z, cara) => {
    const m = new THREE.Group(), Hp = 2.75, TAM = 1.0;
    pon(m, K.malla(K.cilindro(r2(M(0.05)), r2(M(0.06)), r2(M(Hp)), 6), NL.maderaD, O(0.001)), 0, M(Hp / 2), 0);
    pon(m, caja(K, r2(M(0.06)), r2(M(0.06)), r2(M(0.42)), NL.maderaD, O(0.001)), 0, M(Hp - 0.05), M(0.18));
    const fondo = new THREE.Group(); fondo.position.set(0, M(Hp - 0.74), M(0.1)); fondo.rotation.y = PI / 4; m.add(fondo);
    pon(fondo, caja(K, r2(M(0.82)), r2(M(1.3)), r2(M(0.05)), '#f2ead6', O(0.0014)), 0, 0, M(-0.14));
    pon(fondo, caja(K, r2(M(0.92)), r2(M(0.08)), r2(M(0.08)), NL.maderaD, O(0.0008)), 0, M(0.68), M(-0.12));
    const gira = new THREE.Group(); gira.position.set(0, M(0.62), M(0.16)); fondo.add(gira);
    const taco = monitorSilencioso(K, cara, { esc: EM, tam: TAM, gr: 0.0018 }); gira.add(taco);
    const k0 = ORDEN.indexOf(cara);
    m.position.set(M(x), M(y), M(z)); g.add(m);
    const rec = { obj: m, x, y, z, cara: c => { const d = (ORDEN.indexOf(c) - k0 + 4) % 4; gira.rotation.y = -PI / 2 * d; rec.actual = c; }, actual: cara };
    monitores.push(rec); return rec;
  };
  const correa = (x, yA, yB, zA, zB) => { const L2 = Math.hypot(yA - yB, zA - zB), c = caja(K, r2(M(0.12)), r2(M(L2)), r2(M(0.025)), '#5e4630', { sinTinta: true }); c.position.set(M(x), M((yA + yB) / 2), M((zA + zB) / 2)); c.rotation.x = Math.atan2(zA - zB, yA - yB); g.add(c); };
  const y1 = SEC.hB;
  [[-12.6, -3.1], [-8.6, -3.1], [-4.6, -3.1], [-12.6, 2.6], [-8.6, 2.6], [-4.6, 2.6]].forEach(([x, z]) => { const m = marcoAgua(K, M, 3.4); m.position.set(M(x), M(y1), M(z)); g.add(m); });
  tambores.forEach(x => { correa(x + 1.84, YE, y1 + 1.1, EV.z, -3.1); correa(x + 1.84 - 0.05, YE, y1 + 1.1, EV.z, 2.6); });
  const puestos = [], ninos = [];
  [[-12.4, -2.15, 'nino', 41, 'amarillo'], [-8.1, -2.15, 'nina', 42, 'blanco'], [-4.2, -2.15, 'nino', 43, 'azul'], [-9.4, 1.65, 'nina', 44, 'amarillo'], [-5.4, 1.65, 'nino', 45, 'negro'], [-8.0, 3.55, 'nina', 46, 'blanco'], [-3.9, 3.55, 'nino', 47, 'amarillo']].forEach(([x, z, tipo, sm, cara], i) => {
    const mira = z < -1 ? PI : z < 2.5 ? 0 : PI, rot = mira + (h3(sm, 1) - 0.5) * 0.4;
    const o = P(x, y1, z, rot, { tipo, semilla: sm, pose: 'raspar' }); o.userData.puesto = i; ninos.push(o);
    const mo = MON(x + 0.85, y1, z + (z < -1 ? 0.45 : z < 2.5 ? -0.45 : 0.45), cara);
    puestos.push({ x: M(x), y: M(y1), z: M(z), rot, monitor: mo });
  });
  P(-10.6, y1, 0.9, 0.6, { tipo: 'obrera', semilla: 48, pose: 'quieto' });
  P(-3.9, y1, 0.65, -PI / 2 - 0.4, { tipo: 'owen', pose: 'narrar', vestir: { sombrero: null } }); P(-4.7, y1, 1.25, -PI / 2 - 0.9, { tipo: 'encargado', semilla: 49, pose: 'quieto' });
  const cargador = P(-9, y1, 4.25, PI / 2, { tipo: 'nino', semilla: 33, pose: 'cargar' });
  // ---- los pisos de arriba del tramo entero, que se ven por el corte
  { const y = yPiso(2); [[-12.8, -3.1], [-12.8, 2.6]].forEach(([x, z]) => { const m = marcoAgua(K, M, 3.4); m.position.set(M(x), M(y), M(z)); g.add(m); });
    P(-11.0, y, -2.1, -PI / 2 - 0.6, { tipo: 'nina', semilla: 51, pose: 'raspar' }); MON(-11.0, y, -1.1, 'azul');
    P(-11.1, y, 1.6, -PI / 2 + 0.5, { tipo: 'nino', semilla: 52, pose: 'raspar' }); }
  { const y = yPiso(3), mu = mule(K, M, 9.6); mu.rotation.y = PI / 2; mu.position.set(M(-14.3), M(y), 0); vivos.add(mu);
    P(-11.0, y, -2.6, -PI / 2, { tipo: 'nino', semilla: 53, pose: 'raspar' }); P(-11.0, y, 2.4, -PI / 2, { tipo: 'nina', semilla: 54, pose: 'raspar' }); MON(-11.0, y, 3.4, 'blanco'); }
  { const y = yPiso(4); [-2.4, 2.4].forEach((z, i) => { const d = devanadera(K, M, 0.22 + i * 0.05); d.rotation.y = PI / 2; d.position.set(M(-12.6), M(y), M(z)); vivos.add(d); });
    P(-11.1, y, -2.4, -PI / 2, { tipo: 'obrera', semilla: 61, pose: 'raspar' }); P(-11.1, y, 2.4, -PI / 2, { tipo: 'nina', semilla: 62, pose: 'raspar' }); MON(-11.0, y, 3.5, 'amarillo'); }
  for (let i = 0; i < 3; i++) { const f = fardo(K, M, 0.9); f.position.set(M(-13.6 + (i % 2) * 1.4), M(ALTO), M(-2.6 + i * 1.6)); f.rotation.y = h3(i, 3) * 0.4; g.add(f); }
  // ---- afuera: el que mira la rueda; los niños de la escuela que pasan con su maestro por la orilla del canal
  P(6.7, 0, 2.4, -PI / 2 - 0.3, { tipo: 'obrero', semilla: 71, pose: 'quieto' });
  const fila = [{ tipo: 'maestroFlauta' }, { tipo: 'ninoEscuela', semilla: 72 }, { tipo: 'ninaEscuela', semilla: 73 }, { tipo: 'ninoEscuela', semilla: 74 }].map((op, i) => { const o = gente(K, 0, 0, PI / 2, { ...op, pose: 'andar' }); o.userData.paso = i === 0 ? 0 : 1.6 + (i - 1) * 1.2; gente_.add(o); return o; });
  const wv = -0.07;
  eng.userData.vivo = true;
  eng.userData.animar = t => { eje.rotation.y = t * wv * PI * 2 * 2.4; linea.rotation.x = t * wv * PI * 2 * 3.1; };
  const XA = BX0 + 1, span = BX1 - 1 - XA;
  const mover = t => {
    const c = (t * 0.07) % 2, f = c < 1 ? c : 2 - c; cargador.position.x = M(-11.6 + f * 9.4); cargador.rotation.y = c < 1 ? PI / 2 : -PI / 2;
    fila.forEach(o => { const sx = ((t * 0.9 - o.userData.paso) % span + span) % span; o.position.set(M(XA + sx), 0, M(13.4)); o.scale.setScalar(Math.max(0.001, Math.min(1, sx / 2, (span - sx) / 2))); });
  };
  gente_.userData.animar = t => mover(t + 8); mover(8);
  fundir(K, g, 0.01); fundir(K, ed, 0.01);
  const raiz = new THREE.Group(); raiz.add(ed, g, vivos, gente_);
  raiz.name = 'molino-abierto';
  Object.assign(raiz.userData, { escala: EM, pieza: ed, puestos, ninos, monitores, anim: (t, dt) => animarTodo(raiz, t, dt) });
  return raiz;
}

/* ============================================================
   LA SALA DE PÁRVULOS (a 1,9 m por baldosa), de día o de noche de invierno
   ============================================================ */
export function salaParvulos(K, { noche = false, oscurecer = true } = {}) {   // oscurecer: false en el juego, donde la noche ya la pone el cielo
  const S = noche ? secreto(K) : parvulos(K);
  const raiz = new THREE.Group();
  if (noche) {
    const { M, VA, zi0, Y0, fl } = S;
    // la flauta, más grande y algo girada hacia la cámara, para que se lea sobre el banco
    fl.scale.setScalar(1.45); fl.rotation.y = 0.32; fl.position.y += M(0.012);
    // el libro cerrado junto a la flauta: tapas de cuero pardo, el canto de las hojas, las bandas doradas del lomo
    const lib = new THREE.Group(), bx = (w, h, d, x, y, z, c) => { const m = K.malla(K.caja(r2(M(w)), r2(M(h)), r2(M(d))), c, { grosor: 0.0006 }); m.position.set(M(x), M(y), M(z)); m.userData.brillo = true; lib.add(m); return m; };
    bx(0.38, 0.09, 0.27, 0, 0.051, 0, '#d9c9a2');                        // las hojas
    bx(0.4, 0.016, 0.29, 0, 0.008, 0, '#4a2216'); bx(0.4, 0.016, 0.29, 0, 0.096, 0, '#5a2a1a');   // las tapas de cuero
    bx(0.026, 0.104, 0.29, -0.2, 0.052, 0, '#3e1c12');                  // el lomo
    [0.03, 0.074].forEach(y => bx(0.028, 0.008, 0.292, -0.201, y, 0, '#c9a24a'));
    bx(0.15, 0.003, 0.1, 0.03, 0.105, 0, '#a8823a');                     // el rótulo dorado de la tapa
    lib.position.set(M(VA.x + 0.3), M(Y0 + 0.06 + 0.485), M(zi0 + 0.4)); lib.rotation.y = -0.25; S.vivos.add(lib);
    raiz.userData.flauta = fl.position.clone(); raiz.userData.libro = lib.position.clone();
  }
  fundir(K, S.g, 0.01); fundir(K, S.pieza, 0.01);
  raiz.add(S.pieza, S.g, S.vivos, S.gente);
  if (noche && oscurecer) anochecer(raiz);
  raiz.name = noche ? 'sala-parvulos-noche' : 'sala-parvulos';
  raiz.userData.escala = 1.9; raiz.userData.pieza = S.pieza; raiz.userData.noche = noche;
  raiz.userData.anim = (t, dt) => animarTodo(raiz, t, dt);
  return raiz;
}

/* ============================================================
   LA VENTANA DEL SECRETO (en el tablero): el vidrio encendido de la ventana alta del Institute, a 8 m por baldosa, con el
   centro en el origen y la cara hacia +x (el costado este). La época la pone en SITIOS.ventana de piezas.js (x, alto, y) y
   cada cuadro llama userData.actualizar(t, ve, hallado): `ve` (de noche y en invierno) la enciende tenue, con su halo, sus
   chispitas (mientras no se halló) y una luz cálida; userData.destello(t) dispara el destello del hallazgo (el anillo que se
   abre y la luz que sube un momento). userData.toque es el punto que se toca (en coordenadas de la pieza).
   ============================================================ */
export function ventanaSecreto(K) {
  const M = metros(8), g = new THREE.Group(), w = M(1.2) * 0.85, h = M(1.75) * 0.92;
  const oro = (c, op, add = true) => new THREE.MeshBasicMaterial({ color: c, transparent: true, depthWrite: false, opacity: op, ...(add ? { blending: THREE.AdditiveBlending } : {}) });
  const vid = new THREE.Mesh(propia(new THREE.PlaneGeometry(w, h)), oro('#ffcf7a', 0.9, false)); vid.rotation.y = PI / 2; vid.position.x = 0.006; g.add(vid);
  // los travesaños de la guillotina, oscuros contra la luz
  const barras = new THREE.Group(); barras.position.x = 0.008; g.add(barras);
  [[0.004, w, 0], [0.003, w, h / 4], [0.003, w, -h / 4]].forEach(([t, l, y]) => { const b = new THREE.Mesh(propia(new THREE.PlaneGeometry(l, t)), new THREE.MeshBasicMaterial({ color: '#3a2a20' })); b.rotation.y = PI / 2; b.position.y = y; barras.add(b); });
  [-w / 6, w / 6].forEach(z => { const b = new THREE.Mesh(propia(new THREE.PlaneGeometry(0.003, h)), new THREE.MeshBasicMaterial({ color: '#3a2a20' })); b.rotation.y = PI / 2; b.position.z = z; barras.add(b); });
  // el halo blando delante del vidrio
  const halo = new THREE.Mesh(propia(new THREE.PlaneGeometry(w * 4.2, h * 3.2)), new THREE.MeshBasicMaterial({ color: '#ffd98a', map: texHalo(), transparent: true, depthWrite: false, opacity: 0.5, blending: THREE.AdditiveBlending }));
  halo.rotation.y = PI / 2; halo.position.x = 0.012; g.add(halo);
  // el charquito de luz en la repisa
  const rep = new THREE.Mesh(propia(new THREE.PlaneGeometry(0.12, w * 1.6)), new THREE.MeshBasicMaterial({ color: '#ffd98a', map: texHalo(), transparent: true, depthWrite: false, opacity: 0.4, blending: THREE.AdditiveBlending }));
  rep.rotation.x = -PI / 2; rep.position.set(0.05, -h / 2 - 0.01, 0); g.add(rep);
  const ch = SE.chispitas(6, 0.2, 0.4); ch.position.set(0.05, -0.12, 0); g.add(ch);
  // el anillo del destello
  const anillo = new THREE.Mesh(propia(new THREE.RingGeometry(0.9, 1, 40)), oro('#fff0c0', 0)); anillo.rotation.y = PI / 2; anillo.position.x = 0.015; g.add(anillo);
  const luz = new THREE.PointLight('#ffb35c', 0, 2.4, 1.6); luz.position.set(0.25, 0, 0); g.add(luz);
  g.traverse(o => { o.userData.vivo = true; if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; o.renderOrder = 2; } });
  g.visible = false;
  let t0 = -99;
  g.name = 'ventana-secreto-luz';
  g.userData.toque = new THREE.Vector3(0.05, 0, 0);
  g.userData.destello = t => { t0 = t; };
  g.userData.actualizar = (t, ve, hallado = false) => {
    const d = t - t0, fl = d >= 0 && d < 1.4;
    g.visible = ve || fl;
    if (!g.visible) { luz.intensity = 0; return; }
    const pulso = 0.82 + 0.12 * Math.sin(t * 1.1) + 0.06 * Math.sin(t * 3.7 + 1);   // tenue, como una vela detrás del vidrio
    vid.material.opacity = 0.62 + 0.3 * pulso; halo.material.opacity = 0.32 * pulso + (fl ? 0.6 * (1 - d / 1.4) : 0); rep.material.opacity = 0.3 * pulso;
    luz.intensity = 1.1 * pulso + (fl ? 3 * (1 - d / 1.4) : 0);
    ch.visible = ve && !hallado; if (ch.visible) ch.userData.titilar(t);
    if (fl) { const u = d / 1.4; anillo.scale.setScalar(0.05 + 0.6 * u); anillo.material.opacity = 0.8 * (1 - u); } else anillo.material.opacity = 0;
  };
  g.userData.anim = t => g.userData.actualizar(t, true, false);   // (para la hoja: siempre encendida)
  return g;
}
