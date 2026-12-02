/* ============================================================
   exposicion/rio · fila 3 de la hoja: EL RÍO Y EL MUELLE (docs/era10-plan.md, la hoja de bocetos)
   El Sena verde gris de 1889 frente al Campo de Marte. Escala de juego: 1 = una baldosa, la gente mide 1; el agua corre
   0,55 por debajo del muelle (el Sena va hondo entre sus muros de piedra) y la losa de la hoja baja hasta -0,85.
   - El Sena con el puente de Iéna (1814: cinco arcos de piedra, las águilas imperiales sobre las pilas y, desde 1853, los
     cuatro guerreros a caballo en las cabeceras) y, de telón, el palacio del Trocadéro de 1878 (la rotonda con sus dos
     torres minarete, las alas curvas y la cascada que baja al río).
   - El muelle: el pretil de piedra con su escalera, la berma de adoquines, el vapor y la gabarra que descargan las cajas de
     los países, la grúa de muelle, los estibadores y las cajas apiladas (la querencia de «los cuadernos»).
   - El río con Notre-Dame a lo lejos, río arriba, chica sobre la punta de la Cité (la catedral de la época de París, con su
     aguja), los vapores de pasajeros, los castaños del muelle, los puestos de los libreros y las casas de París.
   El agua: aguaSena() (textura que corre, userData.vivo). Exporta las piezas (aguaSena, muro, puenteIena, trocadero,
   vapor, gabarra, gruaMuelle, cajaPais, aguila, estatuaEcuestre, inmueble) y FILA, opciones(K) para la hoja.
   ============================================================ */
import * as THREE from 'three';
import { EX, PAL, pon, propia, r2, O, h3, fundir, textura, matRep, celosia, suelo, piso, farola, banco, castano, bandera, quiosco, gente, animarTodo, matCaliza, matZinc } from './comun.js';
import { catedral, notreDame } from '../paris/monumentos.js';

export const FILA = {
  titulo: '3 · El río y el muelle', lista: true, propio: true,
  sub: 'el Sena verde gris de 1889: el puente de Iéna con el Trocadéro de telón, el muelle donde los vapores descargan las cajas de los países, y Notre-Dame a lo lejos, río arriba. La gente mide 1',
};

const NIVEL = -0.55, FONDO = -0.85;
const bx = (g, K, w, h, d, color, x, y, z, o = O(0.003)) => pon(g, K.malla(K.caja(r2(w), r2(h), r2(d)), color, o), x, y, z);
const lamina = (K, mat, w, h) => new THREE.Mesh(propia(new THREE.PlaneGeometry(w, h)), mat);

/* ---------- las texturas ---------- */
/* el Sena: verde gris, con las ondas cortas que corren y algún brillo */
const texSena = () => textura('rio-sena', 64, 64, (g, w, h) => {
  g.fillStyle = EX.sena; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 26; i++) { const x = h3(i, 1) * w, y = h3(i, 2) * h, l = 6 + h3(i, 3) * 12; g.fillStyle = i % 3 ? EX.senaD : EX.senaL; g.fillRect(x, y, l, 1.5); if (x + l > w) g.fillRect(x - w, y, l, 1.5); }
  g.fillStyle = 'rgba(255,255,255,0.35)'; for (let i = 0; i < 5; i++) g.fillRect(h3(i, 7) * w, h3(i, 8) * h, 4, 1);
}, { repetir: true });
/* las arcadas del Trocadéro: dos pisos de arcos oscuros entre pilastras, con la banda de piedra */
const texArcada = () => textura('rio-arcada', 64, 64, (g, w, h) => {
  g.fillStyle = EX.caliza; g.fillRect(0, 0, w, h);
  g.fillStyle = EX.calizaD; g.fillRect(0, 30, w, 4); g.fillRect(0, 0, w, 3);
  for (const [y0, y1] of [[8, 28], [38, 62]]) for (let i = 0; i < 4; i++) { const x = i * 16 + 4, r = 4; g.fillStyle = '#4a4440'; g.beginPath(); g.moveTo(x, y1); g.lineTo(x, y0 + r); g.arc(x + r, y0 + r, r, Math.PI, 0); g.lineTo(x + 2 * r, y1); g.fill(); }
  g.fillStyle = EX.calizaL; for (let i = 0; i < 4; i++) g.fillRect(i * 16, 3, 2, h);
}, { repetir: true });
/* las ventanas de un vapor o de una casa: hilera de vanos con su marco */
const texVentanas = (clave, fondo, vano, n = 4, filas = 1, marco = null) => textura('rio-v-' + clave, 64, 32 * filas, (g, w, h) => {
  g.fillStyle = fondo; g.fillRect(0, 0, w, h);
  for (let f = 0; f < filas; f++) for (let i = 0; i < n; i++) { const vw = w / n * 0.5, x = i * w / n + w / n * 0.25, y = f * 32 + 7; if (marco) { g.fillStyle = marco; g.fillRect(x - 1.5, y - 1.5, vw + 3, 21); } g.fillStyle = vano; g.fillRect(x, y, vw, 18); g.fillStyle = 'rgba(255,255,255,0.25)'; g.fillRect(x + 1, y + 1, 2, 7); }
}, { repetir: true });
/* la caja de embarque de un país: tablas de pino, los listones y el nombre estarcido */
function texCaja(nombre) {
  return textura('rio-caja-' + nombre, 64, 48, (g, w, h) => {
    for (let i = 0; i < 4; i++) { g.fillStyle = ['#c9a06a', '#bf955f', '#d1aa74', '#c49b64'][i]; g.fillRect(0, i * 12, w, 12); g.fillStyle = 'rgba(90,60,30,0.35)'; g.fillRect(0, i * 12, w, 1); }
    g.fillStyle = '#8e6a42'; g.fillRect(0, 0, 5, h); g.fillRect(w - 5, 0, 5, h);
    g.fillStyle = '#2b2321'; g.font = 'bold 12px Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    let f = 12; while (g.measureText(nombre).width > w - 12 && f > 6) { f--; g.font = `bold ${f}px Arial, sans-serif`; } g.fillText(nombre, w / 2, 20);
    g.font = '7px Arial, sans-serif'; g.fillText('EXPOSITION 1889', w / 2, 35);
  });
}

/* ---------- el agua, la losa honda y los muros ---------- */
/* el agua del Sena: el plano a la altura del río con la textura que corre en la dirección de `flujo`, y las capas de la losa
   debajo hasta el fondo. w, d, x, z en baldosas */
export function aguaSena(K, w, d, x = 0, z = 0, { nivel = NIVEL, fondo = FONDO, flujo = [1, 0], vel = 0.035 } = {}) {
  const g = new THREE.Group(), tex = texSena().clone(); tex.needsUpdate = true; tex.repeat.set(Math.max(1, Math.round(w / 1.3)), Math.max(1, Math.round(d / 1.3)));
  const top = new THREE.Mesh(propia(new THREE.PlaneGeometry(w, d)), K.matMapa(tex)); top.rotation.x = -Math.PI / 2; top.position.set(x, nivel, z); top.receiveShadow = true; g.add(top);
  const capa = (y0, y1, color) => { const b = K.malla(K.caja(r2(w), r2(y1 - y0), r2(d)), color, { grosor: 0.02, sombra: false, recibe: false }); b.position.set(x, (y0 + y1) / 2, z); g.add(b); };
  capa(nivel - 0.16, nivel - 0.004, EX.senaD); capa(fondo, nivel - 0.16, PAL.corte2);
  g.userData.vivo = true;
  g.userData.animar = t => tex.offset.set(-flujo[0] * vel * t, flujo[1] * vel * t);
  return g;
}
/* la losa honda bajo un suelo de la hoja (el suelo del kit baja a -0,34; el río, a -0,85) */
const losaHonda = (K, w, d, x, z, techo = -0.34) => { const b = K.malla(K.caja(r2(w), r2(techo - FONDO), r2(d)), '#9a7656', { grosor: 0.02, sombra: false, recibe: false }); b.position.set(x, (techo + FONDO) / 2, z); return b; };
/* el muro del muelle a lo largo de x: la piedra que baja al agua, la albardilla y, si se pide, el pretil con su remate.
   lado: hacia dónde queda el agua (+1 = +z). alto: la cota de arriba del muro */
