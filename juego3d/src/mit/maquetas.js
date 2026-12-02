/* ============================================================
   mit/maquetas · lo que se abre al tocar y el secreto (el MIT, época id 19, la computadora en el aula; docs/era19-plan.md)
   La hoja de etapas: juego3d/bocetos/mit-etapas.html. Escala del kit (1 = una baldosa, una persona ~0,9, un niño ~0,6).
   - salaAbierta(K, { etapa }): la sala de computación abierta (salaComputacion de salas.js con abierta: true): las paredes del
     fondo y de la izquierda, las del frente bajas, las máquinas en fila, la impresora y la repisa de los disquetes. Se abre en
     su sitio (MAQUETAS.sala de piezas.js, sin escalar) al tocar la sala o mientras el modal #tortuga está abierto.
   - laboratorio(K, { etapa }): el laboratorio Logo por dentro (el piso de un taller con la gran hoja de papel, la tortuga de piso
     con su cable al teletipo, el pizarrón con «PARA CUADRADO» y la pared de los dibujos), para cuando se toca el laboratorio.
     userData.sitios: los niños alrededor del papel y la investigadora junto al pizarrón.
   - golemSecreto(K): EL SECRETO, en el marco del edificio 20 (edificio20 de salas.js: la época lo pone en FIJOS.edificio20 con
     el mismo giro): una ventana encendida, más grande que la del club de las otras noches, y en su alféizar la figurita de barro
     con אמת en la frente y el libro delgado de Wiener («God & Golem, Inc.», 1964). Lo delata un brillo ámbar: el halo de la
     ventana, el charco de luz en el suelo y las letras, que respiran despacio (sin luz puntual: halos que se suman).
     userData.actualizar(t, ve, hallado): ve = secretoGolemMit(); aparece y se va suave; hallado, sigue a la vista las noches de
     invierno (para releer la tarjeta) sin el brillo de las letras. userData.toque: el alféizar ({ x, y, z } en el marco del
     edificio). userData.destello(t): el brillo del hallazgo.
   ============================================================ */
import * as THREE from 'three';
import { MI, pon, r2, O, h3, fundir, textura, propia, mesa, teletipo, tortugaPiso, papelDibujo, cable, segmento, FIGURAS, trazo, gente } from './comun.js';
import { salaComputacion } from './salas.js';
import { figuraGolem, libroGolem } from './gente.js';
import { opacidad } from '../kit.js';

const PI = Math.PI;
const bx = (g, K, w, h, d, c, x, y, z, o = O(0.002)) => pon(g, K.malla(K.caja(r2(w), r2(h), r2(d)), c, o), x, y, z);
const sinLuces = obj => { const q = []; obj.traverse(o => { if (o.isLight) q.push(o); }); q.forEach(o => o.parent.remove(o)); return obj; };
function sinGente(obj) { const q = []; obj.traverse(o => { if (o !== obj && o.userData.persona) q.push(o); }); q.forEach(o => o.parent && o.parent.remove(o)); return obj; }

/* ============================================================
   LA SALA DE COMPUTACIÓN ABIERTA
   ============================================================ */
export function salaAbierta(K, { etapa = 2 } = {}) {
  const g = sinLuces(sinGente(salaComputacion(K, { etapa: Math.max(1, Math.min(3, etapa)), abierta: true })));
  g.userData.anim = () => {};
  g.userData.ficha = { titulo: 'La sala de computación', texto: 'Las máquinas en fila con su pantalla verde, la impresora de agujas y la repisa de los disquetes: aquí cada niño instruye a su tortuga.' };
  g.name = 'sala-abierta-mit';
  return g;
}

/* ============================================================
   EL LABORATORIO LOGO POR DENTRO
   ============================================================ */
