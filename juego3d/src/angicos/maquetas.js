/* ============================================================
   angicos/maquetas · lo que se abre al tocar y el secreto (Angicos, época id 13, las 40 horas de 1963; docs/era13-plan.md)
   La hoja de etapas: juego3d/bocetos/angicos-etapas.html. A la escala del kit (1 = una baldosa, la gente ~0,9), base en y = 0.
   - salaAbierta(K, { etapa, palabra, noche }): EL CÍRCULO DE CULTURA abierto (circulo() de circulo.js): los adultos en
     semicírculo frente a la pared encalada con la ficha proyectada, el coordinador junto a la luz, el proyector. Es lo que se
     abre al tocar la sala del círculo (MAQUETAS.sala de piezas.js, en el marco de la sala, girada como ella). Trae su gente
     (es la escena del emblema); userData.anim(t, dt) la anima.
   - casaFichasAbierta(K): LA CASA DE LAS FICHAS DE CULTURA abierta (la serie del 18 al 24 de enero de 1963): el piso de
     ladrillo, las paredes del fondo y de la izquierda encaladas, las seis láminas sobre sus caballetes (naturaleza y cultura,
     el cazador, el pozo, la casa, el barro, el círculo; «a la manera de», con su licencia), la mesa con el barro y la vasija, y
     los bancos. userData.sitios: donde se para la gente a conversar frente a las láminas.
   - benzedeiraSecreto(K): EL SECRETO: el corredor de la última casa (la que da a la caatinga) con su tarima, su alero y el
     tamborete; al caer la tarde, en la seca, la benzedeira sentada con su ramo sobre la cabeza de la niña que escucha.
     userData.actualizar(t, ve, hallado): ve = secretoBenzedeiraAn(); la anciana y la niña aparecen y se van suaves; SOBRIA: sin
     destellos ni luz propia. userData.toque: el ramo (en el marco de la pieza: { x, y, z }). La casa queda siempre (es una casa
     del pueblo); va en el sitio de la hoja (piezas.js: FIJOS.secreto, girada a la cámara).
   ============================================================ */
import * as THREE from 'three';
import { AN, pon, r2, O, h3, fundir, mirar, casa, pisoSala, banco, mesa, pote, tamborete, gente } from './comun.js';
import { circulo } from './circulo.js';
import { benzedeira, ninaEscucha, fichaCultura } from './gente.js';
import { opacidad } from '../kit.js';

const PI = Math.PI;
const bx = (g, K, w, h, d, c, x, y, z, o = O(0.002)) => pon(g, K.malla(K.caja(r2(w), r2(h), r2(d)), c, o), x, y, z);
const animarGente = (g, t, dt) => g.traverse(o => o.userData.persona && o.userData.persona.anim(t, { pose: o.userData.pose, ...(o.userData.e || {}), dt }));

/* ============================================================
   EL CÍRCULO DE CULTURA ABIERTO
   ============================================================ */
export function salaAbierta(K, { etapa = 3, palabra = 'BELOTA', noche = true } = {}) {
  const g = circulo(K, { etapa: Math.max(1, Math.min(3, etapa)), palabra, encendido: true, noche, semilla: 31 });
  { const q = []; g.traverse(o => { if (o.isLight) q.push(o); }); q.forEach(o => o.parent.remove(o)); }   // sin luces puntuales: no cambia el número de luces de la escena
  g.userData.anim = (t, dt) => { animarGente(g, t, dt); g.traverse(o => o.userData.animar && o.userData.animar(t)); };
  g.userData.ficha = { titulo: 'El círculo de cultura', texto: 'Los adultos del pueblo, de noche, frente a la ficha proyectada en la pared encalada: la palabra salió de su vida. El coordinador pregunta; el debate deja palabras nuevas.' };
  g.name = 'sala-abierta-an';
  return g;
}

/* ============================================================
   LA CASA DE LAS FICHAS ABIERTA
   ============================================================ */