export function muro(K, L, x, z, { lado = 1, alto = 0, base = FONDO, pretil = true, hPretil = 0.34 } = {}) {
  const g = new THREE.Group(), h = alto - base;
  pon(g, K.malla(K.caja(r2(L), r2(h), 0.24), matCaliza(K, L, h), O(0.004)), x, base + h / 2, z);
  bx(g, K, L, 0.035, 0.3, EX.calizaD, x, alto + 0.017, z + lado * 0.02, O(0.002));
  if (pretil) { bx(g, K, L, hPretil, 0.12, EX.caliza, x, alto + hPretil / 2, z + lado * 0.04, O(0.003)); bx(g, K, L + 0.02, 0.035, 0.17, EX.calizaL, x, alto + hPretil + 0.017, z + lado * 0.04, O(0.002)); }
  // las anillas de amarre y las manchas de humedad sobre el agua
  for (let u = -L / 2 + 0.6; u < L / 2; u += 1.4) { const a = K.malla(propia(new THREE.TorusGeometry(0.035, 0.008, 4, 10)), EX.fundicionD, { sinTinta: true }); a.position.set(x + u, NIVEL + 0.18, z + lado * 0.125); g.add(a); }
  bx(g, K, L, 0.06, 0.005, '#b3a27e', x, NIVEL + 0.04, z + lado * 0.122, { sinTinta: true });
  return g;
}

/* ---------- el puente de Iéna ---------- */
/* el águila imperial de piedra de las pilas (las alas abiertas sobre la corona de laurel); mira a +z */
export function aguila(K, s = 1, color = EX.calizaL) {
  const g = new THREE.Group();
  const c = K.malla(K.esfera(0.05 * s, 0.5), color, O(0.0015)); c.scale.set(0.8, 1.2, 0.7); c.position.y = 0.06 * s; g.add(c);
  pon(g, K.malla(K.esfera(0.025 * s, 0.4), color, O(0.0012)), 0, 0.13 * s, 0.01 * s);
  pon(g, K.malla(K.cono(0.01 * s, 0.03 * s, 4), EX.calizaD, { sinTinta: true }), 0, 0.13 * s, 0.035 * s).rotation.x = Math.PI / 2;
  for (const l of [-1, 1]) { const a = K.malla(K.caja(r2(0.12 * s), r2(0.07 * s), r2(0.016 * s)), color, O(0.0012)); a.position.set(l * 0.07 * s, 0.1 * s, -0.005); a.rotation.z = l * -0.5; g.add(a); }
  const co = K.malla(propia(new THREE.TorusGeometry(0.05 * s, 0.01 * s, 4, 12)), EX.calizaD, { sinTinta: true }); co.position.set(0, 0.02 * s, 0.02 * s); g.add(co);
  return g;
}
/* el guerrero a caballo sobre su pedestal (los cuatro de 1853: el galo, el árabe, el griego y el romano); mira a +z */
export function estatuaEcuestre(K, { semilla = 0 } = {}) {
  const g = new THREE.Group(), c = EX.calizaL, cd = EX.caliza;
  bx(g, K, 0.42, 0.06, 0.62, EX.calizaD, 0, 0.03, 0); bx(g, K, 0.34, 0.4, 0.54, EX.caliza, 0, 0.26, 0, O(0.003)); bx(g, K, 0.4, 0.05, 0.6, EX.calizaD, 0, 0.485, 0);
  const y = 0.51;
  const cu = K.malla(K.esfera(0.12, 0.6), c, O(0.002)); cu.scale.set(0.75, 0.75, 1.6); cu.position.set(0, y + 0.24, 0); g.add(cu);
  for (const [x, z] of [[-0.06, 0.13], [0.06, 0.13], [-0.06, -0.13], [0.06, -0.13]]) { const p = K.malla(K.cilindro(0.016, 0.02, 0.2, 5), cd, O(0.0012)); p.position.set(x, y + 0.1, z); if (z > 0 && x > 0) { p.rotation.x = -0.9; p.position.y += 0.05; p.position.z += 0.05; } g.add(p); }
  const cue = K.malla(K.caja(0.07, 0.2, 0.08), c, O(0.0015)); cue.position.set(0, y + 0.36, 0.17); cue.rotation.x = 0.5; g.add(cue);
  const cab = K.malla(K.caja(0.06, 0.07, 0.14), c, O(0.0015)); cab.position.set(0, y + 0.45, 0.25); cab.rotation.x = 0.3; g.add(cab);
  const cola = K.malla(K.cono(0.03, 0.16, 5), cd, { sinTinta: true }); cola.position.set(0, y + 0.18, -0.2); cola.rotation.x = -2.6; g.add(cola);
  // el jinete: el torso, la cabeza con su casco, el escudo y la lanza (o la espada) en alto
  pon(g, K.malla(K.cilindro(0.045, 0.06, 0.2, 6), c, O(0.0015)), 0, y + 0.42, -0.02);
  pon(g, K.malla(K.esfera(0.04, 0.4), c, O(0.0012)), 0, y + 0.56, -0.02);
  pon(g, K.malla(K.cono(0.045, 0.05, 6), cd, { sinTinta: true }), 0, y + 0.6, -0.02);
  const es = K.malla(K.cilindro(0.06, 0.06, 0.012, 10), cd, O(0.0012)); es.rotation.z = Math.PI / 2; es.position.set(-0.08, y + 0.4, 0.0); g.add(es);
  const la = K.malla(K.cilindro(0.006, 0.006, 0.45, 4), cd, { sinTinta: true }); la.position.set(0.07, y + 0.55, 0.05); la.rotation.x = semilla % 2 ? 0.6 : -0.2; g.add(la);
  return g;
}
/* el puente de Iéna a lo largo de z: cinco arcos rebajados de piedra entre los estribos, las pilas con su tajamar y el
   águila, la cornisa, el pretil, las farolas, la calzada y los cuatro jinetes de las cabeceras. ancho: el del tablero */
export function puenteIena(K, { ancho = 0.8, vano = 0.84, pila = 0.18, estribo = 0.5 } = {}) {
  const g = new THREE.Group(), n = 5, Lr = n * vano + (n - 1) * pila, Lb = Lr + 2 * estribo, ys = NIVEL + 0.12, f = 0.34, top = 0;
  const s = new THREE.Shape(), y0 = NIVEL - 0.08;
  s.moveTo(-Lb / 2, top); s.lineTo(Lb / 2, top); s.lineTo(Lb / 2, y0);
  const R = (vano * vano / 4 + f * f) / (2 * f);
  for (let i = n - 1; i >= 0; i--) {
    const zL = -Lr / 2 + i * (vano + pila), zR = zL + vano, zc = (zL + zR) / 2, cy = ys + f - R, aR = Math.atan2(ys - cy, zR - zc);
    s.lineTo(zR, y0); s.lineTo(zR, ys); s.absarc(zc, cy, R, aR, Math.PI - aR, false); s.lineTo(zL, y0);
  }
  s.lineTo(-Lb / 2, y0); s.closePath();
  const geo = propia(new THREE.ExtrudeGeometry(s, { depth: ancho, bevelEnabled: false, curveSegments: 10 })); geo.translate(0, 0, -ancho / 2); geo.rotateY(-Math.PI / 2);
  const cuerpo = new THREE.Mesh(geo, K.mat(EX.caliza)); cuerpo.castShadow = true; cuerpo.receiveShadow = true; g.add(cuerpo);
  // las dovelas de cada arco (el anillo un poco más claro, en las dos caras) y las pilas con tajamar, águila y corona
  for (let i = 0; i < n; i++) {
    const zL = -Lr / 2 + i * (vano + pila), zc = zL + vano / 2, cy = ys + f - R, aR = Math.atan2(ys - cy, vano / 2);
    for (const sx of [-1, 1]) { const t = new THREE.Mesh(propia(new THREE.TorusGeometry(R + 0.03, 0.035, 3, 14, Math.PI - 2 * aR)), K.mat(EX.calizaL)); t.rotation.y = Math.PI / 2; t.rotation.x = 0; t.position.set(sx * (ancho / 2 + 0.002), cy, zc); t.rotateZ(aR); g.add(t); }
  }
  for (let i = 0; i < n - 1; i++) {
    const zp = -Lr / 2 + vano + pila / 2 + i * (vano + pila);
    for (const sx of [-1, 1]) {
      const tj = K.malla(K.cilindro(pila * 0.72, pila * 0.72, ys - NIVEL + 0.12, 3), EX.calizaD, O(0.0025)); tj.rotation.y = sx > 0 ? 0 : Math.PI; tj.position.set(sx * (ancho / 2 + 0.02), NIVEL + (ys - NIVEL + 0.12) / 2 - 0.06, zp); g.add(tj);
      pon(g, K.malla(K.cono(pila * 0.72, 0.1, 3), EX.calizaS, O(0.002)), sx * (ancho / 2 + 0.02), ys + 0.1, zp).rotation.y = sx > 0 ? 0 : Math.PI;
      bx(g, K, 0.03, 0.22, pila + 0.04, EX.calizaL, sx * (ancho / 2 + 0.012), top - 0.2, zp, O(0.0015));
      const a = aguila(K, 1.15); a.position.set(sx * (ancho / 2 + 0.035), top - 0.26, zp); a.rotation.y = sx * Math.PI / 2; g.add(a);
    }
  }
  // la cornisa, el pretil con su remate, la calzada y las aceras
  for (const sx of [-1, 1]) {
    bx(g, K, 0.08, 0.05, Lb, EX.calizaL, sx * (ancho / 2), top - 0.03, 0, O(0.002));
    bx(g, K, 0.08, 0.26, Lb, EX.caliza, sx * (ancho / 2 - 0.03), top + 0.13, 0, O(0.0025));
    bx(g, K, 0.11, 0.03, Lb + 0.02, EX.calizaL, sx * (ancho / 2 - 0.03), top + 0.275, 0, O(0.0015));
    bx(g, K, 0.12, 0.02, Lb, EX.calizaD, sx * (ancho / 2 - 0.13), top + 0.01, 0, { sinTinta: true });
    for (let k = 0; k < 4; k++) pon(g, farola(K, { h: 1.05 }), sx * (ancho / 2 - 0.03), top + 0.29, -Lr / 2 + vano + pila / 2 + k * (vano + pila));
  }
  bx(g, K, ancho - 0.36, 0.012, Lb, '#a59d91', 0, top + 0.006, 0, { sinTinta: true });
  // los cuatro guerreros a caballo de las cabeceras
  for (const sz of [-1, 1]) for (const sx of [-1, 1]) { const e = estatuaEcuestre(K, { semilla: sx + sz * 2 + 3 }); e.position.set(sx * (ancho / 2 + 0.28), top, sz * (Lb / 2 - 0.25)); e.rotation.y = sz > 0 ? 0 : Math.PI; g.add(e); }
  g.userData.largo = Lb;
  g.userData.ficha = { titulo: 'El puente de Iéna', texto: 'de 1814, cinco arcos de piedra con las águilas imperiales; une el Campo de Marte con el Trocadéro' };
  return g;
}

