/* ============================================================
   16-interfaz
   La interfaz: toasts, el dock y sus chips, los paneles, las visitas de pensadores y renderHUD.
   ============================================================ */
const $ = id => document.getElementById(id);
const UNIDADES_NUM = ['', ' K', ' M', ' B', ' T', ' Qa', ' Qi'];
function fmt(n) { // notación idle: 12.345 se lee 12,3 K
  n = Math.floor(n);
  if (n < 10000) return n.toLocaleString('es');
  let u = 0, v = n;
  while (v >= 1000 && u < UNIDADES_NUM.length - 1) { v /= 1000; u++; }
  const dec = v >= 100 ? 0 : v >= 10 ? 1 : 2;
  return v.toLocaleString('es', { minimumFractionDigits: dec, maximumFractionDigits: dec }) + UNIDADES_NUM[u];
}
const fmt1 = n => n >= 10000 ? fmt(n) : (Math.round(n * 10) / 10).toLocaleString('es', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
/* LA MEDIDA DE LA ÉPOCA (2026-10-20; el usuario eligió la opción A de juego3d/bocetos/cifras.html): el saber 📖 va de 3.000 en el
   fogón a 1,5e21 en el futuro, y escrito entero pedía «B», «T», «Qa» y «Qi», que ningún jugador entendía. Cada época lo escribe
   a su escala: una potencia de diez tal que el saber más barato de formar de la época quede entre 10 y 99 (el fogón, a su
   tamaño; Florencia, en unidades de 1e16). La economía no cambia: solo cómo se escribe. Todo lo que muestre saber usa fmtS
   (o fmtS1, la tasa); los recursos 🏺, las personas y el renombre siguen con fmt. */
const ESCALA_SABER = {};
function escalaSaber(era = S.era) {
  if (ESCALA_SABER[era] == null) {
    const f = BALANCE.tecnologias.filter(T => (T.era || 11) === era && T.formCosto > 0).map(T => T.formCosto);
    ESCALA_SABER[era] = f.length ? Math.pow(10, Math.max(0, Math.floor(Math.log10(Math.min(...f))) - 1)) : 1;
  }
  return ESCALA_SABER[era];
}
const fmtS = (n, era) => fmt(n / escalaSaber(era));
const fmtS1 = (n, era) => fmt1(n / escalaSaber(era));
function angosto() { return innerWidth <= 640 && innerHeight > innerWidth; } // el celular vertical
function toast(html, ms = 6000) {
  const d = document.createElement('div');
  d.className = 'toast'; d.innerHTML = html;
  $('toasts').prepend(d);
  while ($('toasts').children.length > 3) $('toasts').lastChild.remove();
  setTimeout(() => { d.style.opacity = '0'; setTimeout(() => d.remove(), 700); }, ms);
}
/* --- el dock: chips compactos; el detalle vive en un panel único --- */
/* LA FICHA ÚNICA (2026-08-01): todo lo que describe a un saber vive en su entrada de
   BALANCE.tecnologias (icono, corto, género, material, escena, fuente, subhist). Estas tablas son
   DERIVADAS: no se editan; se edita la ficha del saber en 01-balance. */
const ICONOS = BALANCE.tecnologias.map(T => T.icono);
const GENERO_TEC = Object.fromEntries(BALANCE.tecnologias.map(T => [T.id, T.genero]));
const pron = id => ({ m: 'lo', f: 'la', mp: 'los', fp: 'las' })[GENERO_TEC[id] || 'f'];
const CORTOS = BALANCE.tecnologias.map(T => T.corto);
/* el globo del chip se abre al MOVER el cursor encima (o al tocarlo), no porque un modal que se cierra lo deje debajo del cursor:
   el mouseenter que dispara el cierre de un modal no viene precedido por un movimiento */
let ultimoMovCursor = 0;
document.addEventListener('pointermove', () => { ultimoMovCursor = performance.now(); }, { passive: true });
function cursorSeMovio() { return performance.now() - ultimoMovCursor < 300; }
let panelActivo = null; // {tipo:'tec', i} | {tipo:'inv'} | {tipo:'dewey'}

function chipNuevo(id, html) {
  const c = document.createElement('div');
  c.className = 'chip'; c.id = id; c.innerHTML = html;
  return c;
}
function togglePanel(sel) {
  if (hayModal()) return;                    // con un modal arriba, el dock no decide nada
  panelActivo = (JSON.stringify(panelActivo) === JSON.stringify(sel)) ? null : sel;
  if (panelActivo) ocultarFicha();           // la ficha persigue al personaje y aterrizaba sobre el botón de gasto
  renderHUD();
}
let dockLock = 0; // hasta cuándo el dock ignora clics (se arma al recomponerse bajo el cursor)
const DEDO_DOCK = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
function construirTienda() {
  const dock = $('dock');
  dock.addEventListener('click', e => {
    if (performance.now() < dockLock) { e.stopPropagation(); e.preventDefault(); return; }
    const ch = e.target && e.target.closest ? e.target.closest('.chip') : null;   // protección invisible: un chip que acaba de moverse (o de aparecer) no recibe el toque ~350 ms
    if (ch && ch.__movido && performance.now() - ch.__movido < (DEDO_DOCK ? 650 : 350)) { e.stopPropagation(); e.preventDefault(); }   // con el dedo, más: la mano tarda más en llegar (partidas a mano del 2026-12-01)
  }, true);
  const cfu = chipNuevo('chip-varas', `🪵 Frotar las varas<span class="mini"><i></i></span>`); // ojo: 'chip-fuego' es del aparato del museo
  cfu.addEventListener('click', frotarVaras);
  dock.appendChild(cfu);
  BALANCE.tecnologias.forEach((T, i) => {
    const c = chipNuevo('chip-' + T.id, `<span class="dot"></span>${ICONOS[i]} <span class="nom">${CORTOS[i]}</span><span class="pips" style="display:none"><i></i><i></i><i></i></span><span class="mini" style="display:none"><i></i></span>`);
    c.title = T.nombre; // el nombre sigue disponible aunque el trofeo esté plegado
    c.addEventListener('click', () => togglePanel({ tipo: 'tec', i }));
    dock.appendChild(c);
  });
  const cpv = chipNuevo('chip-porvenir', `<span id="porvenir-txt"></span>`); // el dock muestra solo el presente: lo no comprado se revela de a uno
  cpv.classList.add('apagado'); cpv.title = 'nuevos saberes se revelarán a su tiempo';
  dock.appendChild(cpv);
  for (const k of ['abuela', 'enheduanna', 'ptahhotep', 'socrates', 'hipatia', 'quintiliano', 'hunayn', 'zhuxi', 'abelardo', 'vittorino', 'neza', 'comenio', 'rousseau', 'owen', 'sarmiento', 'tagore', 'isaacs', 'freireAn', 'papert', 'resnick', 'bloom', 'dewey', 'skinner', 'freire']) {
    const wrap = document.createElement('div');
    wrap.className = 'medallon-wrap'; wrap.style.display = 'none';
    const m = document.createElement('div');
    m.className = 'medallon'; m.id = 'med-' + k;
    const cv2 = document.createElement('canvas');
    cv2.width = 92; cv2.height = 92;
    m.appendChild(cv2);
    drawBusto(cv2.getContext('2d'), k);
    m.addEventListener('click', () => {
      if (estadoPensador(k) === 1) abrirVisita(k);
      else togglePanel({ tipo: 'pensador', k });
    });
    wrap.appendChild(m);
    const PN = PENSADORES[k];
    const tj = document.createElement('div');
    tj.className = 'tarjeta-pensador';
    tj.innerHTML = `<h4>${PN.nombre.replace('🎩 ', '')} <span class="años">(${PN.años})</span></h4>
      <div class="cita">«${PN.cita}»</div>
      <div class="bio">${PN.bio}</div>
      <div class="bio" style="margin-top:5px">🎯 <b style="color:var(--texto)">En el juego:</b> ${PN.practica}</div>
      <div class="obras">📚 ${PN.obras.length ? PN.obras.map(o => `<b>${o.titulo}</b> (${o.año})`).join(' · ') : '<i>Su obra no se escribió: se contó.</i>'}</div>`;
    wrap.appendChild(tj);
    $('ideas-fila').appendChild(wrap);
  }
  $('ideas-fila').addEventListener('scroll', bordesIdeas, { passive: true });
  $('panel').addEventListener('click', e => { if (e.target.closest('.p-cerrar')) { panelActivo = null; renderHUD(); } });
  $('panel').addEventListener('click', e => {   // recién rehecho y movido (renderPanel): el toque iba a otra cosa; la ✕ siempre se oye
    const p = $('panel'), bt = e.target.closest && e.target.closest('button');
    if (bt && !bt.classList.contains('p-cerrar') && p.__rehecho && performance.now() - p.__rehecho < 500) { e.stopPropagation(); e.preventDefault(); }
  }, true);
  const cin = chipNuevo('chip-inv', `<span class="dot novedad"></span><span id="inv-txt">Era 2</span>`);
  cin.addEventListener('click', () => togglePanel({ tipo: 'inv' }));
  dock.appendChild(cin);
  const cmu = chipNuevo('chip-museo-escolar', `🗃️`); cmu.title = 'Museo: la historia de lo que ya dominas'; // 🏛️ no: es el icono de la edubba, el Museo de Alejandría y la Sorbona (dos chips iguales en el dock)
  cmu.addEventListener('click', () => togglePanel({ tipo: 'museo' }));
  dock.appendChild(cmu);
  const cgen = chipNuevo('chip-gen', `<span class="dot novedad"></span>🧬 Generaciones`);
  cgen.addEventListener('click', () => togglePanel({ tipo: 'gen' }));
  dock.appendChild(cgen);
  const divisor = document.createElement('div'); divisor.className = 'div'; dock.appendChild(divisor);
  const cdoc = chipNuevo('chip-doc', '👩‍🏫 <span id="doc-txt"></span>');
  cdoc.addEventListener('click', () => { // el chip EXPLICA siempre: callar ante un clic se siente roto
    if (S.docentes >= maxDocentes()) { mostrarHudInfo('x-guias', cdoc); return; }
    if (S.pre < costoDocente()) { mostrarHudInfo('x-guia-falta', cdoc); return; }
    // el tercer estado del dock («puedes, pero no hace falta») también FRENA el gasto: con todos
    // atendidos, el clic contrataba igual y el jugador pagaba por nada sin saber por qué (2026-08-02)
    if (S.alumnos - alumnosBien() <= 0) { mostrarHudInfo('x-guia', cdoc); toast(`👩‍🏫 <b>Todos están atendidos</b>: ${otroDocente()} ${LEX().docente.toLowerCase()} no sumaría nada hoy. El chip se enciende solo cuando alguien quede aprendiendo a medias.`, 9000); return; }
    contratar(); renderHUD(); guardar();
  });
  // se explica al pasar por encima, no solo cuando no puedes pagarla: si no, quien tiene recursos
  // la pulsa sin llegar a saber nunca para qué sirve
  cdoc.addEventListener('mouseenter', () => { if (cursorSeMovio()) mostrarHudInfo('x-guia', cdoc); });
  dock.appendChild(cdoc);
  const cte = chipNuevo('chip-te', '<span id="te-icono">☕</span> <span id="te-txt"></span>');
  cte.addEventListener('click', () => {
    if (S.teCd > 0 || S.apr < teCosto() || S.animo >= animoMax()) { mostrarHudInfo('x-te-falta', cte); return; } // nunca callar
    tomarTe(); renderHUD(); guardar();
  });
  cte.addEventListener('mouseenter', () => { if (cursorSeMovio()) mostrarHudInfo('x-te', cte); });
  dock.appendChild(cte);
  const cke = chipNuevo('chip-kerm', '🎪 <span id="kerm-txt"></span>');
  cke.addEventListener('click', () => { kermesse(); renderHUD(); guardar(); });
  dock.appendChild(cke);
  // el sistema de visitas (el eje de las Ideas)
  $('b-luego').addEventListener('click', () => {
    if (String(visitaAbierta).startsWith('guia:')) { const k = +visitaAbierta.slice(5); cerrarVisita(); elegirModoGuia(k, 'cerca'); return; }
    if (visitaAbierta === 'originales') { cerrarVisita(); elegirOriginales('devolver'); return; }
    cerrarVisita();
  });
  if ($('escuelas')) { $('b-escuelas-cerrar').addEventListener('click', cerrarEscuelas); $('es-salas').addEventListener('click', e => { const b = e.target.closest('button'); if (!b || b.disabled) return; if (b.dataset.m) elegirMetodoEscuela(+b.dataset.e, b.dataset.m); else if (b.dataset.i !== undefined) elegirAlumno(+b.dataset.i); }); if ($('b-escuelas-listos')) $('b-escuelas-listos').addEventListener('click', () => pasarListos()); $('escuelas').addEventListener('click', e => { if (e.target === $('escuelas')) cerrarEscuelas(); }); }
  if ($('examen')) { $('b-examen-cerrar').addEventListener('click', cerrarExamen); $('ex-lista').addEventListener('click', e => { const b = e.target.closest('button'); if (!b || b.disabled || !b.dataset.k) return; elegirModoCand(+b.dataset.i, b.dataset.k); }); $('b-examen-preparar').addEventListener('click', () => { prepararCandidatos(); abrirExamen(); }); $('examen').addEventListener('click', e => { if (e.target === $('examen')) cerrarExamen(); }); }
  if ($('jornada')) { if ($('b-jornada-cerrar')) $('b-jornada-cerrar').addEventListener('click', cerrarJornada); $('b-jornada-empezar').addEventListener('click', () => { if (campanaNl()) { empezarJornadaNl(false, 'mano'); abrirJornada(); } else cerrarJornada(); }); $('b-jornada-todos').addEventListener('click', () => { repartirNl(); abrirJornada(); }); $('jo-estado').addEventListener('click', e => { if (e.target.closest('#jo-lug')) { joDet = !joDet; abrirJornada(); } }); $('jo-lista').addEventListener('click', e => { const b = e.target.closest('button'); if (!b || b.disabled) return; if (b.dataset.m !== undefined) { if (elegirMonitoresNl(b.dataset.m === '1')) abrirJornada(); } else if (b.dataset.i !== undefined && b.dataset.d && elegirDestinoNl(+b.dataset.i, b.dataset.d)) abrirJornada(); }); $('jornada').addEventListener('click', e => { if (e.target === $('jornada')) cerrarJornada(); }); }
  if ($('leccion')) { $('b-leccion-cerrar').addEventListener('click', cerrarLeccion); $('lc-estado').addEventListener('click', e => { if (e.target.closest('#lc-lug')) { lcDet = !lcDet; abrirLeccion(); } }); $('lc-lista').addEventListener('click', e => { const b = e.target.closest('button'); if (!b || b.disabled || b.dataset.i === undefined) return; if (b.dataset.d) { if (deshacerYv(+b.dataset.i)) abrirLeccion(); } else if (b.dataset.p && pasoYv(+b.dataset.i, b.dataset.p)) abrirLeccion(); }); $('b-leccion-todos').addEventListener('click', () => { repartirYv(); abrirLeccion(); }); $('leccion').addEventListener('click', e => { if (e.target === $('leccion')) cerrarLeccion(); }); }
  if ($('retablo')) { $('b-retablo-cerrar').addEventListener('click', cerrarRetablo); $('rt-lista').addEventListener('click', e => { const b = e.target.closest('button'); if (!b || b.disabled || b.dataset.q === undefined) return; asignarParteRt(+b.dataset.i, b.dataset.q); }); $('b-retablo-repartir').addEventListener('click', () => { repartirFl(); abrirRetablo(); }); $('retablo').addEventListener('click', e => { if (e.target === $('retablo')) cerrarRetablo(); }); }
  if ($('pregunta')) { $('b-pregunta-cerrar').addEventListener('click', cerrarPregunta); $('pq-lista').addEventListener('click', e => { const b = e.target.closest('button'); if (!b || b.disabled || !b.dataset.m) return; elegirFuCand(+b.dataset.i, b.dataset.m); }); $('b-pregunta-todos').addEventListener('click', () => { ayudarATodosFu(); abrirPregunta(); }); $('b-pregunta-revisar').addEventListener('click', () => { revisarFu(); abrirPregunta(); }); $('pregunta').addEventListener('click', e => { if (e.target === $('pregunta')) cerrarPregunta(); }); }
  if ($('red')) { $('b-red-cerrar').addEventListener('click', cerrarRedMvd); $('b-red-plataforma').addEventListener('click', () => { if (mandarMvd({ tipo: 'plataforma' }, 'plataforma')) { redSel = []; abrirRedMvd(); } }); $('red').querySelector('.caja').addEventListener('click', tocarRedMvd); $('red').addEventListener('click', e => { if (e.target === $('red')) cerrarRedMvd(); }); }
  if ($('tortuga')) { $('b-tortuga-cerrar').addEventListener('click', cerrarTortuga); $('b-tortuga-maestro').addEventListener('click', () => { maestroEscribeMit(); toSel = null; abrirTortuga(); }); $('tortuga').querySelector('.caja').addEventListener('click', tocarTortuga); $('tortuga').addEventListener('click', e => { if (e.target === $('tortuga')) cerrarTortuga(); }); }
  if ($('palabra')) { $('b-palabra-cerrar').addEventListener('click', cerrarPalabra); $('b-palabra-pidan').addEventListener('click', () => { const n = palabraQuePidanAn(); paSel = null; abrirPalabra(); if (n && !S.vioPidan) { S.vioPidan = true; toast('🔥 <b>La palabra que pidan.</b> Cada círculo recibió la palabra que más pesa. Llena el círculo; pero si llega antes que sus familias simples, se aprende a medias.', 12000); } }); $('palabra').querySelector('.caja').addEventListener('click', tocarPalabra); $('palabra').addEventListener('click', e => { if (e.target === $('palabra')) cerrarPalabra(); }); }
  if ($('alojar')) { $('b-alojar-cerrar').addEventListener('click', cerrarAlojar); $('b-alojar-familias').addEventListener('click', () => { const n = familiasEligenCw(); alSel = null; alCasaSel = null; abrirAlojar(); if (n && !S.vioFamilias) { S.vioFamilias = true; toast(`👪 <b>Que elijan las familias.</b> ${n === 1 ? 'Un niño se fue' : n + ' niños se fueron'} con la familia que los eligió: cada familia elige al que parece más fácil. Así se hizo en muchos pueblos, y es lo que dejó peores recuerdos: los hermanos se separan y los que más necesitan esperan hasta el final.`, 14000); } }); $('alojar').querySelector('.caja').addEventListener('click', tocarAlojar); $('alojar').addEventListener('click', e => { if (e.target === $('alojar')) cerrarAlojar(); }); }
  if ($('siembra')) { $('b-siembra-cerrar').addEventListener('click', cerrarSiembra); $('b-siembra-hileras').addEventListener('click', () => { const n = plantarHilerasSn(); siSel = null; abrirSiembra(); if (n && !S.vioHilerasSn) { S.vioHilerasSn = true; toast(`🌾 <b>En hileras.</b> Se plantaron ${n} ${n === 1 ? 'hoyo' : 'hoyos'} alternando árbol y bancal, como una plantación. No mira la sombra: cuando los árboles crezcan, algunos bancales quedarán bajo su copa.`, 12000); } }); $('siembra').querySelector('.caja').addEventListener('click', tocarSiembra); $('siembra').addEventListener('click', e => { if (e.target === $('siembra')) cerrarSiembra(); }); }
  if ($('mapa')) { $('b-mapa-cerrar').addEventListener('click', cerrarMapa); $('b-mapa-parejo').addEventListener('click', () => { repartirParejoEx(); maSel = null; maDet = null; abrirMapa(); }); $('mapa').querySelector('.caja').addEventListener('click', tocarMapa); $('mapa').addEventListener('click', e => { if (e.target === $('mapa')) cerrarMapa(); }); }
  if ($('componer')) { $('b-componer-cerrar').addEventListener('click', cerrarComponer); $('co-obras').addEventListener('click', e => { const b = e.target.closest('button'); if (b && !b.disabled) elegirObra(b.dataset.o); }); $('componer').addEventListener('click', e => { if (e.target === $('componer')) cerrarComponer(); }); }
  if ($('horario')) { $('b-horario-cerrar').addEventListener('click', cerrarHorario); $('ho-filas').addEventListener('click', e => { const b = e.target.closest('button'); if (b && !b.disabled) elegirTarea(+b.dataset.i, b.dataset.t); }); $('horario').addEventListener('click', e => { if (e.target === $('horario')) cerrarHorario(); }); }
  if ($('promesa')) { $('b-promesa-cerrar').addEventListener('click', cerrarPromesa); $('pr-telpo').addEventListener('click', () => elegirEscuela('telpochcalli')); $('pr-calme').addEventListener('click', () => elegirEscuela('calmecac')); $('promesa').addEventListener('click', e => { if (e.target === $('promesa')) cerrarPromesa(); }); }
  if ($('traducir')) { $('b-traducir-cerrar').addEventListener('click', cerrarTraducir); $('tr-literal').addEventListener('click', () => elegirMetodo('literal')); $('tr-sentido').addEventListener('click', () => elegirMetodo('sentido')); $('traducir').addEventListener('click', e => { if (e.target === $('traducir')) cerrarTraducir(); }); }
  if ($('catalogo')) { $('b-catalogo-cerrar').addEventListener('click', cerrarCatalogo); $('catalogo').addEventListener('click', e => { if (e.target === $('catalogo')) cerrarCatalogo(); }); }
  if ($('b-secreto')) { $('b-secreto').addEventListener('click', cerrarSecreto); $('secreto').addEventListener('click', e => { if (e.target === $('secreto')) cerrarSecreto(); }); }
  $('b-adoptar').addEventListener('click', () => {
    if (String(visitaAbierta).startsWith('guia:')) { const k = +visitaAbierta.slice(5); cerrarVisita(); elegirModoGuia(k, 'corro'); return; }
    if (visitaAbierta === 'originales') { cerrarVisita(); elegirOriginales('quedar'); return; }
    const v = VISITAS[visitaAbierta];
    if (!v || estadoPensador(visitaAbierta) !== 1 || S.apr < v.costo) { cerrarVisita(); return; } // nunca dejar el modal huérfano
    S.apr -= v.costo; setPensador(visitaAbierta, 2); S.deweyT = v.transicion; S.transicionDe = visitaAbierta;   // quién se está adoptando: el aviso del patio es solo de Dewey (QA completo)
    debito('r-apr', `−${fmtS(v.costo)} 📖`);
    cerrarVisita();
    sfx.logro();
    toast(v.brindis);
    renderHUD(); guardar();
  });
}
function estadoPensador(k) { return k === 'abuela' ? S.abuela : k === 'enheduanna' ? S.enheduanna : k === 'ptahhotep' ? S.ptahhotep : k === 'socrates' ? S.socrates : k === 'hipatia' ? S.hipatia : k === 'quintiliano' ? S.quintiliano : k === 'hunayn' ? S.hunayn : k === 'zhuxi' ? S.zhuxi : k === 'vittorino' ? S.vittorino : k === 'rousseau' ? S.rousseau : k === 'owen' ? S.owen : k === 'neza' ? S.neza : k === 'abelardo' ? S.abelardo : k === 'comenio' ? S.comenio : k === 'sarmiento' ? S.sarmiento : k === 'tagore' ? S.tagore : k === 'isaacs' ? S.isaacs : k === 'freireAn' ? S.freireAn : k === 'papert' ? S.papert : k === 'resnick' ? S.resnick : k === 'bloom' ? S.bloom : k === 'dewey' ? S.dewey : k === 'skinner' ? S.skinner : S.freire; }
function setPensador(k, v) { if (k === 'abuela') S.abuela = v; else if (k === 'enheduanna') S.enheduanna = v; else if (k === 'ptahhotep') S.ptahhotep = v; else if (k === 'socrates') S.socrates = v; else if (k === 'hipatia') S.hipatia = v; else if (k === 'quintiliano') S.quintiliano = v; else if (k === 'hunayn') S.hunayn = v; else if (k === 'zhuxi') S.zhuxi = v; else if (k === 'vittorino') S.vittorino = v; else if (k === 'rousseau') S.rousseau = v; else if (k === 'owen') S.owen = v; else if (k === 'neza') S.neza = v; else if (k === 'abelardo') S.abelardo = v; else if (k === 'comenio') S.comenio = v; else if (k === 'sarmiento') S.sarmiento = v; else if (k === 'tagore') S.tagore = v; else if (k === 'isaacs') S.isaacs = v; else if (k === 'freireAn') S.freireAn = v; else if (k === 'papert') S.papert = v; else if (k === 'resnick') S.resnick = v; else if (k === 'bloom') S.bloom = v; else if (k === 'dewey') S.dewey = v; else if (k === 'skinner') S.skinner = v; else S.freire = v; }
const PENSADORES = {
  owen: {   // NEW LANARK (era18-plan): llega en persona (dirige la aldea desde 1800; el mundo se ve hacia 1816-1820)
    nombre: '🏭 Robert Owen', años: '1771–1858 · el carácter se forma',
    cita: 'Se puede dar a cualquier comunidad, y aun al mundo entero, cualquier carácter general, del mejor al peor, del más ignorante al más ilustrado, aplicando los medios adecuados.',
    resumen: () => `🏭 <b>El carácter se forma</b>: en New Lanark los menores de diez ya no van a la hilandería, y la jornada se acorta: el molino rinde menos pero cansa la mitad, la escuela rinde más, la aldea tiene más ánimo y su carácter puede llegar más alto.`,
    ficha: 'Owen nació en Newtown, en Gales, en 1771, hijo de un talabartero, y a los diez años ya trabajaba de aprendiz en una tienda de telas. Antes de los veinticinco dirigía una hilandería en Manchester. En 1799 se casó con Anne Caroline, la hija de David Dale, y con sus socios le compró New Lanark al suegro; la dirigió desde 1800. En 1813 empezó a publicar A New View of Society: el carácter se forma, no nace hecho.',
    bio: '⚖️ Owen lo presentó como humanidad y también como buen negocio: obreros mejor tratados trabajan mejor, decía, y la aldea siguió dando ganancias. Y era el dueño: lo que pasaba en New Lanark lo decidía él, por todos.',
    practica: 'El carácter se forma: lo que un niño llega a ser depende de lo que lo rodea desde chico. Con Owen, ningún menor de diez años va a la hilandería, y la jornada se acorta: el molino rinde menos, la escuela rinde más y el ánimo de la aldea sube.',
    obras: [
      { titulo: 'A New View of Society, or Essays on the Formation of the Human Character (Londres)', año: '1813-1816' },
      { titulo: 'The Life of Robert Owen, Written by Himself (Londres)', año: '1857' }
    ]
  },
  rousseau: {   // YVERDON (era17-plan): llega COMO HERENCIA (murió en 1778, y el mundo se ve hacia 1810); la ficha lo dice
    nombre: '🌳 Jean-Jacques Rousseau', años: '1712–1778 · la educación negativa',
    cita: 'La primera educación debe ser puramente negativa: no consiste en enseñar la virtud ni la verdad, sino en proteger el corazón del vicio y el espíritu del error.',
    resumen: () => `🌳 <b>La educación negativa</b>: en el castillo, cada niño empieza solo por su cosa (el primer paso lo da él), y del paseo llegan niños que arman solos su lección entera: traen su cosa, tardan más y lo entienden el doble.`,
    ficha: 'Rousseau nació en Ginebra en 1712, hijo de un relojero, y su madre murió al nacer él. Aprendió leyendo, y vivió muchos años de copiar música. En 1762 publicó el Emilio, y el Parlamento de París mandó quemarlo y arrestarlo: huyó a Suiza, a Yverdon, entre junio y julio de ese año, y de ahí siguió al Jura. Murió en 1778; aquí llega como llega una herencia, en el libro que leían los maestros del castillo.',
    bio: '⚖️ El niño de Rousseau es uno solo, huérfano y rico, con un preceptor para él toda la vida; en el castillo de Yverdon llegó a haber ciento sesenta y cinco. Y el que escribió el libro que descubre la infancia dejó a sus cinco hijos en el hospicio de los expósitos de París (Las confesiones, libros VII y VIII).',
    practica: 'La educación negativa: dejar que el niño descubra. Con Rousseau, cada niño mira o toca solo su cosa antes de que se lo digas, y del paseo llegan niños que arman solos su lección entera: la cosa la traen ellos (no la toman de la cesta), tardan un poco más y lo entienden el doble.',
    obras: [
      { titulo: 'Émile, ou De l\'éducation (La Haya, Jean Néaulme)', año: '1762' },
      { titulo: 'Les Confessions (póstumas, Ginebra)', año: '1782' }
    ]
  },
  vittorino: {   // FLORENCIA (era16-plan): llega COMO HERENCIA (murió en 1446, y el mundo se ve hacia 1470); la ficha lo dice
    nombre: '🏃 Vittorino da Feltre', años: '1378–1446 · la casa alegre',
    cita: 'No todos están llamados a ser juristas, médicos o filósofos, ni todos tienen grandes dones; pero todos fuimos hechos para la vida en común.',
    resumen: () => `🏃 <b>La casa alegre</b>: en Florencia, el borde se arriesga menos: dos peldaños arriba sale la mitad de las veces (y si sale, el aprendiz sube los dos), al borde se tarda menos y el aprendiz entero crece también con lo que ya sabe.`,
    ficha: 'Vittorino da Feltre era de una familia pobre; estudió en Padua pagándose los estudios como podía, y enseñó allí y en Venecia. En 1423 el marqués Gianfrancesco Gonzaga lo llamó a Mantua para educar a sus hijos, y él armó en una villa la Casa Giocosa: luz, jardín, juegos de pelota, carreras, equitación y la mesa sencilla. Junto a los hijos del marqués estudiaban niños pobres que no pagaban, y también niñas: Cecilia Gonzaga leía griego. Murió en 1446; aquí llega como llega una herencia, en sus alumnos.',
    bio: '⚖️ No escribió libros: lo que sabemos de él lo contaron sus alumnos, Prendilacqua y Platina. Su escuela era para pocos, y sobre todo para los hijos de los señores; los pobres entraban por su caridad, no por una regla. La cita del encabezado la recogió Prendilacqua.',
    practica: 'La casa alegre: la bottega también enseña letras y juego. Con Vittorino, el aprendiz entero aguanta el borde: dos peldaños arriba sale la mitad de las veces (tarda un poco más, y si sale el aprendiz sube los dos), al borde tarda menos y el maestro retoca la mitad; y el que pinta a su nivel crece el doble.',
    obras: [
      { titulo: 'Woodward, Vittorino da Feltre and Other Humanist Educators (Cambridge University Press)', año: '1897' },
      { titulo: 'Grafton y Jardine, From Humanism to the Humanities (Harvard University Press)', año: '1986' }
    ]
  },
  bloom: {   // EL FUTURO (era21-plan): llega COMO RECUERDO (el problema de las dos sigmas es de 1984); la ficha lo dice
    nombre: '🎯 Benjamin Bloom', años: '1913–1999 · las dos sigmas',
    cita: 'Lo que una persona en el mundo puede aprender, casi todas pueden aprenderlo, si se les dan las condiciones adecuadas.',
    resumen: () => `🎯 <b>Las dos sigmas</b>: en el valle, cada uno que entendió rinde el doble en lo que aprende el valle, y preguntar como tutor tarda un cuarto menos${S.entendidosFu ? ` (ya entendieron <b>${Math.round(S.entendidosFu)}</b>)` : ''}.`,
    ficha: 'Benjamin Bloom, psicólogo de la educación de la Universidad de Chicago. Su taxonomía de los objetivos de aprendizaje (1956), de recordar a crear, todavía ordena programas en todo el mundo. En 1984 publicó «El problema de las dos sigmas»: dos de sus estudiantes habían comparado la clase de siempre con la tutoría de uno a uno, y el estudiante promedio con tutor rendía más que el 98 % de los de la clase común. El problema, escribió, era que no había tutores para todos. Aquí llega como recuerdo.',
    bio: '⚖️ Las dos sigmas resultaron menos. Kurt VanLehn revisó en 2011 decenas de estudios: los tutores humanos rinden bastante menos que eso, y los buenos sistemas de tutoría por computadora rinden casi lo mismo que ellos. La promesa del tutor para cada uno es real, y es más chica de lo que Bloom pensaba. La cita del encabezado es de Human Characteristics and School Learning (1976).',
    practica: 'Las dos sigmas: un tutor para cada uno. Con Bloom, cada uno que entendió rinde el doble en lo que aprende el valle, y preguntar como tutor tarda menos.',
    obras: [
      { titulo: 'Bloom, The 2 sigma problem: The search for methods of group instruction as effective as one-to-one tutoring (Educational Researcher 13)', año: '1984' },
      { titulo: 'VanLehn, The relative effectiveness of human tutoring, intelligent tutoring systems, and other tutoring systems (Educational Psychologist 46)', año: '2011' }
    ]
  },
  zhuxi: {   // CHINA SONG (era15-plan): llega COMO RECUERDO, porque es posterior a la caída de Kaifeng (1127); la ficha lo dice
    nombre: '⛰️ Zhu Xi', años: '1130–1200 · leer despacio',
    cita: 'Los sabios de antes no enseñaban para que la gente memorizara y escribiera ensayos, y así pescara fama y un sueldo.',
    resumen: () => `⛰️ <b>Leer despacio</b>: en Kaifeng, estudiar para entender rinde como memorizar, y los que entienden enseñan mejor.`,
    ficha: 'Zhu Xi nació en Fujian en 1130, tres años después de que los yurchen tomaran Kaifeng: la corte de los Song se fue al sur, y él nunca vio la capital del norte. Aquí llega como recuerdo. Aprobó el examen a los dieciocho años y pasó la vida escribiendo contra el estudio para aprobar. En 1179 refundó la academia de la Gruta del Ciervo Blanco y le escribió sus reglas.',
    bio: '⚖️ La ironía de su vida: escribió contra estudiar para el examen, y desde 1313 y hasta 1905 sus comentarios a los Cuatro Libros fueron lo que había que memorizar para aprobarlo. Su método de lectura lo juntaron sus discípulos: leer en orden y de a poco, leer hasta saberlo y pensarlo con cuidado, aplicarlo a uno mismo. La cita del encabezado es de las reglas de la Gruta del Ciervo Blanco (1180).',
    practica: 'Leer despacio: estudiar para entender, y no para aprobar. Con Zhu Xi, estudiar para entender rinde como memorizar, y los que entienden enseñan mejor.',
    obras: [
      { titulo: 'Gardner, Learning to Be a Sage: Selections from the Conversations of Master Chu, Arranged Topically (University of California Press)', año: '1990' },
      { titulo: 'de Bary y Chaffee (eds.), Neo-Confucian Education: The Formative Stage (University of California Press)', año: '1989' }
    ]
  },
  quintiliano: {
    nombre: '📕 Quintiliano', años: '~35–~100 d. C. · la escuela sin férula',
    cita: 'Que se azote a los que aprenden, no lo quisiera de ninguna manera: es cosa fea y de esclavos.',
    resumen: () => `📕 <b>La escuela sin férula</b>: el juego deja de ser lento (avanza ×1,35, antes ×0,65), el que pasa a tiempo arrastra a los de su sala (la emulación: +5 % de avance, si se enseña jugando) y la férula pesa el doble en el ánimo${S.oradores ? ` (ya hay <b>${S.oradores}</b> oradores)` : ''}.`,
    ficha: 'Marco Fabio Quintiliano nació en Calagurris (Calahorra), en Hispania, hacia el año 35. Enseñó retórica en Roma durante veinte años y fue el primer rétor con sueldo del Estado, desde Vespasiano; Domiciano le encargó la educación de sus sobrinos nietos. Retirado, escribió la Institutio Oratoria, doce libros sobre cómo formar a un orador desde la cuna: contra los azotes, a favor del juego, de la emulación y de mirar a cada niño como distinto.',
    bio: 'Fue maestro de Plinio el Joven, que lo recuerda en sus cartas (II, 14; VI, 6). Perdió a su mujer y a sus dos hijos, y lo cuenta en el proemio del libro VI. ⚖️ Su ideal es el orador, «el hombre bueno que sabe hablar», y su escuela era para varones libres y con dinero; aun así, sus páginas contra la férula se leyeron durante siglos, de los humanistas del Renacimiento a la escuela moderna. La cita del encabezado es de la Institutio (I, 3, 14).',
    practica: 'La escuela sin férula: la alabanza y la emulación enseñan más que el miedo. Con Quintiliano, enseñar jugando le gana a la férula, y el que aprende bien arrastra a sus compañeros.',
    obras: [
      { titulo: 'Quintiliano, Institutio oratoria (ed. y trad. Russell, The Orator\'s Education, Loeb, Harvard University Press)', año: '2001' },
      { titulo: 'Bonner, Education in Ancient Rome (University of California Press)', año: '1977' }
    ]
  },
  resnick: {   // MONTEVIDEO (era20-plan): llega con Scratch, como herencia, hacia el minuto 8
    nombre: '🐱 Mitchel Resnick', años: 'n. 1956 · el remix',
    cita: 'Que los niños imaginen, creen, jueguen, compartan y reflexionen (paráfrasis de la espiral del aprendizaje creativo).',
    resumen: () => `🐱 <b>El remix</b>: lo que llega a una casa con laptop vuelve rehecho, corre otra vez desde ahí y su ventana brilla más; cada proyecto rehecho es saber para el barrio, más cuantas más ventanas están encendidas${S.remixMvd ? ` (ya volvió rehecho <b>${S.remixMvd}</b> ${S.remixMvd === 1 ? 'vez' : 'veces'})` : ''}. ⚖️ Multiplica lo que pasa entre los conectados, y tienta a olvidar la orilla.`,
    ficha: 'Mitchel Resnick, alumno de Papert en el MIT, creó con su grupo (Lifelong Kindergarten) el lenguaje Scratch (2007): el niño arma su programa con bloques y lo comparte en una comunidad donde otros lo toman y lo rehacen. Scratch se distribuyó en las XO de One Laptop per Child (Maloney y otros, 2010); no se confirmó su uso en Ceibal ni una visita suya a Uruguay: llega como herencia.',
    bio: '⚖️ El remix multiplica lo que circula entre los que ya están conectados: la galería crece donde hay laptop.',
    practica: 'Lo que se comparte vuelve rehecho: otro niño lo toma, lo cambia y lo devuelve.',
    obras: [
      { titulo: 'Resnick y otros, «Scratch: Programming for All», Communications of the ACM 52 (11)', año: '2009' },
      { titulo: 'Resnick, Lifelong Kindergarten (MIT Press)', año: '2017' },
      { titulo: 'Maloney y otros, «The Scratch Programming Language and Environment», ACM Transactions on Computing Education 10 (4), doi 10.1145/1868358.1868363', año: '2010' }
    ]
  },
  papert: {   // EL MIT (era19-plan): llega con los procedimientos y la depuración, hacia el minuto 6-8
    nombre: '🐢 Seymour Papert', años: '1928–2016 · depurar, no borrar',
    cita: 'El niño programa a la computadora (paráfrasis de Mindstorms, 1980).',
    resumen: () => `🐢 <b>Depurar, no borrar</b>: lo torcido ya no se borra entero; cada error encontrado es una muesca, y jugar a ser la tortuga (caminar la figura antes de programarla) deja ver uno de cada tres errores antes de correr${S.muescasMit ? ` (ya hay <b>${S.muescasMit}</b> muescas)` : ''}.`,
    ficha: 'Seymour Papert, matemático sudafricano, trabajó con Piaget en Ginebra (1958-1963) antes del MIT. En Mindstorms (1980) contrasta la computadora que programa al niño con el niño que programa a la computadora. En París, el Centre Mondial Informatique (1981-82) tuvo en Dakar un proyecto piloto cuyo resultado se discute.',
    bio: '⚖️ Sus promesas fueron grandes y los estudios de la época encontraron poca transferencia a otras materias (Pea y Kurland, New Ideas in Psychology 2, 1984).',
    practica: 'Un programa que no hace lo que se quería no está mal: tiene un error que se puede encontrar. Se toca el error y se conserva el resto.',
    obras: [
      { titulo: 'Papert, Mindstorms: Children, Computers, and Powerful Ideas (Basic Books)', año: '1980' },
      { titulo: 'Harel y Papert (eds.), Constructionism (Ablex)', año: '1991' },
      { titulo: 'Solomon y otros, «History of Logo», HOPL', año: '2020' }
    ]
  },
  freireAn: {   // ANGICOS (era13-plan): llega con las fichas de cultura, de visita desde Recife, hacia el minuto 6-8
    nombre: '🗣️ Paulo Freire', años: '1921–1997 · leer el mundo',
    cita: 'La lectura del mundo precede a la lectura de la palabra.',
    resumen: () => `🗣️ <b>Leer el mundo antes que la palabra</b>: cuando un círculo debate una palabra que pesa, en orden (no a medias), compone palabras propias con sus familias: se enciende una familia más y queda otra palabra${S.compuestasAn ? ` (ya compusieron <b>${S.compuestasAn}</b> veces)` : ''}.`,
    ficha: 'Paulo Freire dirigía el Servicio de Extensión Cultural de la Universidad de Recife. Los círculos de Angicos los llevaban estudiantes de Natal; él llegaba de visita. Después del golpe de 1964 estuvo preso entre 70 y 75 días, se asiló en Bolivia y pasó a Chile, donde vivió hasta 1969 y escribió la Pedagogía del oprimido.',
    bio: '⚖️ No es un santo: la reseña de Germano (1997) al diario de Lyra señala que la conciencia la llevaba una élite ilustrada, y la medición de 2002 encontró que los egresados escribían palabras sueltas y frases simples, con su mayor logro en la autoestima.',
    practica: 'La palabra para aprender a leer sale de la vida de quien aprende, y se discute antes de partirla en sílabas. Con sus familias, el círculo compone palabras propias.',
    obras: [
      { titulo: 'Freire, Educação como prática da liberdade (Paz e Terra)', año: '1967' },
      { titulo: 'Freire, Pedagogía del oprimido (escrita en Chile, 1967-68)', año: '1970' },
      { titulo: 'Lyra, As quarenta horas de Angicos (Cortez)', año: '1996' }
    ]
  },
  isaacs: {   // CONWY (era12-plan): llega con «lo que dicen los niños», hacia el minuto 8
    nombre: '📋 Susan Isaacs', años: '1885–1948 · preguntarle al niño',
    cita: 'Hay que preguntarles a ellos.',
    resumen: () => `📋 <b>Preguntarle al niño</b>: cada niño dice su deseo (se ve al tocar su tarjeta); la casa que cumple lo que necesita y lo que desea lo vuelve bien recibido del todo (aprende la mitad más), y el que empieza a extrañar lo dice antes de irse: se lo puede mudar o mandar una carta${S.delTodoCw ? ` (ya hay <b>${S.delTodoCw}</b> bien recibidos del todo)` : ''}.`,
    ficha: 'Susan Isaacs, psicóloga y maestra: dirigió la escuela experimental Malting House, en Cambridge (1924-1927), y en 1941 publicó la encuesta de los niños de Londres evacuados a Cambridge, con un capítulo con lo que dijeron los propios niños: «What the Children Say».',
    bio: '⚖️ Su encuesta fue en una ciudad universitaria, con niños mayores y de hogares bastante acomodados, no en el campo (The Spectator, 22 de agosto de 1941).',
    practica: 'Preguntarle al niño: lo que necesita no es solo una cama, y lo dice él mismo si se le pregunta. El que extraña lo cuenta antes de irse, si alguien escucha.',
    obras: [
      { titulo: 'Isaacs (ed.), The Cambridge Evacuation Survey (Methuen)', año: '1941' },
      { titulo: 'Isaacs, Intellectual Growth in Young Children (Routledge)', año: '1930' },
      { titulo: 'Korczak, El derecho del niño al respeto', año: '1929' }
    ]
  },
  tagore: {   // SANTINIKETAN (era11-santiniketan-plan): llega con las fiestas de las estaciones, de vuelta de un viaje, por el camino de Bolpur
    nombre: '🌳 Rabindranath Tagore', años: '1861–1941 · el bosquecillo canta',
    cita: 'Donde el mundo se encuentra en un nido.',
    resumen: () => `🌳 <b>El bosquecillo canta</b>: tres o más árboles grandes que se tocan forman un kunja; cada estación su corro estrena la canción de esa estación (⭐ +1) y sus árboles enseñan la mitad más${S.cantosSn ? ` (ya se estrenaron <b>${S.cantosSn}</b> canciones)` : ''}.`,
    ficha: 'Rabindranath Tagore, de Calcuta. Poeta, músico, pintor y fundador de la escuela de Santiniketan en 1901. Viajó mucho: Inglaterra y Estados Unidos en 1912-13, Japón y Estados Unidos en 1916-17, Argentina en 1924, donde se alojó con Victoria Ocampo en San Isidro. En «El adiestramiento del loro» (1918) se burla de la escuela que enjaula al niño y le mete páginas en el pico.',
    bio: '⚖️ Poeta, terrateniente y fundador: la escuela vivió de su fortuna, de su premio y de sus giras para juntar fondos, y él decidía mucho solo.',
    practica: 'El aula al aire libre no se compra, se planta: cada clase tiene su árbol, y cada estación su canción. Los árboles juntos, como el mangal del áshram, hacen una arboleda donde la escuela canta.',
    obras: [
      { titulo: 'Tagore, «My School» (en Personality, Macmillan)', año: '1917' },
      { titulo: 'Tagore, «El adiestramiento del loro» (Tota Kahini)', año: '1918' },
      { titulo: 'O\'Connell, Rabindranath Tagore: The Poet as Educator (Visva-Bharati)', año: '2002' }
    ]
  },
  sarmiento: {   // LA EXPOSICIÓN DE PARÍS (era10-plan): llega COMO HERENCIA (murió en Asunción el 11 de septiembre de 1888): un baúl en el pabellón argentino
    nombre: '🧳 Domingo F. Sarmiento', años: '1811–1888 · los maestros viajan',
    cita: 'Hay que educar al soberano.',
    resumen: () => `🧳 <b>Los maestros viajan en las dos direcciones</b>: una escuela del mapa con todos sus maestros forma cada tanto un normalista propio y lo manda a otro país, adonde más rinde${S.redEx ? ` (ya salieron <b>${S.redEx}</b>)` : ''}. El mapa deja de salir de París.`,
    ficha: 'Domingo Faustino Sarmiento, de San Juan, en Argentina. En 1847 conoció en Estados Unidos a Horace y Mary Mann, y en 1849 publicó De la educación popular. Después promovió la venida de 65 docentes de Estados Unidos a la Argentina: 61 maestras y 4 maestros. Murió en Asunción el 11 de septiembre de 1888, unos meses antes de la Exposición: lo que llega a París es su herencia, un baúl con su libro.',
    bio: '⚖️ Quería «educar al soberano»: si el pueblo manda, el pueblo tiene que saber leer. Pero en el Facundo (1845) partió el país entre civilización y barbarie, y puso al gaucho y al indígena del lado que había que corregir.',
    practica: 'Los maestros viajan en las dos direcciones: no todo sale de París. Una escuela que ya tiene todos sus maestros forma uno propio y lo manda a otro país, como las maestras de Boston que fueron a San Juan, o David Murray, de Rutgers, que fue a Japón en 1873.',
    obras: [
      { titulo: 'Sarmiento, De la educación popular', año: '1849' },
      { titulo: 'Sarmiento, Facundo o civilización y barbarie', año: '1845' },
      { titulo: 'Luiggi, Sixty-Five Valiants, sobre las maestras que viajaron', año: '1965' },
      { titulo: 'Steiner-Khamsi (ed.), The Global Politics of Educational Borrowing and Lending (Teachers College Press)', año: '2004' }
    ]
  },
  comenio: {
    nombre: '🏫 Jan Amos Comenio', años: '1592–1670 · enseñar todo a todos',
    cita: 'Nada hay en el entendimiento que antes no haya estado en los sentidos.',
    resumen: () => `🏫 <b>Todo a todos</b>: una cartilla sirve a una clase entera: cada tres lectores atienden a uno que aprendía a medias${S.lectores ? ` (hoy hay <b>${Math.floor(S.lectores)}</b> lectores)` : ''}, y el mercado de cartillas casi no se llena: siempre hay niños nuevos.`,
    ficha: 'Jan Amos Komenský, obispo de los Hermanos Moravos, expulsado de Bohemia por la guerra de los Treinta Años: vivió en el exilio, en Polonia, Suecia, Hungría e Inglaterra, y sus últimos años en Ámsterdam. Escribió la Didáctica Magna, la Puerta abierta de las lenguas y el Orbis Pictus, y soñó con una escuela para todos y un saber universal (la pansofía). En 1656 su casa de Leszno ardió con todos sus manuscritos.',
    bio: 'Nació en Moravia en 1592 y murió en Ámsterdam en 1670; está enterrado en Naarden. Fue amigo de Johann Valentin Andreae. ⚖️ Se lo llama «padre de la didáctica moderna»; él mismo decía que juntaba lo que otros habían intentado. La frase del encabezado, que viene de Aristóteles y de la escolástica, es la base del Orbis Pictus.',
    practica: 'Todo a todos: la escuela no es para algunos. Con Comenio, cada cartilla impresa sirve a una clase entera, también a los que aprendían a medias.',
    obras: [
      { titulo: 'Comenio, Didáctica Magna (trad. Saloña, Akal)', año: '1986' },
      { titulo: 'Comenio, Orbis Sensualium Pictus (Núremberg, Michael Endter)', año: '1658' }
    ]
  },
  abelardo: {
    nombre: '⚖️ Pedro Abelardo', años: '1079–1142 · sic et non',
    cita: 'Dudando llegamos a preguntar; preguntando, alcanzamos la verdad.',
    resumen: () => `⚖️ <b>Sic et non</b>: disputar enseña dos veces: cada cuestión resuelta suma también saber para toda la ciudad, y en el tiempo de disputar se aprende como leyendo${S.resueltas ? ` (ya se resolvieron <b>${S.resueltas}</b> cuestiones)` : ''}.`,
    ficha: 'Pedro Abelardo, bretón, llegó a París a estudiar dialéctica y terminó venciendo a sus maestros en la disputa: abrió su propia escuela en la Montaña de Santa Genoveva, y miles de estudiantes cruzaban el Petit Pont para oírlo. En el Sic et non juntó 158 cuestiones con lo que las autoridades decían a favor y en contra, sin resolverlas, para que el estudiante aprendiera a preguntar. ⚖️ Su amor con Eloísa, la mujer más sabia de París (después abadesa del Paráclito y escritora de las cartas que se leen todavía), terminó en tragedia: él lo cuenta en la Historia de mis desgracias.',
    bio: 'Maestro en la escuela de la catedral de Notre-Dame y en la Montaña de Santa Genoveva; dos concilios condenaron sus libros (Soissons, 1121; Sens, 1141), y Bernardo de Claraval fue su gran adversario. Murió en 1142 en Saint-Marcel, un priorato de Cluny junto a Chalon-sur-Saône, protegido por Pedro el Venerable. La frase del encabezado es del prólogo del Sic et non.',
    practica: 'Sic et non: aprender es preguntar. Con Abelardo, la disputa no es solo para ganar: cada cuestión discutida a favor y en contra enseña a toda la ciudad.',
    obras: [
      { titulo: 'Abelardo, Sic et non (ed. Boyer y McKeon, University of Chicago Press)', año: '1976' },
      { titulo: 'Clanchy, Abelard: A Medieval Life (Blackwell)', año: '1997' }
    ]
  },
  neza: {
    nombre: '🌺 Nezahualcóyotl', años: '1402–1472 · la flor y el canto',
    cita: '¿Acaso de veras se vive con raíz en la tierra? No para siempre en la tierra: solo un poco aquí.',
    resumen: () => `🌺 <b>La flor y el canto</b>: cada canto de la tarde pinta un códice, y un joven del telpochcalli que cantó puede pasar al calmécac${S.egresCalme ? ` (hoy salieron <b>${S.egresCalme}</b> del calmécac)` : ''}.`,
    ficha: 'Nezahualcóyotl, señor de Texcoco, la ciudad aliada al otro lado del lago: poeta, legislador y constructor (mandó hacer el acueducto de Chapultepec y el albarradón que protegía a Tenochtitlan de las inundaciones). En Texcoco reunió a los sabios, a los poetas y a los pintores de códices. Para los nahuas, in xóchitl in cuícatl, «la flor y el canto», era la poesía, y la única verdad que quedaba en la tierra.',
    bio: 'Señor de Texcoco desde 1431, aliado de Tenochtitlan en la Triple Alianza. ⚖️ Los poemas que se le atribuyen vienen de colecciones copiadas después de la conquista (los Romances de los señores de la Nueva España, los Cantares mexicanos); cuáles son suyos de verdad se discute. El verso del encabezado es uno de los que se le atribuyen.',
    practica: 'La flor y el canto: el canto también enseña a leer y a pensar. Con Nezahualcóyotl, la casa del canto pinta códices y abre el calmécac a los jóvenes del barrio que cantaron.',
    obras: [
      { titulo: 'León-Portilla, Trece poetas del mundo azteca (UNAM)', año: '1967' },
      { titulo: 'Lee, The Allure of Nezahualcoyotl: Pre-Hispanic History, Religion, and Nahua Poetics (University of New Mexico Press)', año: '2008' }
    ]
  },
  hunayn: {
    nombre: '🌙 Hunayn ibn Ishaq', años: '809–873 · el taller de los traductores',
    cita: 'Una traducción mal hecha es peor que ninguna.',
    resumen: () => `🌙 <b>El taller</b>: cada traducción por el sentido forma a un aprendiz (hoy la mesa tiene <b>${asientosMesa()} asientos</b>, ${Math.min(2, S.taller || 0)} de ellos del taller), y las revisiones tardan la mitad.`,
    ficha: 'Hunayn ibn Ishaq, médico cristiano de Hira, tradujo al siríaco y al árabe casi toda la obra de Galeno, y la Biblia, y a Platón y a Aristóteles. Traducía por el sentido, cotejaba varios manuscritos de la misma obra para corregir el texto antes de traducirlo, y formó en su taller a su hijo Ishaq y a su sobrino Hubaysh. ⚖️ Que al-Mamún le pagaba el peso de sus libros en oro lo cuenta Ibn Abi Usaybia siglos después: es más leyenda que dato.',
    bio: 'Médico y traductor nestoriano de Bagdad, llamado «el jeque de los traductores». En una carta cuenta cómo buscó un manuscrito griego de Galeno por Mesopotamia, Siria, Palestina y Egipto, y solo encontró la mitad en Damasco. ⚖️ La frase del encabezado resume su método; no es una cita textual.',
    practica: 'El taller: traducir deja de ser un trabajo de uno y pasa a ser una escuela. Con Hunayn, cada traducción por el sentido forma a un aprendiz que se sienta a la mesa.',
    obras: [
      { titulo: 'Bergsträsser, Ḥunain ibn Isḥāq über die syrischen und arabischen Galen-Übersetzungen (la Risala de Hunayn)', año: '1925' },
      { titulo: 'Gutas, Greek Thought, Arabic Culture (Routledge)', año: '1998' }
    ]
  },
  hipatia: {
    nombre: '📜 Hipatia', años: '~355–415 d. C. · la clase abierta',
    cita: 'Defiende tu derecho a pensar: hasta pensar mal es mejor que no pensar.',
    resumen: () => `📜 <b>La clase abierta</b>: los que aprenden a medias también aprenden de lo catalogado (hoy <b>+${Math.round(claseAbierta() * 100)}</b> puntos de rendimiento).`,
    ficha: 'Hipatia enseñó matemática, astronomía y filosofía en Alejandría, en su casa y en la calle, a quien quisiera escucharla. Su padre, Teón, editó los Elementos que todavía leemos; ella revisó con él el texto del Almagesto de Ptolomeo. ⏳ Un salto de seis siglos: Calímaco y Eratóstenes trabajaron en el siglo III a. C. y ella enseñó hacia el 400 d. C.; nunca se conocieron. Está en esta época porque fue la última gran maestra de la Alejandría del Museo. En el 415 la mató una turba, en una pelea de poder entre el obispo y el prefecto de la ciudad.',
    bio: 'Matemática y filósofa neoplatónica, hija del matemático Teón. La fuente más cercana, Sócrates Escolástico, cuenta que se ponía el manto de los filósofos y explicaba a Platón y a Aristóteles a quien quisiera oírla. ⚖️ La cita del encabezado es apócrifa: se le atribuye desde el siglo XX.',
    practica: 'La clase abierta: lo catalogado deja de ser solo para quien lee. Con Hipatia, los aprendices que nadie atiende también aprenden del fondo de la Biblioteca.',
    obras: [
      { titulo: 'Sócrates Escolástico, Historia eclesiástica VII 15', año: '~440 d. C.' },
      { titulo: 'Dzielska, Hypatia of Alexandria (Harvard University Press) · ISBN 978-0-674-43776-0', año: '1995' }
    ]
  },
  socrates: {
    nombre: '🏛️ Sócrates', años: '~470–399 a. C. · el maestro que no responde',
    cita: 'No creo saber lo que no sé.',
    resumen: () => `🏛️ <b>La mayéutica</b>: la aporía también forma: cada respuesta que un aprendiz produce adelanta la formación de un maestro.`,
    ficha: 'Sócrates no escribió nada y no cobró nunca. Enseñaba preguntando en la plaza, la palestra y la calle, hasta que el otro descubría que no sabía, y después, a veces, que sabía. Atenas lo condenó a muerte en el 399 a. C. por corromper a los jóvenes con preguntas.',
    bio: 'Filósofo ateniense, hijo de una partera. Lo conocemos por sus alumnos, sobre todo Platón, que lo hizo protagonista de sus diálogos. Su método (la mayéutica, «el arte de la partera») es la primera pedagogía que pone la respuesta en quien aprende y no en quien enseña.',
    practica: 'La mayéutica: preguntar en vez de decir. Con Sócrates en el ágora, cada aporía resuelta adelanta además la formación del maestro que está aprendiendo a preguntar.',
    obras: [
      { titulo: 'No escribió nada: lo escribieron sus alumnos', año: '' },
      { titulo: 'Platón, Menón (ed. Lamb, Loeb) y Teeteto 149a–151d', año: '~385 a. C.' }
    ]
  },
  ptahhotep: {
    nombre: '🪷 Ptahhotep', años: '~2400 a. C. · el primer pedagogo',
    cita: 'No te enorgullezcas de tu saber: consulta tanto al ignorante como al sabio.',
    resumen: () => `🪷 <b>El arte de escuchar</b>: la paleta se vuelve diálogo: cada devolución en rojo además forma al aprendiz que la recibe.`,
    ficha: 'Ptahhotep, visir del faraón Dyedkara-Isesi (~2400 a. C.), escribió las «Instrucciones»: consejos de un maestro viejo a su sucesor. Es el tratado pedagógico más antiguo que conservamos, y empieza por la humildad.',
    bio: 'Visir y sabio del Reino Antiguo egipcio. Sus máximas (escuchar antes de hablar, no humillar al que aprende, consultar a todos) se copiaron en las escuelas del Nilo durante mil años: el primer manual del buen maestro.',
    practica: 'El arte de escuchar: la misma paleta, otra pedagogía: la corrección roja deja de ser marca y se vuelve diálogo que forma a quien la recibe.',
    obras: [
      { titulo: 'Las Instrucciones (sebayt)', año: '~2400 a. C.' },
      { titulo: 'Trad.: Lichtheim, Ancient Egyptian Literature I (California, 1973)', año: 1973 }
    ]
  },
  enheduanna: {
    nombre: '🌙 Enheduanna', años: '~2285 a. C. · la primera autora',
    cita: 'Yo, Enheduanna, compuse este canto: lo que se canta de noche, que el escriba lo copie al mediodía.',
    resumen: () => `🌙 <b>La firma de la autora</b>: lo escrito con nombre propio enseña +20%, para siempre. Y su himno deja eco: hasta la próxima noche, cada copia corregida cuenta doble para la mano.`,
    ficha: 'Enheduanna (~2285 a. C.), suma sacerdotisa de la luna en Ur e hija de Sargón de Acad, es la primera persona de la historia que firmó lo que escribió. Sus himnos se copiaron en las edubbas durante siglos: fue autora, editora y plan de estudios a la vez.',
    bio: 'Poeta y sacerdotisa acadia. Sus 42 himnos a los templos y sus cantos a Inanna se convirtieron en modelos escolares: generaciones de aprendices de escriba aprendieron a escribir copiándola. La primera voz con nombre propio de la literatura universal es la de una maestra.',
    practica: 'La firma de la autora: +20% de aprendizaje permanente; y el eco del himno: cantado de noche, cada copia corregida hasta la noche siguiente cuenta doble para la mano.',
    obras: [
      { titulo: 'La exaltación de Inanna', año: '~2285 a. C.' },
      { titulo: 'Los himnos de los templos', año: '~2285 a. C.' }
    ]
  },
  abuela: {
    nombre: '🔥 La Abuela', años: 'la primera maestra',
    cita: 'Cuando muere un anciano, arde una biblioteca entera.',
    resumen: () => `🔥 <b>La memoria viva</b>: la Abuela acompaña a 4 aprendices, y sus historias de la velada hacen rendir más al clan.`,
    ficha: 'La primera maestra de la humanidad no tuvo nombre ni título: tuvo memoria. Durante decenas de miles de años, todo lo que sabíamos vivió en ancianas y ancianos que lo contaban junto al fuego.',
    bio: 'Arquetipo de la transmisión oral: la educación existió durante milenios sin escritura, sin aula y sin escuela, sostenida por la memoria del clan y el arte de contar. El proverbio de su cita lo popularizó el sabio maliense Amadou Hampâté Bâ.',
    practica: 'La memoria viva: el relato sostiene el círculo, la Abuela acompaña a los que aprendían a medias y cada historia de la velada hace rendir más al clan.',
    obras: []
  },
  dewey: {
    nombre: '🎩 John Dewey', años: '1859–1952',
    cita: 'La educación no es preparación para la vida; la educación es la vida misma.',
    resumen: () => `🌱 <b>Aprender haciendo</b>: el huerto y el pozo enseñan como ${BALANCE.dewey.unidades} alumnos.`,
    ficha: 'John Dewey (1859–1952) puso el hacer en el centro con su escuela-laboratorio de Chicago (1896): se aprende haciendo, y reflexionando sobre lo hecho.',
    bio: 'Filósofo y pedagogo estadounidense, padre de la educación progresista. En su escuela-laboratorio de la Universidad de Chicago (1896) puso la experiencia en el centro: se aprende haciendo, y reflexionando sobre lo hecho.',
    practica: 'Aprender haciendo: el huerto y el pozo enseñan como 4 alumnos más.',
    obras: [
      { titulo: 'Democracia y educación', año: 1916 },
      { titulo: 'Experiencia y educación', año: 1938 }
    ]
  },
  skinner: {
    nombre: '🎩 B. F. Skinner', años: '1904–1990',
    cita: 'La educación es lo que sobrevive cuando lo aprendido se olvida.',
    resumen: () => `📦 <b>Instrucción programada</b>: los alumnos desatendidos rinden al 75%… y el ánimo máximo baja a 90%.`,
    ficha: 'B. F. Skinner (1904–1990), conductismo radical: el refuerzo moldea la conducta. Sus máquinas anticiparon el software educativo, y también su límite: la eficiencia no es sentido.',
    bio: 'Psicólogo estadounidense, máximo exponente del conductismo radical: el refuerzo moldea la conducta. Sus máquinas de enseñanza (1954), de ritmo individual y refuerzo inmediato, son el antepasado directo del software educativo.',
    practica: 'Instrucción programada: los desatendidos rinden al 75%, pero el ánimo máximo baja a 90%.',
    obras: [
      { titulo: 'La conducta de los organismos', año: 1938 },
      { titulo: 'Tecnología de la enseñanza', año: 1968 }
    ]
  },
  freire: {
    nombre: '🎩 Paulo Freire', años: '1921–1997',
    cita: 'Nadie educa a nadie; nadie se educa solo.',
    resumen: () => `🔥 <b>Educación popular</b>: la kermesse rinde +50% y la radio dominada se vuelve diálogo (+3 alumnos equivalentes).`,
    ficha: 'Paulo Freire (1921–1997), Pedagogía del Oprimido (escrita en Chile hacia 1968): alfabetizar es leer el mundo, no solo la palabra. La educación popular latinoamericana nace aquí.',
    bio: 'Pedagogo brasileño, referente mundial de la educación popular. Alfabetizó enseñando a "leer el mundo": la palabra como herramienta para entender y transformar la propia realidad.',
    practica: 'Educación popular: la kermesse rinde +50% y la radio dominada se vuelve diálogo (+3).',
    obras: [
      { titulo: 'La educación como práctica de la libertad', año: 1967 },
      { titulo: 'Pedagogía del oprimido', año: 1968 }
    ]
  }
};
/* ---------- LOS SECRETOS (docs/secretos-plan.md, «dale» del usuario el 2026-10-02) ----------
   «Lo que se enseñaba en secreto»: un huevo de pascua por época. Cada una abre el saber un poco más, y en cada una
   hubo también un saber que se guardaba para iniciados. Escondidos pero justos (de noche, en una estación, con un
   brillo tenue), reales y con fuente, con asombro y sin afirmar que la magia funcione, y sin tocar el balance.
   Los hallados se guardan en el gabinete del museo. El 3D pone cada uno en su época (src/epocas/). */
const SECRETOS = [
  { id: 'hechicero', era: 1, emoji: '🦌', titulo: 'El hechicero de la cueva',
    pista: 'Los cazadores murmuran que, ya de noche, junto a la cueva, una figura con cuernos parece bailar ante la antorcha.',
    texto: 'En lo más hondo de la cueva de Trois-Frères, en los Pirineos, hace unos 15 000 años, alguien grabó y pintó una figura con cuernos de ciervo, ojos redondos de búho, barba, cola de caballo y piernas de hombre, que parece bailar. Henri Breuil la llamó «el hechicero». ¿Un chamán disfrazado, un espíritu, un cazador? ⚖️ Nadie lo sabe. Está donde casi no se llega, lejos de las pinturas que todos veían: lo que se aprendía allá abajo no se le mostraba a cualquiera, y no quedó escrito.',
    fuente: 'Bégouën y Breuil, Les cavernes du Volp: Trois-Frères, Tuc d\'Audoubert (Arts et Métiers Graphiques, 1958).' },
  { id: 'higado', era: 2, emoji: '🐑', titulo: 'El hígado de arcilla',
    pista: 'Un escriba jura que, al caer la noche, junto al templo, un adivino lee en arcilla lo que anuncian los dioses.',
    texto: 'Para leer la voluntad de los dioses, el adivino abría una oveja sacrificada y miraba su hígado. Se aprendía como se aprendía a escribir: con maestro y con modelos de arcilla que marcaban cada parte y lo que anunciaba; en Mari, hacia el 1800 a. C., se guardaban decenas. Era un saber que pasaba de maestro a discípulo dentro de las familias de escribas, y siglos después sus tablillas cerraban con una advertencia: «Secreto de los grandes dioses: que el que sabe se lo muestre al que sabe; el que no sabe, que no lo vea». ⚖️ Lo que anunciaba el hígado era creencia; el cuidado con que se enseñaba, no.',
    fuente: 'Meyer, Untersuchungen zu den Tonlebermodellen aus dem Alten Orient (AOAT 39, 1987); Lenzi, Secrecy and the Gods (State Archives of Assyria Studies 19, 2008).' },
  { id: 'thot', era: 3, emoji: '📜', titulo: 'El Libro de Thot',
    pista: 'Las noches de la crecida, algo brilla en el agua abierta del río, y se cuenta que debajo duerme un libro.',
    texto: 'Un cuento egipcio de la época de los Ptolomeos habla del libro que Thot, el dios de la escritura, escribió con su propia mano: quien leyera sus dos conjuros entendería a los pájaros y a las fieras, y vería al sol subir al cielo con los dioses. Estaba en el fondo del río, en una caja de hierro, y dentro otra de bronce, y otra, y otra, hasta la de oro, rodeada de serpientes. El príncipe Setne Jamuas lo robó, lo pagó caro y tuvo que devolverlo. ⚖️ Es un cuento, pero dice algo cierto: en la Casa de la Vida había libros que no se le mostraban a nadie.',
    fuente: 'El relato de Setne Jamuas y Naneferkaptah (papiro demótico de El Cairo 30646), en Lichtheim, Ancient Egyptian Literature, vol. III (Univ. of California Press, 1980).' },
  { id: 'eleusis', era: 4, emoji: '🔥', titulo: 'Los Misterios de Eleusis',
    pista: 'Entrada la noche de otoño, una fila de antorchas pasa en silencio por el camino, y nadie del barrio pregunta adónde.',
    texto: 'Cada otoño, los iniciados salían de Atenas por el Camino Sagrado y llegaban de noche a Eleusis, con antorchas, a los Misterios de Deméter y Perséfone. Se entraba por grados: primero se era mysta y, un año después, si se volvía, epopta, «el que ha visto». Contar lo visto era un crimen que se podía pagar con la vida. Aristóteles dijo que los iniciados no iban a aprender algo, sino a vivirlo. ⚖️ Durante mil años lo guardaron tan bien que hoy nadie sabe qué se mostraba.',
    fuente: 'Aristóteles, fragmento 15 Rose (en Sinesio, Dión 8); Burkert, Ancient Mystery Cults (Harvard UP, 1987); Mylonas, Eleusis and the Eleusinian Mysteries (Princeton UP, 1961).' },
  { id: 'hermes', era: 5, emoji: '🐍', titulo: 'El uno es el todo',
    pista: 'En invierno, ya de noche, una luz verdosa asoma sobre una azotea del barrio y huele a metal caliente.',
    texto: 'En Alejandría se escribieron los libros de Hermes Trismegisto, «el tres veces grande»: el mismo Thot del libro escondido en el Nilo, vuelto sabio griego, que enseñaba de maestro a discípulo cómo está hecho el mundo. Ahí trabajaron también los primeros alquimistas: María la Judía inventó aparatos para destilar y calentar despacio (la tradición le atribuye el baño María), y la Crisopea de Cleopatra, una alquimista y no la reina, dibuja una serpiente que se muerde la cola con tres palabras adentro: ΕΝ ΤΟ ΠΑΝ, «el uno es el todo». Escribían en clave, para iniciados. ⚖️ Oro no fabricaron, pero sus hornos y alambiques pasaron a la química.',
    fuente: 'Zósimo de Panópolis, Sobre los aparatos y los hornos (~300 d. C.); Fowden, The Egyptian Hermes (Cambridge UP, 1986); Patai, The Jewish Alchemists (Princeton UP, 1994).' },
  { id: 'mitreo', era: 14, emoji: '🐂', titulo: 'Las siete gradas del mitreo',
    pista: 'Quien baja por cierta escalera, una noche de invierno, dice haber visto hombres cenando ante un dios que mata un toro.',
    texto: 'Bajo una casa de Roma, por una escalera que baja a oscuras, estaba la cueva de Mitra: un salón largo y abovedado, con dos bancos a los lados para el banquete y, al fondo, la escena del dios que mata al toro, iluminada con lámparas. Solo entraban hombres, y se entraba por grados: siete, cada uno con su planeta y su prueba (el cuervo, el novio, el soldado, el león, el persa, el corredor del sol y el padre). Un currículo secreto, escalón por escalón, que nunca se escribió: lo conocemos por los mitreos que quedan, como el de Felicísimo en Ostia, con las siete gradas y sus símbolos en el mosaico del piso. ⚖️ Qué se enseñaba en cada grado, nadie lo sabe: lo que se juraba callar, se calló.',
    fuente: 'Beck, The Religion of the Mithras Cult in the Roman Empire: Mysteries of the Unconquered Sun (Oxford University Press, 2006); Clauss, The Roman Cult of Mithras: The God and His Mysteries (Edinburgh University Press, 2000).' },
  { id: 'ikhwan', era: 6, emoji: '🪔', titulo: 'Los Hermanos de la Pureza',
    pista: 'Algunas noches de primavera, con el Tigris crecido, unos hombres sin nombre se juntan en una azotea a leer en voz baja.',
    texto: 'En Basora, en el siglo X, una hermandad sin nombres se reunía de noche, cada doce días, en la casa de uno de ellos. Escribieron cincuenta y dos epístolas, una enciclopedia de todo (los números, la música, los astros, el alma), y las firmaron solo como «los Hermanos de la Pureza y los Amigos de la Lealtad». Se leían en voz baja y se pasaban de mano en mano. ⚖️ Quiénes eran, nadie lo sabe con certeza: un viajero del siglo X dio unos nombres, y desde entonces se discute.',
    fuente: 'de Callataÿ, Ikhwan al-Safa\': A Brotherhood of Idealists on the Fringe of Orthodox Islam (Oneworld, 2005); Netton, Muslim Neoplatonists (Allen & Unwin, 1982).' },
  { id: 'ars', era: 21, emoji: '🌀', titulo: 'El Ars Magna de Llull',
    pista: 'Noches de invierno, boca de la cueva: alguien gira discos de papel con letras, convencido de que así se hallan las verdades.',
    texto: 'De noche, en la cueva pintada, giran unos discos de papel, uno dentro de otro, con letras en los bordes. Es el arte de Ramon Llull, un mallorquín que hacia 1305 quiso una máquina para encontrar todas las verdades: cada letra es una idea (la bondad, la grandeza, la eternidad, el poder…) y, al girar los discos, salen todas sus combinaciones, una por una. Durante siglos se enseñó en círculos de lulistas como un arte oculto, y Giordano Bruno lo enseñó mezclado con el arte de la memoria. En 1666, un Leibniz de veinte años escribió su Disertación sobre el arte combinatorio pensando en esos discos, y soñó con un idioma en que discutir fuera calcular: por eso se cuenta a Llull entre los abuelos de la computación. ⚖️ Llull quería convertir a musulmanes y judíos con su máquina, y su arte no encontró ninguna verdad nueva: ordenaba las que ya creía tener.',
    fuente: 'Bonner, The Art and Logic of Ramon Llull: A User\'s Guide (Brill, 2007); Yates, The Art of Memory (Routledge, 1966); Leibniz, Dissertatio de arte combinatoria (1666).' },
  { id: 'minerva', era: 17, emoji: '🦉', titulo: 'Pestalozzi y los Iluminados',
    pista: 'Cuentan que, cuando el invierno cierra la noche, en la torre del castillo alguien relee viejas cartas selladas con un búho.',
    texto: 'Una noche de invierno, en la torre del castillo, una carta con el búho de Minerva. Hacia 1782, el joven Pestalozzi había entrado en Zúrich a la orden de los Iluminados de Baviera, con el nombre de «Alfred»: una sociedad secreta que fundó en 1776 Adam Weishaupt, profesor de Ingolstadt, y que quería cambiar el mundo educando, en secreto, a los que iban a gobernarlo. Sus miembros usaban nombres de otro tiempo, y los de su primer grado se llamaban minervales, por Minerva, la diosa del saber. Pestalozzi escribió para la orden y ayudó a fundar en Zúrich una sociedad que la cubría. Baviera prohibió las sociedades secretas en 1784 y nombró a los Iluminados en 1785, y la orden se deshizo. ⚖️ Lo que se dijo después (que los Iluminados siguieron en secreto y mueven el mundo, que Pestalozzi fue uno de sus jefes) lo inventaron sus enemigos y los falsificadores.',
    fuente: 'Schüttler, Die Mitglieder des Illuminatenordens 1776-1787/93 (ars una, 1991); Hunziker, «Pestalozzi», Allgemeine Deutsche Biographie 25 (1887); van Dülmen, Der Geheimbund der Illuminaten (Frommann-Holzboog, 1975).' },
  { id: 'swedenborg', era: 18, emoji: '🎵', titulo: 'Los ángeles de Swedenborg',
    pista: 'En invierno, de noche, en la sala de párvulos queda una flauta junto al libro de quien decía hablar con ángeles.',
    texto: 'En invierno, de noche, en la sala de párvulos vacía: una flauta sobre el banco y, a su lado, un libro cerrado, Del cielo y del infierno, de Emanuel Swedenborg, el sabio sueco que decía conversar con ángeles (en inglés se leía desde 1778). Owen era racionalista y enemigo declarado de las iglesias. Pero la escuela de párvulos que salió de su aldea la llevaron por Inglaterra hombres que leían a Swedenborg. Samuel Wilderspin, que abrió su escuela en Spitalfields en 1820 y recorrió el país fundando otras, se crió en la Nueva Iglesia: lo bautizaron en 1791 en la capilla swedenborgiana de Great Eastcheap, en Londres. ⚖️ De James Buchanan, el tejedor que hacía marchar a los niños de New Lanark al son de su flauta, algunos historiadores creen que también leía a Swedenborg, y que Wilderspin lo conoció en una iglesia de la Nueva Jerusalén; no hay prueba directa. Que esa fe latiera detrás de las escuelas de párvulos es una tesis, no un documento: otros les dan el mérito a los evangélicos.',
    fuente: 'Stewart y McCann, The Educational Innovators 1750-1880 (Macmillan, 1967); McCann y Young, Samuel Wilderspin and the Infant School Movement (Croom Helm, 1982); Owen, The Life of Robert Owen, Written by Himself (Effingham Wilson, 1857).' },
  { id: 'ficino', era: 16, emoji: '🪔', titulo: 'Ficino traduce a Hermes',
    pista: 'Una lámpara sigue encendida en Careggi, de noche y en invierno: alguien lee en voz alta a un viejo enfermo.',
    texto: 'En 1463, Cosimo de Médici, viejo y enfermo, tenía en Careggi unos libros que le había conseguido un monje en Macedonia: los de Hermes Trismegisto, el sabio egipcio que, se creía, había enseñado antes que Moisés y que Platón. Le pidió a Marsilio Ficino que dejara a Platón, que estaba traduciendo, y tradujera primero a Hermes, para leerlo antes de morir. De noche, una lámpara: Ficino lee en latín lo que acaba de traducir del griego, y el viejo escucha. Hermes se tradujo en unos meses; Platón entero tardó años. Cosimo murió en 1464. ⚖️ En 1614, Isaac Casaubon mostró que esos libros no eran tan viejos: se escribieron en los primeros siglos después de Cristo. El hilo viene de lejos: Thot en Egipto, Hermes en Alejandría, Ficino en Florencia.',
    fuente: 'Ficino, prefacio al Pimander (1463); Yates, Giordano Bruno and the Hermetic Tradition (University of Chicago Press, 1964); Copenhaver, Hermetica (Cambridge University Press, 1992).' },
  { id: 'elixir', era: 15, emoji: '☯️', titulo: 'El elixir interior',
    pista: 'En otoño, de noche, en el templo, un maestro enseña a un solo discípulo a cocer dentro del cuerpo un elixir.',
    texto: 'De noche, en un templo taoísta, un maestro enseña a un solo discípulo a cocer el elixir, pero no en un horno: dentro del cuerpo. Durante siglos los alquimistas habían buscado la píldora de la inmortalidad, y más de un emperador murió envenenado con su mercurio; los maestros del neidan, la alquimia interior, dicen que el horno es el vientre, que los ingredientes son el aliento y la mente, y que el fuego se regula respirando. Zhang Boduan lo escribió en verso hacia 1075, en el Wuzhen pian, el «Despertar a la verdad», con un lenguaje cifrado que solo se entendía con un maestro al lado: se transmitía de boca a oreja. ⚖️ La inmortalidad no la encontró nadie; la respiración y la quietud se siguen enseñando.',
    fuente: 'Zhang Boduan, Wuzhen pian (~1075), en Pregadio (trad.), Awakening to Reality: The «Regulated Verses» of the Wuzhen pian (Golden Elixir Press, 2009); Robinet, Taoism: Growth of a Religion (Stanford University Press, 1997).' },
  { id: 'notoria', era: 8, emoji: '🕯️', titulo: 'El arte notoria',
    pista: 'Bajo un tejado, en las noches de invierno, un estudiante copia a escondidas, con una vela, un libro que promete saberlo todo.',
    texto: 'En la época en que la campana inventó el horario, circulaba un libro que prometía saltárselo: el Ars notoria, «el arte de Salomón». Con oraciones en lenguas inventadas y unas figuras (las notae) que había que mirar en días señalados, en ayunas y a la luz de una vela, prometía aprender de golpe la gramática, la lógica, la retórica y todas las artes, sin maestro y sin estudiar. Los estudiantes pobres lo copiaban a escondidas. ⚖️ Tomás de Aquino lo condenó como superstición, y el arte siguió copiándose por tres siglos. Lo que se enseñaba en secreto, en París: el atajo.',
    fuente: 'Véronèse, L\'Ars notoria au Moyen Âge: introduction et édition critique (SISMEL, 2007); Fanger (ed.), Conjuring Spirits: Texts and Traditions of Medieval Ritual Magic (Penn State, 1998); Tomás de Aquino, Summa theologiae II-II, q. 96, a. 1.' },
  { id: 'espejo', era: 7, emoji: '🪞', titulo: 'El espejo que humea',
    pista: 'Se murmura que, en las noches frías y limpias, un sacerdote del barrio busca en un espejo negro lo escondido.',
    texto: 'Tezcatlipoca, «el espejo que humea», tenía un espejo de obsidiana: en su negro se veía lo escondido, lo que fue y lo que vendría, y los sacerdotes del calmécac aprendían a mirar en él. Los espejos de obsidiana pulida se hacían en el valle de México. ⚖️ Tres siglos después, uno de ellos llegó a Inglaterra y John Dee, el mago de la reina Isabel, lo usó para hablar con los ángeles; hoy está en el Museo Británico, y los análisis dicen que su obsidiana es mexicana. El hilo de los secretos: de Thot a Hermes, de Hermes a Ficino y a Dee.',
    fuente: 'Olivier, Mockeries and Metamorphoses of an Aztec God: Tezcatlipoca, «Lord of the Smoking Mirror» (University Press of Colorado, 2003); Campbell et al., «The mirror, the magus and more: reflections on John Dee\'s obsidian mirror», Antiquity 95 (2021).' },
  { id: 'rosacruz', era: 9, emoji: '🌹', titulo: 'La rosa y la cruz',
    pista: 'Junto a la puerta de una torre, de noche y en invierno, aparece un cartel que anuncia una hermandad invisible.',
    texto: 'En 1614 se imprimió en Kassel la Fama Fraternitatis: el anuncio de una hermandad secreta, la de la Rosa Cruz, fundada por un tal Christian Rosenkreutz, que guardaba un saber universal y que invitaba a los sabios de Europa a buscarla. Cientos respondieron con cartas impresas; nadie la encontró nunca. En 1623 aparecieron carteles en los muros de París anunciando que los rosacruces estaban en la ciudad, «visibles e invisibles». ⚖️ Johann Valentin Andreae, el autor que todos señalan, fue amigo y maestro de Comenio. Lo que se enseñaba en secreto, en la época de la imprenta: un secreto que se anunciaba con la máquina de hacer públicas las cosas.',
    fuente: 'Yates, The Rosicrucian Enlightenment (Routledge, 1972); Dickson, The Tessera of Antilia: Utopian Brotherhoods and Secret Societies in the Early Seventeenth Century (Brill, 1998).' },
  { id: 'iemanja', era: 20, emoji: '🌊', titulo: 'Las ofrendas a Iemanjá', rotulo: 'Lo que se aprende dentro del templo',   // una religión viva: el encabezado de siempre, en pasado y con «secreto», sonaba a cosa oculta o terminada (partida a mano 2)
    pista: 'Dicen que una noche de verano, al caer el sol, la playa de la rambla se llena de gente vestida de blanco, y de velas.',
    texto: 'Cada 2 de febrero, al caer la tarde, la playa Ramírez se llena de gente vestida de blanco. Hay sandías, flores, velas y tambores; ya de noche, las ofrendas se entregan al agua para Iemanjá, la orixá del mar. Detrás de la fiesta hay religiones afrobrasileñas, la umbanda y, para quien sigue, el batuque, que no se aprenden en libros. Llegaron del sur de Brasil hacia los años cincuenta y se enseñan dentro de cada templo, de la mãe o el pai de santo a sus hijos de religión. Quien entra viste de blanco, empieza en el último escalón y pasa por un rito de iniciación más o menos cada año; el batuque se le revela de a poco.<br><br>⚖️ Licencia: ese camino lo describió el antropólogo Alejandro Frigerio en templos de Buenos Aires, de la misma tradición; aquí se lleva a Montevideo. El 2 de febrero es también el día de la Virgen de la Candelaria, y en la playa se mezclan fieles y curiosos. Quienes practican esta fe han cargado con mucho prejuicio.',
    fuente: 'Frigerio, «Estableciendo puentes: articulación de significados y acomodación social en movimientos religiosos en el Cono Sur», Alteridades 9 (18), 1999; Frigerio, «A transnacionalização como fluxo religioso na fronteira e como campo social: Umbanda e Batuque na Argentina», Debates do NER 14 (23), 2013; crónicas de Montevideo Portal del 2 de febrero (2024-2026).' },
  { id: 'golem', era: 19, emoji: '📕', titulo: 'El Golem y la máquina',
    pista: 'Dicen que en el edificio de madera, las noches de invierno, alguien deja en una ventana un hombrecito de barro junto a un libro.',
    texto: 'Una noche de invierno, en una ventana del edificio 20: una figurita de barro y un libro delgado. Norbert Wiener, el profesor del MIT que le dio su nombre a la cibernética, publicó «God & Golem, Inc.» en 1964. Se pregunta qué pasa cuando las máquinas aprenden y se copian a sí mismas, y recuerda al rabino de Praga y su Golem: en otros siglos, dice, hacer máquinas así se habría llamado hechicería. El Golem es el hombre de barro que, según textos judíos medievales, se animaba combinando letras: un saber que pasaba de maestro a discípulo, entre pocos. Eleazar de Worms dejó, hacia 1200, la receta escrita más antigua que se conoce. Cerca de esa ventana, unos niños le escriben palabras a una tortuga para que se mueva.<br><br>⚖️ Nadie documentó nunca un golem. Que el rabino Loew hizo uno se empezó a contar en el siglo XIX, y la palabra «emet» (verdad) que se vuelve «met» (muerto) es parte de la leyenda. Para Wiener era una imagen, no una creencia.',
    fuente: 'Wiener, God & Golem, Inc.: A Comment on Certain Points Where Cybernetics Impinges on Religion (MIT Press, 1964); Idel, Golem: Jewish Magical and Mystical Traditions on the Artificial Anthropoid (SUNY Press, 1990); Scholem, «The Idea of the Golem», en On the Kabbalah and Its Symbolism (Schocken, 1965).' },
  { id: 'benzedeira', era: 13, emoji: '🌿', titulo: 'La reza al oído',
    pista: 'Dicen que en la última casa, la que da a la caatinga, alguien sabe palabras que no están en ninguna ficha: se enseñan al oído, una sola vez.',
    texto: 'Las benzedeiras del sertón aprenden de niñas, al oído, de alguien que ya tiene el don: un hombre se lo enseña a una mujer, una mujer a un hombre. Una reza que anda en boca de todos pierde su fuerza. En el año en que Angicos aprendió a escribir, este saber siguió sin escribirse. ⚖️ La regla del sexo opuesto la cuentan las propias benzedeiras; no todas la siguen, y las oraciones no se publican. Licencia: la regla viene de un trabajo de campo de 2017, llevado a 1963.',
    fuente: 'Cunha y Assunção, «Abençoada cura: poéticas da voz e saberes de benzedeiras», Revista Brasileira de História das Religiões 9 (27), 2017.' },
  { id: 'ton', era: 12, emoji: '📻', titulo: 'La escuela que no existía', sobrio: true,
    pista: 'Dicen que en las noches del oscurecimiento la radio escolar, en su rincón de piedra al borde del pueblo, habla sola en una lengua que nadie del pueblo entiende.',
    texto: 'En la Polonia ocupada se prohibió enseñar historia, geografía y literatura polacas, y se cerraron los liceos y las universidades. El 26 de octubre de 1939 los maestros fundaron en Varsovia la Organización Secreta de Enseñanza, y siguieron enseñando a escondidas, en grupos chicos, en las casas: lo prohibido de la primaria, la secundaria entera y hasta la universidad. Enseñar así podía costar la cárcel o un campo de concentración. La sección polaca de la BBC emitía desde el 7 de septiembre de 1939. ⚖️ Cuántos estudiaron así es un número discutido.',
    fuente: 'Instituto de la Memoria Nacional de Polonia (IPN), delegación de Gdańsk; United States Holocaust Memorial Museum, sobre la educación en la Polonia ocupada.' },
  { id: 'baul', era: 11, emoji: '🪕', titulo: 'El hombre del corazón',
    pista: 'Dicen que las noches de la feria de invierno, lejos de los puestos, canta alguien que enseña lo que ningún libro de la escuela guarda.',
    texto: 'Los bauls no van a la escuela: aprenden de un gurú, que les enseña los cantos y les descifra lo que dicen a medias. Su música pasó solo de boca en boca hasta fines del siglo XIX. Tagore puso la melodía de un baul cartero, Gagan Harkara, a la canción que hoy es el himno de Bangladesh. ⚖️ El baul de los libros es en parte una invención de quienes los admiraron: los bauls reales son muchos y distintos, y algunas de sus prácticas siguen siendo secretas, enseñadas solo dentro del linaje.',
    fuente: 'Openshaw, Seeking Bauls of Bengal (Cambridge University Press, 2002); Banglapedia, «Harkara, Gagan». La lectura de Tagore como «el más grande de los bauls» (Dimock, Journal of Asian Studies, 1959) es discutida.' },
  { id: 'liga', era: 10, emoji: '📐', titulo: 'La logia y la Liga',
    pista: 'Dicen que en un café junto al Campo de Marte, las noches de verano, algunos hablan de la escuela laica en voz baja.',
    texto: 'En junio de 1866 Jean Macé, el fundador de la Liga de la Enseñanza y autor de Histoire d\'une bouchée de pain (las ciencias contadas a los niños), se inició en la logia La Parfaite Harmonie de Mulhouse. El 8 de julio de 1875 Jules Ferry se inició en La Clémente Amitié, del Gran Oriente, junto con Littré y Chavée. Y el 16 y 17 de julio de 1889, en plena Exposición, el Gran Oriente reunió en París el primer Congreso Masónico Internacional. La logia es también una escuela, por grados: aprendiz, compañero, maestro. ⚖️ Lo cierto: Macé y Ferry fueron masones, y la Liga tuvo el apoyo de logias; pero en la Liga también hubo católicos y protestantes. Lo inventado: la «escuela laica como complot masónico» fue una acusación de sus enemigos, alimentada por el fraude de Léo Taxil, que inventó ritos satánicos y confesó la mentira el 19 de abril de 1897. Lo que se enseñaba en secreto, en la época de la escuela del Estado: una sociedad discreta, no una conspiración.',
    fuente: 'Auspitz, The Radical Bourgeoisie: The Ligue de l\'enseignement and the Origins of the Third Republic, 1866-1885 (Cambridge University Press, 1982); Conti, «La Franc-maçonnerie et le mouvement pour la paix en Europe (1889-1914)», Cahiers de la Méditerranée 91 (2015), DOI 10.4000/cdlm.8101.' },
];
function secretosDelViaje() { const salta = (window.LUMBRE && window.LUMBRE.saltar) || []; return SECRETOS.filter(z => !salta.includes(z.era) || secretoHallado(z.id)); }   // los de las épocas que el viaje salta no cuentan, salvo que ya se hayan hallado (en el laboratorio)
function secretoHallado(id) { return (S.secretos || []).includes(id); }
function hallarSecreto(id, x, y) { // el toque sobre un secreto: la primera vez se guarda (destello, campanas); después se relee
  const s = SECRETOS.find(z => z.id === id); if (!s) return;
  const nuevo = !secretoHallado(id);
  if (nuevo) {
    S.secretos = (S.secretos || []).concat([id]);
    if (!s.sobrio) sfx.secreto();   // CONWY: la escuela clandestina se halla sin campanas ni destello (era12-plan)
    if (x != null && !s.sobrio) { fx.destellos.push({ born: performance.now(), x, y }); fx.anillos.push({ born: performance.now(), x, y }); }
    guardar();
  } else sfx.tap();
  setTimeout(() => abrirSecreto(s, nuevo), nuevo && !s.sobrio ? 900 : 0);   // primero el destello en el mundo; después, la tarjeta
}
/* LA PISTA DE LA CONSEJERA: cuando la época ya muestra su secreto (la noche o la estación justas), ella lo comenta UNA vez,
   en una línea ambigua que no dice dónde tocar. La condición vive en el 3D (cada época llama a esto donde su pieza ya se ve). */
/* EL RUMOR LLEGA ANTES QUE LA COSA (trío del 2026-12-01, 3 a 0): la pista se decía solo con el secreto YA a la vista (lo llamaba cada
   epocaN.js) y sin nada esperando; en la partida a mano del MIT llegó en el minuto 21,9 de una época de 15. Ahora el motor la dice
   en el primer rato tranquilo pasado el minuto 5 de la época, esté o no el secreto a la vista, si lo que el rumor nombra ya existe
   (la feria, la radio, la sala de párvulos…). Las guardas de siempre siguen en secretoALaVista, que las épocas siguen llamando. */
const SECRETO_LISTO = {
  baul: () => feriaSnAbierta(), ton: () => radioCwLista(), benzedeira: () => escucharAn(), golem: () => tortugaPisoMit(), iemanja: () => webMvd(),
  swedenborg: () => !!(S.tecs[108] && S.tecs[108].fase !== 'sin' && nivelTec(108) >= 1),
};
function rumorSecreto() {   // lo llama el latido del motor (tick); solo donde los secretos existen en el mundo (el 3D)
  if (typeof S === 'undefined' || !S || !window.LUMBRE || !LUMBRE.dibujar) return;
  const s = SECRETOS.find(z => z.era === S.era); if (!s || secretoHallado(s.id) || (S.pistasSecreto || []).includes(s.id)) return;
  if ((S.tiempoJuego || 0) - (S.eraT0 || 0) < 300) return;
  const listo = SECRETO_LISTO[s.id]; if (listo && !listo()) return;
  secretoALaVista(s.id);
}
function secretoALaVista(id) {
  if (typeof S === 'undefined' || !S || secretoHallado(id)) return;
  S.pistasSecreto = S.pistasSecreto || [];
  if (S.pistasSecreto.includes(id)) return;
  const s = SECRETOS.find(z => z.id === id);
  if (!s || !s.pista || S.era !== s.era) return;
  if (hayModal() || enPausa()) return;                           // con CUALQUIER ventana abierta no se gasta la frase (enPausa cubre portada, tarjeta, catálogo, examen...)
  if ((S.tiempoJuego || 0) - (S.eraT0 || 0) < 90) return;       // no pisar la bienvenida de la época
  if (typeof campanaNl === 'function' && campanaNl()) return;   // NEW LANARK: mientras suena la campana, la consejera habla de la campana; la pista espera
  if (S.era === 20 && ((S.tiempoJuego || 0) - (S.eraT0 || 0) < 300 || S.envioMvd)) return;   // MONTEVIDEO: pasado el minuto 5 y sin envío esperando
  if (S.era === 19 && ((S.tiempoJuego || 0) - (S.eraT0 || 0) < 300 || decisionesMit().length)) return;   // EL MIT: pasado el minuto 5 y sin proyectos esperando decisión
  if (S.era === 13 && ((S.tiempoJuego || 0) - (S.eraT0 || 0) < 300 || circulosAn().some(c => c.espera))) return;   // ANGICOS: pasado el minuto 5 y sin círculos esperando su palabra
  if (S.era === 12 && ((S.tiempoJuego || 0) - (S.eraT0 || 0) < 300 || (S.esperanCw || []).length)) return;   // CONWY: pasado el minuto 5 y con la sala vacía
  if (S.era === 11 && ((S.tiempoJuego || 0) - (S.eraT0 || 0) < 300 || !feriaSnAbierta() || saberesEpoca(11).some(i => S.tecs[i].fase === 'novedad' || S.tecs[i].fase === 'valle'))) return;   // (y no con un saber por formar: a mano la pista tapó un minuto el «forma las fiestas»)   // SANTINIKETAN: el rumor, pasado el minuto 5 y con el taller (hay feria de invierno)
  if (S.era === 10 && ((S.tiempoJuego || 0) - (S.eraT0 || 0) < 300 || esperanEx() > 0 || (S.viajesEx || []).length > 2)) return;   // LA EXPOSICIÓN: el rumor, pasado el minuto 5 y en un momento tranquilo (nadie esperando destino en la Normal)
  { const cb = consejoBase(); if (cb && cb.g && cb.g.abre) return; }   // con un consejo urgente en curso (un gesto que espera: el modal que la consejera abre), tampoco: se gastaba sin verse
  S.pistasSecreto.push(id);
  decirPistaConsejera(s.pista);
  guardar();
}
function abrirSecreto(s, nuevo) {
  const el = $('secreto'); if (!el) return;                     // el 2D no tiene la tarjeta
  cerrarSuperficies();
  $('se-sello').textContent = s.emoji; $('se-titulo').textContent = s.titulo;
  { const sup = el.querySelector('.sup'); if (sup) sup.textContent = s.rotulo || 'Lo que se enseñaba en secreto'; }   // el encabezado es el de siempre, salvo que el secreto traiga el suyo (Iemanjá)
  $('se-texto').innerHTML = s.texto; $('se-fuente').textContent = s.fuente;
  const n = (S.secretos || []).length;
  const delViaje = secretosDelViaje();   // el total cuenta solo las épocas del viaje de esta partida: el 3D salta las que todavía no tienen mundo (LUMBRE.saltar)
  $('se-cuenta').innerHTML = `<span class="puntos">${delViaje.map(z => secretoHallado(z.id) ? '●' : '○').join(' ')}</span>${n === 1 ? 'El primer secreto' : `${n} secretos`} de ${delViaje.length}, guardados en el gabinete del museo`;
  $('b-secreto').textContent = nuevo ? 'Guardarlo en el gabinete' : 'Cerrar';
  el.style.display = 'flex'; el.classList.remove('abre'); void el.offsetWidth; el.classList.add('abre');
}
function cerrarSecreto() {
  const el = $('secreto'); if (!el || el.style.display !== 'flex') return;
  el.style.display = 'none';
  if ((S.secretos || []).length === 1 && !S.vioSecreto) { S.vioSecreto = true; toast('🔮 <b>Lo que se enseñaba en secreto.</b> En cada época hay uno: de noche, en una estación, en un rincón que brilla. Los hallados esperan en el gabinete del museo (🏛️).', 11000); guardar(); }
}
const VISITAS = {
  owen: {
    costo: 3e22, transicion: 20,   // llega con la escuela de párvulos dominada (la tercera en el orden) y se lo recibe hacia el minuto 6 (balance-epoca18.md)
    brindis: '🏭 New Lanark adopta <b>el carácter que se forma</b>: los más chicos dejan el molino…',
    texto: `<i>«Se puede dar a cualquier comunidad, y aun al mundo entero, cualquier carácter general, del mejor al peor, del más ignorante al más ilustrado, aplicando los medios adecuados.»</i> <small>(Owen, A New View of Society, primer ensayo, 1813)</small><br><br>Un hombre de levita mira desde la puerta de su casa el patio de la escuela, donde los más chicos marchan al son de una flauta. «El carácter del hombre se forma para él, y no por él», dice. ⚖️ Lo dice el dueño de la fábrica: lo presentó como humanidad y también como buen negocio, y decidía por todos.<br><br><b>Adoptar el carácter que se forma</b>: <b>los menores de diez años ya no van a la hilandería</b>, y <b>la jornada se acorta</b>: el molino rinde menos pero cansa la mitad, la escuela rinde más, el ánimo de la aldea sube y su carácter puede llegar más alto. Para siempre en New Lanark.`
  },
  rousseau: {
    costo: 3e22, transicion: 20,   // llega con el Emilio dominado (el primero en el orden) y se lo recibe hacia el minuto 5 (balance-epoca17.md)
    brindis: '🌳 Yverdon adopta <b>la educación negativa</b>: que el niño descubra…',
    texto: `<i>«Que no sepa nada porque se lo dijiste, sino porque lo entendió él mismo; que no aprenda la ciencia: que la invente.»</i> <small>(Rousseau, Emilio, libro III)</small><br><br>Un hombre de caftán y gorro de piel se para al pie del camino de la colina, en las afueras de la villa, y mira a los niños que vuelven del paseo. No dice nada: mira cómo uno da vuelta una castaña en la mano. Pestalozzi crió a su propio hijo con el Emilio en la mano, y anotó en un diario dónde no funcionaba.<br><br><b>Adoptar la educación negativa</b>: <b>cada niño empieza solo por su cosa</b> (el primer paso lo da él), y <b>del paseo llegan niños que arman solos su lección entera</b>: traen su cosa, tardan más y lo entienden el doble. Para siempre en Yverdon.`
  },
  vittorino: {
    costo: 2e18, transicion: 20,   // llega con los studia humanitatis dominados (terceros en el orden) y se lo recibe hacia el minuto 8 (balance-epoca16.md)
    brindis: '🏃 Florencia adopta <b>la casa alegre</b>: letras, juego y taller…',
    texto: `<i>«No todos están llamados a ser juristas, médicos o filósofos, ni todos tienen grandes dones; pero todos fuimos hechos para la vida en común.»</i> <small>(Vittorino da Feltre, según su alumno Prendilacqua)</small><br><br>Un maestro bajito, de túnica gastada, entra al patio de la bottega. Mira a los aprendices que muelen colores desde el alba y dice: «Que lean un rato, que corran un rato, que coman juntos. Un muchacho entero aguanta mejor lo difícil». En Mantua tenía a los hijos del marqués junto a niños pobres que no pagaban, y a las niñas leyendo griego.<br><br><b>Adoptar la casa alegre</b>: la misma bottega, otra pedagogía: <b>dos peldaños arriba sale la mitad de las veces</b> (y si sale, el aprendiz sube los dos), <b>al borde se tarda menos y los retoques pesan la mitad</b>, y <b>el que pinta a su nivel crece el doble</b>. Para siempre en Florencia.`
  },
  bloom: {
    costo: 2.5e22, transicion: 20,   // llega con el tutor dominado y se recibe cuando alcanza (a medir con el bot: balance-epoca21.md)
    brindis: '🎯 El valle adopta <b>las dos sigmas</b>: un tutor para cada uno…',
    texto: `<i>«Lo que una persona en el mundo puede aprender, casi todas pueden aprenderlo, si se les dan las condiciones adecuadas.»</i> <small>(Human Characteristics and School Learning, 1976)</small><br><br>Un señor de anteojos se baja en la parada con una carpeta llena de gráficos. En el patio abre uno: dos campanas, una corrida bien a la derecha de la otra. «Esta es la clase de siempre, y esta, los que tuvieron un tutor para ellos solos. El problema nunca fue el tutor: es que no alcanzaban para todos.» Mira la chispa azul que acompaña a una estudiante, y se queda callado un rato.<br><br><b>Adoptar las dos sigmas</b>: <b>cada uno que entendió rinde el doble</b> en lo que aprende el valle, y <b>preguntar como tutor tarda un cuarto menos</b>. Para siempre en el valle.`
  },
  zhuxi: {
    costo: 2e16, transicion: 20,   // llega con los impresos (hacia el minuto 9) y se recibe enseguida (bot 2026-10-06; balance-epoca15.md, «Zhu Xi»): su regla vale para los que empiezan a leer con él
    brindis: '⛰️ Kaifeng adopta <b>el leer despacio</b>: estudiar para entender…',
    texto: `<i>«Los sabios de antes no enseñaban para que la gente memorizara y escribiera ensayos, y así pescara fama y un sueldo.»</i> <small>(Las reglas de la Gruta del Ciervo Blanco, 1180)</small><br><br>Un letrado de túnica sencilla entra a la sala de los clásicos. Viene de un siglo que todavía no llega: nació cuando Kaifeng ya había caído, y la conoce por los libros. Mira a los candidatos que recitan de memoria los ensayos impresos de Jianyang y dice: «Lean en orden, y de a poco. Lean hasta saberlo, y piénsenlo. Y después pregúntense qué tiene que ver con ustedes. El que entiende aprueba igual, y además sabe enseñar».<br><br><b>Adoptar el leer despacio</b>: la misma escuela, otra pedagogía: <b>estudiar para entender rinde como memorizar</b>, y <b>los que entienden enseñan mejor</b>. Estudiar deja de ser prepararse para la prueba, para siempre.`
  },
  quintiliano: {
    costo: 5e14, transicion: 20,   // llega con el rétor dominado (hacia el minuto 9) y se puede recibir hacia el 13 (bot 2026-10-05; balance-epoca14.md)
    brindis: '📕 Roma adopta <b>la escuela sin férula</b>: la alabanza y la emulación…',
    texto: `<i>«Que se azote a los que aprenden, no lo quisiera de ninguna manera: es cosa fea y de esclavos.»</i> <small>(Institutio I, 3, 14)</small><br><br>Un rétor de toga gastada entra al pórtico del ludus a la hora de la lección. Mira la férula colgada en la pared, mira a un niño que tiembla, y dice: «Si un niño no aprende con la alabanza, menos va a aprender con los golpes. Denles letras de marfil para jugar; háganlos competir, que el que gana se alegre y el que pierde quiera ganar. Y miren a cada uno: no hay dos iguales».<br><br><b>Adoptar la escuela sin férula</b>: la misma escuela, otra pedagogía: <b>el juego deja de ser lento</b> (avanza ×1,35, más del doble que antes), <b>el que pasa a tiempo arrastra a sus compañeros</b> (la emulación: +5 % de avance a los de su sala, si se enseña jugando) y <b>la férula pesa el doble en el ánimo</b>: ya todos saben que humilla. Con Quintiliano, enseñar jugando le gana a la férula.`
  },
  resnick: {
    costo: 1.5e22, transicion: 20,   // llega con Scratch (la cuarta en el orden), hacia el minuto 8 (balance-epoca20.md)
    brindis: '🐱 El barrio adopta <b>el remix</b>: lo que se comparte vuelve rehecho…',
    texto: `<i>Lo que un niño hace, otro lo toma, lo cambia y lo devuelve.</i> <small>(la idea del remix en Scratch, 2007)</small><br><br>Llega por la avenida con una laptop abierta y un gato en la pantalla: <b>Mitchel Resnick</b>, como herencia, con Scratch. Mira la red del barrio y las ventanas encendidas en azul, y dice que lo que se comparte vuelve rehecho, y corre otra vez desde ahí. Recibirlo cuesta saber, y su regla tiene su contracara: el remix multiplica lo que pasa entre los conectados.`
  },
  papert: {
    costo: 1.5e22, transicion: 20,   // llega con los procedimientos y la depuración (la tercera en el orden), hacia el minuto 6-8 (balance-epoca19.md)
    brindis: '🐢 La sala adopta <b>depurar, no borrar</b>: el error es información…',
    texto: `<i>«El niño programa a la computadora.»</i> <small>(paráfrasis de Mindstorms, 1980)</small><br><br>Llega por el puente de Harvard un hombre de barba con un libro bajo el brazo: <b>Seymour Papert</b>. Mira la pared con los dibujos torcidos y la papelera llena de programas borrados, y dice: «No lo borren: búsquenle el error. Y antes de correrlo, sean la tortuga: caminen la figura en el piso». Recibirlo cuesta saber, porque cambia cómo se mira cada error.`
  },
  freireAn: {
    costo: 1.5e22, transicion: 20,   // llega con las fichas de cultura (la tercera en el orden), hacia el minuto 6-8 (balance-epoca13.md)
    brindis: '🗣️ Angicos adopta <b>leer el mundo antes que la palabra</b>: los círculos componen sus propias palabras…',
    texto: `<i>«La lectura del mundo precede a la lectura de la palabra.»</i><br><br>Del pau-de-arara baja un hombre de anteojos y camisa clara: <b>Paulo Freire</b>, de visita desde Recife. Mira la pared de las palabras, la sala con los bancos, la sábana colgada, y dice: «Antes de la primera sílaba, que el círculo hable de la palabra: de dónde sale, qué le pasa a quien la dice. Después, con sus pedazos, que arme las suyas». Recibirlo cuesta saber, porque cambia cómo se elige cada noche.`
  },
  isaacs: {
    costo: 2.5e22, transicion: 20,   // llega con «lo que dicen los niños» (la cuarta en el orden), hacia el minuto 8 (balance-epoca12.md)
    brindis: '📋 Conwy adopta <b>preguntarle al niño</b>: cada uno dice lo que desea…',
    texto: `<i>«Hay que preguntarles a ellos.»</i><br><br>Por la calle mayor llega una mujer con una carpeta llena de hojas escritas por niños: <b>Susan Isaacs</b>. En Cambridge les preguntó a los evacuados qué les gustaba y qué extrañaban. Mira la sala, las casas, la lista del oficial, y dice: «Una cama no es lo mismo que un hogar. ¿Le preguntaron qué quiere?». Recibirla cuesta saber, porque cambia cómo se mira a cada niño.`
  },
  tagore: {
    costo: 1.5e22, transicion: 20,   // llega con las fiestas de las estaciones (la cuarta en el orden), hacia el minuto 8 (balance-epoca11.md; era 2,5e22: a mano no alcanzaba el 📖 y se lo recibía en el 12)
    brindis: '🌳 Santiniketan adopta <b>el bosquecillo que canta</b>: los árboles que se tocan se vuelven arboleda…',
    texto: `<i>«Donde el mundo se encuentra en un nido.»</i><br><br>Por el camino de la estación de Bolpur llega un hombre alto, de barba blanca, con la ropa del tren: <b>Rabindranath Tagore</b>, de vuelta de uno de sus viajes. Mira la khoai, lo que creció y lo que falta, y dice: «Un árbol solo da sombra. Tres que se tocan son una arboleda, como el mangal del áshram: ahí la clase canta». Recibirlo cuesta saber, porque cambia cómo se mira la arboleda.`
  },
  sarmiento: {
    costo: 3e22, transicion: 20,   // llega con la ley (la cuarta en el orden) y se lo recibe hacia el minuto 8 (balance-epoca10.md)
    brindis: '🧳 París adopta <b>los maestros que viajan en las dos direcciones</b>: el mapa se vuelve red…',
    texto: `<i>«Hay que educar al soberano.»</i><br><br>En la puerta del pabellón argentino, de hierro y vidrio, espera un baúl. Adentro, <i>De la educación popular</i> (1849), el libro de un hombre que murió en Asunción unos meses antes de la Exposición: Domingo Faustino Sarmiento. En 1847 había conocido en Estados Unidos a Horace y Mary Mann, y después hizo venir a la Argentina a 65 docentes de allá: 61 maestras y 4 maestros. Lo que dejó escrito cabe en una frase: los maestros no salen solo de París. ⚖️ Quería educar al soberano; pero en el <i>Facundo</i> partió el país entre civilización y barbarie, y puso al gaucho y al indígena del lado que había que corregir.<br><br><b>Adoptar los maestros que viajan en las dos direcciones</b>: <b>una escuela del mapa que ya tiene todos sus maestros forma cada tanto un normalista propio y lo manda a otro país</b>, adonde más rinde. El mapa deja de salir de París y se vuelve red. Para siempre en París.`
  },
  comenio: {
    costo: 6e19, transicion: 20,
    brindis: '🏫 Ámsterdam adopta <b>el todo a todos</b>: un libro, una clase, todos a la vez…',
    texto: `<i>«Nada hay en el entendimiento que antes no haya estado en los sentidos.»</i><br><br>Un viejo de barba blanca baja del barco con un baúl de manuscritos y entra a la escuela del barrio. Mira a los niños con sus cartillas, a las niñas sentadas a un lado, y dice: «Todos ellos pueden aprender, y todos juntos. No hace falta un maestro para cada uno: hace falta un libro igual para todos, con dibujos, y una clase».<br><br><b>Adoptar el todo a todos</b>: el mismo libro, otra pedagogía: <b>una cartilla sirve a una clase entera</b> (cada tres lectores atienden a uno que aprendía a medias) y el mercado de cartillas casi no se llena, para siempre.`
  },
  abelardo: {
    costo: 5.1e15, transicion: 20,   // 1/79 de cuando París iba después de Tenochtitlan (el orden de la cronología, balance-epoca8.md)
    brindis: '⚖️ París adopta <b>el sic et non</b>: dudando se llega a preguntar…',
    texto: `<i>«Dudando llegamos a preguntar; preguntando, alcanzamos la verdad.»</i><br><br>Un maestro famoso cruza el Petit Pont con una nube de estudiantes detrás. Se para en la plaza y abre un cuaderno: de un lado, lo que dicen las autoridades a favor; del otro, lo que dicen en contra. «No les voy a decir quién tiene razón. Para eso están ustedes: discutan, y lo que salga, enséñenlo.»<br><br><b>Adoptar el sic et non</b>: la misma disputa, otra pedagogía: <b>cada cuestión resuelta suma saber para toda la ciudad</b>, y en el tiempo de disputar se aprende como en el de leer. Disputar deja de ser un torneo y pasa a ser una manera de enseñar, para siempre.`
  },
  neza: {
    costo: 4.6e18, transicion: 20,   // ×77 de cuando Tenochtitlan iba después de Bagdad: lo que le dan los saberes de París (balance-epoca7.md)
    brindis: '🌺 Tenochtitlan adopta <b>la flor y el canto</b>: el canto también pinta…',
    texto: `<i>«¿Acaso de veras se vive con raíz en la tierra? No para siempre en la tierra: solo un poco aquí.»</i><br><br>Un señor con su manto de flores baja de la canoa y camina hasta la casa del canto. Escucha a los muchachos del barrio y dice: «Ese canto lo aprendieron en el telpochcalli, y lo cantan mejor que muchos del calmécac. Lo que se canta bien también se pinta. Que pinten.»<br><br><b>Adoptar la flor y el canto</b>: <b>cada canto de la tarde pinta un códice</b>, y un joven que salió del telpochcalli y cantó puede <b>pasar al calmécac</b> (la excepción que cuentan las fuentes), para siempre.`
  },
  hunayn: {
    costo: 1.5e14, transicion: 20,
    brindis: '🌙 Bagdad adopta <b>el taller de Hunayn</b>: traducir se aprende traduciendo…',
    texto: `<i>«Una traducción mal hecha es peor que ninguna.»</i><br><br>Un médico con un fajo de manuscritos de Galeno se sienta junto a la mesa de los traductores y lee por encima del hombro una frase traducida palabra por palabra. «En griego dice otra cosa. Busqué este libro por media Siria y solo encontré la mitad en Damasco. Denme a un muchacho y le enseño: el oficio no se aprende solo.»<br><br><b>Adoptar el taller</b>: la misma mesa, otra pedagogía: <b>cada traducción por el sentido forma a un aprendiz</b>, que se sienta a traducir (hasta dos asientos más), y las revisiones tardan la mitad. Traducir deja de ser un trabajo y pasa a ser una escuela, para siempre.`
  },
  hipatia: {
    costo: 5e12, transicion: 20,
    brindis: '📜 Alejandría adopta <b>la clase abierta</b>: lo catalogado sale a la calle…',
    texto: `<i>«Hasta pensar mal es mejor que no pensar.»</i> <small>(⚖️ atribuida)</small><br><br>Una mujer con el manto de los filósofos se detiene en la puerta del Museo, con un rollo de Euclides bajo el brazo. «Tienen la mitad del mundo ordenada en estantes, y la otra mitad, afuera, sin saber que existe. Déjenme leerlo en voz alta en la calle: los libros no se gastan por usarlos.»<br><br><b>Adoptar la clase abierta</b>: el mismo fondo, otra pedagogía: <b>los que aprenden a medias también aprenden de lo catalogado</b>. La Biblioteca deja de ser solo para quien lee, para siempre.`
  },
  socrates: {
    costo: 3000000000, transicion: 20,
    brindis: '🏛️ El ágora adopta <b>la mayéutica</b>: el maestro pregunta, el que aprende responde…',
    texto: `<i>«No creo saber lo que no sé.»</i><br><br>Un hombre descalzo, chato y de barba, se sienta en el escalón de la stoa y le pregunta al grammatistes qué es enseñar. El grammatistes contesta. Él vuelve a preguntar. Al rato el grammatistes ya no sabe, y el hombre sonríe: «Ahora sí podemos empezar.»<br><br><b>Adoptar la mayéutica</b>: la aporía también forma: <b>cada respuesta que un aprendiz produce adelanta la formación de un maestro</b>. Preguntar enseña a los dos lados de la pregunta, para siempre.`
  },
  ptahhotep: {
    costo: 400000, transicion: 20,
    brindis: '🪷 La Casa de la Vida adopta <b>el arte de escuchar</b>: primero el oído, después la voz…',
    texto: `<i>«No te enorgullezcas de tu saber: consulta tanto al ignorante como al sabio.»</i><br><br>Un visir anciano cruza el patio apoyado en su bastón, levanta una lasca marcada en rojo y la mira largo rato. «Este rojo puede ser un golpe o puede ser una conversación. He visto a muchos maestros marcar. Los buenos, en cambio, escuchan lo que el error dice.»<br><br><b>Adoptar el arte de escuchar</b>: la misma paleta, otra pedagogía: <b>cada devolución en rojo además forma al aprendiz que la recibe</b>. La corrección se vuelve diálogo, para siempre.`
  },
  enheduanna: {
    costo: 30000, transicion: 20,
    brindis: '🌙 La edubba adopta <b>la firma de la autora</b>: lo aprendido se escribe y se canta…',
    texto: `<i>«Yo, Enheduanna, compuse este canto: lo que se canta de noche, que el escriba lo copie al mediodía.»</i><br><br>Una sacerdotisa llega desde el templo de la luna, con una tablilla propia bajo el brazo. «Sus alumnos copian listas de pájaros. Déjeme darles algo que quieran copiar: un canto con nombre y apellido.»<br><br><b>Adoptar la firma de la autora</b>: los textos con voz propia enseñan mejor. <b>+20% de aprendizaje</b>, para siempre. Y de noche cantará a Inanna: mientras el canto quede en el aire, <b>cada copia corregida cuenta doble para la mano</b>.`
  },
  abuela: {
    costo: 100, transicion: 20,
    brindis: '🔥 El clan adopta <b>la memoria viva</b>: la historia sostiene el círculo…',
    texto: `<i>«Cuando muere un anciano, arde una biblioteca entera.»</i> <small>(Amadou Hampâté Bâ, 1960)</small><br><br>Una anciana se sienta junto al fuego sin pedir permiso: el fuego siempre fue suyo. «Los pequeños no escuchan órdenes, pero nadie se levanta a mitad de una historia. Déjame contarla.»<br><br><b>Adoptar la memoria viva</b>: la Abuela acompañará a <b>4 aprendices</b> que hoy aprenden a medias, y cada historia nueva que cuente en la velada hará que el clan entero aprenda más. Para siempre.`
  },
  dewey: {
    costo: 2000, transicion: 30,
    brindis: '🎩→🌱 El aula adopta <b>aprender haciendo</b>. Se reorganiza el aula…',
    texto: `<i>«El aprendizaje no se recibe: se hace.»</i><br><br>El profesor <b>John Dewey</b> recorre el patio y se detiene frente al huerto: «Aquí hay más lecciones que en cualquier lámina, señora Rosa. Déjeme mostrarle lo que su aula puede enseñar cuando el hacer está en el centro.»<br><br><b>Adoptar «aprender haciendo»</b>: el huerto y el pozo enseñarán como <b>4 alumnos más</b>, para siempre. Reorganizar el aula tomará 30 s.`
  },
  skinner: {
    costo: 25000, transicion: 30,
    brindis: '🎩→📦 El aula adopta la <b>instrucción programada</b>. Se reorganiza el aula…',
    texto: `<i>«La educación es lo que sobrevive cuando lo aprendido se olvida.»</i><br><br>El profesor <b>B. F. Skinner</b> observa su máquina con orgullo: «Cada alumno a su ritmo, con refuerzo inmediato, sin esperar a nadie. Deme el aula y le devuelvo eficiencia.»<br><br><b>Adoptar la instrucción programada</b>: los alumnos que hoy aprenden a medias rendirán al <b>75%</b> (las máquinas los atienden)… pero el <b>ánimo máximo baja a 90%</b>: el refuerzo en dosis altas, aburre.`
  },
  freire: {
    costo: 25000, transicion: 30,
    brindis: '🎩→🔥 El aula adopta la <b>educación popular</b>. Se abre de noche…',
    texto: `<i>«Nadie educa a nadie; nadie se educa solo. Las personas se educan entre sí, mediatizadas por el mundo.»</i><br><br><b>Paulo Freire</b> llega conversando con los vecinos: "Su radio ya no debe hablarle al pueblo, señora Rosa: debe hablar <b>con</b> el pueblo. Abra el aula de noche."<br><br><b>Adoptar la educación popular</b>: la <b>kermesse rinde +50%</b> (la comunidad es parte de la educación) y, con la radio a pleno, la señal se vuelve diálogo: <b>+3 alumnos equivalentes</b>. Sutatenza, literal.`
  }
};
let visitaAbierta = null;
const nudgesDados = new Set(); // recordatorios del pensador que espera, por clave: cada uno UNA vez por sesión
function nudgeUnaVez(clave, texto) { if (!nudgesDados.has(clave)) { nudgesDados.add(clave); toast(texto, 14000); } }
let hudinfoTimer = null; // declarado aquí (y no junto a mostrarHudInfo) porque cerrarSuperficies lo limpia y vive antes
// OJO: comparar con 'flex', no con !== 'none'. Al arrancar, el display inline está VACÍO (el none viene
// del CSS) y un !== 'none' daba "hay modal" desde el primer frame, matando todos los clics del dock.
const visible = el => el.style.display === 'flex';
const hayModal = () => visible($('visita')) || visible($('victoria'));
function cerrarSuperficies() { // baja todo lo secundario: panel, ficha y glosario. Una sola superficie de decisión a la vez
  panelActivo = null;
  ocultarFicha();
  clearTimeout(hudinfoTimer); hudinfoTimer = null;
  const hi = $('hudinfo'); hi.style.display = 'none'; hi.style.opacity = '1';
}
let victoriaPendiente = false; // la victoria se abre SOLA desde tick: si hay visita, espera su turno en vez de apilarse
/* LOS NOMBRES DE LAS ÉPOCAS (2026-12-01): una sola fuente para el era-chip y la cinta del viaje de la portada
   (juego3d/src/portada.js). Cada época: [lo que se hace ahí, el lugar]; el lugar puede ser una función (Conwy cuenta su año). */
const NOMBRES_EPOCA = { 1: ['El fogón', 'la prehistoria'], 2: ['La casa de las tablillas', 'Sumer'], 3: ['La Casa de la Vida', 'Egipto'], 4: ['El ágora', 'Atenas'], 5: ['La Biblioteca', 'Alejandría'], 14: ['Las tres escuelas', 'Roma'], 6: ['La Casa de la Sabiduría', 'Bagdad'], 15: ['El examen', 'Kaifeng'], 16: ['El taller', 'Florencia'], 17: ['La lección de cosas', 'Yverdon'], 18: ['La campana de la fábrica', 'New Lanark'], 7: ['Las escuelas del calpulli', 'Tenochtitlan'], 8: ['El claustro y la universidad', 'París'], 9: ['La imprenta', 'Ámsterdam'], 21: ['La pregunta abierta', 'hoy'], 10: ['El mapa del mundo', 'París, 1889'], 11: ['Plantar el aula', 'Santiniketan'], 12: ['Hacer sitio', () => 'Conwy, ' + (typeof S !== 'undefined' && S && S.era === 12 && typeof fechaCw === 'function' ? Math.floor(fechaCw()) : 1939)], 13: ['Elegir la palabra', 'Angicos, 1963'], 19: ['Instruir a la tortuga', 'el MIT'], 20: ['Que llegue a todos', 'Montevideo'] };
function lugarEpoca(id) { const n = NOMBRES_EPOCA[id]; return !n ? '' : typeof n[1] === 'function' ? n[1]() : n[1]; }
function rotuloEpoca(id) { const n = NOMBRES_EPOCA[id]; return n ? `Época ${numEpoca(id)} · ${n[0]} · ${lugarEpoca(id)}` : 'Época ' + numEpoca(id); }
/* LA PORTADA Y EL AGRADECIMIENTO DEL DEMO (2026-09-07). La portada se abre sola en la primera partida
   (y en cada partida nueva) y desde el botón «?»; el agradecimiento, al cerrar la tarjeta de la última
   época publicada (ULTIMA_EPOCA), una sola vez. `CONTACTO_COMENTARIOS` es el enlace del botón «Dejar un
   comentario»: un mailto: o la URL de un formulario; vacío, el botón no se muestra y queda el texto. */
const CONTACTO_COMENTARIOS = 'mailto:invoco@luislastra.cl?subject=Lumbre'; // sin backend: abre el correo del visitante con el asunto puesto; la dirección se muestra también en texto
let graciasPendiente = false;
function abrirPortada(primera) {
  $('b-empezar').textContent = primera ? 'Empezar' : 'Volver al juego';
  if ($('pt-epocas')) $('pt-epocas').textContent = epocasEnPalabras(ORDEN_EPOCAS.length);   // cuántas épocas tiene el viaje de esta partida (el 3D salta las que todavía no tienen mundo)
  $('portada').style.display = 'flex';
}
function cerrarPortada() {
  $('portada').style.display = 'none';
  if (S && !S.vioPortada) { S.vioPortada = true; guardar(); }
}
/* EL AGRADECIMIENTO DEL FINAL (2026-12-01): cuando el viaje terminó (la última época ganada), la tarjeta se arma sola con el
   viaje de esta partida (cuántas épocas, sin una lista a mano que se ponga vieja) y «Tu viaje», el resumen de lo que guarda el
   estado: el tiempo de juego, las épocas, los pensadores recibidos y los secretos hallados. Las llegadas de frontera.js
   (que llenan el título y el cuerpo antes de llamar a abrirGracias) no son el final: ahí no se toca nada. */
const LLEGADA_FINAL = { 21: 'al valle de hoy', 3: 'a la Casa de la Vida', 2: 'a la casa de las tablillas' };
function finDelViaje() {
  if (typeof S === 'undefined' || !S || S.era !== ULTIMA_EPOCA) return false;
  const F = ARCO_EPOCAS.find(a => a.era === ULTIMA_EPOCA);
  return !!(F && S[F.flag]);
}
function epocasEnPalabras(n) { return n === 1 ? 'una' : n === 21 ? 'veintiuna' : NUM_PALABRA[n] || String(n); }
function tiempoEnPartes(seg) {   // «48 min» o «5 h 12 min», con los números grandes y las unidades chicas
  const m = Math.max(1, Math.round((seg || 0) / 60)), h = Math.floor(m / 60), r = m % 60;
  return h ? `${h}<small>h</small>${r ? ` ${r}<small>min</small>` : ''}` : `${m}<small>min</small>`;
}
function cuerpoGraciasFinal() {
  const nEp = Math.min(ORDEN_EPOCAS.length, numEpoca(ULTIMA_EPOCA)), hasta = LLEGADA_FINAL[ULTIMA_EPOCA] || 'hasta el final de lo construido';
  const fiesta = !!$('mundo3d') && ULTIMA_EPOCA === 21;   // en el 3D, la fiesta del final (juego3d/src/fiesta.js) baila detrás de la tarjeta
  const pens = Object.keys(VISITAS).filter(k => estadoPensador(k) === 2).length;
  const delViaje = ORDEN_EPOCAS.slice(0, nEp), secr = secretosDelViaje().filter(z => delViaje.includes(z.era)), hall = secr.filter(z => secretoHallado(z.id)).length;
  const dato = (ic, num, et) => `<div class="gr-dato"><span class="gr-ic">${ic}</span><b>${num}</b><span class="gr-et">${et}</span></div>`;
  const datos = [
    dato('⏳', tiempoEnPartes(S.tiempoFin != null ? S.tiempoFin : S.tiempoJuego), 'de juego'),
    dato('🧭', `${nEp}`, nEp === 1 ? 'época recorrida' : 'épocas recorridas'),
    dato('🎩', `${pens}`, pens === 1 ? 'pensador recibido' : 'pensadores recibidos'),
    $('secreto') && secr.length ? dato('🔮', `${hall}<small>/${secr.length}</small>`, hall === 1 ? 'secreto hallado' : 'secretos hallados') : '',
  ].join('');
  /* en el 3D (2026-12-01) la tarjeta se sintetizó para caber entera sin desplazarse: la pregunta y la firma pasaron a la carta
     (juego3d/src/fiesta.js); el 2D sigue con su texto de siempre */
  if (fiesta) return `<p class="gr-intro">Recorriste ${nEp === 1 ? 'la primera época' : `las ${epocasEnPalabras(nEp)} épocas`} del viaje, del fogón de la Abuela ${hasta}. ` +
    `Llegaron todos, de todas las épocas, a celebrarlo contigo.</p>` +
    `<div class="gr-viaje"><div class="gr-tit">Tu viaje</div><div class="gr-datos">${datos}</div></div>` +
    `<p class="gr-demo">Un demo para mostrar las infinitas posibilidades de la didáctica dentro del aula. Una idea de Luis Lastra, desarrollada con Claude.</p>`;
  return `<p class="gr-intro">Recorriste ${nEp === 1 ? 'la primera época' : `las ${epocasEnPalabras(nEp)} épocas`} del viaje, del fogón de la Abuela ${hasta}. ` +
    `Gracias de corazón por tu tiempo y por cuidar, época a época, a quienes aprendían.${fiesta ? ' Mira: llegaron todos, de todas las épocas, a celebrarlo contigo alrededor del fuego.' : ''}</p>` +
    `<div class="gr-viaje"><div class="gr-tit">Tu viaje</div><div class="gr-datos">${datos}</div></div>` +
    `<p>Este demo nace para mostrar que un juego puede abrir <b>infinitas posibilidades de didáctica dentro del aula</b>. Seguimos trabajando en su desarrollo. Cualquier cosa, puedes comunicarte conmigo.</p>`;
}
function abrirGracias() {
  const fin = finDelViaje(), g = $('gracias');
  if (fin) {
    if (S.tiempoFin == null) S.tiempoFin = S.tiempoJuego;   // el tiempo del viaje queda fijo: la fiesta (o la aldea) sigue corriendo el reloj
    const h = g.querySelector('h2'), c = $('gracias-cuerpo');
    if (h) h.textContent = '🎉 ¡Gracias por jugar!';
    if (c) c.innerHTML = cuerpoGraciasFinal();
    if (!$('mundo3d')) $('b-gracias-cerrar').textContent = 'Seguir contemplando';   // en el 3D lo pone fiesta.js («Seguir en la fiesta»)
  }
  g.classList.toggle('final', fin);   // lo que solo va en el final (la pregunta, la pista para volver) se esconde en las llegadas de frontera.js
  const a = $('b-comentar'), d = $('gracias-direccion');
  if (CONTACTO_COMENTARIOS) { a.href = CONTACTO_COMENTARIOS; a.style.display = 'inline-block'; } else a.style.display = 'none';
  const correo = /^mailto:([^?]+)/.exec(CONTACTO_COMENTARIOS); // si el contacto es un correo, se lee también en texto (por si el navegador no abre el correo)
  d.innerHTML = correo ? `o escríbeme a <b>${correo[1]}</b>` : ''; d.style.display = correo ? 'block' : 'none';
  cerrarSuperficies(); renderHUD();
  $('gracias').style.display = 'flex';
  if (S && !S.vioGracias) { S.vioGracias = true; guardar(); }
}
function abrirVictoria() {
  if (visible($('visita'))) { victoriaPendiente = true; return; } // misma trampa del display inline vacío
  victoriaPendiente = false;
  cerrarSuperficies(); renderHUD();
  $('victoria').style.display = 'flex';
}
function pantallaVictoria(titulo, html, boton) { // la pantalla con la que un arco de época se cierra (ARCO_EPOCAS en 15); `boton`: el texto propio del botón (Conwy: «Volver al pueblo»)
  document.querySelector('#victoria h2').textContent = titulo;
  { const bs = $('b-seguir'); if (bs) { if (!bs.dataset.base) bs.dataset.base = bs.textContent; bs.textContent = boton || bs.dataset.base; } }
  // la tarjeta solo ofrece «Seguir contemplando» y el cruce se descubría por casualidad (juego de los agentes): dice dónde sigue el viaje
  const pista = S.era !== ULTIMA_EPOCA && /⏳/.test(html) && !/Ya está el saber/.test(html) ? '<br><br><small>🧭 El viaje sigue desde el dock: su chip se enciende cuando el saber alcanza.</small>' : '';   // con el saber ya juntado, el ⏳ ya dice que el reloj cruza: la línea sobraba
  $('v-texto').innerHTML = html + pista;
  abrirVictoria();
}
function cerrarModales() { // baja TODO modal y su estado (reset, fundar generación, cambio de época)
  $('visita').style.display = 'none'; $('victoria').style.display = 'none'; $('gracias').style.display = 'none';
  visitaAbierta = null; victoriaPendiente = false; graciasPendiente = false;
}
function cerrarVisita() { // salida única del modal de visita: limpia el estado y suelta la victoria que esperaba
  $('visita').style.display = 'none';
  visitaAbierta = null;
  if (victoriaPendiente) abrirVictoria();
}
/* LA ELECCIÓN DE LA GUÍA (C5): el mismo modal que las visitas, con las dos maneras de enseñar */
function abrirEleccionGuia(k) {
  visitaAbierta = 'guia:' + k;
  cerrarSuperficies(); renderHUD();
  const n = LEX().nombres[k % LEX().nombres.length], medias = mediasSinGuia(k);
  $('vi-titulo').textContent = '🔥 ¿Cómo enseñará ' + n + '?';
  $('vi-texto').innerHTML = `Hay dos maneras de enseñar, y el clan ya conoce las dos: la cacería, que coordina a muchos, y la orilla, que le hace sitio a uno.<br><br>`
    + `<b>A muchos</b>: un corro de <b>${GUIA_CORRO}</b> aprendices, y la cacería y la cosecha traen un <b>25%</b> más de recursos: coordinar a muchos es el oficio de la partida y de la siega. Conviene cuando muchos aprenden a medias o faltan recursos.<br>`
    + `<b>De cerca</b>: <b>${GUIA_CERCA}</b> pequeños a su lado, que aprenden un <b>${Math.round(CERCA_PLUS * 100)}%</b> más. Conviene cuando casi todos ya tienen quien los atienda.<br><br>`
    + `Sin ${n}, ${medias === 0 ? 'nadie aprende' : medias === 1 ? '<b>1</b> aprendiz aprende' : `<b>${medias}</b> aprendices aprenden`} a medias. La elección es para siempre.`
    + fuenteHtml({ cita: 'Bloom, 1984', rev: 'Educational Researcher 13(6)', doi: '10.3102/0013189X013006004' });
  $('b-adoptar').textContent = `A muchos · ${GUIA_CORRO}`; $('b-adoptar').disabled = false;
  $('b-luego').textContent = `De cerca · ${GUIA_CERCA}`;
  $('visita').style.display = 'flex';
}
function textoDesconfianza() { // la desconfianza y su efecto, con la MISMA fórmula que el reloj de los barcos (15-economia.js)
  const d = Math.max(0, Math.min(10, S.desconfianza || 0)), div = 1 + 0.12 * nivelTec(40);
  const cada = Math.round(BARCO_CADA * (1 + 0.25 * Math.max(0, d - 3)) / div), base = Math.round(BARCO_CADA / div);
  if (d <= 3) return { largo: `los capitanes confían (desconfianza ${Math.round(d)} de 10): un barco cada ${base} s`, corto: `Los capitanes confían: un barco cada ${base} s.` };
  return { largo: `desconfianza ${Math.round(d)} de 10 · un barco cada ${cada} s (sin desconfianza, cada ${base} s)`, corto: `Desconfianza ${Math.round(d)} de 10: un barco cada ${cada} s (sin ella, cada ${base} s).` };
}
/* LA SEGUNDA ELECCIÓN DE ALEJANDRÍA ⚖️, en el mismo modal de las visitas: ¿qué se hace con los originales de los barcos? */
function abrirEleccionOriginales() {
  if (S.era !== 5) return;
  visitaAbierta = 'originales';
  cerrarSuperficies(); renderHUD();
  $('vi-titulo').textContent = '⚖️ ¿Qué hacemos con los originales?';
  $('vi-texto').innerHTML = `Los hombres del rey revisan cada barco que entra al Gran Puerto y se llevan sus libros a la Biblioteca. Allí se copian, y al dueño se le devuelve uno de los dos.<br><br>`
    + `<b>Quedarnos el original</b>: es el texto sin errores de copista y vale más para el fondo. Así lo hacía Ptolomeo, según Galeno; y a Atenas le pidió prestados los originales de Esquilo, Sófocles y Eurípides, dejó quince talentos en prenda y prefirió perderlos. Unos pocos no se notan; muchos, sí: la noticia corre por los puertos y <b>los barcos vienen menos</b>.<br>`
    + `<b>Devolver el original y guardar la copia</b>: vale menos, pero <b>los barcos siguen viniendo confiados</b>.<br><br>`
    + `Las dos cosas pasaron. La elección se puede cambiar cuando quieras, tocando la barca del puerto.<br><b>Ahora:</b> ${textoDesconfianza().corto}`
    + fuenteHtml({ cita: 'Bagnall, 2002', rev: 'Alexandria: Library of Dreams, Proceedings of the American Philosophical Society 146(4)' });
  $('b-adoptar').textContent = 'Quedarnos el original'; $('b-adoptar').disabled = false;
  $('b-luego').textContent = 'Devolverlo y guardar la copia';
  $('visita').style.display = 'flex';
}
/* EL CATÁLOGO (el gesto de Alejandría): el rollo del muelle con su autor y su pista, y los cuatro estantes de los
   Pínakes. Táctil primero: cuatro botones grandes. Vive en Lumbre 3D (#catalogo en jugar.html); el 2D no lo tiene. */
function abrirCatalogo() {
  if (panelActivo) { panelActivo = null; renderPanel(); } // una superficie de decisión a la vez: la ficha del dock no queda abierta debajo
  const el = $('catalogo'); if (!el || !puedeCatalogar()) return false;
  cerrarSuperficies();
  const r = S.muelle[0], A = AUTORES_AL[r.a];
  $('ca-autor').textContent = A.n; $('ca-pista').textContent = '(' + A.e + ')'; // entre paréntesis: nombre y pista van en líneas separadas y se leen sin cortarse
  $('ca-original').textContent = r.o ? 'el original' : 'la copia';
  { const v = $('ca-veredicto'); if (v) v.textContent = ''; }
  $('ca-cuenta').textContent = rollosPend() > 1 ? `${rollosPend()} rollos esperan en el muelle` : 'el último rollo del muelle';
  const est = $('ca-estantes');
  if (!est.childElementCount) GENEROS_AL.forEach((G, g) => { const b = document.createElement('button'); b.className = 'estante'; b.dataset.g = g; b.innerHTML = `<span class="ico">${G.ico}</span><span>${G.n}</span>`; b.addEventListener('click', () => elegirEstante(g)); est.appendChild(b); });
  est.querySelectorAll('button').forEach(b => { b.disabled = false; b.classList.remove('bien', 'mal'); });
  el.style.display = 'flex'; el.classList.remove('abre'); void el.offsetWidth; el.classList.add('abre');
  return true;
}
function elegirEstante(g) {
  const est = $('ca-estantes'), r = S.muelle[0], A = r && AUTORES_AL[r.a];
  const ok = catalogar(g); if (ok === null) { cerrarCatalogo(); return; }
  { // veredicto inmediato dentro del modal (un <small> debajo de la cuenta; no desplaza los botones porque la cuenta ya ocupa su línea)
    let v = $('ca-veredicto'); const cu = $('ca-cuenta');
    if (!v && cu) { v = document.createElement('small'); v.id = 'ca-veredicto'; v.style.cssText = 'display:block;min-height:1.3em;font-weight:700'; cu.insertAdjacentElement('afterend', v); }
    if (v) v.textContent = ok ? 'Bien puesto' : `No: ${A ? A.n : 'ese autor'} va en ${GENEROS_AL[A ? A.g : 0].n}`;
  }
  est.querySelectorAll('button').forEach(b => { b.disabled = true; if (+b.dataset.g === g) b.classList.add(ok ? 'bien' : 'mal'); if (!ok && A && +b.dataset.g === A.g) b.classList.add('bien'); });
  setTimeout(() => { if (puedeCatalogar() && $('catalogo').style.display === 'flex') abrirCatalogo(); else cerrarCatalogo(); }, ok ? 650 : 1300);
}
function cerrarCatalogo() { const el = $('catalogo'); if (el) el.style.display = 'none'; }
/* TRADUCIR (Bagdad, el gesto): el manuscrito de la puerta de Kufa, con su obra, su autor y su lengua, y las dos maneras.
   Táctil primero: dos botones grandes. Vive en Lumbre 3D (#traducir en jugar.html); el 2D no lo tiene. */
function abrirTraducir() {
  if (panelActivo) { panelActivo = null; renderPanel(); } // una superficie de decisión a la vez: la ficha del dock no queda abierta debajo
  const el = $('traducir'); if (!el || !mesaAbierta() || !manuscritosPend()) return false;
  const m = S.manuscritos[0], O = OBRAS_BA[m.o], libres = asientosLibres();
  $('tr-lengua').textContent = `${LENGUAS_BA[O.l]} en ${NOMBRE_LENGUA_BA[O.l]}${m.rev ? ' · vuelve para revisarse' : ''}`;
  $('tr-original').textContent = O.t;
  $('tr-obra').textContent = `${O.a}, ${O.o}`;
  $('tr-arabe').textContent = O.ar;
  $('tr-mesa').textContent = libres ? `${manuscritosPend()} manuscrito${manuscritosPend() === 1 ? '' : 's'} en la puerta · ${libres} asiento${libres === 1 ? '' : 's'} libre${libres === 1 ? '' : 's'} en la mesa` : 'La mesa está llena: espera a que un traductor termine.';
  const vl = valorObra(m, 'literal'), vs = valorObra(m, 'sentido'), conH = m.rev && S.hunayn === 2 ? ' · con Hunayn, la mitad' : '';   // su aprendiz revisa en la mitad de tiempo: que se lea
  $('tr-literal').innerHTML = `<b>Palabra por palabra</b><small>${Math.round(duracionMetodo(m, 'literal'))} s${conH} · vale ${vl.toLocaleString('es')}${m.rev ? '' : ' · a veces vuelve'}</small>`;
  $('tr-sentido').innerHTML = `<b>Por el sentido</b><small>${Math.round(duracionMetodo(m, 'sentido'))} s${conH} · vale ${vs.toLocaleString('es')}</small>`;
  $('tr-literal').disabled = $('tr-sentido').disabled = !libres;
  el.style.display = 'flex';
  return true;
}
function elegirMetodo(metodo) {
  const ok = traducir(metodo); if (!ok) { cerrarTraducir(); return; }
  setTimeout(() => { if (puedeTraducir() && $('traducir').style.display === 'flex') abrirTraducir(); else cerrarTraducir(); }, 450);
}
function cerrarTraducir() { const el = $('traducir'); if (el) el.style.display = 'none'; }
/* LA PROMESA (Tenochtitlan, el gesto): el recién nacido con su nombre (y su signo, con la cuenta de los días), y las dos
   escuelas. Táctil primero: dos botones grandes. Vive en Lumbre 3D (#promesa en jugar.html); el 2D no lo tiene. */
function abrirPromesa() {
  if (panelActivo) { panelActivo = null; renderPanel(); } // una superficie de decisión a la vez: la ficha del dock no queda abierta debajo
  const el = $('promesa'); if (!el || !telpoAbierto() || !nacidosPend()) return false;
  const c = S.nacidos[0], sig = SIGNOS_TE[c.s], dias = cuentaDias();
  $('pr-nombre').textContent = c.n;
  $('pr-quien').textContent = c.g === 'a' ? 'nació una niña en el barrio' : 'nació un niño en el barrio';
  $('pr-signo').innerHTML = dias ? `${sig.ic} día <b>${sig.n}</b> (${sig.es})${sig.e ? ` · su camino: <b>${sig.e === 'c' ? 'el calmécac' : 'el telpochcalli'}</b>` : ''}` : '<i>sin la cuenta de los días, nadie sabe leer su signo</i>';
  $('pr-palabra').textContent = `«Has venido a la tierra, ${c.g === 'a' ? 'hija mía, collar mío' : 'hijo mío, pluma preciosa'}…»`;
  const okC = puedePresentar('calmecac');
  $('pr-telpo').innerHTML = `<b>Al telpochcalli</b><small>la casa de los jóvenes · sin cupo · sale a trabajar (tequio)${dias && sig.e === 't' ? ' · ×2' : ''}</small>`;
  $('pr-calme').innerHTML = `<b>Al calmécac</b><small>${!calmecacAbierto() ? 'todavía no hay calmécac' : !calmecacLibre() ? `lleno (${plazasCalmecac()} lugares)` : (S.mats.amate || 0) < 1 ? 'falta un pliego de amate 🍂' : `${plazasCalmecac() - S.calme.length} lugar${plazasCalmecac() - S.calme.length === 1 ? '' : 'es'} · 1 🍂 · pintará códices${dias && sig.e === 'c' ? ' · ×2' : ''}`}</small>`;
  $('pr-calme').disabled = !okC;
  $('pr-cola').textContent = nacidosPend() > 1 ? `esperan ${nacidosPend()} en la casa de la partera` : '';
  el.style.display = 'flex';
  return true;
}
function elegirEscuela(esc) {
  const ok = presentar(esc); if (!ok) { cerrarPromesa(); return; }
  setTimeout(() => { if (nacidosPend() && telpoAbierto() && $('promesa').style.display === 'flex') abrirPromesa(); else cerrarPromesa(); }, 450);
}
function cerrarPromesa() { const el = $('promesa'); if (el) el.style.display = 'none'; }
/* EL HORARIO (París, el gesto): la campana parte el día en cuatro tiempos y en cada uno se elige la tarea. Táctil
   primero: una fila por tiempo con sus cuatro botones grandes; cada toque fija el horario al momento (la campana suena).
   Vive en Lumbre 3D (#horario en jugar.html); el 2D no lo tiene. */
function abrirHorario() {
  if (panelActivo) { panelActivo = null; renderPanel(); } // una superficie de decisión a la vez: la ficha del dock no queda abierta debajo
  const el = $('horario'); if (!el || !campanaAbierta() || visitaAbierta) return false;
  if (!S.horario) fijarHorario(['leer', 'leer', 'leer', 'descansar']);
  const ahora = tiempoPa();
  $('ho-filas').innerHTML = TIEMPOS_PA.map((T, i) => `<div class="ho-fila${i === ahora ? ' ahora' : ''}"><div class="ho-t">${T.ic} <b>${T.n}</b><small>${T.hora}${i === ahora ? ' · ahora' : ''}</small></div><div class="ho-b">` +
    Object.keys(TAREAS_PA).map(k => `<button data-i="${i}" data-t="${k}" class="${S.horario[i] === k ? 'si' : ''}"${tareaPosible(k) ? '' : ' disabled'}>${TAREAS_PA[k].ic}<span>${TAREAS_PA[k].n}</span></button>`).join('') + '</div></div>').join('');
  const n = k => S.horario.filter(t => t === k).length;
  const ideas = [];
  ideas.push(`📖 leer: los estudiantes pagan la lección (la collecta, ~${fmt(Math.round(S.alumnos * (0.055 + 0.0055 * S.rep) * multAnimo() * DIA_PA / 4))} ${monIco()} por tiempo) y la ciudad aprende un <b>${Math.round((1.3 + 0.1 * nivelTec(58) - 1) * 100)}% más</b>`);
  ideas.push(scriptoriumAbierto() ? `✒️ copiar: un libro cada ${Math.round(COPIA_CADA / (1 + 0.15 * nivelTec(59)))} s, un pergamino cada uno (hay <b>${S.mats.pergamino || 0} 🐑</b>; <b>${S.libros || 0}</b> libros)` : '✒️ copiar: falta el scriptorium');
  ideas.push(disputaAbierta() ? `⚖️ disputar: una cuestión cada ${DISPUTA_CADA} s (esperan <b>${cuestionesPend()}</b>)${S.abelardo === 2 ? ', y se aprende como leyendo' : ''}` : '⚖️ disputar: falta la disputatio');
  ideas.push(`🎶 cantar: las horas en el coro; no cansa, el ánimo sube un poco y la ciudad aprende un <b>10% más</b>`);
  ideas.push(`🍷 descansar: el ánimo vuelve (hoy <b>${Math.round(S.animo)} de ${animoMax()}</b>; cansados, todo rinde menos)${!n('descansar') ? ' · <b>nadie descansa</b>' : ''}`);
  $('ho-ideas').innerHTML = ideas.join('<br>');
  el.style.display = 'flex';
  return true;
}
function elegirTarea(i, t) {
  if (!S.horario) return;
  const h = S.horario.slice(); h[i] = t;
  if (fijarHorario(h)) { abrirHorario(); renderHUD(); guardar(); }
}
function cerrarHorario() { const el = $('horario'); if (el) el.style.display = 'none'; }
/* COMPONER (Ámsterdam, el gesto): las obras que se pueden imprimir, con lo que tarda cada una en componerse, lo que deja y
   cómo está su mercado. Táctil primero: una tarjeta grande por obra. Vive en Lumbre 3D (#componer en jugar.html). */
function abrirComponer() {
  if (panelActivo) { panelActivo = null; renderPanel(); } // una superficie de decisión a la vez: la ficha del dock no queda abierta debajo
  const el = $('componer'); if (!el || !prensaAbierta() || visitaAbierta) return false;   // una decisión a la vez: con una visita abierta, la imprenta espera
  S.obrasVistas = Object.keys(OBRAS_AM).filter(k => obraAbierta(k));   // lo nuevo de la prensa ya se vio: el rótulo deja de insistir
  const F = S.forma;
  $('co-estado').innerHTML = !F ? 'La prensa está quieta.' : F.fase === 'componer' ? `En la prensa se compone ${OBRAS_AM[F.o].ic} <b>${OBRAS_AM[F.o].n}</b> (${Math.max(0, Math.round(compTiempo(F.o) - F.t))} s).` : `En la prensa: ${OBRAS_AM[F.o].ic} <b>${OBRAS_AM[F.o].n}</b>, ${F.tiradas} tirada${F.tiradas === 1 ? '' : 's'} · hay <b>${S.mats.pliego || 0} 📄</b>.`;
  $('co-obras').innerHTML = Object.entries(OBRAS_AM).map(([k, O]) => {
    const ok = obraAbierta(k), d = S.demanda[k] ?? 1, esta = F && F.o === k, pago = Math.round((O.pago[0] + O.pago[1] * S.rep) * d);
    const da = [`${fmt(pago)} ${monIco()} por tirada`]; if (O.lectores) da.push(`👓 +${O.lectores * (k === 'cartilla' && didacticaLista() ? 1.5 : 1)} lectores`); if (O.rep) da.push('⭐ renombre'); if (O.saber >= 20) da.push('📖 saber');
    return `<button data-o="${k}" class="${esta ? 'si' : ''}"${ok && !esta ? '' : ' disabled'}><span class="ic">${O.ic}</span><b>${O.n.replace(/^(un|una|el) /, '')}</b>` +
      `<small>${!ok ? `falta ${minusNom(BALANCE.tecnologias[O.pide].nombre)}` : esta ? 'en la prensa' : `se compone en ${Math.round(compTiempo(k))} s`}</small>` +
      `<small>${ok ? da.join(' · ') : O.dice}</small><span class="dem"><i style="width:${Math.round(d * 100)}%"></i></span><small class="dt">el mercado hoy: ${d > 0.7 ? 'muchos compran' : d > 0.35 ? 'algunos compran' : 'casi nadie compra'}</small></button>`;
  }).join('');
  el.style.display = 'flex';
  return true;
}
function elegirObra(o) { if (componer(o)) abrirComponer(); }
function cerrarComponer() { const el = $('componer'); if (el) el.style.display = 'none'; }
/* EL MAPA DEL MUNDO (la Exposición de París, el gesto, era10-plan): arriba, un mapa chico que solo orienta (los ocho con el
   sello de su ley, París, los viajes en curso como flechas y las zonas grises, tocables, con su frase); debajo, una fila por
   país (el sello de la ley en tres estados, la barra de maestros contra los niños que esperan y el icono del viaje),
   ordenadas con la ley que se acerca primero. El primer toque elige la fila y muestra «Mandar»; el segundo abre el detalle.
   El atajo «Repartir parejo» manda en ronda sin mirar la ley. Táctil primero: cabe en 390 px y nada tocable baja de 36 px.
   Vive en Lumbre 3D (#mapa en jugar.html); con el modal abierto el tiempo se detiene (enPausa). */
let maSel = null, maDet = null, maGris = null;
function ordenMapaEx() {   // la ley que se acerca primero; después, los que ya no esperan ley
  return PAISES_EX.slice().sort((a, b) => { const pa = proximaLeyEx(a), pb = proximaLeyEx(b); if (pa && pb) return pa[0] - pb[0]; if (pa) return -1; if (pb) return 1; return PAISES_EX.indexOf(a) - PAISES_EX.indexOf(b); });
}
function selloEx(L) { return `<span class="sello s${L}" title="${LEY_TXT_EX[L]}" aria-label="${LEY_TXT_EX[L]}"></span>`; }
function barraEx(P) {
  const s = estEx(P), va = enCaminoEx(P), n = Math.max(P.ninos, s.m + va);
  let h = ''; for (let i = 0; i < n; i++) h += `<i class="${i < s.m ? (i >= P.ninos ? 'demas' : 'si') : i < s.m + va ? 'va' : ''}${i >= P.ninos ? ' fuera' : ''}"></i>`;
  return `<span class="barra" title="${s.m} de ${P.ninos} maestros${va ? `, ${va} en camino` : ''}">${h}</span>`;
}
function mundoEx() {   // el SVG del mapa chico
  const XY = (lon, lat) => mapaXY(lon, lat).map(v => v.toFixed(1)).join(',');
  let h = `<svg viewBox="0 0 360 135" preserveAspectRatio="none" aria-hidden="true"><defs><marker id="ma-punta" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker></defs>`;
  for (const C of CONTINENTES_EX) h += `<polygon points="${C.map(p => XY(p[0], p[1])).join(' ')}"/>`;
  const [px, py] = mapaXY(PARIS_EX.lon, PARIS_EX.lat);
  for (const v of (S.viajesEx || [])) {   // las flechas de los viajes en curso: de París, o (con Sarmiento) de otro país
    const P = paisEx(v.p), O = v.de ? paisEx(v.de) : PARIS_EX, [x0, y0] = mapaXY(O.lon, O.lat), [x1, y1] = mapaXY(P.lon, P.lat), f = Math.min(1, v.t / v.dur);
    h += `<line class="ruta${v.de ? ' red' : ''}"${v.de ? ' marker-end="url(#ma-punta)"' : ''} x1="${x0.toFixed(1)}" y1="${y0.toFixed(1)}" x2="${x1.toFixed(1)}" y2="${y1.toFixed(1)}"/><circle class="viaja" cx="${(x0 + (x1 - x0) * f).toFixed(1)}" cy="${(y0 + (y1 - y0) * f).toFixed(1)}" r="2.6"/>`;
  }
  for (const P of PAISES_EX) { const [x, y] = mapaXY(P.lon, P.lat); h += `<circle class="pais l${leyDeEx(P)}${maSel === P.k ? ' sel' : ''}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${maSel === P.k ? 4.2 : 3}"/>`; }
  h += `<circle class="paris" cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="2.4"/></svg>`;
  for (const G of GRISES_EX) { const [x, y] = mapaXY(G.lon, G.lat); h += `<button type="button" class="gris${maGris === G.k ? ' si' : ''}" data-g="${G.k}" style="left:${(x / 3.6).toFixed(2)}%;top:${(y / 1.35).toFixed(2)}%" aria-label="${G.n}" title="${G.n}"><i></i></button>`; }
  return h;
}
function abrirMapa() {
  if (panelActivo) { panelActivo = null; renderPanel(); } // una superficie de decisión a la vez: la ficha del dock no queda abierta debajo
  const el = $('mapa'); if (!el || !normalExAbierta() || visitaAbierta) return false;
  const N = esperanEx(), N0 = primeroEx(), par = N0 && N0.par, n = par ? 2 : 1, ano = Math.floor(anoEx());
  const prox = ordenMapaEx().find(P => proximaLeyEx(P)), viajan = (S.viajesEx || []).length;
  $('ma-titulo').textContent = N ? (par ? '¿Adónde va la pareja?' : '¿Adónde va el normalista?') : 'El mapa del mundo';
  $('ma-estado').innerHTML = (!hayDestinoEx() ? `<div class="reloj">🏫 Todas las escuelas del mapa tienen sus maestros: los normalistas que egresan se quedan a enseñar en París${S.parisEx ? ` (ya son <b>${S.parisEx}</b>)` : ''}.</div>` : '') + `${N ? `Esperan <b>${N}</b>${par ? ' (de a dos: un maestro y una maestra)' : ''} · si nadie decide, en <b>${Math.max(1, Math.ceil(AUTO_EX - N0.t))} s</b> va solo adonde faltan más maestros` : !hayDestinoEx() ? 'Nadie espera: los que egresan se quedan a enseñar en París' : 'Nadie espera: el próximo normalista ya estudia'}` +
    ` · 📓 <b>${S.mats.cuadernos || 0}</b> cuadernos para los útiles${viajan ? ` · en camino: <b>${viajan}</b>` : ''}` +
    `<div class="reloj">🕰️ <b>${ano}</b> · ${prox ? `la próxima ley: <b>${prox.n}</b>, en ${proximaLeyEx(prox)[0]}` : (() => { const f = PAISES_EX.filter(P => ocupadosEx(P) < P.ninos).sort((a, b) => (b.ninos - ocupadosEx(b)) - (a.ninos - ocupadosEx(a))); return f.length ? `ya llegaron todas las leyes; todavía faltan maestros en ${f.slice(0, 3).map(P => `${P.n} (${P.ninos - ocupadosEx(P)})`).join(', ')}` : 'ya llegaron todas las leyes, y cada país tiene sus maestros: los que egresen todavía pueden ir adonde sobran, y cuando ningún país acepte más, se quedan a enseñar en París'; })()}${S.sarmiento === 2 ? ' · 🌐 los maestros viajan en las dos direcciones' : ''}</div>`;
  const G = GRISES_EX.find(g => g.k === maGris), vRed = (S.viajesEx || []).find(v => v.de);
  // la frase de la zona gris va DENTRO del mapa, encima del dibujo: el mapa no se mueve y el toque siguiente cae donde se ve
  $('ma-mundo').innerHTML = mundoEx() + (G ? `<div class="gris-dice"><b>${G.n}.</b> ${G.dice}${G.fuente ? `<br><small>Fuente: ${G.fuente}</small>` : ''}</div>` : '');
  $('ma-gris').innerHTML = vRed ? `🌐 <b>De ${paisEx(vRed.de).n} a ${paisEx(vRed.p).n}</b>: ${S.vioRedEx && (S.redEx || 0) <= 1 ? 'la primera flecha que no sale de París' : 'una escuela llena manda un maestro propio'} (la flecha roja).` : '';
  $('ma-gris').style.display = vRed ? '' : 'none';
  const lista = $('ma-paises'), y0 = lista.scrollTop;
  lista.innerHTML = ordenMapaEx().map(P => {
    const s = estEx(P), L = leyDeEx(P), pr = proximaLeyEx(P), cabe = cabeEx(P, n), ok = N && cabe, va = enCaminoEx(P), sel = maSel === P.k, det = maDet === P.k;
    const sub = pr ? `${LEY_TXT_EX[L]} · la ley llega en <b>${pr[0]}</b>` : `${LEY_TXT_EX[L]}${P.k === 'chile' ? ' · la obligatoria, en 1920' : ''}`;
    const estado = !cabe ? (pr ? `espera la ley: tiene los maestros que acepta antes (${topeEx(P)})` : 'ya tiene todos los maestros que caben') : s.m >= P.ninos ? `ya tiene sus maestros: ${n > 1 ? 'la pareja rinde' : 'uno más rinde'} poco` : '';
    return `<div class="fila${sel ? ' sel' : ''}${!cabe ? ' llena' : ''}"><button type="button" class="pais" data-p="${P.k}" aria-expanded="${sel}"><span class="ic">${P.ic}</span><span class="nom"><b>${P.n}</b><small>${sub}</small></span>${selloEx(L)}${barraEx(P)}<span class="via">${VIA_EX[P.via]}<small>${Math.round(viajeDurEx(P))} s</small></span></button>` +
      (sel ? `<div class="accion">${estado ? `<small class="es">${estado}</small>` : ''}<button type="button" class="mandar" data-mandar="${P.k}"${ok ? '' : ' disabled'}>${VIA_EX[P.via]} ${N ? `Mandar ${par ? 'la pareja' : 'al normalista'} a ${P.n}` : 'No hay nadie esperando'}<small>${Math.round(viajeDurEx(P) * ((S.mats.cuadernos || 0) >= 1 ? 1 : SIN_UTILES_EX))} s de viaje${(S.mats.cuadernos || 0) >= 1 ? '' : ' (sin útiles, tarda más)'} · ${s.m} de ${P.ninos} maestros${va ? `, ${va} en camino` : ''}</small></button>${det ? '' : '<small class="toca">Toca otra vez la fila para ver su ley.</small>'}</div>` : '') +
      (sel && det ? `<div class="det"><b>${P.n}:</b> ${P.dice}. ${P.nota}<br>${P.leyes.length ? P.leyes.map(q => `📜 <b>${q[0]}</b>: ${q[2]}.`).join('<br>') : `📜 ${LEY_TXT_EX[L]} desde antes de esta época.`}${s.ma ? `<br>👩‍🏫 ${s.ma} ${s.ma === 1 ? 'maestra' : 'maestras'}: la escuela enseña también a las niñas.` : '<br>👧 Sin maestras, sus escuelas enseñan sobre todo a los niños.'}</div>` : '') + `</div>`;
  }).join('');
  lista.scrollTop = y0;   // al redibujar, la lista queda donde estaba (antes volvía arriba y el toque siguiente caía en otra fila)
  const filaSel = maSel && lista.querySelector(`.fila.sel`);
  if (filaSel) { const r = filaSel.getBoundingClientRect(), q = lista.getBoundingClientRect(); if (r.bottom > q.bottom) lista.scrollTop += r.bottom - q.bottom + 4; else if (r.top < q.top) lista.scrollTop -= q.top - r.top + 4; }
  const bp = $('b-mapa-parejo'), ne = esperanEx();
  bp.style.display = ne > 0 && (S.enviadosEx || 0) >= 2 ? '' : 'none';
  bp.innerHTML = `🎲 Repartir parejo <small>manda ${ne === 1 ? 'al que espera' : `a los ${ne} que esperan`} en ronda · no mira la ley</small>`;
  el.style.display = 'flex';
  return true;
}
function tocarMapa(e) {   // un solo escuchador para todo lo tocable del modal
  const b = e.target.closest('button'); if (!b || b.disabled) return;
  if (b.dataset.mandar) { if (mandarEx(b.dataset.mandar, 'mano')) { maDet = null; if (esperanEx()) maSel = null; } abrirMapa(); return; }
  if (b.dataset.p) { const k = b.dataset.p; if (maSel === k) maDet = maDet === k ? null : k; else { maSel = k; maDet = null; } abrirMapa(); return; }
  if (b.dataset.g) { maGris = maGris === b.dataset.g ? null : b.dataset.g; abrirMapa(); return; }
}
function cerrarMapa() { const el = $('mapa'); if (el) el.style.display = 'none'; maGris = null; }
/* LA RED DEL BARRIO (Montevideo, el gesto: QUE LLEGUE A TODOS; era20-plan). El barrio de 12 casas con la MISMA disposición que el
   tablero 3D (las coordenadas locales de `BARRIO_MVD`), sus líneas y lo que llega a cada casa (dos iconos como máximo). La maestra
   elige dos casas por donde entra lo que manda (o una visita, que cuesta las dos); el recorrido se anima en 3 s como máximo. */
let redSel = [], redVisita = false;
function abrirRedMvd() {
  if (panelActivo) { panelActivo = null; renderPanel(); }
  const el = $('red'); if (!el || !redMvdAbierta() || visitaAbierta) return false;
  volverRedMvd();   // abrir la red es volver a decidir
  const C = casasMvd(), e = S.envioMvd, R0 = S.recorridoMvd, W = 336, H = 250;
  const col = x => x < 0 ? x + 4.35 : x > 0 ? 4 + (x - 1.35) : 3.5;   // la disposición del tablero (las hileras, el orden y las esquinas), con las casas a 42 px: B1-B4 · C1-C4 abajo, A1 A2 · escuela · A3 A4 arriba
  const X = p => Math.round(20 + col(p[0]) * 42), Y = p => Math.round(44 + p[1] / 3 * 156);
  const pos = {}; BARRIO_MVD.casas.forEach(c => { pos[c.id] = [X(c.p), Y(c.p)]; });
  const fresco = R0 && (S.tiempoJuego - R0.t) < 4;
  let svg = `<svg viewBox="0 0 ${W} ${H}" class="mapa" aria-hidden="true"><rect x="${X([0, 0]) - 22}" y="${Y([0, 0]) - 20}" width="44" height="40" rx="6" class="esc"/><text x="${X([0, 0])}" y="${Y([0, 0]) + 4}" class="esct">escuela</text>`;
  lineasMvd().forEach(l => {   // entre dos casas pegadas (hermanos y vecinos de la misma hilera) la línea quedaba tapada por las casas: va en arco por debajo
    const [x1, y1] = pos[l.a], [x2, y2] = pos[l.b], cls = `lin${[conexionMvd(l.a), conexionMvd(l.b)].every(c => c === 'laptop') ? ' net' : ''}`;
    svg += y1 === y2 && Math.abs(x2 - x1) < 50 ? `<path d="M${x1} ${y1 + 20} Q${(x1 + x2) / 2} ${y1 + 40} ${x2} ${y1 + 20}" fill="none" class="${cls}"/>` : `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="${cls}"/>`;
  });
  svg += '</svg>';
  const casas = BARRIO_MVD.casas.map(c => {
    const k = C[c.id], con = conexionMvd(c.id), [x, y] = pos[c.id], sel = redSel.includes(c.id), llego = fresco ? (R0.v[c.id] || 0) : 0, d = fresco && R0.orden[c.id] !== undefined ? Math.min(2.6, R0.orden[c.id] * 0.45) : 0;
    const ic = ICONO_CON_MVD[con] + (con === 'compartido' ? '<sup>×3</sup>' : '');
    return `<button type="button" class="casa${sel ? ' sel' : ''}${k.apagada ? ' apagada' : ''}${llego ? ' llega' : ''}" data-casa="${c.id}" style="left:${x - 20}px;top:${y - 24}px;--luz:${Math.min(1, k.luz).toFixed(2)};--d:${d}s" aria-label="casa ${c.id}"><span class="ic">${ic}</span><small>${c.id}${cierreMvd() && !k.apagada && k.sin >= 3 ? ` · ${k.sin}` : ''}</small></button>`;
  }).join('');
  $('red-barrio').innerHTML = svg + casas;
  const cuenta = cierreMvd() && BARRIO_MVD.casas.some(c => !C[c.id].apagada && C[c.id].sin >= 3);   // el número junto a una casa: los envíos seguidos que no le llegaron (con 5 se apaga); antes del cierre no cuenta, y no se muestra
  $('red-estado').innerHTML = `📶 <b>${S.mats.datos || 0}</b> datos · <b>${encendidasMvd()}</b> de 12 ventanas encendidas${cierreMvd() && !reabiertaMvd() ? ' · 🏠 la escuela está cerrada' : ''}${cuenta ? `<br><small>El número junto a una casa: los envíos seguidos que no le llegaron; con ${APAGA_MVD}, su ventana se apaga.</small>` : ''}`;
  const sa = redSel.map(id => `<b>${id}</b> ${ICONO_CON_MVD[conexionMvd(id)]}`).join(' y ');
  $('red-envio').innerHTML = e ? `${e.ic} Para mandar: <b>${e.n}</b>${e.laptop ? ' <small>(pide laptop)</small>' : e.papel ? ` <small>(no va por la tele ni la radio: hay que escribir${e.k === 'mapa' ? 'lo' : 'la'}${papelMvd() ? `; el cuadernillo de papel sí ${e.k === 'mapa' ? 'lo' : 'la'} lleva` : ''})</small>` : ''}. ${redSel.length ? `Entra por ${sa}.` : 'Toca dos casas por donde entra.'}` : (R0 ? `${R0.envio.ic} Llegó a <b>${BARRIO_MVD.casas.filter(c => R0.v[c.id] > 0).length}</b> de 12 casas. El próximo envío, en un rato.` : 'Todavía no hay nada para mandar.');
  const pv = e && redSel.length ? simularEnvioMvd(redSel.length === 2 ? { tipo: 'semillas', ids: redSel } : { tipo: 'semillas', ids: [redSel[0], redSel[0]] }, e) : null;
  const una = redSel.length === 1 ? redSel[0] : null, puedeVisita = e && una && (S.mats.datos || 0) >= VISITA_DATOS_MVD;
  $('red-acciones').innerHTML = !e ? '' : `<button type="button" class="acc" data-mandar="1" ${redSel.length === 2 ? '' : 'disabled'}>📤 Mandar <small>${pv ? `llega a ${BARRIO_MVD.casas.filter(c => pv.v[c.id] > 0).length} casas` : 'elige dos casas'}</small></button>` +
    `<button type="button" class="acc gris" data-visita="1" ${puedeVisita ? '' : 'disabled'}>🚶 Visitar ${una ? `la ${una}` : ''} <small>${una ? `· usa las dos elecciones y 1 📶` : 'elige una casa'}</small></button>`;
  const bp = $('b-red-plataforma'); bp.style.display = e ? '' : 'none';
  bp.innerHTML = '☁️ Subirlo a la plataforma <small>llega al instante a las casas con laptop, y a ninguna más</small>';
  el.style.display = 'flex';
  return true;
}
function tocarRedMvd(e) {
  const b = e.target.closest('button'); if (!b || b.disabled) return;
  if (b.dataset.casa) { const id = b.dataset.casa; redSel = redSel.includes(id) ? redSel.filter(x => x !== id) : redSel.concat([id]).slice(-2); abrirRedMvd(); return; }
  if (b.dataset.mandar && redSel.length === 2) { mandarMvd({ tipo: 'semillas', ids: redSel.slice() }, 'mano'); redSel = []; abrirRedMvd(); return; }
  if (b.dataset.visita && redSel.length === 1) { mandarMvd({ tipo: 'visita', id: redSel[0] }, 'mano'); redSel = []; abrirRedMvd(); return; }
}
function cerrarRedMvd() { const el = $('red'); if (el) el.style.display = 'none'; redSel = []; }
/* LA SALA DE COMPUTACIÓN (el MIT, el gesto: INSTRUIR A LA TORTUGA; era19-plan). No es un puzle de programación: la protagonista
   es LA FILA de los proyectos que vienen (con cuántas fichas pide cada uno); en el puesto que espera, las fichas que se repiten se
   marcan solas y un toque en «Definir» las nombra; la ficha nueva entra grande a la paleta. Si un dibujo sale torcido, el tramo
   torcido señala su ficha sospechosa y se confirma con un toque. */
let toSel = null, toNueva = null;
function secuenciaMit(p) { return [...Object.entries(p.usa).map(([q, n]) => `${n > 1 ? `REPITE ${n} [` : ''}${(S.procsMit || []).includes(q) ? PROCS_MIT[q].n : `${PROCS_MIT[q].fichas} fichas de ${PROCS_MIT[q].n.toLowerCase()}`}${n > 1 ? ']' : ''}`), `${p.sueltas} sueltas`].join(' · '); }
function abrirTortuga() {
  if (panelActivo) { panelActivo = null; renderPanel(); }
  const el = $('tortuga'); if (!el || !tortugaMitAbierta() || visitaAbierta) return false;
  volverSalaMit();   // abrir la sala es volver a decidir
  const U = puestosMit(), F = filaMit(), D = S.procsMit || [];
  if (toSel === null || !U[toSel] || !(U[toSel].espera || U[toSel].errorPend)) { const j = U.findIndex(u => u.p && (u.espera || u.errorPend)); toSel = j >= 0 ? j : (toSel !== null && U[toSel] ? toSel : 0); }
  $('to-estado').innerHTML = `💾 <b>${S.mats.disquetes || 0}</b> ${(S.mats.disquetes || 0) === 1 ? 'disquete' : 'disquetes'} · en la pared <b>${S.terminadosMit || 0}</b> dibujos · 🐞 muescas <b>${S.muescasMit || 0}</b>`;
  $('to-paleta').innerHTML = `<span class="rot">La paleta</span>` + (D.length ? D.map(q => `<span class="proc${toNueva === q ? ' nueva' : ''}">${PROCS_MIT[q].ic} ${PROCS_MIT[q].n}</span>`).join('') : '<span class="vacia">todavía nada con nombre</span>');
  toNueva = null;
  $('to-fila').innerHTML = `<span class="rot">La fila</span>` + F.map(k => { const p = proyectoMit(k); return `<div class="proy"><span class="ic">${p.ic}</span><b>${p.n}</b><small>${fichasMit(p)} fichas</small><span class="usa">${Object.keys(p.usa).map(q => `<i class="${D.includes(q) ? 'si' : ''}">${PROCS_MIT[q].ic}</i>`).join('')}</span></div>`; }).join('');
  $('to-puestos').innerHTML = U.map((u, i) => { const p = u.p && proyectoMit(u.p); return `<button type="button" class="puesto${i === toSel ? ' sel' : ''}${u.espera ? ' espera' : ''}${u.errorPend ? ' torcido' : ''}" data-pi="${i}"><span class="ic">${p ? p.ic : '·'}</span><small>${!p ? 'libre' : u.errorPend ? 'salió torcido' : u.espera ? 'espera' : `corre · ${Math.ceil(u.t)} s`}</small></button>`; }).join('');
  const u = U[toSel], p = u && u.p && proyectoMit(u.p);
  let det = '';
  if (p && u.errorPend) {
    const sosp = Object.keys(p.usa)[0] ? PROCS_MIT[Object.keys(p.usa)[0]].n : 'GIRA';
    det = !depurarMitListo() ? `<div class="dib">${p.ic} <b>${p.n}</b> salió distinto. Todavía no se sabe buscar el error (es la regla que trae Papert): se borra y se escribe de nuevo.</div><div class="dos"><button type="button" class="acc gris" data-borrar="1">🗑️ Borrar y escribirlo de nuevo <small>todo el programa otra vez</small></button></div>` : `<div class="dib">${p.ic} <b>${p.n}</b> salió distinto: el tramo torcido señala <b class="sosp">${(S.procsMit || []).includes(Object.keys(p.usa)[0]) ? sosp : 'GIRA 90'}</b>.</div><div class="dos"><button type="button" class="acc" data-dep="1">🐞 Es esa ficha <small>se arregla y deja una muesca${companeroMit() ? ' (aprenden los dos)' : ''}</small></button><button type="button" class="acc gris" data-borrar="1">🗑️ Borrar y escribirlo de nuevo <small>todo el programa otra vez</small></button></div>`;
  } else if (p && u.espera) {
    const C = candidatosMit(p);
    det = `<div class="dib">${p.ic} <b>${p.n}</b>: ${secuenciaMit(p)}.</div><div class="dos">` + C.map(q => { const aqui = (p.usa[q] || 0) * (PROCS_MIT[q].fichas - 1), fila = vienenMit(q); return `<button type="button" class="acc neutro" data-def="${q}">💾 Definir PARA ${PROCS_MIT[q].n} <small>una sesión ahora · −${aqui} fichas aquí · ${fila ? `−${fila} en la fila` : 'no está en la fila que se ve'}</small></button>`; }).join('') + `<button type="button" class="acc neutro" data-correr="1">▶ Correr así <small>${fichasMit(p)} fichas</small></button></div>`;
  } else if (p) det = `<div class="dib">${p.ic} <b>${p.n}</b> corre en la pantalla verde: ${Math.ceil(u.t)} s.</div>`;
  else det = '<div class="dib">Este puesto espera al próximo niño de la fila.</div>';
  $('to-detalle').innerHTML = det;
  const bm = $('b-tortuga-maestro'); bm.style.display = decisionesMit().length ? '' : 'none';
  bm.innerHTML = '👩‍🏫 Que lo escriba el maestro <small>sale bien al primer intento, sin errores ni procedimientos</small>';
  el.style.display = 'flex';
  return true;
}
function tocarTortuga(e) {
  const b = e.target.closest('button'); if (!b || b.disabled) return;
  if (b.dataset.pi !== undefined) { toSel = +b.dataset.pi; abrirTortuga(); return; }
  if (b.dataset.def) { if (definirMit(toSel, b.dataset.def, 'mano')) toNueva = b.dataset.def; abrirTortuga(); return; }
  if (b.dataset.correr) { correrMit(toSel, 'mano'); abrirTortuga(); return; }
  if (b.dataset.dep) { depurarMit(toSel, 'depurar'); abrirTortuga(); return; }
  if (b.dataset.borrar) { depurarMit(toSel, 'borrar'); abrirTortuga(); return; }
}
function cerrarTortuga() { const el = $('tortuga'); if (el) el.style.display = 'none'; toSel = null; }
/* LA SALA DEL CÍRCULO (Angicos, el gesto: ELEGIR LA PALABRA; era13-plan). Arriba, el MURAL de las familias (las que se encienden,
   las que se apagan, las fijas); los cuatro círculos; tres tarjetas grandes con su palabra, su traducción chica y tres señas
   (🔤 familias nuevas, 🔥 lo que pesa, 🪜 difícil). Al tocar una tarjeta, el mural muestra qué familias se encenderían y la
   tarjeta pide confirmar con un segundo toque. La cartilla y ejercitar, botones chicos debajo. */
let paCirc = 0, paSel = null;
function abrirPalabra() {
  if (panelActivo) { panelActivo = null; renderPanel(); }
  const el = $('palabra'); if (!el || !palabraAnAbierta() || visitaAbierta) return false;
  const C = circulosAn();
  if (!C[paCirc] || !C[paCirc].espera) { const j = C.findIndex(c => c.espera); if (j >= 0) { paCirc = j; paSel = null; } }
  const c = C[paCirc], M = famAn(paCirc), prev = c && c.espera && paSel !== null && c.mazo ? PALABRAS_AN[c.mazo[paSel]] : null, s2 = prev ? senasAn(prev, paCirc) : null;
  const sem = S.mats.palabras || 0, prox = Math.max(0, Math.ceil(NOCHE_AN - (S.nocheT || 0)));
  $('pa-estado').innerHTML = `🗣️ <b>${sem}</b> ${sem === 1 ? 'palabra' : 'palabras'} · noche ${S.nochesAn || 1} · la próxima, en ${prox} s · 👥 asistencia ${Math.round(asistenciaAn() * 100)} %`;
  $('pa-mural').innerHTML = FAMILIAS_AN.map(f => { const m = M[f], b = brilloAn(f, paCirc), pv = prev && prev.f.includes(f); return `<span class="fam${m.v >= 1 ? ' si' : m.v > 0 ? ' medias' : ''}${m.fija ? ' fija' : ''}${pv ? (s2.medias ? ' prev medias' : ' prev') : ''}${DIFICILES_AN.includes(f) ? ' dura' : ''}" style="${m.v > 0 && !m.fija ? `opacity:${(0.35 + 0.65 * b).toFixed(2)}` : ''}">${f}</span>`; }).join('');
  $('pa-circulos').innerHTML = C.map((o, i) => `<button type="button" class="circ${i === paCirc ? ' sel' : ''}${o.espera ? ' espera' : ''}" data-ci="${i}"><b>${CIRCULOS_AN[i].n.replace(/^el círculo del /, 'el ').replace(/^el círculo de /, '')}</b><small>${o.espera ? 'espera su palabra' : o.ult === 'cartilla' ? 'la cartilla' : o.ult === 'ejercicio' ? 'ejercita' : `«${o.ult}»`} · 👥 ${Math.round(o.a * 20)}</small></button>`).join('');
  $('pa-tarjetas').innerHTML = c && c.espera && c.mazo ? c.mazo.map((pi, k) => { const p = PALABRAS_AN[pi], q = senasAn(p, paCirc); return `<button type="button" class="tarj${paSel === k ? ' sel' : ''}" data-k="${k}"${sem < 1 ? ' disabled' : ''}><b>${p.w}</b><small class="es">${p.es}</small><span class="senas"><span title="familias nuevas">🔤${'●'.repeat(q.abre)}${'○'.repeat(Math.max(0, 3 - q.abre))}</span><span title="lo que pesa">🔥${'●'.repeat(q.peso)}${'○'.repeat(2 - q.peso)}</span><span title="difícil">🪜${q.dificil ? '●' : '○'}</span></span>${paSel === k ? `<span class="conf">Tocar otra vez: es la de esta noche${q.medias ? ' (se aprenderá a medias)' : ''}</span>` : ''}</button>`; }).join('') : `<div class="vacio">${c && !c.espera ? 'Este círculo ya tiene su palabra de esta noche.' : 'Esperando la noche.'}</div>`;
  $('pa-detalle').innerHTML = prev ? `«<b>${prev.w}</b>»${esAn(prev)}, ${deAn(prev)}: ${s2.abre ? `enciende ${prev.f.filter(f => M[f].v < 1).join(', ')}` : 'no abre familias nuevas'}${s2.medias ? '; con sílabas trabadas antes de tiempo, a media luz' : ''}${prev.peso === 2 ? '; pesa aquí: el círculo se llena' : prev.peso === 0 ? '; no dice nada de la vida de nadie: falta alguien' : ''}.` : (apagandoseAn(paCirc).length ? `🕯️ En ${CIRCULOS_AN[paCirc].n} se apagan: ${apagandoseAn(paCirc).join(', ')}.` : `El mural del pueblo: ${FAMILIAS_AN.filter(f => muralAn()[f].v >= 1).length} de ${FAMILIAS_AN.length} familias encendidas en algún círculo.`);
  const bx = $('pa-chicos');
  bx.innerHTML = c && c.espera ? `<button type="button" class="chico" data-cartilla="1">📗 Cartilla <small>abre la que sigue, sin peso</small></button>${pasosAnListos() ? `<button type="button" class="chico" data-ejercitar="1">📘 Ejercitar <small>fija las que se apagan</small></button>` : ''}` : '';
  const bp = $('b-palabra-pidan'); bp.style.display = C.filter(o => o.espera).length >= 2 && sem >= 1 ? '' : 'none';
  bp.innerHTML = '🔥 La palabra que pidan <small>la que más pesa, en todos los círculos</small>';
  el.style.display = 'flex';
  return true;
}
function tocarPalabra(e) {
  const b = e.target.closest('button'); if (!b || b.disabled) return;
  if (b.dataset.ci !== undefined) { paCirc = +b.dataset.ci; paSel = null; abrirPalabra(); return; }
  if (b.dataset.k !== undefined) { const k = +b.dataset.k; if (paSel === k) { if (elegirPalabraAn(paCirc, k, 'mano')) paSel = null; } else paSel = k; abrirPalabra(); return; }
  if (b.dataset.cartilla) { cartillaAn(paCirc, 'mano'); paSel = null; abrirPalabra(); return; }
  if (b.dataset.ejercitar) { ejercitarAn(paCirc); paSel = null; abrirPalabra(); return; }
}
function cerrarPalabra() { const el = $('palabra'); if (el) el.style.display = 'none'; paSel = null; }
/* LA SALA DEL PUEBLO (Conwy, el gesto: HACER SITIO; era12-plan): «¿Dónde vivirá?», nunca «asignar». Arriba, la fila de los que
   esperan; abajo, las casas con sus camas libres. Se toca un niño y se iluminan solo las casas que calzan (las demás quedan
   tenues, pero se pueden elegir); se toca una casa. Se toca a un niño de una casa: «Mandar una carta» (y, con Isaacs, mudarlo).
   Cada tarjeta lleva tres iconos como máximo; las dos filas se desplazan de lado, con blancos de 44 px o más. */
let alSel = null, alCasaSel = null, alAloj = null, alSelVisto = null, alSepara = null;   // `alSepara`: la casa de una sola cama ya tocada una vez para un par de hermanos (el segundo toque los separa)
function iconosNinoCw(x) { return (x.nec || []).slice(0, 2).map(k => NECESIDADES_CW[k].ic).join(''); }
function abrirAlojar() {
  if (panelActivo) { panelActivo = null; renderPanel(); }
  const el = $('alojar'); if (!el || !alojarAbierto() || visitaAbierta) return false;
  { const sup = el.querySelector('.sup'); if (sup) sup.textContent = `La sala del pueblo · Conwy, ${Math.floor(fechaCw())}`; }   // el año sigue a los trenes (antes decía 1939 toda la época)
  const E = S.esperanCw || [], A = S.alojadosCw || [], sem = S.mats.cartas || 0, prox = S.trenesCw < TRENES_CW.length ? Math.max(0, Math.ceil(TREN_CADA_CW - (S.trenT || 0))) : null;
  if (alSel !== null && !E[alSel]) alSel = null;
  if (alAloj !== null && !A[alAloj]) alAloj = null;
  const NE = esperanNinosCw(), NX = A.filter(a => a.n >= 0.5).reduce((n, a) => n + (a.par ? 2 : 1), 0);   // un solo conteo: niños (el del rótulo); 💭 y «bien recibidos» salen del mismo estado (estadoCw)
  $('al-estado').innerHTML = `${NE ? `${NE === 1 ? 'Espera <b>1</b> niño' : `Esperan <b>${NE}</b> niños`}` : 'Nadie espera en la sala'} · ✉️ <b>${sem}</b> ${sem === 1 ? 'carta' : 'cartas'} · en las casas <b>${alojadosCuentaCw()}</b> (bien recibidos <b>${bienRecibidosCw()}</b>${NX ? ` · 💭 extrañan <b>${NX}</b>` : ''})` +
    `<div class="linea">${prox !== null ? `🚂 el próximo tren, en ${prox > 90 ? Math.round(prox / 60) + ' min' : prox + ' s'}` : '🚂 no vienen más trenes'}${S.volvieronCw ? ` · 🧳 volvieron a su ciudad: ${S.volvieronCw}` : ''}</div>`;
  $('al-ninos').innerHTML = E.length ? E.map((x, i) => `<button type="button" class="nino${alSel === i ? ' sel' : ''}${x.t > 60 || (x.n || 0) >= 0.4 ? ' espera' : ''}" data-n="${i}"><span class="ic">${iconosNinoCw(x) || '🙂'}</span><b>${nomCw(x)}</b><small>${x.vuelve ? vCw(x, 'vuelve', 'vuelven') : x.t > 60 || (x.n || 0) >= 0.4 ? vCw(x, 'espera hace rato', 'esperan hace rato') : vCw(x, oCw(x, 'recién llegad'), oCw(x, 'recién llegad'))}</small></button>`).join('') : `<div class="vacio">${prox !== null ? 'Cuando llegue el tren, aquí esperarán los niños.' : 'Ya no vienen trenes nuevos: si alguno de los que se fueron vuelve, esperará aquí.'}</div>`;
  const x = alSel !== null ? E[alSel] : null;
  if (!x || !x.par || (alSepara && libresCw(casaCw(alSepara)) !== 1)) alSepara = null;
  $('al-casas').innerHTML = CASAS_CW.map(c => {
    const T = TIPO_CASA_CW[c.tipo], lib = libresCw(c), cam = camasCw(c), calza = x && calzaCw(x, c), tenue = x && !calza, viven = A.map((a, j) => ({ a, j })).filter(o => o.a.casa === c.k);
    const ocup = viven.map(o => `<span class="vive${o.a.n >= 0.5 ? ' extrana' : ''}${alAloj === o.j ? ' sel' : ''}" data-a="${o.j}">${nomCw(o.a)}${o.a.n >= 0.5 ? ' 💭' : ''}</span>`).join('');
    return `<div class="casa${calza ? ' calza' : ''}${tenue ? ' tenue' : ''}${alCasaSel === c.k ? ' sel' : ''}" data-casa="${c.k}"><button type="button" class="elegir" data-c="${c.k}"${lib < 1 ? ' disabled' : ''}><span class="ic">${T.ic.join('')}🛏️${lib}</span><b>${T.n.replace(/^la /, '').replace(/^La /, '')}</b><small>${lib ? (lib === 1 ? 'una cama libre' : lib + ' camas libres') : 'llena'}${cam > TIPO_CASA_CW[c.tipo].camas ? ' (+1: más manos en la granja)' : ''}${c.tipo === 'tienda' ? (ocupadasCw(c) > 1 ? ' · con tantos niños, extrañan' : ' · con dos o más, extrañan') : ''}${x && x.par && lib === 1 ? (alSepara === c.k ? ' · una cama: se separarían. <b>¿Separarlos? Toca otra vez</b>' : ' · una cama: se separarían') : ''}${calza && deseoCumpleCw(x, c) ? ' · 📋 lo que desea' : ''}</small></button>${ocup ? `<div class="viven">${ocup}</div>` : ''}</div>`;
  }).join('');
  let det = '';
  if (x) {
    const calzan = CASAS_CW.filter(c => calzaCw(x, c));
    const nec = x.nec.filter(k => k !== 'hermanos').map(k => `${NECESIDADES_CW[k].ic} ${NECESIDADES_CW[k].n.replace(/^nunca vio/, vCw(x, 'nunca vio', 'nunca vieron')).replace(/^todavía no lee/, vCw(x, 'todavía no lee', 'todavía no leen')).replace(/^habla/, vCw(x, 'habla', 'hablan'))}`);
    if (x.par) nec.unshift(`👫 ${x.nom} viene con ${suHermanoCw(x)}`);
    det = `<b>${nomCw(x)}</b>: ${nec.length ? nec.join(' · ') : 'no necesita nada especial'}.${isaacsActiva() ? ` 📋 ${x.par ? x.nom + ' dice' : 'Dice'} que ${DESEOS_CW[x.deseo].n}.` : ''} ${!cabeCw(x) ? `No ${x.par ? 'quedan dos camas libres' : 'queda ninguna cama libre'} en el pueblo: ${vCw(x, 'espera', 'esperan')} en la sala hasta que se libere ${x.par ? 'otra' : 'una'}.` : calzan.length >= 5 ? `${vCw(x, 'Le', 'Les')} sirve casi cualquier casa con cama libre: mejor guardar las escasas para quien las necesita.` : calzan.length ? `${vCw(x, 'Le', 'Les')} calza${calzan.length > 1 ? 'n' : ''}: ${[...new Set(calzan.map(c => TIPO_CASA_CW[c.tipo].n))].join(', ')}.` : `Ninguna de las casas con cama libre ${vCw(x, 'le', 'les')} calza del todo: en todas ${vCw(x, 'le', 'les')} faltará algo.`}`;
  } else if (alAloj !== null) {
    const a = A[alAloj], c = casaCw(a.casa), est = estadoCw(a);
    det = `<b>${nomCw(a)}</b> ${vCw(a, 'vive', 'viven')} en ${TIPO_CASA_CW[c.tipo].n}: ${textoEstadoCw(a)}.${isaacsActiva() && (est === 'medias' || est === 'extrana') ? ` 📋 Dice que ${DESEOS_CW[a.deseo].n}.` : ''}` +
      `<div class="dos"><button type="button" class="accion" data-carta="${alAloj}"${sem >= 1 && a.n > 0.05 ? '' : ' disabled'}>✉️ Mandar una carta <small>${sem >= 1 ? loCw(a) + ' calma' : 'no hay cartas: se juntan en el buzón'}</small></button>` +
      (isaacsActiva() ? `<button type="button" class="accion" data-mudar="${alAloj}"${alCasaSel && alCasaSel !== a.casa && libresCw(casaCw(alCasaSel)) >= (a.par ? 2 : 1) ? '' : ' disabled'}>🏡 Mudar ${alCasaSel ? `a ${TIPO_CASA_CW[casaCw(alCasaSel).tipo].n}` : '<small>toca primero la casa nueva</small>'}</button>` : '') + '</div>';
  } else det = E.length ? 'Toca a un niño: se iluminan las casas que calzan con lo que necesita.' : 'Toca a un niño de una casa para ver cómo está.';
  $('al-detalle').innerHTML = det;
  if ($('al-leyenda')) $('al-leyenda').textContent = LEYENDA_CW;
  if (alSel !== null && alSel !== alSelVisto) {   // al elegir un niño, la fila de casas se corre hasta la primera que le calza (a 390 px no se veían)
    const fila = $('al-casas'), pri = fila.querySelector('.casa.calza');
    if (pri) { const dx = pri.offsetLeft - fila.offsetLeft - 4; try { fila.scrollTo({ left: Math.max(0, dx), behavior: 'smooth' }); } catch (e) { fila.scrollLeft = Math.max(0, dx); } }
  }
  alSelVisto = alSel;
  const bf = $('b-alojar-familias'); bf.style.display = E.length >= 2 && (S.trenesCw || 0) >= 1 && hayCamaCw(false) ? '' : 'none';
  bf.innerHTML = '👪 Que elijan las familias <small>cada familia elige al que parece más fácil</small>';
  el.style.display = 'flex';
  return true;
}
function tocarAlojar(e) {
  let b = e.target.closest('button, .vive');
  const tarjeta = e.target.closest('#alojar .casa');   // TODA la tarjeta de la casa es blanco (antes respondían solo sus 72 px de arriba)
  if (tarjeta && !b) b = tarjeta.querySelector('.elegir');   // tocar a uno que vive ahí lo elige a él, nunca aloja (cuarta partida a mano: con dos hermanos elegidos, tocar a Peggy en su casa los separó)
  if (!b || b.disabled) return;
  if (b.dataset.carta !== undefined) { darCartaCw(+b.dataset.carta); abrirAlojar(); return; }
  if (b.dataset.mudar !== undefined) { if (mudarCw(+b.dataset.mudar, alCasaSel)) { alAloj = null; alCasaSel = null; } abrirAlojar(); return; }
  if (b.dataset.n !== undefined) { const i = +b.dataset.n; alSel = alSel === i ? null : i; alAloj = null; alCasaSel = null; alSepara = null; abrirAlojar(); return; }
  if (b.dataset.a !== undefined) { const j = +b.dataset.a; alAloj = alAloj === j ? null : j; alSel = null; alCasaSel = null; alSepara = null; abrirAlojar(); return; }
  if (b.dataset.c !== undefined) {
    if (alSel !== null) {
      const x = (S.esperanCw || [])[alSel], c = casaCw(b.dataset.c);
      if (x && x.par && c && libresCw(c) === 1 && alSepara !== c.k) { alSepara = c.k; abrirAlojar(); return; }   // dos hermanos y una sola cama: el primer toque avisa que se separarían; el segundo, en la misma casa, los separa
      if (alojarCw(alSel, b.dataset.c, 'mano')) alSel = null; alSepara = null; abrirAlojar(); return;
    }
    alCasaSel = alCasaSel === b.dataset.c ? null : b.dataset.c; abrirAlojar(); return;
  }
}
function cerrarAlojar() { const el = $('alojar'); if (el) el.style.display = 'none'; alSel = null; alSelVisto = null; alCasaSel = null; alAloj = null; alSepara = null; }
/* LA KHOAI (Santiniketan, el gesto: PLANTAR EL AULA; era11-santiniketan-plan): la grilla de 4 × 3 hoyos (y la fila de Surul con
   Sriniketan). Se toca un hoyo libre y aparecen dos botones grandes, árbol o bancal; se toca uno plantado y dice cómo va.
   Táctil primero: cada hoyo es un botón de 80 px o más a 390 px de ancho. Vive en Lumbre 3D (#siembra en jugar.html). */
let siSel = null;
/* la marca de orientación: el templo de vidrio (blanco, con sus vidrios de colores y la cornisa calada) y los dos chhatim, dibujados
   en el borde de arriba a la izquierda de la grilla, que es donde quedan en el mundo (TEMPLO_SN y CHHATIM_SN están del lado de la
   columna 1 y la fila 1 de la khoai: el fondo del tablero) */
const TEMPLO_SVG_SN = '<svg width="78" height="34" viewBox="0 0 78 34"><rect x="0" y="31" width="78" height="3" rx="1" fill="#b8582e"/>' +
  '<rect x="3" y="12" width="38" height="19" fill="#fbf7ee" stroke="#6a4a34" stroke-width="1"/><path d="M2 12h40v-3H2z" fill="#fbf7ee" stroke="#6a4a34" stroke-width="1"/>' +
  [5, 11, 17, 23, 29, 35].map(x => `<rect x="${x}" y="5.5" width="3" height="3.5" fill="#fbf7ee" stroke="#6a4a34" stroke-width=".8"/>`).join('') +
  ['#c8402a', '#2a62a8', '#e0a828', '#3a8a4a', '#c8402a'].map((c, k) => `<rect x="${6 + k * 7}" y="16" width="4" height="9" fill="${c}"/>`).join('') +
  '<rect x="20" y="25" width="4" height="6" fill="#6a4a34"/>' +
  '<rect x="53" y="22" width="2" height="9" fill="#5a3a24"/><circle cx="54" cy="16" r="8" fill="#3f7a34"/><rect x="68" y="23" width="2" height="8" fill="#5a3a24"/><circle cx="69" cy="18" r="7" fill="#4a8a3a"/></svg>';
function abrirSiembra() {
  if (panelActivo) { panelActivo = null; renderPanel(); }
  const el = $('siembra'); if (!el || !siembraAbierta() || visitaAbierta) return false;
  const H = hoyosSn(), sem = S.mats.semillas || 0, e = estacion(), llueve = lluviasSn(), sg = Math.ceil(segHastaLluviasSn()), nK = kunjaActivo() ? kunjasSn().length : 0, som = bancalesSombraSn();
  const cuando = llueve ? '🌧️ <b>Las lluvias</b>: lo que se planta ahora prende solo y crece más rápido' : `${e.ico} ${e.el.charAt(0).toUpperCase() + e.el.slice(1)} ${e.n}: lo que se planta pide riego · las lluvias, en ${sg > 90 ? Math.round(sg / 60) + ' min' : sg + ' s'}`;
  $('si-estado').innerHTML = `🫘 <b>${sem}</b> ${sem === 1 ? 'semilla' : 'semillas'} · ${cuando}` +
    `<div class="linea">🪑 <b>${corrosSn()}</b> ${corrosSn() === 1 ? 'corro' : 'corros'} bajo los árboles${nK ? ` · 🎶 ${nK === 1 ? 'un kunja canta' : nK + ' kunjas cantan'}` : kunjaActivo() ? ' · 🎶 tres árboles grandes que se tocan harán un kunja' : ''}${som ? ` · ${som === 1 ? 'un bancal' : som + ' bancales'} a la sombra` : ''}</div>`;
  const celda = i => {
    const h = H[i], sel = siSel === i, et = etapaArbolSn(h), sombra = sombraSn(i);
    if (i >= hoyosDisponiblesSn()) return '';
    let ic = '', tx = 'libre', cl = 'hoyo';
    if (h && h.p === 'arbol') { ic = ['🌱', '🌿', '🌳'][et]; tx = ETAPAS_ARBOL_SN[et]; cl += ' arbol e' + et + (enKunjaSn(i) ? ' kunja' : ''); }
    else if (h) { const listo = h.e >= COSECHA_MIN_SN; ic = listo ? '🌾' : '🌱'; tx = sombra ? 'a la sombra' : listo ? 'cosecha' : 'bancal'; cl += ' bancal' + (sombra ? ' sombra' : ''); }
    else if (sombra) cl += ' sombraLibre';
    return `<button type="button" class="${cl}${sel ? ' sel' : ''}" data-h="${i}" aria-label="hoyo ${i + 1}: ${tx}"><span class="ic">${ic}</span><small>${tx}${h && h.riego > 0 ? ' · 🪣' : ''}${enKunjaSn(i) ? ' · 🎶' : ''}</small></button>`;
  };
  $('si-khoai').innerHTML = `<div class="orienta" aria-hidden="true">${TEMPLO_SVG_SN}<span>el templo de vidrio<br>y los dos chhatim</span></div><div class="grilla">${[...Array(12).keys()].map(celda).join('')}</div>` + (surulAbierto() ? `<div class="surul"><span>Surul</span><div class="grilla g4">${[12, 13, 14, 15].map(celda).join('')}</div></div>` : '');
  const h = siSel !== null ? H[siSel] : null;
  let acc = '';
  if (siSel !== null && !h) {
    const so = sombraSn(siSel), pa = PLANTAS_SN.arbol, pb = PLANTAS_SN.bancal;
    acc = `<div class="donde">${so ? '🌳 Este hoyo está a la sombra de un árbol: un bancal aquí rinde la mitad.' : '☀️ Este hoyo está al sol.'}${llueve ? '' : ' Fuera de las lluvias, dos niños dejan su corro esta estación para regar.'}</div>` +
      `<div class="dos"><button type="button" class="plantar" data-p="arbol"${sem >= pa.costo ? '' : ' disabled'}>${pa.ic} Árbol <small>${pa.costo} 🫘 · ${pa.dice}</small></button>` +
      `<button type="button" class="plantar" data-p="bancal"${sem >= pb.costo ? '' : ' disabled'}>${pb.ic} Bancal <small>${pb.costo} 🫘 · ${pb.dice}</small></button></div>`;
  } else if (h) {
    const et = etapaArbolSn(h);
    acc = `<div class="donde">${h.p === 'arbol' ? (et === 2 ? `🌳 Un árbol grande: bajo su copa cabe un corro entero con su maestro, y caen semillas.${enKunjaSn(siSel) ? ' Es parte de un kunja: su corro canta la canción de cada estación.' : ''}` : `${et === 1 ? '🌿 Un árbol joven: ya acoge medio corro, y da sombra a sus vecinos.' : '🌱 Un brote: todavía no es aula.'} Será grande en unos ${Math.max(1, Math.ceil((ARBOL_GRANDE_SN - h.e) / (h.lluvia ? LLUVIA_X_SN : 1)))} s.`) : (h.e < COSECHA_MIN_SN ? `🌱 Un bancal recién plantado: prende en unos ${Math.ceil(COSECHA_MIN_SN - h.e)} s, y desde ahí los niños que lo trabajan aprenden haciendo.` : sombraSn(siSel) ? '🌾 Un bancal a la sombra de un árbol: rinde la mitad.' : `🌾 Un bancal al sol: los niños que lo trabajan aprenden haciendo, y su cosecha${tallerSnListo() ? ' se vende en el taller' : ' irá al taller'} cada estación.`)}${h.riego > 0 ? ' 🪣 Lo riegan dos niños hasta que cambie la estación.' : ''}</div>`;
  }
  $('si-accion').innerHTML = acc;
  const libres = [...Array(hoyosDisponiblesSn()).keys()].filter(libreSn).length, bh = $('b-siembra-hileras');
  bh.style.display = libres >= 2 && sem >= 1 && (S.plantadosSn || 0) >= 2 ? '' : 'none';
  bh.innerHTML = '🌾 Plantar en hileras <small>alterna árbol y bancal, como una plantación · no mira la sombra</small>';
  el.style.display = 'flex';
  return true;
}
function tocarSiembra(e) {
  const b = e.target.closest('button'); if (!b || b.disabled) return;
  if (b.dataset.p && siSel !== null) { if (plantarSn(siSel, b.dataset.p, 'mano')) siSel = null; abrirSiembra(); return; }
  if (b.dataset.h !== undefined) { const i = +b.dataset.h; siSel = siSel === i ? null : i; abrirSiembra(); return; }
}
function cerrarSiembra() { const el = $('siembra'); if (el) el.style.display = 'none'; siSel = null; }
/* LAS TRES ESCUELAS (Roma, el gesto): las tres salas con sus alumnos, cada uno con su avance (la franja verde de la barra es
   «a tiempo»: de 0,9 a 1,2), su calidad (★) y adónde iría; y la férula o el juego por escuela. Tocar a un alumno lo pasa.
   Táctil primero: cada alumno es un botón grande. Vive en Lumbre 3D (#escuelas en jugar.html); el 2D no lo tiene. */
function abrirEscuelas() {
  if (panelActivo) { panelActivo = null; renderPanel(); } // una superficie de decisión a la vez: la ficha del dock no queda abierta debajo
  const el = $('escuelas'); if (!el || !ludusAbierto() || visitaAbierta) return false;
  const quint = S.quintiliano === 2;
  $('es-estado').innerHTML = `Hay <b>${S.mats.calculi || 0} ⚪</b> calculi (pasar del ludus gasta uno) · <b>${S.letrados || 0}</b> letrados · <b>${S.oradores || 0}</b> oradores${vacacionesRo() ? ' · ☀️ vacaciones: se avanza más lento' : ''}.`;
  $('es-salas').innerHTML = SALAS_RO.map((Z, e) => {
    const abierta = salaAbierta(e), lista = (S.alumnosRo || []).map((a, i) => ({ a, i })).filter(x => x.a.e === e).sort((x, y) => y.a.p - x.a.p), M = metodoSala(e);   // los más adelantados primero
    const cab = `<header><span class="ic">${Z.ic}</span><span class="tit"><b>${Z.n}</b><small>${Z.quien ? Z.quien + ' · ' : ''}${Z.edad} · ${Z.que}</small></span><span class="cupo">${abierta ? `${lista.length}/${cupoSala(e)}` : 'cerrada'}</span></header>`;
    if (!abierta) return `<section class="sala cerrada">${cab}<div class="alumnos"><div class="vacio">Abre con ${minusNom(BALANCE.tecnologias[Z.tec].nombre)}.</div></div></section>`;
    const met = `<div class="metodo"><button data-e="${e}" data-m="juego" class="${M === 'juego' ? 'si' : ''}">🎲 El juego<small>${quint ? '×1,35' : '×0,65'} · sube el ánimo</small></button><button data-e="${e}" data-m="ferula" class="${M === 'ferula' ? 'si' : ''}">🪵 La férula<small>×1,5 · ${quint ? 'baja el ánimo ×2' : e > 0 ? 'baja ánimo y calidad' : 'baja el ánimo'}</small></button></div>`;   // arriba del ludus, la férula también cuesta calidad (los casos)
    const al = lista.length ? lista.map(({ a, i }) => {
      const no = porQueNoPasa(a), dest = destinoRo(a);
      const espera = no === 'falta un calculus'; // espera su calculus: no es aburrimiento ni falta
      const estado = espera ? 'listo' : a.p > aburreDesde() ? 'aburre' : a.p >= PASA_ENTERO ? 'listo' : a.p >= PASA_DESDE ? 'medias' : '';
      const adonde = dest === 'orador' ? 'a la basílica' : dest === 'egresa' ? 'termina' : e === 0 ? 'al grammaticus' : 'al rétor';
      const txt = espera ? 'espera un calculus' : no && no !== 'todavía no' ? no : a.p < 0 ? 'empezó atrasado' : a.p < PASA_DESDE ? `aprende · ${Math.round(a.p * 100)}%` : estado === 'aburre' ? `se aburre · ${adonde}` : estado === 'listo' ? `listo · ${adonde}` : `a medias · ${adonde}`;
      const w = Math.max(0, Math.min(1, a.p / 1.2)) * 100;
      return `<button class="alumno ${estado}" data-i="${i}"${no ? ' disabled' : ''}><span class="nom">${a.n}<i title="calidad">${'★'.repeat(a.q >= 0.95 ? 3 : a.q >= 0.8 ? 2 : 1)}</i></span><span class="barra"><em></em><i style="width:${w.toFixed(0)}%"></i></span><small>${txt}</small></button>`;
    }).join('') : `<div class="vacio">${e === 0 ? 'El pedagogo trae a los niños cuando hay lugar.' : 'Nadie todavía: llegan desde la escuela de abajo.'}</div>`;
    return `<section class="sala">${cab}${met}<div class="alumnos">${al}</div></section>`;
  }).join('');
  const nL = listosRo(), bl = $('b-escuelas-listos');   // el atajo: pasar de una vez a todos los que ya están listos (lo mismo que tocarlos uno por uno, de arriba hacia abajo)
  if (bl) { bl.disabled = nL === 0; bl.innerHTML = nL ? `⏩ Pasar a los listos · <b>${nL}</b>` : 'Nadie está listo todavía'; }
  el.style.display = 'flex';
  return true;
}
function elegirAlumno(i) { if (pasarAlumno(i)) abrirEscuelas(); }
/* PASAR A LOS LISTOS: pasa a todos los que están en la ventana (p ≥ PASA_ENTERO y con lugar), de la escuela de arriba
   hacia la de abajo y del más adelantado al menos (el rétor deja lugar al grammaticus y este al ludus), como el bot. No
   apura a nadie: los que van a medias se quedan. */
function pasarListos() {
  let n = 0;
  for (let vuelta = 0; vuelta < 60; vuelta++) {
    let elegido = -1;
    for (const e of [2, 1, 0]) {
      const x = (S.alumnosRo || []).map((a, i) => ({ a, i })).filter(x => x.a.e === e && x.a.p >= PASA_ENTERO && puedePasar(x.a)).sort((u, v) => v.a.p - u.a.p)[0];
      if (x) { elegido = x.i; break; }
    }
    if (elegido < 0 || !pasarAlumno(elegido)) break;
    n++;
  }
  abrirEscuelas();
  return n;
}
function elegirMetodoEscuela(e, m) { if (elegirMetodoRo(e, m)) abrirEscuelas(); }
function cerrarEscuelas() { const el = $('escuelas'); if (el) el.style.display = 'none'; }
/* LOS CANDIDATOS (Kaifeng, el gesto): el reloj del examen y los candidatos; los que esperan, con las tres maneras de
   prepararse (cada botón dice cómo le iría: aprueba, solo la prefectura o reprueba, y si llega al próximo examen); los que
   ya se preparan, con su avance. Tocar una manera la elige. El atajo «preparar a los que esperan» hace lo razonable
   (mejorModo). Táctil primero: cabe en 390 px y nada baja de 36 px. Vive en Lumbre 3D (#examen en jugar.html); el 2D no
   lo tiene (el toque en la escuela de la prefectura prepara a todos con lo razonable). */
function abrirExamen() {
  if (panelActivo) { panelActivo = null; renderPanel(); } // una superficie de decisión a la vez: la ficha del dock no queda abierta debajo
  const el = $('examen'); if (!el || !prefecturaCh() || visitaAbierta) return false;
  const falta = examenEn(), L = listosCh(), C = candidatosCh(), E = candidatosEsperan();
  $('ex-reloj').innerHTML = `<span>📜 El examen de la prefectura${palacioCh() ? ' y el de palacio' : ''} en <b>${relojCh(falta)}</b></span><span class="barra"><i style="width:${(100 * (1 - falta / EXAMEN_CADA)).toFixed(0)}%"></i></span><small>se presentan los listos: <b>${L}</b></small>`;
  $('ex-estado').innerHTML = `🏛️ <b>${S.funcionarios || 0}</b> funcionarios${gobiernoBono() > 1.005 ? ` (la ciudad aprende un <b>${Math.round((gobiernoBono() - 1) * 100)}%</b> más)` : ''} · 🏫 <b>${S.maestrosAldea || 0}</b> maestros de aldea (atienden a ${S.aldeaAtiende || 0}) · ${C.length}/${cupoCandidatos()} candidatos${anonimoCh() ? '' : ' · 🌾 los de aldea, sin padrinos, rinden menos'}`;
  const est = c => '★'.repeat(c.t >= 0.3 ? 3 : c.t >= 0.15 ? 2 : 1);
  const que = (c, k) => { const n = nivelCh(c, k); return (n === 2 ? 'aprueba en la capital' : n === 1 ? 'aprueba solo en la prefectura' : 'reprueba') + (llegaCh(c, k) ? '' : ' · para el examen siguiente'); };   // «solo prefectura · al otro» no se entendía (juego de los agentes)
  const esperan = C.map((c, i) => ({ c, i })).filter(x => !x.c.m), preparan = C.map((c, i) => ({ c, i })).filter(x => x.c.m).sort((u, v) => v.c.p - u.c.p);
  let h = '';
  if (esperan.length) h += `<h5>Falta elegir cómo se preparan · ${esperan.length}</h5>` + esperan.map(({ c, i }) => `<section class="cand"><header><b>${c.n}</b><i title="talento">${est(c)}</i>${c.o === 'a' ? '<em>🌾 de aldea</em>' : ''}</header><div class="modos">${ORDEN_MODOS_CH.map(k => { const M = MODOS_CH[k], ab = modoAbierto(k), n = ab ? nivelCh(c, k) : -1; return `<button data-i="${i}" data-k="${k}" class="modo ${n === 2 ? 'ok' : n === 0 ? 'no' : ''}"${ab ? '' : ' disabled'} title="${M.que}">${M.ic} ${M.n}<small>${ab ? que(c, k) : 'abre con Hu Yuan'}</small></button>`; }).join('')}</div></section>`).join('');
  h += `<h5>Se preparan · ${preparan.length}</h5><div class="prep">` + (preparan.length ? preparan.map(({ c }) => {
    const M = MODOS_CH[c.m], listo = c.p >= 1, n = nivelCh(c, c.m);
    const txt = listo ? 'listo para el examen' : llegaCh(c, c.m) ? `${Math.round(c.p * 100)}% · llega a este examen` : `${Math.round(c.p * 100)}% · para el examen siguiente`;
    return `<div class="cand-p ${listo ? 'listo' : ''}"><span class="nom">${M.ic} ${c.n}<i>${est(c)}</i></span><span class="barra"><i style="width:${(c.p * 100).toFixed(0)}%"></i></span><small>${txt} · ${n === 2 ? 'aprobaría en la capital' : n === 1 ? 'aprobaría solo en la prefectura' : 'reprobaría'}</small></div>`;
  }).join('') : '<div class="vacio">Nadie todavía: elige cómo se prepara cada uno.</div>') + '</div>';
  if (!C.length) h = '<div class="vacio">La escuela de la prefectura espera a sus candidatos: llegan cuando hay lugar.</div>';
  $('ex-lista').innerHTML = h;
  const bp = $('b-examen-preparar');
  if (bp) { bp.disabled = E === 0; bp.innerHTML = E ? `✍️ Preparar a los que esperan · <b>${E}</b> <small>a cada uno lo suyo</small>` : 'Nadie espera: todos se preparan'; }
  el.style.display = 'flex';
  return true;
}
function elegirModoCand(i, k) { if (elegirModo(i, k)) abrirExamen(); }
/* EL RETABLO (Florencia, el gesto, era16-plan): el encargo en el caballete con sus partes. Las que esperan, con quién puede
   pintarlas (cada botón dice cómo le saldría: al borde y sube, a su nivel, o se rehace; el maestro, seguro y sin que nadie
   crezca); las que se pintan, con su avance; y los aprendices con su peldaño. Tocar a alguien le da la parte. El atajo «a
   cada parte lo suyo» hace lo razonable (mejorQuienFl). Táctil primero: cabe en 390 px y nada baja de 36 px. Vive en Lumbre
   3D (#retablo en jugar.html); el 2D no lo tiene (el toque en la bottega reparte con lo razonable). */
function abrirRetablo() {
  if (panelActivo) { panelActivo = null; renderPanel(); } // una superficie de decisión a la vez: la ficha del dock no queda abierta debajo
  const el = $('retablo'); if (!el || !bottegaFl() || visitaAbierta) return false;
  const e = encargoFl(), E = e ? ENCARGOS_FL.find(x => x.k === e.k) : null, A = aprendicesFl(), esperan = partesEsperan();
  const hechas = e ? e.partes.filter(p => p.lista).length : 0;
  $('rt-encargo').innerHTML = E ? `<span>${E.ic} <b>${E.n}</b> · ${E.que}</span><span class="barra"><i style="width:${(100 * hechas / e.partes.length).toFixed(0)}%"></i></span><small>${hechas} de ${e.partes.length} partes</small>`
    : `<span>🕰️ El caballete está vacío: ya viene el próximo encargo.</span>`;
  $('rt-estado').innerHTML = `🏪 <b>${talleresFl()}</b> ${talleresFl() === 1 ? 'taller abierto' : 'talleres abiertos'}${tallerBono() > 1.005 ? ` (la ciudad aprende un <b>${Math.round((tallerBono() - 1) * 100)}%</b> más)` : ''} · 🖼️ <b>${S.encargosFl || 0}</b> ${S.encargosFl === 1 ? 'entregado' : 'entregados'}${S.rotosFl ? ` (${S.rotosFl} con el contrato roto)` : ''} · 🎨 <b>${S.mats.pigmento || 0}</b> · ${A.length}/${cupoAprendices()} aprendices`;
  const MODO = { maestro: ['✍️', 'nadie aprende', 'maestro'], nivel: ['✓', S.vittorino === 2 ? 'crece el doble' : 'crece poco', ''], borde: ['🪜', 'sube un peldaño', 'ok'], rehace: ['✗', 'se rehace', 'no'] };   // corto: el detalle lo dicen el lema y la primera vez de cada cosa (jugando como Luis, el modal repetía lo mismo en cada botón)
  const ORD = { borde: 0, nivel: 1, maestro: 2, rehace: 3 };
  let h = '';
  if (e) {
    const esp = e.partes.map((p, i) => ({ p, i })).filter(x => x.p.quien == null && !x.p.lista);
    const mOcup = ocupadoFl('m');
    if (esp.length) h += `<h5>Esperan quién las pinte · ${esp.length}</h5>` + esp.map(({ p, i }) => {
      const P = PARTES_FL[p.k];
      if (!puedeAsignarFl(p)) return '';                              // las que esperan la tabla van juntas, en una línea, abajo
      const quienes = [{ q: 'm', n: 'El maestro' }].concat(libresFl().map(a => ({ q: a.k, n: a.n, a }))).map(o => ({ ...o, m: modoFl(p, o.q) })).sort((u, v) => ORD[u.m] - ORD[v.m]);
      return `<section class="parte"><header><b>${P.ic} ${P.n}</b><i>pide: ${PELDANOS_FL[P.dif].n.toLowerCase()}</i>${P.contrato ? '<em>✍️ el contrato la pide del maestro</em>' : ''}</header><div class="que">${P.que}</div><div class="quienes">` +
        quienes.map(o => { const [ic, txt0, cl] = MODO[o.m], dis = o.q === 'm' && mOcup, dos = o.m === 'borde' && brechaFl(p, o.q) >= 2, txt = dos ? 'dos arriba: la mitad sale' : txt0; return `<button type="button" data-i="${i}" data-q="${o.q}" class="quien ${cl}"${dis ? ' disabled' : ''}>${ic} ${o.n}<small>${dis ? 'tiene las manos ocupadas' : txt}</small></button>`; }).join('') + `</div>${!quienes.some(o => o.m !== 'rehace' && !(o.q === 'm' && mOcup)) ? '<div class="nadie">⏳ Nadie puede pintarla bien ahora: los aprendices libres no llegan, y el maestro está ocupado. Espera a que el maestro termine lo suyo (o a que un aprendiz suba).</div>' : ''}</section>`;
    }).join('');
    const tras = esp.filter(x => !puedeAsignarFl(x.p));
    if (tras.length) h += `<div class="nadie">🪵 <b>Primero, quién enyesa la tabla</b>: sobre la tabla sin yeso no se pinta. Después: ${tras.map(({ p }) => `${PARTES_FL[p.k].ic} ${PARTES_FL[p.k].n.toLowerCase()}`).join(' · ')}.</div>`;
    const pin = e.partes.filter(p => p.quien != null || p.lista);
    h += `<h5>En el caballete · ${pin.length}</h5><div class="prep">` + (pin.length ? pin.map(p => {
      const P = PARTES_FL[p.k], q = p.lista ? p.por : p.quien, a = aprendizFl(q), quien = q === 'm' ? 'el maestro' : a ? a.n : 'un aprendiz que ya se fue';
      const txt = p.lista ? 'lista' : esperaTablaFl(p) ? 'espera que la tabla esté lista' : `${Math.round(p.t * 100)}% · ${p.modo === 'borde' && p.quien !== 'm' && brechaFl(p, p.quien) >= 2 ? 'dos arriba: la mitad sale' : MODO[p.modo][1]}${p.quien === 'm' && manosMaestroFl() < 0.99 ? ' · retoca a los otros' : ''}`;
      return `<div class="parte-p ${p.lista ? 'lista' : ''}"><span class="nom">${P.ic} ${P.n}<i>${quien}</i></span><span class="barra"><i style="width:${((p.lista ? 1 : p.t) * 100).toFixed(0)}%"></i></span><small>${txt}</small></div>`;
    }).join('') : '<div class="vacio">Nadie pinta todavía: elige quién pinta cada parte.</div>') + '</div>';
  }
  h += `<h5>Los aprendices · ${A.length}</h5><div class="aprendices">` + (A.length ? A.map(a => `<div class="aprendiz ${ocupadoFl(a.k) ? 'ocupado' : ''}"><span class="nom"><b>${a.n}</b><i>${ocupadoFl(a.k) ? 'pinta' : 'libre'}</i></span><span>${PELDANOS_FL[a.p].ic} ${PELDANOS_FL[a.p].n.toLowerCase()}</span><span class="peld">${PELDANOS_FL.map((_, j) => `<i class="${j < a.p ? 'si' : j === a.p ? 'ahora' : ''}"></i>`).join('')}</span></div>`).join('') : '<div class="vacio">Todavía no llega ningún aprendiz: llegan cuando hay lugar.</div>') + '</div>';
  $('rt-lista').innerHTML = h;
  const br = $('b-retablo-repartir');
  const asignables = e ? e.partes.filter(p => p.quien == null && !p.lista && mejorQuienFl(p) != null).length : 0;
  if (br) br.style.display = (S.encargosFl || 0) >= 2 ? '' : 'none';   // desde el tercer encargo: antes decidía por el jugador desde el primero (jugando como Luis)
  if (br) { br.disabled = asignables === 0; br.innerHTML = asignables ? `✨ A cada parte lo suyo · <b>${asignables}</b> <small>la figura al maestro, el borde donde se pueda</small>` : esperan ? '⏳ Lo que queda espera al maestro' : e ? 'Todas las partes tienen quién las pinte' : 'Esperando el próximo encargo'; }
  el.style.display = 'flex'; rtFirma = firmaRetablo();
  return true;
}
function asignarParteRt(i, q) { if (asignarParteFl(i, q === 'm' ? 'm' : +q)) abrirRetablo(); }
function cerrarRetablo() { const el = $('retablo'); if (el) el.style.display = 'none'; }
/* con el panel abierto, lo que se pinta avanza a la vista. Solo se redibuja entero cuando cambia QUIÉN está (llega un encargo
   o un aprendiz, se elige, una parte termina o se rehace, alguien sube un peldaño); si no, se mueven las barras en su lugar
   (lo que se aprendió con los que preguntan: redibujarlo todo cambiaba los botones bajo el dedo) */
let rtFirma = '';
function firmaRetablo() { const e = encargoFl(); return [e ? e.n : 0, partesFl().map(p => `${p.quien}${p.lista ? 'L' : ''}`).join(','), aprendicesFl().map(a => a.k + ':' + a.p).join(','), S.mats.pigmento || 0, talleresFl(), ocupadoFl('m')].join('|'); }
function refrescarRetablo() {
  const el = $('retablo'); if (!el || el.style.display !== 'flex') return;
  const f = firmaRetablo();
  if (f !== rtFirma) { rtFirma = f; abrirRetablo(); return; }
  const pin = partesFl().filter(p => p.quien != null || p.lista);
  el.querySelectorAll('.prep .parte-p .barra i').forEach((b, i) => { const p = pin[i]; if (p) b.style.width = ((p.lista ? 1 : p.t) * 100).toFixed(0) + '%'; });
}
/* LA LECCIÓN DE COSAS (Yverdon, el gesto, era17-plan): los niños que esperan con su cosa, cada uno con sus tres casillas y los
   cinco pasos para tocar en orden (la cosa: mirar o tocar; lo que enseña: contar o dibujar; la palabra: nombrar); los que
   están en su lección, con cómo salió y su avance. Corto: icono y nombre en cada botón; la cosa dice lo suyo (un número o
   una forma), y el detalle llega la primera vez que pasa cada cosa. El atajo «a cada uno lo suyo», desde la tercera lección.
   Táctil primero: cabe en 390 px y nada baja de 36 px. Vive en Lumbre 3D (#leccion en jugar.html); el 2D no lo tiene (el
   toque en el castillo arma lo razonable). */
function abrirLeccion() {
  if (panelActivo) { panelActivo = null; renderPanel(); } // una superficie de decisión a la vez
  const el = $('leccion'); if (!el || !castilloYv() || visitaAbierta) return false;
  const N = ninosYv(), esp = N.map((n, i) => ({ n, i })).filter(x => !x.n.en).sort((a, b) => (a.n.solo && a.n.c ? 1 : 0) - (b.n.solo && b.n.c ? 1 : 0)), enL = N.filter(n => n.en);   // los que arman solos, al final: los botones de la primera tarjeta no se mueven
  const V = S.visitaYv ? VISITANTES_YV.find(x => x.k === S.visitaYv.k) : null;
  $('lc-estado').innerHTML = `🌰 <b>${S.mats.cosas || 0}</b> en la cesta · 💡 <b>${S.enterasYv || 0}</b> ${(S.enterasYv || 0) === 1 ? 'entendió' : 'entendieron'}${intuicionBono() > 1.005 ? ` (el castillo aprende un <b>${Math.round((intuicionBono() - 1) * 100)}%</b> más)` : ''} · <button type="button" class="lug" id="lc-lug" aria-expanded="false">🧒 lugares <b>${enPuertaYv()}/${cupoNinosYv()}</b> ⓘ</button>${V ? ` · ${V.ic} <b>${V.n.charAt(0).toUpperCase() + V.n.slice(1)}</b> ${V.pl ? 'miran' : 'mira'} una lección` : ''}${lcDet ? `<div class="det">Los niños que esperan en la puerta ocupan un lugar. Caben ${CUPO_BASE_YV}, uno más con cada etapa del castillo y dos más con el instituto de niñas${S.rousseau === 2 ? '; los que descubren solos, con Rousseau, no ocupan lugar' : ''}.</div>` : ''}`;
  const RES = { entiende: ['💡', 'entiende', 'ok'], medias: ['½', 'a medias', ''], repite: ['🔁', 'repite', 'no'] };
  let h = '';
  if (esp.length) h += `<h5>Esperan su lección · ${esp.length}</h5>` + esp.map(({ n, i }) => {
    const C = n.c ? COSAS_YV[n.c] : null;
    const cab = `<header><b>${n.n}</b><i>${n.nina ? 'niña · ' : ''}habla ${LENGUAS_YV[n.l]}</i></header>`;
    const cosa = C ? `<div class="cosa">${C.ic} ${C.que}</div>` : `<div class="cosa vacia">🧺 Sin cosa: la cesta está vacía. Sin cosa, solo puede recitar.</div>`;
    if (n.solo && C) return `<section class="nino solo">${cab}${cosa}<div class="nadie">🌳 Arma ${n.nina ? 'sola' : 'solo'} su lección: ${n.nina ? 'déjala' : 'déjalo'} descubrir.</div></section>`;
    /* un ✓ chico tras cada paso bien elegido (sin texto): la cosa primero, lo que la cosa enseña, la palabra al final, cada uno sobre el anterior bien puesto */
    const bien = [!!n.p[0] && PASOS_YV[n.p[0]].g === 'cosa'], okP = j => { if (j === 0) return bien[0]; if (!C || !bien[j - 1]) return false; return j === 1 ? n.p[1] === C.medio : n.p[2] === 'nombrar'; };
    [1, 2].forEach(j => bien[j] = !!n.p[j] && okP(j));
    const slots = [0, 1, 2].map(j => `<span class="slot${n.p[j] ? ' si' : ''}">${n.p[j] ? PASOS_YV[n.p[j]].ic : j + 1}${n.p[j] && bien[j] ? '<b class="ck" aria-label="bien elegido">✓</b>' : ''}</span>`).join('<i>›</i>');
    const pre = S.rousseau === 2 && C && n.p.length === 1 && n.p[0] === C.primero;   // el primer paso lo dio él (Rousseau)
    const botones = ORDEN_PASOS_YV.map(k => { const P = PASOS_YV[k], usado = n.p.includes(k), sinCosa = k !== 'nombrar' && !C; return `<button type="button" data-i="${i}" data-p="${k}" class="paso ${P.g}"${usado || sinCosa ? ' disabled' : ''}>${P.ic}<small>${!C && k === 'nombrar' ? 'Recitar' : P.n}</small></button>`; }).join('');
    const des = n.p.length && !pre ? `<button type="button" data-i="${i}" data-d="1" class="deshacer" aria-label="Borrar los pasos">↺</button>` : '';
    return `<section class="nino">${cab}${cosa}<div class="pasos">${slots}${des}</div><div class="botones">${botones}</div></section>`;
  }).join('');
  h += `<h5>En la lección · ${enL.length}</h5><div class="prep">` + (enL.length ? enL.map(n => {
    const C = n.c ? COSAS_YV[n.c] : null, [ic, txt, cl] = RES[n.r];
    return `<div class="en ${cl}"><span class="nom">${C && !n.devuelta ? C.ic + ' ' : ''}${n.n}<i>${n.p.map(k => PASOS_YV[k].ic).join(' ')}</i></span><span class="barra"><i style="width:${(n.t * 100).toFixed(0)}%"></i></span><small>${ic} ${txt}${n.solo ? (n.nina ? ' · lo descubrió sola' : ' · lo descubrió solo') : ''}</small>${n.r === 'medias' && porQueMediasYv(n) ? `<small class="por">${porQueMediasYv(n)}</small>` : n.r === 'repite' ? '<small class="por">dijo la palabra sin la cosa</small>' : ''}</div>`;
  }).join('') : '<div class="vacio">Nadie está en su lección todavía.</div>') + '</div>';
  if (!N.length) h = '<div class="vacio">🕰️ Todavía no llega ningún niño: llegan cuando hay lugar, con lo que trajo el paseo.</div>' + h;
  { const L = $('lc-lista'), y = L.scrollTop; L.innerHTML = h; L.scrollTop = y; }   // la lista se desplaza dentro del modal: al redibujar, queda donde estaba
  const bt = $('b-leccion-todos'), arm = armablesYv();
  if (bt) { bt.style.display = atajoYv() ? '' : 'none'; bt.disabled = arm === 0; bt.innerHTML = arm ? `✨ A cada uno lo suyo · <b>${arm}</b>` : 'Nadie espera con su cosa'; }   // desde la tercera lección, discreto: el gesto es armarlas una a una
  el.style.display = 'flex'; lcFirma = firmaLeccion();
  return true;
}
function cerrarLeccion() { const el = $('leccion'); if (el) el.style.display = 'none'; }
/* con el panel abierto, las lecciones avanzan a la vista: se redibuja entero solo cuando cambia QUIÉN está o qué eligió (llega un
   niño, toma su cosa, se elige un paso, una lección empieza o termina, llega un visitante); si no, se mueven las barras */
let lcFirma = '', lcDet = false;   // lcDet: el detalle de los lugares, al tocar
function firmaLeccion() { return [ninosYv().map(n => `${n.k}${n.c || '-'}${n.p.join('')}${n.en ? 'E' : ''}`).join(','), S.mats.cosas || 0, S.visitaYv ? S.visitaYv.k : '', S.entiendenYv || 0, atajoYv()].join('|'); }
function refrescarLeccion() {
  const el = $('leccion'); if (!el || el.style.display !== 'flex') return;
  const f = firmaLeccion();
  if (f !== lcFirma) { lcFirma = f; abrirLeccion(); return; }
  const enL = ninosYv().filter(n => n.en);
  el.querySelectorAll('.prep .en .barra i').forEach((b, i) => { const n = enL[i]; if (n) b.style.width = (n.t * 100).toFixed(0) + '%'; });
}
/* LA CAMPANA DE LA FÁBRICA (New Lanark, el gesto, era18-plan): cada mañana, los niños de la aldea con sus dos botones (la
   hilandería: algodón y recursos hoy; la escuela: saber mañana, o la sala de párvulos para los menores de siete), con lo
   que dice el taco del monitor silencioso junto a los que estuvieron en el molino; la elección de los monitores de
   Lancaster; el atajo del capataz con su costo a la vista; y, durante el turno, dónde está cada uno. Altura fija con la
   lista desplazable y el pie fijo, como #pregunta. Táctil primero: cabe en 390 px y nada baja de 36 px. Vive en Lumbre 3D
   (#jornada en jugar.html); el 2D no lo tiene (ahí la campana sigue sola: cada uno, donde estuvo ayer). */
let joFirma = '', joDet = false;
/* cuánto hila hoy, en palabras (un niño que «rinde 208 %» sonaba raro): el número va al lado de por qué */
function hilaNl(n) { const f = rindeHilNl(n); return f < 0.6 ? 'hila poco: viene cansado' : f < 0.95 ? 'hila algo menos' : f < 1.3 ? 'hila lo de siempre' : f < 1.7 ? `hila más${sabeLeerNl(n) ? ': sabe leer' : ''}` : `hila el doble${(n.dEsc || 0) ? ': fue a la escuela' : ''}`; }   // joDet: el detalle de los lugares de la escuela, al tocar
function abrirJornada() {
  if (panelActivo) { panelActivo = null; renderPanel(); } // una superficie de decisión a la vez
  const el = $('jornada'); if (!el || !hilanderiaNl() || visitaAbierta) return false;
  const N = ninosNl(), camp = campanaNl(), c = cuentaNl(), cupo = cupoEscNl(), alg = S.mats.algodon || 0, pide = algodonHoyNl(), J = S.jornadaNl || { t: 0 };
  $('jo-titulo').textContent = camp ? 'Suena la campana' : 'La jornada';
  const pz = el.querySelector('.lema small.pausa'); if (pz) pz.textContent = camp ? `⏸ Mientras esta ventana está abierta, el tiempo se detiene. Si la cierras sin empezar, en ${Math.max(1, Math.ceil(ESPERA_NL - J.t))} s de juego cada niño sigue donde estuvo ayer.` : '⏸ Mientras esta ventana está abierta, el tiempo se detiene; el turno sigue al cerrarla.';
  const ani = animoNl();
  $('jo-estado').innerHTML = `🧵 <b>${alg}</b> de algodón <small>(los mayores hilan: +${ADULTOS_ALG_NL} por turno)</small>${camp ? ` · <span class="junto">la escuela pide <b class="${pide > alg ? 'falta' : ''}">${pide}</b></span>` : ''} · <button type="button" class="lug" id="jo-lug" aria-expanded="${joDet}">📖 escuela <b class="${c.esc > cupo ? 'falta' : ''}">${c.esc}/${cupo}</b> ⓘ</button>` +
    `${caracterBono() > 1.005 ? ` · 🌱 la aldea aprende un <b>${Math.round((caracterBono() - 1) * 100)}%</b> más` : ''}${ani ? ` · ánimo <b class="${ani < 0 ? 'falta' : ''}">${ani > 0 ? '+' : ''}${ani}</b>` : ''}` +
    (joDet ? `<div class="det">En la escuela caben ${CUPO_ESC_NL}${instituteNl() ? `, ${INSTITUTE_CUPO_NL} más con el Institute` : ''}${monitoresNl() ? ', el doble con los monitores' : ''}: apretados, cada uno entiende menos. Cada niño en la escuela gasta ${monitoresNl() ? 'medio' : 'un'} algodón al empezar el día${parvulosNl() ? ', y cada párvulo, medio' : ''}; sin algodón, aprende muy poco. Los mayores hilan igual: cada turno entra un poco de algodón (+${ADULTOS_ALG_NL} 🧵) aunque ningún niño vaya. Más de la mitad en el molino cansa a la aldea${parvulosNl() ? '; la sala de párvulos la alegra' : ''}${owenNl() ? '; con Owen, la jornada es más corta' : ''}.</div>` : '');
  let h = '';
  if (camp && lancasterNl()) h += `<div class="lanc"><span>👥 Monitores de Lancaster</span><button type="button" data-m="0" class="${S.monitoresNl ? '' : 'si'}" aria-pressed="${!S.monitoresNl}">Sin monitores<small>caben ${(CUPO_ESC_NL + (instituteNl() ? INSTITUTE_CUPO_NL : 0))} · entienden más</small></button><button type="button" data-m="1" class="${S.monitoresNl ? 'si' : ''}" aria-pressed="${!!S.monitoresNl}">Con monitores<small>caben ${(CUPO_ESC_NL + (instituteNl() ? INSTITUTE_CUPO_NL : 0)) * LANC_CUPO_NL} · medio 🧵 · entienden menos</small></button></div>`;
  if (camp) h += `<h5>Esperan destino · ${N.length}</h5>` + N.map((n, i) => {
    const dd = destinoNl(n), puede = puedeHilNl(n), T = monitorNl() && n.taco ? TACOS_NL[n.taco] : null, escK = vaParvulosNl(n) ? 'par' : 'esc', E = DESTINOS_NL[escK];
    const ayer = n.ayer ? DESTINOS_NL[n.ayer === 'esc' && vaParvulosNl(n) ? 'par' : n.ayer] : null;
    const notas = [ayer ? `ayer ${ayer.ic}` : 'recién llegad' + (n.nina ? 'a' : 'o'), sabeLeerNl(n) ? 'sabe leer' : '', (n.seg || 0) >= 2 ? `${n.seg} días seguidos en el molino` : '', leyNl() && dd === 'hil' && puede && n.e < LEY_EDAD_NL ? '📜 en el molino, 2 horas de escuela, por ley' : ''].filter(Boolean).join(' · ');
    return `<section class="nino${n.elegido ? ' elegido' : ''}"><header><b>${n.n}</b><i>${n.e} años</i>${T ? `<span class="taco t-${T.k}" title="El taco del monitor silencioso: lo cansado que viene del molino">${T.ic} taco ${T.color} · ${T.mide}</span>` : ''}</header><div class="nota">${notas}</div>` +
      `<div class="dest"><button type="button" data-i="${i}" data-d="hil" class="d-hil${dd === 'hil' ? ' si' : ''}"${puede ? '' : ' disabled'} aria-pressed="${dd === 'hil'}">🏭 Hilandería<small>${puede ? `${DESTINOS_NL.hil.hoy} · ${hilaNl(n)}` : leyNl() && n.e < 9 ? 'por ley: menor de nueve no va al molino' : 'Owen: menor de diez'}</small></button>` +
      `<button type="button" data-i="${i}" data-d="${escK}" class="d-esc${dd !== 'hil' ? ' si' : ''}" aria-pressed="${dd !== 'hil'}">${E.ic} ${E.n}<small>${E.hoy} · ${escK === 'par' ? 'medio' : monitoresNl() ? 'medio' : '1'} 🧵</small></button></div></section>`;
  }).join('');
  else {
    const f = Math.min(1, J.t / TURNO_NL);
    h += `<div class="turno"><span>🏭 El turno va por el ${Math.round(f * 100)} %</span><span class="barra"><i style="width:${(f * 100).toFixed(0)}%"></i></span><small>Al terminar, otra campana: mañana se vuelve a decidir.</small></div>`;
    h += `<div class="prep">` + N.map(n => { const dd = n.hoy || destinoNl(n), D = DESTINOS_NL[dd], T = monitorNl() && n.taco ? TACOS_NL[n.taco] : null; return `<div class="en ${dd}"><span class="nom">${D.ic} ${n.n}<i>${n.e} años</i></span><small>${D.n.toLowerCase()}${dd !== 'hil' && n.pago === false ? ' · sin algodón: aprende poco' : ''}${dd === 'hil' && T ? ` · taco ${T.color}` : ''}${dd === 'hil' && leyNl() && n.e < LEY_EDAD_NL ? ' · 📜 2 h de escuela, por ley' : ''}</small></div>`; }).join('') + '</div>';
  }
  if (!N.length) h = '<div class="vacio">🕰️ Todavía no hay niños en la aldea: llegan con la hilandería.</div>';
  { const L = $('jo-lista'), y = L.scrollTop; L.innerHTML = h; L.scrollTop = y; }   // la lista se desplaza dentro del modal: al redibujar, queda donde estaba
  const bt = $('b-jornada-todos');
  bt.style.display = camp && atajoNlListo() ? '' : 'none';
  bt.innerHTML = `✨ A cada uno lo suyo <small>el capataz reparte por edad · no mira el taco</small>`;
  const be = $('b-jornada-empezar');
  be.innerHTML = camp ? `🔔 Que empiece la jornada <small>${c.hil} al molino · ${c.esc + c.par} a la escuela${pide > alg ? ' · falta algodón' : ''}</small>` : 'Listo';
  el.style.display = 'flex'; joFirma = firmaJornada();
  return true;
}
function cerrarJornada() { const el = $('jornada'); if (el) el.style.display = 'none'; }
/* con el modal abierto el tiempo se detiene (enPausa); se redibuja solo cuando cambia algo de verdad (un destino, la fase, el
   algodón, los monitores), y durante el turno se mueve la barra */
function firmaJornada() { return [S.jornadaNl ? S.jornadaNl.fase : '', ninosNl().map(n => `${n.k}${n.d}${n.taco || ''}${n.elegido ? 'E' : ''}`).join(','), S.mats.algodon || 0, S.monitoresNl ? 1 : 0, Math.round(caracterBono() * 100)].join('|'); }
function refrescarJornada() {
  const el = $('jornada'); if (!el || el.style.display !== 'flex') return;
  const f = firmaJornada();
  if (f !== joFirma) { joFirma = f; abrirJornada(); return; }
  const b = el.querySelector('.turno .barra i'); if (b && S.jornadaNl) b.style.width = (Math.min(1, S.jornadaNl.t / TURNO_NL) * 100).toFixed(0) + '%';
}
/* LOS QUE PREGUNTAN (el valle, el gesto, era21-plan): los que esperan con su pregunta (un dato o un porqué), con los dos
   botones (que responda / que pregunte, como un tutor: cada uno dice qué pasa), los que caminan pensando con su avance, y
   la revisión de las respuestas inventadas. El atajo «a cada uno lo suyo» hace lo razonable (mejorFu: el dato, respondido;
   el porqué, preguntado si hay atención). Táctil primero: cabe en 390 px y nada baja de 36 px. Vive en Lumbre 3D
   (#pregunta en jugar.html); el 2D no lo tiene (el toque en la escuela ayuda a todos con lo razonable). */
function abrirPregunta() {
  if (panelActivo) { panelActivo = null; renderPanel(); } // una superficie de decisión a la vez: la ficha del dock no queda abierta debajo
  const el = $('pregunta'); if (!el || !escuelaFu() || visitaAbierta) return false;
  const D = dudasFu(), P = pensandoFu(), aten = S.mats.atencion || 0, err = S.erroresFu || 0, pOk = puedePreguntarFu();
  $('pq-estado').innerHTML = `❗ <b>${Math.round(S.entendidosFu || 0)}</b> entendieron${entendidosBono() > 1.005 ? ` (el valle aprende un <b>${Math.round((entendidosBono() - 1) * 100)}%</b> más)` : ''} · 💬 <b>${S.respondidosFu || 0}</b> entregaron · 🎯 atención: <b>${aten}</b>` +
    (err ? `<br>⚠️ <b>${err}</b> ${err === 1 ? 'respuesta inventada' : 'respuestas inventadas'} sin revisar: el valle aprende un <b>${Math.round((1 - confianzaBono()) * 100)}%</b> menos` : '');
  const rv = $('b-pregunta-revisar');
  rv.style.display = err ? 'block' : 'none'; rv.disabled = !revisarDisponibleFu();
  rv.innerHTML = `🔎 Revisar una respuesta inventada <small>${mesaRevisionFu() ? 'con la mesa de revisión' : (S.mats.atencion || 0) >= 1 ? 'cuesta 1 🎯' : 'falta atención 🎯'}</small>`;
  let h = '';
  if (D.length) h += `<h5>Esperan con su pregunta · ${D.length}</h5>` + D.map((d, i) => {
    const t = tipoDuda(d);
    return `<section class="duda"><header><b>${d.n}</b><em>${t === 'porque' ? '❔ un porqué' : '🔢 un dato'}</em>${d.l ? '<i>🌐 de lejos</i>' : ''}</header><q>${DUDAS_FU[d.q].q}</q>` +
      `<div class="modos"><button class="modo ${t === 'dato' ? 'ok' : ''}" data-i="${i}" data-m="responder">💬 Que responda<small>${t === 'dato' ? 'al instante: es buscar' : 'al instante · queda a medias'}</small></button>` +
      `<button class="modo ${t === 'porque' && pOk ? 'ok' : ''}" data-i="${i}" data-m="preguntar" ${pOk ? '' : 'disabled'}>❓ Que pregunte<small>${!tutorFu() ? 'todavía no hay tutor' : claroLlenoFu() ? 'el claro está lleno' : !pOk ? 'falta atención (2 🎯)' : t === 'porque' ? 'tarda · 2 🎯 · lo entiende' : 'tarda · 2 🎯 · entiende poco'}</small></button></div></section>`;
  }).join('');
  h += `<h5>Caminan pensando · ${P.length}${tutorFu() ? ` de ${claroFu()}` : ''}</h5><div class="prep">` + (P.length ? P.map(p => `<div class="cand-p"><span class="nom">❓ ${p.n}</span><span class="barra"><i style="width:${(p.p * 100).toFixed(0)}%"></i></span><small>${DUDAS_FU[p.q].q}</small></div>`).join('')
    : `<div class="vacio">${tutorFu() ? 'Nadie todavía: cuando la IA pregunta, el estudiante camina pensando hasta el claro.' : 'Con el tutor que pregunta, la IA podrá no dar la respuesta: preguntar, dar una pista y esperar.'}</div>`) + '</div>';
  if (!D.length && !P.length) h = '<div class="vacio">La escuela del valle espera a sus estudiantes: llegan con su pregunta cuando hay lugar.</div>';
  $('pq-lista').innerHTML = h;
  const ba = $('b-pregunta-todos');
  ba.disabled = !D.length;
  const loSuyo = !tutorFu() ? 'todos, respondidos: todavía no hay tutor' : puedePreguntarFu() ? 'el dato, respondido; el porqué, preguntado' : 'todos, respondidos: falta atención o lugar en el claro';   // lo que de verdad hará (mejorFu)
  ba.innerHTML = D.length ? `✨ A cada uno lo suyo · <b>${D.length}</b> <small>${loSuyo}</small>` : 'Nadie espera con su pregunta';
  el.style.display = 'flex'; pqFirma = firmaPregunta();
  return true;
}
function elegirFuCand(i, m) { if (elegirFu(i, m)) abrirPregunta(); }
function cerrarPregunta() { const el = $('pregunta'); if (el) el.style.display = 'none'; }
/* con el panel abierto, los que piensan avanzan a la vista. Solo se redibuja entero cuando cambia QUIÉN está (llega uno, se
   elige, alguien entiende, cambia la atención o las inventadas); si no, se mueven las barras en su lugar. Redibujarlo todo
   cada segundo de juego (cinco veces por segundo a ×5) cambiaba los botones bajo el dedo y se perdían los toques (QA) */
let pqFirma = '';
function firmaPregunta() { return [dudasFu().map(d => d.k).join(','), pensandoFu().map(p => p.k).join(','), S.mats.atencion || 0, S.erroresFu || 0, Math.round(S.entendidosFu || 0), S.respondidosFu || 0, claroLlenoFu()].join('|'); }
function refrescarPregunta(dt) {
  const el = $('pregunta'); if (!el || el.style.display !== 'flex') return;
  const f = firmaPregunta();
  if (f !== pqFirma) { pqFirma = f; abrirPregunta(); return; }
  const barras = el.querySelectorAll('.prep .cand-p .barra i'), P = pensandoFu();
  barras.forEach((b, i) => { if (P[i]) b.style.width = (P[i].p * 100).toFixed(0) + '%'; });
}
function cerrarExamen() { const el = $('examen'); if (el) el.style.display = 'none'; }
function abrirVisita(k) {
  cerrarComponer(); cerrarHorario(); cerrarPromesa(); cerrarMapa(); cerrarEscuelas(); cerrarExamen(); cerrarPregunta(); cerrarRetablo(); cerrarLeccion(); cerrarJornada(); if (typeof cerrarTraducir === 'function') cerrarTraducir();   // los modales de los gestos no quedan debajo de la visita
  visitaAbierta = k;
  $('b-luego').textContent = 'Ahora no';
  cerrarSuperficies(); // una decisión a la vez: la visita no se apila sobre un panel abierto
  renderHUD();
  $('vi-titulo').textContent = S.era === 21 ? '🔥 Una visita al valle' : S.era === 1 ? '🔥 Una visita junto al fuego' : S.era === 2 ? '🏺 Una visita a la edubba' : S.era === 3 ? '🪷 Una visita a la Casa de la Vida' : S.era === 6 ? '🌙 Una visita a la Casa de la Sabiduría' : S.era === 7 ? '🌺 Una visita a Tenochtitlan' : S.era === 8 ? '🔔 Una visita a las escuelas de París' : S.era === 9 ? '🖨️ Una visita a Ámsterdam' : S.era === 10 ? '🗼 Una visita a la Exposición' : S.era === 14 ? '🏛️ Una visita a las escuelas de Roma' : S.era === 15 ? '🏮 Una visita a las escuelas de Kaifeng' : S.era === 16 ? '🎨 Una visita a los talleres de Florencia' : S.era === 17 ? '🏰 Una visita al castillo de Yverdon' : S.era === 4 ? '🏛️ Una visita al ágora' : S.era === 5 ? '📜 Una visita al Museo' : S.era === 11 ? '🚂 De vuelta en Santiniketan' : S.era === 12 ? '📋 Una visita a la sala del pueblo' : S.era === 13 ? '🗣️ Una visita a los círculos de Angicos' : S.era === 19 ? '🐢 Una visita a la sala de computación' : '🎩 Una visita al aula';
  if (S.era === 20) $('vi-titulo').textContent = '🌐 Una visita al barrio';   // Montevideo (QA a mano, 2026-11-30: decía «Una visita al aula»)
  $('vi-texto').innerHTML = VISITAS[k].texto;
  const faltaV = VISITAS[k].costo - S.apr;
  $('b-adoptar').innerHTML = `Adoptar · ${fmtS(VISITAS[k].costo)} 📖` + (faltaV > 0 ? ` <small>faltan ${fmtS(faltaV)} 📖</small>` : '');   // apagado, dice cuánto falta (como faltaTec)
  $('b-adoptar').disabled = faltaV > 0;
  $('visita').style.display = 'flex';
}

/* LO QUE CADA SABER HACE FUERA DE SU PORCENTAJE. El pilar del proyecto es "la mecánica es la lección":
   un saber cuyo único efecto es multTec tiene su lección encerrada en la ficha. Estos acoplamientos son
   pasivos (ningún verbo nuevo, ningún chip nuevo) pero tienen que poder LEERSE, o serían magia invisible.
   Solo se muestran en meseta: hasta que el clan no lo domina, el saber no reparte nada. */
function acopleHtml(i) {
  const pct = f => Math.round(f * 100);
  const txt = {
    10: () => `🌙 <b>Además:</b> el corro nocturno crece con su maestría, y con él el bono de la <b>velada</b>. La noche enseña más cuanto mejor se cuenten las historias.`,
    11: () => tamborRitmo() > 0 ? `🥁 <b>Además:</b> el ritmo sostiene la memoria de todos: aprender cualquier otro saber tarda un <b>${pct(tamborRitmo())}% menos</b>.` : null,
    12: () => rastroPinturas() > 0 ? `🖐️ <b>Además:</b> la pared guarda la manada, y lo retratado se reconoce en el rastro: la <b>cacería</b> avanza un <b>${pct(rastroPinturas() / CAZA_PASIVA)}% más rápido</b>.` : null,
    13: () => `🦴 <b>Además:</b> lo que el mundo deja sin contar se talla aquí, muesca a muesca. Cada una rinde <b>${fmtS(muescaBono())} 📖</b> y deja al clan aprendiendo un <b>${pct(CUENTA_PASO)}% más rápido para siempre</b> (hoy <b>+${pct(multCuenta() - 1)}%</b>, tope +${pct(CUENTA_TOPE)}%). Cada cinco se cierran en una piedra.`,
    24: () => `🌾 <b>Además:</b> perfeccionarla engorda la <b>cosecha</b>: cada etapa suma un <b>50%</b> más de excedente al recogerla.`,
    25: () => `🐑 <b>Además:</b> cada anochecer el rebaño entra al cerco y hay que contarlo: deja <b>una cuenta</b> que tallar en el hueso.`,
    26: () => `🏺 <b>Además:</b> sin vasijas donde guardar no habría <b>granero</b>: es la cerámica la que hace posible el almacén y su <b>+15%</b> permanente.`,
    28: () => `🎣 <b>Además:</b> lo que saca el pequeño de la orilla <b>ya alimenta al clan</b>: cada sitio produce como un aprendiz más, trae <b>${fmt((4 + S.rep) * Math.max(1, diadas()))} ${monIco()}</b> cada 20 s (y lo pescado deja <b>una cuenta</b> para el hueso) y, si alguien estaba aprendiendo a medias, lo atiende. Hoy hay <b>${diadas()} de ${maxDiadas()}</b> sitios ocupados, y cada etapa abre uno más.`,
    27: () => telarReparto() > 0 ? `🧶 <b>Además:</b> «mientras uno siembra, otro teje»: el oficio repartido alcanza a quien no tiene guía, y los <b>desatendidos rinden el ${pct(extraEf())}%</b> en vez del ${pct(BALANCE.extraEficiencia)}%.` : null,
    16: () => tablillaCanasto() > 0 ? `🧱 <b>Además:</b> el canasto del taller amasa barro cada mañana: la <b>mesa de copia</b> junta ejercicios un <b>${pct(tablillaCanasto())}% más rápido</b>.` : null,
    17: () => calamoPulso() > 0 ? `✒️ <b>Además:</b> la mano se entrena con la buena herramienta: cada copia corregida mejora la <b>mano de la casa</b> un <b>${String(Math.round((0.02 + calamoPulso()) * 1000) / 10).replace('.', ',')}%</b> (la base es un 2%).` : null,
    22: () => kemytApuro() > 0 ? `✍️ <b>Además:</b> con el texto de arranque en la sala, los <b>ejercicios del patio</b> llegan un <b>${pct(kemytApuro())}% más seguido</b>: el currículo alimenta la piedra.` : null,
    31: () => `🪨 <b>Además:</b> el oficio de la piedra: cada práctica devuelta en rojo mejora los <b>papiros</b> un 2% para siempre (hoy <b>+${Math.round((oficioBono() - 1) * 100)}%</b>, tope +35%), y el maestro pide <b>${practicasPorPapiro()} práctica${practicasPorPapiro() > 1 ? 's' : ''} por papiro</b>: cuanto mejor la mano, menos borrador.`,
    33: () => nivelTec(33) > 0 ? `🕯️ <b>Además:</b> con más hojas de cera a mano, las <b>dudas del ágora</b> llegan un <b>${Math.round(10 * nivelTec(33))}% más seguido</b>.` : null,
    34: () => `🎼 <b>Además:</b> la música educa el ánimo: el tope sube <b>+${liraAnimo()}</b> y se recupera más rápido.`,
    35: () => `🏃 <b>Además:</b> el paidotribes atiende a muchos a la vez: cada maestro sostiene <b>${palestraSitio()} aprendiz${palestraSitio() > 1 ? 'es' : ''} más</b>.`,
    36: () => S.sofista ? `💰 <b>Además:</b> el sofista contratado atiende un círculo entero y trae a los hijos de los ricos: <b>los padres pagan un 30% más</b> por cada lección dicha y por el repertorio. Cobra <b>${fmt(sofistaCobro())} ${monIco()}</b> cada estación; si no alcanza, se va sin rencor; tocándolo, lo despides.` : `💰 <b>Además:</b> tócalo en su tarima para contratarlo: un maestro desde hoy, sin formación, que trae a los hijos de los ricos (<b>+30%</b> en lo que pagan los padres), por <b>${fmt(sofistaCobro())} ${monIco()}</b> cada estación. ⚖️ ¿Se puede vender el saber?`,
    37: () => `❓ <b>Además:</b> el repertorio: cada respuesta producida mejora lo que todo el ágora aprende un 1,5% para siempre (hoy <b>+${Math.round((repertorioBono() - 1) * 100)}%</b>, tope +30%) y trae padres que pagan por un maestro que hace pensar (renta cada 12 s; la Academia la duplica). Llevas <b>${S.respuestas || 0}</b> preguntadas y <b>${S.dichas || 0}</b> dichas: decir paga el misthós ahora, <b>${fmt(misthos())} ${monIco()}</b>.`,
    39: () => `🏛️ <b>Además:</b> los sabios residentes atienden sin que nadie los contrate: hoy <b>${museoSabios()} sabio${museoSabios() === 1 ? '' : 's'}</b> con su círculo (uno más por etapa), y la mesa común da <b>+${salaComun()} de ánimo</b> máximo. Con el Museo, el fondo renta entero.`,
    40: () => `⛵ <b>Además:</b> los barcos amarran ${marCerrado() ? '(ahora no: mar cerrado)' : 'cada tanto'} y los hombres del rey se llevan sus libros a copiar: cada copia gasta un 🌿 papiro. ${S.originales === 'quedar' ? 'Nos quedamos los originales (valen más, pero los barcos desconfían: ${textoDesconfianza().largo}).' : S.originales === 'devolver' ? 'Devolvemos los originales y guardamos la copia (los barcos vienen confiados: ${textoDesconfianza().largo}).' : 'Falta decidir qué hacemos con los originales: la barca del puerto pregunta.'}`,
    41: () => `🏷️ <b>Además:</b> el fondo: <b>${S.fondo || 0} rollo${(S.fondo || 0) === 1 ? '' : 's'}</b> catalogado${(S.fondo || 0) === 1 ? '' : 's'}, que mejoran lo que aprende toda la ciudad (hoy <b>+${Math.round((fondoBono() - 1) * 100)}%</b>, tope +30%) y rentan cada 12 s, porque los libreros copian lo que se encuentra.`,
    42: () => `📐 <b>Además:</b> con manual se enseña más rápido: formar maestros tarda un <b>${Math.round((1 - manualEuclides()) * 100)}% menos</b>, y los rollos de Matemática catalogados valen el doble.`,
    43: () => `🌞 <b>Además:</b> una vez por año, al mediodía del verano, la vara del patio pide que se mida su sombra: paga saber grande y renombre. ${S.sombras ? `Ya se midió ${S.sombras === 1 ? 'una vez' : S.sombras + ' veces'}.` : ''}`,
    45: () => `📜 <b>Además:</b> el papel es el material de la época (las luces del molino del canal): cada traducción se copia en una hoja para entrar a la biblioteca. Y lo escrito abarata enseñar: formar maestros tarda un <b>15% menos</b>. Perfeccionado, cada luz del molino trae más hojas: hoy, <b>${porLuz('papel')}</b>. Hay <b>${S.mats.papel || 0} 📜</b>.`,
    46: () => `📚 <b>Además:</b> las caravanas dejan manuscritos en la puerta de Kufa ${caravanasParadas() ? '(ahora no: con el calor del verano no viaja nadie)' : 'cada tanto (en primavera, más)'}: caben 6 en la puerta; si está llena, la caravana sigue de largo. ${manuscritosPend() ? `Hoy esperan <b>${manuscritosPend()}</b>.` : ''}`,
    47: () => `✒️ <b>Además:</b> la mesa de los traductores tiene <b>${asientosMesa()} asientos</b>. Palabra por palabra: rápido, vale 1, y una de cada dos vuelve para revisarse. Por el sentido: lento, vale 2,4. La biblioteca (<b>${S.traducidas || 0}</b> traducidas) mejora lo que aprende toda la ciudad (hoy <b>+${Math.round((bibliotecaBono() - 1) * 100)}%</b>, tope +30%) y los libreros la venden.`,
    48: () => `🕌 <b>Además:</b> de vez en cuando un estudiante termina su libro en la halqa y espera su ijaza: dársela lo vuelve repetidor, que atiende a 4 que aprendían a medias. La halqa atrae estudiantes: hoy vinieron <b>${halqaVienen()}</b> de lejos. Hoy hay <b>${S.muidin || 0} repetidor${(S.muidin || 0) === 1 ? '' : 'es'}</b> (tope ${MUIDIN_TOPE}).`,
    49: () => `⚖️ <b>Además:</b> una vez por estación, el cadí del zoco tiene un reparto de herencia que se resuelve con el álgebra: paga recursos y renombre${S.herencias ? ` (ya se resolvieron ${S.herencias})` : ''}. Y las traducciones de matemática y astronomía valen la mitad más.`,
    50: () => `🏫 <b>Además:</b> el waqf de la madrasa: los libreros rinden un <b>30% más</b> y los maestros cuestan un <b>20% menos</b>.`,
    51: () => `🍂 <b>Además:</b> el amate es el material de la época (las luces del embarcadero, donde las canoas del tributo dejan los pliegos): cada estudiante del calmécac gasta uno al entrar. Hay <b>${S.mats.amate || 0} 🍂</b>.`,
    52: () => `🛖 <b>Además:</b> nadie se queda sin escuela: con el telpochcalli, <b>todos los que aprenden están atendidos</b>. Y nacen niños en los barrios, que se prometen a una escuela: los del telpochcalli salen a trabajar para el barrio (el tequio, hasta <b>${tequioTope()}</b> trabajadores). Hoy estudian <b>${(S.telpo || []).length}</b> y trabajan <b>${Math.min(tequioTope(), S.egresTelpo || 0)}</b>${(S.egresTelpo || 0) > tequioTope() ? ' (las chinampas ya no dan para más: los que siguen, mejor al calmécac)' : ''}.`,
    53: () => `🔥 <b>Además:</b> el calmécac tiene <b>${plazasCalmecac()} lugares</b> (hoy ${(S.calme || []).length} ocupados) y cada estudiante gasta un pliego de amate. Los que salen pintan códices: hay <b>${Math.floor(S.codices || 0)}</b>; la ciudad aprende un <b>${Math.round((codiceBono() - 1) * 100)}% más</b> (tope 30%) y, como llevan la cuenta del tributo, las canoas traen un <b>${Math.round(Math.min(0.8, 0.03 * (S.codices || 0)) * 100)}% más</b> (tope 80%).`,
    54: () => `🥁 <b>Además:</b> una vez por día, de la tarde a la noche, la casa del canto espera a los jóvenes: el canto paga saber, los que estudian avanzan en su escuela y la noche que sigue se aprende un 12% más.${cantoDisponible() ? ' <b>Hoy todavía no se cantó.</b>' : ''}`,
    55: () => `📅 <b>Además:</b> cada recién nacido trae el signo de su día, que inclina a una escuela: si se le hace caso, aprende más rápido y rinde el doble.${S.signoBien ? ` Ya se siguió el signo <b>${S.signoBien}</b> ${S.signoBien === 1 ? 'vez' : 'veces'}.` : ''}`,
    56: () => `🗣️ <b>Además:</b> una vez por estación, el anciano dice la palabra antigua a los jóvenes (renombre y ánimo), y cada joven que sale de una escuela se despide con ella (renombre).`,
    87: () => `🏡 <b>Además:</b> llegan estudiantes con su pregunta (caben <b>${cupoDudas()}</b>, uno más por etapa): <b>toca la escuela y elige cómo los ayuda la IA</b>. Si nadie elige, la IA responde sola. Las familias pagan por lo que aprenden sus hijos: más por el que entendió que por el que solo entregó.`,
    88: () => `❓ <b>Además:</b> la IA puede no dar la respuesta: preguntar, dar una pista y esperar. Preguntar gasta dos de atención 🎯 y tarda${nivelTec(88) ? ' (un poco menos con cada etapa)' : ''}; el que vuelve con su «!» entendió: el valle aprende más por cada uno, y los que entendieron enseñan a los que estaban a medias.`,
    89: () => `🌐 <b>Además:</b> llegan estudiantes de lejos (uno de cada tres), más seguido, y caben <b>${2 + nivelTec(89)}</b> más: la IA les traduce la clase.${S.lejosFu ? ` Ya llegaron <b>${S.lejosFu}</b>.` : ''}`,
    90: () => `🔎 <b>Además:</b> la biblioteca inventa menos: un porqué respondido viene inventado el <b>${Math.round(pInventa() * 100)}%</b> de las veces${nivelTec(90) >= 3 ? ', y con la mesa de revisión revisar no gasta atención' : '; con la mesa de revisión (la última etapa), revisar no gastará atención'}.`,
    91: () => `🎙️ <b>Además:</b> cada dos minutos, la defensa: cada uno que entendió desde la anterior deja renombre, y la defensa descubre una respuesta inventada y la corrige.${S.defensasFu ? ` Van <b>${S.defensasFu}</b>.` : ''}`,
    92: () => `🔭 <b>Además:</b> el mirador mira la niebla: lo que todavía no sabemos. Es el último saber del viaje.`,
    93: () => `🎨 <b>Además:</b> el pigmento es el material de la época (las luces de la botica del speziale, en la ciudad): la bottega pide dos para abrirse, y cada retablo entregado gasta uno (sin él se pinta con azurita, y el cliente paga menos). Hay <b>${S.mats.pigmento || 0} 🎨</b>.`,
    94: () => `🧑‍🎨 <b>Además:</b> abre el retablo. Llegan aprendices (caben <b>${cupoAprendices()}</b>, uno más por etapa) y encargos de la ciudad: <b>toca la bottega y reparte quién pinta cada parte</b>. A su nivel sale bien; un peldaño arriba, al borde, el aprendiz sube; la figura, el contrato la pide del maestro. Los que llegan arriba abren su taller: hay <b>${talleresFl()}</b>${talleresFl() ? `, y la ciudad aprende un ${Math.round((tallerBono() - 1) * 100)}% más` : ''}.`,
    95: () => `🔢 <b>Además:</b> la bottega lleva sus cuentas: cada retablo entregado paga un <b>${Math.round((ABACO_PAGA_FL - 1) * 100)}% más</b>.`,
    96: () => `📐 <b>Además:</b> el dibujo se enseña con reglas: el paisaje se pinta un 25% más rápido, al borde no le pide retoques al maestro, y a su nivel enseña el doble.`,
    97: () => `🖋️ <b>Además:</b> trae a Vittorino da Feltre, de Mantua${S.vittorino === 2 ? ': ya enseña en la bottega' : S.vittorino === 1 ? ': espera en la cabeza del puente' : ''}.`,
    98: () => `🖍️ <b>Además:</b> los talleres de la ciudad rinden la mitad más, y los aprendices nuevos llegan sabiendo preparar las tablas.`,
    99: () => `🌰 <b>Además:</b> las cosas del paseo son el material de la época (las luces de la orilla y de la colina): el castillo pide dos para abrirse, y cada niño que llega a su lección toma una de la cesta. Hay <b>${S.mats.cosas || 0} 🌰</b>. Y trae a Rousseau${S.rousseau === 2 ? ': ya mira las lecciones del castillo' : S.rousseau === 1 ? ': espera en el camino de la colina' : ''}.`,
    100: () => `🏰 <b>Además:</b> abre la lección de cosas. Llegan niños con su cosa (caben <b>${cupoNinosYv()}</b>, y con cada etapa llegan más seguido): <b>toca el castillo y arma la lección de cada uno</b>: la cosa, lo que la cosa enseña, la palabra. Entendieron <b>${S.enterasYv || 0}</b>${intuicionBono() > 1.005 ? `, y el castillo aprende un ${Math.round((intuicionBono() - 1) * 100)}% más` : ''}.`,
    101: () => `🥾 <b>Además:</b> cada luz del paseo trae dos cosas en vez de una.`,
    102: () => `🔢 <b>Además:</b> la lección con lo suyo bien elegido (contar lo que tiene número, dibujar lo que tiene forma) dura un ${Math.round((1 - ABC_DUR_YV) * 100)}% menos.`,
    103: () => `👧 <b>Además:</b> llegan niñas a las lecciones: los niños llegan un tercio más seguido, y caben dos más a la vez.`,
    105: () => `🏭 <b>Además:</b> abre la campana de la fábrica. Cada mañana los niños de la aldea esperan destino (son <b>${cupoNinosNl()}</b>, uno más con cada etapa): <b>toca la campana y decide</b>: a la hilandería, algodón y recursos hoy; a la escuela, saber mañana. El algodón 🧵 es el material de la época: lo trae el molino y lo gasta la escuela. Hay <b>${S.mats.algodon || 0} 🧵</b>.`,
    106: () => `🟨 <b>Además:</b> junto a cada niño que estuvo en el molino se ve su taco (blanco, amarillo, azul, negro): el que lleva días seguidos rinde menos. Y sin gritos se trabaja mejor: el molino rinde un ${Math.round((MONITOR_HIL_NL - 1) * 100)} % más.`,
    107: () => `🎵 <b>Además:</b> los menores de siete van a la sala de párvulos: gastan medio algodón, aprenden la mitad y suben el ánimo. Y trae a Owen${S.owen === 2 ? ': ya decide en la aldea' : S.owen === 1 ? ': espera delante de su casa' : ''}.`,
    108: () => `🏛️ <b>Además:</b> en la escuela caben ${INSTITUTE_CUPO_NL} más, cada día de escuela forma un ${Math.round((INSTITUTE_ESC_NL - 1) * 100)} % más, llegan dos niños más a la aldea y los del molino tienen su escuela de noche.`,
    109: () => `👥 <b>Además:</b> en la campana se elige: con monitores caben el doble en la escuela y cada uno gasta medio algodón, pero entiende un ${Math.round((1 - LANC_ESC_NL) * 100)} % menos. ${S.monitoresNl ? 'Hoy, con monitores.' : 'Hoy, sin monitores.'}`,
    110: () => `📜 <b>Además:</b> ningún menor de nueve va al molino, y los menores de trece que van tienen sus dos horas de escuela: cada día de molino también forma un poco.`,
    104: () => `🎓 <b>Además:</b> cada visitante que se va deja el doble: el castillo ya forma a los maestros que vienen a aprender.`,
    81: () => `🖌️ <b>Además:</b> llegan los candidatos al examen (caben <b>${cupoCandidatos()}</b>, uno más por etapa): <b>toca la escuela de la prefectura y elige cómo se prepara cada uno</b>. Si nadie elige en un rato, la escuela lo prepara como siempre, de memoria. El examen llega cada estación; el que aprueba se vuelve funcionario (renombre, gobierna: la ciudad aprende más, hoy un <b>${Math.round((gobiernoBono() - 1) * 100)}%</b>, y manda a casa su sueldo mientras gobierna: hoy, entre todos, <b>${fmt(Math.round(sueldoCh() * EXAMEN_CADA))} ${monIco()}</b> por estación) y el que reprueba enseña en una escuela de aldea. Y la tinta es el material de la época (las luces del horno de hollín, junto a los pinos al pie de la muralla): la imprenta de los clásicos pide dos barras para crearse. Hay <b>${S.mats.tinta || 0} ⚫</b>.`,
    82: () => `📘 <b>Además:</b> con los clásicos impresos, estudiar de memoria toma un 30% menos${nivelTec(82) >= 3 ? '; y con los modelos de Jianyang (⚖️), un 15% menos todavía, y aprueba más: hasta el flojo pasa la capital' : '; en la tercera etapa llegan los modelos de ensayo de Jianyang (⚖️)'}.`,
    83: () => `🧭 <b>Además:</b> abre las dos salas: la de los asuntos (el agua, la aritmética y la defensa: aprueba menos, pero si aprueba manda a casa más que el que memorizó, y si reprueba la aldea le paga por medir sus campos) y la de los clásicos, donde se estudia <b>para entender</b> (más lento, y el flojo no aprueba; pero el que aprueba manda a casa casi el triple, deja más renombre y la ciudad aprende más con él). ⚖️ A cada uno lo suyo: el talentoso a entender, el flojo de memoria.`,
    84: () => `🔏 <b>Además:</b> con el nombre tapado y la letra copiada, los de aldea ya no rinden un nivel menos, y vienen más (caben dos candidatos más; dos de cada tres, de aldea).`,
    85: () => `⛰️ <b>Además:</b> la academia: leer despacio con el maestro. Cada etapa sube un poco la nota del que estudia para entender${S.zhuxi === 2 ? ', y con Zhu Xi el que empieza a leer así tarda lo mismo que el que memoriza y aprueba igual' : ', y con ella llega un letrado de un siglo después, Zhu Xi'}.`,
    86: () => `🐉 <b>Además:</b> el examen de palacio: los que aprueban la capital escriben ante el emperador, que no reprueba a nadie y ordena la lista. Figurar en ella da más renombre. Funcionarios: <b>${S.funcionarios || 0}</b>.`,
    75: () => `🪔 <b>Además:</b> el ludus abre las escuelas: el pedagogo trae a los niños cuando hay lugar (caben <b>${cupoSala(0)}</b>) y cada uno avanza hasta estar listo para pasar. <b>Toca las escuelas y pásalos</b>: a tiempo rinde; apurado llega a medias; retenido, se aburre. Pasar del ludus gasta un calculus (hay <b>${S.mats.calculi || 0} ⚪</b>: las luces de la orilla del Tíber), y los padres pagan en los idus por cada alumno.`,
    76: () => `🧮 <b>Además:</b> con el ábaco, el ludus avanza un <b>30% más rápido</b>${nivelTec(76) >= 2 ? ', y cada luz de la orilla trae un calculus más' : ''}.`,
    77: () => `📜 <b>Además:</b> abre la segunda escuela (caben <b>${cupoSala(1)}</b>). Los que pasan por ella son letrados: hay <b>${S.letrados || 0}</b>, y la ciudad aprende un <b>${Math.round((letradosBono() - 1) * 100)}% más</b> (tope +25%).`,
    78: () => `🗣️ <b>Además:</b> abre la tercera escuela (caben <b>${cupoSala(2)}</b>). El que la termina es orador: defiende su primer caso en la basílica Julia, gana renombre y sus clientes pagan según lo bien que aprendió. Ya hay <b>${S.oradores || 0}</b> oradores.`,
    79: () => `🪙 <b>Además:</b> las tres escuelas tienen la mitad más de lugares, y los padres y los clientes de los oradores pagan un 30% más.`,
    80: () => `📕 <b>Además:</b> el maestro mira a cada uno: los alumnos tardan más en aburrirse.`,
    69: () => `🦅 <b>Además:</b> los cuadernos 📓 son el material de la época: llegan en cajas al muelle del Sena y a la puerta del Palacio (cada caja trae más cuando hay más escuelas en el mapa). Cada normalista que sale se lleva uno de útiles, y el Congreso los pide para sus vitrinas. Hay <b>${S.mats.cuadernos || 0} 📓</b>. Y el seminario: la Normal forma un poco más rápido con cada etapa.`,
    70: () => `🎒 <b>Además:</b> abre el mapa del mundo: cada tanto egresa un normalista, y <b>tocas la Escuela Normal y eliges adónde va</b>. Adonde la ley ya obliga rinde ya; adonde la ley viene rinde cuando llegue, y si ya tiene maestros, la escuela se llena de golpe. ${maestrasEx() ? 'Con el ala de las maestras, egresan de a dos.' : 'Con la etapa 2, el ala de las maestras: egresan de a dos.'} ${esperanEx() ? `Esperan <b>${esperanEx()}</b>.` : ''} Maestros en el mapa: <b>${maestrosMapaEx()}</b> · la Exposición aprende un <b>${Math.round((escuelasBonoEx() - 1) * 100)}%</b> más.`,
    71: () => `🧸 <b>Además:</b> los más chicos ya no esperan en la calle: cada escuela del mapa recibe un ${Math.round((KINDER_X_EX - 1) * 100)}% más de niños, y el ánimo máximo sube diez.`,
    72: () => `📜 <b>Además:</b> cuando una ley encuentra maestros, la escuela se llena con la mitad más de fuerza. Y trae a Sarmiento${S.sarmiento === 2 ? ': ya se recibió su herencia' : S.sarmiento === 1 ? ': su baúl espera en el pabellón argentino' : ''}.`,
    73: () => `📘 <b>Además:</b> las escuelas del mapa hacen un ${Math.round((LECTURA_X_EX - 1) * 100)}% más de lectores: la Exposición aprende más con cada maestro.`,
    74: () => `🏛️ <b>Además:</b> los países llenan las vitrinas del Palacio y el reloj de las leyes llega a 1889: la torre se termina. Y con los países comparando sus escuelas, pulir cualquier saber de la época cuesta y tarda menos de un tercio (desde que se crea).`,
    135: () => `📶 <b>Además:</b> los datos son el material de la época: nacen donde hay señal. Pagan las visitas de la maestra. Hay <b>${S.mats.datos || 0} 📶</b>.`,
    136: () => `💻 <b>Además:</b> abre la red del barrio: cada tanto la maestra tiene algo para mandar, y <b>tocas la escuela para elegir dos casas por donde entra</b>. El barrio aprende con cada ventana encendida, y más cuando llega a todas. Hoy hay <b>${encendidasMvd()}</b> de 12 ventanas encendidas.`,
    137: () => `📚 <b>Además:</b> lo que llega a una casa con laptop llega entero aunque haya pasado por un celular (el niño busca y completa), y aparecen dos líneas nuevas.`,
    138: () => `🐱 <b>Además:</b> dos líneas nuevas, algunos envíos que piden laptop, y trae a Mitchel Resnick con su regla, el remix${S.resnick === 2 ? ': ya se lo recibió' : S.resnick === 1 ? ': espera junto a la plaza con wifi' : ', un rato después'}.`,
    139: () => `🏠 <b>Además:</b> la escuela cierra: todo sale también por la tele y la radio, empezar por una casa sin conexión es imprimirle el cuadernillo (uno por envío: llega a medias a esa casa y no sigue), y una casa que pasa ${APAGA_MVD} envíos sin recibir nada se apaga despacio; solo una visita la vuelve a encender.`,
    140: () => `🎒 <b>Además:</b> pulir los saberes del barrio cuesta y tarda un ${Math.round((1 - PULIR_VUELTA_MVD) * 100)} % menos, y cada etapa pulida sigue sola con la siguiente si alcanza el saber.`,
    129: () => `💾 <b>Además:</b> los disquetes son el material de la época: nacen junto a las máquinas. Hay <b>${S.mats.disquetes || 0} 💾</b>.`,
    130: () => `🖥️ <b>Además:</b> abre los cuatro puestos: cada niño llega con un proyecto, y <b>tocas la sala para decidir</b> si se define lo que se repite (una sesión ahora, proyectos más cortos después) o si corre como está. En la paleta hay <b>${(S.procsMit || []).length}</b> procedimientos.`,
    131: () => `🐞 <b>Además:</b> abre PÉTALO y ESCALÓN, y trae a Seymour Papert con su regla, depurar en vez de borrar${S.papert === 2 ? ': ya se lo recibió, y cada error encontrado es una muesca' : S.papert === 1 ? ': espera en la avenida' : ', un rato después'}.`,
    132: () => `👫 <b>Además:</b> el niño que ya definió un procedimiento ayuda a otro a encontrar su error: el tramo que se corre de nuevo es más corto, y la muesca vale una vez y media (aprenden los dos).`,
    133: () => `🧱 <b>Además:</b> llegan proyectos nuevos (el auto, la grúa, el semáforo) con dos procedimientos nuevos: MOTOR y SENSOR.`,
    134: () => `💿 <b>Además:</b> pulir los saberes de la sala cuesta y tarda un ${Math.round((1 - PULIR_CD_MIT) * 100)} % menos, y cada etapa pulida sigue sola con la siguiente si alcanza el saber.`,
    123: () => `📗 <b>Además:</b> la cartilla está siempre a mano en los círculos: abre la familia que sigue en su orden, sin gastar palabras, pero no habla de la vida de nadie y el círculo se vacía.`,
    124: () => `🗣️ <b>Además:</b> las palabras son el material de la época: nacen donde la gente trabaja y conversa. Hay <b>${S.mats.palabras || 0} 🗣️</b>.`,
    125: () => `🖼️ <b>Además:</b> trae a Paulo Freire${S.freireAn === 2 ? ': ya se lo recibió, y los círculos componen sus palabras' : S.freireAn === 1 ? ': espera en el camino de Natal' : ', de visita desde Recife'}.`,
    126: () => `🗣️ <b>Además:</b> abre los cuatro círculos: cada noche cada uno necesita su palabra, y <b>tocas la sala del círculo para elegirla</b> entre tres tarjetas. El mural de las familias es lo que aprende el pueblo: hoy hay <b>${FAMILIAS_AN.filter(f => muralAn()[f].v >= 1).length}</b> de ${FAMILIAS_AN.length} encendidas.`,
    127: () => `📘 <b>Además:</b> un círculo puede pasar la noche ejercitando: las familias más apagadas quedan fijas y no se olvidan más.`,
    128: () => `✍️ <b>Además:</b> cada uno escribe su nombre delante del pueblo.`,
    117: () => `📻 <b>Además:</b> los niños alojados aprenden un ${Math.round((RADIO_X_CW - 1) * 100)}% más: la lección llega por el aire a todas las aulas. Y en las noches de otoño y de invierno, la radio a veces habla sola.`,
    118: () => `🧳 <b>Además:</b> ${S.trenesCw >= TRENES_CW.length ? 'ya llegaron todos los trenes de Liverpool' : 'llegan los trenes de Liverpool'}: los niños esperan en la sala del pueblo y <b>tocas la sala para elegir dónde vivirá cada uno</b>. El bien recibido se queda, aprende y escribe cartas; el que extraña vuelve a su ciudad, salvo que una carta lo calme. Hoy viven en las casas <b>${alojadosCuentaCw()}</b> (bien recibidos <b>${bienRecibidosCw()}</b>).`,
    119: () => `🏫 <b>Además:</b> los alojados aprenden un ${Math.round((TURNO_X_CW - 1) * 100)}% más: de tarde, la escuela es de ellos.`,
    120: () => `✉️ <b>Además:</b> trae a Susan Isaacs${S.isaacs === 2 ? ': ya se la recibió, y a cada niño se le pregunta qué desea' : S.isaacs === 1 ? ': espera en la calle mayor' : ', un rato después'}.`,
    121: () => `🎞️ <b>Además:</b> con las muchachas del Ejército de la Tierra hay brazos en el campo: cada granja recibe a un niño más.`,
    122: () => `📜 <b>Además:</b> la secundaria gratuita y el artículo 26: «Toda persona tiene derecho a la educación». Y toda la escuela trabaja a la par: pulir los saberes de Conwy cuesta y tarda la mitad, y cada etapa pulida sigue sola con la siguiente si alcanza el 📖.`,
    111: () => `🫘 <b>Además:</b> las semillas son el material de la época: caen bajo los árboles grandes (por ahora, los dos chhatim; después, los de la khoai) y se recogen como luces. Hay <b>${S.mats.semillas || 0} 🫘</b>.`,
    112: () => `🌳 <b>Además:</b> abre la khoai, doce hoyos en la tierra roja: <b>tocas un hoyo y eliges árbol o bancal</b>. El árbol tarda y después es un aula (cada aula sube lo que aprende el áshram); el bancal rinde enseguida: los niños aprenden haciendo, y su cosecha va al taller. Un árbol crecido da sombra a sus vecinos, y lo que se planta con las lluvias prende solo. Hoy hay <b>${corrosSn()}</b> corros bajo los árboles.`,
    113: () => `🧺 <b>Además:</b> el taller hace tela, cerámica y cestos con la cosecha de los bancales, y se vende cada estación (lo que alcanzan a trabajar los corros: ${String(TALLER_POR_AULA_SN).replace('.', ',')} bancales por aula); en la feria de invierno, la Poush Mela, el triple. Y lo que se aprende en los bancales rinde un ${Math.round((TALLER_X_SN - 1) * 100)}% más. También se vende lo que hacen los corros bajo los árboles: ${fmt(pagaAulaSn())} ${monIco()} por aula cada estación.`,
    114: () => `🎶 <b>Además:</b> el año del áshram se canta, y trae a Tagore${S.tagore === 2 ? ': ya se lo recibió, y el bosquecillo canta' : S.tagore === 1 ? ': espera al final del camino de Bolpur' : ''}.`,
    115: () => `🪺 <b>Además:</b> llegan maestros y libros de otros países: cada aula bajo los árboles cuenta un ${Math.round((VISVA_X_SN - 1) * 100)}% más.`,
    116: () => `🐂 <b>Además:</b> la khoai se agranda con cuatro hoyos en la aldea de Surul, al sol, lejos de toda sombra. Y la escuela y la aldea trabajan a la par: pulir los saberes de Santiniketan cuesta y tarda un ${Math.round((1 - PULIR_ALDEA_SN) * 100)}% menos, y cada etapa sigue sola con la siguiente si alcanza el 📖.`,
    63: () => `📄 <b>Además:</b> el pliego es el material de la época (las luces del molino de papel, sobre el bastión): cada tirada de la prensa gasta uno. Hay <b>${S.mats.pliego || 0} 📄</b>.`,
    64: () => `🖨️ <b>Además:</b> <b>toca la imprenta y elige qué componer</b>. Componer tarda (la prensa espera); una vez armada la forma, cada tirada sale sola cada ${Math.round(tiradaCada())} s y se vende según la demanda, que cae con cada tirada de lo mismo y vuelve sola. ${S.forma ? `En la prensa: ${OBRAS_AM[S.forma.o].ic} ${OBRAS_AM[S.forma.o].n}${S.forma.fase === 'componer' ? ' (se compone)' : ` (demanda ${Math.round((S.demanda[S.forma.o] ?? 1) * 100)}%)`}.` : 'La prensa está quieta.'}`,
    65: () => `🔤 <b>Además:</b> se pueden imprimir cartillas: cada tirada hace lectores (${didacticaLista() ? '3, en clase' : '2'}), y los lectores suben lo que aprende la ciudad (hoy <b>+${Math.round((lectoresBono() - 1) * 100)}%</b>, tope ${orbisListo() ? 45 : 30}%). Hay <b>${Math.floor(S.lectores || 0)} lectores</b>.`,
    66: () => `🗺️ <b>Además:</b> se pueden imprimir mapas: tardan en componerse y pocos los compran, pero cada tirada da saber y, cada dos, renombre.${S.mapas ? ` Ya se tiraron <b>${S.mapas}</b>.` : ''}`,
    67: () => `🏫 <b>Además:</b> la clase: el aula atiende a 8 que aprendían a medias, y las cartillas, en clase, hacen la mitad más de lectores.${S.comenio === 2 ? ` Con Comenio, los lectores atienden además a <b>${Math.min(40, Math.floor((S.lectores || 0) / 3))}</b>.` : ''}`,
    68: () => `🖼️ <b>Además:</b> se puede imprimir el Orbis Pictus: hace el doble de lectores que una cartilla y los lectores rinden más (tope +45%).`,
    57: () => `🐑 <b>Además:</b> el pergamino es el material de la época (las luces del taller del pergaminero, junto al Sena; en el verano, la feria del Lendit trae más): el scriptorium gasta uno por libro copiado. Hay <b>${S.mats.pergamino || 0} 🐑</b>.`,
    58: () => `🔔 <b>Además:</b> la campana parte el día en cuatro tiempos (la mañana, el mediodía, la tarde y la noche): <b>toca el campanario y arma el horario</b>. Leer: los estudiantes pagan la lección (la collecta) y la ciudad aprende un <b>${Math.round((1.3 + 0.1 * nivelTec(58) - 1) * 100)}% más</b> mientras dura. Descansar: el ánimo vuelve (cansados, todo rinde menos). ${S.horario ? `Hoy: ${S.horario.map((t, i) => TIEMPOS_PA[i].ic + ' ' + TAREAS_PA[t].n).join(' · ')}.` : ''}`,
    59: () => `✒️ <b>Además:</b> en el tiempo de copiar, el scriptorium copia un libro cada ${COPIA_CADA} s (un pergamino cada uno). La biblioteca tiene <b>${S.libros || 0} libros</b>: la ciudad aprende un <b>${Math.round((librosBono() - 1) * 100)}% más</b> (tope ${sorbonaLista() ? 45 : 30}%) y los estacionarios los alquilan por cuadernos (renta de ${monIco()}).`,
    60: () => `⚖️ <b>Además:</b> de vez en cuando llega una cuestión discutida (caben ${CUESTIONES_TOPE}); en el tiempo de disputar se resuelve una cada ${DISPUTA_CADA} s: paga ${monIco()}, saber y renombre. ${cuestionesPend() ? `Hoy esperan <b>${cuestionesPend()}</b>.` : ''}${S.resueltas ? ` Ya se resolvieron ${S.resueltas}.` : ''}`,
    61: () => `🎓 <b>Además:</b> de vez en cuando un bachiller aprueba su examen y espera la licencia en la sala de los maestros: dársela lo vuelve maestro, que abre su escuela (la ciudad aprende un 4% más por cada uno, tope ${LICENCIADOS_TOPE}) y atiende a 5 que aprendían a medias. Hoy hay <b>${S.licenciados || 0} licenciado${(S.licenciados || 0) === 1 ? '' : 's'}</b>.`,
    62: () => `🏛️ <b>Además:</b> el colegio de la Sorbona trae ocho estudiantes pobres con techo y biblioteca: los libros rinden más (tope +45%) y los estacionarios, un 30% más.`,
    44: () => `📖 <b>Además:</b> lo que se busca se encuentra: los rollos perdidos vuelven al muelle en ${perdidoDur()} s y el fondo renta un <b>30% más</b>.`,
    38: () => `🫒 <b>Además:</b> los que más respuestas produjeron enseñan: hoy <b>${discipulos()} discípulo${discipulos() === 1 ? '' : 's'}</b> como maestro${discipulos() === 1 ? '' : 's'} sin contratar (uno por cada 8 respuestas, tope ${1 + nivelTec(38)}).`,
    20: () => (S.papiros || 0) > 0 ? `📃 <b>Además:</b> el archivo guarda <b>${S.papiros} papiro${S.papiros > 1 ? 's' : ''}</b> y la ciudad los CONSULTA: rinden <b>${fmt(Math.round(Math.min(16, S.papiros) * (3 + 0.6 * S.rep) * (S.tecs[32] && S.tecs[32].fase === 'meseta' ? 1 : 0.5)))} ${monIco()}</b> cada 12 s${S.tecs[32] && S.tecs[32].fase === 'meseta' ? '' : ' (el doble con la Casa de la Vida)'}. Lo escrito trabaja.` : null
  }[i];
  const s = txt && txt();
  return s ? `<div class="acople">${s}</div>` : '';
}
function renderPanel() {
  const p = $('panel');
  if (!panelActivo) { p.style.display = 'none'; p.__html = ''; return; }
  p.style.display = 'block';
  p.style.bottom = (Math.max($('dock').offsetHeight + 26, $('abajo').offsetHeight + 14)) + 'px'; // siempre sobre el dock, mida lo que mida (y en el celular vertical, sobre la fila de controles que va encima del dock: tapaba el botón del panel, QA 2026-09-28)
  const nombres = LEX().fases;
  let html = '', accion = null;
  if (panelActivo.tipo === 'tec') {
    const i = panelActivo.i, T = BALANCE.tecnologias[i], t = S.tecs[i], b = T.bono, perm = T.era === 14 ? 'mientras dure Roma' : T.era === 15 ? 'mientras dure Kaifeng' : T.era === 16 ? 'mientras dure Florencia' : T.era === 17 ? 'mientras dure Yverdon' : T.era === 18 ? 'mientras dure New Lanark' : T.era === 10 ? 'mientras dure París' : 'permanente';   // las escuelas de Roma rinden en Roma, y las de Kaifeng en Kaifeng (bonoVive)
    const cuerpo = {
      sin: `Al aprender${pron(T.id)}: <b>+${Math.round(b * 100)}%</b> de aprendizaje.`,
      novedad: `¡Pico de curiosidad! <b>+${Math.round(b * BALANCE.novedadFactor * 100)}%</b>… por ${Math.ceil(t.t)} s más.`,
      valle: `Rinde <b class="delta-mal">−${Math.round(b * 100)}%</b>: ${(typeof LEX().valleTxt === 'function' ? LEX().valleTxt(T) : LEX().valleTxt).replace(/\bnadie lo (sabe enseñar|enseña)\b/, (m, v) => `nadie ${pron(T.id)} ${v}`)}`,   // el pronombre con el género del saber («nadie la enseña» si es la Ley; «los» si son los monitores)
      formando: `Aún <b class="delta-mal">−${Math.round(b * 100)}%</b>, ${LEX().formandoTxt} <b>${Math.round(100 * (1 - t.t / (t.dur || T.formDur)))}%</b>`,
      meseta: (t.prof > 0) ? `<b class="delta-bien">+${Math.round(b * (1 + 0.5 * (t.nivel || 0)) * 100)}%</b> ${perm}. <i>Perfeccionando la etapa ${(t.nivel || 0) + 1}/3… ${Math.round(100 * (1 - t.prof / (t.profDur || Math.round(T.formDur * 0.7))))}%</i>` : (t.nivel || 0) >= 3 ? `<b class="delta-bien">+${Math.round(b * (1 + 0.5 * t.nivel) * 100)}%</b> ${perm}. Se domina por completo: las tres etapas están cerradas.` : `<b class="delta-bien">+${Math.round(b * (1 + 0.5 * (t.nivel || 0)) * 100)}%</b> ${perm} · perfección ${t.nivel || 0}/3.`
    }[t.fase];
    const badge = t.fase !== 'meseta' ? [t.fase, t.fase === 'valle' && !polvoReal(i) ? 'SIN MAESTROS' : nombres[t.fase]] : (t.nivel || 0) >= 3 ? ['dominada', '🏅 ' + concuerda('DOMINADA', T.genero)] : (t.prof > 0) ? ['perfec', 'PERFECCIONANDO'] : ['meseta', concuerda(nombres.meseta, T.genero)];
    html = `<h3>${ICONOS[i]} ${T.nombre} <span class="año">${T.añoTxt || T.año}</span> <span class="fase ${badge[0]}">${badge[1]}</span></h3>
      <div class="cuerpo">${cuerpo}</div>
      ${t.fase === 'meseta' ? acopleHtml(i) : ''}
      ${t.fase === 'meseta' ? `<div class="ficha">📜 ${T.ficha}</div>` : ''}
      ${t.fase === 'meseta' ? fuenteHtml(FUENTES[i]) : ''}
      ${t.fase === 'sin' || t.fase === 'valle' || (t.fase === 'meseta' && (t.nivel || 0) < 3) ? '<button id="p-accion"></button>' : ''}`;
    if (t.fase === 'sin') { const mat = MAT_DE_TEC[i]; accion = { texto: `${LEX().comprar} · ${fmt(T.costo)} ${monIco()}` + (mat ? ` · ${MAT_COSTO}${emojiMat(mat)}` : ''), apagado: S.pre < T.costo || (mat && (S.mats[mat] || 0) < MAT_COSTO), espera: () => faltaTec(i), fn: () => comprarTec(i) }; }
    if (t.fase === 'valle') accion = { texto: `${LEX().formar} · ${fmtS(T.formCosto)} 📖`, apagado: S.apr < T.formCosto, espera: () => faltaTec(i, T.formCosto), fn: () => formarTec(i) };
    if (t.fase === 'meseta' && (t.nivel || 0) < 3 && !(t.prof > 0)) accion = { texto: `🔎 Perfeccionar (etapa ${(t.nivel || 0) + 1}/3) · ${fmtS(profCosto(i))} 📖`, apagado: S.apr < profCosto(i), espera: () => faltaTec(i, profCosto(i)), fn: () => profundizarTec(i) };
    // el pulido EN CURSO también es un botón (apagado, con su cuenta): antes desaparecía al pagarlo y
    // el clic se sentía perdido; tocarlo mientras tanto explica la espera en vez de callar
    if (t.fase === 'meseta' && t.prof > 0) accion = { texto: `🔎 Puliendo la etapa ${(t.nivel || 0) + 1}/3 · ${Math.ceil(t.prof)} s…`, apagado: true, espera: () => toast(`🔎 <b>${T.nombre}</b>: ${LEX().casa} ya ${casaPl('pulen', 'pule')} esta etapa. En ${Math.ceil(t.prof)} s queda lista.`) };
  } else if (panelActivo.tipo === 'inv') {
    let costoInv, cab;
    if (S.era === 1) {
      costoInv = costoMilenios();
      cab = `<h3>⏳ Dejar pasar los milenios <span class="fase novedad">NUEVA ÉPOCA</span></h3>
      <div class="cuerpo">La memoria del clan ya no alcanza para todo lo que aprende: lo que no se usa se olvida. El tiempo hará el resto: la aldea se volverá ciudad… y en <b>Sumer</b>, la primera escritura, que guarda lo que ninguna memoria sostiene. La casa de las tablillas espera.${S.signo ? '' : ' Pero los milenios empiezan con una marca: <b>el signo</b>, que nace en el barro cuando tallas tú la próxima cuenta del hueso.'}</div>
      <button id="p-accion"></button>`;
    } else if (S.era === 2) {
      costoInv = BALANCE.investigacionSiglos;
      cab = `<h3>⏳ Dejar pasar los siglos <span class="fase novedad">NUEVA ÉPOCA</span></h3>
      <div class="cuerpo">Los siglos llevan a <b>Egipto</b>: la Casa de la Vida, el papiro, la tinta roja de los maestros y los tensadores de cuerda esperan junto al Nilo.</div>
      <button id="p-accion"></button>`;
    } else if (S.era === 3) {
      costoInv = BALANCE.investigacionAgora;
      cab = `<h3>⛵ Seguir el mar hacia Atenas <span class="fase novedad">NUEVA ÉPOCA</span></h3>
      <div class="cuerpo">Los rollos cruzan el mar hasta un puerto donde nadie dicta: en <b>Atenas</b> el maestro pregunta y el que aprende responde. El ágora espera, con su tablilla de cera, su lira, su palestra y un hombre descalzo que hace preguntas.</div>
      <button id="p-accion"></button>`;
    } else if (S.era === 4) {
      costoInv = BALANCE.investigacionAlejandria;
      cab = `<h3>⛵ Embarcar los rollos hacia Alejandría <span class="fase novedad">NUEVA ÉPOCA</span></h3>
      <div class="cuerpo">Pasa un siglo y medio. En la boca del Nilo, un rey quiere juntar todos los libros del mundo: <b>Alejandría</b>, con su Museo, su Biblioteca y los barcos que traen rollos de todo el mar.</div>
      <button id="p-accion"></button>`;
    } else if (S.era === 5) {
      costoInv = BALANCE.investigacionRoma;
      cab = `<h3>🏛️ Cruzar el mar hasta Roma <span class="fase novedad">NUEVA ÉPOCA</span></h3>
      <div class="cuerpo">Los barcos del grano llevan el trigo del Nilo a Ostia, y con ellos viajan los libros y los maestros griegos. En <b>Roma</b>, bajo los pórticos del Foro, la escuela se vuelve un camino: el ludus, el grammaticus y el rétor, una detrás de otra, y un maestro de Hispania que escribe contra la férula.</div>
      <button id="p-accion"></button>`;
    } else if (S.era === 14) {
      costoInv = BALANCE.investigacionBagdad;
      cab = `<h3>🌙 Dejar pasar siete siglos hasta Bagdad <span class="fase novedad">NUEVA ÉPOCA</span></h3>
      <div class="cuerpo">El papel llega de China por Samarcanda, y un califa funda junto al Tigris una ciudad redonda: <b>Bagdad</b>, con su Casa de la Sabiduría, sus caravanas de manuscritos y una mesa donde lo escrito en griego, en persa y en sánscrito se vuelve árabe.</div>
      <button id="p-accion"></button>`;
    } else if (S.era === 6) {
      costoInv = BALANCE.investigacionChina;
      cab = `<h3>🏮 Recorrer la Ruta de la Seda hasta Kaifeng <span class="fase novedad">NUEVA ÉPOCA</span></h3>
      <div class="cuerpo">Pasan dos siglos. El camino por el que el papel llegó a Bagdad se recorre al revés, por tierra y por mar, hasta la capital de los Song: <b>Kaifeng</b>, con su Pagoda de Hierro, una escuela en cada prefectura, los clásicos impresos y un examen con el nombre tapado, por el que se llega a gobernar estudiando.</div>
      <button id="p-accion"></button>`;
    } else if (S.era === 15) {
      costoInv = BALANCE.investigacionParis;
      cab = `<h3>🔔 Cruzar al otro extremo de la Ruta de la Seda: París <span class="fase novedad">NUEVA ÉPOCA</span></h3>
      <div class="cuerpo">En esos mismos años, al otro extremo de la Ruta de la Seda, lo que Bagdad tradujo al árabe empieza a pasar al latín en Toledo y sube hacia el norte. Junto al Sena, una abadía toca sus campanas a horas fijas y de la escuela de la catedral nace la universidad: <b>París</b>, con sus copistas, sus disputas y su colegio para estudiantes pobres.</div>
      <button id="p-accion"></button>`;
    } else if (S.era === 8) {
      costoInv = BALANCE.investigacionFlorencia;
      cab = `<h3>🎨 Cruzar los Alpes hasta Florencia <span class="fase novedad">NUEVA ÉPOCA</span></h3>
      <div class="cuerpo">Pasan dos siglos. Al otro lado de los Alpes, una ciudad de mercaderes y tejedores de lana cerró una cúpula que nadie sabía cómo cerrar: <b>Florencia</b>, con sus talleres abiertos a la calle, donde los aprendices muelen colores, y sus clientes, que empiezan a pagar por la mano del maestro.</div>
      <button id="p-accion"></button>`;
    } else if (S.era === 16) {
      costoInv = BALANCE.investigacionTenochtitlan;
      cab = `<h3>🌋 Cruzar el océano hasta Tenochtitlan <span class="fase novedad">NUEVA ÉPOCA</span></h3>
      <div class="cuerpo">En esos mismos años, del otro lado del océano, en un mundo que Europa todavía no conoce, los mexicas tienen una ciudad sobre el agua en un lago entre volcanes: <b>Tenochtitlan</b>, con su Templo Mayor, sus canoas y una escuela en cada barrio, a la que van todos los niños.</div>
      <button id="p-accion"></button>`;
    } else if (S.era === 7) {
      costoInv = BALANCE.investigacionAmsterdam;
      cab = `<h3>🖨️ Dejar pasar dos siglos hasta la imprenta <span class="fase novedad">NUEVA ÉPOCA</span></h3>
      <div class="cuerpo">Una máquina de Maguncia multiplica los libros: lo que se compone una vez se imprime mil veces. En <b>Ámsterdam</b>, la ciudad de los canales, la casa Blaeu tiene nueve prensas, en cada barrio hay una escuela con su cartilla y llega un viejo que quiere enseñar todo a todos.</div>
      <button id="p-accion"></button>`;
    } else if (S.era === 9 && enViaje(17)) {
      costoInv = BALANCE.investigacionYverdon;
      cab = `<h3>🌰 Dejar pasar el siglo y medio, hasta Yverdon <span class="fase novedad">NUEVA ÉPOCA</span></h3>
      <div class="cuerpo">La Ilustración descubre la infancia: el niño no es un adulto chico. En un castillo junto al lago de Neuchâtel, Pestalozzi abre un instituto donde la lección empieza por la cosa misma: <b>Yverdon</b>, con sus niños de varios países, sus paseos por la orilla y sus visitantes de toda Europa.</div>
      <button id="p-accion"></button>`;
    } else if (S.era === 17 && enViaje(18)) {
      costoInv = BALANCE.investigacionNewLanark;
      cab = `<h3>🏭 Cruzar a Escocia, hasta New Lanark <span class="fase novedad">NUEVA ÉPOCA</span></h3>
      <div class="cuerpo">Unos años después, junto a las cascadas del Clyde, una aldea fábrica: molinos de algodón movidos por el río, hileras de casas de piedra y cientos de niños. La fábrica los junta a todos a la misma hora, y nace la pregunta de la escuela de masas: <b>New Lanark</b>, con la campana de cada mañana, Robert Owen y su escuela para los más chicos.</div>
      <button id="p-accion"></button>`;
    } else if (S.era === 18 && enViaje(10)) {
      costoInv = BALANCE.investigacionExpo;
      cab = `<h3>🗼 Cruzar a París, a la Exposición de 1889 <span class="fase novedad">NUEVA ÉPOCA</span></h3>
      <div class="cuerpo">Setenta años después, en el Campo de Marte, la Exposición Universal del centenario de la Revolución, con una torre de hierro de 300 metros. En el Palacio de las Artes Liberales cada país muestra sus escuelas: <b>la escuela pública y obligatoria</b>, obra del Estado en todas partes a la vez, y la pregunta de adónde mandar a los maestros.</div>
      <button id="p-accion"></button>`;
    } else if (S.era === 10 && enViaje(11)) {
      costoInv = BALANCE.investigacionSanti;
      cab = `<h3>🌳 Cruzar a Bengala, hasta Santiniketan <span class="fase novedad">NUEVA ÉPOCA</span></h3>
      <div class="cuerpo">Unos años después, en la tierra roja de Bengala, un poeta abre una escuela con cinco alumnos, bajo los árboles: Santiniketan, «la morada de la paz». La escuela del Estado llegó a todos, pero casi siempre igual, en filas; ahora, en muchos países a la vez, nace la <b>Escuela Nueva</b>: el niño aprende haciendo. Y en Santiniketan <b>el aula no se compra: se planta</b>.</div>
      <button id="p-accion"></button>`;
    } else if (S.era === 11 && enViaje(12)) {
      costoInv = BALANCE.investigacionConwy;
      cab = `<h3>🚂 Cruzar a Gales, hasta Conwy, 1939 <span class="fase novedad">NUEVA ÉPOCA</span></h3>
      <div class="cuerpo">Unos años después empieza la guerra, y las ciudades de Gran Bretaña evacúan a sus niños en tren a pueblos que no los conocen. En Conwy, al pie del castillo, un pueblo entero <b>le hace sitio a una ciudad</b>. La escuela se mueve con los niños, y la radio lleva la lección por el aire. <i>Esta época habla de la guerra y del Holocausto; no hay violencia en pantalla.</i></div>
      <button id="p-accion"></button>`;
    } else if (S.era === 12 && enViaje(13)) {
      costoInv = BALANCE.investigacionAngicos;
      cab = `<h3>🗣️ Cruzar al sertón de Brasil, hasta Angicos, 1963 <span class="fase novedad">NUEVA ÉPOCA</span></h3>
      <div class="cuerpo">Después de la guerra el mundo decide que todos tienen que leer. En Angicos, un pueblo del sertón, estudiantes de Natal y Paulo Freire enseñan a leer a unos trescientos adultos en cuarenta horas, con las palabras de su propia vida. <b>La palabra que se enseña importa tanto como el método.</b></div>
      <button id="p-accion"></button>`;
    } else if (S.era === 13 && enViaje(19)) {
      costoInv = BALANCE.investigacionMit;
      cab = `<h3>🐢 Cruzar a Cambridge, al MIT <span class="fase novedad">NUEVA ÉPOCA</span></h3>
      <div class="cuerpo">Unos años después, las máquinas entran al aula. En el MIT, a orillas del Charles, la dan vuelta: <b>el niño programa a la computadora</b>, y el error es información. En el césped del patio, una tortuga de piso dibuja lo que dos niños le ordenan.</div>
      <button id="p-accion"></button>`;
    } else if (S.era === 19 && enViaje(20)) {
      costoInv = BALANCE.investigacionMvd;
      cab = `<h3>🌐 Cruzar a Montevideo <span class="fase novedad">NUEVA ÉPOCA</span></h3>
      <div class="cuerpo">Unos años después, la red llega a los barrios. En Montevideo, junto al Río de la Plata, cada casa tiene algo distinto: una laptop, un celular, la tele o nada. <b>Compartir es fácil; que llegue a todos, no.</b></div>
      <button id="p-accion"></button>`;
    } else if (S.era === 20) {
      costoInv = BALANCE.investigacionFuturoMvd;
      cab = `<h3>🔥 Dejar pasar dos años <span class="fase novedad">LA ÚLTIMA ÉPOCA</span></h3>
      <div class="cuerpo">El 30 de noviembre de 2022, una máquina empezó a responder en palabras. El viaje vuelve al principio: <b>el valle de la Época 1</b>, con su cueva pintada, su laguna y el círculo de piedras del fogón, donde hay escuela otra vez junto al fuego.</div>
      <button id="p-accion"></button>`;
    } else if (S.era === 19) {
      costoInv = BALANCE.investigacionFuturoMit;
      cab = `<h3>🔥 Dejar pasar el resto del siglo XX, hasta hoy <span class="fase novedad">LA ÚLTIMA ÉPOCA</span></h3>
      <div class="cuerpo">Entre la sala de la tortuga y hoy pasan la red y las pantallas en todas partes. El viaje salta hasta hoy y vuelve al principio: <b>el valle de la Época 1</b>, con su cueva pintada, su laguna y el círculo de piedras del fogón. Hay escuela otra vez junto al fuego, y algo que no hubo nunca: una inteligencia artificial que responde lo que se le pregunte.</div>
      <button id="p-accion"></button>`;
    } else if (S.era === 13) {
      costoInv = BALANCE.investigacionFuturoAn;
      cab = `<h3>🔥 Dejar pasar el resto del siglo XX, hasta hoy <span class="fase novedad">LA ÚLTIMA ÉPOCA</span></h3>
      <div class="cuerpo">Entre las 40 horas de Angicos y hoy pasa el resto del siglo XX: el golpe, el exilio, y un mundo que sigue alfabetizando. El viaje salta hasta hoy y vuelve al principio: <b>el valle de la Época 1</b>, con su cueva pintada, su laguna y el círculo de piedras del fogón. Hay escuela otra vez junto al fuego, y algo que no hubo nunca: una inteligencia artificial que responde lo que se le pregunte.</div>
      <button id="p-accion"></button>`;
    } else if (S.era === 12) {
      costoInv = BALANCE.investigacionFuturoCw;
      cab = `<h3>🔥 Dejar pasar el resto del siglo XX, hasta hoy <span class="fase novedad">LA ÚLTIMA ÉPOCA</span></h3>
      <div class="cuerpo">Entre el pueblo que recibió a los niños y hoy pasa el resto del siglo XX: el mundo escribe que toda persona tiene derecho a la educación, y la escuela llega a casi todos los niños del mundo. El viaje salta hasta hoy y vuelve al principio: <b>el valle de la Época 1</b>, con su cueva pintada, su laguna y el círculo de piedras del fogón. Hay escuela otra vez junto al fuego, y algo que no hubo nunca: una inteligencia artificial que responde lo que se le pregunte.</div>
      <button id="p-accion"></button>`;
    } else if (S.era === 11) {
      costoInv = BALANCE.investigacionFuturoSn;
      cab = `<h3>🔥 Dejar pasar el resto del siglo XX, hasta hoy <span class="fase novedad">LA ÚLTIMA ÉPOCA</span></h3>
      <div class="cuerpo">Entre la escuela bajo los árboles y hoy pasa el resto del siglo XX: la escuela del Estado llega a casi todos los niños del mundo, y la Escuela Nueva deja su huella en muchas aulas. El viaje salta hasta hoy y vuelve al principio: <b>el valle de la Época 1</b>, con su cueva pintada, su laguna y el círculo de piedras del fogón. Hay escuela otra vez junto al fuego, y algo que no hubo nunca: una inteligencia artificial que responde lo que se le pregunte.</div>
      <button id="p-accion"></button>`;
    } else if (S.era === 10) {
      costoInv = BALANCE.investigacionFuturoEx;
      cab = `<h3>🔥 Dejar pasar el siglo XX, hasta hoy <span class="fase novedad">LA ÚLTIMA ÉPOCA</span></h3>
      <div class="cuerpo">Entre la Exposición de París y hoy pasa el siglo XX: la escuela del Estado llega a casi todos los niños del mundo. El viaje salta hasta hoy y vuelve al principio: <b>el valle de la Época 1</b>, con su cueva pintada, su laguna y el círculo de piedras del fogón. Hay escuela otra vez junto al fuego, y algo que no hubo nunca: una inteligencia artificial que responde lo que se le pregunte.</div>
      <button id="p-accion"></button>`;
    } else if (S.era === 18) {
      costoInv = BALANCE.investigacionFuturoNl;
      cab = `<h3>🔥 Dejar pasar dos siglos, hasta hoy <span class="fase novedad">LA ÚLTIMA ÉPOCA</span></h3>
      <div class="cuerpo">Entre la aldea de New Lanark y hoy pasan la escuela pública para todos y el siglo XX: esas épocas todavía se están construyendo. El viaje salta hasta hoy y vuelve al principio: <b>el valle de la Época 1</b>, con su cueva pintada, su laguna y el círculo de piedras del fogón. Hay escuela otra vez junto al fuego, y una inteligencia artificial que responde lo que se le pregunte.</div>
      <button id="p-accion"></button>`;
    } else if (S.era === 17) {
      costoInv = BALANCE.investigacionFuturo;
      cab = `<h3>🔥 Dejar pasar dos siglos, hasta hoy <span class="fase novedad">LA ÚLTIMA ÉPOCA</span></h3>
      <div class="cuerpo">Entre el castillo de Yverdon y hoy pasan la Revolución Industrial, la escuela pública y el siglo XX: esas épocas todavía se están construyendo. El viaje salta hasta hoy y vuelve al principio: <b>el valle de la Época 1</b>, con su cueva pintada, su laguna y el círculo de piedras del fogón. Hay escuela otra vez junto al fuego, y una inteligencia artificial que responde lo que se le pregunte.</div>
      <button id="p-accion"></button>`;
    } else if (S.era === 9) {
      costoInv = BALANCE.investigacionYverdon;
      cab = `<h3>🔥 Dejar pasar casi cuatro siglos, hasta hoy <span class="fase novedad">LA ÚLTIMA ÉPOCA</span></h3>
      <div class="cuerpo">Entre las imprentas de Ámsterdam y hoy pasan la Ilustración, la Revolución Industrial, la escuela pública y el siglo XX: esas épocas todavía se están construyendo. El viaje salta hasta hoy y vuelve al principio: <b>el valle de la Época 1</b>, con su cueva pintada, su laguna y el círculo de piedras del fogón. Hay escuela otra vez junto al fuego, y una inteligencia artificial que responde lo que se le pregunte.</div>
      <button id="p-accion"></button>`;
    } else if (S.era === 11 && false) {   // el andamio de 1920 (la Época 11 vieja): Santiniketan cruza al futuro, arriba
      costoInv = BALANCE.investigacionEra2;
      cab = `<h3>📡 Investigar la Época ${numEpoca(12)} <span class="año">1935</span> <span class="fase novedad">NUEVA ÉPOCA</span></h3>
      <div class="cuerpo">Ondas y proyectores: la radio educativa, las filminas y el cine de 16 mm. El aula levantará su antena, y la <b>kermesse</b> ayudará a financiarla.</div>
      <button id="p-accion"></button>`;
    } else {
      costoInv = BALANCE.investigacionEra3;
      cab = `<h3>📺 Investigar la Época ${numEpoca(13)} <span class="año">1955</span> <span class="fase novedad">NUEVA ÉPOCA</span></h3>
      <div class="cuerpo">La caja mágica: el televisor educativo, la máquina de enseñanza y el retroproyector. <b>El aula crece</b>: tierra nueva, un salón anexo de ladrillo y un patio de juegos.</div>
      <button id="p-accion"></button>`;
    }
    html = cab;
    accion = { texto: S.era === 1 ? `Dejar pasar los milenios · la memoria llena (${fmtS(costoInv)} 📖)` : S.era === 2 ? `Dejar pasar los siglos · ${fmtS(costoInv)} 📖` : S.era === 3 ? `Seguir el mar · ${fmtS(costoInv)} 📖` : S.era === 4 ? `Embarcar los rollos · ${fmtS(costoInv)} 📖` : S.era === 5 ? `Cruzar el mar · ${fmtS(costoInv)} 📖` : S.era === 14 ? `Dejar pasar los siglos · ${fmtS(costoInv)} 📖` : S.era === 6 ? `Recorrer la Ruta de la Seda · ${fmtS(costoInv)} 📖` : S.era === 15 ? `Cruzar al otro extremo · ${fmtS(costoInv)} 📖` : S.era === 7 ? `Cruzar el océano de vuelta · ${fmtS(costoInv)} 📖` : S.era === 8 ? `Cruzar los Alpes · ${fmtS(costoInv)} 📖` : S.era === 16 ? `Cruzar el océano · ${fmtS(costoInv)} 📖` : S.era === 9 ? (enViaje(17) ? `Dejar pasar el siglo y medio · ${fmtS(costoInv)} 📖` : `Dejar pasar los siglos, hasta hoy · ${fmtS(costoInv)} 📖`) : S.era === 17 ? (enViaje(18) ? `Cruzar a Escocia · ${fmtS(costoInv)} 📖` : `Dejar pasar dos siglos, hasta hoy · ${fmtS(costoInv)} 📖`) : S.era === 18 ? (enViaje(10) ? `Cruzar a París, 1889 · ${fmtS(costoInv)} 📖` : `Dejar pasar dos siglos, hasta hoy · ${fmtS(costoInv)} 📖`) : S.era === 10 ? `Dejar pasar el siglo XX, hasta hoy · ${fmtS(costoInv)} 📖` : `Investigar · ${fmtS(costoInv)} 📖`, apagado: S.era === 1 ? !memoriaLlena() : S.apr < costoInv, fn: () => { investigar(); panelActivo = null; } };
    if (S.era === 1 && !S.signo) accion = { texto: '🦴 Falta el signo: talla la próxima cuenta', apagado: true, espera: () => toast('🦴 <b>Primero, el signo.</b> Cuando el mundo deje algo por contar (el rebaño entra al cerco al anochecer), toca el hueso: esa marca ya no cabe en él y nace en el barro.', 8000) };
  } else if (panelActivo.tipo === 'gen') {
    const g2 = S.generacion + 1;
    html = `<h3>🧬 Fundar la ${g2 + 1}ª generación <span class="fase novedad">PRESTIGIO</span></h3>
      <div class="cuerpo">La historia vuelve a empezar: el mundo regresa al fogón y hasta el fuego habrá que redescubrirlo. Pero lo vivido no se pierde: <b>cada generación aprende un 25% más rápido, para siempre</b>.<br><br>Bono actual: <b>+${S.generacion * 25}%</b> · al fundar: <b>+${g2 * 25}%</b></div>
      <button id="p-accion"></button>`;
    accion = { texto: 'Fundar la siguiente generación', apagado: false, fn: () => { fundarGeneracion(); panelActivo = null; } };
  } else if (panelActivo.tipo === 'pensador') {
    const k = panelActivo.k, PN = PENSADORES[k];
    html = `<h3>${PN.nombre} <span class="fase ${S.deweyT > 0 ? 'formando' : 'meseta'}">${S.deweyT > 0 ? 'REORGANIZANDO' : 'ADOPTADA'}</span></h3>
      <div class="cita">«${PN.cita}»</div>
      <div class="cuerpo">${S.deweyT > 0 ? `${(c => c.charAt(0).toUpperCase() + c.slice(1))(ordEra(S.era) >= 11 ? 'el aula' : LEX().casa)} ${ordEra(S.era) >= 11 ? 'se reorganiza' : casaPl('se reorganizan', 'se reorganiza')}… ${Math.ceil(S.deweyT)} s` : PN.resumen()}</div>
      <div class="ficha">📜 ${PN.ficha}</div>`;
  } else if (panelActivo.tipo === 'museo') {
    const EPOCAS_MUSEO = [[1, 'El fogón · la prehistoria'], [2, 'La casa de las tablillas · Sumer'], [3, 'La Casa de la Vida · Egipto'], [4, 'El ágora · Atenas'], [5, 'La Biblioteca · Alejandría'], [14, 'Las tres escuelas · Roma'], [6, 'La Casa de la Sabiduría · Bagdad'], [15, 'El examen · Kaifeng'], [8, 'El claustro y la universidad · París'], [16, 'El taller · Florencia'], [7, 'Las escuelas del calpulli · Tenochtitlan'], [9, 'La imprenta · Ámsterdam'], [17, 'La lección de cosas · Yverdon'], [18, 'La campana de la fábrica · New Lanark'], [10, 'El mapa del mundo · París, 1889'], [21, 'La pregunta abierta · hoy'], [11, 'La khoai · Santiniketan'], [12, 'Hacer sitio · Conwy, 1939'], [13, 'Elegir la palabra · Angicos, 1963'], [19, 'La tortuga · el MIT'], [20, 'Que llegue a todos · Montevideo']];
    let cuerpo = '', piezas = 0;
    for (const [e, nomE] of EPOCAS_MUSEO) {
      const items = BALANCE.tecnologias.map((T, i) => ({ T, i })).filter(x => (x.T.era || 11) === e && S.tecs[x.i].fase === 'meseta');
      if (!items.length) continue;
      piezas += items.length;
      cuerpo += `<div class="sala">Época ${numEpoca(e)} · ${nomE}</div>` + items.map(x =>
        `<div class="pieza">${ICONOS[x.i]} <b>${x.T.nombre}</b> · ${x.T.añoTxt || x.T.año} · +${Math.round(x.T.bono * 100)}%<br><span>${x.T.ficha}</span>${FUENTES[x.i] ? fuenteHtml(FUENTES[x.i]) : ''}</div>`).join(''); // con su fuente, como el panel (E4 del QA completo; c20 de la auditoría)
    }
    const ideas = ['abuela', 'enheduanna', 'ptahhotep', 'socrates', 'hipatia', 'quintiliano', 'hunayn', 'zhuxi', 'abelardo', 'vittorino', 'neza', 'comenio', 'rousseau', 'owen', 'sarmiento', 'tagore', 'isaacs', 'freireAn', 'papert', 'resnick', 'bloom', 'dewey', 'skinner', 'freire'].filter(k => estadoPensador(k) === 2);
    if (ideas.length) {
      piezas += ideas.length;
      cuerpo += `<div class="sala">El ala de las Ideas</div>` + ideas.map(k =>
        `<div class="pieza">${PENSADORES[k].nombre.replace('🎩 ', '💡 ')}<br><span>${PENSADORES[k].ficha}</span></div>`).join('');
    }
    const hallados = SECRETOS.filter(z => secretoHallado(z.id));
    const rumores = SECRETOS.filter(z => !secretoHallado(z.id) && (S.pistasSecreto || []).includes(z.id));
    if (hallados.length || rumores.length) {                   // EL GABINETE: aparece con el primer secreto hallado o con el primer rumor dado
      const pend = SECRETOS.filter(z => !secretoHallado(z.id) && (enViaje(z.era) || z.era === S.era || !ORDEN_TODAS.includes(z.era)) && ordEra(z.era) <= Math.max(ordEra(S.era), ...hallados.map(h => ordEra(h.era))));
      const enViajeOrden = z => { const k = ORDEN_TODAS.indexOf(z.era); return k < 0 ? 100 + z.era : k; };   // en el orden del viaje (ORDEN_TODAS), no en el de la lista
      cuerpo += `<div class="sala gabinete">🔮 Lo que se enseñaba en secreto</div>` + hallados.concat(pend).sort((a, b) => enViajeOrden(a) - enViajeOrden(b)).map(z => secretoHallado(z.id)
        ? `<div class="pieza secreto">${z.emoji} <b>${z.titulo}</b> · Época ${numEpoca(z.era)}<br><span>${z.texto}</span><div class="fuente">📚 ${z.fuente}</div></div>`
        : `<div class="pieza secreto falta">❔ <b>Un secreto de la Época ${numEpoca(z.era)}</b><br><span>Todavía no lo hallaste.</span>${(S.pistasSecreto || []).includes(z.id) ? `<div class="rumor">Se cuenta: ${z.pista}</div>` : ''}</div>`).join('');
    }
    html = `<h3>🗃️ El museo escolar <span class="fase meseta">${piezas} PIEZAS</span></h3>
      <div class="cuerpo galeria">${cuerpo || 'Aún no hay piezas: domina saberes y adopta ideas; la historia se colecciona sola.'}</div>`;
  }
  { // EL BOTÓN SIEMPRE A LA VISTA (partida a mano de Conwy, 2026-12-01: con la ficha larga, «Perfeccionar» quedaba bajo el dock en el
    // celular): lo de arriba va en una rueda que se desplaza y el botón queda al pie (el CSS del celular la acota; en lo demás no cambia nada)
    const B = '<button id="p-accion"></button>', k = html.lastIndexOf(B);
    if (k >= 0 && !html.slice(k + B.length).trim()) html = `<div class="p-caja"><div class="p-rueda">${html.slice(0, k)}</div>${B}</div>`;
  }
  html = `<button type="button" class="p-cerrar" aria-label="Cerrar" title="Cerrar">✕</button>` + html; // los agentes no sabían cómo cerrar el museo: tocar el chip otra vez no se adivina
  if (p.__html !== html) { // no redibujar bajo el cursor sin necesidad
    // EL PANEL QUE SE REHACE BAJO EL DEDO (Conwy, 2026-12-01): al pasar de NOVEDAD a JUNTA POLVO crece, la ✕ sube y en su lugar queda
    // «Formar maestros». Si al rehacerse se movió (su borde de arriba o el botón), los botones de acción no oyen toques por medio segundo
    const b0 = $('p-accion'), r0 = p.__html ? [p.getBoundingClientRect().top, b0 ? b0.getBoundingClientRect().top : -1] : null;
    p.innerHTML = html; p.__html = html;
    const b1 = $('p-accion'), r1 = [p.getBoundingClientRect().top, b1 ? b1.getBoundingClientRect().top : -1];
    if (r0 && (Math.abs(r1[0] - r0[0]) > 3 || Math.abs(r1[1] - r0[1]) > 3)) p.__rehecho = performance.now();
  }
  const btn = $('p-accion');
  if (btn && accion) {
    // apagado NO es disabled nativo (callar ante un clic se siente roto): se ve apagado pero responde,
    // y al tocarlo delega en la consejera, que dice de dónde sacar lo que falta.
    btn.textContent = accion.texto; btn.disabled = false;
    btn.classList.toggle('apagado', !!accion.apagado);
    btn.onclick = accion.apagado
      ? () => { if (accion.espera) { accion.espera(); return; } if (consejoG) viajarA(consejoG); else flashChip('chip-doc'); }
      : () => { accion.fn(); if (panelActivo && panelActivo.tipo === 'tec') panelActivo = null; renderHUD(); guardar(); }; // hecho, se cierra (lista de cotejo E2)
  }
}

/* EL BOTÓN APAGADO DE UN SABER dice qué le falta A ESE saber, y lleva la cámara a donde se consigue (jugando como Luis,
   2026-10-20: antes delegaba en la consejera, que podía estar hablando de otra cosa, y en Florencia «Crear» abría el retablo). */
function faltaTec(i, costoApr) {
  const T = BALANCE.tecnologias[i], mat = MAT_DE_TEC[i], nom = minusNom(T.nombre);
  let c;
  if (costoApr != null) c = { t: `Para ${nom} faltan ${fmtS(costoApr - S.apr)} 📖 de saber: lo juntan solos los saberes que ya se enseñan.`, g: null };
  else if (mat && (S.mats[mat] || 0) < MAT_COSTO) {
    const M = MATERIALES.find(m => m.k === mat), nn = colectibles.find(n => n.mat && n.mat.k === mat), zona = querenciaDe(mat)[0];
    c = mat === 'grano' ? { t: `Para ${nom} falta 🌾 grano (${S.mats.grano || 0}/${MAT_COSTO}). El campo lo da: siembra y cosecha.`, g: { x: 5.4, y: 11.9 } }
      : { t: `Para ${nom} falta ${M.emoji} ${M.n} (${S.mats[mat] || 0}/${MAT_COSTO}). ${nn ? 'Su luz dorada ya está encendida.' : QUERENCIA_DICE[mat] || 'Las luces doradas lo regalan.'}`, g: nn ? { x: nn.x, y: nn.y } : zona ? { x: zona.x, y: zona.y } : null };
  } else c = faltanRecursos(T);
  toast(`💡 ${c.t}`, 8000);
  if (c.g) viajarA({ ...c.g, abre: null }); else flashChip('chip-doc');   // la cámara va al lugar, pero no abre otra ventana sin que se pida
}

/* LA FILA DE LAS IDEAS EN EL CELULAR (del juego de los agentes, 2026-10-20): desde la sexta época no cabe y se desliza con el
   dedo, pero nada lo decía. Un desvanecido en el borde avisa que hay más, y el pensador que llega se trae a la vista. */
function bordesIdeas() {
  const f = $('ideas-fila'); if (!f) return;
  const hay = f.scrollWidth > f.clientWidth + 2;
  f.classList.toggle('mas', hay && f.scrollLeft + f.clientWidth < f.scrollWidth - 2);
  f.classList.toggle('menos', hay && f.scrollLeft > 2);
}
function traerMedallon(w) {
  const f = $('ideas-fila'); if (!f || f.scrollWidth <= f.clientWidth + 2) return;
  const a = w.getBoundingClientRect(), b = f.getBoundingClientRect();
  const d = a.right > b.right - 4 ? a.right - b.right + 10 : a.left < b.left + 4 ? a.left - b.left - 10 : 0;
  if (d) f.scrollBy({ left: d, behavior: 'smooth' });
}
function renderHUD() {
  $('r-apr').textContent = fmtS(S.apr);
  { const l = $('l-apr'), llena = S.era === 1 && S.fuegoDescubierto && S.apr >= memoriaTope() * 0.999; // la memoria del clan (C3)
    if (l) { if (!l.dataset.base) l.dataset.base = l.textContent; l.textContent = llena ? 'memoria llena' : l.dataset.base; l.classList.toggle('llena', llena); } }
  $('r-tasa').textContent = fmtS1(tasa());
  const tn = tasaNormal(), tr = tasa(), comp = $('r-comp');
  if (tr < tn - 0.05) { comp.className = 'delta-mal'; comp.textContent = `▼ ${fmtS1(tn)}`; }
  else if (tr > tn + 0.05) { comp.className = 'delta-bien'; comp.textContent = `▲`; }
  else comp.textContent = '';
  $('r-pre').textContent = fmt(S.pre);
  $('r-rep').textContent = S.rep;
  $('r-ani').textContent = Math.round(S.animo) + '\u2009/\u2009' + animoMax(); // el techo del ánimo es visible: nunca "más de 100%"
  const fog = ordEra(S.era) < 11;
  $('l-pre').textContent = fog ? 'Recursos' : 'Presupuesto';
  $('ico-pre').textContent = monIco(); // sin moneda acuñada antes de la escuela
  $('l-alu').textContent = fog ? 'Aprendices' : 'Alumnos';
  const mm = $('mats');
  const hayMats = S.era === 1 ? S.fuegoDescubierto : MATERIALES.some(m => matDeEra(m, S.era)); // cada época muestra SUS materiales (Sumer: el barro del río; Atenas: la cera...)
  if (hayMats) {
    mm.style.display = 'flex';
    const mhtml = MATERIALES.filter(m => matDeEra(m, S.era) && (m.k !== 'grano' || S.edad >= 2)).map(m => `<span data-mat="${m.k}"><span class="num">${m.emoji} <b>${S.mats[m.k] || 0}</b></span><label>${m.n}</label></span>`).join('');
    if (mm.__html !== mhtml) { mm.innerHTML = mhtml; mm.__html = mhtml; } // no redibujar bajo el cursor sin necesidad
    if (!S.vioMats) { S.vioMats = true; toast(`🧺 <b>${S.era === 1 ? 'Los materiales del clan' : 'Los materiales de la época'}.</b> Lo que se junta se ve arriba${pantallaChica() ? '' : ' a la derecha'}; toca cada uno para saber de dónde sale y para qué sirve.`, 12000); }
  } else mm.style.display = 'none';
  const bien = alumnosBien(), extra = S.alumnos - bien;
  $('r-alu').innerHTML = S.alumnos + (extra > 0 ? ` <span class="delta-mal">(${extra} a medias)</span>` : '');
  const sinFuegoAun = ordEra(S.era) < 11 && !S.fuegoDescubierto; // las presentaciones esperan al fuego
  if (!sinFuegoAun && !S.vioHierbas && S.animo < animoMax() - 15 && S.apr >= teCosto()) {
    S.vioHierbas = true;
    toast(`${LEX().te.split(' ')[0]} <b>El ánimo bajó</b> (es el ☕ de la barra de arriba${pantallaChica() ? '' : ', a la derecha'}): con el ánimo bajo se aprende más lento. Lo levantas con <b>${LEX().te}</b> del dock por ${fmtS(teCosto())} 📖: el bienestar también se cultiva.`, 11000);
  }
  if (!sinFuegoAun && !S.vioGuia && extra > 0 && S.pre >= costoDocente() && S.docentes < maxDocentes()) {
    S.vioGuia = true;
    toast(`👥 <b>${extra} aprenden a medias</b>: hay más pequeños que guías. Contrata en el dock (${fmt(costoDocente())} ${monIco()}) y cada ${LEX().docente.toLowerCase()} sostendrá su propio círculo.`, 12000);
  }
  const enValle = BALANCE.tecnologias.filter((T, i) => S.tecs[i].fase === 'valle' && polvoReal(i));
  const av = $('alerta-valle');
  if (enValle.length) {
    av.style.display = 'block';
    const cierre = enValle.length > 1 ? (ordEra(S.era) >= 11 ? 'más lento con tanto aparato guardado' : 'más lento con tanto saber sin encender') : `un poco más lento hasta que ${pron(enValle[0].id)} enseñen`;
    av.innerHTML = `🕸️ <b>${enValle.map((T, k) => k ? T.nombre.charAt(0).toLowerCase() + T.nombre.slice(1) : T.nombre).join(' y ')}</b> ${enValle.length > 1 || /p$/.test(enValle[0].genero || '') ? 'juntan' : 'junta'} polvo: ${LEX().casa} ${casaPl('aprenden', 'aprende')} <b class="delta-aviso">${cierre}</b>. Usa «${LEX().formar}» desde el dock.`;
  } else av.style.display = 'none';
  const estAhora = (S.era === 1 && S.fuegoDescubierto) ? estacion() : null; // el año, dicho donde siempre se puede mirar
  $('era-chip').textContent = (S.generacion ? (S.generacion + 1) + 'ª generación · ' : '') + rotuloEpoca(S.era);   // los nombres viven en NOMBRES_EPOCA (los comparte la cinta del viaje de la portada)
  if (estAhora) $('era-chip').textContent += ` · ${estAhora.ico} ${estAhora.n}`;
  { // la línea de progreso de época: qué falta, siempre a la vista
    const pe = $('progreso'), domP = i => S.tecs[i] && S.tecs[i].fase === 'meseta';
    const guiaSaber = lista => { // la guía apunta al primer saber pendiente: su escena en el mundo + su chip
      const i = lista.find(i2 => !domP(i2)); if (i === undefined) return null;
      const e = ESCENAS_SABER.find(e2 => e2.i === i);
      return { x: e && e.x, y: e && e.y, chip: 'chip-' + BALANCE.tecnologias[i].id };
    };
    // «saberes 2/6» contaba solo los aprendidos y, con cuatro creados, confundía: si hay más creados que aprendidos, lo dice
    const cuentaSab = (ic, lista, n) => { const c = lista.filter(i2 => S.tecs[i2] && S.tecs[i2].fase !== 'sin').length, tot = lista.length;
      return c > n && n < tot ? `${ic} ${c} creados · ${pantallaChica() ? `${n}/${tot}` : `${n} de ${tot} aprendidos`}` : `${ic} saberes ${n}/${tot}${n >= tot ? ' ✓' : ''}`; };
    // el cierre por perfección nombra qué falta pulir (hasta dos; corto en el celular)
    const cortoF = i2 => BALANCE.tecnologias[i2].era === 12 ? CORTOS[i2].charAt(0).toLowerCase() + CORTOS[i2].slice(1) : CORTOS[i2];   // CONWY: sus chips son nombres comunes («falta para todos», no «falta Para todos»); en otras épocas hay nombres propios (Hu Yuan, la Kemyt)
    const faltaPulir = lista => { const fp = lista.filter(i2 => (S.tecs[i2].nivel || 0) < 3); return !fp.length ? null : pantallaChica() ? ['foco', `falta pulir ${cortoF(fp[0])}${fp.length > 1 ? ` +${fp.length - 1}` : ''}`] : fp.length <= 2 ? ['foco', `falta pulir ${fp.map(i2 => minusNom(BALANCE.tecnologias[i2].nombre)).join(' y ')}`] : null; };
    let segs = null;
    guiaProg = null;
    if (S.era === 1 && !S.fuegoDescubierto) { segs = [['foco', '🪵 frota las varas: descubre el fuego']]; guiaProg = { x: 6.5, y: 9.5, chip: 'chip-varas' }; }
    else if (S.era === 1 && !S.ganadoF && S.edad < 2) {
      const n = saberesEpoca(1, 1).filter(domP).length;
      segs = [[n >= 6 ? 'ok' : 'foco', cuentaSab('🔥', saberesEpoca(1, 1), n)],
              [S.abuelaCap >= 3 ? 'ok' : n >= 6 || S.abuela === 2 ? 'foco' : '', `🌙 historias de la Abuela ${S.abuelaCap}/3${S.abuelaCap >= 3 ? ' ✓' : ''}`],
              ['meta', 'el asentamiento']];
      guiaProg = n < 6 ? guiaSaber(saberesEpoca(1, 1)) : { x: LUGAR_PENSADOR.abuela[0], y: LUGAR_PENSADOR.abuela[1] };
    } else if (S.era === 1 && !S.ganadoF) {
      const n = saberesEpoca(1, 2).filter(domP).length;
      const atras = saberesEpoca(1, 1).filter(i => !domP(i));   // lo que quedó a medias antes del asentamiento
      segs = [[n >= 4 ? 'ok' : 'foco', cuentaSab('🌾', saberesEpoca(1, 2), n).replace('saberes', 'saberes de la aldea')]];
      // si algo del fogón sigue sin terminar, la línea lo dice con su nombre: si no, cantaría 4/4 ✓ y no cerraría
      if (atras.length) segs.push(['foco', `🔥 falta ${atras.map(i => minusNom(BALANCE.tecnologias[i].nombre)).join(' y ')}`]);
      // el cierre también exige la perfección 3/3 de los diez (terminados en 15-economia): la línea la
      // cuenta cuando todo está aprendido, o cantaría todo ✓ sin cerrar nunca
      const todos = saberesEpoca(1), p = todos.reduce((a, i2) => a + Math.min(3, S.tecs[i2].nivel || 0), 0), pMax = todos.length * 3;
      if (!atras.length && n >= 4) segs.push([p >= pMax ? 'ok' : 'foco', `🔎 ${pantallaChica() && p < pMax ? '' : 'perfección '}${p}/${pMax}${p >= pMax ? ' ✓' : ''}`]);
      if (!atras.length && n >= 4 && p < pMax) { const fp = faltaPulir(todos); if (fp) segs.push(fp); }
      segs.push(['meta', 'cerrar la Época 1']);
      const pulir = todos.find(i2 => domP(i2) && (S.tecs[i2].nivel || 0) < 3);
      guiaProg = atras.length ? guiaSaber(atras) : guiaSaber(saberesEpoca(1, 2)) ||
        (pulir !== undefined ? { chip: 'chip-' + BALANCE.tecnologias[pulir].id } : null);
    } else if (S.era === 1 && ULTIMA_EPOCA === 1) {
      segs = [['ok', '🏆 Época 1 dominada ✓'], ['meta', 'el valle es tuyo']];
    } else if (S.era === 1) {
      const okM = memoriaLlena() && S.signo;
      segs = S.frontera3d === 2 ? [['ok', '🏺 Sumer se está construyendo'], ['meta', 'la aldea sigue viva']]   // el 3D ya mostró la llegada (frontera.js; la borra si la época siguiente ya tiene mundo)
        : S.signo ? [[okM ? 'ok' : 'foco', `⏳ la memoria del clan: ${fmtS(Math.min(S.apr, costoMilenios()))} / ${fmtS(costoMilenios())} 📖${okM ? ' ✓ los Milenios esperan en el dock' : ''}`]]
        : [['foco', '🦴 el signo: talla tú la próxima cuenta'], ['meta', '⏳ después, los Milenios']];
      if (okM && S.frontera3d !== 2) guiaProg = { chip: 'chip-inv' };
    } else if (ordEra(S.era) >= 2 && ordEra(S.era) <= 10) {
      const cfg = S.era === 2
        ? { t: saberesEpoca(2), ic: '🏺', pens: S.enheduanna, pn: 'el canto de Enheduanna', g: S.ganadoSum, inv: BALANCE.investigacionSiglos, meta: 'Egipto' }
        : S.era === 3
          ? { t: saberesEpoca(3), ic: '🪷', pens: S.ptahhotep, pn: 'el arte de escuchar de Ptahhotep', g: S.ganadoEg, inv: BALANCE.investigacionAgora, meta: 'Atenas' }
          : S.era === 4
            ? { t: saberesEpoca(4), ic: '🏛️', pens: S.socrates, pn: 'la mayéutica de Sócrates', g: S.ganadoAg, inv: BALANCE.investigacionAlejandria, meta: 'Alejandría' }
            : S.era === 5
              ? { t: saberesEpoca(5), ic: '📜', pens: S.hipatia, pn: 'la clase abierta de Hipatia', g: S.ganadoAl, inv: BALANCE.investigacionRoma, meta: 'Roma' }
              : S.era === 14
              ? { t: saberesEpoca(14), ic: '🏛️', pens: S.quintiliano, pn: 'la escuela sin férula de Quintiliano', g: S.ganadoRo, inv: BALANCE.investigacionBagdad, meta: 'Bagdad' }
              : S.era === 6
                ? { t: saberesEpoca(6), ic: '🌙', pens: S.hunayn, pn: 'el taller de Hunayn', g: S.ganadoBa, inv: BALANCE.investigacionChina, meta: 'Kaifeng' }
                : S.era === 15
                ? { t: saberesEpoca(15), ic: '🏮', pens: S.zhuxi, pn: 'el leer despacio de Zhu Xi', g: S.ganadoCh, inv: BALANCE.investigacionParis, meta: 'París' }
                : S.era === 7
                  ? { t: saberesEpoca(7), ic: '🌺', pens: S.neza, pn: 'la flor y el canto', g: S.ganadoTe, inv: BALANCE.investigacionAmsterdam, meta: 'la imprenta' }
                  : S.era === 8
                    ? { t: saberesEpoca(8), ic: '🔔', pens: S.abelardo, pn: 'el sic et non de Abelardo', g: S.ganadoPa, inv: BALANCE.investigacionFlorencia, meta: 'Florencia' }
                    : S.era === 16
                    ? { t: saberesEpoca(16), ic: '🎨', pens: S.vittorino, pn: 'la casa alegre de Vittorino', g: S.ganadoFl, inv: BALANCE.investigacionTenochtitlan, meta: 'Tenochtitlan' }
                    : S.era === 17
                    ? { t: saberesEpoca(17), ic: '🌰', pens: S.rousseau, pn: 'la educación negativa de Rousseau', g: S.ganadoYv, inv: enViaje(18) ? BALANCE.investigacionNewLanark : BALANCE.investigacionFuturo, meta: enViaje(18) ? 'New Lanark' : 'hoy' }
                    : S.era === 18
                    ? { t: saberesEpoca(18), ic: '🏭', pens: S.owen, pn: 'el carácter que se forma, de Owen', g: S.ganadoNl, inv: enViaje(10) ? BALANCE.investigacionExpo : BALANCE.investigacionFuturoNl, meta: enViaje(10) ? 'París' : 'hoy' }
                    : S.era === 11
                    ? { t: saberesEpoca(11), ic: '🌳', pens: S.tagore, pn: S.tagore ? 'Tagore' : 'Tagore, de viaje', g: S.ganadoSn, inv: enViaje(12) ? BALANCE.investigacionConwy : BALANCE.investigacionFuturoSn, meta: enViaje(12) ? 'Conwy' : 'hoy' }
                    : S.era === 12
                    ? { t: saberesEpoca(12), ic: '🏡', pens: S.isaacs, pn: S.isaacs ? 'Isaacs' : 'Isaacs, en Cambridge', g: S.ganadoCw, inv: enViaje(13) ? BALANCE.investigacionAngicos : BALANCE.investigacionFuturoCw, meta: enViaje(13) ? 'Angicos' : 'hoy' }
                    : S.era === 13
                    ? { t: saberesEpoca(13), ic: '🗣️', pens: S.freireAn, pn: 'Freire', g: S.ganadoAn, inv: enViaje(19) ? BALANCE.investigacionMit : BALANCE.investigacionFuturoAn, meta: enViaje(19) ? 'el MIT' : 'hoy' }
                    : S.era === 19
                    ? { t: saberesEpoca(19), ic: '🐢', pens: S.papert, pn: 'Papert', g: S.ganadoMit, inv: enViaje(20) ? BALANCE.investigacionMvd : BALANCE.investigacionFuturoMit, meta: enViaje(20) ? 'Montevideo' : 'hoy' }
                    : S.era === 20
                    ? { t: saberesEpoca(20), ic: '🌐', pens: S.resnick, pn: 'Resnick', g: S.ganadoMvd, inv: BALANCE.investigacionFuturoMvd, meta: 'hoy' }
                    : S.era === 21
                      ? { t: saberesEpoca(21), ic: '🏡', pens: S.bloom, pn: 'las dos sigmas de Bloom', g: S.ganadoFu, inv: 0, meta: 'la pregunta abierta' }
                    : S.era === 9
                      ? { t: saberesEpoca(9), ic: '🖨️', pens: S.comenio, pn: 'el todo a todos de Comenio', g: S.ganadoAm, inv: BALANCE.investigacionYverdon, meta: enViaje(17) ? 'Yverdon' : 'hoy' }
                      : { t: saberesEpoca(10), ic: '🗼', pens: S.sarmiento, pn: 'Sarmiento', g: S.ganadoEx, inv: enViaje(11) ? BALANCE.investigacionSanti : BALANCE.investigacionFuturoEx, meta: enViaje(11) ? 'Santiniketan' : 'hoy' };
      if (!cfg.g) {
        // el total sale de la época (Sumer creció a 6), y el cierre exige perfección 3/3 (terminados):
        // la línea la cuenta cuando todo está aprendido, o cantaría todo ✓ sin cerrar nunca
        const tot = cfg.t.length, n = cfg.t.filter(domP).length;
        const pv = cfg.t.reduce((a, i2) => a + Math.min(3, S.tecs[i2].nivel || 0), 0), pMax = tot * 3;
        segs = [[n >= tot ? 'ok' : 'foco', cuentaSab(cfg.ic, cfg.t, n)]];
        if (n >= tot) segs.push([pv >= pMax ? 'ok' : 'foco', `🔎 ${pantallaChica() && pv < pMax ? '' : 'perfección '}${pv}/${pMax}${pv >= pMax ? ' ✓' : ''}`]);
        if (n >= tot && pv < pMax) { const fp = faltaPulir(cfg.t); if (fp) segs.push(fp); }   // toda época con cierre por perfección dice cuáles faltan para el 3/3 (era solo Yverdon)
        // con uno o dos por aprender, la línea los nombra (juego de los agentes: «saberes 5/6» en París, y la Sorbona juntaba polvo sin que nada lo dijera)
        const faltanP = n < tot ? cfg.t.filter(i2 => !domP(i2)) : [];
        if (faltanP.length && faltanP.length <= 2) segs.push(['foco', `${faltanP.length > 1 ? 'faltan' : 'falta'} ${faltanP.map(i2 => pantallaChica() ? cortoF(i2) + (S.tecs[i2].fase === 'valle' ? ' 🕸️' : '') : minusNom(BALANCE.tecnologias[i2].nombre) + (S.tecs[i2].fase === 'valle' ? ' (junta polvo)' : '')).join(' y ')}`]);
        segs.push([cfg.pens === 2 ? 'ok' : n >= tot || cfg.pens === 1 ? 'foco' : '', `🗣️ ${cfg.pn}${cfg.pens === 2 ? ' ✓' : ''}`]);
        segs.push(['meta', S.era === ULTIMA_EPOCA ? `cerrar la Época ${numEpoca(S.era)}` : cfg.meta]); // en la frontera la meta es cerrar, no la época que aún no existe (2026-09-06: Sumer prometía «→ Egipto» con ULTIMA_EPOCA = 2)
        const pulir = cfg.t.find(i2 => domP(i2) && (S.tecs[i2].nivel || 0) < 3);
        guiaProg = n < tot ? guiaSaber(cfg.t)
          : pv < pMax ? (pulir !== undefined ? { chip: 'chip-' + BALANCE.tecnologias[pulir].id } : null)
          : cfg.pens === 1 ? (S.era === 21 ? { x: ESPERA_BLOOM_FU.x, y: ESPERA_BLOOM_FU.y } : S.era === 15 ? { x: ESPERA_ZHUXI_CH.x, y: ESPERA_ZHUXI_CH.y } : S.era === 16 ? { x: ESPERA_VITTORINO_FL.x, y: ESPERA_VITTORINO_FL.y } : S.era === 17 ? { x: ESPERA_ROUSSEAU_YV.x, y: ESPERA_ROUSSEAU_YV.y } : S.era === 18 ? { x: ESPERA_OWEN_NL.x, y: ESPERA_OWEN_NL.y } : S.era === 14 ? { x: ESPERA_QUINTILIANO_RO.x, y: ESPERA_QUINTILIANO_RO.y } : S.era === 20 ? { x: ESPERA_RESNICK_MVD.x, y: ESPERA_RESNICK_MVD.y } : S.era === 19 ? { x: ESPERA_PAPERT_MIT.x, y: ESPERA_PAPERT_MIT.y } : S.era === 13 ? { x: ESPERA_FREIRE_AN.x, y: ESPERA_FREIRE_AN.y } : S.era === 12 ? { x: ESPERA_ISAACS_CW.x, y: ESPERA_ISAACS_CW.y } : S.era === 11 ? { x: ESPERA_TAGORE_SN.x, y: ESPERA_TAGORE_SN.y } : S.era === 10 ? { x: ESPERA_SARMIENTO_EX.x, y: ESPERA_SARMIENTO_EX.y } : S.era === 9 ? { x: ESPERA_COMENIO_AM.x, y: ESPERA_COMENIO_AM.y } : S.era === 8 ? { x: ESPERA_ABELARDO_PA.x, y: ESPERA_ABELARDO_PA.y } : S.era === 7 ? { x: ESPERA_NEZA_TE.x, y: ESPERA_NEZA_TE.y } : S.era === 6 ? { x: PUERTA_CASA_BA.x, y: PUERTA_CASA_BA.y } : { x: 10.3, y: 9.1 }) : null; // pendiente = espera en la puerta
      } else if (S.era === ULTIMA_EPOCA) {
        segs = [['ok', S.era === 21 ? '🔥 La pregunta abierta ✓' : `🏆 Época ${numEpoca(S.era)} dominada ✓`], ['meta', S.era === 21 ? 'el valle es tuyo' : S.era === 2 ? 'la edubba es tuya' : S.era === 3 ? 'tuya para quedarte' : S.era === 4 ? 'el olivar es tuyo' : S.era === 6 ? 'la Casa de la Sabiduría es tuya' : S.era === 7 ? 'las escuelas del calpulli son tuyas' : S.era === 8 ? 'las escuelas de París son tuyas' : S.era === 9 ? 'las imprentas de Ámsterdam son tuyas' : S.era === 10 ? 'las escuelas de la Exposición son tuyas' : S.era === 14 ? 'las escuelas de Roma son tuyas' : S.era === 15 ? 'las escuelas de Kaifeng son tuyas' : S.era === 16 ? 'los talleres de Florencia son tuyos' : S.era === 17 ? 'el castillo de Yverdon es tuyo' : 'la Biblioteca es tuya']];
      } else {
        const okI = S.apr >= cfg.inv;
        segs = S.frontera3d === sigEpoca(S.era) ? [['ok', `${cfg.ic} ${cfg.meta} se está construyendo`], ['meta', 'la época sigue viva']]   // el 3D ya mostró la llegada (frontera.js)
          : [[okI ? 'ok' : 'foco', `⏳ ${fmtS(Math.min(S.apr, cfg.inv))} / ${fmtS(cfg.inv)} 📖${okI ? ' ✓ el dock espera' : ''}`]];
        if (okI && S.frontera3d !== sigEpoca(S.era)) guiaProg = { chip: 'chip-inv' };
      }
    } else if (ordEra(S.era) >= 11) { // las Épocas 11-13 también dicen qué falta, no solo toasts que se van
      const cfg = S.era === 11
        ? { t: saberesEpoca(11), ic: '🏫', pens: S.dewey, pn: 'la idea de Dewey', g: S.ganado, inv: BALANCE.investigacionEra2, meta: 'la época de las ondas' }
        : S.era === 12
          ? { t: saberesEpoca(12), ic: '📻', g: S.ganado2, inv: BALANCE.investigacionEra3, meta: 'la caja mágica' }
          : { t: saberesEpoca(13), ic: '📺', g: S.ganado3, meta: 'la siguiente generación' };
      if (!cfg.g) {
        const n = cfg.t.filter(domP).length, tot = cfg.t.length;
        segs = [[n >= tot ? 'ok' : 'foco', `${cfg.ic} aparatos ${n}/${tot}${n >= tot ? ' ✓' : ''}`]];
        if (cfg.pn) segs.push([cfg.pens === 2 ? 'ok' : n >= tot || cfg.pens === 1 ? 'foco' : '', `🗣️ ${cfg.pn}${cfg.pens === 2 ? ' ✓' : ''}`]);
        segs.push(['meta', cfg.meta]);
        guiaProg = n < tot ? guiaSaber(cfg.t) : cfg.pens === 1 ? { x: 10.3, y: 9.1 } : null; // pendiente = espera en la puerta
      } else if (cfg.inv) {
        const okI = S.apr >= cfg.inv;
        segs = [[okI ? 'ok' : 'foco', `⏳ ${fmtS(Math.min(S.apr, cfg.inv))} / ${fmtS(cfg.inv)} 📖${okI ? ' ✓ el dock espera' : ''}`]];
        if (okI) guiaProg = { chip: 'chip-inv' };
      } else {
        segs = [['ok', `🏆 Época ${numEpoca(13)} dominada ✓`], ['meta', 'funda la siguiente generación 🧬']];
        guiaProg = { chip: 'chip-gen' };
      }
    }
    if (segs) {
      pe.style.display = 'block';
      const cuerpo = segs.filter(s => s[0] !== 'meta').map(([c, tx]) => `<span class="${c}">${tx}</span>`).join('<span class="sepp">·</span>');
      const metaSeg = segs.find(s => s[0] === 'meta');
      const htmlPE = cuerpo + (metaSeg ? ` <span class="meta">→ ${metaSeg[1]}</span>` : '');
      if (pe.__html !== htmlPE) { pe.innerHTML = htmlPE; pe.__html = htmlPE; }
    } else pe.style.display = 'none';
  }

  { // la consejera: la voz de la época dice el siguiente paso (clic = te llevo)
    const c = consejoActual(), el = $('consejo');
    consejoG = c ? c.g : null;
    hayConsejo = !!c;
    if (!c) { el.style.display = 'none'; el.__html = ''; }
    else {
      el.style.display = 'flex';
      // El TEXTO se refresca siempre (las cifras están vivas: lo que falta, el % del cultivo…), pero la
      // tarjeta solo vuelve a ENTRAR cuando cambia el consejo de verdad. Comparar el texto entero hacía
      // que se reanimara cada segundo, porque el número que lleva dentro cambia cada segundo.
      const clave = c.f + '|' + c.t.replace(/[\d.,]+/g, '#');
      if ($('consejo-txt').textContent !== c.t) $('consejo-txt').textContent = c.t;
      if (el.__clave !== clave) {
        $('consejo-firma').textContent = c.f;
        const cara = c.cara || (c.f === 'La Abuela' ? 'abuela' : 'mayor'); // la Época 1 no declara cara; las demás sí
        if (el.__cara !== cara) { drawBusto($('consejo-cara').getContext('2d'), cara); el.__cara = cara; }
        el.__clave = clave;
        el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop');
      }
      el.style.cursor = consejoG ? 'pointer' : 'default';
      el.title = consejoG ? 'clic: te llevo a donde está la acción' : ''; // no prometer un viaje sin destino
    }
  }

  const candidatos = []; // todo lo accionable ahora; al final SOLO uno se queda el anillo y la flechita
  const saberes = [];    // {id, vivo}: los que no están vivos se pliegan a icono al final
  const sinFuego = ordEra(S.era) < 11 && !S.fuegoDescubierto;
  const cfu = $('chip-varas');
  // Al prender el fuego, el chip de las varas desaparece y el dock se RECOMPONE bajo el dedo del
  // jugador (que venía cliqueando ahí mismo): el clic heredado caía en el botón que ocupara el hueco
  // (el museo, en el segundo 30 de partida). Medio segundo de sordera tras la recomposición lo evita.
  if (cfu.style.display !== 'none' && !sinFuego) dockLock = performance.now() + 500;
  cfu.style.display = sinFuego ? '' : 'none';
  if (sinFuego) {
    candidatos.push('chip-varas');
    cfu.querySelector('.mini').style.display = '';
    cfu.querySelector('.mini').firstElementChild.style.width = S.fuego + '%';
  }
  // el dock muestra solo el presente: de los saberes NO comprados solo se ofrece el siguiente; el resto queda "por venir"
  const edadHud = S.era === 1 ? S.edad : 1;
  // el SIGUIENTE se decide por el orden de la época (ordenSaberes), no por el índice del array: son cosas
  // distintas desde que la pesca vive al final del array pero se ofrece antes que la cacería
  const proxSin = ordenSaberes().find(i2 => { const T2 = BALANCE.tecnologias[i2];
    return T2 && !T2.manual && (T2.era || 11) === S.era && (T2.edad || 1) === edadHud && S.tecs[i2] && S.tecs[i2].fase === 'sin'; });
  let saberesPorVenir = 0;
  BALANCE.tecnologias.forEach((T, i) => {
    const t = S.tecs[i], c = $('chip-' + T.id);
    const eraT = T.era || 11, edadT = T.edad || 1, edadAct = S.era === 1 ? S.edad : 1;
    const pendiente = t.fase === 'novedad' || t.fase === 'valle' || t.fase === 'formando'; // lo comprado a medias siempre se atiende
    const futuroOculto = !sinFuego && !T.manual && t.fase === 'sin' && eraT === S.era && edadT === edadAct && i !== proxSin;
    if (futuroOculto) saberesPorVenir++;
    // Un saber de una edad/era pasada solo se pliega al museo cuando está TERMINADO (perfección 3/3):
    // mientras le queden etapas, sigue siendo presente y su chip se queda (si no, el asentamiento
    // dejaba la cacería en 1/3 sin ningún sitio desde donde perfeccionarla: la ficha ofrecía la etapa 2
    // y el dock la había escondido).
    const terminado = t.fase === 'meseta' && (t.nivel || 0) >= 3;
    c.style.display = (T.manual || futuroOculto || (!pendiente && eraT > S.era) || (!pendiente && eraT !== S.era && t.fase === 'sin') || (eraT < S.era && terminado) || (sinFuego && eraT === 1) || (!pendiente && eraT === S.era && edadT > edadAct) || (eraT === S.era && edadT <= edadAct && terminado)) ? 'none' : ''; // terminado (3/3) = al Museo, también el de la edad en curso (lista de cotejo F4)
    c.querySelector('.dot').className = 'dot' + (t.fase === 'sin' ? '' : t.fase === 'meseta' && (t.nivel || 0) >= 3 ? ' dominada' : ' ' + t.fase);
    c.classList.toggle('abierto', !!(panelActivo && panelActivo.tipo === 'tec' && panelActivo.i === i));
    // Acción pendiente = crear lo que ya puedes pagar, reencender lo que decae, O PERFECCIONAR una etapa
    // (esto último faltaba: los chips verdes tenían su etapa lista y nada lo recordaba).
    const puedePerf = t.fase === 'meseta' && (t.nivel || 0) < 3 && !(t.prof > 0) && S.apr >= profCosto(i);
    if ((t.fase === 'sin' && S.pre >= T.costo && (!MAT_DE_TEC[i] || (S.mats[MAT_DE_TEC[i]] || 0) >= MAT_COSTO)) || (t.fase === 'valle' && S.apr >= T.formCosto) || puedePerf) candidatos.push(c.id);
    c.classList.remove('atencion', 'disponible');
    // proceso vivo = te está pidiendo algo ahora; el foco y el panel abierto se suman en el bloque final
    saberes.push({ id: c.id, vivo: ['novedad', 'valle', 'formando'].includes(t.fase) });   // abrirlo ya no le pone el nombre: el chip no se estiraba bajo el dedo y el segundo toque caía en otro (juego de los agentes)
    const pips = c.querySelector('.pips'); // las etapas de perfección, visibles sin abrir el panel
    if (t.fase === 'meseta') {
      pips.style.display = '';
      const niv = t.nivel || 0, puede = puedePerf;
      [...pips.children].forEach((el2, k) => { el2.className = k < niv ? 'on' : (k === niv && puede) ? 'lista' : ''; });
    } else pips.style.display = 'none';
    const mini = c.querySelector('.mini');
    if (t.fase === 'formando') { mini.style.display = ''; mini.firstElementChild.style.width = (100 * (1 - t.t / (t.dur || T.formDur))) + '%'; }
    else if (t.fase === 'novedad') { mini.style.display = ''; mini.firstElementChild.style.width = (100 * t.t / BALANCE.novedadDur) + '%'; }
    else if (t.fase === 'meseta' && t.prof > 0) { mini.style.display = ''; mini.firstElementChild.style.width = (100 * (1 - t.prof / (t.profDur || 1))) + '%'; } // el pulido también se ve avanzar desde el dock
    else mini.style.display = 'none';
  });
  const cpv = $('chip-porvenir');
  cpv.style.display = saberesPorVenir > 0 ? '' : 'none';
  if (saberesPorVenir > 0) $('porvenir-txt').textContent = `… +${saberesPorVenir} por venir`;
  let hayIdeas = false;
  for (const k of ['abuela', 'enheduanna', 'ptahhotep', 'socrates', 'hipatia', 'quintiliano', 'hunayn', 'zhuxi', 'abelardo', 'vittorino', 'neza', 'comenio', 'rousseau', 'owen', 'sarmiento', 'tagore', 'isaacs', 'freireAn', 'papert', 'resnick', 'bloom', 'dewey', 'skinner', 'freire']) {
    const m = $('med-' + k), est = estadoPensador(k);
    m.parentElement.style.display = est ? '' : 'none';
    if (est) hayIdeas = true;
    if (est === 1 && !m.classList.contains('pendiente')) traerMedallon(m.parentElement); // el que llega se ve aunque la fila del celular ya no quepa
    m.classList.toggle('pendiente', est === 1);
    m.classList.toggle('adoptado', est === 2);
    m.classList.toggle('abierto', !!(panelActivo && panelActivo.tipo === 'pensador' && panelActivo.k === k));
  }
  $('ideas').style.display = hayIdeas ? '' : 'none';
  bordesIdeas();
  const cin = $('chip-inv');
  const puedeInvestigar = S.era !== ULTIMA_EPOCA && ((S.era === 1 && S.ganadoF && S.abuelaCap >= 3) || (S.era === 2 && S.ganadoSum && S.enheduanna === 2) || (S.era === 3 && S.ganadoEg && S.ptahhotep === 2) || (S.era === 4 && S.ganadoAg && S.socrates === 2) || (S.era === 5 && S.ganadoAl && S.hipatia === 2) || (S.era === 14 && S.ganadoRo && S.quintiliano === 2) || (S.era === 6 && S.ganadoBa && S.hunayn === 2) || (S.era === 15 && S.ganadoCh && S.zhuxi === 2) || (S.era === 16 && S.ganadoFl && S.vittorino === 2) || (S.era === 17 && S.ganadoYv && S.rousseau === 2) || (S.era === 18 && S.ganadoNl && S.owen === 2) || (S.era === 7 && S.ganadoTe && S.neza === 2) || (S.era === 8 && S.ganadoPa && S.abelardo === 2) || (S.era === 9 && S.ganadoAm && S.comenio === 2) || (S.era === 10 && S.ganadoEx && S.sarmiento === 2) || (S.era === 11 && S.ganadoSn && S.tagore === 2) || (S.era === 12 && S.ganadoCw && S.isaacs === 2) || (S.era === 13 && S.ganadoAn && S.freireAn === 2) || (S.era === 19 && S.ganadoMit && S.papert === 2) || (S.era === 20 && S.ganadoMvd && S.resnick === 2) || (S.era === 11 && S.ganado && S.dewey === 2) || (S.era === 12 && S.ganado2));
  const costoInv = S.era === 1 ? costoMilenios() : S.era === 2 ? BALANCE.investigacionSiglos : S.era === 3 ? BALANCE.investigacionAgora : S.era === 4 ? BALANCE.investigacionAlejandria : S.era === 5 ? BALANCE.investigacionRoma : S.era === 14 ? BALANCE.investigacionBagdad : S.era === 6 ? BALANCE.investigacionChina : S.era === 15 ? BALANCE.investigacionParis : S.era === 8 ? BALANCE.investigacionFlorencia : S.era === 16 ? BALANCE.investigacionTenochtitlan : S.era === 7 ? BALANCE.investigacionAmsterdam : S.era === 9 ? BALANCE.investigacionYverdon : S.era === 17 ? (enViaje(18) ? BALANCE.investigacionNewLanark : BALANCE.investigacionFuturo) : S.era === 18 ? (enViaje(10) ? BALANCE.investigacionExpo : BALANCE.investigacionFuturoNl) : S.era === 20 ? BALANCE.investigacionFuturoMvd : S.era === 19 ? (enViaje(20) ? BALANCE.investigacionMvd : BALANCE.investigacionFuturoMit) : S.era === 13 ? (enViaje(19) ? BALANCE.investigacionMit : BALANCE.investigacionFuturoAn) : S.era === 12 ? (enViaje(13) ? BALANCE.investigacionAngicos : BALANCE.investigacionFuturoCw) : S.era === 11 ? (enViaje(12) ? BALANCE.investigacionConwy : BALANCE.investigacionFuturoSn) : S.era === 10 ? (enViaje(11) ? BALANCE.investigacionSanti : BALANCE.investigacionFuturoEx) : (S.era === 11 ? BALANCE.investigacionEra2 : BALANCE.investigacionEra3);
  cin.style.display = puedeInvestigar ? '' : 'none';
  $('inv-txt').textContent = S.era === 1 ? '⏳ Milenios' : S.era === 2 ? '⏳ Siglos' : S.era === 3 ? '⛵ Atenas' : S.era === 4 ? '⛵ Alejandría' : S.era === 5 ? '🏛️ Roma' : S.era === 14 ? '🌙 Bagdad' : S.era === 6 ? '🏮 Kaifeng' : S.era === 15 ? '🔔 París' : S.era === 8 ? '🎨 Florencia' : S.era === 16 ? '🌋 Tenochtitlan' : S.era === 7 ? '🖨️ Imprenta' : S.era === 9 ? (enViaje(17) ? '🌰 Yverdon' : '🔥 Hoy') : S.era === 17 ? (enViaje(18) ? '🏭 New Lanark' : '🔥 Hoy') : S.era === 18 ? (enViaje(10) ? '🗼 París' : '🔥 Hoy') : S.era === 20 ? '🔥 Hoy' : S.era === 19 ? (enViaje(20) ? '🌐 Montevideo' : '🔥 Hoy') : S.era === 13 ? (enViaje(19) ? '🐢 El MIT' : '🔥 Hoy') : S.era === 12 ? (enViaje(13) ? '🗣️ Angicos' : '🔥 Hoy') : S.era === 11 ? (enViaje(12) ? '🚂 Conwy' : '🔥 Hoy') : S.era === 10 ? (enViaje(11) ? '🌳 Santiniketan' : '🔥 Hoy') : (S.era === 11 ? `📻 Época ${numEpoca(12)}` : `📺 Época ${numEpoca(13)}`);
  cin.classList.remove('atencion', 'disponible');
  if (puedeInvestigar && S.apr >= costoInv * 0.999 && (S.era !== 1 || S.signo) && S.frontera3d !== sigEpoca(S.era)) candidatos.push('chip-inv');
  cin.classList.toggle('abierto', !!(panelActivo && panelActivo.tipo === 'inv'));
  $('chip-museo-escolar').classList.toggle('abierto', !!(panelActivo && panelActivo.tipo === 'museo'));
  const cgen = $('chip-gen');
  cgen.style.display = S.ganado3 ? '' : 'none';
  cgen.classList.toggle('abierto', !!(panelActivo && panelActivo.tipo === 'gen'));
  /* EL DOCK DISTINGUE TRES COSAS, NO DOS. Antes solo separaba "puedo pagarlo" de "no me alcanza", así
     que un gasto que no cambiaba nada (otra guía sin nadie desatendido, hierbas con el ánimo casi lleno)
     invitaba igual que uno que sí hacía falta. Ahora hay un tercer estado: PUEDES, PERO NO HACE FALTA,
     que se marca con ✓ y se atenúa. El porqué exacto sigue viviendo en el popup de cada chip. */
  const cd = costoDocente(), cdoc = $('chip-doc');
  cdoc.style.display = sinFuego ? 'none' : '';
  const sueltos = S.alumnos - alumnosBien();          // los que aprenden a medias: la única razón real de sumar una guía
  if (S.docentes >= maxDocentes()) { cdoc.classList.add('apagado'); $('doc-txt').textContent = `${S.docentes} ✓`; }
  // G4 del QA completo: en el celular vertical, el dock cabe en dos filas con estos dos chips en corto (el detalle sigue a un toque)
  else if (sueltos <= 0) { cdoc.classList.add('apagado'); $('doc-txt').textContent = angosto() ? `${S.docentes} ✓` : `${S.docentes} ✓ alcanzan`; }
  else { cdoc.classList.toggle('apagado', S.pre < cd); $('doc-txt').textContent = angosto() ? `${fmt(cd)}${monIco()}` : `${LEX().docente} · ${fmt(cd)}${monIco()}`; }
  const teNombre = () => { const w = LEX().te.split(' ').slice(1); if (w.length > 1 && /^(el|la|los|las)$/i.test(w[0])) w.shift(); return w[0][0].toUpperCase() + w[0].slice(1); }; // «🍞 La merienda» → «Merienda», no «La»
  const cte = $('chip-te');
  cte.style.display = sinFuego || campanaAbierta() ? 'none' : '';   // (en Ámsterdam vuelve: el suero de leche de media mañana)   // PARÍS: con la campana, el descanso tiene su hora en el horario (el vino aguado se retira del dock)
  $('te-icono').textContent = LEX().te.split(' ')[0];
  const margenAnimo = animoMax() - S.animo;          // lo que de verdad subiría: pagar 50 📖 por 3 de ánimo no es un trato
  const noRinde = margenAnimo < BALANCE.te.bono * 0.5;
  cte.classList.toggle('apagado', S.teCd > 0 || S.apr < teCosto() || noRinde);
  $('te-txt').textContent = S.teCd > 0 ? `${Math.ceil(S.teCd)}s`
    : noRinde ? (angosto() ? '✓' : `${teNombre()} ✓`) : (angosto() ? `${fmtS(teCosto())}📖` : `${teNombre()} · ${fmtS(teCosto())}📖`);
  const cke = $('chip-kerm');
  cke.style.display = ordEra(S.era) >= 12 ? '' : 'none';
  cke.classList.toggle('apagado', S.kermCd > 0 || S.apr < kermesseCosto());
  $('kerm-txt').textContent = S.kermCd > 0 ? `${Math.ceil(S.kermCd)}s` : `Kermesse · ${fmtS(kermesseCosto())}📖`;
  $('b-mute').textContent = S.mute ? '🔇' : '🔊';
  { // UN SOLO FOCO en todo el dock: el anillo + la flechita van al chip del que HABLA la consejera.
    // El resto de lo accionable queda en voz baja (.disponible): sigue a un clic, pero no compite por el ojo.
    // Si la consejera señala el MUNDO (el fuego, una luz de material, el campo), el dock NO la contradice:
    // nadie se queda el anillo aquí abajo, porque el foco está allá y lo marca su propio anillo en el suelo.
    const dicho = consejoG && consejoG.chip;
    const foco = candidatos.includes(dicho) ? dicho : hayConsejo ? null : candidatos[0];
    for (const id of candidatos) {
      const el = $(id); if (!el) continue;
      el.classList.toggle('atencion', id === foco);
      el.classList.toggle('disponible', id !== foco);
    }
    for (const s of saberes) { // lo aprendido y en calma se pliega a icono: el dock deja de ser una pared de palabras
      const el = $(s.id); if (!el) continue;
      el.classList.toggle('quieto', !s.vivo && s.id !== foco && !candidatos.includes(s.id));
    }
  }
  { // chips que acaban de moverse o de hacerse visibles: marcan __movido (lo lee el listener de captura del dock). La primera pasada solo inicializa la caché.
    const ahora = performance.now();
    for (const c of $('dock').querySelectorAll('.chip')) {
      const vis = c.offsetParent !== null, ant = c.__pos;
      if (!vis) { c.__pos = { v: false }; continue; }
      const l = c.offsetLeft, t = c.offsetTop;
      if (ant && (!ant.v || Math.abs(l - ant.l) > 2 || Math.abs(t - ant.t) > 2)) c.__movido = ahora;   // el ancho se ignora a propósito
      c.__pos = { v: true, l, t };
    }
  }
  renderPanel();
}

/* ============================================================
   GUARDADO Y PROGRESO OFFLINE
   ============================================================ */