export const SITIOS_FICHAS = [[-0.9, 0.55], [-0.45, 0.75], [0.1, 0.8], [0.6, 0.7], [1.0, 0.45]].map(([x, z]) => ({ x, z, alto: 0.01, mira: [x * 0.6, -0.6] }));
export function casaFichasAbierta(K) {
  const g = new THREE.Group(), s = new THREE.Group(), W = 2.8, D = 2.2, H = 1.25, T = 0.1, zb = -D / 2;
  const piso = pisoSala(K, W, D); piso.position.y = 0.004; s.add(piso);
  bx(s, K, W + T, H, T, AN.cal, -T / 2, H / 2, zb - T / 2, O(0.004)); bx(s, K, T, H, D, AN.cal, -W / 2 - T / 2, H / 2, 0, O(0.004));
  bx(s, K, W + T, 0.14, T + 0.01, AN.ocre, -T / 2, 0.07, zb - T / 2); bx(s, K, T + 0.01, 0.14, D, AN.ocre, -W / 2 - T / 2, 0.07, 0);
  bx(s, K, W + T, 0.22, T, AN.cal, -T / 2, 0.11, D / 2 + T / 2, O(0.003)); bx(s, K, T, 0.22, D + T, AN.cal, W / 2 + T / 2, 0.11, T / 2, O(0.003));
  const mz = mesa(K, { w: 0.5, d: 0.32, h: 0.42 }); mz.position.set(-0.95, 0, -0.1); s.add(mz);
  const p = pote(K); p.position.set(-0.95, 0.42, -0.1); p.scale.setScalar(0.8); s.add(p);
  for (let i = 0; i < 3; i++) { const b = K.malla(K.esfera(0.06, 0.5), AN.tierraS, O(0.0015)); b.scale.set(1, 0.6, 1); b.position.set(-1.1 + i * 0.12, 0.45, 0.02); s.add(b); }
  for (const [x, z] of [[-0.6, 0.85], [0.5, 0.95]]) { const b = banco(K, { L: 0.62 }); b.position.set(x, 0, z); s.add(b); }
  fundir(K, s, 0.004); g.add(s);
  // las seis láminas sobre sus caballetes, en arco frente a la pared del fondo
  for (let n = 1; n <= 6; n++) { const f = fichaCultura(K, n), a = (n - 3.5) * 0.32; f.position.set(Math.sin(a) * 1.0 + 0.2, 0, zb + 0.45 + (1 - Math.cos(a)) * 0.9); f.rotation.y = -a * 0.8; f.scale.setScalar(0.85); g.add(f); }
  g.userData = { sitios: SITIOS_FICHAS, anim: () => {}, alto: H };
  g.userData.ficha = { titulo: 'Las fichas de cultura', texto: 'Antes de la primera palabra, el círculo discute dibujos de la naturaleza y la cultura: el que nunca leyó descubre que ya hace cultura. Licencia declarada: los dibujos de Brennand eran del Programa Nacional (1963-64); estos son «a la manera de».' };
  g.name = 'casa-fichas-abierta';
  return g;
}

/* ============================================================
   EL SECRETO: la reza al oído
   ============================================================ */
export function benzedeiraSecreto(K) {
  const g = new THREE.Group(), s = new THREE.Group();
  const c = casa(K, { w: 1.15, d: 0.8, muro: AN.cal, barra: AN.ocre, puerta: AN.verde, ventanas: 1, lado: -1, semilla: 77 }); s.add(c);
  bx(s, K, 1.3, 0.04, 0.42, AN.calS, 0, 0.02, 0.6, O(0.0015));
  const al = K.malla(K.caja(1.35, 0.03, 0.46), AN.teja, { ...O(0.0012), sombra: false }); al.position.set(0, 0.62, 0.6); al.rotation.x = 0.16; s.add(al);
  for (const sx of [-0.6, 0.6]) pon(s, K.malla(K.cilindro(0.02, 0.024, 0.6, 6), AN.maderaD, O(0.001)), sx, 0.3, 0.8);
  const t = tamborete(K); t.position.set(0.18, 0.04, 0.62); s.add(t);
  fundir(K, s, 0.004); g.add(s);
  const B = benzedeira(K, 0.18, 0.62, 0.95, { e: { asiento: 0.205 } }); B.position.y = 0.04;
  const N = ninaEscucha(K, 0.52, 0.8, mirar(0.52, 0.8, 0.18, 0.62), { semilla: 3 }); N.position.y = 0.04;
  const gente_ = new THREE.Group(); gente_.add(B, N); g.add(gente_); gente_.traverse(o => { o.userData.vivo = true; }); gente_.userData.vivo = true;
  let alfa = 0, tPrev = null;
  g.userData.toque = { x: 0.3, y: 0.55, z: 0.75 };
  g.userData.actualizar = (tt, ve = false, hallado = false) => {
    const dt = tPrev === null ? 1 : Math.min(0.1, Math.max(0, tt - tPrev)); tPrev = tt;
    alfa += ((ve ? 1 : 0) - alfa) * Math.min(1, dt * 0.8);
    gente_.visible = alfa > 0.01;
    if (gente_.visible) { opacidad(B, alfa); opacidad(N, alfa); animarGente(gente_, tt, dt); }
    g.userData.hallado = hallado;
  };
  g.userData.actualizar(0, false);
  g.userData.ficha = { titulo: 'El corredor de la última casa', texto: 'Una anciana sentada con un ramo verde sobre la cabeza de un niño. Habla tan bajo que no se oye qué dice.' };
  g.name = 'benzedeira-secreto';
  return g;
}