/* ---------- el Trocadéro de 1878 (de telón) ---------- */
/* la rotonda con su cúpula baja y la Fama dorada, las dos torres minarete con su mirador, las alas curvas de arcadas que
   abrazan la colina con sus pabellones del extremo y la cascada que baja en gradas hasta el estanque. El frente mira a +z;
   (0, 0, 0) es el pie de la cascada; la terraza alta queda en z negativo */
export function trocadero(K, { terraza = 0.5, R = 2.5 } = {}) {
  const g = new THREE.Group(), zr = -2.2, arc = n => matRep(K, 'rio-arcada', texArcada(), n, 1);
  // la terraza de la colina con su muro de contención y el césped
  bx(g, K, 9.0, terraza, 3.0, EX.calizaD, 0, terraza / 2, zr - 0.0, O(0.004));
  pon(g, K.malla(K.caja(9.0, 0.02, 0.06), EX.calizaL, O(0.002)), 0, terraza + 0.01, zr + 1.48);
  for (const sx of [-1, 1]) bx(g, K, 2.6, 0.02, 1.0, EX.cesped, sx * 3.0, terraza + 0.012, zr + 0.8, { grosor: 0.003 });
  // la rotonda
  const yr = terraza;
  const ro = K.malla(K.cilindro(0.95, 0.95, 1.3, 20), arc(10), O(0.004)); ro.position.set(0, yr + 0.65, zr); g.add(ro);
  pon(g, K.malla(K.cilindro(1.0, 1.0, 0.08, 20), EX.calizaL, O(0.003)), 0, yr + 1.34, zr);
  pon(g, K.malla(K.cilindro(0.9, 0.95, 0.18, 20), EX.caliza, O(0.003)), 0, yr + 1.47, zr);
  const cu = K.malla(K.esfera(0.9, 0.7), matZinc(K, 2, 1), O(0.004)); cu.scale.set(1, 0.42, 1); cu.position.set(0, yr + 1.56, zr); g.add(cu);
  pon(g, K.malla(K.cilindro(0.14, 0.16, 0.22, 8), EX.calizaL, O(0.002)), 0, yr + 2.02, zr);
  pon(g, K.malla(K.cono(0.03, 0.22, 6), EX.oro, O(0.0015)), 0, yr + 2.25, zr);
  pon(g, K.malla(K.esfera(0.05, 0.4), EX.oro, { sinTinta: true }), 0, yr + 2.39, zr);
  // el pórtico de la rotonda hacia el río: la loggia de arcos
  bx(g, K, 1.3, 0.9, 0.35, EX.caliza, 0, yr + 0.45, zr + 0.95, O(0.003));
  const lg = lamina(K, arc(5), 1.24, 0.84); lg.position.set(0, yr + 0.45, zr + 1.126); g.add(lg);
  bx(g, K, 1.4, 0.06, 0.42, EX.calizaL, 0, yr + 0.93, zr + 0.95, O(0.002));
  // las dos torres minarete
  for (const sx of [-1, 1]) {
    const x = sx * 1.05, z = zr - 0.55, H = 3.2;
    bx(g, K, 0.36, 0.2, 0.36, EX.calizaD, x, yr + 0.1, z);
    pon(g, K.malla(K.caja(0.28, H, 0.28), matCaliza(K, 0.3, H), O(0.003)), x, yr + H / 2, z);
    for (const y of [1.1, 2.0, 2.7]) bx(g, K, 0.32, 0.04, 0.32, EX.calizaL, x, yr + y, z, O(0.0015));
    for (const y of [1.5, 2.35]) for (const [ex, ez] of [[0, 1], [1, 0]]) { const v = lamina(K, K.mat('#4a4440'), 0.07, 0.22); v.position.set(x + ex * 0.142, yr + y, z + ez * 0.142); v.rotation.y = ex ? Math.PI / 2 : 0; g.add(v); }
    // el mirador: la balconada, los cuatro postes, el techito en punta y la lanza dorada
    bx(g, K, 0.38, 0.05, 0.38, EX.caliza, x, yr + H + 0.02, z, O(0.0015));
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) bx(g, K, 0.03, 0.26, 0.03, EX.caliza, x + a * 0.14, yr + H + 0.17, z + b * 0.14, O(0.001));
    pon(g, K.malla(K.cilindro(0.06, 0.24, 0.07, 4), EX.calizaL, O(0.0015)), x, yr + H + 0.33, z).rotation.y = Math.PI / 4;
    pon(g, K.malla(K.cono(0.12, 0.42, 4), matZinc(K, 0.3, 0.4), O(0.0015)), x, yr + H + 0.57, z).rotation.y = Math.PI / 4;
    pon(g, K.malla(K.cono(0.012, 0.18, 4), EX.oro, { sinTinta: true }), x, yr + H + 0.86, z);
  }
  // las alas curvas: tramos de galería en arco, cóncavos hacia el río, con su techo de zinc y el pabellón del extremo
  const cz = zr + 1.3;
  for (const sx of [-1, 1]) {
    const N = 7, t0 = 0.5, t1 = 1.5;
    for (let i = 0; i < N; i++) {
      const ta = t0 + (t1 - t0) * i / N, tb = t0 + (t1 - t0) * (i + 1) / N, tm = (ta + tb) / 2, lg = 2 * R * Math.sin((tb - ta) / 2) + 0.02;
      const x = sx * R * Math.sin(tm), z = cz - R * Math.cos(tm), ry = sx * -tm;
      const tr = new THREE.Group(); tr.position.set(x, yr, z); tr.rotation.y = ry; g.add(tr);
      pon(tr, K.malla(K.caja(r2(lg), 0.7, 0.38), EX.caliza, O(0.003)), 0, 0.35, 0);
      const f = lamina(K, arc(2), r2(lg), 0.62); f.position.set(0, 0.33, 0.193); tr.add(f);
      pon(tr, K.malla(K.caja(r2(lg + 0.02), 0.05, 0.44), EX.calizaL, O(0.002)), 0, 0.72, 0);
      pon(tr, K.malla(K.caja(r2(lg), 0.1, 0.3), matZinc(K, lg, 0.2), O(0.002)), 0, 0.79, -0.02);
    }
    const xe = sx * R * Math.sin(t1 + 0.12), ze = cz - R * Math.cos(t1 + 0.12);
    bx(g, K, 0.55, 0.95, 0.55, EX.caliza, xe, yr + 0.475, ze, O(0.003));
    const fe = lamina(K, arc(2), 0.5, 0.8); fe.position.set(xe, yr + 0.45, ze + 0.278); g.add(fe);
    bx(g, K, 0.62, 0.05, 0.62, EX.calizaL, xe, yr + 0.97, ze, O(0.002));
    pon(g, K.malla(K.cilindro(0.08, 0.4, 0.3, 4), matZinc(K, 0.6, 0.3), O(0.002)), xe, yr + 1.14, ze).rotation.y = Math.PI / 4;
  }
  // la cascada: gradas con agua desde la terraza hasta el estanque del pie, entre dos rampas
  const agua = K.mat(EX.agua), espuma = K.mat(EX.aguaL);
  for (let i = 0; i < 5; i++) {
    const y = terraza * (1 - i / 5), z = zr + 1.5 + i * 0.32, w = 0.7 + i * 0.12;
    bx(g, K, w + 0.12, y, 0.34, EX.calizaD, 0, y / 2, z, O(0.002));
    const a = K.malla(K.caja(r2(w), 0.012, 0.3), agua, { sinTinta: true }); a.position.set(0, y + 0.006, z); g.add(a);
    const c = K.malla(K.caja(r2(w), 0.1, 0.012), espuma, { sinTinta: true }); c.position.set(0, y - 0.04, z + 0.17); g.add(c);
  }
  const est = K.malla(K.cilindro(0.75, 0.75, 0.06, 20), EX.calizaD, O(0.002)); est.position.set(0, 0.03, 0.75); g.add(est);
  const ea = K.malla(K.cilindro(0.68, 0.68, 0.065, 20), agua, { sinTinta: true }); ea.position.set(0, 0.035, 0.75); g.add(ea);
  for (const sx of [-1, 1]) { const rp = K.malla(K.caja(0.35, 0.05, 1.8), EX.caliza, O(0.002)); rp.position.set(sx * 1.25, terraza / 2, zr + 2.1); rp.rotation.x = Math.atan2(terraza, 1.8); g.add(rp); }
  // las estatuas doradas de los continentes al pie (seis, en sus pedestales)
  for (let i = 0; i < 6; i++) { const x = (i - 2.5) * 0.55; if (Math.abs(x) < 0.5) continue; bx(g, K, 0.14, 0.18, 0.14, EX.caliza, x, terraza + 0.09, zr + 1.38, O(0.0015)); pon(g, K.malla(K.cilindro(0.03, 0.045, 0.2, 6), EX.oro, O(0.0012)), x, terraza + 0.28, zr + 1.38); pon(g, K.malla(K.esfera(0.03, 0.4), EX.oro, { sinTinta: true }), x, terraza + 0.41, zr + 1.38); }
  g.userData.ficha = { titulo: 'El palacio del Trocadéro', texto: 'de Davioud y Bourdais para la Exposición de 1878: la rotonda, las dos torres y las alas curvas sobre la colina de Chaillot' };
  return g;
}

