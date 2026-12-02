/* ============================================================
   santiniketan/feria   FILA 4 de la hoja de Santiniketan (época id 11): la gente con nombre, el material y la feria de Poush.
   Docs: docs/era11-santiniketan-plan.md («El pensador», «La consejera», «Los visitantes y las herencias», «El material: las
   semillas», «El secreto: el hombre del corazón»).

   LO QUE EXPORTA (todo en baldosas; una persona mide ~1,0; el frente mira a +z; x, z, giro dejan la pieza puesta, giro 0 mira a +z):
   · LAS PERSONAS CON NOMBRE (→ Group de la persona, con userData.persona para animarla; todas con `titulo`/`texto` de ficha):
       tagore(K, x, z, giro, op)    Rabindranath Tagore: túnica larga oscura, barba y melena blancas, un chal al hombro.
       pratima(K, x, z, giro, op)   Pratima Devi, la consejera: sari blanco de borde rojo, el pelo en moño.
       gandhi(K, x, z, giro, op)    Gandhi en marzo de 1915 (de Sudáfrica, con el atuendo de Kathiawar: kurta, dhoti, gorro
                                    blanco, anteojos redondos y bastón).
       elmhirst(K, x, z, giro, op)  Leonard Elmhirst, el agrónomo inglés (1921): traje de tweed y sombrero de ala.
       baul(K, x, z, giro, { sentado })  EL BAUL del secreto: túnica azafrán, turbante y barba, con su ektara de una cuerda.
       tipos del áshram: gente(K, x, z, giro, { tipo: 'nino'|'nina'|'maestro'|'maestra'|'aldeano'|'aldeana', semilla, pose })
       (re-exportada de comun.js).
     op: { semilla, pose, e, ...opciones de crearPersona }.
   · EL MATERIAL (→ Group):
       sacoSemillas(K, { semillas })   el saco de yute abierto, con su cuerda y las semillas a la boca.
       cestoSemillas(K)                el cesto de bambú lleno.
       iconoSemilla(K, { escala })     el ícono en 3D del material: la semilla (frijol) sobre su platillo de barro (para flotar
                                       sobre las luces del juego).
       herencias(K, { tipo: 'estante'|'baul' })  los libros que NO vinieron: Dewey (azul), Montessori (rojo), Decroly
                                       (ocre) y Mistral (verde), con ficha: herencias, no visitas.
   · LA FERIA:
       puesto(K, tipo, { vendedor, semilla })  tipo: 'telas'|'barro'|'cestos'|'dulces'|'faroles'|'libros' (puesto de tela de
                         ~1,2 × 0,8 con su vendedor)
       farol(K, { encendido, color }); guirnalda(K, largo, { encendido })  cuerda con faroles y banderines
       ektara(K), fogata(K, { luz })     el instrumento de una cuerda; el fuego chico (llama que tiembla, userData.vivo)
       feriaPoush(K, { semilla, noche }) la feria de día: los puestos en L, la gente, los faroles
       escenaBaul(K)                     la noche de invierno al borde de la feria: el baul, su fuego, el árbol y los puestos lejos
   · FILA, opciones(K) → tres tarjetas: A el elenco, B la feria de Poush, C el secreto del baul.
   ============================================================ */
import * as THREE from 'three';
import { SN, suelo, arbol, gente, mirar, estera, lamparita, pon, fundir, O, animarTodo } from './comun.js';
import { POSES } from '../actores.js';

export { gente };

export const FILA = {
  titulo: '4 · La gente con nombre y la feria de Poush',
  sub: 'el elenco que se reconoce, el material (las semillas y los libros de las herencias), la Poush Mela de invierno y el baul que canta aparte',
  lista: true, clase: 'ancha', propio: true,
};

const TEX = { bambu: SN.bambu, bambuD: SN.bambuD, yute: '#c9a96e', yuteD: '#a98a52', barro: '#b4583a', barroD: '#93452e', madera: '#8a6a4a', maderaD: '#6e5037' };
const TELAS = [SN.rojoSari, SN.basanti, SN.indigo, SN.verdeSari, SN.azafran, '#8a4a7a', SN.khadi];

/* ---------- las personas con nombre ---------- */
/* una barba o melena de más, pegada al hueso de la cabeza (así sigue a la persona cuando se mueve) */
function enCabeza(K, p, geo, color, x, y, z, esc = [1, 1, 1], rot = [0, 0, 0]) {
  const m = K.malla(geo, color, O(0.002)); m.position.set(x, y, z); m.scale.set(...esc); m.rotation.set(...rot); p.cabeza.add(m); return m;
}
function nombrada(K, x, z, giro, op, base) {
  const { semilla = 0, pose = 'quieto', e = {}, ...resto } = op;
  return gente(K, x, z, giro, { tipo: base.tipo || 'nino', semilla, pose, e, ...base.opts, ...resto });
}

