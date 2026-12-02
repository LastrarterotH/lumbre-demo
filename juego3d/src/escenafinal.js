/* ============================================================
   escenafinal
   UNA ESCENA MÁS, «El segundo Renacimiento» (2026-12-01, pedida por Luis para el final: «podríamos hacer una humorada… dejar a
   los monitos, cambiar el escenario y llevarlo a un escenario tipo Terminator… o al segundo renacimiento»). Después del
   agradecimiento, quien quiere la mira: el cielo se pone rojo, la fiesta se detiene y de la niebla del fondo bajan tres robots
   de ojos rojos. El más grande llega hasta la escuela, se asoma al patio y le pide a la Abuela el cuento del mamut; los ojos se
   le ponen del azul de la chispa, se sientan los tres y la fiesta sigue con ellos bailando mal. Es una parodia del miedo a las
   máquinas con robots propios (futuro/robots.js): nada de películas ajenas, ni sus figuras ni su música. El título hace un
   guiño a Florencia, el primer Renacimiento del viaje.
   Aquí vive lo de la pantalla y el reloj: las franjas de cine, el título, lo que se dice, los golpes, la cámara y el cielo.
   Quién camina por dónde lo pone epocas/epoca21.js. El reloj es el de la pared: el ×5 no apura la escena.
   La escena queda (S.escenaVista): los robots siguen en la fiesta, y tocarlos repite su pregunta.
   (El escena.js de al lado es otra cosa: la luz y la cámara de la hoja de bocetos de la Época 1.)
   ============================================================ */
import { chaya, serpentinas, bulla } from './fiesta.js';

/* cuándo pasa cada cosa, en segundos desde que empieza */
export const T = { rojo: 0.5, quietos: 2.0, camara: 2.4, titulo: 3.8, salen: 4.4, llegan: 15.0, pide: 16.4, abuela: 19.8, sientan: 22.4, baile: 24.4, fin: 29.0, cierre: 33.2 };
const DICHOS = { robot: '¿Me cuentas la del mamut?', abuela: 'Acomódate, que es larga.' };

let E = null, rojo = 0, tAntes = 0, repite = 0, dom = null, viaje = 0, tomada = false, ocultaDesde = 0;
const suave = k => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };
const quieto = () => typeof MOV_REDUCIDO !== 'undefined' && MOV_REDUCIDO;
const suena = () => typeof tono === 'function' && typeof ruido === 'function';
const chico = () => innerWidth <= 640;

export const tiempo = () => E ? (performance.now() - E.t0) / 1000 : -1;   // −1: no hay escena
export const vista = () => !!S.escenaVista;
export const cieloRojo = () => rojo;
export const disponible = () => S.era === 21 && !!S.ganadoFu && !!S.fiesta;

function armar() {
  if (dom) return dom;
  const raiz = document.createElement('div'); raiz.id = 'escena';
  raiz.innerHTML = '<div class="es-franja es-arriba"></div><div class="es-franja es-abajo"></div>' +
    '<div class="es-titulo es-abre" aria-hidden="true"><small>Una escena más</small><b>El segundo Renacimiento</b></div>' +
    '<div class="es-titulo es-fin" aria-hidden="true"><b>Fin</b><small>(por ahora)</small></div>' +
    '<div class="es-dicho es-robot" aria-hidden="true"></div><div class="es-dicho es-abuela" aria-hidden="true"></div>' +
    '<div class="es-voz" role="status" aria-live="polite"></div>' +
    '<button class="es-saltar" type="button">Saltar ›</button>';
  document.body.appendChild(raiz);
  const q = s => raiz.querySelector(s);
  dom = { raiz, abre: q('.es-abre'), fin: q('.es-fin'), robot: q('.es-robot'), abuela: q('.es-abuela'), voz: q('.es-voz') };
  dom.robot.textContent = DICHOS.robot; dom.abuela.textContent = DICHOS.abuela;
  q('.es-saltar').addEventListener('click', e => { e.stopPropagation(); terminar(); });
  document.getElementById('scene')?.addEventListener('pointerdown', () => { tomada = true; });   // quien mueve la cámara, la toma
  return dom;
}
const decir = txt => { if (dom) dom.voz.textContent = txt; };   // para quien escucha la pantalla en vez de mirarla