/* ---------- los barcos ---------- */
/* el casco en planta (la proa en punta hacia +x), extruido hacia arriba */
function casco(K, L, W, H, color, { popa = 0.12 } = {}) {
  const s = new THREE.Shape();
  s.moveTo(-L / 2, -W / 2 + popa * W); s.quadraticCurveTo(-L / 2, -W / 2, -L / 2 + 0.1, -W / 2); s.lineTo(L / 2 - L * 0.22, -W / 2); s.quadraticCurveTo(L / 2 - 0.05, -W / 2 + 0.02, L / 2, 0);
  s.quadraticCurveTo(L / 2 - 0.05, W / 2 - 0.02, L / 2 - L * 0.22, W / 2); s.lineTo(-L / 2 + 0.1, W / 2); s.quadraticCurveTo(-L / 2, W / 2, -L / 2, W / 2 - popa * W); s.closePath();
  const geo = propia(new THREE.ExtrudeGeometry(s, { depth: H, bevelEnabled: false, curveSegments: 5 })); geo.rotateX(-Math.PI / 2);
  return K.malla(geo, color, O(0.003));
}
/* el vapor de pasajeros del Sena (los «bateaux-mouches» y las «hirondelles» de 1889): el casco negro con la franja blanca, la
   cubierta con su camarote de ventanas, el puente arriba con la baranda y el toldo, la chimenea con su humo que sube
   (userData.vivo) y la bandera de popa. Mira a +x; el agua, en y = 0 del grupo */
export function vapor(K, { L = 2.3, W = 0.56, nombre = 'HIRONDELLE', humo = true, semilla = 0 } = {}) {
  const g = new THREE.Group(), b = new THREE.Group(); g.add(b);
  const c = casco(K, L, W, 0.2, '#2b2829'); c.position.y = -0.08; b.add(c);
  const fr = casco(K, L * 1.0, W * 1.01, 0.035, EX.blanco); fr.position.y = 0.08; b.add(fr);
  bx(b, K, L * 0.9, 0.012, W * 0.86, '#c9b48e', -0.02, 0.125, 0, { sinTinta: true });
  const cw = L * 0.56, cam = K.malla(K.caja(r2(cw), 0.2, r2(W * 0.7)), matRep(K, 'rio-v-vapor', texVentanas('vapor', '#f0ece0', '#3d5266', 4, 1, '#8a6a44'), 3, 1), O(0.0025)); cam.position.set(-0.12, 0.23, 0); b.add(cam);
  bx(b, K, cw + 0.08, 0.025, W * 0.8, '#7a5532', -0.12, 0.345, 0, O(0.0015));
  // la baranda del puente y el toldo a rayas
  const C = celosia();
  for (let i = 0; i <= 8; i++) { const x = -0.12 - cw / 2 + cw * i / 8; for (const s of [-1, 1]) C.barra([x, 0.355, s * W * 0.39], [x, 0.43, s * W * 0.39], 0.008, '#e8e2d2'); }
  for (const s of [-1, 1]) C.barra([-0.12 - cw / 2, 0.43, s * W * 0.39], [-0.12 + cw / 2, 0.43, s * W * 0.39], 0.012, '#e8e2d2');
  for (const [x, z] of [[-0.12 - cw / 2 + 0.05, -1], [-0.12 - cw / 2 + 0.05, 1], [-0.12 + cw / 2 - 0.05, -1], [-0.12 + cw / 2 - 0.05, 1]]) C.barra([x, 0.355, z * W * 0.36], [x, 0.62, z * W * 0.36], 0.012, '#5a4a3a');
  b.add(C.malla(K, { grosor: 0.0015 }));
  for (let i = 0; i < 4; i++) bx(b, K, cw * 0.7 / 4, 0.02, W * 0.78, i % 2 ? EX.blanco : '#c8303a', -0.12 - cw * 0.35 + cw * 0.7 / 4 * (i + 0.5), 0.63, 0, { sinTinta: true });
  // la timonera en la proa y la chimenea
  bx(b, K, 0.22, 0.22, 0.28, '#f0ece0', L * 0.24, 0.24, 0, O(0.002)); bx(b, K, 0.26, 0.03, 0.32, '#7a5532', L * 0.24, 0.365, 0, O(0.0015));
  const ch = K.malla(K.cilindro(0.045, 0.05, 0.4, 10), '#2b2829', O(0.002)); ch.position.set(L * 0.1, 0.5, 0); ch.rotation.z = 0.12; b.add(ch);
  const ba = K.malla(K.cilindro(0.047, 0.047, 0.05, 10), '#c8303a', { sinTinta: true }); ba.position.set(L * 0.1 - 0.018, 0.64, 0); ba.rotation.z = 0.12; b.add(ba);
  // el nombre en la franja
  const tex = textura('rio-nombre-' + nombre, 128, 16, (q, w, h) => { q.fillStyle = EX.blanco; q.fillRect(0, 0, w, h); q.fillStyle = '#2b2829'; q.font = 'bold 11px Georgia, serif'; q.textAlign = 'center'; q.fillText(nombre, w / 2, 12); });
  const nm = lamina(K, matRep(K, 'rio-nombre-' + nombre, tex, 1, 1), 0.6, 0.075); nm.position.set(-L * 0.18, 0.04, W / 2 + 0.004); b.add(nm);
  const bd = bandera(K, { h: 0.45, ancho: 0.22, semilla: semilla + 1 }); bd.position.set(-L / 2 + 0.06, 0.13, 0); b.add(bd);
  if (humo) {
    const bolas = [];
    for (let i = 0; i < 5; i++) { const m = K.malla(K.esfera(0.06, 0.5), i % 2 ? '#d9d6d0' : '#c4c0b8', { grosor: 0.002, sombra: false }); b.add(m); bolas.push(m); }
    const p0 = new THREE.Vector3(L * 0.1 + 0.03, 0.72, 0);
    const hum = new THREE.Group(); hum.userData.vivo = true; b.add(hum);
    hum.userData.animar = t => bolas.forEach((m, i) => { const u = ((t * 0.25 + i / bolas.length + semilla * 0.13) % 1); m.position.set(p0.x - u * 0.55, p0.y + u * 0.5, p0.z + Math.sin(u * 5 + i) * 0.04); m.scale.setScalar(0.6 + u * 1.6); m.visible = u < 0.95; });
    hum.userData.animar(0);
    bolas.forEach(m => { m.userData.vivo = true; });
  }
  b.userData.vivo = true; b.userData.animar = t => { b.rotation.x = Math.sin(t * 1.1 + semilla) * 0.02; b.position.y = Math.sin(t * 1.4 + semilla) * 0.01; };
  return g;
}
/* la gabarra (la péniche de carga): el casco largo de madera con la borda negra, la bodega abierta con las cajas de los
   países, la caseta de popa con su chimenea, la caña del timón y el tablón a tierra. Mira a +x */