/* Rabindranath Tagore: la barba larga y blanca, la melena hasta el cuello, la túnica oscura hasta el suelo y el chal al hombro. */
export function tagore(K, x = 0, z = 0, giro = 0, op = {}) {
  const g = nombrada(K, x, z, giro, op, { tipo: 'tagore', opts: { titulo: 'Rabindranath Tagore', texto: 'Poeta, terrateniente y fundador de la escuela de Santiniketan (1901). Premio Nobel de Literatura en 1913.' } });
  const p = g.userData.persona;
  enCabeza(K, p, K.capsula(0.14, 0.42, 0.6), SN.canas, 0, -0.4, 0.1, [1.1, 1, 0.8], [0.12, 0, 0]);
  enCabeza(K, p, K.capsula(0.07, 0.2, 0.6), SN.canas, 0.16, -0.12, -0.05, [0.9, 1, 0.9], [0, 0, 0.1]);
  enCabeza(K, p, K.capsula(0.07, 0.2, 0.6), SN.canas, -0.16, -0.12, -0.05, [0.9, 1, 0.9], [0, 0, -0.1]);
  g.scale.setScalar(1.07);   // era muy alto
  return g;
}
/* Pratima Devi (1893-1969): nuera de Tagore, la danza y el taller de Sriniketan. Sari blanco de algodón con el borde rojo. */
export function pratima(K, x = 0, z = 0, giro = 0, op = {}) {
  return nombrada(K, x, z, giro, op, { tipo: 'maestra', opts: { colorRopa: '#f6f1e2', chal: '#a3303a', pelo: 'moño', piel: 1, titulo: 'Pratima Devi', texto: 'La nuera de Tagore: encabezó la danza de la escuela y trabajó con los artesanos de Sriniketan.' } });
}
function baston(K) {
  const g = new THREE.Group();
  const v = K.malla(K.cilindro(0.012, 0.014, 0.78, 5), TEX.madera, { sinTinta: true }); v.position.y = -0.18; g.add(v);
  return g;
}
/* Gandhi en el áshram, marzo de 1915 (llegó de Sudáfrica en enero; el 10 de marzo los alumnos se hicieron cargo de la cocina).
   Con el atuendo de Kathiawar de entonces: kurta y dhoti blancos, gorro blanco, anteojos redondos, el bastón. */
export function gandhi(K, x = 0, z = 0, giro = 0, op = {}) {
  const g = nombrada(K, x, z, giro, op, { tipo: 'maestro', opts: { colorRopa: SN.khadi, orla: '#d8cfb8', chal: '#efe8d6', pelo: 'corto', colorPelo: '#3a3530', barba: false, piel: 2, turbante: '#f3eee0', cola: false, titulo: 'Mohandas Gandhi, marzo de 1915', texto: 'Visitó Santiniketan del 6 al 11 de marzo de 1915; su gente de Phoenix ya vivía allí.' } });
  const p = g.userData.persona;
  for (const s of [-1, 1]) {
    const t = K.malla(K.toro(0.052, 0.008, Math.PI * 2, 0.5), '#2a2420', { sinTinta: true }); t.position.set(s * 0.082, 0.025, 0.2); p.cabeza.add(t);
  }
  const puente = K.malla(K.caja(0.05, 0.008, 0.008), '#2a2420', { sinTinta: true }); puente.position.set(0, 0.03, 0.205); p.cabeza.add(puente);
  p.sostener(baston(K), 'D');
  g.scale.setScalar(0.96);
  return g;
}
/* Leonard Elmhirst (1893-1974): agrónomo inglés, llegó en 1921 y fue el primer director de Sriniketan. */
export function elmhirst(K, x = 0, z = 0, giro = 0, op = {}) {
  return nombrada(K, x, z, giro, op, { tipo: 'maestro', opts: { ropa: 'traje', colorRopa: '#6e6048', orla: '#54483a', chal: false, pantalon: '#58503e', sombrero: 'ala', colorSombrero: '#cfc4a0', piel: 0, pelo: 'corto', colorPelo: '#6a5038', barba: false, zapato: '#4a3626', titulo: 'Leonard Elmhirst', texto: 'Agrónomo inglés; desde 1921 dirigió Sriniketan, la granja y el taller al lado de la escuela.' } });
}

/* EL BAUL. El instrumento: la ektara, de UNA cuerda. Un cuerpo de calabaza con su parche, el mástil de dos varas de bambú y
   la cuerda que sale de la clavija al parche. Mide ~0,62 de largo, centrada en el cuerpo, con el mástil hacia +y. */