/* la cámara viaja a un punto del valle (como acercar() de fiesta.js); un viaje nuevo reemplaza al anterior. Con movimiento
   reducido no viaja: corta */
function camaraA(x, y, z1, ms, fy = 0.47) {
  if (typeof zoom === 'undefined' || typeof T2X === 'undefined' || tomada) return;
  const z0 = zoom, x0 = ox, y0 = oy, x1 = W / 2 - (x - y) * T2X * z1, y1 = H * fy - (x + y) * T2Y * z1, t0 = performance.now(), mio = ++viaje;
  if (quieto()) { zoom = z1; ox = x1; oy = y1; return; }
  const paso = now => {
    if (mio !== viaje || tomada) return;
    const e = suave((now - t0) / ms);
    zoom = z0 + (z1 - z0) * e; ox = x0 + (x1 - x0) * e; oy = y0 + (y1 - y0) * e;
    if (now - t0 < ms) requestAnimationFrame(paso);
  };
  requestAnimationFrame(paso);
}
const zEscena = () => chico() ? Math.min(1.12, innerWidth / 345) : Math.max(1.4, Math.min(2.1, innerHeight / 430));

/* los golpes: el paso de cada robot (más grave el más grande) y su vocecita cuando deja de dar miedo */
export function pisada(i) {
  if (!E || !suena()) return;
  tono(44 + i * 7, 0.22, 'sine', 0.15 - i * 0.03); ruido(0.07, 0.05, 0, 260);
  const lienzo = document.getElementById('mundo3d');
  if (lienzo && !quieto() && i === 0) { lienzo.style.transform = 'translateY(2px)'; setTimeout(() => { lienzo.style.transform = ''; }, 90); }
}
function pio(n = 2) { if (suena()) for (let k = 0; k < n; k++) tono([660, 990, 880][k % 3], 0.1, 'triangle', 0.05, k * 0.11); }

export function empezar() {
  if (E || !disponible()) return;
  armar(); tomada = false;
  E = { t0: performance.now(), hecho: {} };
  for (const id of ['gracias', 'carta']) { const v = document.getElementById(id); if (v) v.style.display = 'none'; }
  if (typeof cerrarSuperficies === 'function') cerrarSuperficies();
  document.body.classList.add('en-escena');
  dom.raiz.classList.add('on'); void dom.raiz.offsetWidth; dom.raiz.classList.add('cine');
  decir('Una escena más: El segundo Renacimiento. El cielo se pone rojo y la fiesta se detiene.');
}
export function terminar() {
  if (!E) return;
  E = null; viaje++;
  document.body.classList.remove('en-escena');
  dom.raiz.classList.remove('cine'); [dom.abre, dom.fin, dom.robot, dom.abuela].forEach(el => el.classList.remove('ve'));
  setTimeout(() => { if (!E && performance.now() >= repite) dom.raiz.classList.remove('on'); }, 900);
  if (!S.escenaVista) { S.escenaVista = true; if (typeof guardar === 'function') guardar(); }
  camaraA(6.3, 9.7, zEscena(), 1200);   // de vuelta a la fiesta, con los robots a la vista (saltada a la mitad, la cámara quedaba donde estuviera)
}

/* lo que se dice flota sobre quien lo dice: el punto del mundo, a su altura (en las unidades del mundo 3D). El globo se mide
   una vez, al aparecer: su texto no cambia */
function sobre(el, q, ve) {
  ve = !!(ve && q);
  if (ve !== el.classList.contains('ve')) { el.classList.toggle('ve', ve); if (ve) { el.style.transform = ''; el._w = el.offsetWidth || 180; el._h = el.offsetHeight || 40; } }
  if (!ve || typeof P !== 'function') return;
  const p = P(q.x, q.z, q.alto * 39.2 + 6), w = el._w;
  const x = Math.max(w / 2 + 8, Math.min(innerWidth - w / 2 - 8, p.x));
  el.style.transform = `translate(${(x - w / 2).toFixed(1)}px, ${(p.y - el._h - 12).toFixed(1)}px)`;
}

