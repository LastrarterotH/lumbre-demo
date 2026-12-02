/* LA CINTA DEL VIAJE DE LA PORTADA (2026-12-01). Script clásico: jugar.html lo carga después de 16-interfaz.js y antes de
   20-main.js, que abre la portada al cargar, así que la cinta ya está armada cuando la portada se ve (los módulos del mundo
   todavía no han llegado). Una estación por época de ORDEN_EPOCAS sobre una línea que va de la brasa del fogón a la chispa
   de la IA; los nombres salen de NOMBRES_EPOCA (16-interfaz, la misma fuente del era-chip). Avanza sola cada 1,8 s mientras
   la portada está abierta; el cursor, un toque o el dedo que arrastra eligen la estación más cercana y el avance espera un
   rato. Con movimiento reducido no avanza: dice el viaje en una frase hasta que alguien toca. */
(function () {
  const cinta = document.getElementById('pt-cinta'), rotulo = document.getElementById('pt-rotulo'), portada = document.getElementById('portada');
  if (!cinta || !rotulo || !portada || typeof ORDEN_EPOCAS === 'undefined') return;
  const ids = ORDEN_EPOCAS.slice(), n = ids.length, ult = n - 1;
  const PASO = 1800, PAUSA = 7000;
  // los colores de la línea, los mismos del CSS (.pt-linea): la brasa del fogón, el crepúsculo, la chispa de la IA (futuro/monumentos.js)
  const TRAMOS = [[0, [240, 106, 28]], [0.5, [200, 103, 154]], [1, [63, 157, 255]]];
  const colorEn = f => { let k = 0; while (k < TRAMOS.length - 2 && f > TRAMOS[k + 1][0]) k++;
    const [fa, a] = TRAMOS[k], [fb, b] = TRAMOS[k + 1], t = (f - fa) / (fb - fa);
    return `rgb(${a.map((v, j) => Math.round(v + (b[j] - v) * t)).join(',')})`; };
  const LLAMA = '<svg viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="pt-llama-g" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#e8541a"/><stop offset="1" stop-color="#ffb14a"/></linearGradient></defs><path fill="url(#pt-llama-g)" d="M12.6 1.6c.5 3.4 2.6 5.3 4.4 7.4 1.6 1.9 2.8 3.8 2.8 6.4A7.8 7.8 0 0 1 12 23a7.8 7.8 0 0 1-7.8-7.6c0-2.9 1.5-5 3.2-6.4-.1 1.9.5 3.4 1.9 4.2-.4-4.4 1.2-8.6 3.3-11.6z"/><path fill="#ffe2a0" d="M12.2 13c1.6 1.6 3 3 3 5a3.2 3.2 0 0 1-6.4 0c0-1.5.8-2.5 1.7-3.2.1.8.4 1.3 1 1.6-.2-1.3 0-2.4.7-3.4z"/></svg>';
  const CHISPA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#4aa8ff" d="M12 .8c.7 6.2 4.1 9.9 10.4 11.2-6.3 1.3-9.7 5-10.4 11.2C11.3 17 7.9 13.3 1.6 12 7.9 10.7 11.3 7 12 .8z"/><path fill="#d6f0ff" d="M12 7.2c.4 2.5 1.8 4 4.4 4.8-2.6.8-4 2.3-4.4 4.8-.4-2.5-1.8-4-4.4-4.8 2.6-.8 4-2.3 4.4-4.8z"/></svg>';
  // la cinta: la línea y una estación por época
  const linea = document.createElement('div'); linea.className = 'pt-linea'; cinta.appendChild(linea);
  const estaciones = ids.map((id, i) => {
    const e = document.createElement('span'), f = ult ? i / ult : 0;
    e.className = 'pt-est' + (i === 0 ? ' pt-llama' : i === ult ? ' pt-chispa' : '');
    e.style.left = `calc(var(--pt-borde) + (100% - 2 * var(--pt-borde)) * ${f.toFixed(4)})`;
    e.style.setProperty('--c', colorEn(f));
    if (i === 0) e.innerHTML = LLAMA; else if (i === ult) e.innerHTML = CHISPA;
    cinta.appendChild(e); return e;
  });
  // el viaje entero en una frase, para quien no ve la cinta
  const lugar = id => (typeof lugarEpoca === 'function' ? lugarEpoca(id) : '').replace(/, (\d{4})$/, ' en $1');
  const palabras = typeof epocasEnPalabras === 'function' ? epocasEnPalabras(n) : String(n);
  const lugares = ids.map(lugar).filter(Boolean);
  cinta.setAttribute('aria-label', `El viaje en ${palabras} épocas: ${lugares.slice(0, -1).join(', ')} y ${lugares[lugares.length - 1]}.`);
  const frase = `${palabras.charAt(0).toUpperCase() + palabras.slice(1)} épocas, del fogón paleolítico al valle de hoy`;
  // el rótulo de una estación: «Época 4 · El ágora · Atenas»
  const rotuloDe = i => { const id = ids[i], nm = typeof NOMBRES_EPOCA !== 'undefined' && NOMBRES_EPOCA[id];
    return nm ? `<span class="pt-num">Época ${typeof numEpoca === 'function' ? numEpoca(id) : i + 1}</span><b>${nm[0]}</b><span class="pt-lug">${lugar(id)}</span>`
              : `<span class="pt-num">Época ${i + 1}</span>`; };
  let sel = -2, pausaHasta = 0, reloj = null, tocada = false;
  const quieto = () => (typeof MOV_REDUCIDO !== 'undefined' && MOV_REDUCIDO) || !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  function elegir(i) {
    if (i === sel) return;
    if (sel >= 0) estaciones[sel].classList.remove('pt-sel');   // (sel empieza en -2: así la frase de -1 también se escribe la primera vez)
    sel = i;
    if (i < 0) { rotulo.innerHTML = `<span class="pt-frase">${frase}</span>`; return; }
    estaciones[i].classList.add('pt-sel');
    rotulo.innerHTML = rotuloDe(i);
    if (!quieto()) { rotulo.classList.remove('pt-entra'); void rotulo.offsetWidth; rotulo.classList.add('pt-entra'); }
  }
  const abierta = () => portada.style.display === 'flex';
  function empezar() {
    tocada = false; pausaHasta = 0;
    elegir(quieto() ? -1 : 0);
    clearInterval(reloj); reloj = null;
    if (!quieto()) reloj = setInterval(() => {
      if (!abierta()) { clearInterval(reloj); reloj = null; return; }
      if (performance.now() < pausaHasta) return;
      elegir((sel + 1) % n);
    }, PASO);
  }
  // el cursor, el toque y el dedo que arrastra: la estación más cercana
  function cercana(ev) {
    const r = cinta.getBoundingClientRect(), b = parseFloat(getComputedStyle(cinta).getPropertyValue('--pt-borde')) || 14;
    const f = (ev.clientX - r.left - b) / Math.max(1, r.width - 2 * b);
    return Math.max(0, Math.min(ult, Math.round(f * ult)));
  }
  function mano(ev) { tocada = true; pausaHasta = performance.now() + PAUSA; elegir(cercana(ev)); }
  cinta.addEventListener('pointerdown', ev => { try { cinta.setPointerCapture(ev.pointerId); } catch (e) {} mano(ev); });
  cinta.addEventListener('pointermove', ev => { if (ev.pointerType === 'mouse' || ev.buttons || cinta.hasPointerCapture(ev.pointerId)) mano(ev); });
  cinta.addEventListener('pointerleave', () => { pausaHasta = performance.now() + PASO; });
  // se arma ya (la portada puede estar abriéndose) y vuelve a empezar cada vez que la portada se abre
  elegir(quieto() ? -1 : 0);
  let estaba = abierta();
  if (estaba) empezar();
  new MutationObserver(() => { const ahora = abierta(); if (ahora && !estaba) empezar(); if (!ahora && reloj) { clearInterval(reloj); reloj = null; } estaba = ahora; })
    .observe(portada, { attributes: true, attributeFilter: ['style'] });
  window.__portada = { elegir, get sel() { return sel; }, get tocada() { return tocada; }, n };   // para el QA
})();