export function ektara(K) {
  const g = new THREE.Group();
  const cal = K.malla(K.esfera(0.085, 0.8), '#d6a24a', O(0.0018)); cal.scale.set(1, 0.92, 0.8); g.add(cal);
  const parche = K.malla(K.cilindro(0.07, 0.07, 0.012, 14), '#efe2c0', { sinTinta: true }); parche.rotation.x = Math.PI / 2; parche.position.set(0, 0, 0.066); g.add(parche);
  for (const s of [-1, 1]) {
    const v = K.malla(K.cilindro(0.011, 0.012, 0.5, 5), TEX.bambuD, { sinTinta: true }); v.position.set(s * 0.032, 0.34, -0.005); v.rotation.z = -s * 0.04; g.add(v);
  }
  const clav = K.malla(K.cilindro(0.016, 0.016, 0.07, 6), TEX.maderaD, { sinTinta: true }); clav.rotation.z = Math.PI / 2; clav.position.set(0, 0.58, -0.005); g.add(clav);
  const cuerda = K.malla(K.cilindro(0.0035, 0.0035, 0.5, 4), '#f4efe0', { sinTinta: true }); cuerda.position.set(0, 0.33, 0.02); g.add(cuerda);
  const puentecillo = K.malla(K.caja(0.05, 0.012, 0.012), TEX.maderaD, { sinTinta: true }); puentecillo.position.set(0, 0.0, 0.074); g.add(puentecillo);
  return g;
}
/* las poses del baul con la ektara: el brazo izquierdo la sostiene arriba y el derecho puntea */
POSES.baulEktara = (o, t) => {
  const a = Math.sin(t * 2.2);
  o['bI.x'] = -1.15; o['bI.z'] = 0.25; o['cI.x'] = -0.85;
  o['bD.x'] = -0.95 - 0.12 * a; o['bD.z'] = -0.15; o['cD.x'] = -1.05 - 0.15 * a;
  o['ca.x'] = -0.12; o['ca.y'] = 0.2 * Math.sin(t * 0.5); o['tr.x'] = 0.02 + 0.015 * Math.sin(t * 1.3);
  return 0;
};
POSES.baulSentado = (o, t, e, sc) => {
  const y = POSES.suelo(o, t, e, sc), a = Math.sin(t * 2.2);
  o['bI.x'] = -1.15; o['bI.z'] = 0.3; o['cI.x'] = -0.8;
  o['bD.x'] = -0.95 - 0.12 * a; o['bD.z'] = -0.2; o['cD.x'] = -1.0 - 0.15 * a;
  o['ca.x'] = -0.1; o['ca.y'] = 0.2 * Math.sin(t * 0.5); o['tr.x'] = 0.04;
  return y;
};
/* el baul: túnica azafrán, turbante, barba, collar de semillas y su ektara. sentado: en el suelo, sobre su estera. */
export function baul(K, x = 0, z = 0, giro = 0, op = {}) {
  const { sentado = false, ...resto } = op;
  const g = nombrada(K, x, z, giro, { pose: sentado ? 'baulSentado' : 'baulEktara', semilla: 2, ...resto }, { tipo: 'baul', opts: { turbante: '#d9792a', cola: true, barba: '#2a2522', collar: '#7a3a22', piel: 2, titulo: 'El baul', texto: 'Cantor errante de Birbhum: no pasó por la escuela, su saber va de gurú a discípulo.' } });
  const e = ektara(K);
  e.position.set(-0.07, sentado ? 0.2 : 0.46, 0.2); e.rotation.set(0.12, 0, 0.18); e.scale.setScalar(1.3); g.add(e);
  if (sentado) { const es = estera(K, { w: 0.62, d: 0.5, color: '#c9a45c' }); g.add(es); }
  return g;
}

/* ---------- el material: las semillas y las herencias ---------- */
function montoncito(K, r, n, base = '#8a4a2a', alto = '#b6743c', semilla = 1) {
  const g = new THREE.Group();
  for (let i = 0; i < n; i++) {
    const a = i * 2.399 + semilla, d = Math.sqrt(i / n) * r, y = (1 - Math.sqrt(i / n)) * r * 0.55;
    const s = K.malla(K.esfera(0.026, 0.4), i % 3 ? base : alto, { sinTinta: true, sombra: false });
    s.scale.set(1.3, 0.8, 0.9); s.position.set(Math.cos(a) * d, y + 0.012, Math.sin(a) * d); s.rotation.y = a; g.add(s);
  }
  return g;
}
/* el saco de yute abierto: el cuerpo, la boca enrollada y la cuerda; las semillas se ven a la boca */
export function sacoSemillas(K, { semillas = true } = {}) {
  const g = new THREE.Group();
  const cuerpo = K.malla(K.cilindro(0.15, 0.2, 0.34, 10), TEX.yute, O(0.003)); cuerpo.position.y = 0.17; g.add(cuerpo);
  const panza = K.malla(K.esfera(0.2, 0.6), TEX.yute, O(0.003)); panza.scale.set(1, 0.7, 1); panza.position.y = 0.16; g.add(panza);
  const boca = K.malla(K.toro(0.15, 0.04, Math.PI * 2, 0.5), TEX.yuteD, O(0.002)); boca.rotation.x = Math.PI / 2; boca.position.y = 0.35; g.add(boca);
  const cu = K.malla(K.toro(0.19, 0.01, Math.PI * 2, 0.4), '#6e5a3e', { sinTinta: true }); cu.rotation.x = Math.PI / 2; cu.position.y = 0.1; g.add(cu);
  if (semillas) { const m = montoncito(K, 0.14, 26, '#8a4a2a', '#b6743c', 3); m.position.y = 0.33; g.add(m); }
  return g;
}
/* el cesto de bambú tejido, con su boca ancha llena de semillas */
export function cestoSemillas(K) {
  const g = new THREE.Group();
  const c = K.malla(K.cilindro(0.2, 0.14, 0.2, 12), TEX.bambu, O(0.003)); c.position.y = 0.1; g.add(c);
  for (const y of [0.05, 0.1, 0.15]) { const a = K.malla(K.toro(0.17 - (0.15 - y) * 0.1, 0.007, Math.PI * 2, 0.5), TEX.bambuD, { sinTinta: true }); a.rotation.x = Math.PI / 2; a.position.y = y; g.add(a); }
  const borde = K.malla(K.toro(0.2, 0.014, Math.PI * 2, 0.5), TEX.bambuD, O(0.002)); borde.rotation.x = Math.PI / 2; borde.position.y = 0.2; g.add(borde);
  const m = montoncito(K, 0.17, 30, '#9a5a30', '#c58a48', 7); m.position.y = 0.17; g.add(m);
  return g;
}
/* el ícono 3D de las semillas (la 🫘): un frijol grande, de lado, sobre un platillo de barro. escala 1 ~ 0,16 de alto */
export function iconoSemilla(K, { escala = 1 } = {}) {
  const g = new THREE.Group();
  const plato = K.malla(K.cilindro(0.1, 0.075, 0.02, 14), SN.ladrillo, O(0.002)); plato.position.y = 0.01; g.add(plato);
  const f = new THREE.Group();
  const cuerpo = K.malla(K.esfera(0.075, 0.8), '#9a4f2c', O(0.003)); cuerpo.scale.set(1.35, 0.85, 0.9); f.add(cuerpo);
  const brillo = K.malla(K.esfera(0.03, 0.5), '#c98a50', { sinTinta: true }); brillo.scale.set(1.5, 0.7, 0.7); brillo.position.set(-0.03, 0.04, 0.05); f.add(brillo);
  const ombligo = K.malla(K.esfera(0.015, 0.4), '#f1e2b6', { sinTinta: true }); ombligo.scale.set(1.4, 0.5, 0.6); ombligo.position.set(0.0, -0.03, 0.065); f.add(ombligo);
  f.position.y = 0.09; f.rotation.set(0, 0.5, 0.25); g.add(f);
  g.scale.setScalar(escala);
  return g;
}
/* UN LIBRO: w × h × d con su lomo (el color), el canto de hojas y una cinta de oro */
function libro(K, color, w, h, d, cinta = true) {
  const g = new THREE.Group();
  pon(g, K.malla(K.caja(w, h, d), color, O(0.0015)), 0, h / 2, 0);
  pon(g, K.malla(K.caja(w * 0.9, h * 0.94, d * 0.82), '#efe6cc', { sinTinta: true }), 0.012, h / 2, 0.008);
  if (cinta) pon(g, K.malla(K.caja(w * 1.02, h * 0.07, d * 1.02), '#d9ae4a', { sinTinta: true }), 0, h * 0.78, 0);
  return g;
}
/* LAS HERENCIAS: los libros que no llegaron en persona. Dewey (azul, Democracia y educación, 1916), Montessori (rojo: la
   herencia sin confirmar), Decroly (ocre) y Mistral (verde, el eco en América). */