const texPizarron = () => textura('mit-mq-pizarron', 128, 64, (c, w, h) => { c.fillStyle = '#2f4a3c'; c.fillRect(0, 0, w, h); c.strokeStyle = '#f0ecdc'; c.lineWidth = 2; c.strokeRect(1, 1, w - 2, h - 2); c.fillStyle = '#f0ecdc'; c.font = 'bold 13px monospace'; ['PARA CUADRADO', 'REPITE 4 [AV 50', '       GD 90]', 'FIN'].forEach((l, i) => c.fillText(l, 10, 18 + i * 14)); });
const texDibujo = (f, i) => textura('mit-mq-dib-' + f, 64, 64, (c, w, h) => { c.fillStyle = ['#f7f1dc', '#f3e6c0', '#e4eef4', '#f6dfd6', '#e8f0d8'][i % 5]; c.fillRect(0, 0, w, h); c.strokeStyle = '#26338a'; c.lineWidth = 2.6; c.lineJoin = 'round'; c.beginPath(); trazo(f).forEach(([x, y], k) => { const px = 8 + (x + 0.5) * 48, py = 56 - (y + 0.5) * 48; k ? c.lineTo(px, py) : c.moveTo(px, py); }); c.stroke(); });
export const SITIOS_LAB = [[1.25, 0.2, 'agachado'], [1.15, 1.05, 'senal'], [-0.35, 1.2, 'quieto']].map(([x, z, pose]) => ({ x, z, pose, mira: [0.4, 0.55] })).concat([{ x: -1.0, z: -0.55, pose: 'narrar', mira: [-0.6, -1.0], investigadora: true }]);
export function laboratorio(K, { etapa = 2 } = {}) {
  const g = new THREE.Group(), s = new THREE.Group(), W = 3.0, D = 2.4, H = 1.05, T = 0.1, zb = -D / 2;
  bx(s, K, W, 0.05, D, '#cfc6b0', 0, 0.025, 0);
  pon(s, K.malla(K.caja(W + T, H, T), '#e5dcc4', O(0.003)), -T / 2, H / 2, zb - T / 2); pon(s, K.malla(K.caja(T, H, D), '#ddd3b8', O(0.003)), -W / 2 - T / 2, H / 2, 0);
  bx(s, K, W + T, 0.2, T, '#e5dcc4', -T / 2, 0.1, D / 2 + T / 2, O(0.003)); bx(s, K, T, 0.2, D + T, '#ddd3b8', W / 2 + T / 2, 0.1, T / 2, O(0.003));
  const piz = new THREE.Mesh(propia(new THREE.PlaneGeometry(1.2, 0.6)), K.matMapa(texPizarron())); piz.position.set(-0.6, 0.65, zb + 0.006); s.add(piz);
  bx(s, K, 1.28, 0.04, 0.03, '#8a6a48', -0.6, 0.33, zb + 0.02, { sinTinta: true });
  const n = etapa >= 2 ? 5 : 2; for (let i = 0; i < n; i++) { const f = FIGURAS[i % FIGURAS.length], d = new THREE.Mesh(propia(new THREE.PlaneGeometry(0.3, 0.3)), K.matMapa(texDibujo(f, i))); d.position.set(0.4 + i * 0.36, 0.7 - (i % 2) * 0.06, zb + 0.006); d.rotation.z = (i - 2) * 0.04; s.add(d); }
  const tt = teletipo(K); tt.position.set(-1.1, 0.05, -0.3); tt.rotation.y = 0.4; s.add(tt);
  if (etapa >= 3) { const m = mesa(K, { w: 0.6, d: 0.32, h: 0.36 }); m.position.set(-W / 2 + 0.4, 0.05, 0.6); m.rotation.y = PI / 2; s.add(m); }
  fundir(K, s, 0.004); g.add(s);
  const papel = papelDibujo(K, 'casa', { w: 1.5, d: 1.1, avance: 0.75, grueso: 0.03 }); papel.position.set(0.4, 0.05, 0.55); g.add(papel);
  const tort = tortugaPiso(K, { r: 0.16, variante: 'amarilla' }); g.add(tort);
  const A0 = [-0.45, 0.06, 0.2], s1 = segmento(K, { r: 0.011 }), s2 = segmento(K, { r: 0.011 }); g.add(s1, s2);
  g.add(cable(K, [[-1.05, 0.4, -0.25], [-0.9, 0.12, -0.05], [-0.6, 0.06, 0.15], A0], { r: 0.011 }));
  const fijar = f => { papel.userData.avance(f); const [px, pz, r] = papel.userData.punto(f), x = 0.4 + px, z = 0.55 + pz; tort.position.set(x, 0.058, z); tort.rotation.y = r; const cn = [x, 0.058 + tort.userData.conector[1], z], B = [(A0[0] + x) / 2, 0.3, (A0[2] + z) / 2]; s1.set(A0, B); s2.set(B, cn); };
  fijar(0.75);
  g.userData = { sitios: SITIOS_LAB, alto: H, anim: t => fijar(0.3 + 0.65 * ((t / 20) % 1)) };
  g.userData.vivo = true;
  g.userData.ficha = { titulo: 'El laboratorio Logo', texto: 'La tortuga de piso dibuja en la gran hoja lo que el niño le dice; si sale distinto, el error se busca: depurar, no borrar.' };
  g.name = 'laboratorio-mit';
  return g;
}

