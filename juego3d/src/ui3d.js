/* ============================================================
   ui3d
   La interfaz de Lumbre 3D: la del 2D (el vidrio de hoy), con cuatro cambios sutiles que eligió el
   usuario el 2026-09-28 tras comparar tres pieles («las otras saturan; me quedo con la de hoy»):
   1. CARAS 3D: la consejera y las fichas de las personas muestran su retrato, hecho con sus modelos.
   2. RÓTULOS QUE SE TOCAN: los que declara cada época (en la 1: «échale leña», «cosechar», «enviar la
      partida de caza» y la barra de la caza) son chips de vidrio anclados al mundo (en el celular, tocar un botón es más fácil que atinarle
      a un leño). Tocarlos toca por ti lo que señalan: el 2D decide qué pasa.
   3. AVISOS A UN LADO: en escritorio, en la columna izquierda; en el celular, uno a la vez. Se cierran
      tocándolos. (Esto vive en el CSS de jugar.html.)
   4. LO RECOGIDO VUELA a su contador, que salta al recibirlo.
   Todo lo demás (emojis, «+N», libritos, anillos, señales) queda como en el 2D.
   ============================================================ */
import * as THREE from 'three';
import { crearPersona } from './actores.js';
import { crearMamut } from './mamut.js';
import * as MO from './modelos.js';
import { crearIdeas3D } from './ideas3d.js';

/* ---------- el estudio de retratos: un renderer chico que hornea caras a imagen ---------- */
function crearEstudio(K) {
  const R = 128, lienzo = document.createElement('canvas'); lienzo.width = lienzo.height = R;
  const rr = new THREE.WebGLRenderer({ canvas: lienzo, alpha: true, antialias: true, preserveDrawingBuffer: true });
  rr.setPixelRatio(1); rr.setSize(R, R, false); rr.setClearColor(0x000000, 0);
  const esc = new THREE.Scene();
  esc.add(new THREE.HemisphereLight('#fff6e8', '#8a7a60', 1.3));
  const sol = new THREE.DirectionalLight('#fff3dc', 3.0); sol.position.set(-2, 5, 4); esc.add(sol);
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, -50, 50);
  cam.position.set(1, 0.55, 1.6).normalize().multiplyScalar(10); cam.lookAt(0, 0, 0); cam.updateMatrixWorld();
  const v = new THREE.Vector3(), caja = new THREE.Box3(), t3 = new THREE.Box3(), cache = new Map();
  const hornear = (obj, recorte) => {
    esc.add(obj); obj.updateMatrixWorld(true);
    caja.makeEmpty();
    obj.traverse(o => { if (!o.isMesh || o.userData.tinta || o.material?.visible === false) return; if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); caja.union(t3.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld)); });
    if (recorte) caja.min.y += (caja.max.y - caja.min.y) * recorte;
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (let i = 0; i < 8; i++) { v.set(i & 1 ? caja.max.x : caja.min.x, i & 2 ? caja.max.y : caja.min.y, i & 4 ? caja.max.z : caja.min.z).applyMatrix4(cam.matrixWorldInverse); x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); }
    const lado = Math.max(x1 - x0, y1 - y0) * 1.12, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    Object.assign(cam, { left: cx - lado / 2, right: cx + lado / 2, top: cy + lado / 2, bottom: cy - lado / 2 }); cam.updateProjectionMatrix();
    rr.render(esc, cam);
    esc.remove(obj);
    return lienzo.toDataURL('image/png');
  };
  return {
    /* el busto de una persona (sus mismas opciones de crearPersona): la cara, de cerca */
    retrato(op) {
      const clave = JSON.stringify(op);
      if (!cache.has(clave)) { const p = crearPersona(K, op); p.anim(0, { pose: 'quieto', instantaneo: true }); cache.set(clave, hornear(p.obj, 0.6)); }
      return cache.get(clave);
    },
    mamut() {
      if (!cache.has('mamut')) { const m = crearMamut(K); m.anim(0, false); cache.set('mamut', hornear(m.obj, 0.35)); }
      return cache.get('mamut');
    },
  };
}