export const AUTORES = [
  { id: 'dewey', color: '#2f5fa8', titulo: 'Dewey', texto: 'Democracia y educación (1916). No hay rastro de que haya visitado la India ni de que se encontrara con Tagore: llega como libro.' },
  { id: 'montessori', color: '#b8323a', titulo: 'Montessori', texto: 'Llegó a la India en noviembre de 1939, fuera de la época, invitada por la Sociedad Teosófica a su sede de Adyar, y la guerra la retuvo en la India hasta 1946. Que visitara Santiniketan lo dice una sola fuente. Llega como libro.' },
  { id: 'decroly', color: '#c9913e', titulo: 'Decroly', texto: 'Los centros de interés de L\'Ermitage (1907). Sin vínculo conocido con Santiniketan.' },
  { id: 'mistral', color: '#3f8f5c', titulo: 'Mistral', texto: 'No fue a la India: nombra a Tagore en el prólogo de Lecturas para mujeres (1923). El eco en América.' },
];
/* tipo 'estante' (la biblioteca de Visva-Bharati: tres tablas con los libros de pie) o 'baul' (el baúl de viaje abierto) */
export function herencias(K, { tipo = 'estante' } = {}) {
  const g = new THREE.Group();
  if (tipo === 'baul') {
    pon(g, K.malla(K.caja(0.7, 0.26, 0.4), TEX.maderaD, O(0.003)), 0, 0.13, 0);
    pon(g, K.malla(K.caja(0.74, 0.03, 0.44), '#b89a5a', O(0.002)), 0, 0.27, 0);
    const tapa = K.malla(K.caja(0.7, 0.04, 0.4), TEX.madera, O(0.002)); tapa.position.set(0, 0.5, -0.24); tapa.rotation.x = -1.2; g.add(tapa);
    AUTORES.forEach((a, i) => { const l = libro(K, a.color, 0.09, 0.3, 0.2); l.position.set(-0.24 + i * 0.16, 0.26, 0.0); l.rotation.z = (i - 1.5) * 0.12; l.userData.ficha = { titulo: a.titulo, texto: a.texto }; g.add(l); });
    return g;
  }
  const W = 1.0, H = 0.82, D = 0.26;
  for (const x of [-W / 2, W / 2]) pon(g, K.malla(K.caja(0.04, H, D), TEX.maderaD, O(0.002)), x, H / 2, 0);
  for (const y of [0.02, 0.4, H - 0.02]) pon(g, K.malla(K.caja(W + 0.04, 0.04, D), TEX.madera, O(0.002)), 0, y, 0);
  pon(g, K.malla(K.caja(W, H, 0.02), '#7a5e42', { sinTinta: true }), 0, H / 2, -D / 2 + 0.01);
  const alt = [0.28, 0.24, 0.26, 0.3];
  [[0, 0.04], [1, 0.4]].forEach(([fila, y0]) => {
    let x = -W / 2 + 0.06;
    for (let i = 0; i < 9 && x < W / 2 - 0.08; i++) {
      const a = AUTORES[(i + fila * 2) % 4], w = 0.06 + ((i * 7 + fila) % 3) * 0.015, h = alt[(i + fila) % 4] + (fila ? 0.02 : 0.06);
      const l = libro(K, a.color, w, h, 0.18); l.position.set(x + w / 2, y0 + 0.02, 0.01); l.userData.ficha = { titulo: a.titulo, texto: a.texto }; g.add(l); x += w + 0.012;
    }
  });
  return g;
}