/* ============================================================
   EL SECRETO: el Golem en la ventana del edificio 20
   ============================================================ */
const texHalo = () => textura('mit-mq-halo', 64, 64, (c, w, h) => { const gr = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.35, 'rgba(255,255,255,0.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.fillRect(0, 0, w, h); });
const texVidrioGolem = () => textura('mit-mq-vidrio-golem', 64, 64, (c, w, h) => { const gr = c.createRadialGradient(w / 2, h * 0.62, 4, w / 2, h * 0.62, w * 0.7); gr.addColorStop(0, '#ffe7b0'); gr.addColorStop(0.55, '#ffc874'); gr.addColorStop(1, '#d98f42'); c.fillStyle = gr; c.fillRect(0, 0, w, h); });
const sprite = (color, s, x, y, z) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: texHalo(), color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 })); m.scale.set(s, s, 1); m.position.set(x, y, z); m.userData.vivo = true; return m; };
export function golemSecreto(K) {
  const g = new THREE.Group(), cosas = new THREE.Group(); g.add(cosas);
  const X = -0.8, ZF = 0.313, YS = 0.664, VW = 0.26, VH = 0.23, VY = YS + 0.012 + VH / 2, crema = '#e9e1cc';
  // la ventana, más grande que la del club de las otras noches (la tapa): el vidrio tibio, el marco, el travesaño y el alféizar
  const vid = new THREE.Mesh(propia(new THREE.PlaneGeometry(VW, VH)), new THREE.MeshBasicMaterial({ map: texVidrioGolem() })); vid.position.set(X, VY, ZF + 0.012); cosas.add(vid);
  for (const [w, h, x, y] of [[VW + 0.04, 0.022, 0, VH / 2 + 0.011], [0.022, VH + 0.02, -VW / 2 - 0.011, 0], [0.022, VH + 0.02, VW / 2 + 0.011, 0], [0.012, VH, 0.035, 0], [VW, 0.012, 0, VH * 0.2]]) bx(cosas, K, w, h, 0.014, crema, X + x, VY + y, ZF + 0.016, O(0.0008));
  bx(cosas, K, VW + 0.1, 0.022, 0.11, '#d9d1bd', X, YS - 0.011, ZF + 0.05, O(0.001));
  bx(cosas, K, VW + 0.06, 0.012, 0.03, '#eef3f9', X, VY + VH / 2 + 0.028, ZF + 0.02, { sinTinta: true });   // la nieve sobre el dintel
  // en el alféizar, contra el vidrio: la figurita de barro (un poco grande, para que se lea su silueta) y el libro delgado
  const fig = figuraGolem(K); fig.scale.setScalar(1.05); fig.position.set(X - 0.045, YS, ZF + 0.06); fig.rotation.y = 0.3; cosas.add(fig);
  const lib = libroGolem(K); lib.position.set(X + 0.075, YS, ZF + 0.035); lib.rotation.set(-0.17, -0.15, 0); cosas.add(lib);
  const letras = fig.userData.letras, fr = fig.userData.frente;
  const pf = new THREE.Vector3(fr.x, fr.y, fr.z); fig.updateMatrix(); pf.applyMatrix4(fig.matrix);
  // el brillo: el de la ventana (tibio, quieto), el de las letras (ámbar, lento: el que delata) y el charco de luz en el suelo.
  // Todo se suma (sin luz puntual: no cambia el número de luces de la escena). Los halos se corren hacia la cámara para que el muro no los corte.
  const DIR = new THREE.Vector3(Math.cos(PI / 6) * Math.SQRT1_2, 0.5, Math.cos(PI / 6) * Math.SQRT1_2);   // hacia la cámara (la de juego3d.js): correr un halo por aquí no lo mueve en pantalla
  const hacia = (x, y, z, d) => [x + DIR.x * d, y + DIR.y * d, z + DIR.z * d];
  const hVentana = sprite('#ff9f45', 1.5, ...hacia(X, VY, ZF + 0.01, 0.6)), hLetras = sprite('#ffa83a', 0.45, ...hacia(pf.x, pf.y, pf.z, 0.22));
  const charco = new THREE.Mesh(propia(new THREE.PlaneGeometry(1.7, 1.15)), new THREE.MeshBasicMaterial({ map: texHalo(), color: '#ff9a3a', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 }));
  charco.rotation.x = -PI / 2; charco.position.set(X, 0.02, ZF + 0.5); charco.userData.vivo = true;
  const des = sprite('#fff2cf', 1.4, ...hacia(pf.x, pf.y, pf.z, 0.4));
  g.add(hVentana, hLetras, charco, des);
  g.traverse(o => { o.userData.vivo = true; });
  const brasa = new THREE.Color('#5a2616'), ambar = new THREE.Color('#ffcf6a'), tibio = new THREE.Color('#c9643e');
  let k = 0, tPrev = null, tDes = -99;
  g.userData.toque = { x: X, y: YS + 0.08, z: ZF + 0.08 };
  g.userData.destello = t => { tDes = t; };
  g.userData.actualizar = (tt, ve = false, hallado = false) => {
    const dt = tPrev === null ? 1 : Math.min(0.1, Math.max(0, tt - tPrev)); tPrev = tt;
    k += ((ve ? 1 : 0) - k) * Math.min(1, dt * 0.7);
    const vis = k > 0.01; cosas.visible = vis; hVentana.visible = hLetras.visible = charco.visible = vis;
    if (vis) {
      opacidad(cosas, k);
      // de lejos (el celular con el valle entero) el halo no se achica tanto: que se note igual que en el escritorio
      // y de cerca (la pinza) se apaga casi entero: ahí ya se ve la ventana, y el halo lavaría la figurita y sus letras
      const z = typeof zoom === 'number' && zoom > 0 ? zoom : 1, e = Math.min(1.6, Math.max(1, 0.93 / z)), lejos = 1 - 0.8 * Math.min(1, Math.max(0, (z - 1.4) / 2.5));
      hVentana.scale.set(1.5 * e, 1.5 * e, 1); charco.scale.set(e, e, 1);
      const p = 0.5 + 0.5 * Math.sin(tt * 0.9);                       // una respiración lenta, de unos siete segundos
      letras.material.color.copy(brasa).lerp(hallado ? tibio : ambar, hallado ? 0.35 : 0.55 + 0.45 * p);
      hLetras.material.opacity = hallado ? 0 : k * (0.25 + 0.45 * p) * (0.5 + 0.5 * lejos);
      hVentana.material.opacity = lejos * k * (hallado ? 0.2 : 0.38 + 0.22 * p);   // la ventana respira con las letras: lo que se mueve, se ve
      charco.material.opacity = k * (hallado ? 0.2 : 0.3 + 0.1 * p);
    }
    const d = tt - tDes; des.visible = d >= 0 && d < 1.6; des.material.opacity = des.visible ? Math.sin(Math.min(1, d / 1.6) * PI) * 0.9 : 0;
  };
  g.userData.actualizar(0, false);
  g.userData.ficha = fig.userData.ficha;
  g.name = 'golem-secreto';
  return g;
}