export function gabarra(K, { L = 2.8, W = 0.66, cajas = ['JAPON', 'ARGENTINE', 'CHILI', 'U.S.A.', 'MEXIQUE', 'BELGIQUE', 'BRÉSIL'], semilla = 1 } = {}) {
  const g = new THREE.Group(), b = new THREE.Group(); g.add(b);
  const c = casco(K, L, W, 0.22, '#5a4030', { popa: 0.3 }); c.position.y = -0.1; b.add(c);
  const bo = casco(K, L, W * 1.01, 0.05, '#2b2829', { popa: 0.3 }); bo.position.y = 0.12; b.add(bo);
  bx(b, K, L * 0.62, 0.012, W * 0.8, '#7a5532', 0.0, 0.1, 0, { sinTinta: true });
  for (const s of [-1, 1]) bx(b, K, L * 0.62, 0.08, 0.04, '#6e4a2e', 0, 0.2, s * W * 0.38, O(0.0015));
  // las cajas en la bodega, en dos alturas
  let k = 0;
  for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) { const n = cajas[(k++ + semilla) % cajas.length]; const cj = cajaPais(K, n, 1.15 + h3(i, j) * 0.1); cj.position.set(-L * 0.27 + i * 0.3, 0.11, (j - 0.5) * 0.29); cj.rotation.y = (h3(i, j, semilla) - 0.5) * 0.15; b.add(cj); if ((i + j) % 2) { const c2 = cajaPais(K, cajas[(k + 3) % cajas.length], 1.05); c2.position.set(-L * 0.27 + i * 0.3, 0.33, (j - 0.5) * 0.29); b.add(c2); } }
  // la caseta de popa, la chimenea, la caña del timón y la ropa tendida
  bx(b, K, 0.42, 0.26, W * 0.62, '#e8dcc2', -L / 2 + 0.33, 0.26, 0, O(0.0025)); bx(b, K, 0.48, 0.03, W * 0.7, '#3d5a8a', -L / 2 + 0.33, 0.405, 0, O(0.0015));
  for (const s of [-1, 1]) { const v = lamina(K, K.mat('#3d5266'), 0.1, 0.08); v.position.set(-L / 2 + 0.33, 0.29, s * (W * 0.31 + 0.003)); if (s < 0) v.rotation.y = Math.PI; b.add(v); }
  pon(b, K.malla(K.cilindro(0.02, 0.022, 0.18, 6), '#2b2829', O(0.0012)), -L / 2 + 0.42, 0.5, 0.12);
  const ca = K.malla(K.caja(0.32, 0.025, 0.025), '#6e4a2e', O(0.0012)); ca.position.set(-L / 2 - 0.08, 0.22, 0); ca.rotation.z = 0.25; b.add(ca);
  bx(b, K, 0.12, 0.4, 0.02, '#4f3f30', -L / 2 + 0.68, 0.3, 0, O(0.001));
  b.userData.vivo = true; b.userData.animar = t => { b.rotation.x = Math.sin(t * 0.9 + semilla) * 0.012; b.position.y = Math.sin(t * 1.2 + semilla) * 0.008; };
  return g;
}
/* la caja de embarque con el nombre del país estarcido (s ~1: 0,22 × 0,18 × 0,2) */
export function cajaPais(K, nombre, s = 1) {
  const g = new THREE.Group(), w = r2(0.24 * s), h = r2(0.19 * s), d = r2(0.2 * s);
  pon(g, K.malla(K.caja(w, h, d), matRep(K, 'rio-caja-' + nombre, texCaja(nombre), 1, 1), O(0.0015)), 0, h / 2, 0);
  for (const y of [0.02, h - 0.02]) pon(g, K.malla(K.caja(w + 0.006, 0.016, d + 0.006), '#8e6a42', { sinTinta: true }), 0, y, 0);
  return g;
}
/* la grúa de muelle de hierro fundido: la base, la columna, el torno con su manivela, la pluma de celosía que sale sobre el
   agua y la caja que cuelga del gancho; la pluma gira despacio (userData.vivo). Mira a +z (hacia el agua) */
export function gruaMuelle(K, { alto = 0.75, pluma = 1.0, semilla = 0, carga = 'JAPON' } = {}) {
  const g = new THREE.Group();
  bx(g, K, 0.34, 0.06, 0.34, EX.calizaD, 0, 0.03, 0); bx(g, K, 0.26, 0.08, 0.26, EX.fundicionD, 0, 0.1, 0, O(0.002));
  const giro = new THREE.Group(); giro.position.y = 0.14; g.add(giro);
  pon(giro, K.malla(K.cilindro(0.045, 0.075, alto, 10), EX.fundicion, O(0.0025)), 0, alto / 2, 0);
  const to = K.malla(K.cilindro(0.06, 0.06, 0.16, 10), EX.fundicionL, O(0.002)); to.rotation.z = Math.PI / 2; to.position.set(0, 0.32, -0.08); giro.add(to);
  for (const s of [-1, 1]) { bx(giro, K, 0.02, 0.18, 0.05, EX.fundicionD, s * 0.09, 0.32, -0.08, O(0.001)); bx(giro, K, 0.012, 0.012, 0.12, EX.fundicionD, s * 0.11, 0.26, -0.14, { sinTinta: true }); }
  const C = celosia();
  C.barra([0, 0.12, 0.04], [0, alto + 0.25, pluma], 0.045, EX.fundicionD).barra([0, alto, 0], [0, alto + 0.25, pluma], 0.02, EX.fundicion);
  for (let i = 1; i < 6; i++) { const u = i / 6, za = pluma * u, ya = 0.12 + (alto + 0.13) * u; C.barra([0, ya, za], [0, alto + 0.25 * u * 1.0 - 0.0 + (1 - u) * 0, za * 1.0], 0.012, EX.fundicion); }
  C.barra([0, alto, 0], [0, alto + 0.12, -0.25], 0.03, EX.fundicionD);
  giro.add(C.malla(K, { grosor: 0.002 }));
  bx(giro, K, 0.16, 0.12, 0.12, EX.calizaS, 0, alto + 0.08, -0.3, O(0.0015));
  const cable = K.malla(K.cilindro(0.004, 0.004, 0.5, 4), '#2b2829', { sinTinta: true }); cable.position.set(0, alto + 0.25 - 0.25, pluma); giro.add(cable);
  pon(giro, K.malla(propia(new THREE.TorusGeometry(0.02, 0.006, 4, 8, Math.PI * 1.4)), EX.fundicionD, { sinTinta: true }), 0, alto - 0.02, pluma);
  const cj = cajaPais(K, carga, 1.5); cj.position.set(0, alto - 0.27, pluma); giro.add(cj);
  for (const s of [-1, 1]) { const cu = K.malla(K.cilindro(0.003, 0.003, 0.16, 3), '#2b2829', { sinTinta: true }); cu.position.set(s * 0.06, alto - 0.1, pluma); cu.rotation.z = s * 0.35; giro.add(cu); }
  giro.userData.vivo = true; giro.userData.animar = t => { giro.rotation.y = Math.sin(t * 0.25 + semilla) * 0.5; };
  giro.userData.animar(0);
  return g;
}

/* ---------- las casas de París ---------- */
/* el inmueble de piedra de la orilla (haussmanniano): la fachada de ventanas en cinco pisos, el balcón corrido del segundo y
   del quinto, la mansarda de zinc con sus buhardillas y las chimeneas. w, d, h en baldosas; frente a +z */
