/* ============================================================
   conwy/maquetas · lo que se abre al tocar y el secreto (Conwy, época id 12, 1939-1945; docs/era12-plan.md)
   La hoja de etapas: juego3d/bocetos/conwy-etapas.html. Todo a la escala del tablero (los edificios a 0,72 de su ×1,4, como
   conwy/tablero.js), con la base en y = 0 y el frente a +z.
   - salaAbierta(K, { etapa }): la sala del pueblo abierta EN SU SITIO (sala() de alojar.js con abierta: true, ya a 0,72): sin
     techo y con los frentes cortados bajo; adentro las mesas del té del WVS, los bancos y la lista en la pared. La época la pone
     en MAQUETAS.sala de piezas.js y oculta la sala cerrada. userData.sitios: los asientos de los bancos (en el marco de la
     maqueta: { x, z, alto, mira: [x, z], sentado, asiento }).
   - aulaRadio(K): el aula de la radio escolar abierta (se abre al tocar la casa de la radio): el piso de tablas, los muros del
     fondo y de la izquierda con sus ventanas de cinta en cruz, la pizarra «Bore da / Good morning», la radio de válvulas sobre
     la mesa del maestro y los bancos de los niños que escuchan. userData.sitios: los bancos y el puesto de la maestra.
   - radioSecreto(K): EL SECRETO: el rincón de la radio de la escuela (un nicho de piedra con su techo de pizarra) con el aparato;
     de noche, en invierno, el dial se enciende solo: una rendija ámbar tenue, SIN destellos ni campanas y sin luz puntual (no
     cambia el número de luces de la escena). userData.actualizar(t, ve, hallado): ve = radioSecretoCw(); hallado: el dial ya
     se apagó para siempre; el encendido y el apagado son lentos. userData.toque: el punto que se toca (el aparato, en el marco
     de la pieza: { x, y, z }). Va en SECRETO de lugares.js, girado como en la hoja.
   ============================================================ */
import * as THREE from 'three';
import { CW, pon, r2, O, h3, fundir, textura, propia, cajaM, matM, ventana, suelo } from './comun.js';
import { sala } from './alojar.js';
import { radio as aparato, pizarra, cajaMascara, estante } from './gente.js';

const PI = Math.PI, SE = 0.72;
const bx = (g, K, w, h, d, c, x, y, z, o = O(0.002)) => pon(g, K.malla(K.caja(r2(w), r2(h), r2(d)), c, o), x, y, z);

/* ============================================================
   LA SALA DEL PUEBLO ABIERTA
   ============================================================ */
export function salaAbierta(K, { etapa = 2 } = {}) {
  const g = new THREE.Group(), s = sala(K, { etapa, abierta: true }); s.scale.setScalar(SE); g.add(s);
  const U = s.userData, piso = (U.piso || 0.08) * SE;
  g.userData.sitios = (U.asientos || []).map(([x, z, r]) => ({ x: x * SE, z: z * SE, alto: piso, mira: [x * SE + Math.sin(r), z * SE + Math.cos(r)], sentado: true, asiento: 0.13 }));
  g.userData.puerta = U.puerta ? [U.puerta[0] * SE, U.puerta[1] * SE] : [0, 1.5];
  g.userData.anim = () => {};
  g.userData.ficha = { titulo: 'La sala del pueblo, por dentro', texto: 'Las voluntarias del WVS sirven té; los niños esperan en los bancos con su etiqueta. Aquí se decide dónde vivirá cada uno.' };
  g.name = 'sala-abierta';
  return g;
}

/* ============================================================
   EL AULA DE LA RADIO ESCOLAR
   ============================================================ */