/* ---------- la feria ---------- */
/* UN FAROL de papel: el cuerpo (esfera alargada de color), sus aros y la borla; encendido, brilla desde dentro */
export function farol(K, { encendido = false, color = SN.rojoSari } = {}) {
  const g = new THREE.Group();
  const em = encendido ? { emissive: color, emissiveIntensity: 0.9 } : {};
  const c = K.malla(K.esfera(0.06, 0.7), color, { grosor: 0.0015, ...em }); c.scale.set(1, 1.25, 1); g.add(c);
  for (const y of [-0.07, 0.07]) pon(g, K.malla(K.cilindro(0.028, 0.028, 0.012, 8), '#4a3a2c', { sinTinta: true }), 0, y + 0.01, 0);
  const bo = K.malla(K.cono(0.012, 0.05, 5), '#e0b050', { sinTinta: true }); bo.position.set(0, -0.1, 0); bo.rotation.x = Math.PI; g.add(bo);
  return g;
}
/* LA GUIRNALDA: una cuerda de largo `largo` a lo largo de x, con faroles y banderines alternados; cuelga hacia -y */
export function guirnalda(K, largo = 3, { encendido = false, n = 0 } = {}) {
  const g = new THREE.Group(), k = n || Math.max(3, Math.round(largo / 0.4));
  pon(g, K.malla(K.caja(largo, 0.016, 0.016), '#3a2a1a', { sinTinta: true, sombra: false }), 0, 0, 0);
  for (let i = 0; i < k; i++) {
    const x = -largo / 2 + (i + 0.5) * largo / k, c = TELAS[(i * 3) % 6];
    if (i % 2) { const f = farol(K, { encendido, color: c }); f.position.set(x, -0.14, 0); f.scale.setScalar(1.45); g.add(f); }
    else { const b = K.malla(K.cono(0.075, 0.17, 3), c, { sinTinta: true, sombra: false }); b.rotation.set(Math.PI, 0, 0); b.position.set(x, -0.1, 0); b.scale.set(1, 1, 0.25); g.add(b); }
  }
  return g;
}
/* EL PUESTO: cuatro varas, el toldo de tela en franjas, el mostrador con su paño y las mercancías de su tipo; el vendedor
   atrás. Ancho 1,2, fondo 0,8, vara de 0,95; el frente (el mostrador) mira a +z. */