export function crearUI3D({ K, escena, cam, vivo, activa = true }) {
  if (!activa) return null;
  document.body.classList.add('ui-3d');
  const estudio = crearEstudio(K);
  const capa = new THREE.Group(); capa.userData.vivo = true; escena.add(capa);
  const ahora = () => performance.now();

  /* ---- 1. las caras: la consejera habla con la cara de quien firma (la época declara sus caras; sin ella,
     queda el busto 2D del motor) ---- */
  const cara = document.createElement('img'); cara.className = 'cara3d'; cara.alt = '';
  const lienzoCara = document.getElementById('consejo-cara'); lienzoCara?.parentNode.insertBefore(cara, lienzoCara);
  let firma = null;
  function consejera() {
    const f = (document.getElementById('consejo-firma')?.textContent || '').toLowerCase();
    if (f === firma) return; firma = f;
    const op = vivo.caraDe(f);
    document.getElementById('consejo')?.classList.toggle('con-cara3d', !!op);
    if (op) cara.src = estudio.retrato(op);
  }
  /* ---- …y las fichas: si lo tocado es una persona (o el mamut), su retrato en lugar del emoji ---- */
  const ficha = document.getElementById('ficha');
  function vestirFicha() {
    const hueco = ficha.querySelector('.cab .emoji');
    if (!hueco || hueco.dataset.cara === fichaActiva) return;
    const op = vivo.retratos.get(fichaActiva);
    const src = op ? estudio.retrato(op) : fichaActiva === 'mamut' ? estudio.mamut() : null;
    if (!src) return;
    hueco.dataset.cara = fichaActiva; hueco.classList.add('con-cara');
    hueco.innerHTML = `<img class="cara3d-ficha" alt="" src="${src}">`;
  }
  new MutationObserver(vestirFicha).observe(ficha, { childList: true });

  /* ---- 2. los rótulos: chips de vidrio anclados al mundo, que se tocan ---- */
  const anclas = document.createElement('div'); anclas.id = 'anclas'; document.body.appendChild(anclas);
  const botones = {};
  /* El botón toca por ti lo que señala, en el MISMO punto al que apunta golpeaPersona del 2D: a 15·zoom sobre
     el pie de una cosa, o en el centro de una superficie. (QA: con 12 px fijos, en el celular, con su zoom
     chico, «cosechar» caía fuera de la parcela y no cosechaba.) */
  const tocarEn = (x, y) => {
    const q = P(x, y), c = document.getElementById('scene');
    const t = GENTE_CLIC.filter(g => esAccion(g.ficha) || g.ficha.k === 'mamut').sort((a, b) => Math.hypot(a.x - q.x, a.y - q.y) - Math.hypot(b.x - q.x, b.y - q.y))[0];
    const bx = t ? t.x : q.x, by = t ? (t.area ? t.y - (t.area.dy || 0) * zoom : t.y - 15 * zoom) : q.y - 15 * zoom;
    const r = c.getBoundingClientRect();
    const ev = tipo => c.dispatchEvent(new PointerEvent(tipo, { pointerId: 91, pointerType: 'mouse', clientX: bx + r.left, clientY: by + r.top, bubbles: true, isPrimary: true }));
    ev('pointerdown'); ev('pointerup');
  };
  function ancla(id, visible, x, y, z, html, clase, alTocar) {
    let b = botones[id];
    if (!visible) { if (b) b.el.style.display = 'none'; return; }
    if (!b) {
      const el = document.createElement(alTocar ? 'button' : 'div'); el.className = 'ancla ' + clase;
      if (alTocar) el.addEventListener('click', e => { e.stopPropagation(); if (performance.now() - sinClicRotulo < 700) return; if (b.alTocar) b.alTocar(); });
      anclas.appendChild(el); b = botones[id] = { el, html: '' };
    }
    b.alTocar = alTocar;
    if (b.html !== html) { b.el.innerHTML = html; b.html = html; }
    const p = P(x, y, z);
    b.el.style.display = ''; b.x = p.x; b.y = p.y; b.wx = x; b.wy = y; b.visto = true; b.prio = alTocar ? 0 : 1;
  }
  /* LOS RÓTULOS DE ACCIÓN MANDAN (partida a mano de París 1889: el rótulo de la Normal abrió 6 de 9 veces): un toque en el lienzo a menos de
     14 px de un rótulo de acción visible es del rótulo, no de quien pase por detrás; y mientras el puntero anda cerca de uno o hubo un toque
     hace poco, la cámara no viaja sola a un momento clave (el rótulo se movía bajo el dedo) */
  /* Y SI LA CÁMARA VIAJA SOLA (un momento clave, la consejera en el celular) los blancos se mueven bajo el dedo (cuarta partida a mano): el
     primer toque en el lienzo DETIENE el viaje y se resuelve con la cámara quieta, y vale también donde estuvo el rótulo en el último medio
     segundo (lo que el ojo alcanzó a ver). El «puntero cerca» solo cuenta con ratón: el dedo no se queda flotando */
  let punteroXY = null, toqueReciente = 0;
  const enCaja = (r, x, y, m) => x > r[0] - m && x < r[2] + m && y > r[1] - m && y < r[3] + m;
  const rotuloEn = (x, y, m) => { const ya = performance.now(); for (const b of Object.values(botones)) { if (!b.alTocar || !b.el.classList.contains('accion')) continue; const vis = b.el.style.display !== 'none' && b.el.offsetParent; if (vis) { const r = b.el.getBoundingClientRect(); if (enCaja([r.left, r.top, r.right, r.bottom], x, y, m)) return b; } if ((b.hist || []).some(h => ya - h.t < 500 && enCaja(h.r, x, y, m))) return b; } return null; };
  document.addEventListener('pointermove', e => { punteroXY = e.pointerType === 'mouse' ? [e.clientX, e.clientY] : null; }, { passive: true });
  let sinClicRotulo = 0;
  document.addEventListener('pointerdown', e => {
    toqueReciente = performance.now();
    // lo que se recoge (colectible) queda bajo el botón del rótulo: el dedo cae sobre el botón, no sobre el lienzo, y abría la siembra. Se recoge y se salta ese clic (sexta partida a mano)
    if (e.isPrimary && e.target && e.target.closest && e.target.closest('.ancla.accion') && typeof golpeaPersona === 'function') { const g = golpeaPersona(e.clientX, e.clientY, e.pointerType !== 'mouse'); if (g && g.ficha && g.ficha.k === 'colectible') { recogerColectible(g.ficha.node); sinClicRotulo = performance.now(); e.preventDefault(); return; } } punteroXY = e.pointerType === 'mouse' ? [e.clientX, e.clientY] : null;
    if (!(e.target && e.target.id === 'scene' && e.isPrimary)) return;
    if (e.pointerId === 91 || reenviando) return;     // el toque que el propio rótulo fabrica (tocarEn) no vuelve al rótulo: sin esto, se llamaba a sí mismo sin fin
    const b = rotuloEn(e.clientX, e.clientY, 14); if (!b) return;
    { const g = typeof golpeaPersona === 'function' && golpeaPersona(e.clientX, e.clientY, e.pointerType !== 'mouse'); if (g && g.ficha && g.ficha.k === 'colectible') return; }   // lo que se recoge (una luz, un cuaderno) junto a un rótulo se sigue pudiendo recoger: el lienzo solo llega aquí si el dedo no está sobre el rótulo mismo (quinta partida a mano)   // un toque al mundo lejos de un rótulo no corta el momento clave (regla del 2026-10-22)
    if (momento) { const sm = (performance.now() - momento.t0) / 1000; if (sm < 1.1 || sm > 1.1 + momento.quieto) momento = null; }   // a mitad de un viaje automático (ida o vuelta), la cámara se detiene donde está: el rótulo no se mueve bajo el dedo
    e.stopImmediatePropagation(); e.preventDefault();
    toqueRot = { b, id: e.pointerId, x: e.clientX, y: e.clientY, tipo: e.pointerType };   // se resuelve al soltar: si fue un toque, es del rótulo; si fue un arrastre, es de la cámara
  }, { capture: true });
  /* el rótulo solo se queda con un TOQUE (revisión final de París 1889): si el dedo se mueve, era un arrastre de la cámara que empezó junto
     a un rótulo, y se le devuelve al lienzo su pointerdown para que la cámara se mueva como siempre */
  let toqueRot = null, reenviando = false;
  document.addEventListener('pointermove', e => {
    if (!toqueRot || e.pointerId !== toqueRot.id) return;
    if (Math.hypot(e.clientX - toqueRot.x, e.clientY - toqueRot.y) < (toqueRot.tipo === 'mouse' ? 5 : 12)) return;
    const q = toqueRot; toqueRot = null; reenviando = true;
    try { document.getElementById('scene').dispatchEvent(new PointerEvent('pointerdown', { pointerId: q.id, pointerType: q.tipo, clientX: q.x, clientY: q.y, bubbles: true, isPrimary: true, button: 0, buttons: 1 })); } finally { reenviando = false; }
  }, { capture: true });
  document.addEventListener('pointerup', e => {
    if (!toqueRot || e.pointerId !== toqueRot.id) return;
    const q = toqueRot; toqueRot = null; e.stopImmediatePropagation(); q.b.alTocar();
  }, { capture: true });
  document.addEventListener('pointercancel', e => { if (toqueRot && e.pointerId === toqueRot.id) toqueRot = null; }, { capture: true });
  const rotuloQuieto = () => performance.now() - toqueReciente < 1200 || (punteroXY && !!rotuloEn(punteroXY[0], punteroXY[1], 80));
  function acomodar() {                               // los rótulos no se pisan: lo que choca, sube
    const puestos = [];
    const g = consejoG && consejoG.x != null ? consejoG : null, cerca = b => g ? Math.hypot(b.wx - g.x, b.wy - g.y) < 1.2 ? 0 : 1 : 0;   // lo que señala la consejera, primero
    // lo que nadie declaró en este cuadro es de una época que ya se fue (un rótulo de Alejandría quedaba colgado en la
    // siguiente época, en su último lugar): se esconde
    // y suelta su acción: la función nace dentro de la época que la declaró y, guardada aquí, retenía su motor y su mundo
    // entero después del cruce (~25 MB por época; QA entero, 2026-10-03). Si vuelve a declararse, ancla() la repone.
    for (const b of Object.values(botones)) if (!b.visto) { b.el.style.display = 'none'; b.alTocar = null; }
    const lista = Object.values(botones).filter(b => b.visto).sort((a, b) => a.prio - b.prio || cerca(a) - cerca(b) || b.y - a.y);
    // F5 del QA general: en Sumer llegaban a apilarse cuatro en el celular y uno quedó sin poder tocarse. Ahora, en el
    // celular, dos a la vez (los de más al frente); y en toda pantalla se retira el que el apilado aleja de lo suyo o sube
    // sobre la barra de arriba. Lo retirado sigue a mano: tocar la cosa en el mundo hace lo mismo que su rótulo.
    const chico = W < 700, tope = chico ? 2 : 4, techo = chico ? 175 : 70;
    let mostrados = 0;
    const ide = !chico && document.getElementById('ideas'), ri = ide && ide.offsetParent ? ide.getBoundingClientRect() : null;   // en el escritorio, la columna de «Las ideas» tampoco se pisa
    for (const b of lista) {
      const w = b.el.offsetWidth || 80, h = b.el.offsetHeight || 26;
      let x0 = Math.max(6, Math.min(W - w - 6, b.x - w / 2)), y1 = b.y, y0 = y1 - h;   // nunca cortado por el borde
      if (ri && x0 < ri.right + 6 && y1 > ri.top && y0 < ri.bottom) x0 = ri.right + 6;
      for (let n = 0; n < 8; n++) {
        const choca = puestos.find(q => x0 < q.x1 + 4 && x0 + w > q.x0 - 4 && y0 < q.y1 + 3 && y1 > q.y0 - 3);
        if (!choca) break;
        y1 = choca.y0 - 4; y0 = y1 - h;
      }
      if (mostrados >= tope || b.y - y1 > h * 2.5 || y0 < techo) { b.el.style.display = 'none'; continue; }
      mostrados++;
      puestos.push({ x0, x1: x0 + w, y0, y1 });
      b.el.style.transform = `translate(${x0.toFixed(1)}px, ${y0.toFixed(1)}px)`;
      if (b.alTocar) { const ya = performance.now(); b.hist = (b.hist || []).filter(h => ya - h.t < 500); b.hist.push({ t: ya, r: [x0, y0, x0 + w, y0 + h] }); }
    }
    for (const b of Object.values(botones)) b.visto = false;
  }
  function rotulos(t) {                               // los de la época en curso (su módulo en epocas/ los declara)
    /* con la época ya cerrada (su flag ganadoXx) los rótulos de ACCIÓN dejan de llamar: «las escuelas · 16 listos» en Roma o los tres botones
       apilados del zoco de Bagdad seguían pidiendo después de la victoria (validación 2026-11-15). Lo tocado en el mundo sigue haciendo lo mismo.
       El fogón (época 1) queda fuera: ahí el fuego y la cosecha siguen pidiendo hasta cruzar. */
    const A = S.era !== 1 && typeof ARCO_EPOCAS !== 'undefined' ? ARCO_EPOCAS.find(x => x.era === S.era) : null, cerrada = !!(A && S[A.flag]);
    vivo.rotulos(cerrada ? (id, visible, ...r) => ancla(id, visible && r[4] !== 'accion', ...r) : ancla, t, tocarEn);
    acomodar();
  }

  /* ---- 4. lo recogido vuela a su contador ---- */
  /* El destino es un punto del RAYO de la cámara que pasa por el contador (a 2,5 de altura): cualquier punto
     de ese rayo cae en pantalla justo sobre el contador. */
  const vuelos = [], rc = new THREE.Raycaster(), plano = new THREE.Plane(new THREE.Vector3(0, 1, 0), -2.5), ndc = new THREE.Vector2(), punto = new THREE.Vector3();
  const aMundo = (sx, sy) => { ndc.set(sx / window.innerWidth * 2 - 1, -(sy / window.innerHeight) * 2 + 1); rc.setFromCamera(ndc, cam); return rc.ray.intersectPlane(plano, punto) ? punto.clone() : null; };
  const recoger0 = window.recogerColectible;
  window.recogerColectible = function (node) {
    const destino = node.mat ? document.querySelector(`#mats [data-mat="${node.mat.k}"]`) : document.getElementById('r-apr');
    const o = node.mat ? MO.modeloMaterial(K, node.mat.k) : MO.chispa(K);
    o.position.set(node.x, 0.2, node.y); capa.add(o);
    vuelos.push({ o, t0: ahora(), x0: node.x, z0: node.y, destino });
    return recoger0(node);
  };
  function volar() {
    const n = ahora();
    for (let i = vuelos.length - 1; i >= 0; i--) {
      const V = vuelos[i], k = Math.min(1, (n - V.t0) / 650), e = k * k * (3 - 2 * k);
      let tx = V.x0, ty = 3, tz = V.z0;
      if (V.destino && V.destino.offsetParent) { const r = V.destino.getBoundingClientRect(); const w = aMundo(r.left + r.width / 2, r.top + r.height / 2); if (w) { tx = w.x; ty = w.y; tz = w.z; } }
      V.o.position.set(V.x0 + (tx - V.x0) * e, 0.2 + (ty - 0.2) * e + Math.sin(e * Math.PI) * 0.8, V.z0 + (tz - V.z0) * e);
      V.o.scale.setScalar(1.5 - e * 0.9); V.o.rotation.y = e * 6;
      if (k >= 1) { capa.remove(V.o); vuelos.splice(i, 1); if (V.destino) { V.destino.classList.remove('golpe'); void V.destino.offsetWidth; V.destino.classList.add('golpe'); } }
    }
  }

  /* ---- 3. los avisos: se cierran tocándolos. En el celular vertical caben en UNA línea: el primer toque los
     abre enteros (y les da tiempo de lectura), el segundo los cierra. El toast() del motor se reemplaza por uno
     igual que además sabe alargar su vida. ---- */
  const telefono = () => W <= 640 && H > W;
  /* LOS AVISOS LLEGAN DE A UNO, EN TODAS LAS ÉPOCAS (lista de cotejo A5: al encender el fuego llegaban tres juntos; Yverdon, 2026-10-22; y,
     pedido de Luis, también en las demás): cada aviso se lee entero antes de que venga el siguiente, y el siguiente reemplaza al
     anterior. Esperan en una COLA corta: lo idéntico se junta, y si hay más de COLA_MAX en espera se descarta el más viejo que no sea
     «un momento» (opc.solo: el ángel de Leonardo). Lo que esperaba turno en otra época ya no se dice. */
  const COLA_MAX = 4, cola = [];
  let ultimoAviso = 0, huecoAviso = 0, eraAviso = S.era, tCola = null, avisoAbierto = null;
  const frote = (html) => /^(🪵|🌒)/.test(html) && S.fuegoDescubierto;   // lo del frote no llega con el fuego ya encendido
  function bombear() {
    clearTimeout(tCola); tCola = null;
    if (eraAviso !== S.era) { eraAviso = S.era; ultimoAviso = 0; huecoAviso = 0; }   // la época nueva no espera el turno de la vieja
    while (cola.length) {
      const q = cola[0];
      if (q.era !== S.era || frote(q.html)) { cola.shift(); continue; }
      const leyendo = avisoAbierto && avisoAbierto.isConnected && avisoAbierto.classList.contains('abierta') ? avisoAbierto.fin() - performance.now() : 0;   // el que se abrió con el dedo para leerlo entero no se reemplaza mientras dura
      const espera = Math.max(ultimoAviso + huecoAviso - performance.now(), leyendo);
      if (espera > 30) { tCola = setTimeout(bombear, Math.min(espera, 1000)); return; }
      cola.shift(); avisoAbierto = mostrarAviso(q.html, q.ms);
      ultimoAviso = performance.now();
      const lee = 3200 + q.html.replace(/<[^>]+>/g, '').length * 28;   // lo que tarda en leerse
      /* UN AVISO DE HITO NO SE PISA (partida a mano de Montevideo, 2026-12-01: el cierre de las escuelas quedó tapado por el presupuesto):
         los «momentos» (opc.solo) y los largos (16 s, como el cierre) tienen al menos 10 s antes del que sigue */
      huecoAviso = q.opc && q.opc.solo ? Math.max(q.opc.solo, 10000) : q.ms >= 10000 ? Math.max(10000, Math.min(q.ms, lee, 16000)) : Math.min(q.ms, lee, 9000);
    }
  }
  window.toast = function (html, ms = 6000, opc) {
    const era = S.era, igual = cola.find(q => q.html === html && q.era === era);
    if (igual) igual.ms = Math.max(igual.ms, ms);
    else {
      cola.push({ html, ms, opc, era });
      while (cola.length > COLA_MAX) { const k = cola.findIndex(q => !(q.opc && q.opc.solo)); cola.splice(k < 0 ? 0 : k, 1); }
    }
    bombear();
  };
  function mostrarAviso(html, ms) {
    const cont = document.getElementById('toasts');
    // el mismo aviso dos veces seguidas (dos trimestres en un tirón del reloj: «el erario de Saturno…» repetido) no se duplica: dura más
    const igual = [...cont.children].find(x => x.__html === html && x.style.opacity !== '0');
    if (igual) { igual.alargar?.(ms); return igual; }
    [...cont.children].forEach(x => x.remove());   // uno a la vez: el anterior se va al instante (con el fundido se alcanzaban a ver dos juntos)
    const d = document.createElement('div');
    d.className = 'toast'; d.innerHTML = html; d.__html = html; d.__era = S.era; cont.prepend(d);
    while (cont.children.length > 3) cont.lastChild.remove();
    let fin = performance.now() + ms;
    d.alargar = extra => { fin = Math.max(fin, performance.now() + extra); };
    d.fin = () => fin;
    const vigilar = () => {
      if (!d.isConnected) return;
      const falta = S.era !== d.__era ? 0 : fin - performance.now();   // al cruzar de época, lo que quedaba en pantalla de la anterior se va (jugando como Luis, 2026-10-22: «Didáctica Magna…» llegaba a Yverdon)
      if (falta > 0) { setTimeout(vigilar, Math.min(falta + 20, 1000)); return; }
      d.style.opacity = '0'; setTimeout(() => d.remove(), 700);
    };
    setTimeout(vigilar, ms);
    return d;
  };
  document.getElementById('toasts')?.addEventListener('click', e => {
    const d = e.target.closest('.toast'); if (!d) return;
    if (telefono() && !d.classList.contains('abierta') && d.scrollWidth > d.clientWidth + 2) { d.classList.add('abierta'); d.alargar?.(Math.max(8000, d.textContent.length * 55)); return; }
    d.style.opacity = '0'; setTimeout(() => d.remove(), 300);
  });

  /* ---- 5. el celular vertical: la cámara abre CERCA de lo que pasa (el valle entero cabe, pero a 0,35 la gente es
     de hormiga) y, si nadie la está moviendo, sigue a la consejera cuando señala algo fuera de la vista. ⌂ alterna
     entre el valle entero y de cerca. Los controles del rincón se recogen arriba a la derecha (×1 ×5 ⋯). ---- */
  const encuadrar0 = window.encuadrar;
  let vista = 'cerca', ultimo = { W: 0, H: 0 };
  const focoEra = () => S.era === 1 ? { x: 6.9, y: 10.2 } : S.era === 2 ? { x: 9.4, y: 8.2 } : S.era === 3 ? { x: 9.6, y: 8.2 } : { x: 10, y: 10 };   // el fogón; en Sumer, el patio de la edubba; en Egipto, la puerta de la Casa de la Vida
  let eraRecien = false;                               // recién cruzada: la consejera aún habla de la época vieja
  const foco = () => !eraRecien && consejoG && consejoG.x != null ? consejoG : focoEra();
  function encuadrarCerca() {
    encuadrar0();                                  // el completo del motor: zoom, centro y la banda libre
    if (!telefono()) return;
    const r = reservaHud(), f = foco(), cons = document.getElementById('consejo');
    const piso = cons && cons.offsetParent && cons.offsetHeight ? cons.getBoundingClientRect().top : H - r.bottom - 84;   // la consejera también tapa
    const cy = (r.top + piso) / 2;
    zoom = Math.min(0.78, fitZoom() * 1.75);
    ox = W / 2 - (f.x - f.y) * T2X * zoom; oy = cy - (f.x + f.y) * T2Y * zoom + 14 * zoom;
    clampCam();
  }
  window.encuadrar = function () {
    // en el celular, la barra del navegador que aparece y se esconde cambia el alto: eso no es un encuadre nuevo
    // (salvo que haya cambiado la época: el mundo es otro y se encuadra de nuevo)
    if (telefono() && ultimo.W === W && Math.abs(ultimo.H - H) < 160 && ultimo.era === S.era) { oy += (H - ultimo.H) / 2; ultimo.H = H; return; }
    eraRecien = ultimo.era !== undefined && ultimo.era !== S.era;
    ultimo = { W, H, era: S.era };
    if (vista === 'cerca') encuadrarCerca(); else encuadrar0();
  };
  document.getElementById('b-home')?.addEventListener('click', () => {   // el motor ya encuadró el valle entero
    if (!telefono()) return;
    if (vista === 'cerca') vista = 'todo'; else { vista = 'cerca'; encuadrarCerca(); }
  });
  let tocoCamara = 0, gVisto = '';
  const lienzo = document.getElementById('scene');
  /* «tomar la cámara» es arrastrarla o rodar la rueda, no tocar el mundo: con un simple toque (recoger una luz, tocar a alguien) el
     momento clave se perdía, porque el toque contaba como mover la cámara (las tres lenguas no se veían, 2026-10-22) */
  const dedo = new Map();
  lienzo.addEventListener('wheel', () => { tocoCamara = performance.now(); }, { passive: true });
  lienzo.addEventListener('pointerdown', e => { dedo.set(e.pointerId, [e.clientX, e.clientY]); if (dedo.size > 1) tocoCamara = performance.now(); }, { passive: true });
  lienzo.addEventListener('pointermove', e => { const o = dedo.get(e.pointerId); if (o && Math.hypot(e.clientX - o[0], e.clientY - o[1]) > 8) tocoCamara = performance.now(); }, { passive: true });
  for (const ev of ['pointerup', 'pointercancel']) lienzo.addEventListener(ev, e => { dedo.delete(e.pointerId); }, { passive: true });
  for (const ev of ['pointerup', 'pointercancel']) window.addEventListener(ev, e => { dedo.delete(e.pointerId); }, { passive: true });   // soltado fuera del lienzo (sobre una ficha): si no, el próximo movimiento del ratón contaba como arrastrar la cámara y cortaba el acercamiento
  /* LA CÁMARA DEL CELULAR NO SE VA SOLA BAJO EL DEDO (partida a mano de Conwy, 2026-12-01: el toque a la sala cayó en el vacío): con
     una ventana o un panel abierto, durante 4 s después de cerrarlo y mientras haya un dedo abajo, nada la mueve por su cuenta */
  let superficieAntes = false, cierreSuperficie = 0;
  const superficie = () => { const g = document.getElementById('gracias');
    return (typeof hayModal === 'function' && hayModal()) || (typeof enPausa === 'function' && enPausa()) || (typeof panelActivo !== 'undefined' && !!panelActivo) || !!(g && typeof visible === 'function' && visible(g)); };
  function vigilarSuperficie() {   // cada cuadro: cuándo se cerró la última ventana o panel
    const abierta = superficie();
    if (superficieAntes && !abierta) cierreSuperficie = performance.now();
    superficieAntes = abierta;
  }
  const calmaCel = () => !superficieAntes && dedo.size === 0 && performance.now() - cierreSuperficie >= 4000;
  function seguirConsejera() {
    if (!telefono() || vista !== 'cerca' || camTween || arrastrando || momento) return;   // con un momento clave en pantalla (la mesa del secreto), la consejera no se lleva la cámara
    if (!calmaCel()) return;
    const gg = consejoG; if (!gg || gg.x == null) return;
    const clave = gg.x.toFixed(1) + ',' + gg.y.toFixed(1);
    if (clave === gVisto || performance.now() - tocoCamara < 10000) return;
    gVisto = clave;
    const q = P(gg.x, gg.y), r = reservaHud();
    if (q.x < 36 || q.x > W - 36 || q.y < r.top + 30 || q.y > H - r.bottom - 40) viajarA({ x: gg.x, y: gg.y });
  }
  { // el rincón recogido: ×1 ×5 a la vista, el resto tras ⋯
    const dev = document.getElementById('dev'), mas = document.createElement('button');
    mas.id = 'b-mas'; mas.textContent = '⋯'; mas.title = 'Más controles: la portada, el encuadre, el sonido y la partida.';
    mas.addEventListener('click', () => dev.classList.toggle('abierto'));
    dev.addEventListener('click', e => { const bt = e.target.closest('button'); if (bt && bt !== mas && !bt.dataset.warp && bt.id !== 'b-reset') dev.classList.remove('abierto'); });   // elegido, se recoge (reiniciar pide el segundo toque ahí mismo)
    dev.appendChild(mas);
    /* el glosario de los botones del rincón (19-render) se abría ENCIMA del rincón, que en el celular vive arriba: tapaba el título de la época y la
       línea de progreso (partida a mano de París 1889). Aquí, en el celular, se abre debajo del rincón, sobre el mundo */
    dev.querySelectorAll('button').forEach(b => b.addEventListener('pointerenter', () => { const h = document.getElementById('hudinfo'), r = dev.getBoundingClientRect(); if (W < 700 && h && h.style.display === 'block' && r.top < H / 2) h.style.top = (r.bottom + 8) + 'px'; }));
    document.addEventListener('pointerdown', e => { if (!dev.contains(e.target)) dev.classList.remove('abierto'); });
  }
  /* ---- 6. LOS MOMENTOS CLAVE SE MIRAN DE CERCA (D5 del QA completo): en el escritorio la cámara abre el valle entero y
     el fuego, la caza, las historias de la Abuela, la aldea que nace y la llegada a otra época se veían chicos. Cuando
     pasa uno, si nadie movió la cámara hace poco, se acerca unos segundos y vuelve sola. Con movimiento reducido, quieta;
     en el celular ya está cerca y la consejera la guía. ---- */
  let previo = null, momento = null, pendiente = null;
  const marcas = () => ({ fuego: !!S.fuegoDescubierto, caza: !!S.cazaOn, historia: S.abuelaCap || 0, edad: S.edad, era: S.era, angel: !!S.vioAngel, maquetaNl: S.era === 18 && window.__focoNl ? window.__focoNl.t : 0, maquetaEx: S.era === 10 && window.__focoEx ? window.__focoEx.t : 0, lenguas: S.era === 17 && S.lenguasYv && S.tiempoJuego - S.lenguasYv.t >= -1 && S.tiempoJuego - S.lenguasYv.t < 25 ? S.lenguasYv.t : 0 });
  const suave = k => k * k * (3 - 2 * k);
  function vigilarMomentos() {
    const m = marcas();
    if (!previo) { previo = m; return; }
    let donde = null;
    if (m.era !== previo.era) donde = focoEra();
    else if (m.fuego && !previo.fuego) donde = focoEra();
    else if (m.edad > previo.edad) donde = focoEra();
    else if (m.historia > previo.historia) donde = { x: LUGAR_PENSADOR.abuela[0], y: LUGAR_PENSADOR.abuela[1] };
    else if (m.caza && !previo.caza) donde = { x: MAMUT_HOME.x, y: MAMUT_HOME.y };
    else if (m.angel && !previo.angel && m.era === 16) donde = { x: ANCLA_BOTTEGA_FL.x, y: ANCLA_BOTTEGA_FL.y, quieto: 6.5 };   // el ángel de Leonardo: era solo un aviso entre otros (jugando como Luis)
    else if (m.maquetaNl && m.maquetaNl !== previo.maquetaNl && m.era === 18 && window.__focoNl) donde = { x: window.__focoNl.x, y: window.__focoNl.y, quieto: 6, mientras: window.__focoNl.mientras || null, zoom: window.__focoNl.zoom || null, forzar: !!window.__focoNl.mientras };   // New Lanark: el molino abierto o la sala de párvulos, de cerca (epoca18 los publica al abrirse)
    else if (m.maquetaEx && m.maquetaEx !== previo.maquetaEx && m.era === 10 && window.__focoEx) donde = { x: window.__focoEx.x, y: window.__focoEx.y, quieto: window.__focoEx.quieto || 6, mientras: window.__focoEx.mientras || null, zoom: window.__focoEx.zoom || null, forzar: !!(window.__focoEx.mientras || window.__focoEx.forzar) };   // París 1889: el Palacio abierto o la mesa del secreto, de cerca (epoca10)
    else if (m.lenguas && m.lenguas !== previo.lenguas && m.era === 17) donde = { x: (typeof CASTILLO_YV !== 'undefined' ? CASTILLO_YV.x : 5.2) + 0.5, y: (typeof CASTILLO_YV !== 'undefined' ? CASTILLO_YV.y : 6.3) + 0.2, quieto: 9 };   // el momento de las tres lenguas: la cámara al patio abierto del castillo
    previo = m;
    if (donde) pendiente = { donde, era: S.era, hasta: performance.now() + 9000 };   // si ahora no se puede (la cámara en movimiento, otro momento), se reintenta unos segundos: antes se perdía
    if (!pendiente) return;
    if (pendiente.era !== S.era || performance.now() > pendiente.hasta) { pendiente = null; return; }
    if ((telefono() || (typeof MOV_REDUCIDO !== 'undefined' && MOV_REDUCIDO)) && !pendiente.donde.forzar) {   // el celular ya está cerca: solo se viaja si lo que pasa queda fuera de la vista
      if (telefono() && !calmaCel()) return;   // se reintenta mientras dura la espera del momento (pendiente.hasta)
      const q = P(pendiente.donde.x, pendiente.donde.y), r = reservaHud();
      if (telefono() && !camTween && !arrastrando && (q.x < 36 || q.x > W - 36 || q.y < r.top + 30 || q.y > H - r.bottom - 40) && performance.now() - tocoCamara >= 4000) viajarA({ x: pendiente.donde.x, y: pendiente.donde.y });
      pendiente = null; return;
    }
    if (momento || camTween || arrastrando || performance.now() - tocoCamara < 4000 || rotuloQuieto()) return;
    donde = pendiente.donde; pendiente = null;
    const z1 = donde.zoom ? Math.max(zoom, donde.zoom * (telefono() ? 0.8 : 1)) : Math.min(zoom * 1.9, 2.2);
    momento = { t0: performance.now(), desde: { ox, oy, zoom }, hacia: { zoom: z1, ox: W / 2 - (donde.x - donde.y) * T2X * z1, oy: H * 0.5 - (donde.x + donde.y) * T2Y * z1 + 14 * z1 }, toque0: tocoCamara, quieto: donde.quieto || 3.6, mientras: donde.mientras };
  }
  function pasoMomento() {
    if (!momento) return;
    if (tocoCamara !== momento.toque0) { momento = null; return; }   // la persona tomó la cámara: se queda donde la deja
    const ida = 1.1, vuelta = 1.1;
    if (momento.mientras && momento.mientras()) momento.t0 = Math.max(momento.t0, performance.now() - ida * 1000);   // se queda cerca mientras siga abierto lo que se mira (la sala de noche de New Lanark): no vuelve a mitad de la búsqueda
    else if (momento.mientras) { momento.quieto = Math.min(momento.quieto, Math.max(0, (performance.now() - momento.t0) / 1000 - ida)); momento.mientras = null; }   // se cerró: vuelve ya
    const s = (performance.now() - momento.t0) / 1000, quieto = momento.quieto;
    const e = s < ida ? suave(s / ida) : s < ida + quieto ? 1 : s < ida + quieto + vuelta ? 1 - suave((s - ida - quieto) / vuelta) : 0;
    const a = momento.desde, b = momento.hacia;
    zoom = a.zoom + (b.zoom - a.zoom) * e; ox = a.ox + (b.ox - a.ox) * e; oy = a.oy + (b.oy - a.oy) * e;
    if (s >= ida + quieto + vuelta) { zoom = a.zoom; ox = a.ox; oy = a.oy; momento = null; }
  }

  encuadrar(); renderHUD();

  /* la columna de las Ideas (y la fila del celular) siempre cabe sin desplazarse: muestra los que caben a tamaño cómodo y junta los
     demás en un "+N" que abre "Los pensadores" (ideas3d.js, 2026-12-02) */
  /* LOS AVISOS NO TAPAN EL BOTÓN DE ACCIÓN: «llega Louis» caía sobre «la lección · N niños esperan» (Yverdon). Si el aviso en pantalla pisa un
     rótulo de acción, baja justo debajo de él (con la propiedad `translate`, que no pisa el transform del contenedor). Con una ventana
     abierta el aviso ya queda debajo de ella (z-index 90 contra 118). */
  function esquivarAvisos() {
    const cont = document.getElementById('avisos'), t = cont && cont.querySelector('.toast'); if (!cont) return;
    if (!t) { cont.style.translate = ''; return; }
    cont.style.translate = '';
    const r = t.getBoundingClientRect(); let abajo = 0;
    for (const b of Object.values(botones)) {
      if (!b.visto && b.el.style.display === 'none') continue;
      if (b.el.style.display === 'none' || !b.el.classList.contains('accion')) continue;
      const q = b.el.getBoundingClientRect();
      if (q.width && r.left < q.right + 4 && r.right > q.left - 4 && r.top < q.bottom + 4 && r.bottom > q.top - 4) abajo = Math.max(abajo, q.bottom + 8 - r.top);
    }
    if (abajo > 0) cont.style.translate = `0 ${Math.round(Math.min(abajo, innerHeight - r.bottom - 150 > 0 ? abajo : 0))}px`;
  }
  let cuentaAv = 0;
  const ideas = crearIdeas3D();
  const ajustarIdeas = () => ideas.cuadro();
  /* EN EL CELULAR, UN AVISO A LA VEZ (tercera partida a mano de París 1889: el glosario del ritmo, la alerta del polvo y un aviso se apilaban
     sobre el mundo): manda lo último que se tocó (el glosario), después el aviso de la cola, después la alerta fija del polvo (que la consejera
     también dice). Y EL DOCK EN DOS FILAS COMO MÁXIMO: si se parte en tres, los chips que no tienen el foco muestran solo su icono */
  const estiloCel = document.createElement('style');
  estiloCel.textContent = 'body.ui-3d #dock.apretado .chip:not(.atencion) .nom { display: none; } body.ui-3d #alerta-valle.espera { display: none !important; }';
  document.head.appendChild(estiloCel);
  let cuentaCel = 0;
  function unoALaVez() {
    const hi = document.getElementById('hudinfo'), av = document.getElementById('avisos'), al = document.getElementById('alerta-valle'), ts = document.getElementById('toasts');
    if (!av || !al) return;
    const glosa = telefono() && hi && hi.style.display === 'block' && hi.style.opacity !== '0', aviso = telefono() && ts && [...ts.children].some(x => x.style.opacity !== '0');
    av.style.visibility = glosa ? 'hidden' : '';
    al.classList.toggle('espera', !!aviso);
    if (++cuentaCel % 20) return;
    const d = document.getElementById('dock'); if (!d) return;
    d.classList.remove('apretado'); if (!telefono()) return;
    const filas = new Set([...d.children].filter(c => c.offsetParent).map(c => c.offsetTop)).size;
    if (filas > 2) d.classList.add('apretado');
  }
  return { cuadro(t) { vigilarSuperficie(); unoALaVez(); ajustarIdeas(); rotulos(t); if (++cuentaAv % 6 === 0) esquivarAvisos(); volar(); consejera(); seguirConsejera(); vigilarMomentos(); pasoMomento(); } };
}