/* CADA CUADRO de la fiesta (lo llama epoca21): quién = { grande: { x, z, alto } o null, abuela: { x, z, alto } } en el mundo */
export function latir(quien) {
  const ahora = performance.now(), dt = Math.min(0.1, (ahora - (tAntes || ahora)) / 1000); tAntes = ahora;
  const ts = tiempo();
  const meta = ts < 0 ? 0 : ts < T.sientan ? suave((ts - T.rojo) / 2.6) : 1 - suave((ts - T.sientan) / 2.4);
  rojo += (meta - rojo) * Math.min(1, dt * 7); if (rojo < 0.004 && meta === 0) rojo = 0;
  window.__cieloRojo = rojo;
  if (ts < 0) {   // fuera de la escena solo queda la pregunta que repite el robot al tocarlo
    if (dom && repite) { sobre(dom.robot, quien.grande, ahora < repite); if (ahora >= repite) { repite = 0; dom.raiz.classList.remove('on'); } }
    return;
  }
  const una = (k, f, cuando = T[k]) => { if (ts >= cuando && !E.hecho[k]) { E.hecho[k] = true; f(); } };
  una('rojo', () => dom.abre.classList.add('ve'));
  una('quietos', () => { if (suena()) { tono(55, 2.6, 'sine', 0.1); tono(58.5, 2.6, 'sine', 0.07); } });
  una('camara', () => camaraA(5.6, 7.3, zEscena(), 1900));
  una('titulo', () => dom.abre.classList.remove('ve'));
  una('salen', () => decir('De la niebla del fondo bajan tres robots de ojos rojos.'));
  una('pide', () => { camaraA(4.8, 9.9, zEscena() * (chico() ? 1.25 : 1.22), 1500); pio(2); decir(`El más grande se asoma al patio, levanta la mano y dice: ${DICHOS.robot}`); });
  una('abuela', () => decir(`La Abuela responde: ${DICHOS.abuela}`));
  una('sientan', () => { pio(3); decir('Los ojos se les ponen azules y los tres se sientan a escuchar.'); });
  una('baile', () => { bulla(7); chaya(quieto() ? 50 : 180, 'lados'); if (!quieto()) serpentinas(8); camaraA(5.6, 8.6, zEscena(), 1700); decir('La fiesta sigue, con los robots bailando mal.'); });
  una('fin', () => { dom.fin.classList.add('ve'); decir('Fin, por ahora.'); });
  sobre(dom.robot, quien.grande, ts >= T.pide + 0.8 && ts < T.abuela + 0.3);
  sobre(dom.abuela, quien.abuela, ts >= T.abuela + 0.5 && ts < T.baile);
  if (ts >= T.cierre) terminar();
}

/* con la pestaña escondida la escena espera: al volver sigue donde iba (si no, todo lo pendiente pasaba en un solo cuadro) */
document.addEventListener('visibilitychange', () => {
  if (document.hidden) ocultaDesde = performance.now();
  else if (ocultaDesde) { if (E) E.t0 += performance.now() - ocultaDesde; ocultaDesde = 0; }
});
document.addEventListener('keydown', e => { if (E && e.key === 'Escape') { e.preventDefault(); terminar(); } });

/* tocar un robot en la fiesta repite su pregunta; mientras dura la escena, los toques del mundo no abren nada (la ficha quedaba
   escondida bajo las franjas y la Abuela abría el agradecimiento debajo de la escena) */
export function repetir() { if (E) return; armar(); dom.raiz.classList.add('on'); repite = performance.now() + 3200; pio(2); decir(`El robot pregunta: ${DICHOS.robot}`); }
if (typeof window.mostrarFicha === 'function') {
  const ficha0 = window.mostrarFicha;
  window.mostrarFicha = function (p) {
    if (E) return;
    if (p && p.ficha && p.ficha.k === 'robot') { repetir(); return; }
    return ficha0.apply(this, arguments);
  };
}
document.getElementById('b-gracias-escena')?.addEventListener('click', empezar);
if (new URLSearchParams(location.search).has('lab')) window.__escena = { empezar, terminar, tiempo, T };   // QA del laboratorio