export function puesto(K, tipo = 'telas', { vendedor = true, semilla = 1, ancho = 1.2 } = {}) {
  const g = new THREE.Group(), W = ancho, D = 0.8, H = 0.95;
  const c0 = { telas: SN.rojoSari, barro: SN.basanti, cestos: SN.verdeSari, dulces: SN.indigo, faroles: SN.azafran, libros: '#8a4a7a' }[tipo] || SN.rojoSari, c1 = SN.khadi;
  for (const [x, z] of [[-W / 2, D / 2], [W / 2, D / 2], [-W / 2, -D / 2], [W / 2, -D / 2]]) pon(g, K.malla(K.cilindro(0.016, 0.018, H, 5), TEX.bambuD, O(0.0015)), x, H / 2, z);
  const n = 6, fw = (W + 0.16) / n;
  for (let i = 0; i < n; i++) {
    const f = K.malla(K.caja(fw * 0.98, 0.016, D + 0.2), i % 2 ? c1 : c0, O(0.0015)); f.position.set(-W / 2 - 0.08 + fw * (i + 0.5), H + 0.02, 0.02); f.rotation.x = 0.1; g.add(f);
  }
  const vol = K.malla(K.caja(W + 0.1, 0.07, 0.014), c0, { sinTinta: true }); vol.position.set(0, H - 0.03, D / 2 + 0.1); vol.rotation.x = 0.1; g.add(vol);
  pon(g, K.malla(K.caja(W - 0.06, 0.07, 0.36), TEX.madera, O(0.002)), 0, 0.26, D / 2 - 0.12);
  pon(g, K.malla(K.caja(W - 0.02, 0.22, 0.018), c0, { sinTinta: true }), 0, 0.12, D / 2 + 0.07);
  pon(g, K.malla(K.caja(W - 0.02, 0.012, 0.4), c1, { sinTinta: true }), 0, 0.3, D / 2 - 0.12);
  const top = 0.31, zc = D / 2 - 0.12;
  const R = i => ((i * 7919 + semilla * 104729) % 1000) / 1000;
  if (tipo === 'telas') {
    for (let i = 0; i < 6; i++) { const x = -W / 2 + 0.14 + i * 0.19; pon(g, K.malla(K.caja(0.1, 0.12, 0.014), TELAS[(i + semilla) % 7], { sinTinta: true }), x, H - 0.17, D / 2 + 0.07); pon(g, K.malla(K.caja(0.1, 0.014, 0.014), '#6a5a3a', { sinTinta: true }), x, H - 0.1, D / 2 + 0.07); }
    for (let i = 0; i < 4; i++) for (let j = 0; j < 3 - (i % 2); j++) pon(g, K.malla(K.caja(0.2, 0.03, 0.26), TELAS[(i * 2 + j + semilla) % 7], O(0.0015)), -W / 2 + 0.2 + i * 0.27, top + 0.015 + j * 0.032, zc);
  } else if (tipo === 'barro') {
    for (let i = 0; i < 7; i++) {
      const alto = 0.08 + R(i) * 0.08, x = -W / 2 + 0.12 + i * 0.16, z = zc + (i % 2 ? 0.05 : -0.04);
      const olla = K.malla(K.esfera(alto * 0.7, 0.6), i % 3 ? TEX.barroD : TEX.barro, O(0.002)); olla.scale.set(1, 1.05, 1); olla.position.set(x, top + alto * 0.7, z); g.add(olla);
      pon(g, K.malla(K.cilindro(alto * 0.35, alto * 0.45, 0.025, 8), TEX.barroD, { sinTinta: true }), x, top + alto * 1.45, z);
    }
    for (let i = 0; i < 4; i++) { const l = lamparita(K, { semilla: i }); l.position.set(-0.35 + i * 0.22, top, zc + 0.12); l.scale.setScalar(0.9); g.add(l); }
    for (let i = 0; i < 3; i++) pon(g, K.malla(K.cilindro(0.1, 0.07, 0.17, 10), TEX.barro, O(0.002)), -W / 2 - 0.2 + (i % 2) * 0.12, 0.085 + Math.floor(i / 2) * 0.17, D / 2 - 0.1 + (i % 2) * 0.08);
  } else if (tipo === 'cestos') {
    for (let i = 0; i < 5; i++) { const r = 0.07 + R(i) * 0.04, c = K.malla(K.cilindro(r * 1.25, r * 0.9, r * 1.2, 9), i % 2 ? TEX.bambu : TEX.bambuD, O(0.002)); c.position.set(-W / 2 + 0.14 + i * 0.2, top + r * 0.6, zc + (i % 2 ? 0.06 : -0.03)); g.add(c); }
    for (let i = 0; i < 3; i++) { const s = K.malla(K.cono(0.12, 0.08, 10), TEX.bambu, O(0.0018)); s.position.set(-W / 2 + 0.2 + i * 0.35, H - 0.1, D / 2 + 0.06); g.add(s); }
    pon(g, K.malla(K.cilindro(0.18, 0.15, 0.3, 10), TEX.bambu, O(0.002)), W / 2 + 0.22, 0.15, D / 2 - 0.1);
  } else if (tipo === 'dulces') {
    pon(g, K.malla(K.cilindro(0.2, 0.15, 0.1, 12), '#3a3430', O(0.002)), -0.3, top + 0.05, zc);
    for (let i = 0; i < 12; i++) { const a = i * 2.4, d = 0.12 * Math.sqrt(i / 12); pon(g, K.malla(K.esfera(0.028, 0.5), i % 3 ? '#e4a23a' : '#f1d7a0', { sinTinta: true }), -0.3 + Math.cos(a) * d, top + 0.11, zc + Math.sin(a) * d); }
    for (let i = 0; i < 6; i++) pon(g, K.malla(K.caja(0.1, 0.05, 0.07), i % 2 ? '#8a5a2c' : '#a06c34', O(0.0015)), 0.15 + (i % 3) * 0.13, top + 0.025 + Math.floor(i / 3) * 0.05, zc);
    for (let i = 0; i < 3; i++) pon(g, K.malla(K.esfera(0.055, 0.6), '#f1ebdb', O(0.002)), 0.18 + i * 0.1, top + 0.16, zc + 0.1);
  } else if (tipo === 'faroles') {
    for (let i = 0; i < 6; i++) { const f = farol(K, { color: TELAS[(i + semilla) % 6] }); f.position.set(-W / 2 + 0.15 + i * 0.18, H - 0.22 - (i % 2) * 0.06, D / 2 + 0.05); g.add(f); }
    for (let i = 0; i < 4; i++) { const f = farol(K, { color: TELAS[(i * 2 + 1) % 6] }); f.position.set(-0.4 + i * 0.27, top + 0.08, zc); f.scale.setScalar(1.1); g.add(f); }
  } else if (tipo === 'libros') {
    for (let i = 0; i < 8; i++) { const a = AUTORES[i % 4], l = libro(K, a.color, 0.07, 0.17 + R(i) * 0.04, 0.12); l.position.set(-W / 2 + 0.14 + i * 0.1, top, zc - 0.05); l.rotation.z = (i % 3 - 1) * 0.1; g.add(l); }
    for (let i = 0; i < 3; i++) pon(g, K.malla(K.caja(0.2, 0.025, 0.15), ['#2f5fa8', '#c9913e', '#3f8f5c'][i], O(0.0015)), 0.3 + (i % 2) * 0.04, top + 0.012 + i * 0.03, zc + 0.06);
  }
  if (vendedor) {
    const s = semilla * 3 + 1, quien = tipo === 'dulces' || tipo === 'cestos' ? 'aldeana' : tipo === 'libros' ? 'maestro' : s % 2 ? 'aldeano' : 'aldeana';
    g.add(gente(K, ((s % 3) - 1) * 0.12, -0.12, 0, { tipo: quien, semilla: s, pose: 'quieto' }));
  }
  return g;
}