export function inmueble(K, { w = 1.0, d = 0.8, h = 1.5, semilla = 1 } = {}) {
  const g = new THREE.Group(), mat = matRep(K, 'rio-v-inm', texVentanas('inm', EX.caliza, '#4a5560', 4, 5, EX.calizaL), Math.max(1, Math.round(w / 0.5)), 1);
  pon(g, K.malla(K.caja(r2(w), r2(h), r2(d)), EX.calizaD, O(0.003)), 0, h / 2, 0);
  for (const [eje, s, L] of [['z', 1, w], ['x', 1, d]]) { const f = lamina(K, eje === 'z' ? mat : matRep(K, 'rio-v-inm', texVentanas('inm', EX.caliza, '#4a5560', 4, 5, EX.calizaL), Math.max(1, Math.round(d / 0.5)), 1), r2(L), r2(h * 0.86)); f.position.set(eje === 'x' ? w / 2 + 0.003 : 0, h * 0.5, eje === 'z' ? d / 2 + 0.003 : 0); if (eje === 'x') f.rotation.y = Math.PI / 2; g.add(f); }
  bx(g, K, w, h * 0.08, d, '#d9cbaa', 0, h * 0.04, 0, O(0.002));
  for (const y of [0.35, 0.86]) { bx(g, K, w + 0.04, 0.02, 0.06, EX.fundicionD, 0, h * y, d / 2 + 0.03, { sinTinta: true }); bx(g, K, 0.06, 0.02, d + 0.04, EX.fundicionD, w / 2 + 0.03, h * y, 0, { sinTinta: true }); }
  bx(g, K, w + 0.06, 0.04, d + 0.06, EX.calizaL, 0, h + 0.02, 0, O(0.0015));
  const m = new THREE.Group(); m.position.y = h + 0.04; g.add(m);
  const ms = new THREE.Shape(); ms.moveTo(-d / 2, 0); ms.lineTo(d / 2, 0); ms.lineTo(d / 2 - 0.12, 0.3); ms.lineTo(-d / 2 + 0.12, 0.3); ms.closePath();
  const mg = propia(new THREE.ExtrudeGeometry(ms, { depth: w, bevelEnabled: false })); mg.translate(0, 0, -w / 2); mg.rotateY(Math.PI / 2);
  m.add(K.malla(mg, EX.zinc, O(0.002)));
  for (let i = 0; i < Math.max(1, Math.round(w / 0.35)); i++) { const x = -w / 2 + (i + 0.5) * w / Math.max(1, Math.round(w / 0.35)); bx(m, K, 0.1, 0.14, 0.08, EX.zincL, x, 0.12, d / 2 - 0.07, O(0.0012)); pon(m, K.malla(K.cono(0.075, 0.06, 4), EX.zincD, { sinTinta: true }), x, 0.22, d / 2 - 0.07).rotation.y = Math.PI / 4; }
  for (const x of [-w / 2 + 0.1, w / 2 - 0.1]) bx(m, K, 0.08, 0.2, 0.18, '#c99a7a', x, 0.38, 0, O(0.0012));
  return g;
}
/* el puesto de los libreros del muelle (las cajas verdes de los bouquinistes sobre el pretil), abierto con sus libros */
function bouquiniste(K, semilla = 1) {
  const g = new THREE.Group();
  bx(g, K, 0.44, 0.12, 0.2, EX.verdeKiosco, 0, 0.06, 0, O(0.0015));
  const t = bx(g, K, 0.44, 0.012, 0.2, EX.verdeKiosco, 0, 0.2, -0.1, O(0.0012)); t.rotation.x = -1.1;
  for (let i = 0; i < 6; i++) bx(g, K, 0.06, 0.012, 0.08, ['#b5583e', '#f0e3c4', '#3b68a6', '#4b6650', '#d9c47a', '#7a2e35'][(i + semilla) % 6], -0.17 + i * 0.068, 0.126, 0.02, { sinTinta: true });
  return g;
}

