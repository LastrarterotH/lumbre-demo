/* LAS IDEAS NO SE DESLIZAN (2026-12-02). Los medallones de "Las Ideas" se suman época tras época (21 en la fiesta) y ya no cabían:
   en el escritorio la columna se salía por abajo o los medallones quedaban de 28 px; en el celular la fila se deslizaba con el dedo, y
   la regla del proyecto es que nada se desliza. Ahora la columna (o la fila del celular) muestra solo los que caben a tamaño cómodo
   (escritorio: de 46 px a un mínimo de 40; celular: el tamaño de siempre) y los demás se juntan en un último medallón "+N", que abre
   "Los pensadores": la tarjeta con todas las caras.
   QUÉ QUEDA A LA VISTA: el orden de la columna es el de la llegada (el de las épocas), así que se respeta; de él se guardan, en este
   orden de prioridad, los que esperan ser recibidos (el aro dorado que late), el de la ficha abierta, el pensador de la época en curso
   y después los llegados más recientes. Los escondidos son los más antiguos. Si alguno escondido espera ser recibido, el "+N" late
   igual que él y en la tarjeta se ve cuál es.
   Solo existe bajo body.ui-3d: el 2D (juego/index.html) no carga este módulo. El CSS vive en el <style> de jugar.html. */

const ORDEN = ['abuela', 'enheduanna', 'ptahhotep', 'socrates', 'hipatia', 'quintiliano', 'hunayn', 'zhuxi', 'abelardo', 'vittorino', 'neza', 'comenio', 'rousseau', 'owen', 'sarmiento', 'tagore', 'isaacs', 'freireAn', 'papert', 'resnick', 'bloom', 'dewey', 'skinner', 'freire'];   // el mismo de 16-interfaz.js
// la época de cada pensador (la que pide su idea para seguir viaje, 16-interfaz.js: puedeInvestigar); Dewey, Skinner y Freire son de la escuela de 1920
const EPOCA_DE = { abuela: 1, enheduanna: 2, ptahhotep: 3, socrates: 4, hipatia: 5, quintiliano: 14, hunayn: 6, zhuxi: 15, abelardo: 8, vittorino: 16, neza: 7, comenio: 9, rousseau: 17, owen: 18, sarmiento: 10, tagore: 11, isaacs: 12, freireAn: 13, papert: 19, resnick: 20, bloom: 21 };
const DE_LA_EPOCA = Object.fromEntries(Object.entries(EPOCA_DE).map(([k, e]) => [e, k]));
const MIN_ESC = 40, MAX_ESC = 46;   // el medallón del escritorio (sin el aro)

const nombreDe = k => (PENSADORES[k] ? PENSADORES[k].nombre : k).replace(/^[^\p{L}]+/u, '');   // sin el emoji del comienzo
function lugarDe(k) {   // [lugar, años]: el lugar de su época y sus años (la Abuela no tiene años: "la primera maestra")
  const PN = PENSADORES[k], e = EPOCA_DE[k];
  let lugar = e && typeof lugarEpoca === 'function' ? lugarEpoca(e) : '';
  if (lugar) lugar = lugar.charAt(0).toUpperCase() + lugar.slice(1);
  const anios = PN ? PN.años.split(' · ')[0] : '';
  return [lugar, /\d/.test(anios) ? anios : ''];
}
const visible = e => !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden';