/* EL FUEGO CHICO: piedras en ronda, tres leños cruzados y la llama (conitos que tiemblan); con luz propia opcional */
export function fogata(K, { luz = true } = {}) {
  const g = new THREE.Group();
  for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2, p = K.malla(K.esfera(0.05, 0.5), i % 2 ? '#8a8378' : '#a39b8e', O(0.002)); p.scale.set(1.2, 0.8, 1); p.position.set(Math.cos(a) * 0.15, 0.03, Math.sin(a) * 0.15); g.add(p); }
  for (let i = 0; i < 3; i++) { const l = K.malla(K.cilindro(0.018, 0.02, 0.22, 5), i % 2 ? TEX.maderaD : '#4a3626', O(0.0015)); l.position.y = 0.045; l.rotation.set(0, i * 1.05, Math.PI / 2 - 0.2); g.add(l); }
  const ll = [[0, 0.1, 0, 0.055, 0.2, SN.luzC], [0.04, 0.08, 0.02, 0.04, 0.13, '#ffd070'], [-0.04, 0.07, -0.02, 0.038, 0.11, '#ff8a30']];
  ll.forEach(([x, y, z, r, h, c], i) => {
    const f = K.malla(K.cono(r, h, 6), c, { sinTinta: true, sombra: false, emissive: '#ff9a30', emissiveIntensity: 1.2 }); f.position.set(x, y + h / 2, z);
    f.userData.vivo = true; f.userData.animar = t => { f.scale.set(1 + 0.08 * Math.sin(t * 9 + i), 0.88 + 0.14 * Math.sin(t * 13 + i * 2) + 0.06 * Math.sin(t * 21), 1 + 0.08 * Math.cos(t * 10 + i)); };
    g.add(f);
  });
  if (luz) { const L = new THREE.PointLight('#ffa850', 2.4, 2.8, 1.6); L.position.set(0, 0.35, 0); L.userData.vivo = true; L.userData.animar = t => { L.intensity = 2.3 + 0.35 * Math.sin(t * 11) + 0.2 * Math.sin(t * 17); }; g.add(L); }
  g.userData.vivo = true;
  return g;
}

/* LA FERIA DE POUSH (el mercado de invierno de Santiniketan, desde 1894). Suelo de tierra roja, los puestos en L al fondo
   (a lo largo de x y a lo largo de z), las guirnaldas encima, un sal en el rincón y la gente en el pasillo. Mide ~9 × 7. */
export function feriaPoush(K, { semilla = 1, noche = false } = {}) {
  const g = new THREE.Group(), env = new THREE.Group();
  env.add(suelo(K, 9.4, 7.4, 0, 0.3, { tipo: 'laterita', semilla, matas: 0.18 }));
  pon(env, K.malla(K.caja(8.4, 0.006, 2.6), SN.arena, { sombra: false, recibe: false, grosor: 0.01 }), 0.2, 0.004, 0.9);
  pon(env, K.malla(K.caja(2.2, 0.006, 5.6), SN.arena, { sombra: false, recibe: false, grosor: 0.01 }), -3.2, 0.004, 0.3);
  fundir(K, env, 0.005); g.add(env);
  const tipos = ['telas', 'barro', 'dulces', 'faroles', 'cestos', 'libros', 'telas'];
  for (let i = 0; i < 4; i++) { const p = puesto(K, tipos[i], { semilla: i + semilla }); p.position.set(-2.1 + i * 1.5, 0, -2.9); g.add(p); }
  for (let i = 0; i < 3; i++) { const p = puesto(K, tipos[i + 4], { semilla: i + 5 + semilla }); p.position.set(-4.2, 0, -1.2 + i * 1.5); p.rotation.y = Math.PI / 2; g.add(p); }
  for (const [x, z, largo, ry] of [[0.2, 0.2, 3.6, 0], [0.4, 2.4, 3.4, 0], [-2.2, 0.8, 3.4, Math.PI / 2]]) {
    const q = guirnalda(K, largo, { encendido: noche }); q.position.set(x, 1.0, z); q.rotation.y = ry; g.add(q);
    for (const s of [-1, 1]) { const px = x + Math.cos(ry) * s * largo / 2, pz = z - Math.sin(ry) * s * largo / 2; pon(g, K.malla(K.cilindro(0.014, 0.018, 1.0, 5), TEX.bambuD, O(0.0015)), px, 0.5, pz); }
  }
  const sal = arbol(K, 'sal', 'grande', { semilla: 4, escala: 0.9 }); sal.position.set(3.5, 0, -2.2); g.add(sal);
  const P = (t, x, z, r, pose) => g.add(gente(K, x, z, r, { tipo: t, semilla: 11 + g.children.length, pose }));
  g.add(tagore(K, 1.6, 1.3, 2.4, { semilla: 1 }));
  g.add(pratima(K, -3.0, -0.5, mirar(-3.0, -0.5, -4.2, -0.5), { semilla: 3 }));
  P('aldeana', -3.1, 0.7, 1.7, 'quieto'); P('aldeano', 0.0, -1.7, 0.3, 'quieto'); P('aldeana', 0.9, -1.8, -0.4, 'quieto');
  P('nino', 0.4, 1.0, 0.7, 'andar'); P('nina', 0.9, 1.4, -0.9, 'andar'); P('nino', 2.4, 0.2, 2.8, 'quieto'); P('nina', 2.0, 1.6, 3.0, 'quieto');
  P('maestro', -1.0, 0.1, 0.5, 'quieto'); P('aldeano', 2.7, 2.0, -2.5, 'andar'); P('aldeana', -0.4, 1.9, 2.0, 'andar');
  const sc = sacoSemillas(K); sc.position.set(-2.1, 0, -1.8); sc.rotation.y = 0.5; g.add(sc);
  const cs = cestoSemillas(K); cs.position.set(-1.6, 0, -1.7); g.add(cs);
  return g;
}

/* LA NOCHE DEL BAUL: el borde de la feria en una noche de invierno, lejos de los puestos. Un árbol, el baul sentado en su
   estera con su ektara junto a un fuego chico, y los puestos cerrados y la guirnalda encendida allá lejos. Sobria. */