const PISO = '#a07a52', PISOD = '#8a6644';
function banco(K, L = 0.7) { const g = new THREE.Group(); bx(g, K, L, 0.03, 0.14, '#9a6a3e', 0, 0.2, 0, O(0.0015)); for (const s of [-1, 1]) bx(g, K, 0.03, 0.2, 0.12, '#573620', s * (L / 2 - 0.05), 0.1, 0, O(0.001)); return g; }
export const SITIOS_AULA = (() => {
  const l = [];
  for (const [z, xs] of [[0.35, [-0.75, -0.45, 0.05, 0.35]], [0.8, [-0.75, -0.45, 0.05, 0.35]]]) for (const x of xs) l.push({ x, z: z + 0.06, alto: 0.06, mira: [0.55, -0.9], sentado: true, asiento: 0.2 });
  l.push({ x: 0.95, z: -0.45, alto: 0.06, mira: [0, 0.4], maestra: true });
  return l;
})();
export function aulaRadio(K) {
  const g = new THREE.Group(), s = new THREE.Group(), W = 2.6, D = 2.2, H = 1.0, T = 0.1, zb = -D / 2;
  bx(s, K, W, 0.06, D, PISO, 0, 0.03, 0);
  for (let i = 0; i < 7; i++) bx(s, K, W, 0.004, 0.012, PISOD, 0, 0.062, zb + (i + 0.5) * D / 7, { sinTinta: true });
  pon(s, K.malla(cajaM(W + T, H, T, 'mamp'), matM(K, 'mamp'), O(0.003)), -T / 2, H / 2, zb - T / 2);
  pon(s, K.malla(cajaM(T, H, D, 'mamp'), matM(K, 'mamp'), O(0.003)), -W / 2 - T / 2, H / 2, 0);
  pon(s, K.malla(cajaM(W + T, 0.18, T, 'mamp'), matM(K, 'mamp'), O(0.003)), -T / 2, 0.09, D / 2 + T / 2);
  pon(s, K.malla(cajaM(T, 0.18, D + T, 'mamp'), matM(K, 'mamp'), O(0.003)), W / 2 + T / 2, 0.09, T / 2);
  for (const x of [-0.2, 0.6]) { const v = ventana(K, { w: 0.3, h: 0.38, cinta: true }); v.position.set(x, 0.68, zb + 0.01); s.add(v); }
  const pz = pizarra(K); pz.scale.setScalar(0.85); pz.position.set(-0.75, 0.06, zb + 0.32); s.add(pz);
  const es = estante(K); es.position.set(-W / 2 + 0.16, 0.06, -0.4); es.rotation.y = PI / 2; s.add(es);
  for (let i = 0; i < 3; i++) { const c = cajaMascara(K, { colgada: true }); c.position.set(-W / 2 + 0.06, 0.52, 0.25 + i * 0.28); c.rotation.y = PI / 2; c.scale.setScalar(0.8); s.add(c); }
  // la mesa de la maestra con la radio
  bx(s, K, 0.7, 0.04, 0.38, '#9a6a3e', 0.65, 0.4, zb + 0.42);
  for (const [sx, sz] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) bx(s, K, 0.04, 0.34, 0.04, '#573620', 0.65 + sx * 0.3, 0.23, zb + 0.42 + sz * 0.15, O(0.0012));
  for (const z of [0.35, 0.8]) for (const x of [-0.6, 0.2]) { const b = banco(K, 0.62); b.position.set(x, 0.06, z + 0.06); s.add(b); }
  fundir(K, s, 0.004); g.add(s);
  const R = aparato(K, { encendida: false }); { const q = []; R.traverse(o => { if (o.isLight) q.push(o); }); q.forEach(o => o.parent.remove(o)); } R.position.set(0.65, 0.42, zb + 0.42); R.rotation.y = -0.25; R.scale.setScalar(0.95); g.add(R);
  g.userData = { sitios: SITIOS_AULA, anim: () => {}, alto: H, radio: R };
  g.userData.ficha = { titulo: 'El aula de la radio', texto: 'La BBC emite para las escuelas desde 1924: la misma lección llega por el aire a muchas aulas a la vez. Los niños escuchan sentados en sus bancos.' };
  g.name = 'aula-radio';
  return g;
}

/* ============================================================
   EL SECRETO: la radio que habla sola en polaco
   ============================================================ */
const texRendija = () => textura('cw-mq-rendija', 64, 64, (q, w, h) => { const gr = q.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(255,180,90,0.75)'); gr.addColorStop(0.45, 'rgba(255,150,60,0.22)'); gr.addColorStop(1, 'rgba(255,140,50,0)'); q.fillStyle = gr; q.fillRect(0, 0, w, h); });
export function radioSecreto(K) {
  const g = new THREE.Group(), s = new THREE.Group();
  // el nicho de piedra con su techo de pizarra y la mesita (el rincón de la hoja)
  bx(s, K, 0.9, 0.62, 0.06, CW.piedraD, 0, 0.31, -0.3);
  for (const sg of [-1, 1]) bx(s, K, 0.06, 0.62, 0.6, CW.piedra, sg * 0.42, 0.31, 0);
  const t = K.malla(K.caja(1.0, 0.05, 0.74), CW.pizarra, O(0.002)); t.position.set(0, 0.66, 0.02); t.rotation.x = 0.12; s.add(t);
  bx(s, K, 0.5, 0.03, 0.3, '#8a6a48', 0, 0.3, -0.1, O(0.0015));
  for (const [sx, sz] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) bx(s, K, 0.025, 0.3, 0.025, '#6e5238', sx * 0.22, 0.15, -0.1 + sz * 0.12, { sinTinta: true });
  fundir(K, s, 0.004); g.add(s);
  const R = aparato(K, { encendida: false }); { const q = []; R.traverse(o => { if (o.isLight) q.push(o); }); q.forEach(o => o.parent.remove(o)); } R.scale.setScalar(0.5); R.position.set(0, 0.315, -0.08); g.add(R);
  // la rendija: un vidrio propio cuya luz sube y baja despacio, y un halo que se suma (tenue)
  const vid = new THREE.MeshStandardMaterial({ color: '#4b3a26', emissive: '#ffa23a', emissiveIntensity: 0 });
  const dial = new THREE.Mesh(propia(new THREE.BoxGeometry(0.34, 0.075, 0.014)), vid); dial.position.set(0, 0.14 + 0.17, 0.3 / 2 + 0.022); R.add(dial);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: texRendija(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 })); halo.scale.set(1.3, 0.8, 1); halo.position.set(0, 0.42, 0.3); g.add(halo);
  g.traverse(o => { o.userData.vivo = true; });
  let k = 0, tPrev = null;
  g.userData.toque = { x: 0, y: 0.45, z: -0.05 };
  g.userData.actualizar = (tt, ve = false, hallado = false) => {
    const dt = tPrev === null ? 1 : Math.min(0.1, Math.max(0, tt - tPrev)); tPrev = tt;
    const meta = ve && !hallado ? 1 : 0;
    k += (meta - k) * Math.min(1, dt * (meta ? 0.6 : 1.2));   // se enciende despacio; al hallarla se apaga, también suave
    vid.emissiveIntensity = 1.6 * k; vid.color.set(k > 0.05 ? '#ffb347' : '#4b3a26'); halo.material.opacity = 0.8 * k; halo.visible = k > 0.01;
    g.userData.encendida = k > 0.5;
  };
  g.userData.actualizar(0, false);
  g.userData.ficha = { titulo: 'La radio escolar, sola', texto: 'El dial encendido en el aula vacía. La voz habla en una lengua que nadie del pueblo entiende.' };
  g.name = 'radio-secreto';
  return g;
}