/* ---------- las tres opciones ---------- */
export function opciones(K) {
  const vivo = grupo => (t, dt) => animarTodo(grupo, t, dt);
  const tri = o => { let n = 0; o.traverseVisible(h => { if (h.isMesh && h.geometry) { const q = h.geometry.index ? h.geometry.index.count : h.geometry.getAttribute('position').count; n += q / 3 * (h.isInstancedMesh ? h.count : 1); } }); return Math.round(n); };
  const P = (g, list, s0) => list.forEach(([t, x, z, r, pose, y = 0], i) => { const p = gente(K, x, z, r, { tipo: t, semilla: s0 + i, pose: pose || (i % 3 === 2 ? 'quieto' : 'andar') }); p.position.y = y; g.add(p); });
  const k = n => Math.round(n / 1000) + ' k';

  // A: el Sena con el puente de Iéna y el Trocadéro de telón
  const gA = new THREE.Group(), sA = new THREE.Group(), RZ = 2.35, W = 9.0;
  const pu = puenteIena(K), nP = tri(pu); fundir(K, pu, 0.004); gA.add(pu);
  gA.add(aguaSena(K, W, 2 * RZ, 0, 0, { flujo: [1, 0] }));
  sA.add(muro(K, W, 0, RZ + 0.12, { lado: -1 })); sA.add(muro(K, W, 0, -RZ - 0.12, { lado: 1 }));
  sA.add(suelo(K, W, 1.6, 0, RZ + 1.04, { tipo: 'grava', semilla: 3 })); sA.add(losaHonda(K, W, 1.6, 0, RZ + 1.04));
  sA.add(suelo(K, W, 1.5, 0, -RZ - 0.99, { tipo: 'grava', semilla: 5 })); sA.add(losaHonda(K, W, 1.5, 0, -RZ - 0.99));
  const tr = trocadero(K), nT = tri(tr); tr.position.set(0, 0, -RZ - 1.95); sA.add(tr);
  sA.add(suelo(K, W, 4.0, 0, -RZ - 1.74 - 2.0, { tipo: 'cesped', semilla: 2 })); sA.add(losaHonda(K, W, 4.0, 0, -RZ - 1.74 - 2.0));
  for (let i = 0; i < 6; i++) { const x = -4.0 + i * 1.6; if (Math.abs(x) < 0.9) continue; pon(sA, castano(K, 0.95, 20 + i), x, 0, RZ + 1.35); pon(sA, castano(K, 0.85, 40 + i), x + 0.3, 0, -RZ - 0.75); }
  for (const x of [-2.4, 2.4]) { pon(sA, farola(K), x, 0, RZ + 0.55); pon(sA, banco(K), x + 0.8, 0, RZ + 0.6, Math.PI); }
  pon(sA, quiosco(K), 3.6, 0, RZ + 0.9);
  fundir(K, sA, 0.005); gA.add(sA);
  const va = vapor(K, { nombre: 'HIRONDELLE', semilla: 1 }); va.position.set(2.6, NIVEL, 0.9); gA.add(va);
  const va2 = vapor(K, { nombre: 'BATEAU-MOUCHE 12', semilla: 4, L: 2.0 }); va2.position.set(-2.8, NIVEL, -0.9); va2.rotation.y = Math.PI; gA.add(va2);
  P(gA, [['caballero', 0.05, 1.2, 0.2], ['dama', -0.12, 0.6, 0.1], ['nino', 0.12, -0.6, 3.2], ['soldado', -0.05, -1.5, 3.0], ['caballero', 1.4, RZ + 0.7, -1.3], ['dama', 1.7, RZ + 0.85, -1.6], ['visitante', -1.6, RZ + 0.75, 1.4], ['nina', -1.35, RZ + 0.95, 1.6], ['obrero', 3.1, RZ + 0.55, 0.3, 'quieto'], ['dama', -3.2, -RZ - 0.6, 0.2], ['caballero', 2.5, -RZ - 0.6, 3.6]], 141);
  P(gA, [['dama', 2.4, 0.8, 1.6, 'quieto', NIVEL + 0.35], ['caballero', 2.85, 0.95, 1.2, 'quieto', NIVEL + 0.35]], 160);

  // B: el muelle de los vapores
  const gB = new THREE.Group(), sB = new THREE.Group(), WB = 8.4, ZM = -1.4, YB = -0.42, ZB = 0.62;
  sB.add(suelo(K, WB, 1.9, 0, ZM - 0.95 - 0.12, { tipo: 'grava', semilla: 7 })); sB.add(losaHonda(K, WB, 1.9, 0, ZM - 0.95 - 0.12));
  // el muro alto con su pretil (con el hueco de la escalera) y la escalera que baja pegada al muro
  const XE0 = -2.9, XE1 = -1.5;
  sB.add(muro(K, WB, 0, ZM, { lado: 1, base: YB - 0.02, pretil: false }));
  for (const [a, b] of [[-WB / 2, XE0 - 0.05], [XE0 + 0.45, WB / 2]]) { const L = b - a, x = (a + b) / 2; bx(sB, K, L, 0.34, 0.12, EX.caliza, x, 0.17, ZM - 0.04, O(0.003)); bx(sB, K, L + 0.02, 0.035, 0.17, EX.calizaL, x, 0.357, ZM - 0.04, O(0.002)); }
  for (let i = 0; i < 8; i++) { const u = i / 8, x = XE0 + 0.2 + (XE1 - XE0) * u, y = -0.03 + (YB + 0.0) * u; bx(sB, K, (XE1 - XE0) / 8 + 0.02, Math.max(0.03, y - YB + 0.03), 0.38, i % 2 ? EX.caliza : EX.calizaL, x, (y + YB) / 2, ZM + 0.31, O(0.0015)); }
  bx(sB, K, XE1 - XE0 + 0.15, 0.2, 0.08, EX.caliza, (XE0 + 0.2 + XE1) / 2, (-0.03 + YB) / 2 + 0.12, ZM + 0.52, O(0.002)).rotation.z = -Math.atan2(-0.03 - YB, XE1 - XE0 - 0.2);
  // la berma de adoquines, su borde de piedra con los bolardos y el muro bajo hasta el agua
  const be = piso(K, WB, ZB - ZM - 0.12, 0, (ZM + ZB) / 2 + 0.06, { tipo: 'paves' }); be.position.y = YB; sB.add(be);
  sB.add(losaHonda(K, WB, ZB - ZM - 0.12, 0, (ZM + ZB) / 2 + 0.06, YB - 0.34));
  sB.add(muro(K, WB, 0, ZB + 0.12, { lado: 1, alto: YB, pretil: false }));
  for (let x = -3.6; x <= 3.7; x += 1.2) { pon(sB, K.malla(K.cilindro(0.04, 0.05, 0.12, 8), EX.fundicionD, O(0.0015)), x, YB + 0.06, ZB + 0.02); pon(sB, K.malla(K.esfera(0.045, 0.4), EX.fundicionD, { sinTinta: true }), x, YB + 0.13, ZB + 0.02); }
  gB.add(aguaSena(K, WB, 2.4, 0, ZB + 0.24 + 1.2, { flujo: [1, 0] }));
  // arriba: los castaños, las farolas y el carro de las cajas
  for (let i = 0; i < 5; i++) pon(sB, castano(K, 0.9, 60 + i), -3.4 + i * 1.7, 0, ZM - 1.45);
  for (const x of [-1.0, 2.4]) pon(sB, farola(K), x, 0, ZM - 0.45);
  const carro = new THREE.Group(); bx(carro, K, 0.8, 0.05, 0.42, '#8e6a42', 0, 0.3, 0, O(0.002)); for (const s of [-1, 1]) { const r = K.malla(K.cilindro(0.2, 0.2, 0.03, 12), '#6e4a2e', O(0.0015)); r.rotation.x = Math.PI / 2; r.position.set(0, 0.2, s * 0.24); carro.add(r); } bx(carro, K, 0.7, 0.025, 0.025, '#6e4a2e', 0.65, 0.3, 0.12, O(0.001)); bx(carro, K, 0.7, 0.025, 0.025, '#6e4a2e', 0.65, 0.3, -0.12, O(0.001));
  ['ARGENTINE', 'CHILI', 'JAPON'].forEach((n, i) => pon(carro, cajaPais(K, n, 1.2), -0.27 + i * 0.27, 0.325, (i % 2 - 0.5) * 0.1));
  pon(sB, carro, 1.2, 0, ZM - 0.6);
  // abajo: las pilas de cajas de los países, los toneles y los sacos
  const NB = ['JAPON', 'ARGENTINE', 'CHILI', 'U.S.A.', 'MEXIQUE', 'BELGIQUE', 'BRÉSIL', 'SUISSE'];
  const pilas = [[-0.95, -1.05, 3, 2], [-0.35, -1.08, 2, 1], [0.95, -1.05, 3, 3], [2.05, -1.05, 2, 2], [3.25, -0.95, 3, 2], [-3.5, -0.5, 2, 2], [-2.6, 0.2, 1, 1]];
  let q = 0;
  for (const [x, z, alto, filas] of pilas) for (let f = 0; f < filas; f++) for (let a = 0; a < alto - (f % 2); a++) { const cj = cajaPais(K, NB[q++ % NB.length], 1.55); cj.position.set(x + (f % 2) * 0.18 + h3(q, 1) * 0.03, YB + a * 0.295, z + f * 0.33); cj.rotation.y = (h3(q, 2) - 0.5) * 0.2; sB.add(cj); }
  for (let i = 0; i < 4; i++) { const t = K.malla(K.cilindro(0.075, 0.085, 0.22, 10), '#8a6040', O(0.0015)); t.position.set(2.65 + (i % 2) * 0.18, YB + 0.11, -0.25 + Math.floor(i / 2) * 0.2); sB.add(t); }
  for (let i = 0; i < 3; i++) { const s = K.malla(K.esfera(0.1, 0.5), '#cdb88f', O(0.0015)); s.scale.set(1.2, 0.6, 0.9); s.position.set(-2.3 + i * 0.2, YB + 0.06, -0.95); sB.add(s); }
  fundir(K, sB, 0.005); gB.add(sB);
  const gru = gruaMuelle(K, { carga: 'U.S.A.', semilla: 0.3, alto: 1.25, pluma: 1.15 }); gru.position.set(0.1, YB, ZB - 0.16); gB.add(gru);
  const ga = gabarra(K, { semilla: 2 }); ga.position.set(-1.8, NIVEL, ZB + 0.6); gB.add(ga);
  const vb = vapor(K, { nombre: 'LE HAVRE · PARIS', semilla: 2, L: 2.4 }); vb.position.set(2.2, NIVEL, ZB + 0.55); gB.add(vb);
  const tb = new THREE.Group(); bx(tb, K, 0.16, 0.02, 0.62, '#9a6c44', 0, 0, 0, O(0.0012)); tb.rotation.x = -0.12; tb.position.set(-1.5, YB - 0.02, ZB + 0.18); gB.add(tb);
  P(gB, [['obrero', -1.5, 0.7, 3.1, 'cargar', YB], ['obrero', -1.15, -0.25, 0.4, 'cargar', YB], ['obrero', 1.45, -0.35, 1.2, 'cargar', YB], ['obrero', 2.95, 0.3, -0.6, 'cargar', YB],
    ['caballero', 0.4, -0.55, 0.6, 'quieto', YB], ['obrero', -2.4, -1.09, 1.6, 'andar', -0.12],
    ['dama', 0.6, ZM - 0.32, 0.1, 'quieto'], ['caballero', 0.95, ZM - 0.3, -0.2, 'quieto'], ['nino', -0.4, ZM - 0.75, 1.4], ['obrero', 1.95, ZM - 0.55, 2.0, 'cargar']], 181);

  // C: el río con Notre-Dame a lo lejos, río arriba
  const gC = new THREE.Group(), sC = new THREE.Group(), WC = 9.6, RC = 1.65;
  gC.add(aguaSena(K, WC, 2 * RC, 0, 0, { flujo: [1, 0] }));
  sC.add(muro(K, WC, 0, RC + 0.12, { lado: -1 })); sC.add(muro(K, WC, 0, -RC - 0.12, { lado: 1 }));
  sC.add(suelo(K, WC, 1.2, 0, RC + 0.84, { tipo: 'grava', semilla: 9 })); sC.add(losaHonda(K, WC, 1.2, 0, RC + 0.84));
  sC.add(suelo(K, WC, 1.8, 0, -RC - 1.14, { tipo: 'grava', semilla: 11 })); sC.add(losaHonda(K, WC, 1.8, 0, -RC - 1.14));
  // la Cité: la punta de la isla con su muro, los árboles y la catedral, chica (lejos)
  const XI = -3.5, isla = new THREE.Group(); isla.position.set(XI, 0, 0); sC.add(isla);
  const ISW = 2.6, ISD = 1.5;
  pon(isla, K.malla(K.caja(ISW, -NIVEL + 0.1, ISD), matCaliza(K, ISW, 0.6), O(0.004)), 0, (NIVEL - 0.1) / 2, 0);
  const rp = ISD / Math.sqrt(3), pt = K.malla(K.cilindro(rp, rp, -NIVEL + 0.1, 3), matCaliza(K, 1, 0.6), O(0.004)); pt.rotation.y = Math.PI / 2; pt.position.set(ISW / 2 + rp / 2 - 0.01, (NIVEL - 0.1) / 2, 0); isla.add(pt);
  bx(isla, K, rp * 1.2, 0.02, ISD * 0.5, EX.cespedD, ISW / 2 + 0.3, 0.0, 0, { grosor: 0.002 });
  bx(isla, K, ISW, 0.02, ISD - 0.06, EX.cespedD, 0, 0.0, 0, { grosor: 0.002 });
  let nd = catedral(K, 'completa', 3), nNd = tri(nd), cualNd = 'la de la época de París';
  if (nNd > 70000) { nd = notreDame(K, 3); nNd = tri(nd); cualNd = 'la simplificada de la época de París'; }
  const esc = cualNd.startsWith('la de') ? 0.36 : 1.15;
  nd.scale.setScalar(esc); nd.rotation.y = cualNd.startsWith('la de') ? Math.PI / 2 : 0; nd.position.set(XI - 0.25, 0.01, 0); fundir(K, nd, 0.003); gC.add(nd);
  for (const [x, z] of [[1.0, -0.42], [1.1, 0.4], [0.75, 0.0]]) pon(isla, castano(K, 0.45, x * 9 + z), x, 0, z);
  // las casas de las dos orillas, que achican hacia el fondo (lejos), y los castaños del muelle
  const casas = [[2.9, 1.0, 1.55], [1.75, 0.95, 1.5], [0.6, 0.9, 1.4], [-0.5, 0.82, 1.28], [-1.5, 0.72, 1.12], [-2.4, 0.62, 0.98], [-3.2, 0.55, 0.86], [-3.9, 0.48, 0.74]];
  casas.forEach(([x, s, h], i) => { const c = inmueble(K, { w: 1.0 * s, d: 0.7 * s, h, semilla: i }); c.position.set(x, 0, -RC - 1.55 + (1 - s) * 0.6); sC.add(c); });
  for (let i = 0; i < 7; i++) { const x = -4.2 + i * 1.3, s = 0.55 + 0.45 * (x + 4.6) / 8.6; pon(sC, castano(K, s, 70 + i), x, 0, -RC - 0.55); if (x > 2.5) pon(sC, castano(K, 1.0, 80 + i), x + 0.55, 0, RC + 0.95); }
  for (const x of [-1.6, 0.0, 1.5, 3.0]) pon(sC, bouquiniste(K, x * 3), x, 0.375, RC + 0.16);
  for (const x of [-2.3, 0.8]) pon(sC, farola(K), x, 0, RC + 0.6);
  pon(sC, banco(K), 2.2, 0, RC + 0.62, Math.PI);
  fundir(K, sC, 0.005); gC.add(sC);
  const vc1 = vapor(K, { nombre: 'HIRONDELLE 3', semilla: 3, L: 2.1 }); vc1.position.set(1.6, NIVEL, 0.75); gC.add(vc1);
  const vc2 = vapor(K, { nombre: 'BATEAU-MOUCHE 7', semilla: 6, L: 1.5 }); vc2.scale.setScalar(0.75); vc2.position.set(0.0, NIVEL, -0.85); vc2.rotation.y = Math.PI; gC.add(vc2);
  P(gC, [['caballero', 0.25, RC + 0.5, 3.4, 'quieto'], ['nina', -1.3, RC + 0.5, 3.0, 'quieto'], ['dama', 2.5, RC + 0.6, 1.6], ['obrero', 2.2, -RC - 0.45, 1.6], ['dama', -0.6, -RC - 0.5, 0.3, 'quieto']], 201);
  const pasaj = [['dama', 1.4, 0.75, 1.6, 'quieto', NIVEL + 0.35], ['caballero', 1.85, 0.8, 1.4, 'quieto', NIVEL + 0.35]]; P(gC, pasaj, 220);

  const tA = tri(gA), tB = tri(gB), tC = tri(gC);
  window.__expo = Object.assign(window.__expo || {}, { rio: { tarjetas: [tA, tB, tC], puente: nP, trocadero: nT, notreDame: nNd, cualNd } });
  return [
    { g: gA, pieza: pu, anim: vivo(gA),
      nombre: 'El Sena con el puente de Iéna y el Trocadéro',
      texto: 'El Sena verde gris corre hondo entre sus muros de piedra (el agua se mueve). Lo cruza el puente de Iéna: cinco arcos rebajados de piedra con su anillo de dovelas, las pilas con tajamar y el águila imperial en cada cara, la cornisa, el pretil con sus farolas y, en las cabeceras, los cuatro guerreros a caballo. Del otro lado, de telón sobre la colina de Chaillot, el Trocadéro de 1878: la rotonda de arcadas con su cúpula baja y la Fama dorada, las dos torres minarete con su mirador, las alas curvas que abrazan la colina con sus pabellones y la cascada que baja en gradas al estanque. Dos vapores de pasajeros, con su humo, y la gente que cruza.',
      nota: `Firme: el puente de 1814 de cinco arcos con las águilas, los cuatro jinetes de 1853, el Trocadéro de Davioud y Bourdais con su rotonda, las dos torres y las alas curvas, y la cascada. Estimado: el Trocadéro achicado para que sea telón (las alas reales miden 200 m cada una) y el número de tramos. El puente solo: ${k(nP)} triángulos; el Trocadéro: ${k(nT)}.`,
      motor: 'En el juego: el borde del fondo del tablero; el puente lleva del Campo de Marte al Trocadéro y la gente lo cruza. aguaSena(K, w, d, x, z) es el agua de toda la época.' },
    { g: gB, pieza: sB, anim: vivo(gB), reco: true,
      nombre: 'El muelle: los vapores descargan las cajas de los países',
      texto: 'El muelle bajo de adoquines al pie del muro alto, con su pretil y la escalera de piedra que baja pegada al muro. Amarrados, la gabarra con la bodega llena de cajas y el vapor de carga con su humo; un tablón une la gabarra a tierra. La grúa de muelle de hierro fundido saca del agua una caja de Estados Unidos y gira despacio. Las cajas estarcidas con el nombre de cada país (Japon, Argentine, Chili, U.S.A., Mexique, Belgique, Brésil, Suisse) se apilan en la berma con los toneles y los sacos; los estibadores las cargan, el aduanero las cuenta. Arriba, el carro con más cajas, los castaños, las farolas y unos paseantes que miran por encima del pretil.',
      nota: `Recomiendo esta: es la querencia del material de la época (las luces de «los cuadernos» nacen entre las cajas) y cuenta en una mirada cómo llegó el mundo a la Exposición. Firme: los muelles bajos del Sena con su escalera, las gabarras y los vapores, las grúas de muelle. Estimado: los nombres en las cajas (licencia: no está verificado cuánto de lo expuesto llegó por el río y cuánto por tren). La tarjeta: ${k(tB)} triángulos.`,
      motor: 'En el juego: la berma es la querencia de los cuadernos (las luces nacen entre las pilas); la grúa y los barcos se mueven, y los estibadores pueden ser paseantes con la pose cargar.' },
    { g: gC, pieza: nd, anim: vivo(gC),
      nombre: 'El río con Notre-Dame a lo lejos, río arriba',
      texto: 'Mirando río arriba: el Sena entre los muelles de piedra, con los castaños, los puestos verdes de los libreros sobre el pretil, las farolas y las casas de París de cinco pisos con su mansarda de zinc, que achican hacia el fondo para hacer distancia. Al fondo, en la punta de la Cité, Notre-Dame chica y recortada contra el cielo: la misma catedral que el jugador vio crecer en la época de París, ahora con su aguja sobre el crucero. Dos vapores de pasajeros suben y bajan, con su humo.',
      nota: `Firme: Notre-Dame río arriba desde el Campo de Marte, los bouquinistes del muelle, los vapores de pasajeros (las «hirondelles» y los bateaux-mouches). Licencias: la distancia está comprimida (en realidad son 4 km) y la aguja es la de la pieza medieval, no la de Viollet-le-Duc (1859), que es parecida pero más alta y con estatuas. La catedral es ${cualNd}: ${k(nNd)} triángulos.`,
      motor: 'En el juego: el telón del borde, río arriba; la catedral reutiliza la pieza de la época de París a escala chica (catedral(K, \'completa\', 3) × 0,36).' },
  ];
}