export function escenaBaul(K, { semilla = 1 } = {}) {
  const g = new THREE.Group(), env = new THREE.Group();
  env.add(suelo(K, 4.6, 3.6, 0, 0, { tipo: 'pasto', semilla: semilla + 3, matas: 0.5 }));
  pon(env, K.malla(K.caja(5.0, 0.006, 0.8), SN.arenaD, { sombra: false, recibe: false, grosor: 0.01 }), 0, 0.004, -1.4);
  fundir(K, env, 0.005); g.add(env);
  const a = arbol(K, 'chhatim', 'joven', { semilla: 6, escala: 1.25 }); a.position.set(-0.9, 0, -0.7); g.add(a);
  const a2 = arbol(K, 'mango', 'joven', { semilla: 2, escala: 1.1 }); a2.position.set(1.9, 0, -1.1); g.add(a2);
  for (let i = 0; i < 2; i++) { const p = puesto(K, ['telas', 'faroles'][i], { vendedor: false, semilla: i + 2 }); p.position.set(-1.2 + i * 1.4, 0, -1.55); g.add(p); }
  const gu = guirnalda(K, 2.6, { encendido: true }); gu.position.set(-0.5, 1.0, -1.1); g.add(gu);
  const f = fogata(K); f.position.set(0.55, 0, 0.35); g.add(f);
  g.add(baul(K, -0.2, 0.2, Math.PI / 4 + 0.15, { sentado: true }));
  return g;
}

/* ---------- las tres tarjetas ---------- */
export function opciones(K) {
  const vivo = grupo => (t, dt) => animarTodo(grupo, t, dt);
  const luzNoche = { cielo: ['#3a4a80', '#241f30', 0.85], sol: ['#8aa0d8', 0.55], fondo: 'linear-gradient(180deg, #131a38 0%, #2a2c4c 100%)' };

  const gA = new THREE.Group(), envA = new THREE.Group();
  envA.add(suelo(K, 8.2, 3.6, 0, 0, { tipo: 'arena', semilla: 4, matas: 0.1 })); fundir(K, envA, 0.005); gA.add(envA);
  const nombrados = [() => tagore(K), () => pratima(K), () => gandhi(K), () => elmhirst(K), () => baul(K)];
  const tipos = [{ tipo: 'maestro', semilla: 3 }, { tipo: 'aldeano', semilla: 3 }, { tipo: 'nina', semilla: 2 }, { tipo: 'nino', semilla: 1 }];
  nombrados.forEach((f, i) => { const p = f(); p.position.set(-3.1 + i * 1.5, 0, 0.8); p.rotation.y = Math.PI / 4; gA.add(p); });
  tipos.forEach((o, i) => { const p = gente(K, -2.2 + i * 1.5, -0.9, Math.PI / 4, o); gA.add(p); });

  const gB = feriaPoush(K, { semilla: 3 });
  const gC = escenaBaul(K);
  const tri = o => { let n = 0; o.traverseVisible(h => { if (h.isMesh && h.geometry) { const q = h.geometry.index ? h.geometry.index.count : h.geometry.getAttribute('position').count; n += q / 3 * (h.isInstancedMesh ? h.count : 1); } }); return Math.round(n / 1000); };
  window.__santi = Object.assign(window.__santi || {}, { feria: { A: tri(gA), B: tri(gB), C: tri(gC) } });
  return [
    { g: gA, anim: vivo(gA), nombre: 'El elenco con nombre, en fila',
      texto: 'De izquierda a derecha: Rabindranath Tagore (túnica larga oscura, barba y melena blancas), Pratima Devi (sari blanco de borde rojo), Gandhi en marzo de 1915 (kurta, dhoti, gorro blanco, anteojos redondos y bastón), Leonard Elmhirst (traje de tweed y sombrero de ala), el baul (túnica azafrán, turbante y su ektara de una cuerda), y los tipos del áshram: un maestro, un aldeano santal, una niña y un niño.',
      nota: 'Firme: Tagore, Pratima Devi, la visita de Gandhi en 1915 y la llegada de Elmhirst en 1921. Estimado: la ropa de cada uno, que es de época pero no de una foto en particular.' },
    { g: gB, anim: vivo(gB), nombre: 'La feria de Poush, de día',
      texto: 'La Poush Mela de invierno: los puestos de tela en L (paños, barro, dulces de melaza, faroles, cestos de bambú y libros), las guirnaldas de faroles y banderines, un sal en el rincón, Tagore que pasea, Pratima Devi con los artesanos, los aldeanos santal, los niños y el maestro. Sin escenario de música: el baul canta aparte. Al pie, el saco y el cesto de las semillas.',
      nota: 'Es la «fiesta» de la época al cerrarla. Los puestos son de tela y bambú, a la escala de las casas del juego.',
      motor: 'En el juego: a un costado del tablero, hacia la khoai; las guirnaldas se encienden de noche.' },
    { g: gC, anim: vivo(gC), luz: luzNoche, nombre: 'El secreto: el baul y su fuego',
      texto: 'Una noche de invierno, al borde de la feria y lejos de los puestos: bajo un chhatim, un baul sentado en su estera con su ektara, junto a un fuego chico. Allá, los puestos cerrados y la guirnalda aún encendida. Sobria: nada de destellos; al tocar la ektara, la tarjeta.',
      nota: 'Hecho: la transmisión oral de gurú a discípulo (Openshaw, 2002). Tesis discutida: que Tagore fuera «el más grande de los bauls».' },
  ];
}