export function crearIdeas3D() {
  const fila = document.getElementById('ideas-fila'), ide = document.getElementById('ideas');
  if (!fila || !ide) return { cuadro() {} };
  const wrapDe = k => { const m = document.getElementById('med-' + k); return m && m.parentElement; };

  /* ---- el "+N": el último medallón de la columna ---- */
  const mas = document.createElement('button');
  mas.type = 'button'; mas.id = 'ideas-mas'; mas.className = 'medallon medallon-mas';
  mas.setAttribute('aria-haspopup', 'dialog'); mas.style.display = 'none';
  fila.appendChild(mas);
  mas.addEventListener('click', e => { e.stopPropagation(); abrir(); });

  /* ---- la tarjeta "Los pensadores" ---- */
  const raiz = document.createElement('div');
  raiz.id = 'pensadores'; raiz.lang = 'es'; raiz.style.display = 'none';
  raiz.setAttribute('role', 'dialog'); raiz.setAttribute('aria-modal', 'true'); raiz.setAttribute('aria-labelledby', 'pz-titulo');
  raiz.innerHTML = '<div class="pz-caja"><div class="pz-cab"><h2 id="pz-titulo">Los pensadores</h2>'
    + '<button type="button" class="pz-cerrar" aria-label="Cerrar Los pensadores">✕</button></div><div class="pz-grilla"></div></div>';
  document.body.appendChild(raiz);
  const caja = raiz.querySelector('.pz-caja'), grilla = raiz.querySelector('.pz-grilla');
  raiz.querySelector('.pz-cerrar').addEventListener('click', () => cerrar());
  raiz.addEventListener('pointerdown', e => { if (e.target === raiz) { e.preventDefault(); cerrar(); } });   // tocar fuera de la tarjeta la cierra
  raiz.addEventListener('click', e => {
    if (e.target === raiz) return;
    const b = e.target.closest && e.target.closest('button.pz-cara'); if (!b) return;
    const m = document.getElementById('med-' + b.dataset.k);
    cerrar();
    if (m) m.click();   // exactamente lo que hace su medallón: recibirlo si espera, o abrir su ficha
  });
  let abierta = false;
  function teclas(e) {
    if (!abierta) return;
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); cerrar(); return; }
    if (e.key === 'Tab') {   // el foco no sale de la tarjeta
      const t = [...raiz.querySelectorAll('button')].filter(b => b.offsetParent);
      if (!t.length) return;
      const i = t.indexOf(document.activeElement), j = i < 0 ? 0 : (i + (e.shiftKey ? -1 : 1) + t.length) % t.length;
      e.preventDefault(); e.stopPropagation(); t[j].focus();
    }
  }
  document.addEventListener('keydown', teclas, true);
  document.addEventListener('focusin', e => { if (abierta && !raiz.contains(e.target)) raiz.querySelector('.pz-cerrar').focus({ preventScroll: true }); });

  function abrir() {
    const lista = ORDEN.filter(k => estadoPensador(k));
    grilla.innerHTML = '';
    for (const k of lista) {
      const est = estadoPensador(k), b = document.createElement('button');
      b.type = 'button'; b.className = 'pz-cara' + (est === 1 ? ' pendiente' : ' adoptado'); b.dataset.k = k;
      const abiertoK = typeof panelActivo !== 'undefined' && panelActivo && panelActivo.tipo === 'pensador' && panelActivo.k === k;
      if (abiertoK) b.classList.add('abierto');
      const nom = nombreDe(k), [lugar, anios] = lugarDe(k), sub = [lugar, anios].filter(Boolean).join(' · ');
      b.setAttribute('aria-label', `${nom}${sub ? ', ' + sub : ''}${est === 1 ? ': te espera, tócalo para recibirlo' : ': su idea ya es tuya'}`);
      const cv = document.createElement('canvas'); cv.width = 92; cv.height = 92; cv.setAttribute('aria-hidden', 'true');
      const orig = document.querySelector('#med-' + k + ' canvas');
      if (orig) cv.getContext('2d').drawImage(orig, 0, 0, 92, 92);
      const cara = document.createElement('span'); cara.className = 'pz-medallon'; cara.appendChild(cv);
      b.appendChild(cara);
      b.insertAdjacentHTML('beforeend', `<span class="pz-txt"><span class="pz-nom">${nom}</span>`
        + (sub ? `<span class="pz-sub${lugar && anios ? ' con-lugar' : ''}">${lugar ? `<span class="pz-lugar">${lugar}</span>` : ''}${lugar && anios ? '<span class="pz-punto"> · </span>' : ''}${anios ? `<span class="pz-anios">${anios}</span>` : ''}</span>` : '')
        + (est === 1 ? '<span class="pz-aviso">te espera</span>' : '') + '</span>');
      grilla.appendChild(b);
    }
    raiz.style.display = 'flex'; abierta = true;
    mas.setAttribute('aria-expanded', 'true');
    encajar();
    raiz.querySelector('.pz-cerrar').focus({ preventScroll: true });
  }
  function cerrar(sinFoco) {
    if (!abierta) return;
    abierta = false; raiz.style.display = 'none';
    mas.setAttribute('aria-expanded', 'false');
    if (!sinFoco && mas.style.display !== 'none') mas.focus({ preventScroll: true });
  }
  /* la tarjeta entera dentro de la ventana, sin desplazamiento. Se prueban las dos celdas (de pie: la cara sobre el nombre; de lado: la cara
     junto al nombre, que en el celular deja caras más grandes) con cada número de columnas, y la cara baja hasta que todo cabe sin que
     ningún texto se salga; gana la que deja la cara más grande. Si aun así la cara queda chica (celular de lado con 22), la celda dice
     solo el lugar, sin los años (que siguen en el nombre accesible del botón) */
  function encajar() {
    const n = grilla.children.length; if (!n) return;
    const W = Math.min(innerWidth - 20, 900), H = innerHeight - 20, pad = 24, hueco = 4;
    const probar = (c) => {
      grilla.classList.toggle('lado', c.lado); grilla.classList.toggle('breve', c.breve);
      grilla.style.setProperty('--pz-cols', c.cols); grilla.style.setProperty('--pz-cara', c.cara + 'px');
      caja.style.width = c.ancho + 'px';
      const alto = caja.offsetHeight;
      const sale = [...grilla.querySelectorAll('.pz-nom, .pz-sub, .pz-txt, .pz-cara')].some(e => e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 1);
      return { alto, sale };
    };
    const buscar = breve => {
      let mejor = null;
      for (const lado of [false, true]) {
        for (let cols = 1; cols <= n; cols++) {
          const filas = Math.ceil(n / cols), cw = (W - pad - (cols - 1) * hueco) / cols;
          if (cw < (lado ? 140 : 72)) break;
          const ancho = Math.min(W, Math.round(cols * Math.min(cw, lado ? 230 : 132) + (cols - 1) * hueco + pad));
          let cara = Math.min(64, Math.floor(lado ? cw * 0.34 : cw - 14));
          for (let i = 0; i < 10 && cara >= 24; i++) {
            if (mejor && cara <= mejor.cara) break;   // ya hay una mejor: no vale la pena seguir bajando
            const c = { lado, breve, cols, cara, ancho }, r = probar(c);
            if (r.alto <= H && !r.sale) { mejor = c; break; }
            cara -= Math.max(2, Math.ceil((r.alto - H) / filas));
          }
        }
      }
      return mejor;
    };
    let mejor = buscar(false);
    if (!mejor || mejor.cara < 34) { const b = buscar(true); if (b && (!mejor || b.cara > mejor.cara + 4)) mejor = b; }
    probar(mejor || { lado: true, breve: true, cols: 2, cara: 24, ancho: W });
  }
  addEventListener('resize', () => { if (abierta) encajar(); });

  /* ---- el reparto: cuántos caben y cuáles se ven ---- */
  let firma = '', cuenta = 0;
  function repartir() {
    const lista = ORDEN.filter(k => estadoPensador(k));
    for (const k of ORDEN) { const w = wrapDe(k); if (w) w.classList.remove('recogido', 'abre-arriba'); }
    mas.style.display = 'none';
    const escritorio = innerWidth >= 641 && innerHeight >= 521;
    if (!lista.length || !visible(ide)) { if (!escritorio) fila.style.removeProperty('--md'); if (abierta && !lista.length) cerrar(true); return; }
    if (innerHeight <= 520 && innerWidth >= 641) {   // celular de lado: la columna empieza bajo el texto del objetivo, que a veces ocupa dos líneas
      const pr = document.getElementById('progreso'); let abajo = 0;
      if (visible(pr)) { const rg = document.createRange(); rg.selectNodeContents(pr); for (const q of rg.getClientRects()) abajo = Math.max(abajo, q.bottom); }
      ide.style.setProperty('--techo-ideas', Math.ceil(abajo + 9) + 'px');
    } else ide.style.removeProperty('--techo-ideas');
    const cs = getComputedStyle(fila), enFila = cs.flexDirection.startsWith('row');
    const hueco = parseFloat(enFila ? cs.columnGap : cs.rowGap) || 6;
    const m0 = document.getElementById('med-' + lista[0]), borde = m0.offsetHeight - m0.clientHeight;
    const r = fila.getBoundingClientRect();
    // hasta dónde llega: el borde de la ventana, el ancho que le deja el rincón (celular) y lo que haya en su camino (el dock, el rincón)
    let fin = enFila ? innerWidth - 10 : innerHeight - 14;
    if (enFila) { const mw = parseFloat(getComputedStyle(ide).maxWidth); if (mw > 0) fin = Math.min(fin, ide.getBoundingClientRect().left + mw); }
    const lado0 = escritorio ? MIN_ESC + borde : m0.offsetHeight;
    for (const id of ['dock', 'dev']) {
      const e = document.getElementById(id); if (!visible(e)) continue;
      const q = e.getBoundingClientRect(); if (!q.width) continue;
      if (enFila) { if (q.top < r.top + lado0 && q.bottom > r.top && q.left > r.left) fin = Math.min(fin, q.left - 8); }
      else if (q.left < r.left + lado0 && q.right > r.left && q.top > r.top) fin = Math.min(fin, q.top - 8);
    }
    const libre = fin - (enFila ? r.left : r.top), n = lista.length;
    let cabe;
    if (escritorio) {
      const md = Math.floor((libre - (n - 1) * hueco) / n) - borde;
      if (md >= MIN_ESC) { fila.style.setProperty('--md', Math.min(MAX_ESC, md) + 'px'); cabe = n; }
      else { fila.style.setProperty('--md', MIN_ESC + 'px'); cabe = Math.max(1, Math.floor((libre + hueco) / (MIN_ESC + borde + hueco))); }
    } else { fila.style.removeProperty('--md'); cabe = Math.max(1, Math.floor((libre + hueco) / (m0.offsetHeight + hueco))); }
    let vistos = lista;
    if (n > cabe) {
      const lugares = Math.max(1, cabe - 1), elegidos = new Set();
      const sumar = k => { if (k && elegidos.size < lugares && lista.includes(k)) elegidos.add(k); };
      lista.filter(k => estadoPensador(k) === 1).forEach(sumar);
      if (typeof panelActivo !== 'undefined' && panelActivo && panelActivo.tipo === 'pensador') sumar(panelActivo.k);
      sumar(DE_LA_EPOCA[S.era]);
      for (let i = lista.length - 1; i >= 0 && elegidos.size < lugares; i--) sumar(lista[i]);
      vistos = lista.filter(k => elegidos.has(k));
      const fuera = lista.filter(k => !elegidos.has(k));
      for (const k of fuera) wrapDe(k).classList.add('recogido');
      const esperan = fuera.filter(k => estadoPensador(k) === 1);
      mas.textContent = '+' + fuera.length;
      mas.classList.toggle('pendiente', esperan.length > 0);
      const txt = `Los pensadores: ver a los ${n}; ${fuera.length} no caben aquí` + (esperan.length ? `, y ${esperan.length === 1 ? nombreDe(esperan[0]) + ' te espera' : esperan.length + ' te esperan'}` : '');
      mas.setAttribute('aria-label', txt); mas.title = txt;
      mas.style.display = '';
    }
    // la ficha flotante del pasar por encima (escritorio) se abre hacia arriba desde el sexto medallón A LA VISTA, como antes con todos
    if (escritorio) vistos.forEach((k, i) => { if (i >= 5) wrapDe(k).classList.add('abre-arriba'); });
  }
  return {
    cuadro() {
      if (abierta && (document.body.classList.contains('en-escena') || ['carta', 'gracias', 'visita', 'victoria', 'portada'].some(id => { const e = document.getElementById(id); return e && e.style.display && e.style.display !== 'none'; }))) cerrar(true);
      const pa = typeof panelActivo !== 'undefined' && panelActivo && panelActivo.tipo === 'pensador' ? panelActivo.k : '';
      const f = ORDEN.map(k => estadoPensador(k)).join('') + '|' + pa + '|' + S.era + '|' + innerWidth + 'x' + innerHeight + '|' + (ide.style.display || '');
      if (f !== firma || ++cuenta % 30 === 0) { firma = f; repartir(); }
    }
  };
}
