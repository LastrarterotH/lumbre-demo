/* ============================================================
   14-reglas
   Las reglas del mundo: léxico por época, luz del día, LAS CUATRO ESTACIONES, la velada, el fuego y la cosecha.
   ============================================================ */
/* ROMA NO SE ARRASTRA (balance de la Época 14, docs/balance-epoca14.md): Roma va entre Alejandría y Bagdad, y la economía
   es exponencial. Sus seis saberes dominados multiplicaban por 68 todo lo que venía después (Bagdad cerraba en 5 min).
   Las escuelas de Roma rinden EN ROMA: con el imperio se parten, y Bagdad hereda de Alejandría (los griegos que traduce),
   no del ludus latino. Así insertar una época no obliga a reescalar las que siguen.
   CHINA, IGUAL (era15-plan): va entre Bagdad y París, y París se calibró llegando desde Bagdad. Las escuelas y el examen
   de Kaifeng rinden en Kaifeng; París hereda de Bagdad (lo traducido que sube a Toledo), no del examen chino. */
const EPOCAS_QUE_SE_QUEDAN = [14, 15, 16, 17, 18, 10, 11, 12, 13, 19, 20];   // MONTEVIDEO, igual (era20-plan)   // EL MIT, igual (era19-plan)   // ANGICOS, igual (era13-plan)   // CONWY, igual (era12-plan): lo que se gana en el pueblo rinde en el pueblo   // SANTINIKETAN, igual (era11-santiniketan-plan): va entre París 1889 y el futuro, y el futuro se calibró llegando desde París: lo que se planta rinde en Santiniketan   // LA EXPOSICIÓN DE PARÍS, igual (era10-plan): va entre New Lanark y el futuro, y el futuro se calibró llegando desde New Lanark: lo que París gana rinde en París
//   // NEW LANARK, igual (era18-plan): va entre Yverdon y el futuro, y el futuro se calibró llegando desde Yverdon: lo que la aldea gana rinde en la aldea
//   // YVERDON, igual (era17-plan): va entre Ámsterdam y el futuro, y el futuro se calibró llegando desde Ámsterdam. Roma, China y Florencia: sus saberes multiplican solo en su época (FLORENCIA, igual, era16-plan: va entre París y Tenochtitlan, y Tenochtitlan se calibró llegando desde París)
function bonoVive(i) { const e = BALANCE.tecnologias[i].era; return !EPOCAS_QUE_SE_QUEDAN.includes(e) || S.era === e; }
function multTec() {
  let m = 1;
  S.tecs.forEach((t, i) => {
    if (!bonoVive(i)) return;
    const b = BALANCE.tecnologias[i].bono;
    if (t.fase === 'novedad') m *= 1 + b * BALANCE.novedadFactor;
    else if (t.fase === 'valle' || t.fase === 'formando') m *= 1 - b;
    else if (t.fase === 'meseta') m *= 1 + b * (1 + 0.5 * (t.nivel || 0));
  });
  return m;
}
function multTecNormal() {
  let m = 1;
  S.tecs.forEach((t, i) => { if (t.fase === 'meseta' && bonoVive(i)) m *= 1 + BALANCE.tecnologias[i].bono * (1 + 0.5 * (t.nivel || 0)); });
  return m;
}
function multAnimo() { return 0.5 + S.animo / 200; }
/* ---------- LA ORILLA: el sitio que se hace, no la clase que se da ----------
   La cacería enseña lo colectivo: roles, señales, cerco, y los jóvenes MIRANDO. La pesca enseña lo
   contrario, y es lo que la evidencia sostiene (Bird y Bliege Bird, 2002): en la orilla el pequeño no
   es un aprendiz que espera su turno para servir, YA PRODUCE desde el primer día. Su efecto son las tres
   cosas que se siguen de eso, y ninguna es un multiplicador más: cuenta como una unidad de aprendizaje
   (`unidadesExtra`), trae recursos cada 20 s (el goteo del tick) y, si alguien estaba aprendiendo a
   medias, lo atiende. Nadie explica nada: le hacen sitio.
   El goteo no es adorno de balance: medido, el Paleolítico no tenía NINGUNA fuente activa de recursos
   hasta la cacería, y eso dejaba siete minutos de espera pura. La orilla es ahora ese escalón. */
function maxDiadas() { return S.tecs[28] && S.tecs[28].fase === 'meseta' ? 1 + nivelTec(28) : 0; } // dominar abre el primer sitio; cada etapa, uno más
function diadas() { return S.era === 1 ? Math.min(S.diadas || 0, maxDiadas()) : 0; } // la orilla es de la Época 1: en Sumer ni se dibuja, así que ni cubre ni produce (cobertura fantasma que apagaba el chip de guías, visto jugando 2026-08-04)
/* CÓMO ENSEÑA CADA GUÍA (lista de cotejo C5, 2026-09-29; la elección con consecuencia que pedía la auditoría,
   c10). Al contratarla, la guía elige: A MUCHOS (un corro de 9) o DE CERCA (5, que aprenden un 20 % más). Es
   la misma tesis con que cierra la época: se enseña coordinando a muchos o haciéndole sitio a uno. No hay una
   dominante: el corro atiende a más y hace volver la cacería más cargada (+25 % de botín por guía: coordinar a
   muchos es el oficio de la partida); la cercanía hace aprender más a pocos.
   Fuente de la ventaja de la tutoría: Bloom (1984), «The 2 Sigma Problem», Educational Researcher 13(6),
   doi 10.3102/0013189X013006004. La primera guía (la Mayor) enseña como siempre: un corro de 7. */
const GUIA_CORRO = 9, GUIA_CERCA = 5, CERCA_PLUS = 0.2;
function cupoGuia(k) {
  if (S.era !== 1 || k === 0) return BALANCE.ratioDocente + palestraSitio();
  const m = (S.guiasModo || [])[k];
  return m === 'corro' ? GUIA_CORRO : m === 'cerca' ? GUIA_CERCA : BALANCE.ratioDocente;
}
function guiasEn(modo) { let n = 0; for (let k = 1; k < S.docentes; k++) if ((S.guiasModo || [])[k] === modo) n++; return S.era === 1 ? n : 0; }
function botinCorro() { return 1 + 0.25 * guiasEn('corro'); } // quien enseña a coordinar a muchos también caza y siega mejor: la partida y la cosecha vuelven más cargadas
function mediasSinGuia(k) { return Math.max(0, S.alumnos - Math.min(S.alumnos, plazasGuias(k) + (S.abuela === 2 ? 4 : 0) + diadas())); } // cuántos aprenderían a medias sin la guía k (la que elige)
function plazasGuias(n = S.docentes) { let p = 0; for (let k = 0; k < n; k++) p += cupoGuia(k); return p; }
function cercaExtra() { // la cercanía rinde: los que aprenden de cerca cuentan un 20 % más
  if (S.era !== 1) return 0;
  return CERCA_PLUS * Math.min(S.alumnos, GUIA_CERCA * guiasEn('cerca'));
}
function sueltosSinOrilla() { return Math.max(0, S.alumnos - (plazasGuias() + (S.abuela === 2 ? 4 : 0))); } // la Abuela acompaña a 4, como la persona que es (no amplifica a cada guía)
// Basta con que quede sitio. Antes se exigía además que hubiera aprendices desatendidos, y medido resultó
// que casi nunca los hay (cuatro guías sostienen 56 y el aula tope son 18), así que el saber no hacía
// nada en la práctica. Sentarse en la orilla vale por sí mismo: lo que saca el pequeño ya alimenta.
function haySitioEnLaOrilla() { return maxDiadas() > diadas(); }
/* EL TRUEQUE DE HISTORIAS (C2 del QA completo): desde que la memoria del clan se llena (lo que no cabe se olvida), el
   saber sobraba por miles y las esperas por recursos no tenían nada que hacer. Ahora, con la Abuela en el clan y la
   memoria llena, se puede contar a un clan vecino lo que ya no cabe: se sienta junto al fuego, escucha y deja lo que
   trae. La tradición oral como red: las historias viajan de boca en boca y los regalos vuelven. */
const TRUEQUE = { gasto: 0.3, base: 45, porRep: 12, cd: 45 };
function truequeDisponible() { return S.era === 1 && S.abuela === 2 && S.fuegoDescubierto && S.apr >= memoriaTope() * 0.98 && !((S.truequeCd || 0) > 0); }
function truequePaga() { return Math.round(TRUEQUE.base + TRUEQUE.porRep * S.rep); }
function trocarHistorias() {
  if (!truequeDisponible()) return;
  const trae = truequePaga();
  S.apr -= Math.round(memoriaTope() * TRUEQUE.gasto); S.pre += trae; S.truequeCd = TRUEQUE.cd; S.trueques = (S.trueques || 0) + 1;
  fx.pops.push({ x: LUGAR_PENSADOR.abuela[0], y: LUGAR_PENSADOR.abuela[1] - 0.6, txt: `+${fmt(trae)} ${monIco()}`, born: performance.now() });
  sfx.logro();
  if (!S.vioTrueque) { S.vioTrueque = true; toast(`🤝 <b>Historias por regalos.</b> Un clan vecino se sienta junto al fuego, escucha lo que ya no cabía en la memoria y deja lo que trae: <b>${fmt(trae)} ${monIco()}</b>. Lo que se cuenta no se pierde: sigue vivo en otras bocas.`, 12000); }
  renderHUD(); guardar();
}
function hacerSitio() { // el gesto: el mayor se corre un poco y el pequeño se sienta a su lado
  if (!haySitioEnLaOrilla()) return;
  S.diadas = diadas() + 1;
  const d = DIADAS[Math.min(S.diadas - 1, DIADAS.length - 1)];
  sfx.recoger(); jubilo();
  fx.anillos.push({ born: performance.now(), x: d.x, y: d.y });
  fx.pops.push({ x: d.x, y: d.y - 0.3, txt: 'le hacen sitio', born: performance.now() });
  if (!S.vioOrilla) {
    S.vioOrilla = true;
    toast('🎣 <b>Le hicieron sitio.</b> Nadie le explicó nada: el mayor se hizo a un lado y el pequeño se sentó junto a él. Y no está practicando: <b>lo que saca ya alimenta al clan</b>, y de vez en cuando trae de la orilla. Si alguien aprendía a medias, además deja de hacerlo.', 15000);
  } else toast(`🎣 Otro pequeño tiene su sitio en la orilla: ya son <b>${S.diadas}</b> trayendo del agua.`, 8000);
  renderHUD(); guardar();
}
function alumnosBien() { if (escuelaParaTodos()) return S.alumnos; return Math.min(S.alumnos, plazasGuias() + ((S.sofista ? 1 : 0) + discipulos() + museoSabios()) * (BALANCE.ratioDocente + palestraSitio()) + (S.abuela === 2 ? 4 : 0) + diadas() + muidAtiende()); }
function muidAtiende() { return S.era === 6 ? (S.muidin || 0) * MUIDIN_ATIENDE : S.era === 8 ? (S.licenciados || 0) * 5 : S.era === 9 ? aulaAtiende() : S.era === 10 ? escuelaAtiendeEx() : S.era === 11 ? corrosAtiendenSn() : S.era === 12 ? escuelaAtiendeCw() : S.era === 15 ? aldeaAtiende() : S.era === 16 ? talleresAtienden() : S.era === 17 ? castilloAtiende() : S.era === 18 ? escuelaAtiendeNl() : S.era === 21 ? tutoresFu() : 0; }   // YVERDON: cada niño que entendió su lección es uno más que aprende bien en el castillo   // ÁMSTERDAM: el aula de la Didáctica, y con Comenio las cartillas   // PARÍS: cada licenciado abre su escuela y atiende a 5   // BAGDAD: cada repetidor (el muʿid, que recibió su ijaza) atiende a 4 que aprendían a medias // guías por círculo + la Abuela (plana) + cada díada atiende al suyo; en Atenas el sofista y los discípulos cuentan como maestros y la palestra ensancha el círculo
function sofistaPaga() { return S.sofista ? 1.3 : 1; } // EL SOFISTA TRAE A LOS HIJOS DE LOS RICOS (Protágoras cobraba 100 minas): mientras esté, los padres pagan más por la lección dicha y por el repertorio (×1,3). Su bolsa es costo fijo; lo que trae, variable: la apuesta es real cuando el ágora está activa // guías por círculo + la Abuela (plana) + cada díada atiende al suyo
// Cómo se NOMBRA lo que rinden los desatendidos. Nunca un "la mitad" clavado: la cifra se mueve (el telar
// reparte el oficio, Skinner los atiende con máquinas) y el rótulo tiene que moverse con ella.
function rendimientoSueltos() {
  const e = extraEf();
  return Math.abs(e - 0.5) < 0.005 ? 'la mitad' : `el ${Math.round(e * 100)}%`;
}
function ganaAlumnos(docentes) { // unidades de aprendizaje con N guías: los atendidos rinden 1, el resto la mitad
  const n = Math.min(docentes, maxDocentes()), bien = Math.min(S.alumnos, (n <= S.docentes ? plazasGuias(n) : plazasGuias() + (n - S.docentes) * BALANCE.ratioDocente) + (S.abuela === 2 ? 4 : 0) + diadas()); // los de la orilla ya están atendidos, y la Abuela acompaña a 4
  return bien + (S.alumnos - bien) * extraEf();
}
// Los desatendidos NUNCA rinden 1: la atención de un guía no se sustituye. Pero sí sube algo cuando el
// oficio se reparte (el telar) o cuando una máquina los atiende (Skinner). El copy que los describe
// deriva de esta cifra, nunca de un "la mitad" clavado: en la Época 13 con Skinner sería falso.
function extraEf() { return Math.min(0.9, (S.skinner === 2 ? 0.75 : BALANCE.extraEficiencia) + telarReparto() + claseAbierta()); }
function liraAnimo() { return ordEra(S.era) >= 4 && S.tecs[34] && S.tecs[34].fase === 'meseta' ? 5 + 5 * nivelTec(34) : 0; } // ATENAS: la música educa el ánimo: +5 de tope por etapa (y regenera más rápido, ver tick)
function palestraSitio() { return ordEra(S.era) >= 4 && S.tecs[35] && S.tecs[35].fase === 'meseta' ? 1 + nivelTec(35) : 0; } // ATENAS: el paidotribes atiende a muchos: +1 aprendiz por maestro por etapa
function discipulos() { return ordEra(S.era) >= 4 && ordEra(S.era) <= 5 && S.tecs[38] && S.tecs[38].fase === 'meseta' ? Math.min(1 + nivelTec(38), Math.floor((S.respuestas || 0) / 8)) : 0; } // ATENAS: los que más respuestas produjeron enseñan: un maestro más sin contratar, por etapa (son personas: cuatro siglos después, en Bagdad, ya no están)
function animoMax() { return BALANCE.animo.max + animoNl() - (S.skinner === 2 ? 10 : 0) + (S.abuelaCap >= 2 ? 10 : 0) + liraAnimo() + salaComun() + (S.era === 10 && typeof kinderExListo === 'function' && kinderExListo() ? 10 : 0); }   // LA EXPOSICIÓN: el kindergarten, el juego // el refuerzo aburre; los ancestros unen. El +10 de Ptahhotep murió el 2026-08-24 (c23: era un buff plano; su regla real es la paleta-diálogo, ver practicarEnPiedra)
function museoSabios() { return S.era === 5 && S.tecs[39] && S.tecs[39].fase === 'meseta' ? 1 + nivelTec(39) : 0; } // ALEJANDRÍA: los sabios residentes del Museo atienden cada uno un círculo, sin contratarlos: uno más por etapa (solo en Alejandría: el Museo no se muda)
function salaComun() { return ordEra(S.era) >= 5 && S.tecs[39] && S.tecs[39].fase === 'meseta' ? 5 : 0; }                    // ALEJANDRÍA: la mesa común del Museo da ánimo
function claseAbierta() { return ordEra(S.era) >= 5 && S.hipatia === 2 ? Math.min(0.25, (S.fondoValor || 0) * 0.01) : 0; }    // HIPATIA: la clase abierta; los que aprenden a medias también aprenden de lo catalogado (hasta +25 puntos)
function manualEuclides() { return ordEra(S.era) >= 5 && S.tecs[42] && S.tecs[42].fase === 'meseta' ? 0.85 - 0.05 * nivelTec(42) : 1; } // LOS ELEMENTOS: con manual se enseña más rápido (la formación de los maestros, −15 % y −5 % por etapa)
function maxDocentes() { return ordEra(S.era) >= 13 ? 6 : 4; }
/* LAS CONCORDANCIAS (G8 del QA general): «otra guía» pero «otro escriba» y «otro maestro»; y las etiquetas de fase
   concuerdan con el saber («El tambor · APRENDIDO», «Las pinturas rupestres · APRENDIDAS»). */
function otroDocente() { return S.era === 1 ? 'otra' : 'otro'; }
function concuerda(txt, genero = 'f') { return /DA$/.test(txt) ? txt.replace(/DA$/, { m: 'DO', mp: 'DOS', fp: 'DAS' }[genero] || 'DA') : txt; }
function pausaTe() { const t = LEX().te.replace(/^[^\p{L}]+/u, '').toLowerCase(); return t.startsWith('el ') ? 'del ' + t.slice(3) : 'de ' + t; }   // «una pausa del café», no «de el café»
function LEX() { // el léxico de cada época: las mecánicas son universales, pero hablan el idioma de su tiempo
  if (S.era === 2) return {
    fases: { sin: 'POR CREAR', novedad: 'NOVEDAD', valle: 'JUNTA POLVO', formando: 'DICTANDO', meseta: 'APRENDIDA' },
    comprar: 'Crear', formar: 'Dictar y copiar',
    casa: 'la edubba',
    valleTxt: 'nadie usa aún este saber en la edubba. Dictar y copiar lo arregla.',
    formandoTxt: 'los escribas dictan y los aprendices copian…',
    docente: 'Escriba',
    nombres: ['el padre de la edubba', 'el escriba Dudu', 'la tablillera Nin-kalla', 'el contador Lu-Enlil', 'la cantora Gemé-Tirash', 'el joven Shulgi'],
    te: '🫓 Raciones', teToast: '🫓 Pan y cerveza del templo para los escribas.',
    trimestre: m => `🌾 La cosecha del templo: la edubba recibe <span style="white-space:nowrap"><b>${m}</b>&nbsp;${monIco()}.</span>`,
    hito: n => `⭐ ¡La edubba suena en toda la ciudad! Llegan <b>${n} hijos de escribas</b>.`,
    llega: 'Nace', contratoToast: n => `🏺 <b>${n.charAt(0).toUpperCase() + n.slice(1)}</b> se suma a los escribas de la edubba.`,
    // el dictado y la edubba se nombran a sí mismos: «empieza el dictado del dictado» y «la edubba copia la edubba» no
    formarToast: n => n === 'El dictado' ? '🗣️ Empieza <b>el dictado</b>: una voz dicta y varias manos presionan, de tablilla en tablilla…'
      : n === 'La edubba' ? '🗣️ <b>La edubba</b> abre su sala de esteras: los escribas dictan, los aprendices copian…'
      : `🗣️ Empieza el dictado ${/^El /.test(n) ? 'del <b>' + n.slice(3) : 'de <b>' + n.charAt(0).toLowerCase() + n.slice(1)}</b>, de tablilla en tablilla…`,
    formadoToast: (n, f) => n === 'La edubba' ? `🏺 <b>La edubba</b> ya enseña sin errores: lo aprendido rinde para siempre. <i>${f}</i>`
      : `🏺 La edubba ya copia sin errores ${/^El /.test(n) ? 'el <b>' + n.slice(3) : '<b>' + n.charAt(0).toLowerCase() + n.slice(1)}</b>: lo aprendido rinde para siempre. <i>${f}</i>`
  };
  if (S.era === 3) return {
    fases: { sin: 'POR CREAR', novedad: 'NOVEDAD', valle: 'JUNTA POLVO', formando: 'INSTRUYENDO', meseta: 'APRENDIDA' },
    comprar: 'Crear', formar: 'Instruir maestros',
    casa: 'la Casa de la Vida',
    valleTxt: 'nadie usa aún este saber en la Casa de la Vida. Instruir maestros lo arregla.',
    formandoTxt: 'primero escuchar, después escribir…',
    docente: 'Maestro',
    nombres: ['el maestro Kagemni', 'la escriba Naunajte', 'el archivero Kenherjepeshef', 'la cantora Kawit', 'el agrimensor Penu', 'el joven Djedi'], // Naunajte y Kenherjepeshef son personas REALES de Deir el-Medina (el retrato cultural del plan: ella dejó testamento propio, él una biblioteca famosa)
    te: '🍯 Higos y miel', teToast: '🍯 Higos y miel para los maestros: dulce es la palabra bien dicha.',
    trimestre: m => estacion().i === 0 ? `🌊 La crecida del Nilo cubre la vega y paga doble en limo: <span style="white-space:nowrap"><b>${m}</b>&nbsp;${monIco()}.</span>` : `🏺 El tributo del valle llega a la Casa: <span style="white-space:nowrap"><b>${m}</b>&nbsp;${monIco()}.</span>`,
    hito: n => `⭐ ¡La Casa de la Vida es célebre en el reino! Llegan <b>${n} aprendices</b>.`,
    llega: 'Nace', contratoToast: n => `🪷 <b>${n.charAt(0).toUpperCase() + n.slice(1)}</b> se suma a los maestros de la Casa de la Vida.`,
    formarToast: n => `🗣️ La instrucción ${/^El /.test(n) ? 'del <b>' + n.slice(3) : 'de <b>' + n.charAt(0).toLowerCase() + n.slice(1)}</b> comienza: primero escuchar, después escribir…`,
    formadoToast: (n, f) => `🪷 <b>${n}</b> ya rinde para siempre${n === 'La Casa de la Vida' ? '' : ' en la Casa de la Vida'}. <i>${f}</i>`
  };
  if (S.era === 4) return {
    fases: { sin: 'POR CREAR', novedad: 'NOVEDAD', valle: 'JUNTA POLVO', formando: 'ENSEÑANDO', meseta: 'APRENDIDA' },
    comprar: 'Crear', formar: 'Formar maestros',
    casa: 'el ágora',
    valleTxt: 'nadie usa aún este aparato en el ágora. Formar maestros lo arregla.',
    formandoTxt: 'se enseña preguntando, y se aprende respondiendo…',
    docente: 'Maestro',
    nombres: ['el grammatistes Dionisio', 'la maestra Aspasia', 'el paidotribes Cleón', 'el kitharistes Lampro', 'el sofista Pródico', 'el joven Fedro'], // Dionisio fue el maestro de letras de Platón (Diógenes Laercio III.4); Lampro enseñó música a Sófocles; Pródico de Ceos fue sofista de verdad; Aspasia, ⚖️ (Menexeno 235e)
    te: '🫒 Aceitunas y vino', teToast: '🫒 Aceitunas, pan y vino aguado para los maestros: el simposio de los pobres.',
    trimestre: m => `🏛️ La liturgia: un ciudadano rico paga el aceite del gimnasio y el coro: <span style="white-space:nowrap"><b>${m}</b>&nbsp;${monIco()}.</span>`,
    hito: n => `⭐ ¡El ágora suena en toda la ciudad! Llegan <b>${n} muchachos</b>.`,
    llega: 'Nace', contratoToast: n => `🏛️ <b>${n}</b> se suma a los maestros del ágora.`,
    formarToast: n => `🗣️ <b>${n}</b> empieza a enseñarse en la stoa: preguntas primero…`,
    formadoToast: (n, f) => `🏛️ <b>${n}</b> ya rinde para siempre en el ágora. <i>${f}</i>`
  };
  if (S.era === 14) return {   // ROMA (era14-plan): las tres escuelas
    fases: { sin: 'POR CREAR', novedad: 'NOVEDAD', valle: 'JUNTA POLVO', formando: 'BAJO LOS PÓRTICOS', meseta: 'APRENDIDA' },
    comprar: 'Crear', formar: 'Formar maestros',
    casa: 'las escuelas de Roma',
    valleTxt: 'nadie lo sabe enseñar todavía en las escuelas de Roma. Formar maestros lo arregla.',
    formandoTxt: 'se enseña bajo los pórticos del Foro, del litterator al rétor…',
    docente: 'Maestro',
    nombres: ['el grammaticus Orbilio', 'Remio Palemón', 'Verrio Flaco', 'el rétor Porcio Latrón', 'Quinto Cecilio Epirota', 'el litterator del pórtico'],   // maestros reales de Roma (Suetonio, Sobre los gramáticos y los rétores; Séneca el Viejo)
    te: '🍯 Mulsum', teToast: '🍯 Vino con miel, el mulsum, y un pedazo de pan: el descanso de los maestros a la sombra del pórtico.',
    trimestre: m => `💰 El erario del templo de Saturno y los patronos del Foro pagan las escuelas: <span style="white-space:nowrap"><b>${m}</b>&nbsp;${monIco()}.</span>`,
    hito: n => `⭐ ¡Las escuelas de Roma se nombran de Hispania a Siria! ${n ? `Llegan <b>${n} niños</b>.` : 'Los padres de las provincias escriben preguntando por tus maestros.'}`,
    llega: 'Nace', contratoToast: n => `📜 <b>${n.charAt(0).toUpperCase() + n.slice(1)}</b> abre su escuela bajo un pórtico del Foro.`,
    formarToast: n => n === 'El ludus' ? '🗣️ <b>El ludus</b> abre bajo la pérgola del pórtico: el litterator enciende las lámparas antes del amanecer…'
      : `🗣️ <b>${n}</b> ${/^(Los|Las) /.test(n) ? 'empiezan' : 'empieza'} a enseñarse bajo los pórticos del Foro…`,
    formadoToast: (n, f) => `📜 <b>${n}</b> ya ${/^(Los|Las) /.test(n) ? 'rinden' : 'rinde'} para siempre en Roma. <i>${f}</i>`
  };
  if (S.era === 21) return {   // EL FUTURO (era21-plan): la respuesta o la pregunta, en el valle del principio
    fases: { sin: 'POR CREAR', novedad: 'NOVEDAD', valle: 'JUNTA POLVO', formando: 'EN LA ESCUELA DEL VALLE', meseta: 'APRENDIDA' },
    comprar: 'Crear', formar: 'Formar maestros',
    casa: 'la escuela del valle',
    valleTxt: 'nadie lo sabe enseñar todavía en la escuela del valle. Formar maestros lo arregla.',
    formandoTxt: 'se enseña en las salas del anillo, con el patio a la vista…',
    docente: 'Maestra',
    nombres: ['Rocío, la maestra del patio', 'Joaquín, el de ciencias', 'Ayelén, la de lengua', 'Tomás, el de la biblioteca', 'Inés, la de los proyectos', 'la maestra que vino de lejos'],   // maestros inventados de hoy (ninguno es una persona real)
    te: '🧉 Mate', teToast: '🧉 Una ronda de mate en el patio, junto al fogón: la bombilla pasa de mano en mano y la clase se toma un respiro.',
    trimestre: m => `💰 La comunidad del valle sostiene su escuela: <span style="white-space:nowrap"><b>${m}</b>&nbsp;${monIco()}.</span>`,
    hito: n => `⭐ ¡De todas partes preguntan por la escuela del valle! ${n ? `Llegan <b>${n} estudiantes</b>.` : 'Otras escuelas vienen a ver cómo se enseña aquí.'}`,
    llega: 'Llega', contratoToast: n => `🏡 <b>${n.charAt(0).toUpperCase() + n.slice(1)}</b> abre su sala en el anillo.`,
    formarToast: n => `🗣️ <b>${n}</b> ${/^(Los|Las) /.test(n) ? 'empiezan' : 'empieza'} a enseñarse en la escuela del valle…`,
    formadoToast: (n, f) => `🏡 <b>${n}</b> ya ${/^(Los|Las) /.test(n) ? 'rinden' : 'rinde'} para siempre en el valle. <i>${f}</i>`
  };
  if (S.era === 18) return {   // NEW LANARK (era18-plan): la campana de la fábrica
    fases: { sin: 'POR CREAR', novedad: 'NOVEDAD', valle: 'JUNTA POLVO', formando: 'SE ENSEÑA', meseta: 'APRENDIDA' },
    comprar: 'Crear', formar: 'Formar maestros',
    casa: 'la aldea',
    valleTxt: T => `nadie lo sabe enseñar todavía ${lugarNl(T.id)}. Formar maestros lo arregla.`,
    formandoTxt: 'se enseña entre un turno y otro…',
    docente: 'Maestro',
    nombres: ['un capataz de la hilandería', 'un encargado de sala', 'James Buchanan', 'un tejedor que enseña de noche', 'un monitor de los mayores', 'un inspector de fábricas'],   // en el orden en que el 3D los dibuja (MAESTROS de epoca18.js: hilandería, monitor silencioso, párvulos, Institute, Lancaster, la Ley); James Buchanan, el maestro de los párvulos (Owen, 1857); los demás, oficios de la aldea, sin nombre
    te: '🍞 La merienda', teToast: '🍞 Pan y caldo en el patio de la escuela, entre un turno y otro.',
    trimestre: m => `💰 La hilandería vende el hilo y paga lo suyo, cada estación: <span style="white-space:nowrap"><b>${m}</b>&nbsp;${monIco()}.</span>`,
    hito: n => `⭐ ¡De toda Europa vienen a ver New Lanark! ${n ? `Llegan <b>${n} niños</b>.` : 'Llegan visitantes que quieren ver la escuela de la fábrica.'}`,
    llega: 'Nace', contratoToast: n => `🍎 <b>${n.charAt(0).toUpperCase() + n.slice(1)}</b> llega a enseñar en New Lanark.`,
    formarToast: n => { const T = BALANCE.tecnologias.find(x => x.nombre === n); return `🗣️ <b>${n}</b> ${/^(Los|Las) /.test(n) ? 'empiezan' : 'empieza'} a enseñarse ${lugarNl(T && T.id)}…`; },
    formadoToast: (n, f) => `🏭 <b>${n}</b> ya ${/^(Los|Las) /.test(n) ? 'rinden' : 'rinde'} para siempre en New Lanark. <i>${f}</i>`
  };
  if (S.era === 17) return {   // YVERDON (era17-plan): la lección de cosas
    fases: { sin: 'POR CREAR', novedad: 'NOVEDAD', valle: 'JUNTA POLVO', formando: 'SE ENSEÑA', meseta: 'APRENDIDA' },
    comprar: 'Crear', formar: 'Formar maestros',
    casa: 'el castillo',
    valleTxt: T => T.id === 'castillo' && !polvoReal(100) ? 'todavía nadie sabe usarlo: los niños llegan cuando tenga maestros. Aún no junta polvo ni cansa a nadie.' : T.id === 'emilio' && !polvoReal(99) ? 'un libro que nadie puede enseñar todavía: los maestros llegan con el castillo. Aún no junta polvo ni cansa a nadie.' : `nadie lo sabe enseñar todavía ${lugarYv(T.id)}. Formar maestros lo arregla.`,   // cada saber dice su lugar: el Emilio nace antes de que exista el castillo, y el instituto de niñas estaba en otra casa
    formandoTxt: 'se enseña con la cosa en la mano…',
    docente: 'Maestro',
    nombres: ['Hermann Krüsi', 'Johannes Niederer', 'Joseph Schmid', 'Johannes von Muralt', 'Johannes Ramsauer', 'un maestro joven del seminario'],   // maestros reales del instituto de Yverdon (Tröhler, 2013; HLS); el último, uno de los muchos que venían a aprender el método
    te: '🍞 La merienda', teToast: '🍞 Pan y leche en el patio del castillo, a media tarde: un rato de juego antes de volver a las salas.',
    trimestre: m => `💰 Las familias pagan la pensión y la ciudad pone su parte, cada estación: <span style="white-space:nowrap"><b>${m}</b>&nbsp;${monIco()}.</span>`,
    hito: n => `⭐ ¡De toda Europa preguntan por el castillo de Yverdon! ${n ? `Llegan <b>${n} niños</b>.` : 'Llegan cartas de maestros y de príncipes que quieren ver el método.'}`,
    llega: 'Nace', contratoToast: n => `🍎 <b>${n.charAt(0).toUpperCase() + n.slice(1)}</b> llega a enseñar en Yverdon.`,
    formarToast: n => { const T = BALANCE.tecnologias.find(x => x.nombre === n); if (T && T.id === 'castillo') return `🗣️ <b>${n}</b> abre sus salas: los primeros maestros se preparan para recibir a los niños…`; return `🗣️ <b>${n}</b> ${/^(Los|Las) /.test(n) ? 'empiezan' : 'empieza'} a enseñarse ${lugarYv(T && T.id)}…`; },
    formadoToast: (n, f) => `🏰 <b>${n}</b> ya ${/^(Los|Las) /.test(n) ? 'rinden' : 'rinde'} para siempre en Yverdon. <i>${f}</i>`
  };
  if (S.era === 16) return {   // FLORENCIA (era16-plan): el taller que confía la obra
    fases: { sin: 'POR CREAR', novedad: 'NOVEDAD', valle: 'JUNTA POLVO', formando: 'EN EL TALLER', meseta: 'APRENDIDA' },
    comprar: 'Crear', formar: 'Formar maestros',
    casa: 'los talleres de Florencia',
    valleTxt: 'nadie lo sabe enseñar todavía en los talleres de Florencia. Formar maestros lo arregla.',
    formandoTxt: 'se enseña en el taller, mirando la mano del maestro…',
    docente: 'Maestro',
    nombres: ['Andrea del Verrocchio', 'Domenico Ghirlandaio', 'Filippo Lippi', 'Neri di Bicci', 'Antonio del Pollaiuolo', 'el maestro de la bottega de la esquina'],   // maestros reales de la Florencia del siglo XV (Baxandall; Vasari); el último, uno de los muchos que no firmaban
    te: '🍞 La merienda', teToast: '🍞 Pan, aceite y unas aceitunas en el banco del patio: en la bottega se come junto, el maestro y los aprendices.',
    trimestre: m => `💰 Los gremios y los clientes de la ciudad pagan lo que deben, cada estación: <span style="white-space:nowrap"><b>${m}</b>&nbsp;${monIco()}.</span>`,
    hito: n => `⭐ ¡De Roma a Milán preguntan por los talleres de Florencia! ${n ? `Llegan <b>${n} aprendices</b>.` : 'Los príncipes mandan cartas pidiendo a tus maestros.'}`,
    llega: 'Nace', contratoToast: n => `🎨 <b>${n.charAt(0).toUpperCase() + n.slice(1)}</b> abre su taller en Florencia.`,
    formarToast: n => `🗣️ <b>${n}</b> ${/^(Los|Las) /.test(n) ? 'empiezan' : 'empieza'} a enseñarse en los talleres de Florencia…`,
    formadoToast: (n, f) => `🎨 <b>${n}</b> ya ${/^(Los|Las) /.test(n) ? 'rinden' : 'rinde'} para siempre en Florencia. <i>${f}</i>`
  };
  if (S.era === 15) return {   // CHINA SONG (era15-plan): el examen
    fases: { sin: 'POR CREAR', novedad: 'NOVEDAD', valle: 'JUNTA POLVO', formando: 'EN LA SALA DE LOS CLÁSICOS', meseta: 'APRENDIDA' },
    comprar: 'Crear', formar: 'Formar maestros',
    casa: 'las escuelas de Kaifeng',
    valleTxt: 'nadie lo sabe enseñar todavía en las escuelas de Kaifeng. Formar maestros lo arregla.',
    formandoTxt: 'se enseña en la sala de los clásicos, con el pincel y la tinta…',
    docente: 'Maestro',
    nombres: ['Hu Yuan', 'Sun Fu', 'Shi Jie', 'Fan Zhongyan', 'Cheng Yi', 'el maestro de la escuela de aldea'],   // maestros reales de los Song del Norte (de Bary y Chaffee, Neo-Confucian Education); el último, uno de los que reprobaron
    te: '🍵 Té batido', teToast: '🍵 Té en polvo batido con la escobilla de bambú hasta que hace espuma: los maestros compiten a ver quién la deja más blanca.',
    trimestre: m => `💰 La prefectura paga sus escuelas con la renta de sus tierras: <span style="white-space:nowrap"><b>${m}</b>&nbsp;${monIco()}.</span>`,
    hito: n => `⭐ ¡Las escuelas de Kaifeng se nombran de Hangzhou a Chengdu! ${n ? `Llegan <b>${n} estudiantes</b>.` : 'De todas las prefecturas mandan preguntar por tus maestros.'}`,
    llega: 'Nace', contratoToast: n => `🖌️ <b>${n.charAt(0).toUpperCase() + n.slice(1)}</b> abre su sala de los clásicos en Kaifeng.`,
    formarToast: n => `🗣️ <b>${n}</b> ${/^(Los|Las) /.test(n) ? 'empiezan' : 'empieza'} a enseñarse en las escuelas de Kaifeng…`,
    formadoToast: (n, f) => `🖌️ <b>${n}</b> ya ${/^(Los|Las) /.test(n) ? 'rinden' : 'rinde'} para siempre en Kaifeng. <i>${f}</i>`
  };
  if (S.era === 20) return {   // MONTEVIDEO (era20-plan): el barrio, la escuela y su red
    fases: { sin: 'POR LLEGAR', novedad: 'NOVEDAD', valle: 'JUNTA POLVO', formando: 'EN EL BARRIO', meseta: 'APRENDIDA' },
    comprar: 'Crear', formar: 'Formar maestras',
    casa: 'el barrio',
    valleTxt: 'nadie lo sabe enseñar todavía en la escuela del barrio. Formar maestras lo arregla.',
    formandoTxt: 'se aprende en la escuela y en las casas, entre un envío y otro…',
    docente: 'Maestra',
    nombres: ['una maestra de la escuela del barrio', 'una maestra comunitaria', 'una dinamizadora de Ceibal', 'un maestro de informática', 'una profesora de la secundaria del barrio', 'una estudiante de magisterio'],
    te: '🧉 El mate', teToast: '🧉 Un mate en la sala de maestras, antes de la próxima videollamada.',
    trimestre: m => `💰 Llega lo del presupuesto de la escuela, cada estación: <span style="white-space:nowrap"><b>${m}</b>&nbsp;${monIco()}.</span>`,
    hito: n => `⭐ ¡De la escuela del barrio se habla en otras escuelas! ${n ? `Llegan <b>${n} niños</b>.` : 'Llegan maestras de otros barrios a preguntar cómo lo hacen.'}`,
    llega: 'Llega', contratoToast: n => `🍎 <b>${n.charAt(0).toUpperCase() + n.slice(1)}</b> empieza a trabajar en la escuela del barrio.`,
    formarToast: n => `🗣️ <b>${n}</b> ${/^(Los|Las) /.test(n) ? 'empiezan' : 'empieza'} a aprenderse en el barrio…`,
    formadoToast: (n, f) => `🌐 <b>${n}</b> ya ${/^(Los|Las) /.test(n) ? 'rinden' : 'rinde'} para siempre en el barrio. <i>${f}</i>`
  };
  if (S.era === 19) return {   // EL MIT (era19-plan): la sala de computación y la tortuga
    fases: { sin: 'POR INSTALAR', novedad: 'NOVEDAD', valle: 'JUNTA POLVO', formando: 'EN LA SALA', meseta: 'APRENDIDA' },
    comprar: 'Crear', formar: 'Formar maestros',
    casa: 'la sala',
    valleTxt: 'ningún maestro lo sabe enseñar todavía. «Formar maestros» lo arregla.',   // no «en la sala de computación»: la tortuga de piso, LEGO o el CD-ROM no están en la sala (partida a mano 2)
    formandoTxt: 'se aprende frente a la pantalla verde, entre un proyecto y otro…',
    docente: 'Maestro',
    nombres: ['una maestra de una escuela pública de Cambridge', 'un estudiante del grupo Logo', 'una maestra de la escuela Hennigan', 'un ingeniero de BBN que da una mano', 'una estudiante de posgrado del Media Lab', 'un maestro que aprendió Logo en un curso de verano'],
    te: '☕ El café', teToast: '☕ Café de máquina en un vaso de papel, junto a la impresora de agujas.',
    trimestre: m => `💰 Llegan los fondos de la sala (la escuela, las empresas, las fundaciones), cada estación: <span style="white-space:nowrap"><b>${m}</b>&nbsp;${monIco()}.</span>`,
    hito: n => `⭐ ¡De la sala de la tortuga se habla en otras escuelas! ${n ? `Llegan <b>${n} niños</b>.` : 'Llegan maestros a mirar.'}`,
    llega: 'Llega', contratoToast: n => `🍎 <b>${n.charAt(0).toUpperCase() + n.slice(1)}</b> empieza a acompañar a los niños en la sala.`,
    formarToast: n => `🗣️ <b>${n}</b> ${/^(Los|Las) /.test(n) ? 'empiezan' : 'empieza'} a aprenderse entre los maestros…`,
    formadoToast: (n, f) => `🐢 <b>${n}</b> ya ${/^(Los|Las) /.test(n) ? 'rinden' : 'rinde'} para siempre en el MIT. <i>${f}</i>`
  };
  if (S.era === 13) return {   // ANGICOS (era13-plan): los círculos de cultura de las 40 horas
    fases: { sin: 'POR ABRIR', novedad: 'NOVEDAD', valle: 'JUNTA POLVO', formando: 'EN LOS CÍRCULOS', meseta: 'APRENDIDA' },
    comprar: 'Crear', formar: 'Formar coordinadores',
    casa: 'el pueblo',
    valleTxt: 'nadie lo sabe coordinar todavía en los círculos de Angicos. Formar coordinadores lo arregla.',
    formandoTxt: 'se aprende de noche, en los círculos, conversando…',
    docente: 'Coordinador',
    nombres: ['una estudiante de Derecho de Natal', 'un estudiante de Medicina', 'una normalista de Natal', 'un estudiante de Filosofía', 'Valquíria Félix, que coordina un círculo', 'un estudiante secundario'],
    te: '☕ El cafezinho', teToast: '☕ Un cafezinho dulce en la puerta de la sala, antes de que llegue el círculo.',
    trimestre: m => `💰 Llegan los fondos del convenio, cada estación: <span style="white-space:nowrap"><b>${m}</b>&nbsp;${monIco()}.</span>`,
    hito: n => `⭐ ¡De las 40 horas de Angicos se habla en los diarios de afuera! ${n ? `Llegan <b>${n} adultos</b>.` : 'Llegan periodistas por el camino de Natal.'}`,
    llega: 'Llega', contratoToast: n => `🍎 <b>${n.charAt(0).toUpperCase() + n.slice(1)}</b> empieza a coordinar un círculo.`,
    formarToast: n => `🗣️ <b>${n}</b> ${/^(Los|Las) /.test(n) ? 'empiezan' : 'empieza'} a aprenderse en los círculos, de noche…`,
    formadoToast: (n, f) => `✍️ <b>${n}</b> ya ${/^(Los|Las) /.test(n) ? 'rinden' : 'rinde'} para siempre en Angicos. <i>${f}</i>`
  };
  if (S.era === 12) return {   // CONWY (era12-plan): el pueblo que recibe a los niños evacuados
    fases: { sin: 'POR ABRIR', novedad: 'NOVEDAD', valle: 'JUNTA POLVO', formando: 'EN LA ESCUELA', meseta: 'APRENDIDA' },
    comprar: 'Crear', formar: 'Formar maestros',
    casa: 'el pueblo',
    valleTxt: 'nadie lo sabe enseñar todavía en la escuela del pueblo. Formar maestros lo arregla.',
    formandoTxt: 'se aprende en la escuela del pueblo, de mañana y de tarde…',
    docente: 'Maestro',
    nombres: ['la maestra del pueblo', 'una maestra de Liverpool', 'un maestro que vino con su escuela', 'una voluntaria que enseña a leer', 'el maestro de galés', 'una muchacha del Ejército de la Tierra'],
    te: '🫖 El té', teToast: '🫖 Té con leche en la sala del pueblo: lo sirven las voluntarias, en tazas que no hacen juego.',
    trimestre: () => '',   // sin aviso cada estación: el presupuesto llega solo, y una vez al año llega una carta (CARTAS_ANO_CW)
    hito: n => ['⭐ ¡Del pueblo se habla en las cartas que llegan a Liverpool! Las madres saben dónde están sus hijos.',   // cuatro frases que se turnan (a mano salía cuatro veces la misma)
      '⭐ En Liverpool se cuenta que en Conwy hay sitio, y que en la sala dan té a los que llegan.',
      '⭐ Un maestro de la ciudad escribe a su escuela vieja: sus alumnos leen mejor en Conwy.',
      '⭐ Del condado preguntan cómo recibe Conwy a los niños: hay otros pueblos que también esperan trenes.'][(S.rep || 0) % 4] + (n ? ` Llegan <b>${n} niños</b>.` : ''),
    llega: 'Llega', contratoToast: n => `🍎 <b>${n.charAt(0).toUpperCase() + n.slice(1)}</b> empieza a enseñar en la escuela del pueblo.`,
    formarToast: n => `🗣️ <b>${n}</b> ${/^(Los|Las) /.test(n) ? 'empiezan' : 'empieza'} a enseñarse en la escuela del pueblo…`,
    formadoToast: (n, f) => `🏫 <b>${n}</b> ya ${/^(Los|Las) /.test(n) ? 'rinden' : 'rinde'} para siempre en Conwy. <i>${f}</i>`
  };
  if (S.era === 11) return {   // SANTINIKETAN (era11-santiniketan-plan): la escuela bajo los árboles
    fases: { sin: 'POR PLANTAR', novedad: 'NOVEDAD', valle: 'JUNTA POLVO', formando: 'BAJO LOS ÁRBOLES', meseta: 'APRENDIDA' },
    comprar: 'Crear', formar: 'Formar maestros',
    casa: 'el áshram',
    valleTxt: 'nadie lo sabe enseñar todavía bajo los árboles del áshram. Formar maestros lo arregla.',
    formandoTxt: 'se aprende haciendo, sentados en corro bajo los árboles…',
    docente: 'Maestro',
    nombres: ['un maestro de la escuela del áshram', 'una maestra de la danza', 'un pintor de Kala Bhavana', 'una alfarera de Sriniketan', 'un estudioso de los cantos de la aldea', 'un maestro llegado de lejos'],
    te: '🫖 El té', teToast: '🫖 Té con leche en vasitos de barro, en la galería de la casa Santiniketan.',
    trimestre: m => `💰 Llegan los fondos del áshram, cada estación: <span style="white-space:nowrap"><b>${m}</b>&nbsp;${monIco()}.</span>`,
    hito: n => `⭐ ¡La escuela bajo los árboles se conoce lejos! ${n ? `Llegan <b>${n} niños</b>.` : 'Llegan visitas por el camino de Bolpur.'}`,
    llega: 'Nace', contratoToast: n => `🍎 <b>${n.charAt(0).toUpperCase() + n.slice(1)}</b> llega a enseñar bajo los árboles.`,
    formarToast: n => `🗣️ <b>${n}</b> ${/^(Los|Las) /.test(n) ? 'empiezan' : 'empieza'} a enseñarse en corro, bajo los árboles…`,
    formadoToast: (n, f) => `🌳 <b>${n}</b> ya ${/^(Los|Las) /.test(n) ? 'rinden' : 'rinde'} para siempre en Santiniketan. <i>${f}</i>`
  };
  if (S.era === 10) return {   // LA EXPOSICIÓN DE PARÍS (era10-plan): la escuela del Estado, en todas partes a la vez
    fases: { sin: 'POR CREAR', novedad: 'NOVEDAD', valle: 'JUNTA POLVO', formando: 'EN LA NORMAL', meseta: 'APRENDIDA' },
    comprar: 'Crear', formar: 'Formar maestros',
    casa: 'la Exposición',
    valleTxt: 'nadie lo sabe enseñar todavía en las escuelas de la Exposición. Formar maestros lo arregla.',
    formandoTxt: 'se enseña en la Escuela Normal, entre una clase y otra…',
    docente: 'Maestro',
    nombres: ['una maestra de Fontenay-aux-Roses', 'un profesor de Saint-Cloud', 'una maestra de la escuela maternal', 'un maestro de la escuela de aplicación', 'una inspectora de las maternales', 'un normalista recién egresado'],   // Fontenay (1880) y Saint-Cloud (1882): las normales superiores de la ley Paul Bert (era10-plan); los demás, oficios de la escuela
    te: '☕ El café', teToast: '☕ Un café con los maestros en una terraza del Campo de Marte, mirando la torre.',
    trimestre: m => `💰 El Estado paga sus escuelas, cada estación: <span style="white-space:nowrap"><b>${m}</b>&nbsp;${monIco()}.</span>`,
    hito: n => `⭐ ¡Los delegados de los países vienen a ver las escuelas de la Exposición! ${n ? `Llegan <b>${n} niños</b>.` : 'Se quedan mirando las vitrinas.'}`,
    llega: 'Nace', contratoToast: n => `🍎 <b>${n.charAt(0).toUpperCase() + n.slice(1)}</b> llega a enseñar en las escuelas de la Exposición.`,
    formarToast: n => n === 'La Escuela Normal' ? '🗣️ <b>La Escuela Normal</b> abre sus puertas: los primeros normalistas estudian para ir a enseñar donde falten…'
      : `🗣️ <b>${n}</b> ${/^(Los|Las) /.test(n) ? 'empiezan' : 'empieza'} a enseñarse en la Escuela Normal…`,
    formadoToast: (n, f) => `🗼 <b>${n}</b> ya ${/^(Los|Las) /.test(n) ? 'rinden' : 'rinde'} para siempre en París. <i>${f}</i>`
  };
  if (S.era === 9) return {
    fases: { sin: 'POR CREAR', novedad: 'NOVEDAD', valle: 'JUNTA POLVO', formando: 'EN LAS IMPRENTAS', meseta: 'APRENDIDA' },
    comprar: 'Crear', formar: 'Formar maestros',
    casa: 'las imprentas de Ámsterdam',
    valleTxt: 'nadie lo sabe usar todavía en las imprentas y las escuelas de Ámsterdam. Formar maestros lo arregla.',
    formandoTxt: 'se aprende en los talleres y en las escuelas, con el libro impreso en la mano…',
    docente: 'Maestro',
    nombres: ['Joan Blaeu', 'Menasseh ben Israel', 'Anna Maria van Schurman', 'Lodewijk Elzevir', 'Willem Blaeu', 'el maestro de la escuela del barrio'],   // impresores y sabios reales de la República en el siglo XVII
    te: '🥛 Suero de leche', teToast: '🥛 Suero de leche y pan con queso: lo que se toma en Ámsterdam a media mañana, en el taller y en la escuela.',
    trimestre: m => `💰 Los libreros pagan lo vendido y la ciudad paga sus escuelas: <span style="white-space:nowrap"><b>${m}</b>&nbsp;${monIco()}.</span>`,
    hito: n => `⭐ ¡Los libros de Ámsterdam se leen de Lisboa a Moscú! Llegan <b>${n} estudiantes</b>.`,
    llega: 'Nace', contratoToast: n => `📜 <b>${n.charAt(0).toUpperCase() + n.slice(1)}</b> abre su taller en Ámsterdam.`,
    formarToast: n => n === 'La prensa' ? '🗣️ <b>La prensa</b> empieza a tirar: el cajista compone, y lo compuesto se multiplica…'
      : `🗣️ <b>${n}</b> ${/^(Los|Las) /.test(n) ? 'empiezan' : 'empieza'} a aprenderse en los talleres y en las escuelas…`,
    formadoToast: (n, f) => `📜 <b>${n}</b> ya ${/^(Los|Las) /.test(n) ? 'rinden' : 'rinde'} para siempre en Ámsterdam. <i>${f}</i>`
  };
  if (S.era === 8) return {
    fases: { sin: 'POR CREAR', novedad: 'NOVEDAD', valle: 'JUNTA POLVO', formando: 'EN LAS ESCUELAS', meseta: 'APRENDIDA' },
    comprar: 'Crear', formar: 'Formar maestros',
    casa: 'las escuelas de París',
    valleTxt: 'nadie lo enseña todavía en las escuelas de París. Formar maestros lo arregla.',
    formandoTxt: 'se lee y se comenta en las escuelas, con el libro abierto…',
    docente: 'Maestro',
    nombres: ['Hugo de San Víctor', 'el maestro Guillermo de Champeaux', 'Pedro Lombardo', 'el maestro Juan de Salisbury', 'Ricardo de San Víctor', 'el canciller de Notre-Dame'],   // maestros reales de las escuelas de París en el siglo XII
    te: '🍷 Vino aguado', teToast: '🍷 Vino aguado y pan para los maestros: en el claustro se come callado, mientras alguien lee en voz alta.',
    trimestre: m => `💰 Las rentas de la abadía y el pago de los estudiantes llegan a las escuelas: <span style="white-space:nowrap"><b>${m}</b>&nbsp;${monIco()}.</span>`,
    hito: n => `⭐ ¡Las escuelas de París se nombran de Bolonia a Oxford! Llegan <b>${n} estudiantes</b>.`,
    llega: 'Nace', contratoToast: n => `📜 <b>${n.charAt(0).toUpperCase() + n.slice(1)}</b> abre su escuela en París.`,
    formarToast: n => n === 'La campana y las horas' ? '🗣️ <b>La campana</b> empieza a partir el día: prima, sexta, nona, completas…'
      : `🗣️ <b>${n}</b> ya ${/^(Los|Las) /.test(n) ? 'son' : 'es'} parte de las escuelas de París: los maestros enseñan con el libro abierto…`,   // «el pergamino empieza a leerse» no
    formadoToast: (n, f) => `📜 <b>${n}</b> ya ${/^(Los|Las) /.test(n) ? 'rinden' : 'rinde'} para siempre en París. <i>${f}</i>`
  };
  if (S.era === 7) return {
    fases: { sin: 'POR CREAR', novedad: 'NOVEDAD', valle: 'JUNTA POLVO', formando: 'EN LA ESCUELA', meseta: 'APRENDIDA' },
    comprar: 'Crear', formar: 'Formar maestros',
    casa: 'el calpulli',
    valleTxt: 'nadie lo enseña todavía en las escuelas del calpulli. Formar maestros lo arregla.',
    formandoTxt: 'se enseña en las escuelas del calpulli, de palabra y con el códice…',
    docente: 'Maestro',
    nombres: ['la partera Tlazohtzin', 'el tlamatini Ocelotzin', 'el tlacuilo Xiuhcóatl', 'la sacerdotisa Cihuacóatl', 'el maestro de canto Cuicani', 'el tonalpouhqui Tonatiuh'],   // oficios reales de Tenochtitlan (los nombres, del calendario y de las crónicas)
    te: '🍫 Chocolate', teToast: '🍫 Chocolate espumoso con vainilla para los maestros: cacao batido en agua, la bebida de los señores.',
    trimestre: m => `🛶 Las canoas del tributo llegan al embarcadero: <span style="white-space:nowrap"><b>${m}</b>&nbsp;${monIco()}.</span>`,
    hito: n => `⭐ ¡Tenochtitlan se nombra de mar a mar! Llegan <b>${n} niños</b> a las escuelas.`,
    llega: 'Nace', contratoToast: n => `🌺 <b>${n.charAt(0).toUpperCase() + n.slice(1)}</b> se suma a los maestros del calpulli.`,
    formarToast: n => /^El (telpochcalli|calmécac)/.test(n) ? `🗣️ <b>${n}</b> abre sus puertas: los maestros reciben a los primeros muchachos…`
      : n === 'La palabra antigua' ? '🗣️ <b>La palabra antigua</b> se aprende de memoria: los viejos la dicen y los jóvenes la repiten, frase por frase…'
      : `🗣️ <b>${n}</b> ${/^(Los|Las) /.test(n) ? 'empiezan' : 'empieza'} a enseñarse en las escuelas del calpulli, de palabra y con el códice…`,
    formadoToast: (n, f) => `🌺 <b>${n}</b> ya ${/^(Los|Las) /.test(n) ? 'rinden' : 'rinde'} para siempre en Tenochtitlan. <i>${f}</i>`
  };
  if (S.era === 6) return {
    fases: { sin: 'POR CREAR', novedad: 'NOVEDAD', valle: 'JUNTA POLVO', formando: 'EN LA HALQA', meseta: 'APRENDIDA' },
    comprar: 'Crear', formar: 'Formar maestros',
    casa: 'la Casa de la Sabiduría',
    valleTxt: 'nadie lo enseña todavía en la halqa. Formar maestros lo arregla.',
    formandoTxt: 'se lee en la halqa, se copia en papel y se discute…',
    docente: 'Maestro',
    nombres: ['el escritor al-Jahiz', 'el traductor Thabit ibn Qurra', 'la calígrafa Shuhda', 'el astrónomo al-Farghani', 'el médico al-Razi', 'el filósofo al-Kindi'], // todos de Bagdad o de su órbita: Thabit tradujo a Euclides y a Ptolomeo, al-Razi dirigió el hospital de Bagdad, al-Kindi fue «el filósofo de los árabes»
    te: '🍯 Sorbete', teToast: '🍯 Sorbete de rosas y dátiles para los maestros: de sharab, «bebida», viene «jarabe».',
    trimestre: m => `🌾 El impuesto de la tierra del Sawad llega al tesoro del califa: <span style="white-space:nowrap"><b>${m}</b>&nbsp;${monIco()}.</span>`,
    hito: n => `⭐ ¡Bagdad se nombra de Córdoba a Samarcanda! Llegan <b>${n} estudiantes</b>.`,
    llega: 'Nace', contratoToast: n => `🌙 <b>${n.charAt(0).toUpperCase() + n.slice(1)}</b> se suma a los maestros de la halqa.`,
    // la Casa de la Sabiduría se nombra a sí misma: «empieza a enseñarse en la Casa de la Sabiduría» no
    formarToast: n => n === 'La Casa de la Sabiduría' ? '🗣️ <b>La Casa de la Sabiduría</b> abre sus cofres: se lee en voz alta, se copia en papel…'
      : /^La halqa/.test(n) ? '🗣️ <b>La halqa</b> se forma junto a la columna de la mezquita: el maestro lee, los estudiantes copian y preguntan…'   // la halqa no se enseña «en la halqa»
      : n === 'La madrasa' ? '🗣️ <b>La madrasa</b> abre su patio: maestros con sueldo, estudiantes con techo, y el waqf que lo paga…'
      : n === 'El papel' ? '🗣️ <b>El papel</b> llega a las mesas: los libreros del zoco lo venden por resmas, y copiar cuesta menos que nunca…'   // «el papel se copia en papel» no
      : `🗣️ <b>${n}</b> ${/^(Los|Las) /.test(n) ? 'empiezan' : 'empieza'} a enseñarse en la halqa: se lee, se copia en papel y se discute…`,
    formadoToast: (n, f) => `🌙 <b>${n}</b> ya ${/^(Los|Las) /.test(n) ? 'rinden' : 'rinde'} para siempre en Bagdad. <i>${f}</i>`
  };
  if (S.era === 5) return {
    fases: { sin: 'POR CREAR', novedad: 'NOVEDAD', valle: 'JUNTA POLVO', formando: 'COPIANDO', meseta: 'APRENDIDA' },
    comprar: 'Crear', formar: 'Formar maestros',
    casa: 'el Museo',
    valleTxt: 'nadie usa aún este saber en el Museo. Formar maestros lo arregla.',
    formandoTxt: 'se lee, se copia y se discute en la sala común…',
    docente: 'Maestro',
    nombres: ['el bibliotecario Eratóstenes', 'el poeta Calímaco', 'el médico Herófilo', 'el gramático Aristófanes', 'el geómetra Apolonio', 'el joven Aristarco'], // todos del Museo de verdad: Calímaco hizo los Pínakes, Herófilo abrió cuerpos para estudiarlos, Aristófanes de Bizancio y Aristarco de Samotracia fueron bibliotecarios
    te: '🍲 Comida común', teToast: '🍲 La comida común del Museo: el rey invita, y los sabios discuten con la boca llena.',
    trimestre: m => `🌾 El tributo del grano del Nilo llega al palacio y el rey paga el Museo: <span style="white-space:nowrap"><b>${m}</b>&nbsp;${monIco()}.</span>`,
    hito: n => `⭐ ¡La Biblioteca se nombra en todos los puertos! Llegan <b>${n} estudiantes</b>.`,
    llega: 'Nace', contratoToast: n => `📜 <b>${n.charAt(0).toUpperCase() + n.slice(1)}</b> se suma a los sabios del Museo.`,
    formarToast: n => n === 'El Museo' ? '🗣️ <b>El Museo</b> abre sus salas: se lee, se copia y se discute…'
      : `🗣️ <b>${n}</b> ${/^(Los|Las) /.test(n) ? 'empiezan' : 'empieza'} a enseñarse en el Museo: se lee, se copia y se discute…`,
    formadoToast: (n, f) => `📜 <b>${n}</b> ya ${/^(Los|Las) /.test(n) ? 'rinden' : 'rinde'} para siempre en Alejandría. <i>${f}</i>`
  };
  if (ordEra(S.era) < 11) return {
    fases: { sin: 'POR CREAR', novedad: 'NOVEDAD', valle: 'JUNTA POLVO', formando: 'ENCENDIENDO', meseta: 'APRENDIDA' },
    comprar: 'Crear', formar: 'Encender el saber',
    casa: 'el clan',   // «el círculo» se confundía con el saber «círculo de historias» (QA completo)
    valleTxt: 'nadie sabe aún usarlo en el círculo. Encender el saber lo arregla.',
    formandoTxt: 'el saber prende de guía en guía…',
    docente: 'Guía',
    nombres: ['la Mayor', 'el rastreador Ur', 'la recolectora Mosa', 'el tallador Bren', 'la ceramista Tera', 'el cazador Tor'], // sin tocayos: Naia alfarera, Kel tejedor e Ila recolectora ya existen como fichas
    te: '🌿 Hierbas', teToast: '🌿 Una pausa de hierbas junto al fuego.',
    // OJO: no decir "cambia la estación" aquí. Este ingreso llega cada 60 s y las estaciones del año
    // duran 150 s: el jugador vería "cambia la estación" a destiempo del otoño que tiene delante.
    // El reparto de lo forrajeado es además lo que de verdad hacía un clan: reciprocidad, no trimestre.
    trimestre: m => `🤝 El reparto: lo que todos juntaron suma <span style="white-space:nowrap"><b>${m}</b>&nbsp;${monIco()}.</span>`,
    hito: n => `⭐ ¡El fuego del clan se ve desde lejos! Se suman <b>${n} pequeños</b>.`,
    llega: 'Nace', contratoToast: n => `🔥 <b>${n.charAt(0).toUpperCase() + n.slice(1)}</b> se une a los guías del clan.`,
    formarToast: n => `🗣️ Los mayores acercan <b>${minusNom(n)}</b> al fuego de cada guía…`,
    formadoToast: (n, f) => { const [de, ...r] = deNom(n).split(' '); return `🔥 El saber ${de} <b>${r.join(' ')}</b> ya arde en cada guía: rinde para siempre. <i>${f}</i>`; }
  };
  return {
    fases: { sin: 'SIN COMPRAR', novedad: 'NOVEDAD', valle: 'JUNTA POLVO', formando: 'FORMANDO', meseta: 'APRENDIDA' },
    comprar: 'Comprar', formar: 'Formar docentes',
    casa: 'el aula',
    valleTxt: 'nadie lo integró a la clase. Formar docentes lo arregla.',
    formandoTxt: 'la formación avanza…',
    docente: 'Docente',
    nombres: BALANCE.docente.nombres,
    te: '☕ Té', teToast: '☕ Pausa de té en la sala de profesores.',
    trimestre: m => `🏛️ Fin de trimestre: subvención de <span style="white-space:nowrap"><b>${m}</b>&nbsp;${monIco()}.</span>`,
    hito: n => `⭐ ¡El aula suena en el pueblo! Llegan <b>${n} alumnos</b> nuevos.`,
    llega: 'Llega', contratoToast: n => `👩‍🏫 Se suma <b>${n}</b> al claustro.`,
    formarToast: n => `📚 Comienza la formación docente en <b>${n}</b>.`,
    formadoToast: (n, f) => `🎓 Docentes formados en <b>${n}</b>: ahora sí rinde, para siempre. <i>${f}</i>`
  };
}                                 // el aula anexa agranda el claustro
function unidadesExtra() {
  let u = S.dewey === 2 ? BALANCE.dewey.unidades : 0;                                 // el patio que enseña
  u += diadas();                                                                      // en la orilla, el pequeño ya produce: cuenta como uno más
  u += cercaExtra();                                                                  // la tutoría de las guías que enseñan de cerca
  if (S.freire === 2 && S.tecs[4] && S.tecs[4].fase === 'meseta') u += 3;             // la radio se vuelve diálogo (Sutatenza)
  return u;
}
function transicion() { return S.deweyT > 0 ? 0.9 : 1; }                              // reorganizar el aula cuesta
function kermesseCosto() { return BALANCE.kermesse.costo * (ordEra(S.era) >= 13 ? 4 : 1); }
function kermesseRinde() { return Math.round(BALANCE.kermesse.rinde * (ordEra(S.era) >= 13 ? 4 : 1) * (S.freire === 2 ? 1.5 : 1)); }
/* EL RELOJ DEL MUNDO PARA EL RENDER.
   S.tiempoJuego es la verdad (economía), pero solo late 4 veces por segundo: vive en el setInterval de
   250 ms para sobrevivir en segundo plano. Usarlo DIRECTO para pintar movía el mundo a 4 fps: la luz
   escalonada y, sobre todo, el clan caminando a su sitio en la velada a tirones. Ese era el movimiento
   "estroboscópico". Aquí el reloj avanza cada frame y se re-engancha con suavidad al de verdad, que
   sigue mandando: si se separan mucho (pestaña dormida, carga de partida) salta y se pone al día. */
let tJuegoVis = 0;
/* LA PORTADA ES UNA PAUSA (A2 del QA completo): mientras se lee (al empezar o con «?»), ni la economía ni el mundo
   avanzan; antes el saber subía y los avisos se apilaban debajo de la portada. */
function chipCruce(txt) { // el chip real del cruce («Imprenta», «Hoy», «Atenas»...): el texto lo nombra tal cual se ve en el dock
  const el = typeof document !== 'undefined' && document.getElementById('inv-txt'), n = el ? el.textContent.replace(/^[^\p{L}\p{N}]+/u, '').trim() : '';
  return n ? txt.replace(/\b([Ee])l (reloj|barco|viaje) espera en el dock/, (m, e) => `${e}l chip «${n}» espera en el dock`) : txt;
}
function enPausa() { return typeof visible === 'function' && (visible(document.getElementById('portada')) || visible(document.getElementById('secreto') || document.body) || visible(document.getElementById('catalogo') || document.body) || visible(document.getElementById('traducir') || document.body) || visible(document.getElementById('promesa') || document.body) || visible(document.getElementById('horario') || document.body) || visible(document.getElementById('componer') || document.body) || visible(document.getElementById('mapa') || document.body) || visible(document.getElementById('siembra') || document.body) || visible(document.getElementById('alojar') || document.body) || visible(document.getElementById('palabra') || document.body) || visible(document.getElementById('tortuga') || document.body) || visible(document.getElementById('red') || document.body) || visible(document.getElementById('escuelas') || document.body) || visible(document.getElementById('examen') || document.body) || visible(document.getElementById('retablo') || document.body) || visible(document.getElementById('leccion') || document.body) || visible(document.getElementById('jornada') || document.body) || visible(document.getElementById('pregunta') || document.body)); }
function avanzarRelojVisual(dtAnim) {
  if (enPausa()) return;
  tJuegoVis += dtAnim * warp;
  const desfase = S.tiempoJuego - tJuegoVis;
  /* El salto de aquí era EL TELETRANSPORTE MASIVO (visto jugando, 2026-08-02): cualquier hipo del
     navegador (otra pestaña un momento, un GC, el audio arrancando) separaba los relojes más de 2 s
     y todo el clan se re-colocaba de golpe, porque cada paseo lee tJuegoVis. Ahora los desfases
     medianos se ALCANZAN caminando: el reloj visual corre hasta 3× un instante y se lee como gente
     apurada, no como magia. El enganche seco queda solo para ausencias de verdad (>60 s), donde la
     puesta al día de recuperarAusencia ya cuenta esa historia. */
  if (Math.abs(desfase) > 60) tJuegoVis = S.tiempoJuego;
  else if (Math.abs(desfase) > 0.5) tJuegoVis += Math.sign(desfase) * Math.min(Math.abs(desfase), dtAnim * warp * 2);
  else tJuegoVis += desfase * 0.06;                                // deriva normal: corregir sin que se note
}
function atardece() { const f = ((tJuegoVis % 150) / 150); return epocaConstruida(S.era) && S.fuegoDescubierto && f > 0.12 && f < 0.25; } // la tarde que cae hacia la noche (luzDia baja)
function luzDia() { // nivel de luz en las épocas construidas: 1 = pleno día, 0 = noche cerrada
  if (!epocaConstruida(S.era)) return 1; // la noche vive en las épocas construidas (2026-08-24, c08: antes era una lista blanca a mano, y Sumer se publicó sin noche por olvidarla; el flag vive en ARCO_EPOCAS)
  if (!S.fuegoDescubierto) return 0.32;                           // antes del fuego: crepúsculo frío, sin ciclo
  const CICLO = 150;                                               // 150 s por vuelta completa día→noche→día
  const f = ((tJuegoVis % CICLO) / CICLO) * Math.PI * 2;
  return 0.5 + 0.5 * Math.cos(f);                                  // arranca de día y desciende a la medianoche
}
/* ---------- LAS CUATRO ESTACIONES ----------
   El año del clan: una estación por cada vuelta día→noche→día (150 s), así que el año dura 10 minutos
   y el corte cae SIEMPRE en la medianoche, con el mundo a oscuras: el clan se duerme en una estación y
   amanece en la siguiente, sin costura visible. Es la Época 1 quien las vive: la estepa tiene año, el
   desierto de la Casa de la Vida tiene crecida, y el aula de 1920 tiene trimestres.
   No tocan la economía: no hay inviernos que castiguen ni cosechas que se pierdan (esto es cozy).
   Lo que hacen es enseñar por presencia: el clan que aprende a leer el año es el que después siembra. */
const DUR_ESTACION = 150;
const DUR_ESTACION_SANTI = 100;   // SANTINIKETAN: seis ritu de 100 s (era11-santiniketan-plan)
const ESTACIONES = [
  { n: 'primavera', ico: '🌸', el: 'la', dice: 'la estepa florece',
    pastoA: '#a6c95c', pastoB: '#9bbf54', tierraA: '#c4a878', tierraB: '#bb9f6c', punto: '#a2855c', arena: '#e8d5a4', bordeL: '#79ad4e', bordeR: '#699c42', mata: '#7fa84a',
    silvestre: ['#a6c95c', '#9fc356', '#aecf63', '#a2c558', '#a9cb5f'],
    copaD: '#4a7d33', copaM: '#6aa04a', copaL: '#93c46a', brote: '#f2b8d0', nieve: 0 },
  { n: 'verano', ico: '☀️', el: 'el', dice: 'la hierba se dora al sol',
    pastoA: '#bcbd6d', pastoB: '#b2b465', tierraA: '#c9a36a', tierraB: '#c19a5f', punto: '#a9885c', arena: '#e8d5a4', bordeL: '#6f9c46', bordeR: '#5f8c3e', mata: '#93974e',
    silvestre: ['#bcbd6d', '#b5b665', '#c2c374', '#b9ba6a', '#bfc06f'],
    copaD: '#3f6b2c', copaM: '#5c8c40', copaL: '#7fae59', brote: '#e8d873', nieve: 0 },
  { n: 'otoño', ico: '🍂', el: 'el', dice: 'la hoja cae y se guarda el grano',
    pastoA: '#c2a95c', pastoB: '#b89f53', tierraA: '#bd9459', tierraB: '#b48c52', punto: '#9c7748', arena: '#e0cb98', bordeL: '#a08442', bordeR: '#8f7439', mata: '#a8873f',
    silvestre: ['#c2a95c', '#bba055', '#c9b165', '#b89d52', '#c5ac60'],
    copaD: '#8a5324', copaM: '#c07a2c', copaL: '#dda23f', brote: '#c95f33', nieve: 0 },
  { n: 'invierno', ico: '❄️', el: 'el', dice: 'la noche es larga y el fuego, todo',
    pastoA: '#d6dcd6', pastoB: '#cbd2cd', tierraA: '#c0bcb4', tierraB: '#b6b2ab', punto: '#9a968f', arena: '#e2e7e4', bordeL: '#b9c2bc', bordeR: '#a8b2ac', mata: '#93a08f',
    silvestre: ['#d6dcd6', '#cdd4ce', '#dee4de', '#c8d0ca', '#d9dfd9'],
    copaD: '#5d6b5a', copaM: '#7d8a78', copaL: '#e4eae6', brote: '#ffffff', nieve: 1 }
];
/* EL AÑO DE SUMER (2026-08-04, del ojo del jugador: «las estaciones se fueron de este planeta»).
   Mesopotamia no tiene la estepa: tiene EL RÍO. Su año es la crecida que verdea las riberas y ensancha
   el cauce, el verano que lo reseca todo, la siembra que dora las parcelas, y las lluvias del invierno
   suave (aquí no nieva). Mismo reloj y mismo cruce de medianoche que la Época 1. */
const ESTACIONES_SUMER = [
  { n: 'crecida', ico: '🌊', el: 'la', // n SIN artículo: el toast ya pone `el.n` (el «la la crecida» vivió aquí hasta el 2026-08-24)
    dice: 'el río sube y regala limo',
    bordeL: '#8aa84e', bordeR: '#78963c',
    limo: ['#bcc178', '#b4ba6e', '#c4c982', '#aeb468', '#bfc47c'],
    riberaA: '#c3b980', riberaB: '#b9ae72', campoA: '#a99a5c', campoB: '#9e8f51',
    ribera: '#a9a061', humedo: '#8f9c5e', aguaBaja: '#78a6ae', cauce: '#5d95a6', hondo: '#4d8ba6',
    crecida: 1.22, nieve: 0 },
  { n: 'verano', ico: '☀️', el: 'el', dice: 'el sol aprieta y el barro se agrieta',
    bordeL: '#93a552', bordeR: '#82923f',
    limo: ['#cabf7c', '#c3b872', '#d1c684', '#bdb06a', '#c8bd78'],
    riberaA: '#ccb885', riberaB: '#c2ad77', campoA: '#b49b5f', campoB: '#a98f54',
    ribera: '#b3a065', humedo: '#9c9a66', aguaBaja: '#7aa0a8', cauce: '#5f90a0', hondo: '#4f86a0',
    crecida: 1.0, nieve: 0 },
  { n: 'siembra', ico: '🌾', el: 'la', dice: 'las parcelas se abren y el grano baja a la tierra',
    bordeL: '#9c9a48', bordeR: '#8a8838',
    limo: ['#c9b46a', '#c1ab60', '#d0bc74', '#bba55a', '#c6b168'],
    riberaA: '#c8b07a', riberaB: '#bda56c', campoA: '#a2854a', campoB: '#967a41',
    ribera: '#ae9a5e', humedo: '#98935c', aguaBaja: '#7a9ea4', cauce: '#5f8e9c', hondo: '#4f849c',
    crecida: 0.94, nieve: 0 },
  { n: 'lluvias', ico: '🌧️', el: 'las', dice: 'el cielo riega lo sembrado',
    bordeL: '#84945a', bordeR: '#748448',
    limo: ['#b3b382', '#abab78', '#bbbb8c', '#a5a572', '#b6b686'],
    riberaA: '#b8ab80', riberaB: '#aea173', campoA: '#9c8c58', campoB: '#91814e',
    ribera: '#9f965f', humedo: '#87905c', aguaBaja: '#7099a4', cauce: '#578a9c', hondo: '#48809c',
    crecida: 1.08, nieve: 0 }
];
/* EL AÑO DE EGIPTO SON TRES ESTACIONES, como el año egipcio real: ajet (la crecida que cubre la vega),
   péret (el agua se retira y se siembra el limo) y shemu (el sol dora y se cosecha). Es la primera
   tabla de largo distinto de 4: estacion() y drawClimaEstacion ya toleran cualquier largo. Los campos
   de color (vega, aguas, bordes) los consume la tanda de dibujo de la época; `crecida` ya ensancha.
   Los colores del agua y del limo se separaron el 2026-08-24 (el año «apenas se notaba»): en ajet el
   río baja TURBIO de limo y el barro que cubre es casi negro; al retirarse en péret el agua se aclara
   y deja al descubierto la tierra negra que se siembra; en shemu queda un hilo bajo y transparente
   entre orillas resecas. Antes los tres juegos de aguas se diferenciaban en menos de un 4% de tono. */
const ESTACIONES_EGIPTO = [
  { n: 'crecida (ajet)', ico: '🌊', el: 'la', dice: 'el río cubre la vega y paga en limo',
    bordeL: '#8aa04e', bordeR: '#78903c',
    vega: ['#8fae52', '#86a54a', '#98b75c', '#7f9e45', '#93b256'],
    ribera: '#8f8657', humedo: '#6f7c4a', aguaBaja: '#6f9a9b', cauce: '#537f8d', hondo: '#42707f',
    crecida: 1.35, nieve: 0 },
  { n: 'siembra (péret)', ico: '🌱', el: 'la', dice: 'el agua se retira y el grano baja al limo',
    bordeL: '#98a050', bordeR: '#869040',
    vega: ['#a3ae5e', '#9aa656', '#adb768', '#93a04f', '#a8b263'],
    ribera: '#a89a63', humedo: '#7c7c4e', aguaBaja: '#79a6b4', cauce: '#5b8fa6', hondo: '#487f9c',
    crecida: 0.95, nieve: 0 },
  { n: 'cosecha (shemu)', ico: '🌾', el: 'la', dice: 'el sol aprieta y la vega se dora',
    bordeL: '#a89a4c', bordeR: '#968a3e',
    vega: ['#c2b169', '#b9a860', '#ccba73', '#b09f57', '#c6b56d'],
    ribera: '#c2ae76', humedo: '#a89b62', aguaBaja: '#8bbccb', cauce: '#6aa3b9', hondo: '#528cab',
    crecida: 0.8, nieve: 0 }
];
/* EL AÑO DEL ÁGORA: cuatro estaciones mediterráneas (era4-plan). Primavera de las Dionisias, verano de
   cigarras, otoño de la oliva (el olivar se llena de gente) e invierno de lluvias con la stoa como
   refugio. El campo es el Ática: pasto seco y dorado, no la estepa. `crecida` mueve el Ilisos. */
const ESTACIONES_AGORA = [
  { n: 'primavera', ico: '🌸', el: 'la', dice: 'las Dionisias, y el coro canta y el campo florece',
    bordeL: '#8ea45a', bordeR: '#7c9248',
    campo: ['#b9c07a', '#b0b872', '#c2c884', '#a9b16b', '#bcc27e'], ribera: '#a8a870', humedo: '#8f9a60', aguaBaja: '#7aa6b4', cauce: '#5d95aa', hondo: '#4b88a4',
    crecida: 1.1, nieve: 0 },
  { n: 'verano', ico: '☀️', el: 'el', dice: 'suenan las cigarras, el sol seca el Ática y la palestra busca sombra',
    bordeL: '#a89e52', bordeR: '#968c42',
    campo: ['#cfc07a', '#c6b870', '#d6c884', '#bfb16a', '#cbbd78'], ribera: '#b8aa6c', humedo: '#a29c60', aguaBaja: '#86b0bc', cauce: '#679cb0', hondo: '#558eaa',
    crecida: 0.8, nieve: 0 },
  { n: 'otoño', ico: '🫒', el: 'el', dice: 'la cosecha de la oliva, y el olivar se llena de gente y de cestas',
    bordeL: '#a19555', bordeR: '#8f8445',
    campo: ['#c5b774', '#bcae6a', '#cdbf7e', '#b5a764', '#c1b370'], ribera: '#b0a468', humedo: '#98955e', aguaBaja: '#7ea8b4', cauce: '#6194a8', hondo: '#4f86a2',
    crecida: 0.95, nieve: 0 },
  { n: 'lluvias', ico: '🌧️', el: 'las', dice: 'el cielo moja el Ática y la stoa se llena de conversaciones',
    bordeL: '#87985a', bordeR: '#758648',
    campo: ['#aeb680', '#a6ae78', '#b6be88', '#9fa772', '#aab282'], ribera: '#9c9c68', humedo: '#849260', aguaBaja: '#7099a6', cauce: '#568a9e', hondo: '#46809c',
    crecida: 1.25, nieve: 0 }
];
/* EL AÑO DE ALEJANDRÍA: el mar abierto y el mar cerrado (era5-plan). Primavera, cuando vuelven los barcos; verano, el
   solsticio de la sombra y los vientos etesios; otoño, la flota del grano que zarpa a Roma; invierno, MAR CERRADO: casi
   nadie navegaba (Vegecio, Epitoma IV 39), y la Biblioteca se llenaba de lectores. `campo` es la arena de la ciudad. */
/* EL AÑO DE BAGDAD (era6-plan): la crecida del Tigris en primavera, con el deshielo de las montañas, cuando llegan las
   caravanas; el CALOR del verano, cuando de día la ciudad se esconde, se duerme en las azoteas y las caravanas esperan
   el fresco (es el tiempo de traducir lo juntado); los dátiles del otoño; las lluvias del invierno. `campo` es la tierra
   de la ciudad y de los palmerales. */
const ESTACIONES_BAGDAD = [
  { n: 'primavera', ico: '🌊', el: 'la', dice: 'la crecida del Tigris, con el deshielo de las montañas, y llegan las caravanas',
    bordeL: '#b9ad74', bordeR: '#a79b62', campo: ['#d6c99a', '#cdc090', '#ddd1a4', '#c7ba8a', '#d2c596'], crecida: 1.2, nieve: 0 },
  { n: 'verano', ico: '☀️', el: 'el', dice: 'el calor (de día la ciudad se esconde, se duerme en las azoteas y las caravanas esperan el fresco)',
    bordeL: '#c8b26c', bordeR: '#b6a05c', campo: ['#e6d3a0', '#dfca95', '#ecdaa9', '#d8c38d', '#e2ce9b'], crecida: 0.85, nieve: 0 },
  { n: 'otoño', ico: '🌴', el: 'el', dice: 'los dátiles (el palmeral se cosecha) y vuelven a salir las caravanas',
    bordeL: '#bea869', bordeR: '#ac9658', campo: ['#dbcb96', '#d3c38d', '#e1d2a0', '#cdbd88', '#d7c793'], crecida: 0.95, nieve: 0 },
  { n: 'invierno', ico: '🌧️', el: 'el', dice: 'las lluvias (la halqa se junta bajo techo) y el Tigris empieza a subir',
    bordeL: '#a6a571', bordeR: '#949460', campo: ['#cdc69c', '#c5be94', '#d4cda6', '#bfb88e', '#c9c298'], crecida: 1.05, nieve: 0 }
];
/* EL AÑO DE PARÍS (era8-plan): la primavera del Sena crecido; el verano de la feria del Lendit, donde se compra el
   pergamino; el otoño, cuando empieza el curso (San Remigio); el invierno de nieve y velas largas. */
const ESTACIONES_PARIS = [
  { n: 'primavera', ico: '🌱', el: 'la', dice: 'el Sena crecido y los árboles en flor en los huertos de las abadías',
    bordeL: '#93a868', bordeR: '#819658', campo: ['#a9b97e', '#a1b176', '#b0c086', '#9bab70', '#a6b67b'], crecida: 1.12, nieve: 0 },
  { n: 'verano', ico: '🐑', el: 'el', dice: 'la feria del Lendit (se compra el pergamino) y las cosechas',
    bordeL: '#b0a65e', bordeR: '#9e9450', campo: ['#c2b97c', '#bab174', '#c9c086', '#b4ab6e', '#beb578'], crecida: 0.9, nieve: 0 },
  { n: 'otoño', ico: '🍂', el: 'el', dice: 'el curso empieza el día de San Remigio y vuelven los estudiantes',
    bordeL: '#b0905a', bordeR: '#9e7e4a', campo: ['#bfa572', '#b79d6a', '#c6ad7c', '#b19764', '#bba16e'], crecida: 1.0, nieve: 0 },
  { n: 'invierno', ico: '❄️', el: 'el', dice: 'la nieve (las velas largas, y se lee hasta tarde)',
    bordeL: '#a4a8aa', bordeR: '#92969a', campo: ['#d8dcd8', '#d0d4d0', '#e0e4e0', '#c8ccc8', '#d4d8d4'], crecida: 1.05, nieve: 1 }
];
/* EL AÑO DE ROMA (era14-plan): las Quinquatrias de marzo, la fiesta de Minerva (vacaciones, y el día en que se le pagaba al
   maestro: el minerval); el verano en que los niños descansan (Marcial X, 62: «si los niños están sanos en verano, ya aprenden
   bastante»; las escuelas avanzan más lento); la vendimia de otoño y la vuelta a clases (el pedagogo trae a los niños el doble
   de seguido); las Saturnales de diciembre, con velas y regalos y la escuela cerrada (el ánimo sube). */
const ESTACIONES_ROMA = [
  { n: 'primavera', ico: '🦉', el: 'la', dice: 'las Quinquatrias de marzo, la fiesta de Minerva: los padres le pagan al maestro el minerval',
    bordeL: '#98a86a', bordeR: '#86965a', campo: ['#b4bf86', '#acb77e', '#bbc68e', '#a6b178', '#b0bb82'], crecida: 1.1, nieve: 0 },
  { n: 'verano', ico: '☀️', el: 'el', dice: 'el calor y las vacaciones: «si los niños están sanos en verano, ya aprenden bastante» (Marcial)',
    bordeL: '#b8a864', bordeR: '#a69656', campo: ['#d2c48c', '#cabc84', '#d8cb96', '#c4b67e', '#cec088'], crecida: 0.85, nieve: 0 },
  { n: 'otoño', ico: '🍇', el: 'el', dice: 'la vendimia en las colinas y la vuelta a clases: el pedagogo trae a los niños nuevos',
    bordeL: '#b0925a', bordeR: '#9e804a', campo: ['#c4aa74', '#bca26c', '#cab27e', '#b69c66', '#c0a670'], crecida: 1.0, nieve: 0 },
  { n: 'invierno', ico: '🕯️', el: 'el', dice: 'las Saturnales de diciembre: velas, regalos y la escuela cerrada',
    bordeL: '#94a07a', bordeR: '#828e6a', campo: ['#a8b28c', '#a0aa84', '#b0ba94', '#9aa47e', '#a4ae88'], crecida: 1.25, nieve: 0 }
];
/* EL AÑO DE KAIFENG (era15-plan): el Qingming de la primavera, cuando toda la ciudad sale a barrer las tumbas y vuelve por
   el puente (el día del rollo de Zhang Zeduan), y el examen de la primavera; las barcas del dragón del quinto mes; la luna
   de otoño, cuando las tabernas cuelgan banderas nuevas y venden el vino nuevo (Meng Yuanlao, Dongjing meng Hua lu, 1147);
   y el invierno de la nieve sobre los tejados grises, que termina con el año nuevo y la fiesta de los Faroles: cinco
   noches de linternas en las calles. `crecida` mueve el Bian (bajo en invierno, crecido con las lluvias del verano). */
/* EL AÑO DE FLORENCIA (era16-plan): el año nuevo, que en Florencia empieza el 25 de marzo, el día de la Anunciación (se
   contó así hasta 1750), y el carro que estalla frente al Duomo el Sábado Santo; San Juan, el patrono, el 24 de junio, con
   el palio de los caballos y los fuegos, y el verano en las villas de las colinas; la vendimia del otoño, con el Arno
   crecido por las lluvias; y el Carnaval del invierno, con los carros y los cantos de Lorenzo, y la nieve: en enero de 1494
   Piero de Médici le encargó a Miguel Ángel una estatua de nieve en el patio de su palacio. `crecida` mueve el Arno. */
/* EL AÑO DE YVERDON (era17-plan): la primavera, que el instituto recibía con una caminata a las alturas vecinas (de Guimps,
   Histoire de Pestalozzi, 1874), y las flores del prado, que se cuentan; el verano de los baños en el lago, donde los niños
   aprendían a nadar (Brühlmeier y Kuhlemann, heinrich-pestalozzi.de, de las memorias de Ramsauer), y de las barcas de carga, que
   llevaban el vino de Vaud por el canal de Entreroches (DHS); el otoño de las castañas y la vendimia; y el invierno de la nieve
   en el Jura y, el 12 de enero, el cumpleaños de Pestalozzi, con su discurso a la casa (Dias y Blind, Cahiers Pestalozzi 8,
   2024). `crecida` mueve el lago (el de 1810, 2,5 m más alto que después de 1891). */
/* EL AÑO DE NEW LANARK (era18-plan): sin fechas que no estén firmes (docs/era18-referencias.md): los huertos de detrás de
   las hileras, los días largos del norte, el bosque del desfiladero y el Clyde crecido, y las noches largas del invierno, en
   que el turno empieza a oscuras y el Institute se llena de baile y canto. `crecida` mueve el Clyde */
const ESTACIONES_NEWLANARK = [
  { n: 'primavera', ico: '🌱', el: 'la', dice: 'los huertos de detrás de las hileras, que se siembran, y los más chicos en el patio de la escuela',
    bordeL: '#8aa868', bordeR: '#789658', campo: ['#a8c27e', '#a0ba76', '#b0ca86', '#98b270', '#a4be7a'], crecida: 1.05, nieve: 0 },
  { n: 'verano', ico: '☀️', el: 'el', dice: 'los días largos del norte, la ropa tendida detrás de las hileras y los niños jugando en el patio',
    bordeL: '#9aa862', bordeR: '#889652', campo: ['#b8c282', '#b0ba7a', '#c0ca8a', '#a8b274', '#b4be7e'], crecida: 0.95, nieve: 0 },
  { n: 'otoño', ico: '🍂', el: 'el', dice: 'las hojas del bosque del desfiladero y el Clyde crecido con las lluvias, que baja fuerte por la cascada',
    bordeL: '#a08a56', bordeR: '#8e7848', campo: ['#bca474', '#b49c6c', '#c2ac7e', '#ae9666', '#b8a070'], crecida: 1.1, nieve: 0 },
  { n: 'invierno', ico: '❄️', el: 'el', dice: 'la nieve en la ladera, el turno que empieza a oscuras y las noches largas, con baile y canto en la aldea',
    bordeL: '#949e92', bordeR: '#828c80', campo: ['#c4c8be', '#bcc0b6', '#ccd0c6', '#b4b8ae', '#c0c4ba'], crecida: 1.0, nieve: 0.5 }
];
const ESTACIONES_YVERDON = [
  { n: 'primavera', ico: '🌼', el: 'la', dice: 'el primer día de la primavera, el castillo sale entero a caminar a las alturas vecinas; y las flores del prado, que los niños cuentan',
    bordeL: '#94b46a', bordeR: '#82a25a', campo: ['#b4cc84', '#acc47c', '#bcd48c', '#a4bc76', '#b0c880'], crecida: 1.05, nieve: 0 },
  { n: 'verano', ico: '⛵', el: 'el', dice: 'los baños en el lago, donde los niños del castillo aprenden a nadar, y las barcas de carga en el muelle, con el vino de Vaud',
    bordeL: '#a8b066', bordeR: '#969e56', campo: ['#c4c888', '#bcc080', '#cacf90', '#b6ba7a', '#c0c484'], crecida: 1.0, nieve: 0 },
  { n: 'otoño', ico: '🌰', el: 'el', dice: 'las castañas bajo los árboles de la colina y la vendimia en las viñas de la orilla del lago',
    bordeL: '#a89058', bordeR: '#967e4a', campo: ['#c4aa76', '#bca26e', '#cab280', '#b69c68', '#c0a672'], crecida: 0.95, nieve: 0 },
  { n: 'invierno', ico: '❄️', el: 'el', dice: 'la nieve en el Jura, las lecciones adentro y, el 12 de enero, el cumpleaños de Pestalozzi, con su discurso a toda la casa',
    bordeL: '#9aa494', bordeR: '#889282', campo: ['#c8ccc0', '#c0c4b8', '#d0d4c8', '#b8bcb0', '#c4c8bc'], crecida: 0.95, nieve: 0.5 }
];
const ESTACIONES_FLORENCIA = [
  { n: 'primavera', ico: '🕊️', el: 'la', dice: 'el año nuevo, que en Florencia empieza el 25 de marzo, el día de la Anunciación, y el carro que estalla frente al Duomo el Sábado Santo',
    bordeL: '#98b06a', bordeR: '#869e5a', campo: ['#b8c884', '#b0c07c', '#c0d08c', '#a8b876', '#b4c480'], crecida: 1.0, nieve: 0 },
  { n: 'verano', ico: '🐎', el: 'el', dice: 'San Juan, el patrono, el 24 de junio: el palio de los caballos por las calles y los fuegos sobre el Arno; y los que pueden se van a las villas de las colinas',
    bordeL: '#b0a862', bordeR: '#9e9654', campo: ['#cdc282', '#c5ba7a', '#d3c88c', '#bfb474', '#c9be7e'], crecida: 0.8, nieve: 0 },
  { n: 'otoño', ico: '🍇', el: 'el', dice: 'la vendimia en las colinas, el vino nuevo en las cantinas y el Arno que crece con las lluvias',
    bordeL: '#a8925a', bordeR: '#96804c', campo: ['#c6ae78', '#bea670', '#ccb682', '#b8a06a', '#c2aa74'], crecida: 1.25, nieve: 0 },
  { n: 'invierno', ico: '🎭', el: 'el', dice: 'el Carnaval, con sus carros y los cantos de Lorenzo por las calles; y la nieve: en enero de 1494, Miguel Ángel hizo una estatua de nieve en el patio de los Médici',
    bordeL: '#9aa48e', bordeR: '#88927c', campo: ['#c4c8b8', '#bcc0b0', '#ccd0c0', '#b4b8a8', '#c0c4b4'], crecida: 1.05, nieve: 0.35 }
];
const ESTACIONES_KAIFENG = [
  { n: 'primavera', ico: '🌿', el: 'la', dice: 'el Qingming: la ciudad sale a barrer las tumbas y vuelve por el puente con ramas de sauce; y el examen de la primavera',
    bordeL: '#9aae6c', bordeR: '#889c5c', campo: ['#bcc488', '#b4bc80', '#c3cb90', '#adb57a', '#b8c084'], crecida: 1.0, nieve: 0 },
  { n: 'verano', ico: '🐉', el: 'el', dice: 'las barcas del dragón del quinto mes: tambores y remos sobre el río, y el calor húmedo del Bian crecido',
    bordeL: '#a4ac62', bordeR: '#929a54', campo: ['#c4c482', '#bcbc7a', '#cbcb8c', '#b6b674', '#c0c07e'], crecida: 1.2, nieve: 0 },
  { n: 'otoño', ico: '🌕', el: 'el', dice: 'la luna de otoño: las tabernas cuelgan banderas nuevas, venden el vino nuevo y la ciudad sube a mirarla',
    bordeL: '#b29a5e', bordeR: '#a0884e', campo: ['#cdb57e', '#c5ad76', '#d3bc88', '#bfa770', '#c9b17a'], crecida: 1.0, nieve: 0 },
  { n: 'invierno', ico: '🏮', el: 'el', dice: 'la nieve sobre los tejados grises y, con el año nuevo, la fiesta de los Faroles: cinco noches de linternas en la calle',
    bordeL: '#a4a8ac', bordeR: '#92969c', campo: ['#d8dad6', '#d0d2ce', '#e0e2de', '#c8cac6', '#d4d6d2'], crecida: 0.8, nieve: 0.8 }
];
/* EL AÑO DE PARÍS (era10-plan; licencia declarada: el año de cuatro estaciones es el clima del lugar, no el calendario de mayo
   a noviembre de 1889, y los pabellones siguen en pie todo el año): los castaños del Campo de Marte; las banderas del 14 de
   julio; las hojas en el Sena; la niebla en el río y la escarcha en la torre. `crecida` mueve el Sena */
/* EL AÑO DEL ÁSHRAM (era11-santiniketan-plan): las seis estaciones bengalíes (ritu) de 100 s cada una, para que el año siga
   durando 600 s (estacionCruda). Las lluvias son la estación de plantar; el frío trae la Poush Mela; la primavera, las telas
   amarillas. La tierra es roja (laterita): el campo base va de rojo a verde según las lluvias. */
/* EL AÑO DE CONWY (era12-plan): cuatro estaciones, el otoño de la llegada, el invierno frío, la primavera en el estuario y el
   verano en los campos. La noche es el oscurecimiento (lo dibuja el 3D: ninguna ventana encendida) */
/* EL AÑO DEL SERTÓN (era13-plan): la seca (la caatinga gris, el açude bajo), las primeras lluvias, el invierno (que en el
   sertón es la estación de las lluvias: la caatinga verde de golpe) y San Juan (la cosecha del maíz y las fogatas) */
/* EL AÑO DE MONTEVIDEO (era20-plan): las cuatro estaciones del hemisferio sur; el verano en la rambla, el otoño del cierre de 2020,
   el invierno con el viento del sur, la primavera con los jacarandás */
const ESTACIONES_MVD = [
  { n: 'verano', ico: '☀️', el: 'el', dice: 'la rambla llena de gente al atardecer, y el río color de león',
    bordeL: '#9aa462', bordeR: '#889256', campo: ['#a8b47a', '#a0ac72', '#afbb82', '#9aa66c', '#a4b076'], crecida: 1.0, nieve: 0 },
  { n: 'otoño', ico: '🍂', el: 'el', dice: 'las hojas de los plátanos en las veredas y la escuela que abre en marzo',
    bordeL: '#a2885a', bordeR: '#90784e', campo: ['#b2a070', '#aa9868', '#b9a778', '#a49262', '#ae9c6c'], crecida: 1.0, nieve: 0 },
  { n: 'invierno', ico: '🌬️', el: 'el', dice: 'el viento del sur en la rambla y las ventanas encendidas en azul desde temprano',
    bordeL: '#8e968e', bordeR: '#7c847c', campo: ['#a0aa98', '#98a290', '#a8b2a0', '#929c8a', '#9ca694'], crecida: 1.1, nieve: 0 },
  { n: 'primavera', ico: '🌸', el: 'la', dice: 'los jacarandás en flor sobre las veredas del barrio',
    bordeL: '#7e9a62', bordeR: '#6e8a56', campo: ['#94ae76', '#8ca66e', '#9bb57e', '#86a068', '#90aa72'], crecida: 1.0, nieve: 0 }
];
/* EL AÑO DE CAMBRIDGE (era19-plan): el otoño con las hojas rojas a orillas del Charles, el invierno con nieve en el patio
   Killian, la primavera con los botes de vela, el verano con los niños del curso de vacaciones */
const ESTACIONES_MIT = [
  { n: 'primavera', ico: '⛵', el: 'la', dice: 'los botes de vela en el Charles y los magnolios de la avenida',
    bordeL: '#7e9a62', bordeR: '#6e8a56', campo: ['#94ae76', '#8ca66e', '#9bb57e', '#86a068', '#90aa72'], crecida: 1.05, nieve: 0 },
  { n: 'verano', ico: '☀️', el: 'el', dice: 'los niños del curso de vacaciones con su tortuga en el césped del patio Killian',
    bordeL: '#8aa25e', bordeR: '#7a9252', campo: ['#a0b874', '#98b06c', '#a7bf7c', '#92aa66', '#9cb470'], crecida: 0.95, nieve: 0 },
  { n: 'otoño', ico: '🍁', el: 'el', dice: 'las hojas rojas de los arces a orillas del Charles, y el curso que empieza',
    bordeL: '#a2885a', bordeR: '#90784e', campo: ['#b69e6e', '#ae9666', '#bda576', '#a89060', '#b29a6a'], crecida: 1.0, nieve: 0 },
  { n: 'invierno', ico: '❄️', el: 'el', dice: 'la nieve en el patio Killian, el río helado en los bordes y las ventanas encendidas hasta tarde',
    bordeL: '#949c9c', bordeR: '#828a8a', campo: ['#b8c0c0', '#b0b8b8', '#c0c8c8', '#a8b0b0', '#b4bcbc'], crecida: 1.0, nieve: 0.5 }
];
const ESTACIONES_ANGICOS = [
  { n: 'seca', ico: '☀️', el: 'la', dice: 'la caatinga gris, el açude bajo y el polvo rojo del camino de Natal',
    bordeL: '#b0966a', bordeR: '#9c845c', campo: ['#c2aa7e', '#baa276', '#c9b186', '#b49c70', '#bea67a'], crecida: 0.8, nieve: 0 },
  { n: 'primeras lluvias', ico: '⛈️', el: 'las', dice: 'la trovoada: los truenos sobre el Cabugi y la primera agua en el açude',
    bordeL: '#9a9a6a', bordeR: '#88885c', campo: ['#acac7e', '#a4a476', '#b3b386', '#9e9e70', '#a8a87a'], crecida: 1.0, nieve: 0 },
  { n: 'invierno', ico: '🌧️', el: 'el', dice: 'el invierno del sertón, que es la estación de las lluvias: la caatinga verde de golpe',
    bordeL: '#7e9a5a', bordeR: '#6e8a4e', campo: ['#94ae6e', '#8ca666', '#9bb576', '#86a060', '#90aa6a'], crecida: 1.2, nieve: 0 },
  { n: 'San Juan', ico: '🔥', el: '', dice: 'la cosecha del maíz y las fogatas de junio en las puertas de las casas',
    bordeL: '#a2a062', bordeR: '#908e56', campo: ['#b6b27a', '#aeaa72', '#bdb982', '#a8a46c', '#b2ae76'], crecida: 1.05, nieve: 0 }
];
const ESTACIONES_CONWY = [
  { n: 'primavera', ico: '🌱', el: 'la', dice: 'las barcas de pesca vuelven al estuario y en las huertas se siembra para la victoria',
    bordeL: '#7e9a62', bordeR: '#6e8a56', campo: ['#94ae76', '#8ca66e', '#9bb57e', '#86a068', '#90aa72'], crecida: 1.05, nieve: 0 },
  { n: 'verano', ico: '🌾', el: 'el', dice: 'el trigo y las papas en las laderas, y las muchachas del Ejército de la Tierra en el tractor',
    bordeL: '#9aa462', bordeR: '#889256', campo: ['#b0b87a', '#a8b072', '#b7bf82', '#a2aa6c', '#acb476'], crecida: 0.95, nieve: 0 },
  { n: 'otoño', ico: '🍂', el: 'el', dice: 'el otoño de la llegada: el tren sale del puente tubular y los niños bajan con su etiqueta',
    bordeL: '#9a8a5a', bordeR: '#887a4e', campo: ['#ae9e6e', '#a69666', '#b5a576', '#a09060', '#aa9a6a'], crecida: 1.1, nieve: 0 },
  { n: 'invierno', ico: '❄️', el: 'el', dice: 'el viento del estuario, la escarcha en la muralla y, de noche, ni una ventana encendida',
    bordeL: '#8e968e', bordeR: '#7c847c', campo: ['#a8b0a8', '#a0a8a0', '#b0b8b0', '#98a098', '#a4aca4'], crecida: 1.0, nieve: 0.35 }
];
const ESTACIONES_SANTI = [
  { n: 'calor', ico: '☀️', el: 'el', dice: 'el viento caliente sobre la tierra roja, y los niños buscando la sombra de los chhatim',
    bordeL: '#b8764a', bordeR: '#a4663e', campo: ['#c8865a', '#c07e52', '#cf8e62', '#ba784c', '#c48256'], crecida: 0.8, nieve: 0 },
  { n: 'lluvias', ico: '🌧️', el: 'las', dice: 'el monzón: la khoai se pone verde, el estanque se llena y lo que se planta prende solo',
    bordeL: '#7e9a5a', bordeR: '#6e8a4e', campo: ['#94ae6e', '#8ca666', '#9bb576', '#86a060', '#90aa6a'], crecida: 1.25, nieve: 0 },
  { n: 'otoño', ico: '🪷', el: 'el', dice: 'las flores blancas del kash en la orilla, las nubes livianas y la cosecha del arroz',
    bordeL: '#98a466', bordeR: '#86925a', campo: ['#aab47a', '#a2ac72', '#b1bb82', '#9ca66c', '#a6b076'], crecida: 1.1, nieve: 0 },
  { n: 'rocío', ico: '💧', el: 'el', dice: 'el rocío de la mañana en las hojas y el arroz maduro en los campos de la aldea',
    bordeL: '#a89c62', bordeR: '#968a56', campo: ['#bcae76', '#b4a66e', '#c3b57e', '#aea068', '#b8aa72'], crecida: 1.0, nieve: 0 },
  { n: 'frío', ico: '🎪', el: 'el', dice: 'las mañanas frescas, los chales, y la feria de Poush con los cantores de la aldea',
    bordeL: '#a8865a', bordeR: '#96764e', campo: ['#bc9a6e', '#b49266', '#c3a276', '#ae8c60', '#b8966a'], crecida: 0.9, nieve: 0 },
  { n: 'primavera', ico: '💛', el: 'la', dice: 'las flores rojas del palash y las telas amarillas de la fiesta de la primavera',
    bordeL: '#b48a52', bordeR: '#a27a46', campo: ['#c49c62', '#bc945a', '#cba46a', '#b68e54', '#c0985e'], crecida: 0.85, nieve: 0 }
];
const ESTACIONES_EXPO = [
  { n: 'primavera', ico: '🌰', el: 'la', dice: 'los castaños en flor del Campo de Marte y los paseantes que vienen a ver la Exposición',
    bordeL: '#90aa6a', bordeR: '#7e985a', campo: ['#a6c07e', '#9eb876', '#adc786', '#98b270', '#a2bc7a'], crecida: 1.05, nieve: 0 },
  { n: 'verano', ico: '🇫🇷', el: 'el', dice: 'las banderas del 14 de julio en los pabellones y en la torre, y las noches largas junto al río',
    bordeL: '#a8ac62', bordeR: '#969a54', campo: ['#bcc282', '#b4ba7a', '#c3c98a', '#aeb474', '#b8be7e'], crecida: 0.9, nieve: 0 },
  { n: 'otoño', ico: '🍂', el: 'el', dice: 'las hojas de los castaños que caen al Sena y se van río abajo, hacia el puente de Iéna',
    bordeL: '#a88e58', bordeR: '#967c4a', campo: ['#bea676', '#b69e6e', '#c4ae80', '#b09868', '#baa272'], crecida: 1.1, nieve: 0 },
  { n: 'invierno', ico: '🌫️', el: 'el', dice: 'la niebla sobre el río y la escarcha en el hierro de la torre',
    bordeL: '#949c96', bordeR: '#828a84', campo: ['#b8beb6', '#b0b6ae', '#c0c6be', '#a8aea6', '#b4bab2'], crecida: 1.0, nieve: 0.25 }
];
/* EL AÑO DE ÁMSTERDAM (era9-plan): los tulipanes y la feria del libro de Fráncfort; los barcos de las Indias en el IJ; el
   arenque y las tormentas; el hielo, cuando los canales se congelan y se patina. `hielo` congela el agua en el 3D. */
const ESTACIONES_AMSTERDAM = [
  { n: 'primavera', ico: '🌷', el: 'la', dice: 'los tulipanes y la feria del libro de Fráncfort, adonde van los impresores',
    bordeL: '#8aa868', bordeR: '#789658', campo: ['#9fbe74', '#97b66c', '#a6c47c', '#91b066', '#9cba70'], crecida: 1.05, nieve: 0 },
  { n: 'verano', ico: '⛵', el: 'el', dice: 'los barcos de las Indias en el IJ, cargados de especias y de noticias',
    bordeL: '#a4ae5e', bordeR: '#929c50', campo: ['#b8c07a', '#b0b872', '#bfc784', '#aab26c', '#b4bc76'], crecida: 0.95, nieve: 0 },
  { n: 'otoño', ico: '🐟', el: 'el', dice: 'el arenque y las tormentas del mar del Norte',
    bordeL: '#a89060', bordeR: '#967e50', campo: ['#b4a272', '#ac9a6a', '#bba97c', '#a69464', '#b09e6e'], crecida: 1.08, nieve: 0 },
  { n: 'invierno', ico: '⛸️', el: 'el', dice: 'los canales helados: se patina, y las prensas siguen',
    bordeL: '#a4a8ac', bordeR: '#92969c', campo: ['#d8dcdc', '#d0d4d4', '#e0e4e4', '#c8cccc', '#d4d8d8'], crecida: 1.0, nieve: 0.7, hielo: 1 }
];
/* EL AÑO DE TENOCHTITLAN (era7-plan): la seca y fresca, con el cielo limpio y los volcanes nevados; la seca y cálida, cuando
   el lago baja; las lluvias, cuando las chinampas verdean y el lago sube; y la cosecha del maíz, con sus fiestas. `campo`
   es la tierra de la isla y de las orillas; `crecida` mueve el nivel del lago. */
const ESTACIONES_TENOCHTITLAN = [
  { n: 'seca fresca', ico: '🌋', el: 'la', dice: 'el cielo limpio y los volcanes nevados, y las canoas cruzan el lago en calma',
    bordeL: '#a8a26c', bordeR: '#96905a', campo: ['#c9c08e', '#c1b885', '#d0c798', '#bbb27f', '#c5bc8a'], crecida: 1.0, nieve: 0 },
  { n: 'seca cálida', ico: '☀️', el: 'la', dice: 'el calor (el lago baja y asoman las orillas)',
    bordeL: '#b9a764', bordeR: '#a79554', campo: ['#d6c58f', '#cebd86', '#ddcd99', '#c8b77f', '#d2c18b'], crecida: 0.88, nieve: 0 },
  { n: 'lluvias', ico: '🌧️', el: 'las', dice: 'las lluvias (las chinampas verdean y el lago sube)',
    bordeL: '#8fa765', bordeR: '#7d9555', campo: ['#a9bd84', '#a1b57c', '#b0c48c', '#9bae76', '#a6ba81'], crecida: 1.12, nieve: 0 },
  { n: 'cosecha', ico: '🌽', el: 'la', dice: 'el maíz (se cosecha la milpa y hay fiesta en los barrios)',
    bordeL: '#b5a467', bordeR: '#a39257', campo: ['#cfc08a', '#c7b882', '#d6c794', '#c1b27c', '#cbbc86'], crecida: 1.05, nieve: 0 }
];
const ESTACIONES_ALEJANDRIA = [
  { n: 'primavera', ico: '⛵', el: 'la', dice: 'se abre el mar y vuelven los barcos con su carga',
    bordeL: '#b8a868', bordeR: '#a69656', campo: ['#d9cc98', '#d1c48f', '#e0d4a2', '#cbbd88', '#d5c894'], crecida: 1, nieve: 0 },
  { n: 'verano', ico: '☀️', el: 'el', dice: 'el solsticio y los vientos etesios; al mediodía, la vara casi no da sombra',
    bordeL: '#c4b06a', bordeR: '#b29e5a', campo: ['#e3d3a0', '#dccb96', '#e9daa9', '#d5c48e', '#dfcf9c'], crecida: 0.9, nieve: 0 },
  { n: 'otoño', ico: '🌾', el: 'el', dice: 'la flota del grano zarpa hacia Roma con el trigo del Nilo',
    bordeL: '#bba766', bordeR: '#a99556', campo: ['#dccd98', '#d4c58f', '#e2d4a2', '#cec08a', '#d8ca95'], crecida: 1, nieve: 0 },
  { n: 'invierno', ico: '⚓', el: 'el', dice: 'el mar se cierra, no navega nadie y la Biblioteca se llena de lectores',
    bordeL: '#a4a46e', bordeR: '#92925e', campo: ['#cfc79a', '#c7bf92', '#d6cea4', '#c1b98c', '#cbc396'], crecida: 1.15, nieve: 0 }
];
function campoHoy() { // los cinco tonos del campo del Ática, vestidos del año (hermano de vegaHoy)
  const e = estacion();
  if (!e.campo) return ['#c5b774', '#bcae6a', '#cdbf7e', '#b5a764', '#c1b370'];
  return e.campo.map((c, i) => e.k > 0 ? lerpHex(c, e.sig.campo[i], e.k) : c);
}
function estacionCruda() { // índice fraccionario continuo: 0 = medianoche que estrena primavera
  // A6 del QA completo: en la Época 1 el año empieza con el fuego. Antes la primavera duraba segundos tras encenderlo
  // (el año corría desde el arranque); S.anoFase lo corre de a años enteros de estación, así el corte sigue cayendo a
  // medianoche, y el tramo entre el fuego y esa medianoche también es primavera (estacion() lo lee como 0)
  const base = S && S.era === 1 ? (S.anoFase || 0) : S && S.era === 12 ? (S.eraT0 || 0) - 232.5 : 0;   // CONWY: la época empieza en su otoño, el de 1939 (2,05: recién empezado), sea cual sea el reloj general
  const D = S && S.era === 11 ? DUR_ESTACION_SANTI : DUR_ESTACION;   // el año del áshram tiene seis estaciones de 100 s: el año sigue durando 600 s
  return Math.max(0, (tJuegoVis - base + D / 2) / D);
}
function estacion() { // la estación de AHORA, con la mezcla hacia la siguiente ya resuelta
  const conAno = S && S.fuegoDescubierto && epocaConstruida(S.era); // el año vive en las épocas construidas (el flag, en ARCO_EPOCAS)
  if (!conAno) return { ...ESTACIONES[1], i: 1, f: 0.5, k: 0 }; // sin ciclo aún: verano quieto (y !S: el timer de nitidez puede disparar en plena recarga)
  const TAB = S.era === 20 ? ESTACIONES_MVD : S.era === 19 ? ESTACIONES_MIT : S.era === 13 ? ESTACIONES_ANGICOS : S.era === 12 ? ESTACIONES_CONWY : S.era === 11 ? ESTACIONES_SANTI : S.era === 18 ? ESTACIONES_NEWLANARK : S.era === 17 ? ESTACIONES_YVERDON : S.era === 16 ? ESTACIONES_FLORENCIA : S.era === 15 ? ESTACIONES_KAIFENG : S.era === 14 ? ESTACIONES_ROMA : S.era === 10 ? ESTACIONES_EXPO : S.era === 9 ? ESTACIONES_AMSTERDAM : S.era === 8 ? ESTACIONES_PARIS : S.era === 7 ? ESTACIONES_TENOCHTITLAN : S.era === 6 ? ESTACIONES_BAGDAD : S.era === 5 ? ESTACIONES_ALEJANDRIA : S.era === 4 ? ESTACIONES_AGORA : S.era === 3 ? ESTACIONES_EGIPTO : S.era === 2 ? ESTACIONES_SUMER : ESTACIONES;
  const N = TAB.length; // el año egipcio tiene TRES estaciones: nada aquí asume cuatro (2026-08-24)
  const u = estacionCruda(), i = ((Math.floor(u) % N) + N) % N, f = u - Math.floor(u);
  const k = f > 0.85 ? (f - 0.85) / 0.15 : 0;                     // el cruce vive en la última noche
  return { ...TAB[i], i, f, k, sig: TAB[(i + 1) % N] };
}
function limoHoy() { // los cinco tonos del limo de Sumer, vestidos del año (hermano de silvestreHoy)
  const e = estacion();
  return e.limo.map((c, i) => e.k > 0 ? lerpHex(c, e.sig.limo[i], e.k) : c);
}
function crecidaHoy() { // cuánto ensancha el año al río (numérico, mezclado en el cruce)
  const e = estacion();
  return e.k > 0 ? e.crecida + (e.sig.crecida - e.crecida) * e.k : (e.crecida || 1);
}
function vegaHoy() { // los cinco tonos de la vega del Nilo, vestidos del año (hermano de limoHoy)
  const e = estacion();
  if (!e.vega) return ['#b7c65f', '#acc53f', '#b7c65f', '#acc53f', '#b0c352']; // sin año aún (pre-fuego): la vega fija de siempre
  return e.vega.map((c, i) => e.k > 0 ? lerpHex(c, e.sig.vega[i], e.k) : c);
}
function colorEstacion(clave) { // el color de esa clave, ya mezclado con el de la estación que entra
  const e = estacion();
  return e.k > 0 ? lerpHex(e[clave], e.sig[clave], e.k) : e[clave];
}
function silvestreHoy() { // los cinco tonos de la estepa, que es como se pinta el suelo de la Época 1
  const e = estacion();
  return e.silvestre.map((c, i) => e.k > 0 ? lerpHex(c, e.sig.silvestre[i], e.k) : c);
}
/* El suelo vive en un canvas pre-renderizado (renderTerrain), así que no basta con cambiar el color:
   hay que volver a pintarlo. Se repinta por PASOS durante el cruce, no de golpe, para que el pasto vaya
   virando en vez de dar un salto; y como el cruce cae en plena noche, casi no se ve trabajar. */
let estacionPintada = -99, avisoEstacion = -1;
function vigilarEstacion(dtAnim) {
  if (!S || !S.fuegoDescubierto || !epocaConstruida(S.era)) return;
  const e = estacion(), paso = e.i + Math.round(e.k * 6) / 6;      // 6 escalones de mezcla por cruce
  if (Math.abs(paso - estacionPintada) > 0.001) { estacionPintada = paso; renderTerrain(); }
  if (e.i !== avisoEstacion) {                                     // el año gira: se dice una vez, sin interrumpir
    const primera = avisoEstacion === -1;
    avisoEstacion = e.i;
    if (!primera) toast(`${e.ico} <b>${/s$/.test(e.el) ? "Llegan" : "Llega"} ${e.el} ${e.n}:</b> ${e.dice.replace(/:\s/g, ", ")}.`, 7000);
  }
  if (S.era === 5 && S.tecs[43] && S.tecs[43].fase === 'meseta' && e.i === 1 && S.sombraAno !== anoAl()) {   // la sombra de la vara: una vez por verano, ~38 s de juego al mediodía; se avisa antes y al abrirse
    if (S.sombraAvisoAno !== anoAl()) { S.sombraAvisoAno = anoAl(); toast('🌞 <b>Se acerca el solsticio.</b> Al mediodía de este verano la vara de Eratóstenes marca la sombra que mide la Tierra: dura poco, y solo una vez al año. Quédate cerca de la vara.', 9000); }
    else if (sombraDisponible() && S.sombraAbiertaAno !== anoAl()) { S.sombraAbiertaAno = anoAl(); toast('🌞 <b>¡Es mediodía!</b> Toca la vara ahora y mide la sombra: la ventana se cierra en unos segundos.', 8000); }
  }
}
/* Lo que trae el aire en cada estación. Va en coordenadas de PANTALLA, como las nubes y las motas: es
   clima, no un objeto del diorama. Determinista a partir del índice, sin arrays que mantener. */
const CLIMA = [
  { n: 24, vel: 22, der: 20, r: 2.7, giro: 2.4, forma: 'petalo', cols: ['#f7c6da', '#f2b0c8', '#ffe1ec'] }, // pétalos que arrastra el viento
  { n: 12, vel: 10, der: 30, r: 1.6, giro: 1.0, forma: 'petalo', cols: ['#f4e9a8', '#efe08c', '#fff6c9'] }, // vilanos y polen del calor
  { n: 28, vel: 32, der: 24, r: 3.1, giro: 3.4, forma: 'petalo', cols: ['#d08a34', '#c2662c', '#e0a94a'] }, // la hoja que cae
  { n: 52, vel: 26, der: 11, r: 2.2, giro: 0.5, forma: 'dot',    cols: ['#ffffff', '#eef6f8', '#dceaf0'] }  // nieve
];
const CLIMA_SUMER = [
  { n: 14, vel: 14, der: 16, r: 2.0, giro: 0.8, forma: 'dot',    cols: ['#bcd8de', '#a9cdd6', '#d6ebee'] }, // la espuma que arrastra la crecida
  { n: 10, vel: 9,  der: 34, r: 1.5, giro: 1.0, forma: 'petalo', cols: ['#e8d59a', '#dfc987', '#f2e4b0'] }, // el polvo caliente
  { n: 20, vel: 26, der: 22, r: 2.6, giro: 2.8, forma: 'petalo', cols: ['#d8b95c', '#c9a94a', '#e5cb74'] }, // la paja de la siembra al viento
  { n: 60, vel: 130, der: 6, r: 1.0, giro: 0,   forma: 'lluvia', cols: ['#c2d6e0', '#b0c8d6'] }             // la llovizna del invierno suave
];
const CLIMA_EGIPTO = [ // tres, como su año
  { n: 12, vel: 13, der: 14, r: 1.9, giro: 0.7, forma: 'dot',    cols: ['#bcd8de', '#a9cdd6', '#d6ebee'] }, // la espuma de la crecida
  { n: 14, vel: 18, der: 24, r: 2.2, giro: 2.2, forma: 'petalo', cols: ['#d8c25c', '#c9b34a', '#e5d274'] }, // la paja de la siembra
  { n: 10, vel: 9,  der: 40, r: 1.5, giro: 1.0, forma: 'petalo', cols: ['#e8d59a', '#dfc987', '#f2e4b0'] }  // el polvo caliente de shemu
];
const CLIMA_AGORA = [ // cuatro, como su año
  { n: 14, vel: 15, der: 26, r: 2.2, giro: 2.4, forma: 'petalo', cols: ['#f2d3e0', '#e9c0d2', '#f7e0ea'] }, // los pétalos de las Dionisias
  { n: 8,  vel: 8,  der: 40, r: 1.4, giro: 1.0, forma: 'petalo', cols: ['#e8d59a', '#dfc987', '#f2e4b0'] }, // el polvo seco del verano
  { n: 12, vel: 16, der: 30, r: 2.0, giro: 2.0, forma: 'petalo', cols: ['#9fae86', '#8a9a70', '#b3c09a'] }, // las hojas del olivo, plateadas
  { n: 40, vel: 60, der: 6,  r: 1.2, giro: 0,   forma: 'lluvia', cols: ['#9fb8c8', '#8aa8bc'] }             // la lluvia del invierno ático
];
const CLIMA_BAGDAD = [ // cuatro, como su año
  { n: 10, vel: 12, der: 30, r: 1.8, giro: 0.8, forma: 'dot',    cols: ['#fbf3e4', '#f4e8d2', '#fffaf0'] }, // el azahar de los huertos junto al Tigris
  { n: 9,  vel: 8,  der: 46, r: 1.4, giro: 1.0, forma: 'petalo', cols: ['#e6d098', '#dcc486', '#f0deae'] }, // el polvo del verano, que levanta el viento del desierto
  { n: 11, vel: 16, der: 32, r: 2.0, giro: 2.0, forma: 'petalo', cols: ['#b98a4a', '#a8783c', '#c99c5c'] }, // las fibras de las palmeras que se cosechan
  { n: 42, vel: 62, der: 8,  r: 1.2, giro: 0,   forma: 'lluvia', cols: ['#a9bccb', '#93adbf'] }             // la lluvia del invierno
];
const CLIMA_PARIS = [ // cuatro, como su año
  { n: 10, vel: 12, der: 30, r: 1.8, giro: 0.8, forma: 'petalo', cols: ['#f6e8ee', '#f0dce6', '#fff4f8'] }, // los pétalos de los frutales de las abadías
  { n: 8,  vel: 8,  der: 40, r: 1.4, giro: 1.0, forma: 'dot',    cols: ['#e8dcb0', '#dcd0a0', '#f0e6c0'] }, // el polvo de la feria
  { n: 12, vel: 14, der: 34, r: 2.0, giro: 2.0, forma: 'petalo', cols: ['#c8803a', '#b06a2a', '#d89a4a'] }, // las hojas de los tilos
  { n: 40, vel: 18, der: 22, r: 2.2, giro: 0.4, forma: 'dot',    cols: ['#ffffff', '#f2f6f8'] }            // la nieve (cae redonda)
];
const CLIMA_ROMA = [ // cuatro, como su año
  { n: 10, vel: 12, der: 30, r: 1.8, giro: 0.8, forma: 'petalo', cols: ['#f6e6ec', '#f0d8e2', '#fff4f6'] }, // los pétalos de los almendros del Palatino
  { n: 8,  vel: 8,  der: 42, r: 1.4, giro: 1.0, forma: 'dot',    cols: ['#e8dcb4', '#dccfa2', '#f0e6c4'] }, // el polvo del verano en el Foro
  { n: 12, vel: 14, der: 32, r: 2.0, giro: 2.0, forma: 'petalo', cols: ['#a8642a', '#b8782e', '#8e5a2a'] }, // las hojas de la vid de la vendimia
  { n: 38, vel: 60, der: 8,  r: 1.2, giro: 0,   forma: 'lluvia', cols: ['#a9bccb', '#93adbf'] }             // la lluvia del invierno, que sube el Tíber
];
const CLIMA_NEWLANARK = [ // cuatro, como su año (los mismos de siempre: no son sonidos, son lo que cae)
  { n: 10, vel: 12, der: 30, r: 1.8, giro: 1.2, forma: 'petalo', cols: ['#f6eef2', '#ecdfe6', '#fffafc'] }, // los pétalos de los frutales de los huertos
  { n: 30, vel: 50, der: 10, r: 1.1, giro: 0,   forma: 'lluvia', cols: ['#a9bccb', '#93adbf'] },             // la llovizna del verano escocés
  { n: 12, vel: 14, der: 32, r: 2.0, giro: 2.0, forma: 'petalo', cols: ['#a8642a', '#b8782e', '#8e5a2a'] }, // las hojas del bosque del desfiladero
  { n: 36, vel: 16, der: 22, r: 2.0, giro: 0.4, forma: 'dot',    cols: ['#ffffff', '#f2f6f8'] }             // la nieve de la ladera
];
const CLIMA_YVERDON = [ // cuatro, como su año (los mismos que Florencia y Roma: no son sonidos, son lo que cae)
  { n: 12, vel: 12, der: 30, r: 1.8, giro: 1.2, forma: 'petalo', cols: ['#f6eef2', '#ecdfe6', '#fffafc'] }, // los pétalos de los cerezos de los huertos
  { n: 8,  vel: 8,  der: 40, r: 1.4, giro: 1.0, forma: 'dot',    cols: ['#e8e0b4', '#dcd4a4', '#f0e8c4'] }, // el polen del verano
  { n: 12, vel: 14, der: 32, r: 2.0, giro: 2.0, forma: 'petalo', cols: ['#a8642a', '#b8782e', '#8e5a2a'] }, // las hojas de los castaños
  { n: 36, vel: 16, der: 22, r: 2.0, giro: 0.4, forma: 'dot',    cols: ['#ffffff', '#f2f6f8'] }             // la nieve que baja del Jura
];
const CLIMA_FLORENCIA = [ // cuatro, como su año
  { n: 12, vel: 12, der: 30, r: 1.8, giro: 1.2, forma: 'petalo', cols: ['#f4e4ec', '#ead2dc', '#fff2f6'] }, // los pétalos de los almendros y los lirios: la ciudad de las flores
  { n: 8,  vel: 8,  der: 40, r: 1.4, giro: 1.0, forma: 'dot',    cols: ['#e8dcb0', '#dcd0a0', '#f0e6c0'] }, // el polvo del verano
  { n: 36, vel: 60, der: 8,  r: 1.2, giro: 0,   forma: 'lluvia', cols: ['#a9bccb', '#93adbf'] },            // las lluvias del otoño, que suben el Arno
  { n: 24, vel: 16, der: 22, r: 2.0, giro: 0.4, forma: 'dot',    cols: ['#ffffff', '#f2f6f8'] }            // la nieve, que en Florencia es rara
];
const CLIMA_KAIFENG = [ // cuatro, como su año
  { n: 12, vel: 12, der: 30, r: 1.8, giro: 1.2, forma: 'petalo', cols: ['#e6eecf', '#d8e4b8', '#f2f6e2'] }, // la pelusa de los sauces del Qingming
  { n: 40, vel: 62, der: 8,  r: 1.2, giro: 0,   forma: 'lluvia', cols: ['#a9bccb', '#93adbf'] },            // las lluvias del verano, que suben el Bian
  { n: 12, vel: 14, der: 32, r: 2.0, giro: 2.0, forma: 'petalo', cols: ['#d8a83a', '#c88e2a', '#e8c25a'] }, // las hojas amarillas de los ginkgos y las moreras
  { n: 46, vel: 18, der: 22, r: 2.2, giro: 0.4, forma: 'dot',    cols: ['#ffffff', '#f2f6f8'] }            // la nieve sobre los tejados
];
const CLIMA_MVD = [ // cuatro, como su año: lo que cae
  { n: 4,  vel: 7,  der: 40, r: 1.1, giro: 0.6, forma: 'dot',    cols: ['#e8dcb8', '#dcd0a8'] },            // la arena de la rambla al viento
  { n: 14, vel: 13, der: 30, r: 2.0, giro: 1.8, forma: 'petalo', cols: ['#c8a040', '#b88a30', '#d8b860'] }, // las hojas de los plátanos
  { n: 20, vel: 22, der: 26, r: 1.2, giro: 0.2, forma: 'lluvia', cols: ['#b4c2cc', '#a4b4c0'] },            // la lluvia con el viento del sur
  { n: 10, vel: 9,  der: 30, r: 1.6, giro: 1.2, forma: 'petalo', cols: ['#9a7ad0', '#b090e0', '#8a6ac0'] }  // las flores de los jacarandás
];
const CLIMA_MIT = [ // cuatro, como su año: lo que cae
  { n: 10, vel: 10, der: 30, r: 1.6, giro: 1.2, forma: 'petalo', cols: ['#f6e0ea', '#f0d0dc', '#fff4f8'] }, // los pétalos de los magnolios
  { n: 4,  vel: 6,  der: 34, r: 1.0, giro: 0.4, forma: 'dot',    cols: ['#f4f0d8', '#e8e4cc'] },            // las semillas de los olmos al viento
  { n: 14, vel: 14, der: 32, r: 2.0, giro: 2.0, forma: 'petalo', cols: ['#c8402a', '#e06a2a', '#b83020'] }, // las hojas rojas de los arces
  { n: 24, vel: 9,  der: 18, r: 1.6, giro: 0.4, forma: 'dot',    cols: ['#f4f6f8', '#e8ecf0'] }             // la nieve
];
const CLIMA_ANGICOS = [ // cuatro, como su año: lo que cae
  { n: 6,  vel: 8,  der: 40, r: 1.2, giro: 0.6, forma: 'dot',    cols: ['#d8b88a', '#c8a87a'] },            // el polvo de la seca
  { n: 20, vel: 22, der: 14, r: 1.2, giro: 0.2, forma: 'lluvia', cols: ['#b4c2cc', '#a4b4c0'] },            // la trovoada
  { n: 26, vel: 24, der: 10, r: 1.3, giro: 0.1, forma: 'lluvia', cols: ['#b4c8d0', '#a4bcc6'] },            // el invierno de lluvias
  { n: 8,  vel: 6,  der: 30, r: 1.1, giro: 0.8, forma: 'dot',    cols: ['#f0a030', '#e87a20', '#f8c060'] }  // las chispas de las fogatas
];
const CLIMA_CONWY = [ // cuatro, como su año: lo que cae
  { n: 18, vel: 20, der: 22, r: 1.2, giro: 0.2, forma: 'lluvia', cols: ['#b4c2cc', '#a4b4c0'] },            // la llovizna de Gales
  { n: 5,  vel: 7,  der: 34, r: 1.2, giro: 0.6, forma: 'dot',    cols: ['#e8dcb8', '#dcd0a8'] },            // el polvo de la trilla
  { n: 14, vel: 14, der: 32, r: 2.0, giro: 2.0, forma: 'petalo', cols: ['#b8782e', '#c88a3a', '#9a6428'] }, // las hojas de los robles
  { n: 22, vel: 9,  der: 18, r: 1.6, giro: 0.4, forma: 'dot',    cols: ['#f4f6f8', '#e8ecf0'] }             // la nieve del invierno
];
const CLIMA_SANTI = [ // seis, como su año: lo que cae
  { n: 6,  vel: 10, der: 40, r: 1.2, giro: 0.6, forma: 'dot',    cols: ['#d89a6a', '#c88a5a', '#e0a878'] }, // el polvo rojo del calor
  { n: 30, vel: 26, der: 10, r: 1.3, giro: 0.1, forma: 'lluvia', cols: ['#b4c8d0', '#a4bcc6'] },            // el monzón
  { n: 8,  vel: 6,  der: 34, r: 1.6, giro: 1.4, forma: 'petalo', cols: ['#fafaf4', '#f2f2ea', '#ffffff'] }, // las flores del kash
  { n: 5,  vel: 5,  der: 20, r: 1.0, giro: 0.2, forma: 'dot',    cols: ['#e8f0f4', '#dce8ee'] },            // el rocío
  { n: 4,  vel: 6,  der: 30, r: 1.1, giro: 0.5, forma: 'dot',    cols: ['#e8dcc8', '#dcd0bc'] },            // el aire fresco y seco
  { n: 12, vel: 11, der: 30, r: 1.9, giro: 1.6, forma: 'petalo', cols: ['#d8402a', '#e85a34', '#f0a030'] }  // las flores del palash
];
const CLIMA_EXPO = [ // cuatro, como su año: lo que cae
  { n: 12, vel: 12, der: 30, r: 1.8, giro: 1.2, forma: 'petalo', cols: ['#f6eef0', '#f0dde4', '#fffafa'] }, // las flores de los castaños
  { n: 6,  vel: 8,  der: 36, r: 1.3, giro: 1.0, forma: 'dot',    cols: ['#e8dcb8', '#dcd0a8', '#f2e8c8'] }, // el polvo de los paseos en verano
  { n: 14, vel: 14, der: 32, r: 2.0, giro: 2.0, forma: 'petalo', cols: ['#b8782e', '#c88a3a', '#9a6428'] }, // las hojas de los castaños
  { n: 24, vel: 22, der: 16, r: 1.2, giro: 0.2, forma: 'lluvia', cols: ['#b4c2cc', '#a4b4c0'] }             // la llovizna fría del invierno
];
const CLIMA_AMSTERDAM = [ // cuatro, como su año
  { n: 10, vel: 12, der: 30, r: 1.8, giro: 0.8, forma: 'petalo', cols: ['#e8506a', '#f2c84a', '#f6f0f2'] }, // los pétalos de los tulipanes
  { n: 6,  vel: 8,  der: 40, r: 1.4, giro: 1.0, forma: 'dot',    cols: ['#e8e4d8', '#dcd8cc', '#f0ece0'] }, // la sal del mar
  { n: 26, vel: 26, der: 14, r: 1.2, giro: 0.2, forma: 'lluvia', cols: ['#b8c8d4', '#a8bcc8'] },            // la lluvia del otoño
  { n: 34, vel: 16, der: 24, r: 2.0, giro: 0.4, forma: 'dot',    cols: ['#ffffff', '#f2f6f8'] }            // la nieve sobre el hielo
];
const CLIMA_TENOCHTITLAN = [ // cuatro, como su año
  { n: 8,  vel: 10, der: 26, r: 1.6, giro: 0.8, forma: 'dot',    cols: ['#f6f0e4', '#ece4d4', '#fffaf0'] }, // la ceniza fina que a veces sopla de los volcanes
  { n: 9,  vel: 8,  der: 40, r: 1.4, giro: 1.0, forma: 'petalo', cols: ['#e0c890', '#d6bc80', '#ead6a4'] }, // el polvo de la seca
  { n: 46, vel: 64, der: 8,  r: 1.2, giro: 0,   forma: 'lluvia', cols: ['#a9bccb', '#93adbf'] },            // las lluvias de la tarde
  { n: 11, vel: 14, der: 30, r: 1.9, giro: 1.6, forma: 'petalo', cols: ['#f2a83a', '#e88a2a', '#f6c25a'] }  // los pétalos de cempasúchil de las fiestas
];
const CLIMA_ALEJANDRIA = [ // cuatro, como su año
  { n: 10, vel: 14, der: 30, r: 1.8, giro: 0.8, forma: 'dot',    cols: ['#e9f3f6', '#d7e9ef', '#f4fafb'] }, // la espuma que trae el viento del mar
  { n: 8,  vel: 9,  der: 44, r: 1.4, giro: 1.0, forma: 'petalo', cols: ['#e8d59a', '#dfc987', '#f2e4b0'] }, // la arena que levantan los etesios
  { n: 12, vel: 18, der: 30, r: 2.0, giro: 2.2, forma: 'petalo', cols: ['#d8c25c', '#c9b34a', '#e5d274'] }, // la paja del grano que embarcan
  { n: 44, vel: 64, der: 8,  r: 1.2, giro: 0,   forma: 'lluvia', cols: ['#a9bfcc', '#94b0c0'] }             // la lluvia del invierno, que en Alejandría sí cae
];
function drawClimaEstacion(t) {
  if (!S || !S.fuegoDescubierto || !epocaConstruida(S.era)) return;
  const TAB = S.era === 20 ? CLIMA_MVD : S.era === 19 ? CLIMA_MIT : S.era === 13 ? CLIMA_ANGICOS : S.era === 12 ? CLIMA_CONWY : S.era === 11 ? CLIMA_SANTI : S.era === 18 ? CLIMA_NEWLANARK : S.era === 17 ? CLIMA_YVERDON : S.era === 16 ? CLIMA_FLORENCIA : S.era === 15 ? CLIMA_KAIFENG : S.era === 14 ? CLIMA_ROMA : S.era === 10 ? CLIMA_EXPO : S.era === 9 ? CLIMA_AMSTERDAM : S.era === 8 ? CLIMA_PARIS : S.era === 7 ? CLIMA_TENOCHTITLAN : S.era === 6 ? CLIMA_BAGDAD : S.era === 5 ? CLIMA_ALEJANDRIA : S.era === 4 ? CLIMA_AGORA : S.era === 3 ? CLIMA_EGIPTO : S.era === 2 ? CLIMA_SUMER : CLIMA;
  const N = TAB.length, e = estacion(), w = new Array(N).fill(0);
  w[e.i] = 1 - e.k;
  if (e.k > 0) w[(e.i + 1) % N] = e.k;
  for (let ti = 0; ti < N; ti++) {
    if (w[ti] < 0.02) continue;
    const c = TAB[ti], n = Math.round(c.n * w[ti]);
    g.save(); g.globalAlpha = Math.min(1, w[ti] * 0.92);
    for (let i = 0; i < n; i++) {
      // dos semillas estables por partícula, MEZCLADAS de verdad (2026-09-06: la fórmula lineal de antes
      // daba s1 ≈ i·0,04, así que las partículas caían formando una diagonal perfecta por el cielo)
      const s1 = (Math.sin(i * 12.9898 + ti * 78.233) * 43758.5453) % 1 * 0.5 + 0.5;
      const s2 = (Math.sin(i * 39.3467 + ti * 11.135) * 24634.6345) % 1 * 0.5 + 0.5;
      const alto = H + 140;
      const y = ((t * c.vel * (0.7 + s2 * 0.6) + s1 * alto) % alto) - 70;
      const x = s1 * (W + 220) - 110 + Math.sin(t * 0.6 + s2 * 6.28) * c.der;
      const col = c.cols[i % c.cols.length], r = c.r * (0.75 + s2 * 0.5) * zoom;
      if (c.forma === 'dot') dot({ x, y }, r, col);                 // la nieve y la espuma caen redondas
      else if (c.forma === 'lluvia') {                               // la gota es un trazo que cae en diagonal
        g.strokeStyle = col; g.lineWidth = Math.max(1, r * 0.8); g.lineCap = 'round';
        g.beginPath(); g.moveTo(x, y); g.lineTo(x - 3 * zoom, y + 11 * zoom); g.stroke();
      } else {                                                       // pétalo y hoja voltean al caer
        g.save(); g.translate(x, y); g.rotate(Math.sin(t * c.giro + s1 * 6.28) * 1.4);
        g.beginPath(); g.ellipse(0, 0, r * 1.5, r * 0.6, 0, 0, 7); g.fillStyle = col; g.fill();
        g.restore();
      }
    }
    g.restore();
  }
}
function multVelada() { // de noche, junto al fuego, las HISTORIAS de la velada enseñan más
  if (S.era !== 1 || !S.fuegoDescubierto) return 1;
  // el bono es de las historias, no solo del fuego: escala con la maestría del CÍRCULO (que le da nombre y cuyo
  // corro crece al perfeccionarlo). Sin círculo dominado, la brasa da apenas una chispa por su propia ficha.
  const cir = S.tecs[10] && S.tecs[10].fase === 'meseta' ? 0.4 + 0.2 * nivelTec(10) : 0.15;
  return 1 + (1 - luzDia()) * 0.25 * cir * ((S.fuego - 35) / 65);  // hasta +25% con círculo en nivel 3, noche cerrada y brasa viva
}
// LA VELADA: de noche el clan converge al fuego y se sienta en círculo; de día se dispersa a la estepa.
// El mundo cambia de conducta con la hora (era el hueco del punto 12 de la sección E), y encarna la tesis
// de la ficha del fuego: la noche fue la primera aula. El bono ya lo da multVelada; esto lo hace VISIBLE.
const FOGON = { x: 6.5, y: 9.5 };
/* LA BRASA TIENE SU PROPIO RELOJ, igual que el tiempo (ver `tJuegoVis`). `S.fuego` es la verdad de la
   economía y salta +24 de golpe con cada leño; si la POSICIÓN de la gente lee ese salto, el clan entero
   se teletransporta hacia el fuego en un frame. `fuegoVis` persigue al valor real en un par de segundos,
   así que echar leña ACERCA a la gente caminando en vez de reubicarla. Solo manda en lo que se ve moverse:
   el bono de la velada y el calor del hogar siguen leyendo `S.fuego` exacto, que para eso es la verdad. */
let fuegoVis = -1;
function avanzarFuegoVisual(dtAnim) {
  if (fuegoVis < 0 || Math.abs(S.fuego - fuegoVis) > 40) { fuegoVis = S.fuego; return; } // primera carga o generación nueva: engancha de golpe
  // ~4,5 s en asentarse (y el ×5/×20 lo acelera igual que todo). La constante está calibrada MIDIENDO:
  // con ella el mayor desplazamiento por frame queda al nivel del paseo normal del clan, así que echar
  // leña se lee como "se arriman al fuego", no como "corren". Con la brasa cruda eran 268 px de un tirón.
  // El warp va TOPADO a ×6, igual que los ciclos del cuerpo en `tFrame`: acercarse al fuego es andar, y
  // a ×20 sin tope volvían los tirones de 24 px por frame que se querían evitar.
  fuegoVis += (S.fuego - fuegoVis) * Math.min(1, dtAnim * Math.min(warp, 6) * 0.22);
}
function nocheVelada() { // 0 = disperso de día · 1 = todos sentados al fuego, solo con la brasa viva
  if (S.era !== 1 || !S.fuegoDescubierto) return 0;
  const oscuro = Math.max(0, (0.5 - luzDia()) / 0.5);              // empieza a juntarse al caer la tarde
  const brasa = fuegoVis < 0 ? S.fuego : fuegoVis;                 // la brasa que se VE, no la que salta
  return smooth(oscuro) * Math.max(0, Math.min(1, (brasa - 35) / 25)); // sin fuego no hay velada
}
function nocheCasa() { // 0 de día → 1 con la noche cerrada sobre la edubba, la Casa de la Vida, el ágora o la Biblioteca (sin fuego que la condicione: el río no se apaga)
  if (ordEra(S.era) < 2 || ordEra(S.era) > 10 || !epocaConstruida(S.era)) return 0;   // de Sumer a Santiago
  return smooth(Math.max(0, (0.5 - luzDia()) / 0.5));
}
function asientoVelada(i, total) { // un anillo alrededor del fogón, lejos de los sentaditos del círculo fijo
  const aro = i % 2, paso = Math.ceil(total / 2);
  const idxEnAro = aro === 0 ? i / 2 : (i - 1) / 2;
  const r = 1.95 + aro * 0.7, ang = -2.4 + (idxEnAro / Math.max(1, paso)) * Math.PI * 1.9;
  return { x: FOGON.x + Math.cos(ang) * r, y: FOGON.y + Math.sin(ang) * r * 0.7 };
}
function lerpHex(a, b, tt) { // interpola dos colores #rrggbb
  tt = Math.max(0, Math.min(1, tt));
  const pa = [parseInt(a.slice(1, 3), 16), parseInt(a.slice(3, 5), 16), parseInt(a.slice(5, 7), 16)];
  const pb = [parseInt(b.slice(1, 3), 16), parseInt(b.slice(3, 5), 16), parseInt(b.slice(5, 7), 16)];
  return 'rgb(' + pa.map((v, i) => Math.round(v + (pb[i] - v) * tt)).join(',') + ')';
}
function calorHogar() { // el calor del hogar modula la producción
  if (ordEra(S.era) >= 11) return 1;
  if (!S.fuegoDescubierto) return 0.3;                 // antes del fuego, el clan disperso aprende poco
  if (S.era !== 1) return 1;                           // en Sumer/Egipto el fuego ya no es la mecánica
  return 0.65 + 0.35 * ((S.fuego - 35) / 65);          // brasa viva = más producción; brasa baja = piso 0.65
}
let lenaEnCola = false; // un segundo toque mientras el leño anterior prende no se pierde: espera su turno (lista de cotejo B2)
function alimentarFuego() { // echar un leño a la fogata (clic sobre ella)
  if (S.era !== 1 || !S.fuegoDescubierto) return;
  if (S.fuegoCd > 0) { if (S.fuego <= 76 && (S.mats.lena || 0) >= 1) lenaEnCola = true; return; }
  if (S.fuego > 76) { S.fuegoCd = 0.4; return; } // ya está bien viva: no cobrar un leño por +0 (el mismo "timo" del té)
  if ((S.mats.lena || 0) < 1) { S.fuegoCd = 0.7; toast('🪵 El fuego pide <b>leña seca</b>. ' + QUERENCIA_DICE.lena); return; }
  S.mats.lena -= 1;
  debitoMat('lena', 1);
  S.fuego = Math.min(100, S.fuego + 24);
  S.fuegoCd = 1.1;
  const a = performance.now();
  for (let i = 0; i < 9; i++) fx.chispas.push({ born: a, vx: (Math.random() * 2 - 1) * 42, vz: 50 + Math.random() * 40, col: ['#ffd873', '#ff9d3a', '#fff0b0'][i % 3] });
  fx.humo.push({ born: tFrame, seed: Math.random() * 6.28 }, { born: tFrame + 0.25, seed: Math.random() * 6.28 }); // el leño nuevo respira
  sfx.lena();
  renderHUD();
}
function cultivoActivo() { return S.era === 1 && S.edad >= 2 && S.tecs[24] && S.tecs[24].fase !== 'sin'; }
function cosechar() { // el clic sobre el campo dorado: lo sembrado vuelve multiplicado
  if (!cultivoActivo() || (S.cultivo || 0) < 1) return;
  const gr = 2 + (S.tecs[24].nivel || 0);
  S.mats.grano += gr;
  S.pre += Math.round((24 + S.rep * 10) * (1 + 0.5 * (S.tecs[24].nivel || 0)) * botinCorro()); // perfeccionar la siembra = más excedente (el campo crece Y rinde más); la siega en corro, también (C5)
  S.cultivo = 0; S.cosechas = (S.cosechas || 0) + 1;
  // La recompensa se VE: anillo sobre la parcela, una lluvia de espigas por todo su ancho, y el número
  // subiendo tanto en el campo como en el contador de grano (antes era un +3 diminuto que se perdía).
  const R = campoRect(), cx = (R.x0 + R.x1) / 2, cy = (R.y0 + R.y1) / 2;
  fx.anillos.push({ born: performance.now(), x: cx, y: cy });
  fx.pops.push({ x: cx, y: cy, txt: `+${gr} 🌾`, born: performance.now() });
  fx.pops.push({ x: cx, y: cy + 0.45, txt: `+${fmt(24 + S.rep * 10)} ${monIco()}`, born: performance.now() + 260 });
  { const c = P(cx, cy), a = performance.now(), anchoPx = (R.x1 - R.x0) * 32 * zoom; // espigas por toda la parcela
    for (let i = 0; i < 26; i++) fx.chispas.push({ born: a + i * 12, bx: c.x + (Math.random() * 2 - 1) * anchoPx, by: c.y - 4 * zoom + (Math.random() * 2 - 1) * 14 * zoom, vx: (Math.random() * 2 - 1) * 44, vz: 42 + Math.random() * 46, col: ['#e4c96a', '#c9a84a', '#f0e0a0', '#fff0b0'][i % 4] }); }
  ganaMat('grano', gr);
  pedirCuenta(1); // el grano guardado hay que contarlo: de ahí sale la cuenta, y de la cuenta, el signo
  sfx.cosecha(); jubilo();
  if (S.cosechas === 1) toast('🌾 <b>La primera cosecha.</b> El clan ya no busca el alimento: lo produce. Y la espiga más llena no se come; se guarda para sembrarla.', 13000);
  renderHUD(); guardar();
}
/* ---------- EL CONTEO, HECHO GESTO (la semilla de Sumer se juega, no se lee) ----------
   La tesis del puente a Sumer es "excedente → contar → signo". Estaba narrada y dibujada, pero nadie
   contaba nada. Ahora el mundo DEJA CUENTAS PENDIENTES (el botín que vuelve, la cosecha, el rebaño que
   entra al cerco al anochecer) y el jugador las talla en el hueso, una a una. Sin fallo posible, sin
   caducidad, sin cuota obligatoria: contar nunca bloquea nada, solo empuja. Cada cinco muescas se cierra
   un grupo y esas cinco pasan a ser UNA piedra, que es exactamente lo que enseña el hueso de Ishango. */
const CUENTA_MAX = 12;                        // lo que cabe esperando: pasado eso, el clan cuenta de memoria
function conteoActivo() { return S.era === 1 && S.tecs[13] && S.tecs[13].fase !== 'sin'; }
function cuentasPendientes() { return conteoActivo() ? (S.porContar || 0) : 0; }
function pedirCuenta(n) { // el mundo deja algo por contar (solo si ya hay hueso donde tallarlo)
  if (!conteoActivo()) return;
  const antes = S.porContar || 0;
  S.porContar = Math.min(CUENTA_MAX, antes + n);
  if (antes === 0 && S.porContar > 0 && !S.vioConteo) {
    S.vioConteo = true;
    toast('🦴 <b>Algo quedó por contar.</b> Junto al fogón está el hueso: tócalo y talla una muesca por cada cosa. Contar no es un trámite, es la primera vez que el clan guarda fuera de su cabeza lo que sabe.', 13000);
  }
}
function muescaBono() { return Math.round(tasa() * (6 + 3 * nivelTec(13))); } // afinar el conteo hace valer más cada muesca
/* LA CUENTA QUE QUEDA (2026-09-28, «darle peso al conteo»: en la ablación del bot, tallar pesaba +0,1 min).
   Lo tallado ya no vive solo en la cabeza de nadie, y el clan deja de re-aprender lo que olvidaba: cada
   muesca suma un 2% al saber del clan PARA SIEMPRE (tope +30%, tres piedras). Es el gesto protagonista por
   la vía del bono estructural, como la mano de la edubba. Y es también la llave de Sumer: los Milenios
   esperan al SIGNO, la marca que nace en el barro al tallar después de «Ahora cuenta tú» (investigar()).
   Solo en la Época 1: las épocas siguientes se midieron sin él. */
const CUENTA_PASO = 0.02, CUENTA_TOPE = 0.3;
function multCuenta() { return S.era === 1 ? 1 + Math.min(CUENTA_TOPE, (S.muescas || 0) * CUENTA_PASO) : 1; }
/* ---------- LOS VERBOS DE SUMER (docs/era2-plan.md) ----------
   Calcados de los moldes de la Época 1: sellar fichas ES tallar muescas (lo pendiente que paga al
   tocarse), corregir la copia ES el gesto protagonista (el error visible contra el modelo), y hacer
   sitio en el dictado ES la orilla (un lugar que se abre, no una clase que se da). */
function manoBono() { return 1 + Math.min(0.4, (S.manoCopias || 0) * (0.02 + calamoPulso())); } // LA MANO DE LA EDUBBA: cada copia corregida mejora a los copistas para siempre (tope +40%); la corrección es espejo, y el espejo PAGA. El cálamo dominado afina el paso (2026-08-23, c23).
function selloBono() { return Math.round((30 + 16 * S.rep) * (1 + 0.5 * nivelTec(18)) * manoBono()); } // la administración paga recursos (la economía DE la época, no una propina)
function sellarFichas(n = 1) { // el clic sobre los cálculos: la cuenta pendiente se vuelve contrato sellado
  if (S.era !== 2 || (S.fichasPend || 0) < 1) return;
  // QA completo: un toque sella hasta 5, como el hueso talla de a cinco (con 8 pendientes eran 8 toques). El bot sella de a
  // una por latido, así que el balance no cambia: solo los clics.
  const k = Math.min(n, S.fichasPend); S.fichasPend -= k;
  let b = 0; for (let i = 0; i < k; i++) b += selloBono(); S.pre += b;
  fx.pops.push({ x: 12.4, y: 8.5, txt: '+' + fmt(b) + ' ' + monIco() + (k > 1 ? ` · ${k} sellos` : ''), born: performance.now() });
  fx.anillos.push({ born: performance.now(), x: 12.4, y: 8.8 });
  sfx.sello(); // el sello en el barro: voz propia (antes, «recoger»)
  if (!S.vioSello) { S.vioSello = true; toast('🧮 <b>La cuenta que obliga.</b> Las fichas selladas en barro son la primera promesa que nadie puede negar. El templo paga su administración: sella lo pendiente cuando se junte.', 12000); }
  renderHUD(); guardar();
}
function copiaBono() { return Math.round(tasa() * (8 + 4 * nivelTec(30))); } // corregir paga saber: la lección es el espejo
function corregirCopia(n = 1) { // el clic sobre la mesa: el error SE VE contra el modelo, se amasa y se rehace
  if (S.era !== 2 || (S.copiasPend || 0) < 1) return;
  const k = Math.min(n, S.copiasPend); S.copiasPend -= k;   // hasta 5 por toque, como el sello (QA completo)
  const eco = (S.himnoEco || 0) > 0; // el eco del himno: lo cantado anoche guía la mano de hoy (2026-08-23, la regla de Enheduanna)
  let b = 0;
  for (let i = 0; i < k; i++) {
    S.manoCopias = (S.manoCopias || 0) + (eco ? 2 : 1);
    if ((S.mats.barro || 0) > 0) S.mats.barro--; // la copia rehecha gasta una tablilla fresca (el plan: el barro es consumible); así el río sigue importando
    b += copiaBono();
  }
  S.apr += b; S.aprTotal += b;
  const mb = Math.round((manoBono() - 1) * 100);
  fx.pops.push({ x: 10.1, y: 8.75, txt: (eco && mb < 40 ? '🌙×2 · ' : '') + (mb < 40 ? `la mano mejora · +${mb}%` : `mano maestra · +40%`), born: performance.now() });
  fx.anillos.push({ born: performance.now(), x: 10.1, y: 8.75 });
  sfx.corregir(); jubilo(); // el cálamo sobre la tablilla: voz propia (antes, la campana de las compras)
  if (!S.vioCopia) { S.vioCopia = true; toast('🏛️ <b>El error que se ve.</b> Con el modelo arriba y el intento abajo, la cuña torcida salta a la vista. Se amasa y se rehace: el barro perdona. Y cada corrección <b>mejora la mano de la casa</b>: tus sellos y tu dictado rinden más, para siempre.', 12000); }
  renderHUD(); guardar();
}
// EL DICTADO: la díada base llega con la meseta; cada etapa de perfección abre sitio para otra tablilla
const DIADAS_DICT = [{ x: 10.75, y: 9.25 }, { x: 11.35, y: 9.5 }]; // bajo el toldo, junto a la pareja base
function dictTotal() { return 1 + (S.diadasDict || 0); }
function haySitioDictado() { return S.era === 2 && S.tecs[29] && S.tecs[29].fase === 'meseta' && dictTotal() < 1 + Math.min(2, nivelTec(29)); }
function hacerSitioDictado() { // el gesto: otra tablilla se suma a la misma voz
  if (!haySitioDictado()) return;
  S.diadasDict = (S.diadasDict || 0) + 1;
  const d = DIADAS_DICT[Math.min(S.diadasDict - 1, DIADAS_DICT.length - 1)];
  sfx.recoger(); jubilo();
  fx.anillos.push({ born: performance.now(), x: d.x, y: d.y });
  fx.pops.push({ x: d.x, y: d.y - 0.3, txt: 'otra tablilla corre', born: performance.now() });
  if (!S.vioDictado) { S.vioDictado = true; toast('🗣️ <b>El dictado suma manos.</b> Una voz, más tablillas; los que esperan turno escuchan, y también así se aprende. La ciudad paga por cada escriba que sale.', 12000); }
  renderHUD(); guardar();
}
function tallarMuesca(enGrupo) { // el clic sobre el hueso: lo que pasó deja marca, y la marca se puede volver a leer
  if (cuentasPendientes() < 1) return 0;
  const nace = !S.signo && (S.abuelaCap || 0) >= 3;   // «Ahora cuenta tú»: esta marca ya no cabe en el hueso
  S.porContar--; S.muescas = (S.muescas || 0) + 1;
  const bono = muescaBono() * (nace ? 3 : 1);
  S.apr += bono; S.aprTotal += bono;
  if (!enGrupo) {
    fx.pops.push({ x: 5.3, y: 8.2, txt: `+${fmtS(bono)} 📖`, born: performance.now() });
    debito('r-apr', `+${fmtS(bono)} 📖`, true);
    if (S.muescas * CUENTA_PASO <= CUENTA_TOPE + 1e-9) fx.pops.push({ x: 5.3, y: 8.45, txt: `📖/s +${Math.round(CUENTA_PASO * 100)}%`, born: performance.now() + 140 }); // lo que queda para siempre
  }
  if (!S.vioCuenta) { S.vioCuenta = true; toast(`🦴 <b>Lo contado ya no se olvida.</b> Cada muesca que tallas deja al clan aprendiendo un poco más rápido, para siempre: <b>+${Math.round(CUENTA_PASO * 100)}% al saber</b> por muesca, hasta +${Math.round(CUENTA_TOPE * 100)}%. Es la primera memoria que vive fuera de la cabeza.`, 12000); }
  if (nace) {
    S.signo = true;
    sfx.signo(); jubilo();
    fx.anillos.push({ born: performance.now(), x: 5.3, y: 8.4 });
    toast('🏺 <b>La marca deja de ser muesca.</b> Ya no cabe una raya más, y esta cuenta no es de ovejas: es de todo lo que el clan sabe. Tomas un puñado de barro húmedo, lo aplastas junto al hueso y presionas dentro la marca. Deja de parecerse a lo contado y empieza a <b>significarlo</b>: acaba de nacer el signo, y con él, milenios después, la escritura.', 17000);
  } else if (!enGrupo) {
    sfx.muesca();
    if (S.muescas % 5 === 0) { sfx.hito(); fx.pops.push({ x: 5.3, y: 8.6, txt: '🪨 ×5', born: performance.now() + 240 }); } // cinco muescas cerradas = una piedra: contar se vuelve veloz
  }
  if (!enGrupo) { renderHUD(); guardar(); }
  return bono;
}
/* UN TOQUE, UN GRUPO (lista de cotejo B8, 2026-09-29): tallar doce cuentas eran doce toques en el mismo punto.
   Ahora un toque talla hasta cerrar la piedra que está abierta (de cinco en cinco, como el propio hueso de
   Ishango). El signo sigue siendo una marca sola: es un momento, no un trámite. */
function tallarGrupo() {
  if (cuentasPendientes() < 1) return;
  if (!S.signo && (S.abuelaCap || 0) >= 3) { tallarMuesca(); return; }
  const antes = S.muescas || 0, n = Math.min(cuentasPendientes(), 5 - (antes % 5));
  let bono = 0;
  for (let k = 0; k < n; k++) bono += tallarMuesca(true);
  const suma = Math.min(S.muescas, CUENTA_TOPE / CUENTA_PASO) - Math.min(antes, CUENTA_TOPE / CUENTA_PASO);
  fx.pops.push({ x: 5.3, y: 8.2, txt: `+${fmtS(bono)} 📖`, born: performance.now() });
  debito('r-apr', `+${fmtS(bono)} 📖`, true);
  if (suma > 0) fx.pops.push({ x: 5.3, y: 8.45, txt: `📖/s +${Math.round(suma * CUENTA_PASO * 100)}%`, born: performance.now() + 140 });
  sfx.muesca();
  if (S.muescas % 5 === 0) { setTimeout(() => sfx.hito(), 180); fx.pops.push({ x: 5.3, y: 8.6, txt: '🪨 ×5', born: performance.now() + 240 }); }
  renderHUD(); guardar();
}
/* ---------- LOS SABERES QUE NO SE QUEDAN EN SU FICHA (acoplamientos pasivos) ---------- */
function tamborRitmo() { // "lo que se canta no se olvida": la mnemotecnia acorta lo que cuesta aprender
  return S.tecs[11] && S.tecs[11].fase === 'meseta' ? 0.06 * (1 + nivelTec(11)) : 0;
}
function rastroPinturas() { // la pared guarda la manada: lo retratado se reconoce en el rastro
  return S.tecs[12] && S.tecs[12].fase === 'meseta' ? 0.006 * (1 + nivelTec(12)) : 0;
}
function telarReparto() { // "mientras uno siembra, otro teje": la división del trabajo alcanza a los desatendidos
  return S.tecs[27] && S.tecs[27].fase === 'meseta' ? 0.05 * (1 + nivelTec(27)) : 0;
}
function tablillaCanasto() { // "el canasto del taller": barro amasado cada mañana, la mesa de copia junta ejercicios más rápido (2026-08-23, c23: la tablilla era solo multTec)
  return S.tecs[16] && S.tecs[16].fase === 'meseta' ? 0.10 * (1 + nivelTec(16)) : 0;
}
function calamoPulso() { // "la mano se entrena": con la buena herramienta, cada copia corregida afina más la mano de la casa (2026-08-23, c23: el cálamo era solo multTec)
  return S.tecs[17] && S.tecs[17].fase === 'meseta' ? 0.005 * (1 + nivelTec(17)) : 0;
}
function multGranero() { return S.granero ? 1.15 : 1; }               // el excedente compra tiempo, y el tiempo, aprendizaje
function multAutora() { return S.enheduanna === 2 ? 1.2 : 1; }        // la firma de Enheduanna
function multGen() { return 1 + 0.25 * (S.generacion || 0); }          // cada generación aprende más rápido
function multAbuela2() { return 1 + (S.abuelaCap >= 1 ? 0.12 : 0) + (S.abuelaCap >= 3 ? 0.10 : 0); } // los capítulos de la Abuela
function abuelaCapPend() { // ¿hay historia nueva GANADA por progreso? (el momento de contarla es otra cosa)
  if (S.era !== 1 || S.abuela !== 2) return 0;
  const dom = i => S.tecs[i] && S.tecs[i].fase === 'meseta';
  if (S.abuelaCap === 0 && dom(11)) return 1;                          // tras dominar el tambor
  if (S.abuelaCap === 1 && dom(13)) return 2;                          // tras dominar el conteo
  if (S.abuelaCap === 2 && saberesEpoca(1, 1).every(dom)) return 3;  // con los seis saberes del Paleolítico
  return 0;
}
function abuelaCapDisponible() { // contable AHORA: de noche, junto al fuego vivo, una por noche (el ritmo ES la lección)
  const cap = abuelaCapPend();
  if (!cap || (S.abuelaCd || 0) > 0 || luzDia() >= 0.45 || S.fuego < 42) return 0;
  return cap;
}
/* EL ORDEN DE LA ÉPOCA, EN UN SOLO SITIO. Antes vivía en dos: la consejera tenía su lista y el dock
   revelaba el siguiente saber por ÍNDICE del array. Mientras el índice coincidió con el orden no se notó;
   con la pesca (índice 28, pero se ofrece antes que la cacería) las dos voces se habrían contradicho.
   La PESCA VA ANTES QUE LA CACERÍA a propósito, y es lo que arregló el cuello de botella del Paleolítico:
   la caza es la gran fuente de recursos y costaba 320 justo cuando la única entrada era el goteo pasivo,
   lo que dejaba 7 minutos de espera pura (medido). La orilla es ahora el escalón intermedio: barata, y
   sus díadas traen pescado. */
const ORDEN_PALEO = [10, 11, 12, 13, 28, 15], ORDEN_NEO = [24, 25, 26, 27];
/* EL ORDEN DE SUMER: los cálculos van SEGUNDOS, antes que el cálamo, por historia y por balance a la
   vez: las fichas de contar (~3300 a. C.) preceden a la escritura (~3200), y sellarlas es la economía
   temprana de la época (medido: con los cálculos terceros, el tramo medio eran 18 min de goteo puro). */
const ORDEN_SUMER = [16, 18, 17, 19, 29, 30];
/* EL ORDEN DE EGIPTO (plan firme, era3-plan.md): primero el problema (el papiro caro), después el rojo
   del maestro (la paleta habilita la devolución), y recién entonces la solución (el ostracón abre el
   loop protagonista). La Kemyt lo alimenta, la cuerda trae el año, la Casa de la Vida cierra. */
const ORDEN_EGIPTO = [20, 21, 31, 22, 23, 32];
/* EL ORDEN DEL ÁGORA (era4-plan): la tablilla (el material y el soporte), la lira (el ánimo), LA
   PREGUNTA (el gesto, tercero como el ostracón en Egipto: para que el loop llegue temprano), la palestra,
   el sofista (la segunda elección, cuando ya hay maestros propios con quién compararlo), la Academia. */
const ORDEN_AGORA = [33, 34, 37, 35, 36, 38]; // (2026-09-06: se probó la cuerda antes que la Kemyt para partir el muro de la Kemyt; con la llegada realista de 12 000 🏺 salía peor: la cuerda se comía la reserva y la Kemyt se pagaba desde cero. Se queda el orden del plan)
/* EL ORDEN DE ALEJANDRÍA (era5-plan): primero los barcos (el material y la llegada de los rollos), después LOS PÍNAKES (el
   gesto, segundo para que el loop llegue temprano), el Museo (los sabios), los Elementos (el manual, que trae a Hipatia),
   la sombra de Eratóstenes y el códice, que cierra. */
const ORDEN_ALEJANDRIA = [40, 41, 39, 42, 43, 44];
const ORDEN_ROMA = [75, 76, 77, 78, 79, 80];   // el ludus (las escuelas y los calculi), el ábaco, el grammaticus (los letrados), el rétor (la basílica y Quintiliano), la escuela pagada y la Institutio
const ORDEN_NEWLANARK = [105, 106, 107, 108, 109, 110];   // la hilandería (abre la campana: los niños, la hilandería o la escuela, y el algodón), el monitor silencioso (los tacos), la escuela de párvulos (la sala de los menores, y trae a Owen), el Institute (más lugar en la escuela y dos niños más), los monitores de Lancaster (la elección de la escuela de masas) y la Ley de Fábricas, que cierra
const ORDEN_YVERDON = [99, 100, 101, 102, 103, 104];   // el Emilio (las cosas del paseo, y trae a Rousseau), el castillo (la lección de cosas), el paseo (más cosas), el ABC de la intuición (la lección del medio, más rápida), el instituto de niñas y el seminario de maestros, que cierra
const ORDEN_FLORENCIA = [93, 94, 97, 95, 96, 98];   // el libro del arte (el pigmento), la bottega (el retablo), los studia humanitatis (traen a Vittorino temprano, para que su regla pese), la escuela de ábaco, la perspectiva y la Academia del Dibujo, que cierra
const ORDEN_KAIFENG = [81, 83, 82, 84, 85, 86];   // la escuela de la prefectura (la tinta), las dos salas de Hu Yuan (abren los asuntos y el estudio para entender: la elección empieza pronto), los clásicos impresos (la memoria, más rápida), el examen anónimo, la academia (Zhu Xi) y el examen de palacio (balance-epoca15.md)
const ORDEN_FUTURO = [87, 88, 89, 90, 91, 92];   // la escuela del valle (las dudas), el tutor (preguntar y la atención), la traducción (los de lejos), la biblioteca (menos inventadas, la mesa de revisión), la defensa (Bloom ya llegó) y la pregunta abierta
const ORDEN_MVD = [135, 136, 137, 138, 139, 140];   // la web en el barrio (abre los datos), Ceibal (el gesto), Wikipedia, Scratch (trae a Resnick), la escuela en casa (el cierre de 2020), la vuelta (pide datos)
const ORDEN_MIT = [129, 130, 131, 132, 133, 134];   // la tortuga de piso (abre los disquetes), la sala de computación (el gesto), los procedimientos y la depuración (traen a Papert), el compañero que sabe, la tortuga que se construye y el CD-ROM (cierra; pide disquetes)
const ORDEN_ANGICOS = [123, 124, 125, 126, 127, 128];   // la campaña y la cartilla (la herencia), escuchar al pueblo (abre las palabras), las fichas de cultura (traen a Freire), el círculo de la palabra (el gesto), pasos chicos (ejercitar) y la hora 40 (cierra; pide palabras)
const ORDEN_CONWY = [117, 118, 119, 120, 121, 122];   // la radio escolar (la herencia), la evacuación (abre la sala y los trenes), el turno doble, lo que dicen los niños (trae a Isaacs), entrenar a millones y la secundaria para todos (cierra; pide cartas)
const ORDEN_SANTI = [111, 112, 113, 114, 115, 116];   // el áshram del chhatim (abre las semillas), la escuela bajo los árboles (la khoai), el taller y la feria, las fiestas (traen a Tagore), Visva-Bharati y Sriniketan (cierra)
const ORDEN_EXPO = [69, 70, 71, 72, 73, 74];   // la escuela de Prusia (abre los cuadernos), la Escuela Normal (el mapa), el kindergarten, la ley (trae a Sarmiento), el libro de lectura y el Congreso de 1889 (cierra)
const ORDEN_AMSTERDAM = [63, 64, 65, 66, 67, 68];   // el tipo móvil, la prensa (componer), la cartilla (los lectores), el atlas (el mapa), la Didáctica (Comenio) y el Orbis Pictus
const ORDEN_PARIS = [57, 58, 59, 60, 61, 62];   // el pergamino, la campana (el horario), el scriptorium (copiar), la disputatio (las cuestiones), la universidad (la licencia) y la Sorbona
const ORDEN_TENOCHTITLAN = [51, 52, 53, 54, 55, 56];   // el amate, el telpochcalli (la promesa), el calmécac, la cuicacalli (el canto), la cuenta de los días y la palabra antigua
const ORDEN_BAGDAD = [45, 46, 47, 48, 49, 50];   // el papel, la Casa (las caravanas), la traducción (la mesa), la halqa, el álgebra y la madrasa
function ordenSaberes() { // qué se ofrece ahora, y en qué orden; lo del fogón que quedara a medias se arrastra al final
  if (S.era === 21) return ORDEN_FUTURO;
  if (S.era === 18) return ORDEN_NEWLANARK;
  if (S.era === 17) return ORDEN_YVERDON;
  if (S.era === 16) return ORDEN_FLORENCIA;
  if (S.era === 15) return ORDEN_KAIFENG;
  if (S.era === 14) return ORDEN_ROMA;
  if (S.era === 20) return ORDEN_MVD;
  if (S.era === 19) return ORDEN_MIT;
  if (S.era === 13) return ORDEN_ANGICOS;
  if (S.era === 12) return ORDEN_CONWY;
  if (S.era === 11) return ORDEN_SANTI;
  if (S.era === 10) return ORDEN_EXPO;
  if (S.era === 9) return ORDEN_AMSTERDAM;
  if (S.era === 8) return ORDEN_PARIS;
  if (S.era === 7) return ORDEN_TENOCHTITLAN;
  if (S.era === 6) return ORDEN_BAGDAD;
  if (S.era === 5) return ORDEN_ALEJANDRIA;
  if (S.era === 4) return ORDEN_AGORA;
  if (S.era === 3) return ORDEN_EGIPTO;
  if (S.era === 2) return ORDEN_SUMER;
  if (S.era !== 1) return saberesEpoca(S.era);
  return S.edad >= 2 ? ORDEN_NEO.concat(ORDEN_PALEO.filter(i => S.tecs[i] && S.tecs[i].fase !== 'meseta')) : ORDEN_PALEO;
}
const minusNom = n => n.replace(/^(El|La|Los|Las|Lo|Una|Un) /, m => m.toLowerCase());   // «Lo» por «Lo que dicen los niños» (Conwy); «Una» por «Una laptop por niño» (Montevideo)
const aNom = n => { const m = minusNom(n); return m.startsWith('el ') ? 'Al ' + m.slice(3) : 'A ' + m; }; // «Al círculo», no «A el círculo»
const deNom = n => { const m = minusNom(n); return m.startsWith('el ') ? 'del ' + m.slice(3) : 'de ' + m; }; // «del telar», no «de el telar»
function faltanRecursos(T) { // De dónde salen los 🪙 DE VERDAD, según lo que la aldea sepa hacer hoy.
  // (Antes decía siempre «las historias junto al fuego las irán juntando», y contar historias no da ni una piedra.)
  // 🪙 no son piedras: es la cesta de trueque del clan (piedras, pieles y ofrendas). Nombrarla evita
  // que el emoji se lea literal y que un telar parezca costar cantos rodados.
  const falta = Math.max(0, T.costo - S.pre), cesta = ordEra(S.era) < 11 ? 'recursos' : 'presupuesto';
  const pide = `Para ${minusNom(T.nombre)} faltan ${fmt(falta)} ${monIco()} de ${cesta}`;
  if (cultivoActivo() && (S.cultivo || 0) >= 1) return { t: `${pide}. El campo está dorado: cosecharlo es lo que más rinde.`, g: { x: 4.65, y: 11.15 } };
  if (cultivoActivo()) return { t: `${pide}. Cada cosecha de cebada rinde de sobra; la de ahora va por el ${Math.round((S.cultivo || 0) * 100)}%.`, g: { x: 4.65, y: 11.15 } };
  if (cazaDisponible()) return { t: `${pide}. Una cacería en equipo vuelve cargada: envía la partida.`, g: { x: MAMUT_HOME.x, y: MAMUT_HOME.y } };
  if (truequeDisponible()) return { t: `${pide}. La memoria del clan está llena: lo que ya no cabe, cuéntaselo a un clan vecino y dejará lo que trae.`, g: { x: LUGAR_PENSADOR.abuela[0], y: LUGAR_PENSADOR.abuela[1] } };   // C2
  const luz = colectibles.find(n => n.mat);
  const donde = S.era === 21 ? 'del valle' : S.era === 18 ? 'de New Lanark' : S.era === 17 ? 'de Yverdon' : S.era === 16 ? 'de Florencia' : S.era === 15 ? 'de Kaifeng' : S.era === 14 ? 'de la orilla del Tíber' : S.era === 20 ? 'del barrio' : S.era === 19 ? 'del MIT' : S.era === 13 ? 'de Angicos' : S.era === 12 ? 'de Conwy' : S.era === 11 ? 'de Santiniketan' : S.era === 10 ? 'de París' : S.era === 9 ? 'de Ámsterdam' : S.era === 8 ? 'de París' : S.era === 7 ? 'de Tenochtitlan' : S.era === 6 ? 'de Bagdad' : S.era === 5 ? 'de la ciudad' : S.era === 4 ? 'del ágora' : S.era === 3 ? 'del valle' : S.era === 2 ? 'de la ribera' : 'de la estepa'; // cada época nombra su suelo (Egipto decía «estepa»; Atenas también, 2026-10-01)
  // las luces pagan poco (9 + 5 por ⭐): desde Atenas lo que paga es lo de cada época, que viene abajo (Florencia, juego como Luis 2026-10-20)
  if (luz && ordEra(S.era) <= 3) return { t: `${pide}. Recoge las luces doradas ${donde}: cada una deja algo.`, g: { x: luz.x, y: luz.y } };
  // cada época dice qué es lo que más paga (QA completo: en Egipto decía «van entrando solos» y lo que paga es el papiro)
  if (S.era === 3) return { t: `${pide}. Lo que más paga es pasar al papiro lo ya ensayado en la piedra; el tributo del valle suma el resto.`, g: null };
  if (S.era === 4) {                                    // en el ágora casi nada entra solo: paga la lección (el misthós) y la liturgia de cada estación
    if (puedeDecir()) return { t: `${pide}. Lo que más paga es la lección: cada duda que se dice en el banco la paga el padre del muchacho.`, g: { x: BANCO_DECIR.x, y: BANCO_DECIR.y } };
    if (S.tecs[37] && S.tecs[37].fase === 'meseta') return { t: `${pide}. Los pagan los padres: por cada duda dicha y, con el tiempo, por las respuestas que los muchachos producen. La liturgia suma cada estación.`, g: null };
    return { t: `${pide}. Por ahora los trae la liturgia de cada estación; cuando la pregunta se aprenda, los padres pagarán cada lección.`, g: null };
  }
  if (S.era === 14) {                                   // en Roma pagan los padres (en los idus, por cada alumno), los clientes de los oradores y el minerval de la primavera
    const orador = (S.alumnosRo || []).find(a => a.e === 2 && a.p >= PASA_ENTERO && puedePasar(a));
    if (orador) return { t: `${pide}. ${orador.n} está listo para defender su primer caso en la basílica Julia: pásalo (toca las escuelas) y sus clientes pagan.`, g: { x: RHETOR_RO.x, y: RHETOR_RO.y } };
    if (enSalas() > 0) return { t: `${pide}. Los traen los padres, que le pagan al maestro en los idus por cada alumno (más en las escuelas de arriba), ${rhetorAbierto() ? 'los oradores que defienden su primer caso' : 'y, cuando haya rétor, los oradores'} y el minerval de la primavera.`, g: null };
    return { t: `${pide}. Por ahora los trae lo que paga la ciudad, cada estación; cuando abra el ludus, los padres pagarán por cada alumno.`, g: null };
  }
  if (S.era === 21) {                                   // en el valle pagan las familias, por lo que aprenden sus hijos (más por el que entendió), y la comunidad cada estación
    if (dudasEsperan() > 0) return { t: `${pide}. Los traen las familias, por lo que aprenden sus hijos: ${dudasEsperan() === 1 ? `${dudasFu()[0].n} espera` : dudasEsperan() + ' esperan'} con su pregunta (toca la escuela).`, g: { x: ESCUELA_FU.x, y: ESCUELA_FU.y, abre: () => abrirPregunta() } };
    if (escuelaFu()) return { t: `${pide}. Los traen las familias del valle: más por el que entendió que por el que solo entregó la tarea (${fmt(Math.round(sueldoFu() * 60))} ${monIco()} por minuto, ahora). Y la comunidad, cada estación.`, g: null };
    return { t: `${pide}. Por ahora los trae la comunidad del valle, cada estación. Con la escuela llegan los estudiantes con sus preguntas.`, g: null };
  }
  if (S.era === 18) {                                   // en New Lanark paga la hilandería: lo de cada niño que va al molino, y la venta del hilo cada estación
    if (campanaNl()) return { t: `${pide}. Lo trae la hilandería: cada niño que va al molino deja su parte al final del turno. Sonó la campana: decide adónde va cada uno (toca la campana).`, g: { x: CAMPANA_NL.x, y: CAMPANA_NL.y, abre: () => abrirJornada() } };
    if (hilanderiaNl()) return { t: `${pide}. Lo trae la hilandería: cada niño que va al molino deja su parte al final del turno, y la venta del hilo, cada estación. Los de la escuela no traen nada hoy: traen saber mañana.`, g: null };
    return { t: `${pide}. Por ahora lo trae la venta del hilo, cada estación. Con la hilandería de Dale llegan los niños de la aldea.`, g: null };
  }
  if (S.era === 17) {                                   // en Yverdon pagan las familias la pensión de cada niño que hace su lección, y la ciudad cada estación
    if (esperanYv() > 0 && (S.mats.cosas || 0) + ninosYv().filter(n => n.c && !n.en).length > 0) return { t: `${pide}. Las familias pagan la pensión cuando la lección sale entera: arma la de cada niño que espera (toca el castillo).`, g: { x: ANCLA_CASTILLO_YV.x, y: ANCLA_CASTILLO_YV.y, abre: () => abrirLeccion() } };
    if (castilloYv()) return { t: `${pide}. Los traen las familias de los niños del castillo, más por el que entendió que por el que solo repitió, y la ciudad cada estación. Sin cosas del paseo no hay lección: recoge sus luces en la orilla y en la colina.`, g: null };
    return { t: `${pide}. Por ahora los trae la ciudad, cada estación, y crece con el renombre del instituto. Con el castillo llegan los niños.`, g: null };
  }
  if (S.era === 16) {                                   // en Florencia pagan los gremios y los clientes cada estación, y cada retablo entregado
    if (partesEsperan() > 0) return { t: `${pide}. Los paga el cliente cuando se entrega el retablo: elige quién pinta cada parte que espera (toca la bottega).`, g: { x: ANCLA_BOTTEGA_FL.x, y: ANCLA_BOTTEGA_FL.y, abre: () => abrirRetablo() } };
    if (bottegaFl()) return { t: `${pide}. Los traen los gremios cada estación y los retablos que entrega la bottega${talleresFl() ? ', y lo que mandan los talleres que abrieron tus aprendices' : ''}. ${encargoFl() ? 'El retablo del caballete se está pintando.' : 'El próximo encargo ya viene.'}`, g: null };
    return { t: `${pide}. Por ahora los traen los gremios y los clientes de la ciudad, cada estación, y crece con el renombre de tus maestros. Con la bottega llegan los encargos.`, g: null };
  }
  if (S.era === 15) {                                   // en Kaifeng paga la prefectura (la renta de las tierras de la escuela) y mandan a casa los que aprueban el examen
    if (candidatosEsperan() > 0) return { t: `${pide}. Los mandan a casa los que aprueban el examen (en ${relojCh(examenEn())}): elige cómo se prepara cada candidato que espera (toca la escuela de la prefectura).`, g: { x: PREFECTURA_CH.x, y: PREFECTURA_CH.y, abre: () => abrirExamen() } };
    if (prefecturaCh()) return { t: `${pide}. Los traen, sobre todo, los que aprobaron el examen: mientras gobiernan mandan a casa ${fmt(Math.round(sueldoCh() * EXAMEN_CADA))} ${monIco()} por estación (el que estudió para entender, más del triple que el que memorizó). Y la renta de las tierras de la escuela. El próximo examen, en ${relojCh(examenEn())}.`, g: null };
    return { t: `${pide}. Por ahora los trae la renta de las tierras de la escuela, cada estación, y crece con el renombre de tus maestros. Con la escuela de la prefectura llegan los candidatos al examen.`, g: null };
  }
  if (S.era === 20) {                                   // en Montevideo paga el presupuesto de la escuela, y la red del barrio cuando trabaja
    return { t: `${pide}. Llegan con el presupuesto de la escuela, cada estación, y con cada envío que llega a las casas: el programa paga la conexión y las horas de la red del barrio.`, g: null };
  }
  if (S.era === 19) {                                   // en el MIT pagan los fondos de la sala, cada estación, y cada proyecto terminado
    return { t: `${pide}. Los traen los fondos de la sala, cada estación, y cada proyecto que los niños terminan: las empresas y las fundaciones ponen máquinas donde la sala trabaja.`, g: null };
  }
  if (S.era === 13) {                                   // en Angicos pagan los fondos del convenio, cada estación, y el renombre de los círculos llenos
    return { t: `${pide}. Los traen los fondos del convenio, cada estación, y crecen con el renombre: los círculos llenos, con palabras que pesan, hacen que se hable de Angicos.`, g: null };
  }
  if (S.era === 12) {                                   // en Conwy el presupuesto llega solo (el condado y el Gobierno); ningún texto le pone precio a un niño
    const largo = saberesEpoca(12).filter(i => S.tecs[i] && S.tecs[i].fase !== 'sin').length < 3;   // la frase entera, solo al principio (a mano se repitió unas ocho veces)
    const solo = largo ? 'El presupuesto del pueblo llega solo, del condado y del Gobierno' : 'Llega solo, con el tiempo';
    if (alojarAbierto() && (S.esperanCw || []).length) return { t: `${pide}. ${solo}. Mientras, ${esperanNinosCw() === 1 ? 'un niño espera' : esperanNinosCw() + ' niños esperan'} en la sala: toca la sala del pueblo.`, g: { x: SALA_CW.rx, y: SALA_CW.ry } };
    return { t: largo ? `${pide}. El presupuesto del pueblo llega solo, del condado y del Gobierno, para la escuela, la sala y las casas que reciben: no hay que ir a buscarlo.` : `${pide}. ${solo}.`, g: null };
  }
  if (S.era === 11) {                                   // en Santiniketan pagan los fondos del áshram, cada estación, y la feria de invierno con lo del taller
    if (tallerSnListo() && hoyosSn().some(h => h && h.p === 'bancal')) return { t: `${pide}. El taller vende lo que hace con la cosecha de los bancales, cada estación, y en la feria de invierno mucho más: más bancales al sol, más paga.`, g: { x: FERIA_SN.x, y: FERIA_SN.y } };
    if (tallerSnListo()) return { t: `${pide}. Los trae la feria de invierno con lo que el taller hace de la cosecha: planta bancales al sol (toca la khoai).`, g: { x: KHOAI_SN.x0 + 2.4, y: KHOAI_SN.y0 + 1.6 } };
    return { t: `${pide}. Por ahora los traen los fondos del áshram, cada estación. Con el taller, la cosecha de los bancales se vende en la feria de invierno.`, g: null };
  }
  if (S.era === 10) {                                   // en París pagan las escuelas del mapa (más maestros donde hay ley, más paga) y el Estado, cada estación
    if (normalExAbierta() && (S.esperanEx || []).length) return { t: `${pide}. Los traen las escuelas del mapa: cuantos más maestros enseñan donde hay ley, más pagan. ${S.esperanEx.length === 1 ? 'Un normalista espera' : S.esperanEx.length + ' normalistas esperan'} destino: toca la Escuela Normal.`, g: { x: NORMAL_EX.x, y: NORMAL_EX.y } };
    if (normalExAbierta()) return { t: `${pide}. Los traen las escuelas del mapa (más maestros donde hay ley, más paga) y el Estado, cada estación.`, g: null };
    return { t: `${pide}. Por ahora los trae el Estado, cada estación. Con la Escuela Normal, los maestros que mandes a los países hacen escuelas que pagan.`, g: null };
  }
  if (S.era === 9) {                                    // en Ámsterdam pagan las tiradas de la prensa (lo que se vende), los libreros y la ciudad
    if (prensaAbierta() && !S.forma) return { t: `${pide}. La prensa está quieta: compón algo (toca la imprenta). Una vez armada la forma, cada tirada se vende sola.`, g: { x: PRENSA_AM.x, y: PRENSA_AM.y } };
    if (S.forma && S.forma.fase === 'tirar' && (S.mats.pliego || 0) < 1) return { t: `${pide}. La prensa se quedó sin papel: el molino de papel, sobre el bastión de la muralla, lo da. Recoge sus luces.`, g: { x: MOLINO_AM.x - 0.9, y: MOLINO_AM.y - 0.7 } };
    if (S.forma && S.forma.fase === 'tirar' && (S.demanda[S.forma.o] ?? 1) < 0.3) return { t: `${pide}. Ya casi nadie compra ${OBRAS_AM[S.forma.o].n}: el mercado está lleno. Compón otra cosa (toca la imprenta) y deja que la demanda vuelva sola.`, g: { x: PRENSA_AM.x, y: PRENSA_AM.y } };
    if (prensaAbierta()) return { t: `${pide}. Los traen las tiradas de la prensa (lo que se vende), los libreros y la ciudad, que paga sus escuelas.`, g: null };
    return { t: `${pide}. Por ahora los traen los libreros y la ciudad, cada estación; cuando haya prensa, cada tirada se venderá.`, g: null };
  }
  if (S.era === 8) {                                    // en París pagan los estacionarios (alquilan y venden las copias), las cuestiones disputadas y las rentas de cada estación
    if (licenciaDisponible()) return { t: `${pide}. Un bachiller espera su licencia en la sala de los maestros: dásela, y abrirá su escuela.`, g: { x: UNIVERSIDAD_PA.x, y: UNIVERSIDAD_PA.y } };
    if (campanaAbierta() && !(S.horario || []).includes('copiar') && scriptoriumAbierto()) return { t: `${pide}. Los libros copiados los alquilan y los venden los estacionarios: pon un tiempo de copiar en el horario (toca la campana).`, g: { x: CAMPANA_PA.x, y: CAMPANA_PA.y } };
    if (campanaAbierta() && disputaAbierta() && cuestionesPend() >= 2 && !(S.horario || []).includes('disputar')) return { t: `${pide}. Esperan ${cuestionesPend()} cuestiones en la Montaña, y los estudiantes pagan por oír una buena disputa: pon un tiempo de disputar en el horario (toca la campana).`, g: { x: CAMPANA_PA.x, y: CAMPANA_PA.y } };
    if ((S.libros || 0) > 0) return { t: `${pide}. Los traen la lección (los estudiantes pagan cada una en el tiempo de leer), los estacionarios que alquilan las copias${disputaAbierta() ? ', las cuestiones disputadas' : ''} y las rentas de cada estación.`, g: null };
    if (campanaAbierta()) return { t: `${pide}. Los traen la lección (en el tiempo de leer, los estudiantes pagan al maestro: la collecta) y las rentas de la abadía; cuando se copien libros, los estacionarios pagarán.`, g: null };
    return { t: `${pide}. Por ahora los traen las rentas de la abadía y el pago de los estudiantes, cada estación; cuando la campana parta el día, cada lección pagará, y cuando se copien libros, los estacionarios.`, g: null };
  }
  if (S.era === 7) {                                    // en Tenochtitlan pagan el tequio (el trabajo común de los que salieron del telpochcalli) y el tributo de las canoas
    if (palabraDisponible()) return { t: `${pide}. El anciano tiene la palabra lista para los jóvenes: escúchala, y el barrio gana renombre.`, g: { x: PALABRA_TE.x, y: PALABRA_TE.y } };
    if (nacidosPend() > 0 && telpoAbierto()) return { t: `${pide}. Hay un recién nacido esperando su escuela: preséntalo. Cada joven que sale del telpochcalli trabaja para el barrio, y eso paga.`, g: { x: PARTERA_TE.x, y: PARTERA_TE.y } };
    if ((S.egresTelpo || 0) > 0) return { t: `${pide}. Los traen el tequio, el trabajo común de los que salieron del telpochcalli, y el tributo de las canoas, cada estación.`, g: null };
    return { t: `${pide}. Por ahora los trae el tributo que llega en canoas, cada estación; cuando el telpochcalli forme a sus jóvenes, su trabajo pagará.`, g: null };
  }
  if (S.era === 6) {                                    // en Bagdad pagan los libreros (lo traducido se copia y se vende), las herencias del cadí y el Sawad
    if (herenciaDisponible()) return { t: `${pide}. El cadí tiene un reparto de herencia esperando: resuélvelo con el álgebra y el zoco paga.`, g: { x: CADI_BA.x, y: CADI_BA.y } };
    if (puedeTraducir()) return { t: `${pide}. Lo que más paga es traducir: cada obra que entra a la biblioteca la copian y la venden los libreros.`, g: { x: ESPERA_BA.x, y: ESPERA_BA.y } };
    if ((S.traducidas || 0) > 0) return { t: `${pide}. Los traen los libreros, que copian lo traducido, y el impuesto del Sawad, cada estación.`, g: null };
    return { t: `${pide}. Por ahora los trae el impuesto del Sawad, cada estación; cuando se traduzca, los libreros pagarán.`, g: null };
  }
  if (S.era === 5) {                                    // en Alejandría paga el fondo: lo catalogado se copia y se vende, y el rey paga el grano
    if (puedeCatalogar()) return { t: `${pide}. Lo que más paga es catalogar: cada rollo bien puesto entra al fondo, y los libreros pagan por copiar lo que se encuentra.`, g: { x: MUELLE_AL.x, y: MUELLE_AL.y } };
    if ((S.fondo || 0) > 0) return { t: `${pide}. Los trae el fondo de la Biblioteca (los libreros copian lo catalogado) y el tributo del grano, cada estación.`, g: null };
    return { t: `${pide}. Por ahora los trae el tributo del grano, cada estación; cuando lleguen los rollos y se cataloguen, el fondo pagará.`, g: null };
  }
  if (S.era === 2) return { t: `${pide}. Sellar las cuentas del templo y destapar los canales es lo que más paga; el resto entra solo con el tiempo.`, g: null };
  return { t: `${pide}. Van entrando solos con el tiempo, y más rápido cuanto mayor es nuestro renombre.`, g: null };
}
let consejoG = null, hayConsejo = false; // la guía del consejo vigente (clic en la tarjeta = viajar)
function pedirTallar(firma) {
  const n = cuentasPendientes();
  return { f: firma, t: n === 1 ? 'Quedó una cosa sin contar. Talla su muesca en el hueso: lo que se cuenta ya no se olvida, y el clan aprende más rápido.' : `Quedaron ${n} cosas sin contar. Tócalas en el hueso: cada toque talla hasta cinco, y lo contado ya no se olvida.`, g: { x: 5.3, y: 8.4 } };
}
const casaPl = (plural, singular) => /^(los|las) /i.test(LEX().casa) ? plural : singular; // «los talleres de Florencia aprenden», «la edubba aprende»
const nPl = (T, plural, singular) => /p$/.test(T.genero || '') ? plural : singular; // «las pinturas juntan polvo», no «junta»
// «junta polvo» era jerga sin explicar (juego de los agentes, 2026-10-20): qué le pasa al saber y el botón exacto que lo arregla
const polvoTxt = T => {   // pasada la gracia, el polvo cansa: dicho aquí, porque este consejo tapa al del ánimo bajo (jugando como Luis, 2026-10-20: el ☕ bajaba sin causa a la vista)
  const t = S.tecs[BALANCE.tecnologias.indexOf(T)], cansa = t && (t.vt || 0) > BALANCE.animo.gracia;
  const lo = typeof pron === 'function' ? pron(T.id) : nPl(T, 'los', 'lo'), ani = Math.round(S.animo) < animoMax() ? ` (☕ ${Math.round(S.animo)} de ${animoMax()})` : '';   // sin paréntesis de alarma con el ánimo al tope
  return cansa
    ? `${T.nombre} ${nPl(T, 'llevan', 'lleva')} tiempo sin enseñarse y ${nPl(T, 'rinden', 'rinde')} menos; el polvo viejo cansa a todos${ani}. Toca su chip en el dock y elige «${LEX().formar}».`
    : `Pasó la novedad ${minusNom(T.nombre).replace(/^el /, 'del ').replace(/^(la|los|las|lo|una|un) /, m => 'de ' + m)} y nadie ${lo} enseña todavía: ${nPl(T, 'rinden', 'rinde')} menos hasta que ${lo} formes. Toca su chip en el dock y elige «${LEX().formar}».`;
};
/* los demás saberes que ya se pueden pulir: el motor los pule en paralelo, y si la consejera nombra uno solo, quien la sigue
   al pie de la letra pule de a uno y la época se alarga (QA completo, 2026-10-03) */
function yOtrosAfinar(lista, i) {
  const n = lista.filter(k => k !== i && S.tecs[k] && S.tecs[k].fase === 'meseta' && (S.tecs[k].nivel || 0) < 3 && !(S.tecs[k].prof > 0) && S.apr >= profCosto(k)).length;
  return n === 0 ? '' : n === 1 ? ' Otro saber también puede pulirse a la vez: no hace falta esperar.' : ` Otros ${n} saberes también pueden pulirse a la vez: no hace falta esperar.`;
}
let pistaVoz = null; // la pista de un secreto: un texto con vencimiento que la consejera dice por encima de su consejo
function decirPistaConsejera(t, ms = 16000) { pistaVoz = { t, hasta: performance.now() + ms }; }   // 16 s en la burbuja (con 12 se iba antes de leerla)
function consejoActual() { // con una pista viva, la consejera de la época la dice primero (sin señalar nada); luego vuelve el consejo
  const c = consejoBase();
  if (pistaVoz && performance.now() < pistaVoz.hasta) {
    const A = ARCO_EPOCAS.find(a => a.era === S.era), v = c || (A && A.voz ? A.voz() : { f: 'La Mayor' });
    return { f: v.f, cara: v.cara, t: pistaVoz.t, ...(S.era === 12 && typeof SECRETO_CW !== 'undefined' ? { g: { x: SECRETO_CW.x, y: SECRETO_CW.y } } : {}) };   // CONWY: la radio queda fuera del encuadre del celular (cuarta partida a mano); con la pista, la cámara puede ir a ella
  }
  pistaVoz = null;
  return c;
}
function consejoBase() { // la LÍNEA DE TRABAJO: siempre hay un siguiente paso, dicho con la voz de la época
  if (S.era !== 1) return consejoEpoca(); // las Épocas 2+ comparten una espina; la 1 tiene su ramal (fuego, orilla, cuentas…)
  const dom = i => S.tecs[i] && S.tecs[i].fase === 'meseta';
  const firma = S.abuela === 2 ? 'La Abuela' : 'La Mayor';
  if (!S.fuegoDescubierto) return { f: 'La Mayor', t: 'Frota las varas junto al fogón apagado. La primera chispa cuesta: insiste.', g: { x: 6.5, y: 9.5, chip: 'chip-varas' } };
  if (S.fuego < 42) {
    if ((S.mats.lena || 0) >= 1) return { f: firma, t: 'El fuego tiene hambre. Tócalo y échale un tronco.', g: { x: 6.5, y: 9.5 } };
    const nl = colectibles.find(n => n.mat && n.mat.k === 'lena'), zl = querenciaDe('lena')[0];
    return { f: firma, t: nl ? 'El fuego pide leña y no tenemos. Su luz dorada ya está encendida: recógela.' : 'El fuego pide leña y no tenemos. ' + QUERENCIA_DICE.lena, g: nl ? { x: nl.x, y: nl.y } : { x: zl.x, y: zl.y } };
  }
  const orden = ordenSaberes();
  const vi = orden.find(i => S.tecs[i] && S.tecs[i].fase === 'valle' && polvoReal(i));
  if (vi !== undefined) {
    const T = BALANCE.tecnologias[vi];
    return { f: firma, t: S.apr >= T.formCosto ? polvoTxt(T) : `${T.nombre} ${nPl(T, 'juntan', 'junta')} polvo y el ánimo decae. Reunimos saber para encenderlo otra vez.`, g: { chip: 'chip-' + T.id } };
  }
  // AL ATARDECER, LA ABUELA AVISA (lista de cotejo B4): a ×5 la noche dura unos 12 s y la historia se escapaba
  if (abuelaCapPend() && !abuelaCapDisponible() && !((S.abuelaCd || 0) > 0) && atardece()) return { f: 'La Abuela', t: 'Esta noche tengo una historia para el clan. Cuando caiga el sol, ven a sentarte junto al fuego.', g: { x: LUGAR_PENSADOR.abuela[0], y: LUGAR_PENSADOR.abuela[1] } };
  if (abuelaCapDisponible()) return { f: 'La Abuela', t: 'Ven, siéntate conmigo junto al fuego. Tengo una historia para el clan.', g: { x: LUGAR_PENSADOR.abuela[0], y: LUGAR_PENSADOR.abuela[1] } };
  if (S.abuela === 1 && S.apr >= VISITAS.abuela.costo) return { f: 'La Mayor', t: 'Una anciana se sentó junto a nuestro fuego. Escucha lo que trae: los viejos guardan caminos.', g: { x: LUGAR_PENSADOR.abuela[0], y: LUGAR_PENSADOR.abuela[1] } }; // solo si alcanza para acogerla: si no, la voz baja al siguiente saber
  if (S.animo < animoMax() * 0.6 && !(S.teCd > 0) && S.apr >= teCosto()) return { f: firma, ...{ t: `El ánimo está bajo (${Math.round(S.animo)} de ${animoMax()}) y así se aprende más lento. Una pausa ${pausaTe()} lo levanta: está en el dock.`, g: { chip: 'chip-te' } } };   // el ánimo bajo no pasaba inadvertido (QA completo: cayó a 40/110 sin un consejo)
  if (cultivoActivo() && (S.cultivo || 0) >= 1) return { f: firma, t: 'El campo está dorado. Cosecha el grano antes de que se duerma la tarde.', g: { x: 5.4, y: 11.9 } };
  if (haySitioEnLaOrilla()) return { f: firma, t: S.alumnos - alumnosBien() > 0 ? `Hay pequeños aprendiendo a medias y en la orilla queda sitio. Sienta a uno junto a quien ya sabe: no hay que explicarle nada, basta hacerle un lugar.` : `En la orilla queda sitio. Sienta a otro pequeño junto a quien ya sabe: lo que saque del agua también alimenta al clan.`, g: { x: PESCA.x, y: PESCA.y } };
  if (cuentasPendientes() > 0) {
    // LA CUENTA NO TAPA EL CAMINO (lista de cotejo C1, 2026-09-29): desde que la pesca deja cuentas cada 20 s,
    // pedir tallar por UNA cuenta ocupaba a la consejera casi todo el tiempo. Aquí solo el signo y la piedra
    // entera (cinco esperando); con menos, lo pide más abajo, cuando no haya un saber que crear o encender.
    if (!S.signo && (S.abuelaCap || 0) >= 3) return { f: 'La Abuela', t: 'Esa marca ya no cabe en el hueso. Toma barro húmedo y presiónala ahí: que diga lo contado sin ser lo contado.', g: { x: 5.3, y: 8.4 } };
    if (cuentasPendientes() >= 5) return pedirTallar(firma);
  }
  // LA PRIMERA CACERÍA NO SE PIERDE POR SILENCIO. Sin esto, la consejera solo sugería cazar cuando
  // faltaban recursos: con la cesta llena podías dominar la cacería sin ver nunca su espectáculo (los
  // roles, las señales, el mamut invicto), que es donde vive su lección. Medido con el bot: el jugador
  // óptimo la lanzaba UNA vez o ninguna. Es una señal, no una cuota: la época cierra igual sin cazar.
  if (!(S.cazasHechas || 0) && cazaDisponible()) return { f: firma, t: 'Los jóvenes ya saben las señales y piden su primera cacería. Envía la partida: mirar el plan también es la lección.', g: { x: MAMUT_HOME.x, y: MAMUT_HOME.y } };
  const si = orden.find(i => S.tecs[i] && S.tecs[i].fase === 'sin');
  if (si !== undefined) {
    const T = BALANCE.tecnologias[si], mat = MAT_DE_TEC[si];
    if (mat && (S.mats[mat] || 0) < MAT_COSTO) {
      const M = MATERIALES.find(m => m.k === mat);
      if (mat === 'grano') return { f: firma, t: `Para ${minusNom(T.nombre)} falta 🌾 grano (${S.mats.grano || 0}/${MAT_COSTO}). El campo lo da: siembra y cosecha.`, g: { x: 5.4, y: 11.9 } };
      const nn = colectibles.find(n => n.mat && n.mat.k === mat);
      // si hay luz encendida te llevo a ELLA; si no, al sitio donde ese material se da, que es lo que
      // un mayor enseñaría de verdad: no "búscalo por ahí", sino "eso sale aquí"
      const zona = querenciaDe(mat)[0];
      return { f: firma, t: `Para ${minusNom(T.nombre)} falta ${M.emoji} ${M.n} (${S.mats[mat] || 0}/${MAT_COSTO}). ${nn ? 'Su luz dorada ya está encendida.' : QUERENCIA_DICE[mat] || `Las luces doradas ${S.era === 5 ? 'de la ciudad' : S.era === 4 ? 'del ágora' : S.era === 3 ? 'del valle' : S.era === 2 ? 'de la ribera' : 'de la estepa'} lo regalan.`}`, g: nn ? { x: nn.x, y: nn.y } : zona ? { x: zona.x, y: zona.y } : null };
    }
    if (S.pre < T.costo) return { ...faltanRecursos(T), f: firma };
    return { f: firma, t: `Ya podemos crear ${minusNom(T.nombre)}. Su ficha espera en el dock.`, g: { chip: 'chip-' + T.id } };
  }
  const fo = orden.find(i => S.tecs[i] && S.tecs[i].fase !== 'meseta');
  if (fo !== undefined) {
    const T = BALANCE.tecnologias[fo], e = ESCENAS_SABER.find(e2 => e2.i === fo);
    return { f: firma, t: S.tecs[fo].fase === 'novedad' ? `${T.nombre} ${nPl(T, 'son', 'es')} la novedad y ${nPl(T, 'rinden', 'rinde')} con todo. Aprovecha su impulso.` : `El saber ${deNom(T.nombre)} prende de guía en guía. Dale su tiempo.`, g: e ? { x: e.x, y: e.y } : null };
  }
  const milenios = S.ganadoF && S.signo && S.era !== ULTIMA_EPOCA && memoriaLlena();   // con los Milenios listos, primero ellos
  if (!milenios && cuentasPendientes() > 0 && multCuenta() < 1 + CUENTA_TOPE - 1e-9) return pedirTallar(firma); // lo contado aún suma al saber
  if (abuelaCapPend()) { // historia ganada, pero el momento es la velada: el ritmo también enseña
    return { f: 'La Abuela', t: (S.abuelaCd || 0) > 0 ? 'Una historia por noche, no más: lo contado debe asentarse. Mañana sigo.' : 'Las historias se cuentan de noche, junto al fuego vivo. Cuando caiga el sol, ven a sentarte.', g: { x: LUGAR_PENSADOR.abuela[0], y: LUGAR_PENSADOR.abuela[1] } };
  }
  if (S.ganadoF) {
    // En la frontera no hay milenios que cruzar: la Abuela despide, y el valle queda para quedarse en él.
    // (Las líneas de los Milenios, abajo, son andamio: despiertan cuando ULTIMA_EPOCA avance más allá del 1.)
    if (S.era === ULTIMA_EPOCA) return { f: 'La Abuela', t: 'Ya está todo aprendido, y el fuego sigue encendido. Quédate el rato que quieras: mira crecer el campo, escucha el río, deja pasar las estaciones.', g: null };
    if (!S.signo) return { f: 'La Abuela', t: 'Ahora cuenta tú. Cuando el rebaño vuelva al cerco al anochecer, talla esa cuenta en el hueso: sin esa marca, los milenios no tienen por dónde empezar.', g: { x: 5.3, y: 8.4 } };
    const ok = memoriaLlena();
    return ok ? { f: 'La Abuela', t: 'Ya no nos cabe más en la memoria: lo que aprendemos se nos empieza a olvidar. Hace falta escribirlo. Deja pasar los milenios: el chip «Milenios» espera en el dock.', g: { chip: 'chip-inv' } }
              : { f: 'La Abuela', t: 'Todo lo aprendido madura solo. Cuando la memoria del clan esté llena, cruzaremos los milenios.', g: null };
  }
  // LA PERFECCIÓN CIERRA LA ÉPOCA (terminados en 15-economia): la voz recorre los DIEZ saberes, no el
  // orden del momento (que en la edad 2 pliega los del fogón ya aprendidos), y no se calla cuando no
  // alcanza el saber: si el cierre espera el pulido, la consejera lo dice.
  const pulir = S.edad >= 2 ? ORDEN_PALEO.concat(ORDEN_NEO) : orden;
  const pi = pulir.find(i => dom(i) && (S.tecs[i].nivel || 0) < 3 && !(S.tecs[i].prof > 0));
  if (pi !== undefined) {
    const T = BALANCE.tecnologias[pi], et = (S.tecs[pi].nivel || 0) + 1;
    return S.apr >= profCosto(pi)
      ? { f: firma, t: `${T.nombre} ${nPl(T, 'pueden', 'puede')} afinarse. Perfecciona su etapa ${et}/3 desde su ficha.${yOtrosAfinar(pulir, pi)}`, g: { chip: 'chip-' + T.id } }
      : { f: firma, t: `${aNom(T.nombre)} le falta pulir la etapa ${et}/3. Reunimos saber 📖 para afinar${pron(T.id)}.`, g: { chip: 'chip-' + T.id } };
  }
  const pu = pulir.find(i => S.tecs[i] && S.tecs[i].prof > 0);
  if (pu !== undefined) {
    const T = BALANCE.tecnologias[pu];
    return { f: firma, t: `El clan pule ${minusNom(T.nombre)}: cada etapa asienta lo aprendido. Dale su tiempo.`, g: { chip: 'chip-' + T.id } };
  }
  return { f: firma, t: 'El fuego está vivo y el clan aprende solo. Vuelve cuando la brasa pida leña.', g: null };
}
/* LA CONSEJERA DE LAS ÉPOCAS 2+ (la C del motor). La misma espina para todas: lo que decae, el
   pensador que espera, el siguiente saber, quien enseña, lo que se forma, la compuerta del cierre, la
   investigación y el descanso. La VOZ y los textos de época viven en su entrada de ARCO_EPOCAS (15):
   época nueva = una entrada. La puerta donde esperan los pensadores es la misma para todos (20-main). */
const PUERTA = { x: 10.3, y: 9.1 };
const ESPERA_PENSADOR = { // el convite de cada visita, dicho por la voz de la época
  resnick: 'Llegó Mitchel Resnick, por la avenida, con Scratch en una laptop: viene como herencia, desde el MIT. Recíbelo junto a la plaza con wifi: dice que lo que se comparte vuelve rehecho.',
  papert: 'Llegó Seymour Papert, por el puente de Harvard, con su libro bajo el brazo: Mindstorms. Recíbelo en la avenida: dice que un programa que falla no se borra, se depura.',
  freireAn: 'Llegó de Recife, de visita, Paulo Freire: los círculos son nuestros, pero el sistema es suyo. Recíbelo en el camino de Natal: dice que hay que leer el mundo antes que la palabra.',
  isaacs: 'Llegó de Cambridge Susan Isaacs, la de la encuesta de los evacuados: trae una carpeta con lo que escribieron los niños. Recíbela en la calle mayor: dice que hay que preguntarles a ellos.',
  tagore: 'Volvió de viaje Gurudev, como le dicen aquí: Rabindranath Tagore. Viene por el camino de Bolpur, con la ropa del tren todavía. Recíbelo: trae una idea para los árboles que se tocan.',
  enheduanna: 'Una sacerdotisa espera con una tablilla propia bajo el brazo. Recíbela: un canto con nombre y apellido es algo que los escribas querrán copiar.',
  ptahhotep: 'El viejo visir espera sin apuro en la puerta. Recíbelo: quien enseña a escuchar, enseña dos veces.',
  owen: 'Delante de su casa espera un hombre de levita que mira el patio de la escuela: Robert Owen, el yerno de Dale. Recíbelo: dice que el carácter se forma, no nace hecho, y que los más chicos no tienen que estar en el molino.',
  rousseau: 'En el camino de la colina espera, como espera una herencia, un hombre de caftán y gorro de piel: Jean-Jacques Rousseau. Recíbelo: dice que la primera educación debe ser negativa, y que el niño aprende de las cosas antes que de las palabras.',
  vittorino: 'En la cabeza del puente espera un maestro bajito, de túnica gastada, que llega de Mantua: Vittorino da Feltre, el de la Casa Giocosa. Recíbelo: dice que un muchacho aprende mejor si también juega, corre y lee, y que en la escuela caben los pobres y las niñas.',
  zhuxi: 'Por la puerta de la ciudad entra un letrado de túnica sencilla con un libro bajo el brazo: Zhu Xi. Nació tres años después de que cayera Kaifeng y nunca la vio; viene como recuerdo, de un siglo que todavía no llega. Recíbelo: dice que leer para aprobar no es leer, y que hay que leer despacio, pensar y aplicarlo a uno mismo.',
  quintiliano: 'Un rétor de Calagurris, en Hispania, espera en la Vía Sacra con un rollo bajo el brazo: Quintiliano, el primero al que el Estado le paga por enseñar. Recíbelo: dice que los azotes no enseñan nada, y que a cada niño hay que mirarlo como distinto.',
  bloom: 'En la parada se baja un señor de anteojos con una carpeta llena de gráficos: Benjamin Bloom, que en 1984 midió cuánto más aprende el que tiene un tutor. Viene como recuerdo, de cuarenta años atrás. Recíbelo: dice que el problema nunca fue el tutor, sino que no alcanzaban para todos.',
  sarmiento: 'En la puerta del pabellón argentino espera un baúl con un libro arriba: De la educación popular (1849), de Domingo Faustino Sarmiento, que murió en Asunción en septiembre de 1888. Recíbelo: decía que los maestros tienen que viajar en las dos direcciones.',
  comenio: 'Un viejo de barba blanca acaba de bajar de un barco en el muelle del IJ, con un baúl de manuscritos: su casa de Leszno ardió con todos sus papeles. Es Comenio. Recíbelo: dice que hay que enseñar todo a todos.',
  abelardo: 'Un maestro famoso espera al pie del Petit Pont, rodeado de estudiantes que lo siguieron desde la Montaña. Recíbelo: dice que dudando llegamos a preguntar, y preguntando, a la verdad.',
  neza: 'Una canoa de Texcoco acaba de llegar al embarcadero: el señor poeta, Nezahualcóyotl, espera con sus flores y sus cantos. Recíbelo: dice que solo la flor y el canto quedan en la tierra.',
  hunayn: 'Un médico con un fajo de manuscritos bajo el brazo espera en la puerta de la Casa de la Sabiduría. Recíbelo: dice que una traducción mal hecha es peor que ninguna, y que traducir se enseña.',
  hipatia: 'Una mujer con el manto de los filósofos espera en la puerta del Museo, con los Elementos bajo el brazo. Recíbela: explica a Euclides y a Platón en la calle, a quien quiera escucharla.',
  socrates: 'Un hombre descalzo espera en la plaza y ya le hizo tres preguntas a un muchacho. Recíbelo: dice que no sabe nada, y es lo más peligroso que ha entrado al ágora.',
  dewey: 'El profesor Dewey espera en la puerta, mirando el huerto. Recíbelo: dice que ahí hay más lecciones que en cualquier lámina.',
  skinner: 'El profesor Skinner espera junto a la puerta con su máquina. Recíbelo y decide con calma: la eficiencia también cobra.',
  freire: 'Paulo Freire llegó conversando con los vecinos y espera en la puerta. Recíbelo: quiere que el aula hable con el pueblo, y de noche.'
};
/* YVERDON: con Rousseau adoptado la consejera es él (como Vittorino en Florencia), pero justo él no habla del instituto de
   niñas (la Sophie del Emilio es la mujer hecha para el hombre): ese consejo lo dice Rosette Kasthofer, que lo dirigía */
function hayQuePulirYa() { // un saber aprendido a medio pulir que ya se puede pagar: la consejera no lo calla tras un verbo de la época (Alejandría: el papiro tapaba la perfección 17 min)
  return ordenSaberes().some(i => S.tecs[i] && S.tecs[i].fase === 'meseta' && (S.tecs[i].nivel || 0) < 3 && !(S.tecs[i].prof > 0) && S.apr >= profCosto(i));
}
function consejoEpoca() {
  const c = consejoEpoca0();
  if (c && S.era === 17 && c.cara === 'rousseau' && /instituto de niñas/.test(c.t || '')) return { ...c, f: 'Rosette Kasthofer', cara: 'rosette' };
  return c;
}
function consejoEpoca0() {
  const A = ARCO_EPOCAS.find(a => a.era === S.era) || ARCO_EPOCAS.find(a => a.desde && ordEra(S.era) > ordEra(a.era));
  if (!A || !A.voz) return null; // época sin voz declarada: mejor callar que inventar
  const { f, cara } = A.voz(), L = LEX(), orden = ordenSaberes();
  const vi = orden.find(i => S.tecs[i] && S.tecs[i].fase === 'valle' && polvoReal(i));
  if (vi !== undefined) {
    const T = BALANCE.tecnologias[vi];
    return { f, cara, t: S.apr >= T.formCosto ? polvoTxt(T) : `${T.nombre} ${nPl(T, 'juntan', 'junta')} polvo y el ánimo decae. Reunimos saber para ${L.formar.toLowerCase()}.`, g: { chip: 'chip-' + T.id } };   // sin «otra vez», en todas las épocas: un saber solo junta polvo al pasar su novedad, antes de formarse nunca (15-economia, la única entrada a 'valle'; partidas a mano del MIT y Conwy, 2026-12-01)
  }
  if (S.era === 17 && S.tecs[100] && S.tecs[100].fase === 'valle' && !polvoReal(100)) {   // el castillo recién creado: no junta polvo, pero tampoco enseña hasta tener maestros
    const T = BALANCE.tecnologias[100];
    return { f, cara, t: S.apr >= T.formCosto ? 'El castillo está creado, pero todavía nadie sabe usarlo. Forma a sus maestros desde su ficha: con ellos llegan los niños.' : 'El castillo está creado, pero todavía nadie sabe usarlo. Reunimos saber 📖 para formar a sus maestros: con ellos llegan los niños.', g: { chip: 'chip-' + T.id } };
  }
  for (const k of ['enheduanna', 'ptahhotep', 'socrates', 'hipatia', 'quintiliano', 'hunayn', 'zhuxi', 'abelardo', 'vittorino', 'neza', 'comenio', 'rousseau', 'owen', 'sarmiento', 'tagore', 'isaacs', 'freireAn', 'papert', 'resnick', 'bloom', 'dewey', 'skinner', 'freire']) // la visita que ya podemos recibir
    if (estadoPensador(k) === 1 && S.apr >= VISITAS[k].costo) return { f, cara, t: ESPERA_PENSADOR[k], g: k === 'hunayn' ? { x: PUERTA_CASA_BA.x, y: PUERTA_CASA_BA.y } : k === 'neza' ? { x: ESPERA_NEZA_TE.x, y: ESPERA_NEZA_TE.y } : k === 'abelardo' ? { x: ESPERA_ABELARDO_PA.x, y: ESPERA_ABELARDO_PA.y } : k === 'comenio' ? { x: ESPERA_COMENIO_AM.x, y: ESPERA_COMENIO_AM.y } : k === 'resnick' ? { x: ESPERA_RESNICK_MVD.x, y: ESPERA_RESNICK_MVD.y } : k === 'papert' ? { x: ESPERA_PAPERT_MIT.x, y: ESPERA_PAPERT_MIT.y } : k === 'freireAn' ? { x: ESPERA_FREIRE_AN.x, y: ESPERA_FREIRE_AN.y } : k === 'isaacs' ? { x: ESPERA_ISAACS_CW.x, y: ESPERA_ISAACS_CW.y } : k === 'tagore' ? { x: ESPERA_TAGORE_SN.x, y: ESPERA_TAGORE_SN.y } : k === 'sarmiento' ? { x: ESPERA_SARMIENTO_EX.x, y: ESPERA_SARMIENTO_EX.y } : k === 'quintiliano' ? { x: ESPERA_QUINTILIANO_RO.x, y: ESPERA_QUINTILIANO_RO.y } : k === 'zhuxi' ? { x: ESPERA_ZHUXI_CH.x, y: ESPERA_ZHUXI_CH.y } : k === 'vittorino' ? { x: ESPERA_VITTORINO_FL.x, y: ESPERA_VITTORINO_FL.y } : k === 'rousseau' ? { x: ESPERA_ROUSSEAU_YV.x, y: ESPERA_ROUSSEAU_YV.y } : k === 'owen' ? { x: ESPERA_OWEN_NL.x, y: ESPERA_OWEN_NL.y } : k === 'bloom' ? { x: ESPERA_BLOOM_FU.x, y: ESPERA_BLOOM_FU.y } : { ...PUERTA } };
  if (himnoDisponible()) // la noche de la sacerdotisa manda sobre todo lo demás: es una vez por noche
    return { f, cara, t: 'La sacerdotisa mira la estrella del Eanna. Tócala y escucha el himno: la casa entera se serena.', g: { x: LUGAR_PENSADOR.enheduanna[0], y: LUGAR_PENSADOR.enheduanna[1] } };
  if (S.animo < animoMax() * 0.6 && !(S.teCd > 0) && S.apr >= teCosto() && !campanaAbierta()) return { f, cara, ...{ t: `El ánimo está bajo (${Math.round(S.animo)} de ${animoMax()}) y así se aprende más lento. Una pausa ${pausaTe()} lo levanta: está en el dock.`, g: { chip: 'chip-te' } } };   // el ánimo bajo (QA completo)
  if (herenciaDisponible() && (S.manuscritos || []).length < 3) // el cadí espera, pero no tanto como para dejar la mesa vacía
    return { f, cara, t: 'En el zoco, el cadí tiene un reparto de herencia: un padre, tres hijos y una deuda. Tócalo: el reparto cuadra al estilo de al-Juarismi (restaurar y equilibrar) y el zoco paga.', g: { x: CADI_BA.x, y: CADI_BA.y } };
  if (sombraDisponible()) // el mediodía del verano no espera: la sombra se mide una vez por año
    return { f, cara, t: 'Es mediodía en el solsticio: en Siene el sol cae a pique en el pozo. Toca la vara y mide su sombra: con ella se mide la Tierra.', g: { x: VARA_AL.x, y: VARA_AL.y } };
  if (S.era === 2 && (S.azolves || []).length >= 2) { const [ax, ay] = AZOLVE_SITIOS[S.azolves[0]];
    return { f, cara, t: 'El limo va tapando los canales: la corvea espera tu brazo. Toca las manchas que laten y la ciudad paga.', g: { x: ax, y: ay } }; }
  if (S[A.flag]) { // la época ya cerró: el paso de época habla ANTES que los verbos (que siguen pagando, pero ya no son el camino)
    if (S.era === ULTIMA_EPOCA && A.frontera) return { f, cara, t: A.frontera, g: null }; // en la frontera se despide, no se promete
    if (!A.inv) return { f, cara, t: A.invLista, g: { chip: 'chip-gen' } }; // la última época: la generación
    return S.apr >= A.inv ? { f, cara, t: chipCruce(A.invLista), g: { chip: 'chip-inv' } } : { f, cara, t: A.invFalta, g: null };
  }
  if (A.manos) { const m = A.manos(); if (m) return { f, cara, ...m }; } // los verbos propios de la época piden mano
  const si = orden.find(i => S.tecs[i] && S.tecs[i].fase === 'sin');
  if (si !== undefined) {
    const T = BALANCE.tecnologias[si];
    const mat = MAT_DE_TEC[si]; // el material de la época también se dice (la 1 lo hace en su ramal)
    if (mat && (S.mats[mat] || 0) < MAT_COSTO) {
      const M = MATERIALES.find(m2 => m2.k === mat), nn = colectibles.find(n => n.mat && n.mat.k === mat);
      const zona = querenciaDe(mat)[0];
      return { f, cara, t: `Para ${minusNom(T.nombre)} ${/s$/.test(M.n) ? 'faltan' : 'falta'} ${M.n} ${M.emoji} (${S.mats[mat] || 0} de ${MAT_COSTO}). ${nn ? `Hay ${M.emoji} brillando en el suelo, donde te señalo: un toque y se recoge.` : QUERENCIA_DICE[mat] || ''}`, g: nn ? { x: nn.x, y: nn.y } : zona ? { x: zona.x, y: zona.y } : null };
    }
    if (S.pre < T.costo) {
      if (ordEra(S.era) >= 12 && (S.kermCd || 0) <= 0 && S.apr >= kermesseCosto())
        return { f, cara, t: `Para ${minusNom(T.nombre)} faltan ${fmt(T.costo - S.pre)} ${monIco()}. Una kermesse los junta de una: la comunidad dona al ver lo aprendido.`, g: { chip: 'chip-kerm' } };
      return { ...faltanRecursos(T), f, cara };
    }
    return { f, cara, t: `Ya podemos ${L.comprar.toLowerCase()} ${minusNom(T.nombre)}. Su ficha espera en el dock.`, g: { chip: 'chip-' + T.id } };
  }
  if (S.alumnos > alumnosBien() && S.docentes < maxDocentes() && S.pre >= costoDocente() * 2)
    return { f, cara, t: `En ${L.casa} hay más aprendices que atención. Suma ${L.docente === 'Escriba' ? 'otro escriba' : L.docente === 'Maestro' ? 'otro maestro' : 'otro docente'}: el chip 👩‍🏫 espera.`, g: { chip: 'chip-doc' } };
  const fo = orden.find(i => S.tecs[i] && S.tecs[i].fase !== 'meseta');
  if (fo !== undefined) {
    const T = BALANCE.tecnologias[fo];
    return { f, cara, t: S.tecs[fo].fase === 'novedad' ? `${T.nombre} ${nPl(T, 'son', 'es')} la novedad y ${nPl(T, 'rinden', 'rinde')} con todo. Aprovecha su impulso.` : `${T.nombre}: ${L.formandoTxt} Dale su tiempo.`, g: { chip: 'chip-' + T.id } };
  }
  // la perfección habla ANTES que la compuerta del pensador: el cierre (terminados) también la espera,
  // y sin esta voz la tarjeta cantaría «los saberes están completos» con etapas a medio pulir
  const pi = orden.find(i => S.tecs[i] && S.tecs[i].fase === 'meseta' && (S.tecs[i].nivel || 0) < 3 && !(S.tecs[i].prof > 0));
  if (pi !== undefined) {
    const T = BALANCE.tecnologias[pi], et = (S.tecs[pi].nivel || 0) + 1;
    return S.apr >= profCosto(pi)
      ? { f, cara, t: `${T.nombre} ${nPl(T, 'pueden', 'puede')} afinarse. Perfecciona su etapa ${et}/3 desde su ficha.${yOtrosAfinar(orden, pi)}`, g: { chip: 'chip-' + T.id } }
      : { f, cara, t: `${aNom(T.nombre)} le falta pulir la etapa ${et}/3. Reunimos saber 📖 para afinar${pron(T.id)}.`, g: { chip: 'chip-' + T.id } };
  }
  if (A.pensador && !A.pensador() && !S[A.flag]) // todo aprendido, pero la época no cierra sin su pensador
    return { f, cara, t: `Los saberes están completos, pero falta ${A.pensadorTema}. Reunimos saber 📖 para recibir la visita.`, g: { ...PUERTA } };
  return { f, cara, t: A.idle, g: null };
}
/* EL HIMNO DE ENHEDUANNA. Adoptada, la sacerdotisa no se queda muda: de noche canta a Inanna desde
   su rincón, y escucharla serena a la casa (una vez por noche, como las historias de la Abuela: el
   ritmo es la lección). Su Nin-me-šara es el primer poema FIRMADO de la historia. */
function himnoDisponible() {
  return S.era === 2 && S.enheduanna === 2 && luzDia() < 0.45 && (S.himnoCd || 0) <= 0;
}
function cantarHimno() {
  if (!himnoDisponible()) return;
  S.himnoCd = 90; S.himnos = (S.himnos || 0) + 1;
  S.himnoEco = 150; // EL ECO DEL CANTO (2026-08-23, la regla de Enheduanna, de su propia cita: «lo que se canta de noche, que el escriba lo copie al mediodía»): una vuelta entera del sol en que cada copia corregida cuenta doble para la mano
  const antes = S.animo;
  S.animo = Math.min(animoMax(), S.animo + 12);
  const sube = Math.round(S.animo - antes);
  himnoGlowT = tFrame; // la estrella del Eanna arde con el canto
  sfx.canto(); jubilo();
  toast(`🌙 <b>El himno a Inanna.</b> «Señora de todos los poderes divinos, luz resplandeciente, mujer justa vestida de esplendor»: Enheduanna canta hacia la estrella y la casa entera se serena${sube > 0 ? ` (<b>+${sube} de ánimo</b>)` : ''}. Y el canto queda en el aire: hasta la próxima noche, <b>cada copia corregida cuenta doble para la mano</b>. Lo que se canta de noche, el escriba lo copia al mediodía.`, 14000);
  fx.anillos.push({ born: performance.now(), x: LUGAR_PENSADOR.enheduanna[0], y: LUGAR_PENSADOR.enheduanna[1] });
  renderHUD(); guardar();
}
/* LA CORVEA DEL CANAL. El limo que regala la crecida también TAPA los canales, y destaparlos era el
   trabajo comunitario por excelencia de Sumer: la corvea. Aquí es el verbo que reparte el juego
   activo por el sur del mapa: el azolve aparece, late, y tu brazo lo destapa. Sin castigo (cozy):
   el canal tapado solo espera; destaparlo paga. */
const AZOLVE_SITIOS = [[7.2, 11.33], [12.0, 10.93], [9.35, 13.6], [13.0, 12.6], [10.45, 11.02]];
function destaparAzolve(idx) {
  if (!(S.azolves || []).includes(idx)) return;
  S.azolves = S.azolves.filter(i => i !== idx);
  const b = Math.round((16 + 6 * S.rep) * manoBono());
  S.pre += b;
  const [ax, ay] = AZOLVE_SITIOS[idx];
  fx.pops.push({ x: ax, y: ay - 0.4, txt: '+' + fmt(b) + ' ' + monIco(), born: performance.now() });
  fx.anillos.push({ born: performance.now(), x: ax, y: ay });
  sfx.azolve(); // el agua que vuelve a correr: voz propia (antes, «recoger»)
  if (!S.vioAzolve) { S.vioAzolve = true; toast('⛏️ <b>La corvea del canal.</b> El mismo limo que regala la crecida va tapando los canales, y destaparlos era el trabajo de todos, cada año. La ciudad paga el brazo: toca el limo cuando lo veas latir.', 12000); }
  renderHUD(); guardar();
}
/* ---------- LOS VERBOS DE EGIPTO (docs/era3-plan.md, plan firme 2026-08-24) ----------
   UN solo loop protagonista de dos toques y una ELECCIÓN espacial: el patio de las lascas (practicar,
   gratis) y la mesa del papiro (pasar, caro). Ambos consumen del mismo pool de ejercicios: elegir
   dónde errar ES el gesto. La corrección roja NO es verbo: es la devolución del maestro dentro del
   loop (la regla 5 del plan: clonar el espejo de Sumer era el riesgo c22). */
function oficioBono() { return 1 + Math.min(0.35, (S.practicas || 0) * 0.02); } // EL OFICIO DE LA PIEDRA: cada práctica devuelta mejora los papiros para siempre (paso 2%: el tope cae a ~22 prácticas, ~2/3 de la partida medida)
function practicasPorPapiro() { // LA COMPUERTA QUE SE RELAJA: 3 al inicio, 2 con el oficio a medias, 1 de maestro. Nunca 0: hasta el experto borronea (era3-plan)
  const b = oficioBono() - 1;
  return b >= 0.32 ? 1 : b >= 0.16 ? 2 : 3;
}
function kemytApuro() { // la Kemyt dominada apura los ejercicios del patio: el currículo alimenta la mesa (acople, hermano de tablillaCanasto)
  return S.tecs[22] && S.tecs[22].fase === 'meseta' ? 0.12 * (1 + nivelTec(22)) : 0;
}
const PATIO_LASCAS = { x: 9.8, y: 7.4 }, MESA_PAPIRO = { x: 11.0, y: 5.6 }; // la mesa en arena despejada, no contra la pared de la Casa
function puedePasarPapiro() { // ¿la mesa del papiro está lista para el evento? (ejercicio + compuerta cumplida + hoja)
  return S.era === 3 && (S.ejerPend || 0) > 0 && (S.practCred || 0) >= practicasPorPapiro() && (S.mats.papiro || 0) > 0;
}
function puedeArriesgarPapiro() { // pasar SIN ensayar lo bastante: se puede, pero puede salir borroneado (la ficha y el clic de la mesa lo aceptan; el halo dorado sigue marcando solo lo ensayado)
  return S.era === 3 && (S.ejerPend || 0) > 0 && (S.mats.papiro || 0) > 0 && (S.practCred || 0) < practicasPorPapiro();
}
function practicarEnPiedra() { // el toque barato: la lasca no cobra los errores
  if (S.era !== 3 || (S.ejerPend || 0) < 1) return;
  S.ejerPend--;
  S.lascas = (S.lascas || 0) + 1; // el montón del patio crece (la arqueología literal; su dibujo llega con la tanda visual)
  const marca = S.tecs[21] && S.tecs[21].fase === 'meseta'; // sin la paleta dominada no hay rojo del maestro: el intento no acredita (el ORDEN la ofrece antes, así que casi no pasa)
  if (marca) {
    S.practicas = (S.practicas || 0) + 1;
    S.practCred = (S.practCred || 0) + 1;
    if (S.ptahhotep === 2) { // LA PALETA-DIÁLOGO (la regla transformada, c23): con el arte de escuchar, la devolución además FORMA al aprendiz que la recibe
      const fi = S.tecs.findIndex(t2 => t2 && t2.fase === 'formando');
      if (fi >= 0) {
        S.tecs[fi].t = Math.max(0, S.tecs[fi].t - (S.tecs[fi].dur || BALANCE.tecnologias[fi].formDur) * 0.10); // el paso exacto lo afina el bot
        fx.pops.push({ x: MESA_PAPIRO.x, y: MESA_PAPIRO.y - 0.5, txt: '🪷 la escucha enseña', born: performance.now() });
      }
    }
  }
  const b = Math.round(tasa() * (2 + nivelTec(31))); S.apr += b; S.aprTotal += b; // practicar paga saber CHICO: el gesto entrena la mano, pero el que enseña de verdad es el texto terminado (ver pasarAlPapiro)
  fx.pops.push({ x: PATIO_LASCAS.x, y: PATIO_LASCAS.y - 0.3, txt: marca ? `práctica ${S.practCred}/${practicasPorPapiro()} · +${fmtS(b)} 📖` : 'sin el rojo aún', born: performance.now() });
  fx.anillos.push({ born: performance.now(), x: PATIO_LASCAS.x, y: PATIO_LASCAS.y });
  sfx.raspa(); // el cálamo raspa la caliza: la voz propia del gesto
  if (!S.vioOstracon) { S.vioOstracon = true; toast('🪨 <b>La piedra no cobra los errores.</b> Cada ejercicio se puede ensayar en una lasca gratis: el maestro la devuelve marcada en rojo, y ese rojo cuenta. Cuando el maestro vea prácticas suficientes, lo ensayado puede pasar al papiro, que sí paga.', 13000); }
  renderHUD(); guardar();
}
function pasarAlPapiro() { // el toque caro: lo ensayado se vuelve permanente, y se siente EVENTO (meta: ~10-14 por partida)
  if (S.era !== 3 || (S.ejerPend || 0) < 1 || (S.mats.papiro || 0) < 1) return;
  const pp = practicasPorPapiro(), alcanza = (S.practCred || 0) >= pp;
  if (!alcanza) { // PASAR SIN ENSAYAR: con probabilidad falta/pp sale borroneado (gasta hoja y prácticas, paga la mitad, no suma papiro y el ejercicio sigue pendiente)
    const falta = pp - (S.practCred || 0);
    S.practCred = 0;
    if (Math.random() < falta / pp) {
      S.mats.papiro--;
      const bm = Math.round((280 + 60 * S.rep) * oficioBono() * 0.5); S.pre += bm;
      const bam = Math.round(tasa() * 18 * 0.5); S.apr += bam; S.aprTotal += bam;
      fx.pops.push({ x: MESA_PAPIRO.x, y: MESA_PAPIRO.y - 0.35, txt: `+${fmt(bm)} ${monIco()} · borroneado`, born: performance.now() });
      fx.pops.push({ x: MESA_PAPIRO.x + 0.7, y: MESA_PAPIRO.y - 0.75, txt: `+${fmtS(bam)} 📖`, born: performance.now() + 300 });
      fx.anillos.push({ born: performance.now(), x: MESA_PAPIRO.x, y: MESA_PAPIRO.y });
      toast('📃 <b>Salió borroneado:</b> faltó ensayar en la piedra. La hoja se guarda para envolver; el ejercicio sigue esperando.', 7000);
      renderHUD(); guardar();
      return;
    }
  }
  S.ejerPend--;
  if (alcanza) S.practCred -= pp; // (sin ensayo suficiente, las prácticas que hubiera ya se gastaron arriba)
  S.mats.papiro--;
  S.papiros = (S.papiros || 0) + 1;
  const b = Math.round((280 + 60 * S.rep) * oficioBono()); S.pre += b; // EL EVENTO paga como evento: pocos papiros, caros (la marea del plan)
  const ba = Math.round(tasa() * 18); S.apr += ba; S.aprTotal += ba; // y el texto que entra al archivo ENSEÑA: la página terminada vale más saber que veinte ensayos (con esto, pasar temprano alimenta la escalera de la época: la elección no tiene dueño)
  fx.pops.push({ x: MESA_PAPIRO.x + 0.7, y: MESA_PAPIRO.y - 0.75, txt: `+${fmtS(ba)} 📖`, born: performance.now() + 300 });
  fx.pops.push({ x: MESA_PAPIRO.x, y: MESA_PAPIRO.y - 0.35, txt: `+${fmt(b)} ${monIco()} · 📃 al archivo`, born: performance.now() });
  fx.anillos.push({ born: performance.now(), x: MESA_PAPIRO.x, y: MESA_PAPIRO.y });
  sfx.papiro(); jubilo(); // el frote de la hoja y su acorde: el EVENTO suena a evento
  if (!S.vioPapiro) { S.vioPapiro = true; toast('📃 <b>Del ensayo al papiro.</b> Lo practicado en la piedra se escribe limpio en la hoja cara: paga fuerte y entra al archivo de la Casa. Cada papiro que ves aquí se pagó con lascas llenas de intentos.', 12000); }
  renderHUD(); guardar();
}
/* LOS LINDES DE LA VEGA: la crecida los borra; cuando el agua se retira (el cruce de ajet a péret),
   laten pidiendo la cuerda. El pulso del año hecho verbo, como manda el invariante c29. */
/* Los cuatro mojones viven en LA VEGA, a 2,7 del eje del Nilo: hasta el 2026-08-24 estaban a 0,4-1,5,
   o sea DENTRO del cauce (el agua llega a 1,94 en la crecida), y la cuerda se tendía sobre el agua. */
const LINDE_SITIOS = [[13.77, 8.62], [12.01, 11.07], [10.61, 13.01], [9.21, 14.96]];
function tenderCuerda(idx) {
  if (S.era !== 3 || !(S.lindes || []).includes(idx)) return;
  S.lindes = S.lindes.filter(i => i !== idx);
  const b = Math.round((60 + 20 * S.rep) * oficioBono()); // el ritual del año paga como ritual (2026-09-06: a 30+10·rep era ±0,1 min en la ablación; ahora los cuatro lindes valen como un pase largo)
  S.pre += b;
  const [lx, ly] = LINDE_SITIOS[idx];
  fx.pops.push({ x: lx, y: ly - 0.4, txt: '+' + fmt(b) + ' ' + monIco(), born: performance.now() });
  fx.anillos.push({ born: performance.now(), x: lx, y: ly });
  sfx.cuerdaTensa(); // la cuerda da su nota grave al tensarse
  if (!S.vioCuerda) { S.vioCuerda = true; toast('📐 <b>La cuerda vuelve a medir.</b> La crecida borró los lindes y el valle entero se re-mide, cada año, desde hace milenios: la geometría nació aquí, de agacharse con una cuerda anudada. La ciudad paga la medida.', 12000); }
  renderHUD(); guardar();
}
/* ---------- LOS VERBOS DEL ÁGORA (docs/era4-plan.md, plan firme 2026-09-06) ----------
   El ágora deja DUDAS pendientes (como los ejercicios de Egipto: ralas). Al tocar el banco del
   grammatistes se DICE la respuesta (rápido, paga poco, no forma); al tocar el claro del ágora se
   PREGUNTA: el aprendiz entra en aporía, camina pensando ~12 s con su «?» y vuelve con «!»: paga más
   en saber y suma al REPERTORIO (el bono estructural: los que produjeron respuestas enseñan un poco
   a los demás, con tope). Ambos gastan una tablilla de cera. Con Sócrates adoptado, la aporía además
   FORMA (adelanta la instrucción de un maestro en formación): la regla transformada del pensador. */
const APORIA_DUR = 12;
function repertorioBono() { return 1 + Math.min(0.30, (S.respuestas || 0) * 0.015); } // el repertorio: cada respuesta producida mejora lo que TODO el ágora aprende, tope +30% (~20 respuestas, ~2/3 de la partida)
function puedeDecir() { return S.era === 4 && (S.dudaPend || 0) > 0 && (S.mats.cera || 0) > 0 && S.tecs[37] && S.tecs[37].fase === 'meseta'; }
function puedePreguntar() { return puedeDecir() && (S.aporias || []).length < 3; }
function misthos() { return Math.round((45 + 15 * S.rep) * oficioBono() * sofistaPaga()); } // lo que paga el padre por la lección dicha: el misthós del grammatistes (Aristófanes, Nubes 1146: se cobraba por mes)
function decirRespuesta() { // el toque rápido: el maestro dicta, el padre paga, la duda se cierra ahora mismo (y no deja nada)
  if (!puedeDecir()) return;
  S.dudaPend--; S.mats.cera--; S.dichas = (S.dichas || 0) + 1;
  const m = misthos(); S.pre += m;
  const b = Math.round(tasa() * 3); S.apr += b; S.aprTotal += b;
  fx.pops.push({ x: BANCO_DECIR.x, y: BANCO_DECIR.y - 0.3, txt: `dicho · +${fmt(m)} ${monIco()}`, born: performance.now() });
  fx.pops.push({ x: BANCO_DECIR.x + 0.5, y: BANCO_DECIR.y - 0.7, txt: `+${fmtS(b)} 📖`, born: performance.now() + 250 });
  fx.anillos.push({ born: performance.now(), x: BANCO_DECIR.x, y: BANCO_DECIR.y });
  sfx.alisar();
  if (!S.vioDuda) { S.vioDuda = true; toast(`🪑 <b>Decir la respuesta.</b> El grammatistes dicta, la duda se cierra al instante y el padre paga la lección: <b>+${fmt(m)} ${monIco()}</b>. Rápido, seguro y olvidable. La otra salida es el claro del ágora: preguntar, y que la respuesta la produzca quien la trajo.`, 12000); }
  renderHUD(); guardar();
}
function preguntarDuda() { // el toque lento: la duda se va a caminar con quien la trajo
  if (!puedePreguntar()) return;
  S.dudaPend--; S.mats.cera--;
  const i = ((S.respuestas || 0) + (S.aporias || []).length * 5 + Math.floor(S.tiempoJuego)) % Math.min(S.alumnos, 18); // qué aprendiz se la lleva: uno distinto cada vez
  S.aporias = (S.aporias || []).concat([{ i, t0: S.tiempoJuego }]);
  fx.pops.push({ x: AGORA_PREGUNTAR.x, y: AGORA_PREGUNTAR.y - 0.3, txt: '¿…? no sé', born: performance.now() });
  sfx.tap();
  if (!S.vioPregunta) { S.vioPregunta = true; toast('❓ <b>Preguntar en vez de decir.</b> Nadie le da la respuesta: se la lleva a caminar. Doce segundos de aporía («no sé») y vuelve con ella, que ya es suya: paga saber grande y suma al <b>repertorio</b> del ágora, que enseña a todos y con el tiempo trae padres que pagan por un maestro que hace pensar.', 13000); }
  renderHUD(); guardar();
}
function resolverAporia(a, silencioso) { // el «!»: la respuesta producida
  const b = Math.round(tasa() * 22 * repertorioBono()); S.apr += b; S.aprTotal += b;
  S.respuestas = (S.respuestas || 0) + 1;
  if (S.socrates === 2) { // LA REGLA DE SÓCRATES: la aporía también forma al maestro que está aprendiendo a preguntar
    const fi = S.tecs.findIndex(t2 => t2 && t2.fase === 'formando');
    if (fi >= 0) { S.tecs[fi].t = Math.max(0, S.tecs[fi].t - (S.tecs[fi].dur || BALANCE.tecnologias[fi].formDur) * 0.10); if (!silencioso) fx.pops.push({ x: AGORA_PREGUNTAR.x + 0.6, y: AGORA_PREGUNTAR.y - 0.6, txt: '🏛️ la aporía enseña', born: performance.now() + 300 }); }
  }
  if (!silencioso) { fx.pops.push({ x: AGORA_PREGUNTAR.x, y: AGORA_PREGUNTAR.y - 0.4, txt: `¡…! +${fmtS(b)} 📖 · repertorio ${S.respuestas}`, born: performance.now() }); fx.anillos.push({ born: performance.now(), x: AGORA_PREGUNTAR.x, y: AGORA_PREGUNTAR.y }); sfx.eureka(); }
}
function sofistaCobro() { return Math.round(40 + 12 * S.rep); } // lo que cobra cada estación (150 s): un costo fijo que la actividad del ágora tiene que cubrir (medido 2026-09-07: con 90+30·rep era trampa)
function puedeContratarSofista() { return S.era === 4 && S.tecs[36] && S.tecs[36].fase === 'meseta' && !S.sofista && S.pre >= sofistaCobro(); }
function despedirSofista() { // el toque sobre el sofista ya contratado: se va sin rencor (y sin devolver nada)
  if (!S.sofista) return;
  S.sofista = 0; sfx.tap();
  fx.pops.push({ x: TARIMA_SOFISTA.x, y: TARIMA_SOFISTA.y - 0.5, txt: 'el sofista se va a Corinto', born: performance.now() });
  renderHUD(); guardar();
}
function contratarSofista() { // LA SEGUNDA ELECCIÓN: un maestro que llega formado al instante, pero cobra cada estación
  if (!puedeContratarSofista()) return;
  S.sofista = 1; S.sofistaEst = estacion().i;
  S.pre -= sofistaCobro(); debito('r-pre', `−${fmt(sofistaCobro())} ${monIco()}`);
  sfx.bolsa();
  fx.pops.push({ x: TARIMA_SOFISTA.x, y: TARIMA_SOFISTA.y - 0.5, txt: 'el sofista enseña… y cobra', born: performance.now() });
  if (!S.vioSofista) { S.vioSofista = true; toast(`💰 <b>El sofista cobra.</b> Enseña desde hoy, sin formación, atiende un círculo entero y trae a los hijos de los ricos: mientras esté, <b>los padres pagan un 30% más</b> por cada lección dicha y por el repertorio. Pero cada estación pasa la bolsa: <b>${fmt(sofistaCobro())} ${monIco()}</b>. Si no alcanza, se va a otra ciudad, sin rencor (y tocándolo de nuevo, lo despides). Sócrates diría que el saber no se vende; Protágoras, que el zapatero también cobra.`, 14000); }
  renderHUD(); guardar();
}
/* ---------- LOS VERBOS DE ALEJANDRÍA (docs/era5-plan.md, plan firme 2026-10-02) ----------
   LOS BARCOS traen libros: con los rollos de los barcos aprendidos y el mar abierto (en invierno no navega nadie), un
   barco amarra cada tanto y los hombres del rey se llevan sus rollos para copiarlos; cada copia gasta un papiro del
   Mareotis. LA SEGUNDA ELECCIÓN ⚖️: quedarse el original (vale más para el fondo, pero los barcos desconfían y vienen
   menos) o devolverlo y guardar la copia (los barcos siguen viniendo confiados). Los rollos esperan en el muelle
   (hasta 4). CATALOGAR, el gesto (con los Pínakes): se toca el muelle, se lee el autor con su pista y se elige su
   estante. Bien puesto, entra al FONDO: paga saber, suma al bono que mejora lo que aprende toda la ciudad (con tope)
   y, con el tiempo, renta (los libreros copian lo que se encuentra). Mal puesto, se pierde en los estantes y vuelve
   al muelle más tarde: sin castigo, solo tiempo. LA SOMBRA (con la de Eratóstenes): una vez por año, al mediodía del
   verano, la vara del patio pide que se mida su sombra. */
const ROLLOS_TOPE = 4, BARCO_CADA = 40, BARCO_AMARRA = 22;
function fondoBono() { return 1 + Math.min(0.30, (S.fondoValor || 0) * 0.012); }        // el fondo: lo catalogado mejora lo que aprende la ciudad entera, tope +30 % (~25 de valor)
function rollosAbierto() { return S.era === 5 && S.tecs[40] && S.tecs[40].fase === 'meseta'; }
function marCerrado() { return S.era === 5 && estacion().i === 3; }
function rollosPend() { return (S.muelle || []).length; }
function puedeCatalogar() { return S.era === 5 && rollosPend() > 0 && S.tecs[41] && S.tecs[41].fase === 'meseta'; }
function codiceListo() { return ordEra(S.era) >= 5 && S.tecs[44] && S.tecs[44].fase === 'meseta'; }
function perdidoDur() { return codiceListo() ? 10 : 45; }                                  // con el códice, lo perdido se encuentra (se hojea en vez de desenrollar)
function valorRollo(r) { return (r.o ? 1.8 : 1) * (AUTORES_AL[r.a].g === 3 && S.tecs[42] && S.tecs[42].fase === 'meseta' ? 2 : 1); } // el original vale más; con los Elementos, la Matemática rinde el doble
function autorQueLlega() { // los barcos no traen siempre al mismo: el que menos se ha visto en el muelle
  const n = (S.fondo || 0) + (S.perdidos || []).length + rollosPend() + Math.floor(S.tiempoJuego / 7);
  return (n * 7 + (S.muelle || []).length * 3) % AUTORES_AL.length;
}
function amarrarBarco(silencioso) { // un barco entra al Gran Puerto: los hombres del rey revisan su carga y se llevan los libros a copiar
  const n = 1 + (Math.floor(S.tiempoJuego / 13) % 3 === 0 ? 1 : 0), quedar = S.originales === 'quedar';
  S.barco = { t0: S.tiempoJuego, n }; S.muelle = S.muelle || [];
  let copiados = 0, sinPapiro = 0;
  for (let k = 0; k < n; k++) {
    if (rollosPend() >= ROLLOS_TOPE) break;
    if ((S.mats.papiro || 0) < 1) { sinPapiro++; continue; }
    S.mats.papiro--; S.muelle.push({ a: autorQueLlega(), o: quedar }); copiados++;
    if (quedar) S.desconfianza = Math.min(10, (S.desconfianza || 0) + 2);   // la noticia corre rápido por los puertos
  }
  if (!silencioso) {
    sfx.campanaBarco();
    if (copiados) fx.pops.push({ x: MUELLE_AL.x, y: MUELLE_AL.y - 0.4, txt: `⛵ ${copiados === 1 ? 'un rollo' : copiados + ' rollos'} al muelle${quedar ? ' (el original)' : ''}`, born: performance.now() });
    if (sinPapiro) fx.pops.push({ x: AMARRE_AL.x, y: AMARRE_AL.y - 0.5, txt: '🌿 sin papiro para la copia', born: performance.now() + 300 });
    if (!S.vioBarco) { S.vioBarco = true; toast('⛵ <b>Un barco en el Gran Puerto.</b> Por orden del rey, los libros que traen los barcos se llevan a la Biblioteca para copiarlos: cada copia gasta un 🌿 papiro del Mareotis. Los rollos esperan en el muelle.', 12000); }
  }
}
function catalogar(g) { // EL GESTO: el rollo del muelle va al estante que se eligió
  if (!puedeCatalogar() || g < 0 || g >= GENEROS_AL.length) return null;
  const r = S.muelle.shift(), A = AUTORES_AL[r.a], ok = A.g === g;
  if (ok) {
    const v = valorRollo(r);
    S.fondo = (S.fondo || 0) + 1; S.fondoValor = (S.fondoValor || 0) + v;
    const b = Math.round(tasa() * 12 * v); S.apr += b; S.aprTotal += b;
    fx.pops.push({ x: BIBLIOTECA_AL.x, y: BIBLIOTECA_AL.y - 0.6, txt: `${GENEROS_AL[g].ico} ${A.n} · +${fmtS(b)} 📖`, born: performance.now() });
    fx.anillos.push({ born: performance.now(), x: BIBLIOTECA_AL.x, y: BIBLIOTECA_AL.y });
    sfx.desenrollar();
    if (!S.vioCatalogo) { S.vioCatalogo = true; toast(`🏷️ <b>Catalogado.</b> ${A.n} entra al fondo, en ${GENEROS_AL[g].n}, con su etiqueta colgando. Ahora cualquiera lo encuentra: lo catalogado mejora lo que aprende toda la ciudad y, con el tiempo, los libreros pagan por copiarlo.`, 13000); }
  } else {
    S.perdidos = (S.perdidos || []).concat([{ a: r.a, o: r.o, t0: S.tiempoJuego }]);
    fx.pops.push({ x: BIBLIOTECA_AL.x, y: BIBLIOTECA_AL.y - 0.6, txt: `${A.n} se pierde entre los rollos de ${GENEROS_AL[g].n}`, born: performance.now() });
    sfx.tap();
    if (!S.vioPerdido) { S.vioPerdido = true; toast(`📚 <b>Perdido en los estantes.</b> ${A.n} no es de ${GENEROS_AL[g].n}, y un rollo mal puesto es un rollo que nadie encuentra. Alguien lo va a hallar y lo devolverá al muelle: no se pierde nada más que el tiempo.`, 12000); }
  }
  renderHUD(); guardar();
  return ok;
}
function elegirOriginales(modo) { // LA SEGUNDA ELECCIÓN ⚖️ (se puede cambiar tocando la barca del puerto)
  if (S.era !== 5 || !['quedar', 'devolver'].includes(modo)) return;
  const antes = S.originales; S.originales = modo;
  if (antes !== modo) toast(modo === 'quedar'
    ? '⚖️ <b>Nos quedamos los originales.</b> Al dueño se le devuelve la copia, como cuenta Galeno: el original es el texto sin errores de copista y vale más para el fondo. Unos pocos no se notan; si son muchos, la noticia corre por los puertos y los barcos empiezan a venir menos.'
    : '⚖️ <b>Devolvemos los originales.</b> La Biblioteca guarda la copia y el dueño se lleva lo suyo: los barcos siguen viniendo confiados, aunque una copia vale menos que el original.', 13000);
  renderHUD(); guardar();
}
function anoAl() { return Math.floor(estacionCruda() / 4); }
function sombraDisponible() { return S.era === 5 && S.tecs[43] && S.tecs[43].fase === 'meseta' && estacion().i === 1 && luzDia() >= 0.85 && S.sombraAno !== anoAl(); }
function medirSombra() { // una vez por año, al mediodía del solsticio: el método de Eratóstenes
  if (!sombraDisponible()) return;
  S.sombraAno = anoAl(); S.sombras = (S.sombras || 0) + 1; S.rep++;   // paga saber grande y renombre
  const b = Math.round(tasa() * (120 + 30 * nivelTec(43))); S.apr += b; S.aprTotal += b;
  fx.pops.push({ x: VARA_AL.x, y: VARA_AL.y - 0.7, txt: `🌞 un cincuentavo del círculo · +${fmtS(b)} 📖 · ⭐ +1`, born: performance.now() });
  fx.anillos.push({ born: performance.now(), x: VARA_AL.x, y: VARA_AL.y }); fx.destellos.push({ born: performance.now(), x: VARA_AL.x, y: VARA_AL.y });
  sfx.sombra();
  if (!S.vioSombra) { S.vioSombra = true; toast('🌞 <b>La sombra de la vara.</b> En Siene, hoy al mediodía, el sol no hace sombra en el fondo de un pozo; aquí la vara marca un cincuentavo del círculo. Si de Siene a Alejandría hay 5000 estadios, la Tierra entera mide cincuenta veces eso: <b>250 000 estadios</b>. Con una sombra, una distancia y un poco de geometría.', 15000); }
  renderHUD(); guardar();
}
/* ---------- BAGDAD (era6-plan): las caravanas, la mesa de los traductores, la ijaza y las herencias ----------
   LAS CARAVANAS (con la Casa de la Sabiduría) dejan uno o dos manuscritos adentro de la puerta de Kufa (caben 6; si está
   llena, la caravana sigue de largo con lo suyo). La primavera es su temporada (una cada 30 s); en otoño y en invierno
   vienen menos, y en verano, con el calor, no viaja nadie: es el tiempo de traducir y revisar lo juntado. Pocas obras y
   largas (~25 por época): cada una se mira y se elige.
   LLEGAN MÁS DE LO QUE DOS TRADUCTORES DESPACHAN POR EL SENTIDO: antes del taller de Hunayn, la elección pesa (palabra por
   palabra despeja la puerta; por el sentido rinde más por obra); con el taller, la mesa crece y las revisiones salen a la
   mitad. Es lo que pasó: primero las traducciones literales de la primera generación, después la escuela de Hunayn que
   las rehízo. TRADUCIR, el gesto (con la traducción): se toca la puerta, se lee
   la obra con su lengua y se elige CÓMO. Palabra por palabra: rápido, vale 1, y una de cada dos vuelve a la puerta para
   revisarse (lo que de verdad pasó: la escuela de Hunayn rehízo muchas traducciones literales). Por el sentido: lento, vale
   2,4 y entra al canon. La obra ocupa un asiento de la mesa; terminada, se copia en PAPEL (si no hay, espera en la mesa) y
   entra a la BIBLIOTECA: paga saber, sube lo que aprende toda la ciudad (tope +30 %) y los libreros la venden (renta, en
   15-economia). LA IJAZA (con la halqa): de vez en cuando un estudiante termina su libro y espera el permiso; dárselo lo
   vuelve repetidor (el muʿid), que atiende a 4 que aprendían a medias: con la halqa llegan estudiantes de todo el califato
   (10, y 2 más por etapa), más de los que los maestros alcanzan. LAS HERENCIAS (con el álgebra): una vez por
   estación, el cadí del zoco tiene un reparto que resolver. HUNAYN, el taller: cada traducción por el sentido forma a un
   aprendiz (un asiento más en la mesa, hasta dos), y las revisiones tardan la mitad. */
const MANUSCRITOS_TOPE = 6, CARAVANA_CADA = [30, 0, 45, 55], CARAVANA_PARADA = 14, REVISION_VUELVE = 60, IJAZA_CADA = 42, MUIDIN_TOPE = 4, MUIDIN_ATIENDE = 4;
const HALQA_VIENEN = 10, HALQA_VIENEN_ETAPA = 2;   // los que la halqa atrae de todo el califato
const METODOS_BA = { literal: { dur: 20, valor: 1 }, sentido: { dur: 54, valor: 2.4 } };   // pocas obras y largas: cada una se elige (~25 por época)
function bibliotecaBono() { return 1 + Math.min(0.30, (S.bibValor || 0) * 0.026); }       // lo traducido mejora lo que aprende la ciudad entera, tope +30 % (~12 de valor: unas cinco obras por el sentido)
function halqaVienen() { return halqaAbierta() ? HALQA_VIENEN + HALQA_VIENEN_ETAPA * nivelTec(48) : 0; }
function caravanasAbierto() { return S.era === 6 && S.tecs[46] && S.tecs[46].fase === 'meseta'; }
function caravanasParadas() { return S.era === 6 && estacion().i === 1; }                   // el calor del verano: no viaja nadie
function caravanaCada() { return CARAVANA_CADA[estacion().i] / (1 + 0.12 * nivelTec(46)); }   // la primavera es la temporada de las caravanas; la Casa perfeccionada atrae más
function mesaAbierta() { return S.era === 6 && S.tecs[47] && S.tecs[47].fase === 'meseta'; }
function asientosMesa() { return mesaAbierta() ? 2 + (nivelTec(47) >= 3 ? 1 : 0) + Math.min(2, S.taller || 0) : 0; }
function asientosLibres() { return Math.max(0, asientosMesa() - (S.mesa || []).length); }
function manuscritosPend() { return (S.manuscritos || []).length; }
function nuevosPend() { return (S.manuscritos || []).filter(m => !m.rev).length; }   // lo que trajeron las caravanas: lo que llena la puerta (las revisiones las trae la Casa)
function puedeTraducir() { return mesaAbierta() && manuscritosPend() > 0 && asientosLibres() > 0; }
function papelAbarata() { return ordEra(S.era) >= 6 && S.tecs[45] && S.tecs[45].fase === 'meseta' ? 0.85 : 1; }   // EL PAPEL: lo escrito abarata enseñar (formar maestros, −15 %)
function madrasaLista() { return ordEra(S.era) >= 6 && S.tecs[50] && S.tecs[50].fase === 'meseta'; }
function halqaAbierta() { return S.era === 6 && S.tecs[48] && S.tecs[48].fase === 'meseta'; }
function algebraLista() { return ordEra(S.era) >= 6 && S.tecs[49] && S.tecs[49].fase === 'meseta'; }
function valorObra(m, metodo) { // con el álgebra, la matemática y la astronomía valen la mitad más
  // REVISAR COTEJA (el método de Hunayn: juntar versiones para fijar el texto): la revisión por el sentido de una literal
  // vale casi una traducción entera (la literal más su revisión suman 3,2), así que lo literal rinde más por hora de mesa
  // y lo hecho por el sentido rinde más por manuscrito. Revisar palabra por palabra apenas suma.
  const base = METODOS_BA[metodo].valor * (OBRAS_BA[m.o].g === 'mat' && algebraLista() ? 1.5 : 1);
  return m.rev ? (metodo === 'sentido' ? base - 0.2 : 0.3) : base;
}
function duracionMetodo(m, metodo) { const d = METODOS_BA[metodo].dur * (1 - 0.1 * nivelTec(47)); return m.rev && S.hunayn === 2 ? d * 0.5 : d; }
function obraQueLlega() { // las caravanas no repiten: recorren las 16 obras en un orden salteado (7 y 16 no tienen divisor común)
  S.obraSig = (S.obraSig || 0) + 1;
  return (S.obraSig * 7 + 3) % OBRAS_BA.length;
}
function llegaCaravana(silencioso) { // una caravana entra por la puerta de Kufa y deja sus manuscritos
  const n = 1 + (Math.floor(S.tiempoJuego / 17) % 3 === 0 ? 1 : 0); let traidos = 0;
  S.caravana = { t0: S.tiempoJuego }; S.manuscritos = S.manuscritos || [];
  for (let k = 0; k < n && nuevosPend() < MANUSCRITOS_TOPE; k++) { S.manuscritos.push({ o: obraQueLlega() }); traidos++; }
  const siguen = mesaAbierta() ? n - traidos : 0;                   // la puerta llena: lo que no cabe sigue de largo (antes de la mesa, ni se cuenta)
  if (siguen) S.perdidosBa = (S.perdidosBa || 0) + siguen;
  if (silencioso || (!traidos && !siguen)) return;
  sfx.caravana();
  fx.pops.push({ x: ESPERA_BA.x, y: ESPERA_BA.y - 0.5, txt: siguen ? `🐪 la puerta está llena: ${siguen === 1 ? 'un manuscrito sigue' : siguen + ' manuscritos siguen'} de largo` : `🐪 ${traidos === 1 ? 'un manuscrito' : traidos + ' manuscritos'} en la puerta`, born: performance.now() });
  if (siguen && !S.vioPerdido) { S.vioPerdido = true; toast('🐪 <b>La puerta está llena.</b> La caravana no tiene dónde dejar lo que trae y sigue de largo, a otra ciudad. Dos traductores por el sentido no alcanzan a despachar todo lo que llega: <b>palabra por palabra</b> despeja la puerta (y lo que salga mal se revisa después), o se agranda la mesa.', 14000); }
  if (!S.vioCaravana) { S.vioCaravana = true; toast('🐪 <b>Una caravana en la puerta de Kufa.</b> Trae manuscritos de Bizancio, de Persia y de la India: en griego, en siríaco, en persa, en sánscrito. Esperan en la puerta a que alguien los traduzca.', 12000); }
}
function traducir(metodo) { // EL GESTO: el manuscrito de la puerta va a la mesa, palabra por palabra o por el sentido
  if (!puedeTraducir() || !METODOS_BA[metodo]) return null;
  const m = S.manuscritos.shift(), dur = duracionMetodo(m, metodo), O = OBRAS_BA[m.o];
  S.mesa = S.mesa || []; S.mesa.push({ o: m.o, rev: !!m.rev, metodo, t: dur, dur });
  sfx.calamo();
  fx.pops.push({ x: MESA_BA.x, y: MESA_BA.y - 0.6, txt: `✒️ ${O.a} · ${metodo === 'sentido' ? 'por el sentido' : 'palabra por palabra'}`, born: performance.now() });
  if (!S.vioTraducir) { S.vioTraducir = true; toast(metodo === 'sentido'
    ? `✒️ <b>Por el sentido.</b> El traductor lee la frase entera, la entiende y la vuelve a decir en árabe. Tarda, pero lo que sale entra al canon: vale más del doble. Terminada, se copia en 📜 papel y entra a la biblioteca.`
    : `✒️ <b>Palabra por palabra.</b> El traductor va término a término: rápido, y a veces sale un árabe que nadie entiende. Muchas traducciones así hubo que rehacerlas. Terminada, se copia en 📜 papel y entra a la biblioteca.`, 13000); }
  renderHUD(); guardar();
  return true;
}
function avanzarMesa(dt, silencioso) { // los traductores trabajan; lo terminado se copia en papel y entra a la biblioteca
  const mesa = S.mesa || [];
  for (const a of mesa) a.t = Math.max(0, a.t - dt);
  for (const a of mesa.filter(q => q.t <= 0)) {
    if ((S.mats.papel || 0) < 1) {                                 // sin papel no hay copia: espera en la mesa y ocupa su asiento
      if (!a.sinPapel && !silencioso) { a.sinPapel = true; fx.pops.push({ x: MESA_BA.x, y: MESA_BA.y - 0.5, txt: '📜 falta papel para la copia', born: performance.now() });
        if (!S.vioSinPapel) { S.vioSinPapel = true; toast('📜 <b>Falta papel.</b> La traducción está lista, pero sin papel no se copia, y sin copia no entra a la biblioteca: el traductor espera con su asiento ocupado. El molino del canal lo da: recoge sus luces.', 11000); } }
      continue;
    }
    S.mats.papel--; S.mesa = S.mesa.filter(q => q !== a);
    const v = valorObra(a, a.metodo), O = OBRAS_BA[a.o];
    S.bibValor = (S.bibValor || 0) + v; S.traducidas = (S.traducidas || 0) + 1;
    const b = Math.round(tasa() * 35 * v); S.apr += b; S.aprTotal += b;
    if (a.metodo === 'sentido') {
      S.sentidos = (S.sentidos || 0) + 1;
      if (S.hunayn === 2 && (S.taller || 0) < 2) { S.taller = (S.taller || 0) + 1; if (!silencioso) toast(`✒️ <b>El taller de Hunayn.</b> Un aprendiz tradujo a su lado y ya sabe: la mesa tiene <b>${asientosMesa()} asientos</b>. Traducir se aprende traduciendo.`, 10000); }
    } else if (!a.rev) {
      S.literales = (S.literales || 0) + 1;
      if (S.literales % 2 === 1) (S.revisiones = S.revisiones || []).push({ o: a.o, t0: S.tiempoJuego });   // una de cada dos vuelve
    }
    if (!silencioso) {
      fx.pops.push({ x: CASA_BA.x, y: CASA_BA.y - 0.7, txt: `📚 ${O.ar} · +${fmtS(b)} 📖`, born: performance.now() });
      fx.anillos.push({ born: performance.now(), x: CASA_BA.x, y: CASA_BA.y });
      sfx.desenrollar();
    }
  }
  for (const r of [...(S.revisiones || [])]) {                     // lo literal vuelve a la puerta: hay que revisarlo
    if (S.tiempoJuego - r.t0 < REVISION_VUELVE) continue;
    S.revisiones = S.revisiones.filter(q => q !== r); S.manuscritos.push({ o: r.o, rev: true });
    if (!silencioso && !S.vioRevision) { S.vioRevision = true; toast(`🔁 <b>Hay que revisarla.</b> ${OBRAS_BA[r.o].a[0].toUpperCase() + OBRAS_BA[r.o].a.slice(1)}, traducido palabra por palabra, no se entiende en árabe: vuelve a la puerta. Revisarlo por el sentido le da lo que le faltaba.`, 12000); }
  }
}
function ijazaDisponible() { return halqaAbierta() && !!S.ijazaPend; }
function darIjaza() { // un estudiante leyó el libro entero con su maestro: el permiso escrito de enseñarlo
  if (!ijazaDisponible()) return;
  S.ijazaPend = false; S.ijazaT = 0;
  const nuevo = (S.muidin || 0) < MUIDIN_TOPE; if (nuevo) S.muidin = (S.muidin || 0) + 1;
  S.rep++; const b = Math.round(tasa() * (25 + 10 * nivelTec(48))); S.apr += b; S.aprTotal += b;
  fx.pops.push({ x: HALQA_BA.x, y: HALQA_BA.y - 0.6, txt: nuevo ? `🕌 la ijaza · un repetidor más · ⭐ +1` : `🕌 la ijaza · +${fmtS(b)} 📖 · ⭐ +1`, born: performance.now() });
  fx.anillos.push({ born: performance.now(), x: HALQA_BA.x, y: HALQA_BA.y });
  sfx.ijaza();
  if (!S.vioIjaza) { S.vioIjaza = true; toast('🕌 <b>La ijaza.</b> El maestro escribe en el libro: «lo leyó conmigo de principio a fin, y puede enseñarlo». Con su permiso, el estudiante se vuelve <b>repetidor</b>: repasa la lección con 4 que aprendían a medias. El saber pasa de persona a persona, y la cadena queda escrita.', 14000); }
  renderHUD(); guardar();
}
function herenciaDisponible() { return algebraLista() && S.era === 6 && !!S.herenciaPend; }
function resolverHerencia() { // una vez por estación: el reparto del cadí, con el método de al-Juarismi
  if (!herenciaDisponible()) return;
  S.herenciaPend = false; S.herencias = (S.herencias || 0) + 1;
  const pago = Math.round((1100 + 350 * nivelTec(49)) * (1 + 0.04 * S.rep)); S.pre += pago;
  const b = Math.round(tasa() * (60 + 20 * nivelTec(49))); S.apr += b; S.aprTotal += b;
  if (S.herencias % 2 === 0) S.rep++;
  fx.pops.push({ x: CADI_BA.x, y: CADI_BA.y - 0.6, txt: `⚖️ el reparto cuadra · +${fmt(pago)} ${monIco()}`, born: performance.now() });
  fx.anillos.push({ born: performance.now(), x: CADI_BA.x, y: CADI_BA.y });
  sfx.herencia();
  if (!S.vioHerencia) { S.vioHerencia = true; toast('⚖️ <b>Un reparto de herencia.</b> «Un hombre muere y deja a su madre, a su mujer y a dos hijos, y una deuda…»: al-Juarismi dedica más de la mitad de su libro a problemas así. Se llama «cosa» a lo que no se sabe, se plantea, se <b>restaura</b> (al-jabr) y se <b>equilibra</b> (al-muqabala). El reparto cuadra y el zoco paga.', 15000); }
  renderHUD(); guardar();
}
/* ---------- TENOCHTITLAN (era7-plan): la promesa, las escuelas, el tequio, los códices, el canto y la palabra ----------
   LA PROMESA (con el telpochcalli): nace un niño en un barrio y sus padres, con la partera, lo presentan a una escuela (en la
   puerta de la partera esperan hasta 3; con 3 esperando no nace otro hasta que se presente). AL TELPOCHCALLI: sin cupo;
   sale en 70 s y trabaja para el barrio (el TEQUIO: renta de 🏺, como los libreros de Bagdad). AL CALMÉCAC (con el
   calmécac): 3 lugares (4 con la etapa 3) y un pliego de amate cada uno; sale en 90 s y pinta códices (cada CÓDICE sube lo
   que aprende la ciudad, tope +30 %). NADIE SE QUEDA SIN ESCUELA: con el telpochcalli, todos los que aprenden están
   atendidos (la escuela obligatoria, la lección de la época). LA CUENTA DE LOS DÍAS: cada recién nacido trae su signo, que
   inclina a una escuela; si se le hace caso, aprende más rápido y rinde el doble. EL CANTO (con la cuicacalli): una vez por día,
   de la tarde a la noche, los jóvenes cantan; paga saber, los que estudian avanzan 10 s en su escuela y la noche que sigue se
   aprende más. LA PALABRA (con los huehuetlatolli): una vez
   por estación, el anciano habla a los jóvenes. NEZAHUALCÓYOTL, la flor y el canto: cada canto pinta un códice, y un
   egresado del telpochcalli que cantó puede pasar al calmécac (la excepción que cuentan las fuentes). */
const NACE_CADA = 34, NACIDOS_TOPE = 3, CICLO_TELPO = 70, CICLO_CALME = 90, CANTO_DIA = 150;
function telpoAbierto() { return S.era === 7 && S.tecs[52] && S.tecs[52].fase === 'meseta'; }
function calmecacAbierto() { return S.era === 7 && S.tecs[53] && S.tecs[53].fase === 'meseta'; }
function cuicacalliAbierta() { return S.era === 7 && S.tecs[54] && S.tecs[54].fase === 'meseta'; }
function cuentaDias() { return S.era === 7 && S.tecs[55] && S.tecs[55].fase === 'meseta'; }
function palabraAbierta() { return S.era === 7 && S.tecs[56] && S.tecs[56].fase === 'meseta'; }
function nacidosPend() { return (S.nacidos || []).length; }
function plazasCalmecac() { return calmecacAbierto() ? 3 + (nivelTec(53) >= 3 ? 1 : 0) : 0; }
function calmecacLibre() { return calmecacAbierto() && (S.calme || []).length < plazasCalmecac(); }
function puedePresentar(esc) { return nacidosPend() > 0 && (esc === 'telpochcalli' ? telpoAbierto() : calmecacLibre() && (S.mats.amate || 0) >= 1); }
function tequioTope() { return 8 + 3 * nivelTec(52); }                                // el barrio tiene las chinampas que tiene: 8 trabajadores, 3 más por etapa (17 perfeccionado)
function codiceBono() { return 1 + Math.min(0.30, (S.codices || 0) * 0.03); }       // los códices pintados: lo que aprende la ciudad (tope +30 %, diez códices)
function escuelaParaTodos() { return S.era === 7 && telpoAbierto(); }                 // nadie se queda sin escuela
function signoDe(k) { return SIGNOS_TE[(k * 7 + 4) % SIGNOS_TE.length]; }            // los días no se repiten seguidos: 7 y 20 no tienen divisor común
function nace(silencioso) { // nace un niño en uno de los barrios: espera en la puerta de la partera a que lo presenten
  S.ninoSig = (S.ninoSig || 0) + 1;
  const k = S.ninoSig, nino = NINOS_TE[(k * 5) % NINOS_TE.length];
  (S.nacidos = S.nacidos || []).push({ n: nino.n, g: nino.g, k, s: (k * 7 + 4) % SIGNOS_TE.length, h: k % HOGARES_TE.length, t0: S.tiempoJuego });
  if (silencioso) return;
  sfx.nace();
  fx.pops.push({ x: PARTERA_TE.x, y: PARTERA_TE.y - 0.6, txt: `👶 nació ${nino.n}`, born: performance.now() });
  if (!S.vioNace) { S.vioNace = true; toast(`👶 <b>Nació ${nino.n}.</b> En Tenochtitlan, al nacer un niño la partera le habla («has venido a la tierra, ${nino.g === 'a' ? 'hija mía' : 'hijo mío'}…») y sus padres lo prometen a una escuela. Todos iban a la escuela. Tócalo en la casa de la partera y elige a cuál.`, 14000); }
}
function presentar(esc) { // EL GESTO: el recién nacido es prometido al telpochcalli o al calmécac
  if (!puedePresentar(esc)) return null;
  const c = S.nacidos.shift(), sig = SIGNOS_TE[c.s], bien = cuentaDias() && sig.e === (esc === 'calmecac' ? 'c' : 't');
  const rapido = bien ? 0.7 : 1;                                   // su camino era ese: aprende más rápido
  if (esc === 'calmecac') { S.mats.amate--; (S.calme = S.calme || []).push({ n: c.n, t: CICLO_CALME * (1 - 0.08 * nivelTec(53)) * rapido, dur: CICLO_CALME, bien }); }
  else (S.telpo = S.telpo || []).push({ n: c.n, t: CICLO_TELPO * (1 - 0.08 * nivelTec(52)) * rapido, dur: CICLO_TELPO, bien });
  if (esc === 'calmecac') S.promCalme = (S.promCalme || 0) + 1; else S.promTelpo = (S.promTelpo || 0) + 1;   // para el cierre de la época (cuánto prometiste a cada escuela)
  S.alumnos++; S.promesas = (S.promesas || 0) + 1; if (bien) S.signoBien = (S.signoBien || 0) + 1;
  sfx.promesa();
  const L = esc === 'calmecac' ? CALMECAC_TE : TELPO_TE;
  fx.pops.push({ x: L.x, y: L.y - 0.7, txt: `${esc === 'calmecac' ? '🔥' : '🛖'} ${c.n}${bien ? ' · ' + sig.ic + ' buen signo' : ''}`, born: performance.now() });
  if (!S.vioPromesa) { S.vioPromesa = true; toast(esc === 'calmecac'
    ? `🔥 <b>Al calmécac.</b> ${c.n} irá a la casa del linaje, junto al templo: aprenderá los cantos, la cuenta de los días y a leer los códices. Pocos lugares, y cada uno pide un pliego de amate. Cuando salga, pintará códices.`
    : `🛖 <b>Al telpochcalli.</b> ${c.n} irá a la casa de los jóvenes de su barrio: aprenderá a trabajar y a servir a la ciudad. Es de todos: no tiene cupo. Cuando salga, trabajará para el barrio (el tequio).`, 13000); }
  if (bien && !S.vioSigno) { S.vioSigno = true; toast(`${sig.ic} <b>Buen signo.</b> ${c.n} nació en un día ${sig.n} (${sig.es}), y el libro de los días dice que su camino es ${esc === 'calmecac' ? 'el de la palabra y los libros' : 'el del trabajo y la guerra'}: rendirá el doble.`, 12000); }
  renderHUD(); guardar();
  return true;
}
function avanzarEscuelas(dt, silencioso) { // los que estudian crecen; los que terminan, salen a servir al barrio o a pintar códices
  for (const [lista, esc] of [[S.telpo || [], 'telpochcalli'], [S.calme || [], 'calmecac']]) {
    for (const a of lista) a.t -= dt;
    for (const a of lista.filter(q => q.t <= 0)) {
      if (esc === 'telpochcalli') { S.telpo = S.telpo.filter(q => q !== a); S.egresTelpo = (S.egresTelpo || 0) + (a.bien ? 2 : 1); }
      else { S.calme = S.calme.filter(q => q !== a); S.egresCalme = (S.egresCalme || 0) + 1; S.codices = (S.codices || 0) + (a.bien ? 2 : 1);
        const b = Math.round(tasa() * 40 * (a.bien ? 2 : 1)); S.apr += b; S.aprTotal += b; }
      S.alumnos = Math.max(0, S.alumnos - 1);
      if (palabraAbierta()) S.rep++;                                // se despiden con la palabra de los viejos
      if (silencioso) continue;
      const L = esc === 'calmecac' ? CALMECAC_TE : TELPO_TE;
      fx.pops.push({ x: L.x, y: L.y - 0.8, txt: esc === 'calmecac' ? `📜 ${a.n} pinta su primer códice` : `🌽 ${a.n} sale a trabajar para el barrio`, born: performance.now() });
      if (!S.vioEgreso && esc === 'telpochcalli') { S.vioEgreso = true; toast(`🌽 <b>${a.n} sale del telpochcalli.</b> Ya sabe trabajar la chinampa, limpiar los canales y servir a la ciudad: desde hoy hace su parte del tequio, el trabajo común del barrio, y eso trae recursos.`, 12000); }
      if (!S.vioCodice && esc === 'calmecac') { S.vioCodice = true; toast(`📜 <b>${a.n} sale del calmécac y pinta su primer códice.</b> In tlilli in tlapalli, «la tinta negra, la tinta roja»: así decían los nahuas para decir sabiduría. Cada códice sube lo que aprende toda la ciudad, y los registros pintados llevan la cuenta del tributo: llega más en cada estación.`, 13000); }
    }
  }
}
function diaCanto() { return Math.floor(S.tiempoJuego / CANTO_DIA); }
function cantoDisponible() { return cuicacalliAbierta() && luzDia() < 0.55 && S.cantoDia !== diaCanto(); }
function cantoBono() { return S.era === 7 && S.cantoNoche === diaCanto() && luzDia() < 0.5 ? 1.12 : 1; }   // la noche que sigue al canto se aprende más
function cantar() { // el canto de la tarde en la cuicacalli
  if (!cantoDisponible()) return;
  S.cantoDia = diaCanto(); S.cantoNoche = diaCanto(); S.cantos = (S.cantos || 0) + 1;
  const n = (S.telpo || []).length + (S.calme || []).length;
  const b = Math.round(tasa() * (25 + 3 * n) * (1 + 0.25 * nivelTec(54))); S.apr += b; S.aprTotal += b;
  const avance = 10 * (1 + 0.25 * nivelTec(54));                 // lo que se canta no se olvida: los que estudian avanzan
  for (const a of [...(S.telpo || []), ...(S.calme || [])]) a.t -= avance;
  let pasa = '';
  if (S.neza === 2) {                                             // la flor y el canto: el canto también pinta
    S.codices = (S.codices || 0) + 1;
    if ((S.egresTelpo || 0) > 0 && calmecacLibre()) { S.egresTelpo--; S.egresCalme = (S.egresCalme || 0) + 1; S.codices += 1; pasa = ' · un joven del telpochcalli pasa al calmécac'; }
  }
  fx.pops.push({ x: CUICACALLI_TE.x, y: CUICACALLI_TE.y - 0.7, txt: `🥁 el canto de la tarde · +${fmtS(b)} 📖${pasa}`, born: performance.now() });
  fx.anillos.push({ born: performance.now(), x: CUICACALLI_TE.x, y: CUICACALLI_TE.y });
  sfx.canto();
  if (!S.vioCanto) { S.vioCanto = true; toast('🥁 <b>El canto de la tarde.</b> Los muchachos y las muchachas de la ciudad van a la casa del canto: el huéhuetl marca el paso y aprenden los cantos de memoria. Lo que se canta no se olvida: los que estudian avanzan en su escuela, y esta noche se aprende más.', 13000); }
  renderHUD(); guardar();
}
function palabraDisponible() { return palabraAbierta() && !!S.palabraPend; }
function decirPalabra() { // una vez por estación, el anciano dice la palabra antigua a los jóvenes
  if (!palabraDisponible()) return;
  S.palabraPend = false; S.palabras = (S.palabras || 0) + 1; S.rep += 2;
  S.animo = Math.min(animoMax(), S.animo + 12);
  const b = Math.round(tasa() * (60 + 20 * nivelTec(56))); S.apr += b; S.aprTotal += b;
  fx.pops.push({ x: PALABRA_TE.x, y: PALABRA_TE.y - 0.7, txt: `🗣️ la palabra antigua · ⭐ +2`, born: performance.now() });
  fx.anillos.push({ born: performance.now(), x: PALABRA_TE.x, y: PALABRA_TE.y });
  sfx.historia();
  if (!S.vioPalabra) { S.vioPalabra = true; toast('🗣️ <b>La palabra antigua.</b> «Aquí estás, hijo mío, collar mío, pluma preciosa: escucha…». El anciano habla a los jóvenes de cómo se vive bien en la tierra. Se enseñaba hablando, y la palabra se aprendía de memoria.', 14000); }
  renderHUD(); guardar();
}
/* ---------- PARÍS (era8-plan): la campana y el horario, la copia, las cuestiones, la licencia ----------
   LA CAMPANA (con las horas): el día del juego se parte en cuatro tiempos (la mañana, el mediodía, la tarde, la noche) y
   EL HORARIO (el gesto) dice qué se hace en cada uno: LEER (lo que aprende la ciudad sube mientras dura), COPIAR (con el
   scriptorium: cada tanto un libro, que gasta un pergamino; los libros suben lo que aprende la ciudad y los estacionarios
   pagan por alquilarlos), DISPUTAR (con la disputatio: se resuelven las cuestiones que llegan, renombre y el pago de los
   estudiantes) o DESCANSAR (el ánimo). Cada tiempo de trabajo cansa (de noche, más) y el descanso repone: un horario de
   una sola cosa rinde menos. LA LICENCIA (con la universidad): cada tanto un bachiller espera su licencia; dársela lo
   vuelve maestro (atiende a 5 que aprendían a medias). LA SORBONA: techo para estudiantes pobres y la biblioteca
   encadenada. ABELARDO, sic et non: disputar enseña dos veces (cuenta como leer, y cada cuestión paga el doble de saber). */
const DIA_PA = 150, COPIA_CADA = 9, CUESTION_CADA = 40, CUESTIONES_TOPE = 3, DISPUTA_CADA = 7, LICENCIA_CADA = 40, LICENCIADOS_TOPE = 6;
function campanaAbierta() { return S.era === 8 && S.tecs[58] && S.tecs[58].fase === 'meseta'; }
function scriptoriumAbierto() { return S.era === 8 && S.tecs[59] && S.tecs[59].fase === 'meseta'; }
function disputaAbierta() { return S.era === 8 && S.tecs[60] && S.tecs[60].fase === 'meseta'; }
function universidadAbierta() { return S.era === 8 && S.tecs[61] && S.tecs[61].fase === 'meseta'; }
function sorbonaLista() { return ordEra(S.era) >= ordEra(8) && S.tecs[62] && S.tecs[62].fase === 'meseta'; }
function tiempoPa() { const f = (S.tiempoJuego % DIA_PA) / DIA_PA; return f >= 0.75 ? 0 : f >= 0.5 ? 3 : f >= 0.25 ? 2 : 1; }   // 0 la mañana · 1 el mediodía · 2 la tarde · 3 la noche
function tareaAhora() { return campanaAbierta() && S.horario ? S.horario[tiempoPa()] : null; }
function tareaPosible(t) { return t === 'leer' || t === 'descansar' || t === 'cantar' || (t === 'copiar' && scriptoriumAbierto()) || (t === 'disputar' && disputaAbierta()); }
function lecturaBono() { const t = tareaAhora(); return t === 'leer' || (t === 'disputar' && S.abelardo === 2) ? 1.3 + 0.1 * nivelTec(58) : t === 'cantar' ? 1.1 : 1; }   // cantar: lo que se canta se medita (+10 %)   // mientras se lee, la ciudad aprende más
function licenciaBono() { return S.era === 8 ? 1 + 0.04 * Math.min(LICENCIADOS_TOPE, S.licenciados || 0) : 1; }   // cada licenciado abre su escuela: la ciudad aprende más
function librosBono() { return 1 + Math.min(sorbonaLista() ? 0.45 : 0.30, (S.libros || 0) * 0.02); }                   // los libros copiados (tope +30 %; +45 % con la biblioteca de la Sorbona)
function cuestionesPend() { return (S.cuestiones || []).length; }
function fijarHorario(h) { // EL GESTO: lo que se hace en cada tiempo del día
  if (!campanaAbierta() || !Array.isArray(h) || h.length !== 4 || !h.every(tareaPosible)) return false;
  const antes = (S.horario || []).join(',');
  S.horario = h.slice();
  if (antes !== S.horario.join(',')) {
    sfx.campanaPa();
    if (!S.vioHorario) { S.vioHorario = true; toast('🔔 <b>El horario.</b> La campana va a tocar al empezar cada tiempo, y todos irán a su tarea. Un horario de una sola cosa cansa (o no avanza): leer, copiar, disputar, cantar las horas y descansar se reparten el día. Lo puedes cambiar cuando quieras tocando la campana.', 14000); }
  }
  renderHUD(); guardar();
  return true;
}
function tocarCampana(silencioso) { // al empezar cada tiempo, la campana llama a su tarea
  const t = tareaAhora(); if (!t || silencioso) return;
  sfx.campanaPa();
  const T = TIEMPOS_PA[tiempoPa()], A = TAREAS_PA[t];
  fx.pops.push({ x: CAMPANA_PA.x, y: CAMPANA_PA.y - 0.9, txt: `🔔 ${T.hora} · ${A.ic} ${A.n}`, born: performance.now() });
  if (!S.vioCampana) { S.vioCampana = true; toast(`🔔 <b>Toca ${T.hora}.</b> La campana de la abadía parte el día en horas fijas, y cada hora tiene su tarea: ahora, ${A.dice}. Así nace el horario de la escuela.`, 13000); }
}
function avanzarHorario(dt, silencioso) {
  const k = tiempoPa();
  if (S.tiempoPa !== k) {
    if ((S.collectaAcum || 0) >= 1 && !silencioso) fx.pops.push({ x: FOUARRE_PA.x, y: FOUARRE_PA.y - 0.6, txt: `📖 la collecta de la lección · +${fmt(Math.round(S.collectaAcum))} ${monIco()}`, born: performance.now() });
    S.collectaAcum = 0; S.tiempoPa = k; tocarCampana(silencioso);
  }
  const t = tareaAhora(); if (!t) return;
  /* EL CANSANCIO: cada tiempo de trabajo cansa (de noche, el doble); descansar repone */
  const noche = k === 3, max = animoMax();
  if (t === 'descansar') S.animo = Math.min(max, S.animo + 3.0 * dt);
  else if (t === 'cantar') S.animo = Math.min(max, S.animo + 1.5 * dt);   // el coro no cansa: repone la mitad que descansar, y algo se aprende
  else { S.animo = Math.max(BALANCE.animo.min || 30, S.animo - (noche ? 2.0 : 1.0) * (estacion().i === 3 && noche ? 1.25 : 1) * dt);   // un tiempo de descanso por día repone lo de tres de trabajo; sin descanso, se cae en menos de un día   // de noche cansa el doble (y en invierno, con las velas largas, más)
    if (S.animo < max * 0.6 && !S.vioCansancio && !silencioso) { S.vioCansancio = true; toast('🥱 <b>Cansancio.</b> Las escuelas trabajan sin descanso y el ánimo baja: se aprende peor. Pon un tiempo de descansar en el horario (la noche es el mejor): toca la campana.', 12000); } }
  /* LEER: los estudiantes pagan al maestro cada lección (la collecta); cansados, todo rinde menos */
  const rinde = multAnimo();
  if (t === 'leer') { const c = S.alumnos * (0.055 + 0.0055 * S.rep) * rinde * dt; S.pre += c; S.collectaAcum = (S.collectaAcum || 0) + c; }
  /* COPIAR: cada tanto un libro, si hay pergamino */
  if (t === 'copiar' && scriptoriumAbierto()) {
    S.copiaT = (S.copiaT || 0) + dt * rinde;
    const cada = COPIA_CADA / (1 + 0.15 * nivelTec(59));
    while (S.copiaT >= cada) {
      S.copiaT -= cada;
      if ((S.mats.pergamino || 0) < 1) { if (!silencioso) fx.pops.push({ x: ABADIA_PA.x, y: ABADIA_PA.y - 0.8, txt: '🐑 falta pergamino', born: performance.now() }); break; }
      S.mats.pergamino--; S.libros = (S.libros || 0) + 1;
      const b = Math.round(tasa() * 20); S.apr += b; S.aprTotal += b;
      if (!silencioso) { fx.pops.push({ x: ABADIA_PA.x, y: ABADIA_PA.y - 0.8, txt: `✒️ un libro copiado · +${fmtS(b)} 📖`, born: performance.now() }); sfx.calamo(); }
      if (!S.vioCopia && !silencioso) { S.vioCopia = true; toast('✒️ <b>Un libro copiado.</b> En el scriptorium de San Víctor se copia en silencio, cada uno en su atril. Cada libro sube lo que aprende la ciudad, y los estacionarios lo alquilan por cuadernos (la pecia) a los estudiantes: eso paga.', 13000); }
    }
  }
  /* DISPUTAR: se resuelven las cuestiones que esperan */
  if (t === 'disputar' && disputaAbierta() && cuestionesPend()) {
    S.disputaT = (S.disputaT || 0) + dt;
    while (S.disputaT >= DISPUTA_CADA && cuestionesPend()) {
      S.disputaT -= DISPUTA_CADA;
      const q = S.cuestiones.shift(); S.resueltas = (S.resueltas || 0) + 1; S.rep++;
      const b = Math.round(tasa() * 40 * (S.abelardo === 2 ? 2 : 1)); S.apr += b; S.aprTotal += b;
      const pago = Math.round((100 + 12 * S.rep) * (1 + 0.1 * nivelTec(60)) * rinde); S.pre += pago;
      if (!silencioso) { fx.pops.push({ x: MONTANA_PA.x, y: MONTANA_PA.y - 0.8, txt: `⚖️ cuestión resuelta · ⭐ +1 · +${fmt(pago)} ${monIco()}`, born: performance.now() }); sfx.disputa(); }
      if (!S.vioCuestion && !silencioso) { S.vioCuestion = true; toast(`⚖️ <b>Se disputó: «${CUESTIONES_PA[q % CUESTIONES_PA.length]}»</b> Los argumentos a favor, los en contra, y el maestro determina. Los estudiantes pagan por oír una buena disputa: renombre y recursos.`, 14000); }
    }
  }
}
function llegaCuestion(silencioso) { // de vez en cuando, una cuestión discutida espera su disputa
  if (!disputaAbierta() || cuestionesPend() >= CUESTIONES_TOPE) return;
  S.cuestionSig = (S.cuestionSig || 0) + 1; (S.cuestiones = S.cuestiones || []).push(S.cuestionSig);
  if (!silencioso) fx.pops.push({ x: MONTANA_PA.x, y: MONTANA_PA.y - 0.6, txt: `❓ ${CUESTIONES_PA[S.cuestionSig % CUESTIONES_PA.length]}`, born: performance.now() });
}
function licenciaDisponible() { return universidadAbierta() && !!S.licenciaPend; }
function darLicencia() { // el bachiller que aprobó recibe la licencia para enseñar: abre su escuela
  if (!licenciaDisponible()) return;
  S.licenciaPend = false; S.licenciaT = 0;
  const nuevo = (S.licenciados || 0) < LICENCIADOS_TOPE; if (nuevo) S.licenciados = (S.licenciados || 0) + 1;
  S.rep++; const b = Math.round(tasa() * (30 + 10 * nivelTec(61))); S.apr += b; S.aprTotal += b;
  const tasaLic = Math.round(200 + 30 * S.rep); S.pre += tasaLic;   // los derechos de la licencia: el nuevo maestro paga a la universidad (y el banquete a sus colegas)
  fx.pops.push({ x: UNIVERSIDAD_PA.x, y: UNIVERSIDAD_PA.y - 0.7, txt: nuevo ? `🎓 la licencia · un maestro más · +${fmt(tasaLic)} ${monIco()}` : `🎓 la licencia · +${fmt(tasaLic)} ${monIco()} · ⭐ +1`, born: performance.now() });
  fx.anillos.push({ born: performance.now(), x: UNIVERSIDAD_PA.x, y: UNIVERSIDAD_PA.y });
  sfx.sello();
  if (!S.vioLicencia) { S.vioLicencia = true; toast('🎓 <b>La licencia para enseñar.</b> El bachiller que aprobó su examen recibe la licentia docendi y se vuelve maestro: puede abrir su propia escuela en París y atiende a 5 que aprendían a medias. La universidad da la licencia ella misma, con su sello.', 14000); }
  renderHUD(); guardar();
}
/* ============================================================
   ÁMSTERDAM (era9-plan): LA PRENSA. Se compone una forma (tarda, con la prensa quieta) y, una vez armada, cada tirada sale
   sola mientras siga en la prensa: gasta un pliego, se vende según la demanda (cae con cada tirada de lo mismo y vuelve
   sola, despacio), hace lectores (las cartillas) y deja saber y renombre. Lo contrario del scriptorium: se compone una
   vez y se multiplica.
   ============================================================ */
const TIRADA_CADA = 8, DEMANDA_VUELVE = 0.005;
function prensaAbierta() { return S.era === 9 && S.tecs[64] && S.tecs[64].fase === 'meseta'; }
function obraAbierta(o) { const O = OBRAS_AM[o]; return !!O && S.era === 9 && S.tecs[O.pide] && S.tecs[O.pide].fase === 'meseta'; }
function didacticaLista() { return S.era === 9 && S.tecs[67] && S.tecs[67].fase === 'meseta'; }
function orbisListo() { return S.era === 9 && S.tecs[68] && S.tecs[68].fase === 'meseta'; }
function compTiempo(o) { return OBRAS_AM[o].comp * (1 - 0.12 * nivelTec(64)); }
function tiradaCada() { return TIRADA_CADA * (1 - 0.08 * nivelTec(64)); }
function lectoresBono() { return S.era === 9 ? 1 + Math.min(orbisListo() ? 0.45 : 0.30, (S.lectores || 0) * 0.005) : 1; }   // los lectores: la ciudad aprende más (tope +30 %; +45 % con el Orbis Pictus)
function aulaAtiende() { return (didacticaLista() ? 8 : 0) + (S.comenio === 2 ? Math.min(40, Math.floor((S.lectores || 0) / 3)) : 0); }   // la clase simultánea; con Comenio, cada tres lectores atienden a uno que aprendía a medias
function caeDemanda(o) { return OBRAS_AM[o].cae * (o === 'cartilla' && S.comenio === 2 ? 0.4 : 1); }   // con Comenio, siempre hay niños nuevos: el mercado de cartillas casi no se llena
function componer(o) { // EL GESTO: se arma una forma nueva (la vieja se desarma: sus letras vuelven a la caja)
  if (!prensaAbierta() || !obraAbierta(o) || (S.forma && S.forma.o === o)) return false;
  S.forma = { o, fase: 'componer', t: 0, tiradas: 0 };
  sfx.componer();
  fx.pops.push({ x: PRENSA_AM.x, y: PRENSA_AM.y - 0.7, txt: `🔠 se compone ${OBRAS_AM[o].n}`, born: performance.now() });
  if (!S.vioForma) { S.vioForma = true; toast(`🔠 <b>Se compone ${OBRAS_AM[o].n}.</b> El cajista arma la forma letra por letra (la prensa espera ${Math.round(compTiempo(o))} s). Una vez armada, cada tirada sale sola, mientras la forma siga en la prensa: gasta un pliego y se vende. Puedes componer otra cosa cuando quieras, tocando la imprenta.`, 15000); }
  renderHUD(); guardar(); return true;
}
function avanzarPrensa(dt, silencioso) {
  for (const k of Object.keys(OBRAS_AM)) S.demanda[k] = Math.min(1, (S.demanda[k] ?? 1) + DEMANDA_VUELVE * dt);   // la demanda vuelve sola
  const F = S.forma; if (!F || !prensaAbierta()) return;
  const O = OBRAS_AM[F.o];
  if (F.fase === 'componer') {
    F.t += dt;
    if (F.t >= compTiempo(F.o)) { F.fase = 'tirar'; F.t = 0; if (!silencioso) { sfx.prensa(); fx.pops.push({ x: PRENSA_AM.x, y: PRENSA_AM.y - 0.7, txt: `🖨️ la forma está lista: ${O.ic} empieza la tirada`, born: performance.now() }); } }
    return;
  }
  F.t += dt;
  while (F.t >= tiradaCada()) {
    F.t -= tiradaCada();
    if ((S.mats.pliego || 0) < 1) {
      F.t = 0;
      if (!F.sinPapel && !silencioso) { F.sinPapel = true; fx.pops.push({ x: PRENSA_AM.x, y: PRENSA_AM.y - 0.7, txt: '📄 falta papel', born: performance.now() }); }
      if (!S.vioPapel && !silencioso) { S.vioPapel = true; toast('📄 <b>La prensa se quedó sin papel.</b> Cada tirada gasta un pliego. El molino de papel, sobre el bastión de la muralla, muele los trapos y deja pliegos: recoge sus luces.', 12000); }
      break;
    }
    F.sinPapel = false; S.mats.pliego--;
    const d = S.demanda[F.o] ?? 1, pago = Math.round((O.pago[0] + O.pago[1] * S.rep) * d);
    S.pre += pago; S.demanda[F.o] = Math.max(0, d - caeDemanda(F.o));
    const lec = O.lectores * (F.o === 'cartilla' && didacticaLista() ? 1.5 : 1); S.lectores = (S.lectores || 0) + lec;
    const b = Math.round(tasa() * O.saber); S.apr += b; S.aprTotal += b;
    if (O.rep) { S.repFrac = (S.repFrac || 0) + O.rep; while (S.repFrac >= 1) { S.repFrac -= 1; S.rep++; } }
    if (F.o === 'mapa') S.mapas = (S.mapas || 0) + 1;
    S.tiradas = (S.tiradas || 0) + 1; S.tiradasDe[F.o] = (S.tiradasDe[F.o] || 0) + 1; F.tiradas++;
    if (!silencioso) {
      fx.pops.push({ x: PRENSA_AM.x, y: PRENSA_AM.y - 0.6, txt: `${O.ic} una tirada · +${fmt(pago)} ${monIco()}${lec ? ` · 👓 +${lec}` : ''}`, born: performance.now() }); sfx.prensa();
      if (!S.vioTirada) { S.vioTirada = true; toast(`🖨️ <b>La primera tirada.</b> Cientos de pliegos iguales, en una tarde: lo que en París tomaba meses a un copista. Se venden en las librerías de la Kalverstraat${O.lectores ? ' y hacen lectores' : ''}. Cada tirada de lo mismo se vende un poco peor: el mercado se llena.`, 14000); }
      if (d < 0.3 && !S.vioLlena) { S.vioLlena = true; toast(`📉 <b>El mercado se llena.</b> Ya casi nadie compra ${O.n}: todos los que lo querían ya lo tienen. La demanda vuelve sola, despacio. Compón otra cosa (toca la imprenta) y vuelve a esto más tarde. Plantin casi quiebra con su Biblia políglota: imprimir era un negocio.`, 15000); }
      if (S.lectores >= 20 && !S.vioLectores) { S.vioLectores = true; toast('👓 <b>Lectores.</b> Cada tirada de cartillas hace lectores en las escuelas de barrio, niños y niñas, y los lectores suben lo que aprende la ciudad. La República tenía la alfabetización más alta de su tiempo.', 14000); }
    }
  }
}
/* ============================================================
   LA EXPOSICIÓN DE PARÍS (era10-plan): EL GESTO, EL MAPA DEL MUNDO.
   Con la Escuela Normal (70) egresa un normalista cada tanto y espera destino en el patio; en el modal táctil #mapa de
   jugar.html se elige a cuál de los ocho países va (PAISES_EX, en 09h-exposicion). Viaja lo que tarda el tren o el vapor y
   se suma a los maestros de ese país. Con el ala de las maestras (la etapa 2 de la Normal) egresan DE A DOS, un maestro y
   una maestra, y la pareja va al mismo destino (una sola elección).
   LO QUE ENSEÑA LA ESCUELA DE UN PAÍS (`escuelaEx`): sus maestros útiles (hasta los que piden sus niños; cada uno de más rinde
   un 5 %), por lo que deja su ley (sin ley enseña a pocos, los que pagan: 20 %; a medias, 55 %; gratuita y obligatoria,
   todo) y por las niñas (con solo maestros la escuela enseña a los niños, 70 %; con una maestra, a todos). Lo de todos los
   países (`aulasEx`, más con el kindergarten y el libro de lectura) es cuánto aprende la Exposición (`escuelasBonoEx`) y lo
   que pagan las escuelas cada tanto.
   EL RELOJ DE LAS LEYES corre con la Normal, de 1870 a 1889 (no es el año de las estaciones). Cuando una ley llega a un país
   que ya tiene maestros, su escuela se llena de golpe: «la ley encuentra maestros» (saber y renombre). Si llega sin ellos,
   «la ley quedó en el papel»: se llena cuando lleguen. CADA PAÍS TIENE UN TOPE de maestros antes de su última ley: mandar
   siempre a la próxima ley no es receta fija. ⚖️ LA ELECCIÓN REAL: adonde la ley ya obliga (rinde ya, pero Prusia y
   Massachusetts tienen casi todos sus maestros) o adonde la ley viene (poco hoy, mucho cuando llegue). LOS EXTREMOS PIERDEN.
   COZY: si nadie decide en un minuto, el normalista va solo adonde faltan más maestros por niño (sin mirar la ley). Ninguna
   escuela cierra. EL ATAJO «Repartir parejo»: manda a los que esperan en ronda, sin mirar la ley; la tarjeta de cierre cuenta
   cuántos fueron adonde ya sobraban. Cada normalista se lleva sus útiles (un cuaderno 📓); sin ellos se va igual, pero tarda
   más en abrir.
   SARMIENTO (la regla que transforma, para siempre): los maestros viajan en las dos direcciones. Una escuela del mapa con
   todos sus maestros forma cada tanto un normalista propio y lo manda a otro país (adonde más rinde): el mapa deja de salir
   de París y se vuelve red.
   EL CONGRESO DE 1889 (74) cierra el reloj: al crearse, el año llega a 1889. La torre crece atada a este reloj
   (`etapaTorreEx`). Las cifras y su porqué: docs/balance-epoca10.md.
   ============================================================ */
const NORMAL_CADA_EX = 110, ESPERAN_TOPE_EX = 3, AUTO_EX = 60;                 // cada cuánto egresa un normalista; cuántos esperan como mucho (la Normal no forma más); el minuto del automático
const RELOJ_DESDE_EX = 1870, RELOJ_HASTA_EX = 1889, RELOJ_SEG_EX = 30;        // el reloj de las leyes: los segundos del juego por año
const LEY_RINDE_EX = [0.2, 0.55, 1.0], DE_MAS_EX = 0.05, SIN_MAESTRA_EX = 0.7;  // sin ley, a medias, las dos; el maestro de más; la escuela sin maestra (solo los niños)
const KINDER_X_EX = 1.25, LECTURA_X_EX = 1.3;                                 // el kindergarten: más niños por escuela; el libro de lectura: más lectores
const ALFA_EX = 0.05, PAGA_EX = 10, RENTA_CADA_EX = 10;                        // cuánto sube lo que aprende la Exposición por cada aula de más; lo que paga cada aula por segundo; cada cuánto paga
const PULIR_NORMAL_EX = 0.4, PULIR_DUR_EX = 0.5, PULIR_CONGRESO_EX = 0.3, ANTICIPA_EX = 100, ENCUENTRA_S_EX = 40, RED_CADA_EX = 100, SIN_UTILES_EX = 1.4, RED_VIAJE_EX = 0.8;   // la ley que encuentra maestros: segundos de saber por maestro útil; la red de Sarmiento; el viaje sin útiles; el viaje de la red
function prusiaEx() { return S.era === 10 && S.tecs[69] && S.tecs[69].fase !== 'sin'; }
function normalExAbierta() { return S.era === 10 && S.tecs[70] && S.tecs[70].fase === 'meseta'; }
function kinderExListo() { return S.era === 10 && S.tecs[71] && S.tecs[71].fase === 'meseta'; }
function leyExLista() { return S.era === 10 && S.tecs[72] && S.tecs[72].fase === 'meseta'; }
function lecturaExLista() { return S.era === 10 && S.tecs[73] && S.tecs[73].fase === 'meseta'; }
function congresoExAprendido() { return S.era === 10 && S.tecs[74] && S.tecs[74].fase === 'meseta'; }   // con el Congreso, los países comparan sus escuelas: pulir cuesta y tarda menos (PULIR_CONGRESO_EX)
function congresoExCreado() { return S.era === 10 && S.tecs[74] && S.tecs[74].fase !== 'sin'; }
function maestrasEx() { return normalExAbierta() && nivelTec(70) >= 2; }   // el ala de las maestras: egresan de a dos
function redEx() { return S.era === 10 && S.sarmiento === 2 && !S.sinRedEx; }   // `sinRedEx`: solo la ablación del bot
function paisesEx() {   // el estado de cada país (maestros, maestras), armado la primera vez con lo que ya tenía al llegar
  if (!S.paisesEx) { S.paisesEx = {}; for (const P of PAISES_EX) S.paisesEx[P.k] = { m: P.m0, ma: P.ma0 }; }
  return S.paisesEx;
}
function paisEx(k) { return PAISES_EX.find(P => P.k === k); }
function estEx(P) { return paisesEx()[P.k] || { m: 0, ma: 0 }; }
function anoEx() { return Math.min(RELOJ_HASTA_EX, RELOJ_DESDE_EX + (S.relojEx || 0) / RELOJ_SEG_EX); }
function leyDeEx(P, ano = anoEx()) { let L = P.ley0; for (const [a, l] of P.leyes) if (ano >= a) L = l; return L; }
function obligaEx(P, ano = anoEx()) { let o = !!P.ob0, L = P.ley0; for (const q of P.leyes) if (ano >= q[0]) { L = q[1]; o = !!q[3]; } return L === 2 || o; }   // ¿la ley ya obliga a ir? (Prusia, Massachusetts; Chile es gratuita, no obligatoria)
function proximaLeyEx(P) { const a = anoEx(); return P.leyes.find(q => q[0] > a) || null; }   // [año, estado, qué dice]
function topeEx(P) { return proximaLeyEx(P) ? P.tope : P.ninos + 3; }   // antes de su última ley, su tope; después, sus niños y tres de más
function enCaminoEx(P) { return (S.viajesEx || []).filter(v => v.p === P.k).reduce((a, v) => a + (v.par ? 2 : 1), 0); }
function ocupadosEx(P) { return estEx(P).m + enCaminoEx(P); }
function cabeEx(P, n = 1) { return ocupadosEx(P) + n <= topeEx(P); }
function llenaEx(P) { return estEx(P).m >= P.ninos; }
function escuelaEx(P, m = estEx(P).m, ma = estEx(P).ma, L = leyDeEx(P)) {   // lo que enseña la escuela de un país
  const E = Math.min(m, P.ninos) + DE_MAS_EX * Math.max(0, m - P.ninos);
  return E * LEY_RINDE_EX[L] * (ma > 0 ? 1 : SIN_MAESTRA_EX);
}
function aulasX() { return (kinderExListo() ? KINDER_X_EX : 1) * (lecturaExLista() ? LECTURA_X_EX : 1); }
function aulasEx() { return PAISES_EX.reduce((a, P) => a + escuelaEx(P), 0) * aulasX(); }
const AULAS0_EX = PAISES_EX.reduce((a, P) => a + escuelaEx(P, P.m0, P.ma0, leyDeEx(P, RELOJ_DESDE_EX)), 0);   // lo que ya enseñaban al llegar: la vara del bono
function escuelasBonoEx() { return S.era === 10 ? 1 + ALFA_EX * Math.max(0, aulasEx() - AULAS0_EX) : 1; }
function escuelaAtiendeEx() { return S.era === 10 ? Math.floor(1.5 * PAISES_EX.reduce((a, P) => a + Math.min(estEx(P).m, P.ninos), 0)) + 2 * (S.parisEx || 0) : 0; }   // los maestros del mapa (y los normalistas que se quedan a enseñar en París, dos cada uno)
function hayDestinoEx(n = 1) { return PAISES_EX.some(P => cabeEx(P, n)); }   // ¿queda algún país que acepte maestros?
function quedanEnParisEx(silencioso) {   // con todas las escuelas del mapa llenas, los que esperan (y los que egresen) se quedan a enseñar en París
  const n = (S.esperanEx || []).reduce((a, N) => a + (N.par ? 2 : 1), 0); if (!n) return;
  S.parisEx = (S.parisEx || 0) + n; S.esperanEx = [];
  if (!S.vioParisEx && !silencioso) { S.vioParisEx = true; toast('🏫 <b>Todas las escuelas del mapa tienen sus maestros.</b> Los normalistas que egresan ahora se quedan a enseñar en París: cada uno cuenta como un maestro de la ciudad.', 13000); }
}   // los maestros del mapa: cada uno que enseña donde hace falta, uno y medio más que aprende bien
function paisesConEscuelaEx() { return PAISES_EX.filter(P => estEx(P).m > 0).length; }
function cajaCuadernosEx() { return 1 + Math.min(3, Math.floor(paisesConEscuelaEx() / 3)); }   // cada luz es una caja: más escuelas, más cuadernos por caja
function maestrosMapaEx() { return PAISES_EX.reduce((a, P) => a + estEx(P).m, 0); }
function viajeDurEx(P, de = null) { return (de ? (P.viaje + de.viaje) / 2 * RED_VIAJE_EX : P.viaje) * (nivelTec(70) >= 3 ? 0.8 : 1); }   // la estación (etapa 3 de la Normal) acorta el viaje
function etapaTorreEx() { return S.era !== 10 ? 0 : congresoExCreado() ? 3 : anoEx() >= 1888 ? 2 : anoEx() >= 1887 ? 1 : 0; }   // el Campo de Marte vacío, los pies con andamios (1887), la primera plataforma con la grúa, y terminada con el Congreso de 1889
function esperanEx() { return (S.esperanEx || []).length; }
function primeroEx() { return (S.esperanEx || [])[0] || null; }
function puedeMandarEx(k) { const P = paisEx(k), N = primeroEx(); return !!(P && N && normalExAbierta() && cabeEx(P, N.par ? 2 : 1)); }
function margenEx(P, n = 1) {   // lo que suma a lo que enseña la Exposición un maestro (o la pareja) más en ese país, hoy
  const s = estEx(P), m = s.m + enCaminoEx(P);
  return escuelaEx(P, m + n, s.ma + (n > 1 ? 1 : 0)) - escuelaEx(P, m, s.ma);
}
function segHastaLeyEx(P) { const pr = proximaLeyEx(P); if (!pr || !normalExAbierta() || congresoExCreado()) return Infinity; return (pr[0] - anoEx()) * RELOJ_SEG_EX; }   // cuánto falta para su próxima ley, con el reloj de las leyes
function mezclaDestinoEx(n = 1, V = ANTICIPA_EX) {   // LA MEZCLA (la política buena del bot y del jugador automático): adelanta maestros a la ley que se acerca si llegan antes que ella y no demasiado antes (la que llega primero); si no hay ninguna así, adonde un maestro más rinde hoy
  const libres = PAISES_EX.filter(P => cabeEx(P, n)); if (!libres.length) return null;
  const dur = P => viajeDurEx(P) * ((S.mats.cuadernos || 0) >= 1 ? 1 : SIN_UTILES_EX);
  const antes = libres.filter(P => { const tl = segHastaLeyEx(P); return tl > dur(P) && tl < dur(P) + V; }).sort((a, b) => segHastaLeyEx(a) - segHastaLeyEx(b));
  if (antes.length) return antes[0];
  const alLlegar = P => { const s = estEx(P), m = s.m + enCaminoEx(P), L = normalExAbierta() && !congresoExCreado() ? leyDeEx(P, Math.min(RELOJ_HASTA_EX, anoEx() + dur(P) / RELOJ_SEG_EX)) : leyDeEx(P); return escuelaEx(P, m + n, s.ma + (n > 1 ? 1 : 0), L) - escuelaEx(P, m, s.ma, L); };   // lo que rinde con la ley que va a tener cuando llegue
  return libres.sort((a, b) => (alLlegar(b) - alLlegar(a)) || ((b.ninos - ocupadosEx(b)) - (a.ninos - ocupadosEx(a))))[0];
}
function autoDestinoEx(n = 1) {   // el automático (cozy): adonde faltan más maestros por niño, sin mirar la ley
  let best = null, bv = -Infinity;
  for (const P of PAISES_EX) { if (!cabeEx(P, n)) continue; const v = (P.ninos - ocupadosEx(P)) / P.ninos; if (v > bv + 1e-9) { bv = v; best = P; } }
  return best;
}
function mandarEx(k, como = 'mano') {   // EL GESTO: el normalista (o la pareja) sale con su baúl rumbo a su país
  if (!puedeMandarEx(k)) return false;
  const P = paisEx(k), N = S.esperanEx.shift(), n = N.par ? 2 : 1;
  const sobraba = llenaEx(P) || ocupadosEx(P) >= P.ninos;
  const utiles = (S.mats.cuadernos || 0) >= 1; if (utiles) S.mats.cuadernos--;
  const dur = viajeDurEx(P) * (utiles ? 1 : SIN_UTILES_EX);
  S.viajesEx.push({ p: P.k, t: 0, dur, par: !!N.par, de: null });
  S.enviadosEx = (S.enviadosEx || 0) + n; S.mandadosEx = S.mandadosEx || {}; S.mandadosEx[P.k] = (S.mandadosEx[P.k] || 0) + n;
  if (como === 'auto') S.autoEx = (S.autoEx || 0) + 1;
  if (como === 'parejo') { S.parejoEx = (S.parejoEx || 0) + 1; if (sobraba) S.sobrabanEx = (S.sobrabanEx || 0) + 1; }
  sfx.silbato(P.via);
  fx.pops.push({ x: NORMAL_EX.x, y: NORMAL_EX.y - 0.7, txt: `${VIA_EX[P.via]} ${n > 1 ? 'la pareja sale' : 'sale'} para ${P.n} · ${Math.round(dur)} s${utiles ? '' : ' (sin útiles)'}`, born: performance.now() });
  if (!S.vioViajeEx && como === 'mano') { S.vioViajeEx = true; toast(`${VIA_EX[P.via]} <b>Sale para ${P.n}.</b> Lleva su baúl y sus útiles (un cuaderno 📓); el viaje tarda ${Math.round(dur)} s. Cuando llegue se suma a sus maestros: donde la ley ya obliga, rinde enseguida; donde la ley viene, rinde poco hasta que llegue la ley.`, 15000); }
  if (typeof renderHUD === 'function') renderHUD(); guardar(); return true;
}
function repartirParejoEx() {   // EL ATAJO: en ronda, sin mirar la ley
  let n = 0;
  while (esperanEx()) {
    const N = primeroEx(), k = N.par ? 2 : 1; let P = null;
    for (let j = 0; j < PAISES_EX.length; j++) { const Q = PAISES_EX[((S.rondaEx || 0) + j) % PAISES_EX.length]; if (cabeEx(Q, k)) { P = Q; S.rondaEx = (PAISES_EX.indexOf(Q) + 1) % PAISES_EX.length; break; } }
    if (!P || !mandarEx(P.k, 'parejo')) break; n++;
  }
  return n;
}
function llegaLeyEx(P, L, silencioso) {   // una ley nueva en un país: ¿encuentra maestros?
  const s = estEx(P), util = Math.min(s.m, P.ninos);
  if (util >= 1) {   // cada maestro útil que ya estaba, ENCUENTRA_S_EX segundos de lo que aprende la Exposición (la mitad más con el saber de la ley)
    const b = Math.round(tasa() * ENCUENTRA_S_EX * util * (leyExLista() ? 1.5 : 1)); S.apr += b; S.aprTotal += b;
    S.rep += util >= P.ninos / 2 ? 2 : 1; S.encuentraEx = (S.encuentraEx || 0) + 1; S.lectoresEx = (S.lectoresEx || 0) + Math.round(util * 40 * LEY_RINDE_EX[L]);
    if (!silencioso) {
      fx.pops.push({ x: NORMAL_EX.x, y: NORMAL_EX.y - 0.9, txt: `📜 ${P.n}: la ley encuentra maestros · +${fmtS(b)} 📖 ⭐`, born: performance.now() }); sfx.logro();
      if (!S.vioLeyEx) { S.vioLeyEx = true; toast(`📜 <b>${P.n}: la ley encuentra maestros.</b> ${P.leyes.find(q => q[1] === L)[2][0].toUpperCase() + P.leyes.find(q => q[1] === L)[2].slice(1)}. Como ya había maestros, la escuela se llena de golpe: más lectores, saber y renombre.`, 14000); }
    }
  } else {
    S.papelEx = (S.papelEx || 0) + 1;
    if (!silencioso) {
      fx.pops.push({ x: NORMAL_EX.x, y: NORMAL_EX.y - 0.9, txt: `📜 ${P.n}: la ley quedó en el papel`, born: performance.now() });
      if (!S.vioPapelEx) { S.vioPapelEx = true; toast(`📜 <b>${P.n}: la ley quedó en el papel.</b> Llegó la ley, pero no había maestros para cumplirla. La escuela se va a llenar cuando lleguen: la ley sola no llena una escuela.`, 14000); }
    }
  }
}
function avanzarMapaEx(dt, silencioso) {   // los relojes del gesto
  paisesEx();
  // el reloj de las leyes: corre con la Normal; el Congreso de 1889 lo cierra
  const fin = (RELOJ_HASTA_EX - RELOJ_DESDE_EX) * RELOJ_SEG_EX;
  if (congresoExCreado()) S.relojEx = fin; else if (normalExAbierta()) S.relojEx = Math.min(fin, (S.relojEx || 0) + dt);
  S.leyVistaEx = S.leyVistaEx || {};
  for (const P of PAISES_EX) { const L = leyDeEx(P), v = S.leyVistaEx[P.k] ?? P.ley0; if (L > v) llegaLeyEx(P, L, silencioso); S.leyVistaEx[P.k] = L; }
  // la Escuela Normal: egresa un normalista (con las maestras, la pareja) cada tanto, si no esperan demasiados
  if (normalExAbierta() && esperanEx() < ESPERAN_TOPE_EX) {
    S.normalT = (S.normalT || 0) + dt;
    const cada = NORMAL_CADA_EX * (1 - 0.06 * nivelTec(70)) * (1 - 0.05 * nivelTec(69));
    if (S.normalT >= cada) {
      S.normalT = 0; const par = maestrasEx(); S.esperanEx.push({ t: 0, par });
      if (!hayDestinoEx(par ? 2 : 1)) quedanEnParisEx(silencioso);
      if (!silencioso) { fx.pops.push({ x: NORMAL_EX.x, y: NORMAL_EX.y - 0.6, txt: par ? '🎓 egresan un maestro y una maestra' : '🎓 egresa un normalista', born: performance.now() }); sfx.ijaza(); }
      if (!S.vioNormalistaEx && !silencioso) S.vioNormalistaEx = true;   // sin aviso: en el celular la cola de avisos lo mostraba después de haberlo mandado; lo explican la consejera y el rótulo de la Normal
      if (par && !S.vioParejaEx) S.vioParejaEx = true;   // sin aviso propio: ya lo cuenta la etapa 2 de la Normal («🎒 El ala de las maestras…»)
    }
  }
  // nunca un normalista esperando un destino que no existe: si ningún país acepta al primero, se quedan en París
  if (esperanEx() && !hayDestinoEx(primeroEx().par ? 2 : 1)) quedanEnParisEx(silencioso);
  // cozy: el que espera un minuto va solo adonde faltan más maestros por niño
  // el minuto del automático corre en segundos REALES (el ×5 no lo acorta) y se detiene con cualquier ficha o ventana abierta
  const quieto = (typeof panelActivo !== 'undefined' && panelActivo) || (typeof fichaActiva !== 'undefined' && fichaActiva) || (typeof visitaAbierta !== 'undefined' && visitaAbierta);   // los modales de los gestos ya detienen el tiempo (enPausa)
  if (!quieto) { const real = dt / (typeof warp === 'number' && warp > 0 ? warp : 1); for (const N of (S.esperanEx || [])) N.t = (N.t || 0) + real; }
  const N0 = primeroEx();
  if (N0 && N0.t >= AUTO_EX) { const P = autoDestinoEx(N0.par ? 2 : 1); if (P && mandarEx(P.k, 'auto') && !S.vioAutoEx && !silencioso) { S.vioAutoEx = true; toast(`🧳 <b>Nadie decidió, y el normalista se fue solo</b> a ${P.n}, donde faltaban más maestros por niño. No es un error: así se repartía muchas veces. Pero no mira la ley.`, 12000); } }
  // los viajes: al llegar, se suman a los maestros del país
  if ((S.viajesEx || []).length) {
    for (const v of S.viajesEx) v.t += dt;
    const llegan = S.viajesEx.filter(v => v.t >= v.dur); S.viajesEx = S.viajesEx.filter(v => v.t < v.dur);
    for (const v of llegan) {
      const P = paisEx(v.p), s = estEx(P); s.m += v.par ? 2 : 1; if (v.par) s.ma++;
      if (!silencioso) { fx.pops.push({ x: NORMAL_EX.x, y: NORMAL_EX.y - 0.8, txt: `🏫 ${v.de ? `de ${paisEx(v.de).n}, ` : ''}${v.par ? 'una pareja de maestros' : 'un maestro'} llega a ${P.n}`, born: performance.now() }); }
      if (!S.vioEscuelaEx && !silencioso) { S.vioEscuelaEx = true; toast(`🏫 <b>Llega a ${P.n}.</b> ${P.dice[0].toUpperCase() + P.dice.slice(1)}. Desde hoy enseña ahí: ${LEY_TXT_EX[leyDeEx(P)]}, la escuela ${leyDeEx(P) === 2 ? 'recibe a todos' : leyDeEx(P) === 1 ? 'recibe a muchos' : 'recibe a pocos, a los que pueden pagar'}.`, 14000); }
    }
  }
  // SARMIENTO: una escuela con todos sus maestros forma un normalista propio y lo manda a otro país (adonde más rinde hoy)
  if (redEx()) {
    // el reloj de la red corre más rápido cuantas más escuelas llenas hay (hasta tres): sale uno cada RED_CADA_EX / llenas segundos,
    // y lo forma la escuela llena a la que le toca (en ronda)
    const llenas = PAISES_EX.filter(llenaEx);
    S.redT = typeof S.redT === 'number' ? S.redT : 0;
    if (llenas.length) S.redT += dt * Math.min(3, llenas.length) / RED_CADA_EX;
    if (S.redT >= 1 && llenas.length) {
      S.redT = 0; S.redRonda = ((S.redRonda || 0) + 1) % llenas.length;
      const P = llenas[S.redRonda];
      let best = null, bv = 0; for (const Q of PAISES_EX) { if (Q === P || !cabeEx(Q, 1) || ocupadosEx(Q) >= Q.ninos) continue; const v = margenEx(Q); if (v > bv + 1e-9) { bv = v; best = Q; } }   // adonde más rinde hoy un maestro más (como las maestras de Boston a San Juan)
      if (best) {
      S.viajesEx.push({ p: best.k, t: 0, dur: viajeDurEx(best, P), par: false, de: P.k }); S.redEx = (S.redEx || 0) + 1;
      if (!silencioso) {
        fx.pops.push({ x: NORMAL_EX.x, y: NORMAL_EX.y - 0.7, txt: `🌐 de ${P.n} sale un maestro para ${best.n}`, born: performance.now() });
        if (!S.vioRedEx) { S.vioRedEx = true; toast(`🌐 <b>La primera flecha que no sale de París.</b> La escuela de ${P.n} ya tiene todos sus maestros, y forma uno propio que se va a ${best.n}. Así viajaron las maestras de Boston a San Juan, y David Murray de Rutgers a Japón: los maestros viajan en las dos direcciones.`, 15000); }
      }
      }
    }
  }
  // lo que pagan las escuelas del mapa
  S.rentaExT = (S.rentaExT || 0) + dt;
  while (S.rentaExT >= RENTA_CADA_EX) {
    S.rentaExT -= RENTA_CADA_EX;
    const r = Math.round(PAGA_EX * RENTA_CADA_EX * aulasEx() * (S.ganadoEx ? 0.3 : 1));
    if (r > 0) { S.pre += r; if (!silencioso && normalExAbierta()) fx.pops.push({ x: PUERTA_PALACIO_EX.x, y: PUERTA_PALACIO_EX.y - 0.4, txt: `+${fmt(r)} ${monIco()}`, born: performance.now() }); }   // desde la puerta del Palacio (no tapa el rótulo de la Normal); son recursos, no saber
  }
  S.lectoresEx = (S.lectoresEx || 0) + aulasEx() * 0.2 * dt;
}
/* ============================================================
   ROMA (era14-plan): LAS TRES ESCUELAS. El pedagogo trae a los niños al ludus apenas hay lugar; cada uno avanza en su
   escuela (p de 0 a 1 en `dur` segundos, por el método de esa escuela) y se lo PASA a la siguiente (el gesto, en el modal
   táctil #escuelas de jugar.html): desde p 0,6 se puede; entre 0,9 y 1,2 pasa entero; antes, pasa a medias (empieza la
   siguiente atrasado y aprende un poco peor); retenido sobre 1,2 se aburre (baja el ánimo y su calidad). Pasar del ludus
   gasta un calculus. Los que pasan por el grammaticus son LETRADOS (la ciudad aprende más: +0,5 % cada uno, tope 40 %);
   el que termina el rétor es ORADOR y defiende su primer caso en la basílica Julia: lo gana si aprendió el sentido y no
   solo la letra (calidad ≥ 0,8; cada dos casos ganados, +1 renombre) y sus clientes pagan según su calidad (la mitad si
   lo pierde). ⚖️ LA FÉRULA O EL JUEGO, por escuela: la férula avanza ×1,5 pero cada alumno en ella baja el ánimo y, arriba
   del ludus, aprende la letra (la calidad baja: en el ludus se recita a coro igual); el juego avanza ×0,65 (es lento al
   principio) y sube el ánimo. El ludus es el cuello de la fila (el más largo): la férula ahí rinde, y arriba cuesta los
   casos. QUINTILIANO, sin férula: el juego avanza ×1,35, el que pasa a tiempo arrastra a los de su sala (la emulación:
   +5 % de avance, hasta +45 % por alumno, solo con el juego) y la férula pesa el doble en el ánimo. Los padres le pagan al
   maestro en los idus por cada alumno, en la proporción del Edicto de Precios de Diocleciano (301: 50 denarios al mes el
   litterator, 200 el grammaticus, 250 el rétor). Las niñas van al ludus y al grammaticus; a la escuela del rétor, no (el
   Foro era de los hombres): terminan como letradas. Cifras medidas con el bot (docs/balance-epoca14.md).
   ============================================================ */
const PEDAGOGO_CADA = 2, RENTA_RO_CADA = 12, PASA_DESDE = 0.6, PASA_ENTERO = 0.9, ABURRE_RO = 1.2, P_TOPE_RO = 1.6;
const FERULA_VEL = 1.5, JUEGO_VEL = 0.65, JUEGO_VEL_QUINT = 1.35, FERULA_ANIMO = 0.065, JUEGO_ANIMO = 0.012, EMULACION_RO = 0.05, FERULA_Q = 0.85, GANA_CASO_RO = 0.8, EMULACION_TOPE_RO = 0.45, CASOS_POR_FAMA_RO = 2;
function tecRo(i) { return S.era === 14 && S.tecs[i] && S.tecs[i].fase === 'meseta'; }
function ludusAbierto() { return tecRo(75); }
function calculiListos() { return tecRo(76); }
function grammaticusAbierto() { return tecRo(77); }
function rhetorAbierto() { return tecRo(78); }
function escuelaPagada() { return tecRo(79); }
function institutioLista() { return tecRo(80); }
function salaAbierta(e) { return e === 0 ? ludusAbierto() : e === 1 ? grammaticusAbierto() : e === 2 ? rhetorAbierto() : false; }
function cupoSala(e) { if (!salaAbierta(e)) return 0; return Math.round((SALAS_RO[e].cupo + nivelTec(SALAS_RO[e].tec)) * (escuelaPagada() ? 1.5 : 1)); }   // uno más por etapa; la escuela pagada, la mitad más
function alumnosSala(e) { return (S.alumnosRo || []).filter(a => a.e === e); }
function enSalas() { return (S.alumnosRo || []).length; }
function metodoSala(e) { return (S.metodoRo || [])[e] === 'ferula' ? 'ferula' : 'juego'; }
function vacacionesRo() { return S.era === 14 && epocaConstruida(14) && S.fuegoDescubierto && estacion().i === 1; }   // el verano: Marcial X, 62
function velSala(e) { return (metodoSala(e) === 'ferula' ? FERULA_VEL : S.quintiliano === 2 ? JUEGO_VEL_QUINT : JUEGO_VEL) * (e === 0 && calculiListos() ? 1.3 : 1) * (vacacionesRo() ? 0.6 : 1); }
function aburreDesde() { return ABURRE_RO + (institutioLista() ? 0.15 : 0); }   // con la Institutio, el maestro mira a cada uno: tarda más en aburrirse
function letradosBono() { return S.era === 14 ? 1 + Math.min(0.4, (S.letrados || 0) * 0.005) : 1; }   // los que leen a los poetas: la ciudad aprende más
function destinoRo(a) { return a.e === 2 ? 'orador' : a.e === 1 && a.g === 'a' ? 'egresa' : salaAbierta(a.e + 1) ? 'pasa' : 'egresa'; }
function porQueNoPasa(a) {
  if (!a) return 'no está';
  if (a.p < PASA_DESDE) return 'todavía no';
  if (a.e === 0 && (S.mats.calculi || 0) < 1) return 'falta un calculus';
  if (destinoRo(a) === 'pasa' && alumnosSala(a.e + 1).length >= cupoSala(a.e + 1)) return 'la escuela siguiente está llena';
  return '';
}
function puedePasar(a) { return S.era === 14 && !!a && porQueNoPasa(a) === ''; }
function listosRo() { // LO QUE DE VERDAD PASA EL ATAJO (juego de los agentes, 2026-10-20: decía «14» con el grammaticus lleno y al tocarlo
  // pasaban 12, o «1» y luego «nadie»): de arriba hacia abajo, como `pasarListos`, el rétor deja lugar al grammaticus y éste al ludus
  if (S.era !== 14) return 0;
  const ocup = [0, 1, 2].map(e => alumnosSala(e).length), cupo = [0, 1, 2].map(cupoSala);
  let calc = S.mats.calculi || 0, n = 0;
  for (const e of [2, 1, 0]) for (const a of alumnosSala(e)) {
    if (a.p < PASA_ENTERO || (e === 0 && calc < 1)) continue;
    const dest = destinoRo(a);
    if (dest === 'pasa' && ocup[e + 1] >= cupo[e + 1]) continue;
    if (e === 0) calc--;
    ocup[e]--; if (dest === 'pasa') ocup[e + 1]++;
    n++;
  }
  return n;
}
function aburridosRo() { return (S.alumnosRo || []).filter(a => a.p > aburreDesde()).length; }
function pagoOrador(q) { return Math.round((120 + 8 * S.rep) * q * (escuelaPagada() ? 1.3 : 1) * (S.ganadoRo ? 0.3 : 1)); }   // con la escuela pagada, cada orador paga además el minerval
function entraNino(silencioso) { // el pedagogo (un esclavo griego, casi siempre) trae a un niño al ludus
  S.ninoSigRo = (S.ninoSigRo || 0) + 1;
  const k = S.ninoSigRo, c = NINOS_RO[(k * 7) % NINOS_RO.length], vuelta = Math.floor((k - 1) / NINOS_RO.length);
  const n = !vuelta ? c.n : c.g === 'a' ? `${c.n} ${ORDINAL_RO[(vuelta - 1) % ORDINAL_RO.length]}` : `${c.n} ${NOMINA_RO[(k + vuelta) % NOMINA_RO.length]}`;
  (S.alumnosRo = S.alumnosRo || []).push({ n, g: c.g, k, e: 0, p: 0, q: 1, t0: S.tiempoJuego });
  if (silencioso) return;
  fx.pops.push({ x: LUDUS_RO.x, y: LUDUS_RO.y - 0.6, txt: `🎒 el pedagogo trae a ${n}`, born: performance.now() });
  if (!S.vioLudus) { S.vioLudus = true; toast(`🎒 <b>Llega ${n}.</b> El pedagogo, un esclavo griego que lo acompaña a todas partes, lo trae al ludus antes del amanecer. Va a aprender a leer, a escribir y a contar. Cuando sepa lo de esta escuela, <b>pásalo a la siguiente</b>: toca las escuelas.`, 14000); }
}
function pasarAlumno(i) { // EL GESTO: pasar a la escuela siguiente (o terminar: el letrado sale a la vida; el orador, a la basílica)
  const a = (S.alumnosRo || [])[i]; if (!puedePasar(a)) return false;
  const sala = a.e, entero = a.p >= PASA_ENTERO, dest = destinoRo(a), ferula = metodoSala(sala) === 'ferula';
  if (sala === 0) S.mats.calculi--;
  a.q = Math.max(0.3, a.q * (ferula && sala > 0 ? FERULA_Q : 1) * (entero ? 1 : 0.92));   // arriba, la férula deja la letra y no el sentido (en el ludus se aprende la letra igual: leer, escribir y contar a coro); a medias, un poco menos
  if (sala === 1) S.letrados = (S.letrados || 0) + 1;                   // pasó por el grammaticus: lee a los poetas
  if (entero && S.quintiliano === 2 && !ferula) for (const b of alumnosSala(sala)) if (b !== a && (b.emu || 0) < EMULACION_TOPE_RO) { b.p = Math.min(P_TOPE_RO, b.p + EMULACION_RO); b.emu = (b.emu || 0) + EMULACION_RO; }   // la emulación: el que pasa bien arrastra a los suyos (con la alabanza: bajo la férula nadie quiere ser el primero)
  S.pasadosRo = (S.pasadosRo || 0) + 1; if (!entero) S.mediasRo = (S.mediasRo || 0) + 1;
  let txt, L = SALAS_RO[sala].lugar;
  if (dest === 'pasa') {
    a.e++; a.p = entero ? 0 : -(PASA_ENTERO - a.p) * 1.2; a.t0 = S.tiempoJuego; a.emu = 0;   // a medias: empieza la siguiente atrasado
    txt = `${SALAS_RO[a.e].ic} ${a.n} pasa ${a.e === 1 ? 'al grammaticus' : 'al rétor'}${entero ? '' : ' · a medias'}`;
  } else {
    S.alumnosRo.splice(i, 1);
    if (dest === 'orador') {
      const gana = a.q >= GANA_CASO_RO;                                   // el que aprendió la letra y no el sentido pierde su primer caso: sin renombre, y sus clientes pagan la mitad
      S.oradores = (S.oradores || 0) + 1; if (!gana) S.casosPerdidos = (S.casosPerdidos || 0) + 1;
      const fama = gana && (S.oradores - (S.casosPerdidos || 0)) % CASOS_POR_FAMA_RO === 0; if (fama) S.rep++;   // cada dos casos ganados, el Foro habla de la escuela: +1 renombre
      const pago = Math.round(pagoOrador(a.q) * (gana ? 1 : 0.5)); S.pre += pago; L = BASILICA_RO;
      txt = `⚖️ ${a.n} ${gana ? 'gana' : 'pierde'} su primer caso · +${fmt(pago)} ${monIco()}${fama ? ' · ⭐ +1' : ''}`;
      if (!gana && !S.vioPierde) { S.vioPierde = true; toast(`⚖️ <b>${a.n} pierde su primer caso.</b> Aprendió los discursos de memoria, por miedo a la férula, y ante los centunviros no supo qué decir cuando el otro abogado le cambió el argumento: la letra sin el sentido. Sus clientes pagan la mitad, y no gana renombre.`, 14000); }
      if (!S.vioOrador) { S.vioOrador = true; toast(`⚖️ <b>${a.n} defiende su primer caso en la basílica Julia.</b> Terminó la escuela del rétor y ya es orador: ante los centunviros, con el público en las galerías. Gana renombre, y sus clientes pagan según lo bien que aprendió: <b>+${fmt(pago)} ${monIco()}</b>.`, 14000); }
    } else {
      txt = `📜 ${a.n} termina la escuela${sala === 1 ? ` · ${a.g === 'a' ? 'letrada' : 'letrado'}` : ''}`;
      if (sala === 1 && a.g === 'a' && rhetorAbierto() && !S.vioNinas) { S.vioNinas = true; toast(`📜 <b>${a.n} termina el grammaticus.</b> A la escuela del rétor no iban las niñas: el Foro y la basílica eran de los hombres. Muchas siguieron leyendo en casa: Quintiliano cuenta que la elocuencia de los Gracos le debía mucho a su madre, Cornelia (I, 1, 6).`, 15000); }
    }
  }
  if (!S.vioPasar) { S.vioPasar = true; if (dest === 'pasa') toast(`${SALAS_RO[a.e].ic} <b>${a.n} pasa ${a.e === 1 ? 'al grammaticus' : 'al rétor'}.</b> Una escuela detrás de otra: el ludus, el grammaticus y el rétor, el origen de la primaria, la secundaria y la superior. Pasarlo a tiempo rinde; apurado, llega a medias; retenido, se aburre.`, 13000); }
  if (!entero && !S.vioMedias) { S.vioMedias = true; toast(`⏩ <b>Pasó a medias.</b> ${a.n} no terminó lo de su escuela: empieza la siguiente atrasado y aprende un poco peor. A veces conviene, si la escuela de abajo está llena; casi siempre, esperar un poco rinde más.`, 12000); }
  sfx.promesa(); jubilo();
  fx.pops.push({ x: L.x, y: L.y - 0.7, txt, born: performance.now() });
  renderHUD(); guardar();
  return true;
}
function elegirMetodoRo(e, m) { // ⚖️ la férula o el juego, por escuela
  if (S.era !== 14 || !salaAbierta(e) || !['ferula', 'juego'].includes(m) || metodoSala(e) === m) return false;
  S.metodoRo = (S.metodoRo || ['juego', 'juego', 'juego']).slice(); S.metodoRo[e] = m;
  sfx.tap();
  if (m === 'ferula' && !S.vioFerula) { S.vioFerula = true; toast(`🪵 <b>La férula.</b> La vara de palmeta con que el maestro pegaba en la mano: Horacio se acuerda de «Orbilio, el que pega» (Epístolas II, 1, 70). Con ella se avanza más rápido, pero el miedo baja el ánimo de toda la escuela; y en el grammaticus y con el rétor se aprende la letra y no el sentido: el orador que aprendió así pierde su primer caso. En el ludus, donde se recita a coro, no se nota tanto. ${S.quintiliano === 2 ? 'Quintiliano ya dijo lo suyo.' : 'Hay quien dice que no hace falta.'}`, 14000); }
  renderHUD(); guardar();
  return true;
}
function avanzarEscuelasRo(dt, silencioso) {
  if (!ludusAbierto()) return;
  const est = estacion().i;
  // el pedagogo trae a los niños cuando hay lugar (en otoño, la vuelta a clases, el doble de seguido)
  if (alumnosSala(0).length < cupoSala(0)) { S.pedagogoT = (S.pedagogoT || 0) + dt * (est === 2 ? 2 : 1); if (S.pedagogoT >= PEDAGOGO_CADA) { S.pedagogoT = 0; entraNino(silencioso); } }
  let dAnimo = 0, nuevosListos = 0, nuevosAburridos = 0;
  for (const a of S.alumnosRo) {
    const antes = a.p;
    a.p = Math.min(P_TOPE_RO, a.p + dt / SALAS_RO[a.e].dur * velSala(a.e));
    if (antes < PASA_ENTERO && a.p >= PASA_ENTERO) nuevosListos++;
    dAnimo += metodoSala(a.e) === 'ferula' ? -FERULA_ANIMO * (S.quintiliano === 2 ? 2 : 1) : JUEGO_ANIMO;   // con Quintiliano, la férula pesa el doble: ya todos saben que humilla y que no hace falta
    if (a.p > aburreDesde() && !silencioso && porQueNoPasa(a) !== 'falta un calculus') { if (antes <= aburreDesde()) nuevosAburridos++; a.q = Math.max(0.4, a.q - 0.01 * dt); dAnimo -= 0.05; }   // retenido: se aburre (no mientras no estabas: la ausencia no castiga, cozy)
  }
  S.animo = Math.max(BALANCE.animo.min, Math.min(animoMax(), S.animo + dAnimo * dt));
  if (!silencioso && nuevosListos && !S.vioListoRo) { S.vioListoRo = true; toast('🎓 <b>Un alumno está listo para pasar.</b> Ya sabe lo de su escuela: toca las escuelas y pásalo a la siguiente. A tiempo rinde; si esperas mucho, se aburre.', 12000); }
  if (!silencioso && nuevosAburridos && !S.vioAburre) { S.vioAburre = true; toast('🥱 <b>Se aburre.</b> Ya aprendió todo lo de su escuela y nadie lo pasa: el ánimo baja y lo que sabe se le empieza a olvidar. Pásalo (si la escuela siguiente está llena, primero pasa a los de arriba).', 13000); }
  // LOS IDUS: los padres le pagan al maestro por cada alumno (la escuela del rétor, la más cara)
  S.rentaRoT = (S.rentaRoT || 0) + dt;
  while (S.rentaRoT >= RENTA_RO_CADA) {
    S.rentaRoT -= RENTA_RO_CADA;
    let u = 0; for (const a of S.alumnosRo) u += SALAS_RO[a.e].fee;
    const r = Math.round(u * (4 + 0.2 * S.rep) * (S.ganadoRo ? 0.3 : 1));
    if (r > 0) { S.pre += r; if (!silencioso) fx.pops.push({ x: LUDUS_RO.x + 0.4, y: LUDUS_RO.y - 0.4, txt: `+${fmt(r)} ${monIco()} · los idus`, born: performance.now() }); }
  }
  // EL AÑO: las Quinquatrias (el minerval, en primavera) y las Saturnales (en invierno)
  const ano = Math.floor(estacionCruda() / 4);
  if (est === 0 && S.minervalAno !== ano && enSalas() > 0) {
    S.minervalAno = ano;
    const m = Math.round(enSalas() * (25 + 5 * S.rep) * (S.ganadoRo ? 0.3 : 1)); S.pre += m;
    if (!silencioso) { fx.pops.push({ x: LUDUS_RO.x, y: LUDUS_RO.y - 0.9, txt: `🦉 el minerval · +${fmt(m)} ${monIco()}`, born: performance.now() }); sfx.moneda();
      if (!S.vioMinerval) { S.vioMinerval = true; toast(`🦉 <b>Las Quinquatrias.</b> En marzo, la fiesta de Minerva, la diosa de los oficios y del saber: la escuela descansa y los padres le pagan al maestro el minerval, <b>+${fmt(m)} ${monIco()}</b>.`, 13000); } }
  }
  if (est === 3 && S.saturnalAno !== ano) {
    S.saturnalAno = ano; S.animo = Math.min(animoMax(), S.animo + 15);
    if (!silencioso) { fx.pops.push({ x: FORO_RO.x, y: FORO_RO.y - 0.6, txt: '🕯️ las Saturnales · ánimo +15', born: performance.now() });
      if (!S.vioSaturnales) { S.vioSaturnales = true; toast('🕯️ <b>Las Saturnales.</b> En diciembre se regalan velas y figuritas de barro, los esclavos se sientan a la mesa de sus amos y la escuela cierra: el ánimo sube.', 12000); } }
  }
  if (!silencioso && est === 1 && !S.vioVacaciones) { S.vioVacaciones = true; toast('☀️ <b>Las vacaciones.</b> En el verano las escuelas avanzan más lento: Marcial le pide al maestro que deje descansar a los niños, porque «si están sanos en verano, ya aprenden bastante» (Epigramas X, 62).', 13000); }
}
function contarHistoria() {
  const cap = abuelaCapDisponible(); if (!cap) return;
  S.abuelaCap = cap;
  const H = {
    1: '🌙 <b>La mnemotecnia.</b> «Lo que se canta no se olvida», dice la Abuela, y el tambor le lleva el pulso. El relato y el ritmo se enlazan: el saber del clan rinde <b>+12%</b>, para siempre.',
    2: '🌙 <b>Los ancestros.</b> La Abuela recita la genealogía del clan hasta nombres que ya nadie vio. Saberse parte de algo más grande serena al grupo: <b>+10% de ánimo máximo</b>.',
    3: '🌙 <b>«Ahora cuenta tú.»</b> La Abuela calla y te mira. El saber ya no vive solo en ella: vive en todo el clan. La memoria está lista para cruzar los milenios (<b>+10% de aprendizaje</b>).'
  }[cap];
  S.abuelaCd = 90; // una historia por noche: lo contado tiene que asentarse antes de la siguiente
  sfx.historia(); toast(H, 15000); jubilo();
  fx.anillos.push({ born: performance.now(), x: LUGAR_PENSADOR.abuela[0], y: LUGAR_PENSADOR.abuela[1] }); // la historia irradia desde la Abuela
  if (warpAntesHistoria) setTimeout(volverAlRitmo, 6000); // contada la historia, el tiempo vuelve a correr como lo tenías
  renderHUD(); guardar();
}

/* ============================================================
   CHINA SONG (era15-plan): EL GESTO, PREPARAR A LOS CANDIDATOS (etapa 1b).
   Con la escuela de la prefectura llegan candidatos cuando hay lugar (sus datos, en 09j-kaifeng: MODOS_CH, CANDIDATOS_CH).
   Cada uno ESPERA a que elijas cómo se prepara (el modal táctil #examen de jugar.html; su atajo, «preparar a los que
   esperan», hace lo razonable de una vez): ⚖️ DE MEMORIA (rápido, y con los clásicos impresos más; aprueba más: hasta el
   flojo pasa la capital), LOS ASUNTOS de Hu Yuan (el agua, la aritmética: aprueba menos, pero trae recursos siempre: si
   reprueba, la aldea le paga por medir sus campos) o PARA ENTENDER en la otra sala de Hu Yuan y, después, en la academia
   (más lento: el flojo no aprueba, pero el que aprueba manda a casa más del triple, deja más renombre y gobierna mejor).
   Una vez elegido, estudia así hasta el examen.
   EL EXAMEN llega cada EXAMEN_CADA segundos (en la historia, cada tres años), con un aviso medio minuto antes y la sala
   llena: se presentan los que están listos; los demás siguen estudiando para el próximo. Tres niveles: la prefectura
   (nota ≥ 0,5), la capital (≥ 0,7) y, con el saber 86, el de palacio (desde 1057 el emperador no reprueba a nadie: ordena
   la lista, y figurar en ella da más renombre). La nota es la de la manera de estudiar, más el talento de cada uno (★ a
   ★★★), menos la desventaja de los de aldea mientras el examen no sea anónimo (sin padrinos, y el examinador reconocía el
   nombre o la letra). El que aprueba la capital se vuelve FUNCIONARIO: renombre, cómo gobierna (la ciudad aprende más:
   `gobiernoBono`) y lo que manda a casa mientras gobierna (su sueldo, `sueldoCh`: los 🏺 de Kaifeng salen sobre todo de
   ahí, y por eso la elección pesa), según cómo estudió.
   EL QUE REPRUEBA ENSEÑA EN UNA ESCUELA DE ALDEA: atiende a aprendices que estaban a medias (uno más si aprobó al menos la
   prefectura), y las aldeas mandan más candidatos la próxima vez. Nadie pierde. ZHU XI: estudiar para entender se prepara
   tan rápido como memorizar y aprueba igual, y los maestros de aldea que estudiaron así enseñan más.
   ⚖️ Las mujeres no podían presentarse (Li Qingzhao lo dice en el primer examen). El balance (etapa 2) y por qué cada
   cifra: docs/balance-epoca15.md.
   ============================================================ */
const EXAMEN_CADA = 150, EXAMEN_AVISO = 30, EXAMEN_SALA = 8, CAND_CADA = 10;   // el examen, una vez por estación (150 s: seis a ocho por época)
const U_PREFECTURA_CH = 0.5, U_CAPITAL_CH = 0.7, PENA_ALDEA_CH = 0.15, REP_PALACIO_CH = 0.25, ZHUXI_ATIENDE_CH = 2, GOB_TOPE_CH = 0.5;
const ACADEMIA_NOTA_CH = 0.03, SUELDO_REP_CH = 0.01, CUPO_BASE_CH = 7, ESPERA_CH = 45;   // ESPERA_CH: si nadie elige en ese rato, la escuela lo prepara como siempre, de memoria (el juego idle no se traba)   // cada etapa de la academia sube la nota del que entiende; el renombre sube los sueldos (+1 % por estrella); los que caben de entrada
function tecCh(i) { return S.era === 15 && S.tecs[i] && S.tecs[i].fase === 'meseta'; }
function prefecturaCh() { return tecCh(81); }                        // abre los candidatos (y la tinta, en 11-materiales)
function impresosCh() { return tecCh(82); }                          // los clásicos impresos: la memoria, más rápida
function modelosCh() { return impresosCh() && nivelTec(82) >= 3; }   // ⚖️ los modelos de Jianyang: la memoria aprueba más
function anonimoCh() { return tecCh(84); }                           // los de aldea, sin desventaja (y vienen más)
function palacioCh() { return tecCh(86); }                           // el tercer nivel
function modoAbierto(k) { const M = MODOS_CH[k]; return !!M && tecCh(M.tec); }
/* ZHU XI vale para los que EMPIEZAN a leer con él: el candidato que ya estudiaba para entender cuando llegó sigue con lo de
   antes (c.zx se anota al elegir; el que todavía espera, se mide con lo de hoy) */
function conZhu(c) { return c && c.m ? !!c.zx : S.zhuxi === 2; }
function durModo(k, zx = S.zhuxi === 2) {
  if (k === 'entender' && zx) return durModo('memoria', false);   // ZHU XI: leer despacio no tarda más que recitar
  return MODOS_CH[k].dur * (k === 'memoria' ? (impresosCh() ? 0.7 : 1) * (modelosCh() ? 0.85 : 1) : 1);
}
function notaCh(c, k) {   // con cuánto llega al examen el candidato c si se prepara de la manera k
  if (k === 'entender' && conZhu(c)) return Math.max(notaSinZhu(c, 'entender'), notaSinZhu(c, 'memoria'));   // ZHU XI: «el que entiende aprueba igual»
  return notaSinZhu(c, k);
}
function notaSinZhu(c, k) { return MODOS_CH[k].nota + (k === 'memoria' && modelosCh() ? 0.1 : 0) + (k === 'entender' ? ACADEMIA_NOTA_CH * nivelTec(85) : 0) + c.t - (c.o === 'a' && !anonimoCh() ? PENA_ALDEA_CH : 0); }
function nivelCh(c, k) { const n = notaCh(c, k) + 1e-9; return n >= U_CAPITAL_CH ? 2 : n >= U_PREFECTURA_CH ? 1 : 0; }   // 2: aprueba la capital · 1: solo la prefectura · 0: reprueba
function examenEn() { return Math.max(0, EXAMEN_CADA - (S.examenT || 0)); }   // segundos que faltan para el próximo examen
function llegaCh(c, k) { return (1 - Math.max(0, c.p || 0)) * durModo(k, conZhu(c)) <= examenEn() + 0.01; }   // ¿estaría listo para el próximo?
function candidatosCh() { return S.candidatosCh || []; }
function candidatosEsperan() { return candidatosCh().filter(c => !c.m).length; }
function listosCh() { return candidatosCh().filter(c => c.m && c.p >= 1).length; }
function cupoCandidatos() { if (!prefecturaCh()) return 0; return CUPO_BASE_CH + nivelTec(81) + (anonimoCh() ? 2 : 0) + Math.min(3, Math.floor((S.maestrosAldea || 0) / 4)); }   // uno más por etapa; el examen anónimo y las escuelas de aldea traen más
function aldeaAtiende() { return S.era === 15 ? (S.aldeaAtiende || 0) : 0; }   // los aprendices a medias que atienden las escuelas de aldea (muidAtiende)
function examenEnCurso() { return S.era === 15 && (S.salaT || 0) > 0; }       // la sala llena (para el 3D: los candidatos en sus celdas)
function gobiernoBono() { return S.era === 15 ? 1 + Math.min(GOB_TOPE_CH, S.gobiernoCh || 0) : 1; }   // los funcionarios gobiernan: sostienen escuelas y la ciudad aprende más (el que entendió, el triple que el que memorizó; tope +50 %)
/* LO QUE MANDAN A CASA (🏺 por segundo): el sueldo de cada funcionario según cómo estudió, y lo que la aldea le paga al de
   los asuntos que reprobó; el renombre lo sube un poco (SUELDO_REP_CH por estrella) y, con la época ganada, descansa */
function sueldoCh() {
  if (S.era !== 15) return 0;
  const f = S.funcCh || {}, a = S.aldeaCh || {};
  let s = 0; for (const k in MODOS_CH) s += (f[k] || 0) * MODOS_CH[k].sue + (a[k] || 0) * (MODOS_CH[k].sueAldea || 0);
  return s * (1 + SUELDO_REP_CH * S.rep) * (S.ganadoCh ? 0.3 : 1);
}
function porEstacionCh(sue) { return Math.round(sue * (1 + SUELDO_REP_CH * S.rep) * EXAMEN_CADA); }   // un sueldo, contado por estación (lo que ve el jugador)
function relojCh(s) { s = Math.ceil(s); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }
/* LO RAZONABLE para cada uno (el atajo del modal, el bot y la ausencia), según su talento: para entender si así aprueba la
   capital (aunque tenga que esperar al examen siguiente: lo que manda a casa lo vale); si no, de memoria si así la aprueba;
   y si igual va a reprobar, los asuntos si hay sala de Hu Yuan (la aldea le paga) o de memoria. Con Zhu Xi, para entender
   a todos: tarda lo mismo y aprueba igual (balance-epoca15.md) */
function mejorModo(c) {
  if (S.zhuxi === 2 && modoAbierto('entender')) return 'entender';   // ZHU XI: estudiar para entender rinde como memorizar (tarda lo mismo y aprueba igual): a todos, para entender
  if (modoAbierto('entender') && nivelCh(c, 'entender') === 2) return 'entender';
  if (nivelCh(c, 'memoria') === 2) return 'memoria';
  if (modoAbierto('asuntos')) return 'asuntos';
  return 'memoria';
}
function entraCandidato(silencioso) { // un candidato llega a la escuela de la prefectura: espera que elijas cómo se prepara
  const k = S.candSigCh = (S.candSigCh || 0) + 1;
  const aldea = anonimoCh() ? k % 3 !== 1 : k % 3 === 0;   // con el examen anónimo, dos de cada tres vienen de una aldea
  S.candidatosCh = S.candidatosCh || [];
  let i = (k * 5) % CANDIDATOS_CH.length;                  // el nombre de su número de llegada; si ya hay uno con ese nombre (el que reprobó y se
  for (let r = 0; r < CANDIDATOS_CH.length && S.candidatosCh.some(o => o.n === CANDIDATOS_CH[i]); r++) i = (i + 1) % CANDIDATOS_CH.length;   // vuelve a presentar), el siguiente libre
  const c = { n: CANDIDATOS_CH[i], k, o: aldea ? 'a' : 'c', t: TALENTOS_CH[k % TALENTOS_CH.length], m: null, p: 0 };
  S.candidatosCh.push(c);
  if (silencioso) { c.m = mejorModo(c); c.zx = S.zhuxi === 2; return; }   // mientras no estabas, el maestro de la prefectura lo prepara como lo harías tú (la ausencia no castiga)
  fx.pops.push({ x: PREFECTURA_CH.x, y: PREFECTURA_CH.y - 0.6, txt: `🖌️ llega ${c.n}${aldea ? ' · de una aldea' : ''}`, born: performance.now() });
  if (!S.vioCandidato) { S.vioCandidato = true; toast(`🖌️ <b>Llega ${c.n}, un candidato.</b> Viene a la escuela de la prefectura a prepararse para el examen, que llega cada tanto: el que lo aprueba gobierna. <b>Elige cómo se prepara</b> (toca la escuela de la prefectura). Mientras no lo elijas, espera.`, 14000); }
}
function elegirModo(i, k) { // EL GESTO: cómo se prepara este candidato (una vez elegido, estudia así hasta el examen)
  const c = candidatosCh()[i];
  if (S.era !== 15 || !c || c.m || !modoAbierto(k)) return false;
  c.m = k; c.p = 0; c.zx = S.zhuxi === 2; S.preparadosCh = (S.preparadosCh || 0) + 1;
  sfx.tap();
  if (k === 'memoria' && !S.vioMemoria) { S.vioMemoria = true; toast(`📜 <b>De memoria.</b> ${c.n} recita los clásicos y sus comentarios hasta saberlos de corrido: se prepara rápido y el examen premia eso. Lo que no aprende es a gobernar: el que aprueba así manda poco a casa, deja poco renombre y gobierna como recita. Al flojo, esto: así al menos aprueba.`, 12000); }
  if (k === 'asuntos' && !S.vioAsuntos) { S.vioAsuntos = true; toast(`🧭 <b>La sala de los asuntos.</b> ${c.n} estudia con Hu Yuan el agua de los canales, la aritmética y la defensa. El examen pide los clásicos, así que aprueba menos; pero lo que sabe sirve siempre: si aprueba, sus obras mandan mucho a casa, y si reprueba, la aldea le paga por medir sus campos.`, 14000); }
  if (k === 'entender' && !S.vioEntender) { S.vioEntender = true; toast(`⛰️ <b>Para entender.</b> ${c.n} va a la otra sala de Hu Yuan, la de los clásicos, a preguntar qué quieren decir y a conversar con el maestro. ${S.zhuxi === 2 ? 'Con Zhu Xi, no tarda más que memorizar y aprueba igual.' : 'Tarda más que memorizar, y aprueba menos: el flojo no llega a la capital.'} Pero el que aprueba así gobierna mejor: manda a casa más del triple, deja más renombre y la ciudad aprende más con él. Al talentoso, esto.`, 14000); }
  renderHUD(); guardar();
  return true;
}
function prepararCandidatos() { // el atajo: a cada uno lo suyo (lo razonable de mejorModo), de una vez
  let n = 0;
  candidatosCh().forEach((c, i) => { if (!c.m && elegirModo(i, mejorModo(c))) n++; });
  return n;
}
function avisoExamen() { // medio minuto antes: el aviso (en la historia se pegaba en la puerta de la prefectura)
  const L = listosCh(), E = candidatosEsperan(), N = candidatosCh().length - L - E;
  sfx.campana();
  fx.pops.push({ x: ANONIMO_CH.x, y: ANONIMO_CH.y - 0.8, txt: `📜 el examen en ${EXAMEN_AVISO} s`, born: performance.now() });
  toast(`📜 <b>En medio minuto, el examen${palacioCh() ? ', con el de palacio' : ''}.</b> Se presentan los que están listos: <b>${L}</b>.${N ? ` Todavía estudian ${N}: irán al próximo.` : ''}${E ? ` <b>${E === 1 ? 'Uno espera' : E + ' esperan'}</b> que elijas cómo se prepara${E === 1 ? '' : 'n'}.` : ''}`, 9000);
}
function examenCh(silencioso) { // EL EXAMEN: la sala llena; se presentan los listos y salen funcionarios o maestros de aldea
  const sientan = candidatosCh().filter(c => c.m && c.p >= 1);
  S.examenesCh = (S.examenesCh || 0) + 1; S.salaT = EXAMEN_SALA;
  if (!sientan.length) { if (!silencioso && candidatosCh().length) toast('📜 <b>El examen.</b> Nadie de tu escuela estaba listo: la sala se llena con los de otras prefecturas. Los tuyos siguen estudiando para el próximo.', 9000); return; }
  S.candidatosCh = candidatosCh().filter(c => !sientan.includes(c));
  const fun = [], mae = []; let fama = 0, at = 0;
  S.funcCh = S.funcCh || {}; S.aldeaCh = S.aldeaCh || {};
  const sue0 = sueldoCh();
  for (const c of sientan) {
    const M = MODOS_CH[c.m], niv = nivelCh(c, c.m);
    if (niv === 2) {                                                           // aprueba la capital: funcionario
      fun.push(c); S.funcionarios = (S.funcionarios || 0) + 1; S.funcCh[c.m] = (S.funcCh[c.m] || 0) + 1;
      fama += M.rep + (palacioCh() ? REP_PALACIO_CH : 0); S.gobiernoCh = (S.gobiernoCh || 0) + M.gob;
    } else {                                                                   // reprueba: enseña en una escuela de aldea
      const a = M.atiende + (niv === 1 ? 1 : 0) + (c.m === 'entender' && S.zhuxi === 2 ? ZHUXI_ATIENDE_CH : 0);
      mae.push(c); at += a; S.maestrosAldea = (S.maestrosAldea || 0) + 1; S.aldeaAtiende = (S.aldeaAtiende || 0) + a; S.aldeaCh[c.m] = (S.aldeaCh[c.m] || 0) + 1;   // el de los asuntos, además, mide los campos de la aldea (sueAldea, en sueldoCh)
    }
  }
  const rep0 = S.rep;
  S.famaExCh = (S.famaExCh || 0) + fama;
  while (S.famaExCh >= 1 - 1e-9) { S.famaExCh -= 1; S.rep++; }                // el renombre se junta de a fracciones
  const pre = Math.round((sueldoCh() - sue0) * EXAMEN_CADA);                   // lo que suben los envíos a casa, por estación (el sueldo corre en avanzarCandidatosCh)
  if (silencioso) return;
  sfx.examen(); jubilo();
  fx.anillos.push({ born: performance.now(), x: ANONIMO_CH.x, y: ANONIMO_CH.y });
  fx.pops.push({ x: ANONIMO_CH.x, y: ANONIMO_CH.y - 0.9, txt: `📜 ${fun.length} ${fun.length === 1 ? 'aprueba' : 'aprueban'} · ${mae.length} a enseñar`, born: performance.now() });
  if (pre > 0) fx.pops.push({ x: PALACIO_CH.x, y: PALACIO_CH.y - 0.6, txt: `+${fmt(pre)} ${monIco()} por estación${S.rep > rep0 ? ` · ⭐ +${S.rep - rep0}` : ''}`, born: performance.now() + 400 });
  const nombres = L => L.slice(0, 3).map(c => `${c.n} (${MODOS_CH[c.m].n.toLowerCase()})`).join(', ') + (L.length > 3 ? ` y ${L.length - 3} más` : '');
  if (!S.vioExamenCh) {
    S.vioExamenCh = true;
    toast(`📜 <b>El examen.</b> La sala se llena: cada candidato en su celda, con su pincel, su tinta y la comida para los días que dura. En la historia se rendía cada tres años: primero el de la prefectura y, el que lo aprobaba, el de la capital. ${fun.length ? `Aprueba${fun.length === 1 ? '' : 'n'} la capital: <b>${nombres(fun)}</b>. Ya ${fun.length === 1 ? 'es funcionario' : 'son funcionarios'}: renombre, y desde hoy mandan a casa +${fmt(pre)} ${monIco()} por estación.` : 'Esta vez nadie aprueba la capital.'}`, 16000);
    setTimeout(() => toast('⚖️ <b>Li Qingzhao mira la lista desde la puerta.</b> Lee los clásicos mejor que muchos candidatos, y escribe los mejores poemas de Kaifeng, pero no puede presentarse: el examen es solo para hombres. Aprendió en casa, con los libros de su padre.', 14000), 9000);
  } else toast(`📜 <b>El examen de la prefectura${palacioCh() ? ' y el de palacio' : ''}.</b> ${fun.length ? `${fun.length === 1 ? 'Aprueba' : 'Aprueban'} <b>${nombres(fun)}</b>: mandan a casa +${fmt(pre)} ${monIco()} por estación${S.rep > rep0 ? `, ⭐ +${S.rep - rep0}` : ''}.` : 'Nadie aprueba la capital.'}${mae.length ? ` ${mae.length === 1 ? 'Reprueba uno, que va' : `Reprueban ${mae.length}, que van`} a enseñar a ${mae.length === 1 ? 'su aldea' : 'sus aldeas'}.` : ''}`, 10000);
  if (mae.length && !S.vioAldea) { S.vioAldea = true; setTimeout(() => toast(`🏫 <b>Los que reprueban enseñan.</b> ${mae[0].n} vuelve a su aldea y abre una escuela: atiende a los aprendices que estaban a medias, y la aldea manda más candidatos la próxima vez. Miles hicieron eso: los que no aprobaban prepararon a la generación siguiente. Nadie pierde.`, 14000), 4000); }
  if (fun.length && palacioCh() && !S.vioPalacioCh) { S.vioPalacioCh = true; setTimeout(() => toast(`🐉 <b>El examen de palacio.</b> Los que aprobaron la capital escriben ante el emperador un ensayo sobre cómo gobernar. Desde 1057 no se reprueba a nadie: el emperador ordena la lista, se cuelga en la puerta y la ciudad sale a leerla. Figurar en ella da más renombre.`, 14000), 6000); }
  if (fun.some(c => c.m === 'memoria') && modelosCh() && !S.vioModelos) { S.vioModelos = true; toast('⚖️ <b>Los modelos de Jianyang.</b> Algunos aprobaron recitando ensayos de otros, comprados en el mercado del templo: el examen no distingue al que entiende del que se lo sabe de memoria. La corte prohibió esos libros una y otra vez.', 13000); }
  renderHUD(); guardar();
}
function avanzarCandidatosCh(dt, silencioso) { // los relojes del gesto: llegan candidatos, estudian, y el examen llega cada tanto
  if (!prefecturaCh()) return;
  S.pre += dt * sueldoCh();                                                     // lo que mandan a casa los funcionarios (y la aldea al agrimensor), cada segundo
  if (candidatosCh().length < cupoCandidatos()) { S.candT = (S.candT || 0) + dt; if (S.candT >= CAND_CADA) { S.candT = 0; entraCandidato(silencioso); } }
  for (const c of candidatosCh()) {
    if (c.m && c.p < 1) c.p = Math.min(1, c.p + dt / durModo(c.m, !!c.zx));
    else if (!c.m && (c.w = (c.w || 0) + dt) >= ESPERA_CH) {   // LA ESCUELA POR DEFECTO: nadie eligió, y el maestro de la prefectura lo prepara como se hacía, de memoria
      c.m = 'memoria'; c.p = 0; c.zx = S.zhuxi === 2; S.porDefectoCh = (S.porDefectoCh || 0) + 1;
      if (!silencioso && !S.vioDefectoCh) { S.vioDefectoCh = true; toast(`📜 <b>Nadie eligió por ${c.n}</b>, y el maestro de la prefectura lo prepara como siempre: de memoria. Es lo que hacían casi todas las escuelas: preparar para el examen. Para que estudie de otra manera, elige tú (toca la escuela de la prefectura).`, 13000); }
    }
  }
  if (S.salaT > 0) S.salaT = Math.max(0, S.salaT - dt);
  const antes = examenEn();
  S.examenT = (S.examenT || 0) + dt;
  if (!silencioso && antes > EXAMEN_AVISO && examenEn() <= EXAMEN_AVISO) avisoExamen();
  if (S.examenT >= EXAMEN_CADA) { S.examenT -= EXAMEN_CADA; examenCh(silencioso); }
}

/* ============================================================
   FLORENCIA (era16-plan): EL GESTO, EL RETABLO (etapa 1b).
   Con la bottega (94) llegan APRENDICES cuando hay lugar y ENCARGOS de la ciudad, de a uno (sus datos, en 09l-florencia:
   PELDANOS_FL, PARTES_FL, ENCARGOS_FL). Cada aprendiz tiene SU PELDAÑO (moler, preparar, dibujar, ropaje, figura) y cada
   parte del retablo pide el suyo. El jugador reparte cada parte que espera (el modal táctil #retablo de jugar.html; su
   atajo, «a cada uno lo suyo», hace lo razonable de una vez):
   - A SU NIVEL (o más abajo): sale bien y a tiempo; el aprendiz crece poco (un cuarto de peldaño).
   - UN PELDAÑO ARRIBA, «AL BORDE»: tarda más y el maestro retoca (mientras dure, lo suyo avanza más lento: tiene un solo
     par de manos), y el aprendiz SUBE un peldaño. Así se enseña: en el borde de lo que el otro ya puede.
   - DOS PELDAÑOS ARRIBA: se rehace. Se pierde el tiempo y un poco de pigmento, y la parte vuelve a esperar.
   - AL MAESTRO: seguro y rápido, nadie crece; pero pinta una parte a la vez.
   ⚖️ EL CONTRATO pide «de mano del maestro» la figura principal (Baxandall). Cumplido, el encargo paga entero y deja
   renombre; roto, el cliente paga la mitad y la ciudad lo comenta: el próximo encargo tarda el doble en llegar. Dos castigos
   a la vez, para que la elección sea real: la mixta (el maestro en lo que pide el contrato, el borde donde se puede) les
   gana a «todo al maestro» (nadie crece) y a «todo al borde» (contratos rotos).
   LOS QUE LLEGAN ARRIBA ABREN SU PROPIO TALLER: el aprendiz que llega a pintar figuras termina el encargo y se va a la
   ciudad con su taller (Verrocchio → Leonardo). Cada taller manda lo suyo a la bottega cada
   segundo (`sueldoFl`), atiende aprendices que estaban a medias (`talleresAtienden`) y la ciudad aprende más
   (`tallerBono`, con tope). Rima con China: nadie se pierde, el oficio se multiplica.
   EL MOMENTO: la primera vez que un aprendiz al borde pinta el ángel, lo pinta mejor que el maestro (el ángel de Leonardo
   en el Bautismo de Verrocchio, hacia 1475; la tarjeta dice que lo de Verrocchio dejando el color es leyenda de Vasari).
   VITTORINO (la regla que transforma): la bottega también enseña letras y juego, y el borde se arriesga menos: dos peldaños
   arriba sale la mitad de las veces (tarda un poco más, y si sale el aprendiz sube los dos; si no, se rehace); al borde se
   tarda menos, los retoques pesan la mitad y el que pinta a su nivel crece el doble (un aprendiz entero aprende también de
   lo que ya sabe). Antes salía siempre, y saltar dos peldaños pasaba a ser lo mejor: desarmaba la lección del borde
   (jugando como Luis, 2026-10-20). Lo razonable sigue siendo un peldaño; los dos, una apuesta del jugador.
   EL PIGMENTO: cada retablo entregado gasta uno (el azul de ultramar); sin él se pinta con azurita y el cliente paga menos.
   Si nadie elige en ESPERA_FL segundos, la toma un aprendiz que ya la sabe hacer (`defectoFl`; la figura, el maestro); si en el doble
   nadie puede, el maestro, si tiene las manos libres (el juego idle no se traba).
   ⚖️ Las niñas no entraban a ninguna bottega: Plautilla Nelli lo dice con el primer aprendiz. Cifras PROVISIONALES: el
   balance es la etapa 2 (docs/balance-epoca16.md, cuando exista).
   ============================================================ */
const ENCARGO_PAUSA_FL = 12, APRENDIZ_CADA_FL = 14, CUPO_BASE_FL = 3, ESPERA_FL = 30;   // la pausa entre un encargo y el siguiente; un aprendiz nuevo cada 14 s si hay lugar; los que caben de entrada; lo que espera una parte sin que nadie elija
const BORDE_DUR_FL = 1.5, BORDE_VIT_FL = 1.25, BORDE2_VIT_FL = 1.6, DOS_DUR_FL = 1.7, MAESTRO_DUR_FL = 0.8, RETOQUE_FL = 0.35, XP_NIVEL_FL = 0.25;   // cuánto tarda cada manera (en veces de la parte a su nivel); cuánto frena al maestro cada parte al borde; lo que crece el que pinta a su nivel
const PAGO_BASE_FL = 2200, ROTO_PAGA_FL = 0.5, ROTO_PAUSA_FL = 2, AZURITA_FL = 0.7, REP_ENC_FL = 0.5, REP_ANGEL_FL = 1, ABACO_PAGA_FL = 1.3;
const TALLER_SUE_FL = 12, TALLER_BONO_FL = 0.05, TALLER_TOPE_FL = 0.5, TALLER_ATIENDE_FL = 3;   // lo de cada taller abierto: 🏺 por segundo, lo que la ciudad aprende de más (tope +50 %) y los aprendices a medias que atiende
function tecFl(i) { return S.era === 16 && S.tecs[i] && S.tecs[i].fase === 'meseta'; }
function bottegaFl() { return tecFl(94); }                           // abre el retablo (los aprendices y los encargos)
function abacoFl() { return tecFl(95); }                             // los encargos pagan más: la bottega lleva sus cuentas
const gnFl = P => { const pl = /^(Los|Las) /.test(P.n), f = /^(La|Las) /.test(P.n); return { pl, lo: pl ? (f ? 'las' : 'los') : (f ? 'la' : 'lo'), v: (sg, pls) => pl ? pls : sg }; }; // concordancia con el nombre de la parte: «Los ropajes no salieron… pintarlos»
function perspectivaFl() { return tecFl(96); }                       // el dibujo con reglas: el paisaje, más rápido y sin retoque
function academiaFl() { return tecFl(98); }                          // los talleres rinden más, y los aprendices llegan sabiendo dibujar un poco
function aprendicesFl() { return S.aprendicesFl || []; }
function encargoFl() { return S.era === 16 ? S.encargoFl || null : null; }
function partesFl() { const e = encargoFl(); return e ? e.partes : []; }
function partesEsperan() { return partesFl().filter(p => p.quien == null && !p.lista).length; }
function retabloEnCurso() { return partesFl().some(p => p.quien != null && !p.lista); }   // para el 3D: alguien pinta en el patio
function talleresFl() { return S.era === 16 ? (S.talleresFl || 0) : 0; }
function tallerMult() { return academiaFl() ? 1.5 : 1; }
function tallerBono() { return S.era === 16 ? 1 + Math.min(TALLER_TOPE_FL, TALLER_BONO_FL * talleresFl() * tallerMult()) : 1; }
function talleresAtienden() { return S.era === 16 ? talleresFl() * TALLER_ATIENDE_FL : 0; }
function sueldoFl() { return S.era === 16 ? talleresFl() * TALLER_SUE_FL * tallerMult() * (1 + 0.01 * S.rep) * (S.ganadoFl ? 0.3 : 1) : 0; }   // lo que mandan los talleres de los que se fueron; con la época ganada, descansa
function cupoAprendices() { return bottegaFl() ? CUPO_BASE_FL + nivelTec(94) : 0; }
function aprendizFl(q) { return q === 'm' ? null : aprendicesFl().find(a => a.k === q) || null; }
function ocupadoFl(q) { return partesFl().some(p => p.quien === q && !p.lista); }
function libresFl() { return aprendicesFl().filter(a => !ocupadoFl(a.k)); }
function brechaFl(parte, q) { const a = aprendizFl(q); return a ? PARTES_FL[parte.k].dif - a.p : 0; }   // cuántos peldaños arriba de lo que sabe
function modoFl(parte, q) { // cómo saldría la parte si la pinta q: 'maestro' · 'nivel' · 'borde' · 'rehace'
  if (q === 'm') return 'maestro';
  const a = aprendizFl(q); if (!a) return 'rehace';
  const b = PARTES_FL[parte.k].dif - a.p;
  if (b <= 0) return 'nivel';
  if (b === 1 || (b === 2 && S.vittorino === 2)) return 'borde';   // VITTORINO: el aprendiz entero aguanta un peldaño más
  return 'rehace';
}
function durParteFl(parte, modo, brecha = 1) {
  const P = PARTES_FL[parte.k];
  let d = P.dur * (modo === 'maestro' ? MAESTRO_DUR_FL : modo === 'borde' ? (S.vittorino === 2 ? (brecha >= 2 ? BORDE2_VIT_FL : BORDE_VIT_FL) : BORDE_DUR_FL) : modo === 'rehace' ? DOS_DUR_FL : 1);   // VITTORINO: el aprendiz entero aguanta mejor lo difícil: al borde tarda menos, y dos peldaños arriba sale
  if (P.dif === 2 && perspectivaFl()) d *= 0.75;                     // LA PERSPECTIVA: el dibujo se enseña con reglas
  return d;
}
/* LA TABLA PRIMERO (jugando como Luis, 2026-10-20: todo se pintaba a la vez, y la figura avanzaba sobre una tabla sin yeso). En la
   bottega, como en Cennini, la tabla se enyesa y se raspa antes que nada: las demás partes pueden tener quién las pinte, pero
   esperan (y no le piden retoques al maestro) hasta que la tabla esté lista. Y se elige primero quién enyesa: si no, el maestro
   (o los aprendices) podían quedar esperando la tabla con las manos tomadas, y la tabla sin nadie (el encargo trabado) */
function esperaTablaFl(p) { return p.k !== 'tabla' && partesFl().some(x => x.k === 'tabla' && !x.lista); }
function puedeAsignarFl(p) { return p.k === 'tabla' || !partesFl().some(x => x.k === 'tabla' && x.quien == null && !x.lista); }
function retocaFl(p) { return p.quien != null && p.quien !== 'm' && !p.lista && !esperaTablaFl(p) && p.modo === 'borde' && !(PARTES_FL[p.k].dif === 2 && perspectivaFl()); }
function manosMaestroFl() { // EL MAESTRO TIENE UN SOLO PAR DE MANOS: cada parte al borde le pide retoques, y lo suyo avanza más lento
  const n = partesFl().filter(retocaFl).length;
  return 1 / (1 + n * RETOQUE_FL * (S.vittorino === 2 ? 0.5 : 1));
}
function pagoEncargoFl(E, ok, ultramar) { return Math.round(PAGO_BASE_FL * E.paga * (abacoFl() ? ABACO_PAGA_FL : 1) * (1 + 0.01 * S.rep) * (ultramar ? 1 : AZURITA_FL) * (ok ? 1 : ROTO_PAGA_FL)); }
/* LO RAZONABLE para cada parte (el atajo del modal, el bot y la ausencia): la que pide el contrato, al maestro (o espera a
   que tenga las manos libres); las demás, a un aprendiz libre al borde si lo hay (el que crece), y si no, a uno a su nivel (el
   de más arriba, para guardar a los de abajo para el borde); si nadie puede sin rehacer, al maestro, cuando la del contrato
   ya está en sus manos o lista */
function mejorQuienFl(parte) {
  if (esContratoFl(parte)) return ocupadoFl('m') ? null : 'm';
  const a = aprendizParaFl(parte);
  if (a != null) return a;
  const fig = partesFl().find(esContratoFl);
  if (!ocupadoFl('m') && (!fig || fig.lista || fig.quien === 'm')) return 'm';
  return null;
}
/* LO QUE NADIE ELIGE (del docente 3, 2026-10-20): antes, a los 30 s el maestro tomaba cualquier parte, también la tabla y el oro,
   con aprendices libres de ese nivel mirando: lo contrario de la bottega de Cennini, donde los aprendices hacían el trabajo de
   base y el maestro la figura. Ahora, lo de siempre: la figura del contrato, el maestro; lo demás, el aprendiz libre que ya sabe
   hacerla (a su nivel: sale bien y crece poco; llevar a alguien al borde es la decisión del jugador). Si en un minuto nadie
   puede, el maestro, para que el encargo no se trabe. */
function defectoFl(parte, yaEsTarde) {
  const mLibre = !ocupadoFl('m');
  if (esContratoFl(parte)) return mLibre ? 'm' : null;
  const a = libresFl().filter(x => modoFl(parte, x.k) === 'nivel').sort((x, y) => x.p - y.p)[0];   // el que la sabe justo: los de más arriba quedan para lo difícil
  if (a) return a.k;
  return yaEsTarde && mLibre ? 'm' : null;
}
function esContratoFl(parte) { return !!(parte && PARTES_FL[parte.k] && PARTES_FL[parte.k].contrato); }
function aprendizParaFl(parte) { // el aprendiz libre que mejor la pinta: al borde (el de más arriba que puede), si no a su nivel; nunca el maestro (el atajo y el bot)
  const libres = libresFl();   // al borde, un peldaño (los dos de Vittorino son una apuesta: la elige el jugador); si no, a su nivel el que la sabe justo
  const borde = libres.filter(a => modoFl(parte, a.k) === 'borde' && brechaFl(parte, a.k) === 1).sort((x, y) => y.p - x.p)[0];
  if (borde) return borde.k;
  const nivel = libres.filter(a => modoFl(parte, a.k) === 'nivel').sort((x, y) => x.p - y.p)[0];   // el más bajo que la sabe: antes el atajo ponía a los avanzados a enyesar (jugando como Luis)
  return nivel ? nivel.k : null;
}
function entraAprendizFl(silencioso) { // un aprendiz llega a la bottega, hacia los doce años
  const k = S.aprSigFl = (S.aprSigFl || 0) + 1;
  S.aprendicesFl = S.aprendicesFl || [];
  let i = (k * 7) % APRENDICES_FL.length;
  for (let r = 0; r < APRENDICES_FL.length && S.aprendicesFl.some(o => o.n === APRENDICES_FL[i]); r++) i = (i + 1) % APRENDICES_FL.length;
  const a = { n: APRENDICES_FL[i], k, p: academiaFl() ? 1 : 0, xp: 0 };
  S.aprendicesFl.push(a);
  if (silencioso) return;
  fx.pops.push({ x: ANCLA_BOTTEGA_FL.x, y: ANCLA_BOTTEGA_FL.y - 0.6, txt: `🥣 llega ${a.n}, aprendiz`, born: performance.now() });
  if (!S.vioAprendiz) {
    S.vioAprendiz = true;
    toast(`🥣 <b>Llega ${a.n}, un aprendiz.</b> Tiene doce años y va a vivir en la casa del maestro. Empieza moliendo colores; si aprende, pasará a preparar tablas, a dibujar, a pintar los ropajes y un día una figura. Cada uno tiene <b>su peldaño</b>.`, 13000);
    setTimeout(() => toast('⚖️ <b>Plautilla Nelli mira desde la puerta.</b> A las niñas no las recibía ninguna bottega. Ella aprendió sola, copiando dibujos en su convento de Santa Catalina, y armó un taller de monjas: su Última Cena mide casi siete metros. Nació medio siglo después de este taller (1524-1588) y fue la primera pintora conocida de Florencia.', 14000), 8000);
  }
}
function nuevoEncargoFl(silencioso) { // llega un encargo de la ciudad, con sus partes
  const E = ENCARGOS_FL[(S.encSigFl || 0) % ENCARGOS_FL.length];
  S.encSigFl = (S.encSigFl || 0) + 1;
  S.encargoFl = { k: E.k, n: S.encSigFl, partes: E.partes.map(k => ({ k, quien: null, modo: null, t: 0, w: 0, lista: false, por: null })) };
  if (silencioso) { repartirFl(true); return; }
  sfx.visita();
  fx.pops.push({ x: ANCLA_BOTTEGA_FL.x, y: ANCLA_BOTTEGA_FL.y - 0.8, txt: `${E.ic} ${E.n}: ${E.que}`, born: performance.now() });
  if (!S.vioEncargo) { S.vioEncargo = true; toast(`${E.ic} <b>El primer encargo: ${E.n.charAt(0).toLowerCase() + E.n.slice(1)}.</b> ${E.pl ? 'Quieren' : 'Quiere'} ${E.que}. Un retablo tiene partes, y cada parte pide su peldaño: <b>reparte quién pinta cada una</b> (toca la bottega). El contrato pide la figura principal de mano del maestro.`, 15000); }
  else toast(`${E.ic} <b>Un encargo nuevo:</b> ${E.n.charAt(0).toLowerCase() + E.n.slice(1)} ${E.pl ? 'quieren' : 'quiere'} ${E.que}.`, 8000);
}
function asignarParteFl(i, q, silencioso = false) { // EL GESTO: quién pinta esta parte
  const p = partesFl()[i];
  if (S.era !== 16 || !p || p.lista || p.quien != null || !puedeAsignarFl(p) || ocupadoFl(q) || (q !== 'm' && !aprendizFl(q))) return false;
  p.quien = q; p.modo = modoFl(p, q); p.brecha = p.modo === 'borde' ? brechaFl(p, q) : 0; p.t = 0; p.dur = durParteFl(p, p.modo, p.brecha);
  if (silencioso) return true;
  sfx.pincel();
  const a = aprendizFl(q), P = PARTES_FL[p.k];
  if (p.modo === 'borde' && !S.vioBorde) { S.vioBorde = true; toast(`🪜 <b>Al borde.</b> ${a.n} pinta ${P.n.toLowerCase()}, un peldaño más arriba de lo que ya sabe: va a tardar más, y el maestro tendrá que retocarlo (mientras tanto, lo suyo avanza más lento). Pero cuando termine, ${a.n} habrá subido un peldaño. Así se enseña: en el borde de lo que el otro ya puede.`, 15000); }
  else if (p.modo === 'rehace' && !S.vioRehace) { S.vioRehace = true; toast(`⚠️ <b>Demasiado arriba.</b> ${P.n} ${gnFl(P).v('pide', 'piden')} dos peldaños más de lo que ${a.n} sabe: ${gnFl(P).lo} va a intentar, pero ${gnFl(P).v('no va a salir', 'no van a salir')}, y habrá que raspar${gnFl(P).lo} y empezar de nuevo.`, 12000); }
  else if (p.modo === 'maestro' && P.contrato && !S.vioContrato) { S.vioContrato = true; toast(`✍️ <b>De su mano.</b> El maestro pinta ${P.n.toLowerCase()}, como pide el contrato: los clientes de Florencia pagan cada vez más por la mano del maestro, y lo escriben. Es seguro y rápido, pero el maestro tiene un solo par de manos.`, 13000); }
  renderHUD(); guardar();
  return true;
}
function repartirFl(silencioso = false) { // el atajo: a cada parte lo suyo (lo razonable de mejorQuienFl), de una vez
  let n = 0;
  const orden = partesFl().map((p, i) => ({ p, i })).filter(x => x.p.quien == null && !x.p.lista).sort((a, b) => (a.p.k === 'tabla' ? -1 : 0) - (b.p.k === 'tabla' ? -1 : 0) || PARTES_FL[b.p.k].dif - PARTES_FL[a.p.k].dif);   // la tabla primero; después, lo difícil
  for (const { p, i } of orden) { const q = mejorQuienFl(p); if (q != null && asignarParteFl(i, q, silencioso)) n++; }
  return n;
}
function terminarParteFl(p, silencioso) { // una parte termina: sale, o se rehace
  const a = aprendizFl(p.quien), P = PARTES_FL[p.k];
  if (p.modo === 'borde' && (p.brecha || 1) >= 2 && Math.random() < 0.5) p.modo = 'rehace';   // VITTORINO: dos arriba sale la mitad de las veces
  if (p.modo === 'rehace') {                                                   // no salió: se raspa y vuelve a esperar
    S.rehechosFl = (S.rehechosFl || 0) + 1;
    if ((S.mats.pigmento || 0) > 0) S.mats.pigmento--;
    p.quien = null; p.modo = null; p.t = 0; p.w = 0;
    if (!silencioso) { fx.pops.push({ x: ANCLA_BOTTEGA_FL.x, y: ANCLA_BOTTEGA_FL.y - 0.5, txt: `✗ ${P.n.toLowerCase()}: ${gnFl(P).v('se rehace', 'se rehacen')}`, born: performance.now() }); { const G = gnFl(P); toast(`✗ <b>${P.n} ${G.v('no salió', 'no salieron')}.</b> ${a ? a.n : 'El aprendiz'} no llegaba: ${G.v('se raspa', 'se raspan')} y hay que pintar${G.lo} de nuevo (se fue un poco de pigmento). Elige otra vez quién ${G.lo} pinta.`, 9000); } }
    return;
  }
  p.lista = true; p.por = p.quien;
  if (a) {
    if (p.modo === 'borde') {                                                  // al borde: sube un peldaño
      const antes = a.p; a.p = Math.min(4, a.p + Math.max(1, p.brecha || 1)); a.xp = 0; S.alBordeFl = (S.alBordeFl || 0) + 1;   // VITTORINO: dos peldaños arriba, sube los dos
      if (!silencioso) fx.pops.push({ x: ANCLA_BOTTEGA_FL.x, y: ANCLA_BOTTEGA_FL.y - 0.7, txt: `🪜 ${a.n}: ${PELDANOS_FL[a.p].n.toLowerCase()}`, born: performance.now() });
      if (p.k === 'angel' && !S.vioAngel) {                                    // EL MOMENTO: el ángel del aprendiz
        S.vioAngel = true; S.famaEncFl = (S.famaEncFl || 0) + REP_ANGEL_FL;
        if (!silencioso) { jubilo(); fx.anillos.push({ born: performance.now(), x: ANCLA_BOTTEGA_FL.x, y: ANCLA_BOTTEGA_FL.y }); fx.pops.push({ x: ANCLA_BOTTEGA_FL.x, y: ANCLA_BOTTEGA_FL.y - 1.1, txt: `👼 el ángel de ${a.n}`, born: performance.now() }); toast(`👼 <b>${a.n} pinta el ángel, y le sale mejor que al maestro.</b> Así pasó en el Bautismo de Cristo de Verrocchio, hacia 1475: el ángel de la izquierda lo pintó un aprendiz, Leonardo. Vasari cuenta que Verrocchio no volvió a tocar los colores, avergonzado; es leyenda, pero el ángel está ahí, en los Uffizi. ⭐ La ciudad lo comenta.`, 17000, { solo: 9000 }); }   // en el 3D, lo que viene detrás (el pago, el taller, el renombre) espera 9 s
      }
      if (antes < 4 && a.p >= 4 && !silencioso) toast(`🖼️ <b>${a.n} ya pinta figuras.</b> Llegó arriba: cuando se entregue este encargo, abrirá su propio taller.`, 9000);
    } else if (p.modo === 'nivel') {                                           // a su nivel: crece poco
      a.xp = (a.xp || 0) + XP_NIVEL_FL * (P.dif === 2 && perspectivaFl() ? 2 : 1) * (S.vittorino === 2 ? 2 : 1);   // VITTORINO: letras y juego; el aprendiz entero crece también con lo que ya sabe
      if (a.xp >= 1 - 1e-9 && a.p < 4) { a.p++; a.xp = 0; if (!silencioso) fx.pops.push({ x: ANCLA_BOTTEGA_FL.x, y: ANCLA_BOTTEGA_FL.y - 0.7, txt: `🪜 ${a.n}: ${PELDANOS_FL[a.p].n.toLowerCase()}`, born: performance.now() }); }
    }
  } else S.maestroFl = (S.maestroFl || 0) + 1;
  if (partesFl().every(x => x.lista)) entregarEncargoFl(silencioso);
}
function entregarEncargoFl(silencioso) { // EL RETABLO ENTREGADO: paga el cliente, y los que llegaron arriba abren su taller
  const e = encargoFl(); if (!e) return;
  const E = ENCARGOS_FL.find(x => x.k === e.k), fig = e.partes.find(p => PARTES_FL[p.k].contrato);
  const ok = !fig || fig.por === 'm';
  const ultramar = (S.mats.pigmento || 0) > 0; if (ultramar) S.mats.pigmento--;
  const pago = pagoEncargoFl(E, ok, ultramar), rep0 = S.rep;
  S.pre += pago; S.encargosFl = (S.encargosFl || 0) + 1;
  if (ok) S.famaEncFl = (S.famaEncFl || 0) + REP_ENC_FL; else S.rotosFl = (S.rotosFl || 0) + 1;
  while ((S.famaEncFl || 0) >= 1 - 1e-9) { S.famaEncFl -= 1; S.rep++; }        // el renombre se junta de a fracciones
  const suben = aprendicesFl().filter(a => a.p >= 4);
  S.aprendicesFl = aprendicesFl().filter(a => a.p < 4);
  S.talleresFl = (S.talleresFl || 0) + suben.length;
  S.encargoFl = null; S.encT = ok ? 0 : -ENCARGO_PAUSA_FL * (ROTO_PAUSA_FL - 1);   // roto, la ciudad lo comenta: el próximo tarda el doble
  if (silencioso) return;
  sfx.retablo(); jubilo();
  fx.anillos.push({ born: performance.now(), x: ANCLA_BOTTEGA_FL.x, y: ANCLA_BOTTEGA_FL.y });
  fx.pops.push({ x: ANCLA_BOTTEGA_FL.x, y: ANCLA_BOTTEGA_FL.y - 0.9, txt: `${E.ic} +${fmt(pago)} ${monIco()}${S.rep > rep0 ? ` · ⭐ +${S.rep - rep0}` : ''}`, born: performance.now() });
  toast(ok ? `${E.ic} <b>${E.n} ${E.pl ? 'reciben' : 'recibe'} su retablo.</b> La figura es de mano del maestro, como pedía el contrato: pagan <b>${fmt(pago)} ${monIco()}</b>${ultramar ? '' : ' (con azurita en vez de ultramar, menos)'}${S.rep > rep0 ? ` y la ciudad lo comenta: ⭐ +${S.rep - rep0}` : ''}.`
    : `${E.ic} <b>${E.n} ${E.pl ? 'reciben su retablo, y protestan' : 'recibe su retablo, y protesta'}.</b> El contrato pedía la figura principal de mano del maestro, y no lo es: pagan la mitad (<b>${fmt(pago)} ${monIco()}</b>) y la ciudad lo comenta. El próximo encargo va a tardar más en llegar.`, 11000);
  if (!ok && !S.vioRoto) { S.vioRoto = true; setTimeout(() => toast('⚖️ <b>El contrato.</b> En la Florencia del siglo XV los clientes escribían cada vez más que la figura, o las caras, fueran «de su mano», la del maestro: pagaban por la destreza. Romperlo cuesta dos veces: la plata y la fama.', 12000), 5000); }
  if (!ultramar && !S.vioAzurita) { S.vioAzurita = true; setTimeout(() => toast('🎨 <b>Sin ultramar.</b> No quedaba pigmento en la bottega, y el manto se pintó con azurita, más barata y más verdosa: el cliente paga menos. El pigmento se compra en la botica del speziale.', 11000), 3000); }
  if (suben.length) setTimeout(() => {
    if (S.era !== 16) return;   // si en esos 2,5 s se cruzó de época, el taller ya no suena ni avisa en la siguiente
    sfx.taller();
    fx.anillos.push({ born: performance.now(), x: ANCLA_BOTTEGA_FL.x + 1, y: ANCLA_BOTTEGA_FL.y });
    if (!S.vioTaller) { S.vioTaller = true; toast(`🏪 <b>${suben[0].n} abre su propio taller.</b> Llegó a pintar figuras, y se va a la ciudad con su banco, sus colores y sus aprendices: así salió Leonardo del taller de Verrocchio. La bottega pierde sus mejores manos, y Florencia gana un taller: cada uno manda lo suyo, atiende a sus aprendices y la ciudad aprende más. Nadie se pierde: el oficio se multiplica.`, 17000); }
    else toast(`🏪 <b>${suben.map(a => a.n).join(' y ')} ${suben.length === 1 ? 'abre su taller' : 'abren sus talleres'}</b> en la ciudad: ya son ${S.talleresFl}.`, 8000);
    renderHUD(); guardar();
  }, 2500);
  renderHUD(); guardar();
}
function avanzarRetabloFl(dt, silencioso) { // los relojes del gesto: llegan aprendices y encargos, y cada parte se pinta
  if (!bottegaFl()) return;
  if (!silencioso && typeof refrescarRetablo === 'function') refrescarRetablo();
  S.pre += dt * sueldoFl();                                                     // lo que mandan los talleres que se abrieron, cada segundo
  // los primeros llegan casi enseguida (juego de los agentes: tras crear la bottega pasaban ~35 s sin nada que hacer en el patio)
  if (aprendicesFl().length < cupoAprendices()) { S.aprT = (S.aprT || 0) + dt; if (S.aprT >= (aprendicesFl().length ? APRENDIZ_CADA_FL : 3)) { S.aprT = 0; entraAprendizFl(silencioso); } }
  if (!encargoFl()) { S.encT = (S.encT || 0) + dt; if (S.encT >= (S.encSigFl ? ENCARGO_PAUSA_FL : 4)) { S.encT = 0; nuevoEncargoFl(silencioso); } return; }
  const mm = manosMaestroFl();
  for (const p of partesFl().slice()) {
    if (p.lista) continue;
    if (p.quien == null) {                                                      // espera que elijas; si nadie elige, la bottega hace lo de siempre (defectoFl)
      if (!puedeAsignarFl(p)) continue;                                         // primero, quién enyesa la tabla
      p.w = (p.w || 0) + dt;
      if (silencioso) { const q = mejorQuienFl(p); if (q != null) asignarParteFl(partesFl().indexOf(p), q, true); }
      else if (p.w >= ESPERA_FL) {
        const q = defectoFl(p, p.w >= 2 * ESPERA_FL);
        if (q != null && asignarParteFl(partesFl().indexOf(p), q, true)) {
          S.porDefectoFl = (S.porDefectoFl || 0) + 1;
          const P = PARTES_FL[p.k], quien = q === 'm' ? 'el maestro' : aprendizFl(q).n;
          if (q !== 'm' && !S.vioDefectoFl) { S.vioDefectoFl = true; { const G = gnFl(P); toast(`🖌️ <b>Nadie eligió quién pinta ${P.n.toLowerCase()}</b>, y ${G.lo} toma ${quien}, que ya sabe hacer${G.lo}: ${G.v('sale', 'salen')} bien, pero ${S.vittorino === 2 ? 'crece el doble que antes (y sigue siendo poco)' : 'crece poco'}. Para que un aprendiz suba, dá${"se" + G.lo} tú al que está un peldaño más abajo (toca la bottega).`, 13000); } }
          else if (q === 'm' && !esContratoFl(p) && !S.vioDefectoMFl) { S.vioDefectoMFl = true; toast(`🖌️ <b>Nadie pudo pintar ${P.n.toLowerCase()}</b> en un minuto, y el maestro ${gnFl(P).lo} toma él para no atrasar el encargo: ${gnFl(P).v('sale', 'salen')} bien, pero nadie aprende.`, 12000); }
        }
      }
      continue;
    }
    if (esperaTablaFl(p)) continue;                                             // la tabla primero
    p.t = Math.min(1, p.t + dt / p.dur * (p.quien === 'm' ? mm : 1));
    if (p.t >= 1) { terminarParteFl(p, silencioso); if (!encargoFl()) break; }
  }
}

/* ============================================================
   EL FUTURO (era21-plan): EL GESTO, LA RESPUESTA O LA PREGUNTA.
   Con la escuela del valle (87) llegan estudiantes con su problema cuando hay lugar (sus datos, en 09k-futuro: DUDAS_FU,
   ESTUDIANTES_FU). Cada uno ESPERA a que elijas cómo lo ayuda la IA (el modal táctil #pregunta de jugar.html; su atajo,
   «a cada uno lo suyo», hace lo razonable de una vez):
   - QUE RESPONDA: al instante. El estudiante entrega la tarea (saber al momento, que rinde si el problema era un dato y casi
     nada si era un porqué) y queda a medias; las familias pagan un poco por la tarea entregada. ⚖️ Un porqué respondido, a
     veces, viene con una RESPUESTA INVENTADA: suena cierta y no lo es; mientras nadie la revise, el valle aprende menos (la
     confianza). La biblioteca que responde (90) inventa menos, y en su última etapa (la mesa de revisión) revisar no gasta
     atención.
   - QUE PREGUNTE, como un tutor (lo abre 88): gasta una ATENCIÓN (el material de la época, que se junta en los lugares
     tranquilos; dos por pregunta) y tarda: el estudiante camina pensando y vuelve con su «!». ENTENDIÓ: el valle aprende más por cada uno que
     entendió (`entendidosBono`, con tope), las familias pagan más por él, y los que entendieron enseñan (atienden a los que
     estaban a medias: `tutoresFu`). Un dato preguntado se entiende menos que un porqué: para un dato, basta buscarlo.
   Si nadie elige en ESPERA_FU segundos, la IA responde sola (es lo que hace si nadie le pide otra cosa). La traducción al
   instante (89) trae estudiantes de lejos (uno de cada tres, más seguido, más cupo). La defensa (91), cada tanto: cada
   uno que entendió desde la anterior deja renombre, y la defensa descubre una respuesta inventada. BLOOM (las dos sigmas):
   el que entiende rinde el doble en lo que aprende el valle, y preguntar tarda menos.
   El balance y por qué cada cifra: docs/balance-epoca21.md.
   ============================================================ */
const DUDA_CADA_FU = 16, CUPO_BASE_FU = 5, ESPERA_FU = 40, PIENSA_FU = 28;   // llega uno cada 16 s si hay lugar (con 9 eran siete u ocho decisiones por minuto: demasiado para un juego tranquilo, QA); el que espera 40 s sin que elijas, la IA le responde sola; preguntar como tutor tarda 28 s
const RESP_S_FU = { dato: 7, porque: 2 }, PREG_S_FU = { dato: 2, porque: 9 };   // el saber al momento, en segundos de la tasa: la respuesta a un dato rinde; la de un porqué, casi nada
const ABURRE_DATO_FU = 4;   // el ánimo que cuesta preguntarle al tutor por un dato
const ENT_FU = { dato: 0.1, porque: 1 };                                    // cuánto entiende el que preguntó: el porqué pensado vale entero; un dato preguntado casi no deja nada (para un dato, basta buscarlo)
const ENT_PASO_FU = 0.012, ENT_TOPE_FU = 0.5;                               // cada uno que entendió, +1,2 % a lo que aprende el valle (con Bloom, el doble); tope +50 %
const P_INVENTA_FU = 0.25, ERR_PASO_FU = 0.03, ERR_TOPE_FU = 0.2;           // un porqué respondido viene inventado el 25 % de las veces; cada inventada sin revisar, −3 % (tope −20 %). Con 45 % y −30 %, en la partida con clics se juntaban 74 inventadas y el valle se trababa (QA)
const SUE_ENT_FU = 3, SUE_RESP_FU = 0.6, DEFENSA_CADA_FU = 120, REP_DEF_FU = 0.25;   // 🏺 por segundo por cada uno que entendió y por cada tarea entregada; la defensa, cada 120 s, y su renombre por cada uno que entendió
function tecFu(i) { return S.era === 21 && S.tecs[i] && S.tecs[i].fase === 'meseta'; }
function escuelaFu() { return tecFu(87); }        // abre las dudas
function tutorFu() { return tecFu(88); }          // abre preguntar (y la atención)
function traduccionFu() { return tecFu(89); }     // los de lejos
function bibliotecaFu() { return tecFu(90); }     // menos inventadas; con la mesa de revisión, revisar no gasta atención
function defensaFu() { return tecFu(91); }        // la defensa
function dudasFu() { return S.dudasFu || []; }
function pensandoFu() { return S.pensandoFu || []; }
function dudasEsperan() { return S.era === 21 ? dudasFu().length : 0; }
function cupoDudas() { return escuelaFu() ? CUPO_BASE_FU + nivelTec(87) + (traduccionFu() ? 2 + nivelTec(89) : 0) : 0; }
function tipoDuda(d) { return DUDAS_FU[d.q].t; }
function pInventa() { return P_INVENTA_FU * (bibliotecaFu() ? 1 - 0.15 * (1 + nivelTec(90)) : 1); }
function mesaRevisionFu() { return bibliotecaFu() && nivelTec(90) >= 3; }
function piensaDur() { return PIENSA_FU * (S.bloom === 2 ? 0.75 : 1) * (1 - 0.06 * nivelTec(88)); }
function entendidosBono() { return S.era === 21 ? 1 + Math.min(ENT_TOPE_FU, ENT_PASO_FU * (S.entendidosFu || 0) * (S.bloom === 2 ? 2 : 1)) : 1; }
function confianzaBono() { return S.era === 21 ? 1 - Math.min(ERR_TOPE_FU, ERR_PASO_FU * (S.erroresFu || 0)) : 1; }
function tutoresFu() { return S.era === 21 ? Math.floor((S.entendidosFu || 0) * 0.5) : 0; }   // los que entendieron enseñan: atienden a los que estaban a medias (muidAtiende)
function sueldoFu() { return S.era === 21 ? ((S.entendidosFu || 0) * SUE_ENT_FU + (S.respondidosFu || 0) * SUE_RESP_FU) * (1 + 0.01 * S.rep) * (S.ganadoFu ? 0.3 : 1) : 0; }
function claroFu() { return 3 + nivelTec(88); }   // los que caben pensando a la vez en el claro de las preguntas (uno más por etapa del tutor)
function claroLlenoFu() { return pensandoFu().length >= claroFu(); }
const PREG_ATEN_FU = 2;   // lo que gasta preguntar como un tutor: pensar de verdad pide atención (la escasa de la época)
function puedePreguntarFu() { return tutorFu() && (S.mats.atencion || 0) >= PREG_ATEN_FU && !claroLlenoFu(); }
function revisarDisponibleFu() { return S.era === 21 && (S.erroresFu || 0) > 0 && (mesaRevisionFu() || (S.mats.atencion || 0) >= 1); }
/* LO RAZONABLE para cada uno (el atajo del modal, el bot y la ausencia): el porqué, preguntado si hay tutor y atención; el
   dato, respondido */
function mejorFu(d) { return tipoDuda(d) === 'porque' && puedePreguntarFu() ? 'preguntar' : 'responder'; }
function entraDuda(silencioso) { // llega una estudiante con su problema: espera que elijas cómo la ayuda la IA
  const k = S.dudaSigFu = (S.dudaSigFu || 0) + 1;
  const lejos = traduccionFu() && k % 3 === 0, nombres = lejos ? LEJOS_FU : ESTUDIANTES_FU, usados = [...dudasFu(), ...pensandoFu()];
  let i = (k * 7) % nombres.length;
  for (let r = 0; r < nombres.length && usados.some(o => o.n === nombres[i]); r++) i = (i + 1) % nombres.length;
  let q = (k * 5) % DUDAS_FU.length;
  for (let r = 0; r < DUDAS_FU.length && usados.some(o => o.q === q); r++) q = (q + 1) % DUDAS_FU.length;   // dos a la vez no traen la misma pregunta
  const d = { n: nombres[i], k, q, l: lejos ? 1 : 0, w: 0 };
  if (lejos) S.lejosFu = (S.lejosFu || 0) + 1;
  if (silencioso) { resolverDuda(d, mejorFu(d), true); return; }   // mientras no estabas, la escuela hizo lo razonable (la ausencia no castiga)
  S.dudasFu = [...dudasFu(), d];
  fx.pops.push({ x: ESCUELA_FU.x + 0.6, y: ESCUELA_FU.y + 0.9, txt: `${tipoDuda(d) === 'porque' ? '❔' : '🔢'} ${d.n}${lejos ? ' · de lejos' : ''}`, born: performance.now() });
  if (!S.vioDuda) { S.vioDuda = true; toast(`🏡 <b>Llega ${d.n} con una pregunta:</b> «${DUDAS_FU[d.q].q}». En la escuela del valle cada estudiante le puede preguntar a la IA, y la IA responde al instante. <b>Toca la escuela</b> para ver quién espera.`, 14000); }
  if (lejos && !S.vioLejos) { S.vioLejos = true; toast(`🌐 <b>${d.n} llegó de lejos</b> y no habla la lengua de la escuela. La IA le traduce todo, en las dos direcciones: puede seguir la clase desde el primer día.`, 12000); }
}
function resolverDuda(d, modo, silencioso) {
  const t = tipoDuda(d);
  if (modo === 'preguntar') {
    S.mats.atencion = Math.max(0, (S.mats.atencion || 0) - PREG_ATEN_FU);
    S.pensandoFu = [...pensandoFu(), { n: d.n, q: d.q, l: d.l, k: d.k, p: 0 }];
    if (t === 'dato') {   // preguntarle a un tutor por un dato aburre: para un dato, basta buscarlo (el ánimo baja un poco)
      S.animo = Math.max(0, S.animo - ABURRE_DATO_FU);
      if (!silencioso && !S.vioAburreFu) { S.vioAburreFu = true; toast(`🥱 <b>${d.n} solo quería un dato</b>, y la IA le respondió con otra pregunta. Para un dato, basta buscarlo: preguntarle al tutor por lo que se busca en un segundo aburre, y el ánimo baja un poco.`, 12000); }
    }
    if (!silencioso && !S.vioPregunta) { S.vioPregunta = true; toast(`❓ <b>Que pregunte.</b> La IA no le da la respuesta a ${d.n}: le pregunta qué sabe, le da una pista y espera. ${d.n} se va caminando, pensando. Tarda, y cuesta atención (dos 🎯); cuando vuelva con su «!», lo habrá entendido, y lo va a poder explicar.`, 13000); }
    return;
  }
  S.respondidosFu = (S.respondidosFu || 0) + 1;
  const b = Math.round(tasa() * RESP_S_FU[t]); S.apr += b; S.aprTotal += b;
  const inventada = t === 'porque' && ((d.k * 37) % 100) / 100 < pInventa();   // la misma estudiante, la misma suerte (el bot y el jugador ven lo mismo)
  if (inventada) { S.erroresFu = (S.erroresFu || 0) + 1; S.inventadasFu = (S.inventadasFu || 0) + 1; }
  if (silencioso) return;
  fx.pops.push({ x: ESCUELA_FU.x, y: ESCUELA_FU.y - 0.7, txt: `💬 ${d.n} entrega${inventada ? ' · ⚠️ inventada' : ''} · +${fmtS(b)} 📖`, born: performance.now() });
  if (!S.vioResponde) { S.vioResponde = true; toast(`💬 <b>Que responda.</b> La IA le da la respuesta a ${d.n}, que entrega la tarea al instante: saber de inmediato y la tarea hecha. Para un dato está bien: es buscar. Para un porqué, ${d.n} queda a medias: tiene la respuesta, no el camino.`, 13000); }
  if (inventada && !S.vioInventa) { S.vioInventa = true; setTimeout(() => toast(`⚠️ <b>Una respuesta inventada.</b> La IA le explicó a ${d.n} algo que suena cierto y no lo es, con la misma seguridad con que acierta. Mientras nadie la revise, el valle aprende un poco menos. Revísala desde la escuela (cuesta una atención).`, 13000), 3500); }
}
function elegirFu(i, modo) { // EL GESTO: cómo ayuda la IA a esta estudiante
  const d = dudasFu()[i];
  if (S.era !== 21 || !d || (modo === 'preguntar' && !puedePreguntarFu())) return false;
  S.dudasFu = dudasFu().filter(o => o !== d);
  sfx.tap();
  resolverDuda(d, modo, false);
  renderHUD(); guardar();
  return true;
}
function ayudarATodosFu() { // el atajo: a cada uno lo suyo (lo razonable de mejorFu), de una vez
  let n = 0;
  for (const d of [...dudasFu()]) if (elegirFu(dudasFu().indexOf(d), mejorFu(d))) n++;
  return n;
}
function revisarFu() { // revisar una respuesta inventada: mirar la fuente (cuesta una atención, salvo con la mesa de revisión)
  if (!revisarDisponibleFu()) return false;
  if (!mesaRevisionFu()) S.mats.atencion = Math.max(0, (S.mats.atencion || 0) - 1);
  S.erroresFu--; S.revisadosFu = (S.revisadosFu || 0) + 1;
  const b = Math.round(tasa() * 3); S.apr += b; S.aprTotal += b;
  sfx.tap();
  fx.pops.push({ x: BIBLIOTECA_FU.x, y: BIBLIOTECA_FU.y - 0.6, txt: `🔎 revisada · +${fmtS(b)} 📖`, born: performance.now() });
  if (!S.vioRevisa) { S.vioRevisa = true; toast('🔎 <b>Revisada.</b> Alguien miró la fuente, encontró el error y se lo explicó a quien lo tenía. Es la regla de siempre, de Alejandría para acá: la respuesta vale lo que vale su fuente.', 12000); }
  renderHUD(); guardar();
  return true;
}
function defensaFuEvento(silencioso) { // LA DEFENSA: cada uno que entendió desde la última cuenta su trabajo en voz alta
  const nuevos = Math.max(0, (S.entendidosFu || 0) - (S.entDefendidosFu || 0));
  S.entDefendidosFu = S.entendidosFu || 0; S.defensasFu = (S.defensasFu || 0) + 1;
  S.famaFu = (S.famaFu || 0) + nuevos * REP_DEF_FU; const rep0 = S.rep;
  while (S.famaFu >= 1 - 1e-9) { S.famaFu -= 1; S.rep++; }
  const descubre = Math.min(3, S.erroresFu || 0);   // en la defensa se nota quién entendió y quién solo entregó: hasta tres inventadas salen a la luz y se corrigen
  if (descubre) { S.erroresFu -= descubre; S.revisadosFu = (S.revisadosFu || 0) + descubre; }
  if (silencioso || (!nuevos && !descubre)) return;
  sfx.logro();
  fx.anillos.push({ born: performance.now(), x: EXAMEN_FU.x, y: EXAMEN_FU.y });
  fx.pops.push({ x: EXAMEN_FU.x, y: EXAMEN_FU.y - 0.8, txt: `🎙️ la defensa${S.rep > rep0 ? ` · ⭐ +${S.rep - rep0}` : ''}${descubre ? ` · ⚠️ ${descubre === 1 ? 'una inventada, corregida' : descubre + ' inventadas, corregidas'}` : ''}`, born: performance.now() });
  if (!S.vioDefensa) { S.vioDefensa = true; toast(`🎙️ <b>La defensa.</b> Los que entendieron muestran su trabajo en las gradas y responden preguntas que no se pueden copiar: el valle entero viene a escuchar, y la escuela gana renombre. ${descubre ? 'Y en la defensa salió a la luz una respuesta inventada: se notó quién solo había entregado.' : ''}`, 13000); }
}
function avanzarDudasFu(dt, silencioso) { // los relojes del gesto: llegan con su problema, esperan, piensan; y la defensa, cada tanto
  if (!escuelaFu()) return;
  S.pre += dt * sueldoFu();                                                    // lo que pagan las familias, cada segundo
  if (dudasFu().length < cupoDudas()) { S.dudaT = (S.dudaT || 0) + dt; if (S.dudaT >= DUDA_CADA_FU * (traduccionFu() ? 0.75 : 1)) { S.dudaT = 0; entraDuda(silencioso); } }
  for (const d of [...dudasFu()]) if ((d.w = (d.w || 0) + dt) >= ESPERA_FU) {    // LA IA POR DEFECTO: nadie eligió, y la IA respondió sola
    S.dudasFu = dudasFu().filter(o => o !== d); S.porDefectoFu = (S.porDefectoFu || 0) + 1;
    resolverDuda(d, 'responder', silencioso);
    if (!silencioso && !S.vioDefectoFu) { S.vioDefectoFu = true; toast(`💬 <b>Nadie eligió por ${d.n}</b>, y la IA le respondió sola: es lo que hace si nadie le pide otra cosa. Para que pregunte como un tutor, elige tú (toca la escuela).`, 12000); }
  }
  for (const p of [...pensandoFu()]) {
    p.p = Math.min(1, (p.p || 0) + dt / piensaDur());
    if (p.p < 1) continue;
    S.pensandoFu = pensandoFu().filter(o => o !== p);
    const t = DUDAS_FU[p.q].t; S.entendidosFu = (S.entendidosFu || 0) + ENT_FU[t];
    const b = Math.round(tasa() * PREG_S_FU[t]); S.apr += b; S.aprTotal += b;
    if (silencioso) continue;
    fx.pops.push({ x: TUTOR_FU.x, y: TUTOR_FU.y - 0.7, txt: `❗ ${p.n} entendió · +${fmtS(b)} 📖`, born: performance.now() });
    if (!S.vioEntiende) { S.vioEntiende = true; toast(`❗ <b>${p.n} entendió.</b> Volvió con su respuesta, y con el camino para llegar a ella: ahora la puede explicar. Cada uno que entiende hace que el valle aprenda más, las familias pagan más por él, y los que entendieron enseñan a los que estaban a medias.`, 13000); }
  }
  if (defensaFu()) { S.defensaT = (S.defensaT || 0) + dt; if (S.defensaT >= DEFENSA_CADA_FU) { S.defensaT = 0; defensaFuEvento(silencioso); } }
  if (bibliotecaFu() && (S.erroresFu || 0) > 0) { S.cotejoT = (S.cotejoT || 0) + dt; if (S.cotejoT >= 30) { S.cotejoT = 0; S.erroresFu--; S.revisadosFu = (S.revisadosFu || 0) + 1; } }   // la biblioteca coteja sola, de a una cada medio minuto
  if (!silencioso && typeof refrescarPregunta === 'function') refrescarPregunta(dt);
}

/* ============================================================
   YVERDON (era17-plan): EL GESTO, LA LECCIÓN DE COSAS.
   Con el castillo (100) llegan NIÑOS cuando hay lugar, y cada uno toma de la cesta una de las cosas del paseo (el material
   de la época: lo que se junta en la orilla y en la colina). Sus datos viven en 09m-yverdon (COSAS_YV, PASOS_YV, los niños
   y los visitantes). El jugador arma la lección de cada uno en el modal táctil #leccion de jugar.html: tres pasos, en orden,
   tocándolos (su atajo, «a cada uno lo suyo», aparece desde la tercera lección):
   - LA COSA, LO SUYO, LA PALABRA (mirarla o tocarla; contarla si tiene número, dibujarla si tiene forma; nombrarla al
     final): ENTIENDE. Aprende más (el castillo aprende más con cada uno: `intuicionBono`, con tope), su familia paga la
     pensión entera y cuenta para los visitantes.
   - EL PASO DEL MEDIO EQUIVOCADO (contar una hoja, dibujar las castañas), o la palabra antes de lo suyo: A MEDIAS. Aprende,
     pero menos.
   - LA PALABRA PRIMERO: REPITE. Dice la palabra sin la cosa: el verbalismo que Pestalozzi quería terminar. Es rápido (un
     toque, y la cosa vuelve a la cesta) y rinde poco.
   SIN COSA NO HAY LECCIÓN: el niño que llega con la cesta vacía espera con las manos vacías, y solo puede recitar.
   Si nadie arma la lección en ESPERA_YV segundos, un ayudante le hace recitar la palabra, como en las escuelas de entonces
   (repite: el juego idle no se traba, y es la lección). ⚖️ El atajo lo dice la primera vez: lo mismo para todos, armado de
   memoria, es la receta que el método quería dejar atrás; y la tarjeta de cierre cuenta cómo se partió el instituto.
   LOS VISITANTES (VISITANTES_YV): por las lecciones que salen enteras llegan Fröbel, los maestros de Prusia y Owen; miran una
   lección y se van a fundar lo suyo: renombre, y el castillo aprende más (con el seminario, el doble).
   EL MOMENTO DE LAS TRES LENGUAS: la primera vez que la misma cosa (la castaña, la hoja) queda nombrada, en lecciones
   enteras, por niños de tres lenguas, se dice en las tres (`S.palabrasYv` lleva quién nombró cada cosa y en qué lengua).
   `S.lenguasYv` guarda lo que el 3D necesita para mostrarlo (la cosa, las lenguas, los niños, cuándo).
   ROUSSEAU (la regla que transforma, la educación negativa): el niño empieza solo por la cosa (el primer paso se hace solo),
   y además llegan del paseo niños que arman solos su lección entera (uno cada SOLO_CADA_YV segundos, sin ocupar lugar en la
   puerta): traen su cosa (no la toman de la cesta), tardan más y lo entienden el doble. Sin que nadie elija, con Rousseau el
   ayudante ya no hace recitar desde cero: el niño miró su cosa (a medias).
   ⚖️ La ficha lo dice: el niño de Rousseau es uno solo, con un preceptor para él; el castillo llegó a tener ciento sesenta y cinco.
   Las cifras y su porqué: docs/balance-epoca17.md.
   ============================================================ */
const CESTA_INICIAL_YV = 5;   // lo que ya trae la cesta cuando el Emilio abre las cosas del paseo (el castillo pide dos para abrirse; quedan para los primeros niños)
const NINO_CADA_YV = 20, CUPO_BASE_YV = 3, ESPERA_YV = 55;   // llega un niño cada 20 s si hay lugar (con 14, eran siete lecciones por minuto: demasiados toques para un juego tranquilo); caben 3 (uno más por etapa del castillo, dos más con el instituto de niñas); el que espera 55 s sin lección, recita (a ×5 son 11 s reales: con 35 el ayudante actuaba antes de que se alcanzara a mirar)
const LECCION_DUR_YV = 24, REPITE_DUR_YV = 0.45, ABC_DUR_YV = 0.7, SOLO_DUR_YV = 1.3, SOLO_CADA_YV = 24, SOLO_ARMA_YV = 4;   // lo que dura una lección; recitar, menos de la mitad; con el ABC, lo suyo bien elegido, un 30 % menos; el niño de Rousseau, un 30 % más (descubrir lleva su tiempo), llega uno cada 24 s y arma solo a los 4 s
const PENSION_YV = 680, PAGA_YV = { entiende: 1, medias: 0.45, repite: 0.2 }, SABER_S_YV = { entiende: 10, medias: 5, repite: 2 };   // 🏺 de la pensión de una lección entera (por la reputación del instituto); y el saber al momento, en segundos de la tasa
const ENT_PASO_YV = 0.015, ENT_TOPE_YV = 0.5, MED_VALE_YV = 0.35, VISITA_BONO_YV = 0.05, VISITA_DUR_YV = 24, ATAJO_DESDE_YV = 2;   // cada uno que entendió, +1,5 % a lo que aprende el castillo (tope +50 %; el de a medias vale un tercio); cada visitante, +5 %; se queda 24 s; el atajo, desde la tercera lección
/* DÓNDE se enseña cada saber de Yverdon: el nombre del lugar no es el mismo para los seis (el Emilio es un libro y nace
   antes de que exista el castillo; el instituto de niñas estaba en el logis del Aigle royal, no en el castillo) */
const LUGAR_YV = { emilio: 'entre los maestros de la villa', castillo: 'en el castillo', paseo: 'en la orilla y la colina', abc: 'al pie del castillo',
  ninas: 'en el logis del Aigle royal', seminario: 'en la sala del seminario, junto al lago' };
function lugarYv(id) { return LUGAR_YV[id] || 'en Yverdon'; }
function tecYv(i) { return S.era === 17 && S.tecs[i] && S.tecs[i].fase === 'meseta'; }
function castilloYv() { return tecYv(100); }                         // abre la lección de cosas (llegan los niños)
function paseoYv() { return tecYv(101); }                            // cada luz del paseo trae dos cosas
function abcYv() { return tecYv(102); }                              // la lección del medio sale más rápido
function ninasYv() { return tecYv(103); }                            // llegan niñas (y caben dos más)
function seminarioYv() { return tecYv(104); }                        // cada visitante deja el doble
function ninosYv() { return S.era === 17 ? (S.ninosYv || []) : []; }
function esperanYv() { return ninosYv().filter(n => !n.en).length; }
function enLeccionYv() { return ninosYv().filter(n => n.en).length; }
function faltanCosasYv() { return castilloYv() && ((S.mats.cosas || 0) < 3 || ninosYv().some(n => !n.en && !n.c)); }   // hay niños que pueden quedarse sin cosa: el paseo se apura
function armablesYv() { return ninosYv().filter(n => !n.en && n.c).length; }   // los que esperan con su cosa: los que el atajo puede armar
function cupoNinosYv() { return castilloYv() ? CUPO_BASE_YV + nivelTec(100) + (ninasYv() ? 2 : 0) : 0; }
function cadaNinoYv() { return NINO_CADA_YV * (1 - 0.06 * nivelTec(100)) * (ninasYv() ? 0.75 : 1); }   // con cada etapa del castillo llegan un poco más seguido; con las niñas, un tercio más
function enPuertaYv() { return ninosYv().filter(n => !n.solo).length; }   // los que ocupan lugar: los de Rousseau vienen aparte, del paseo
function atajoYv() { return (S.leccionesYv || 0) >= ATAJO_DESDE_YV; }
function intuicionBono() { return S.era === 17 ? 1 + Math.min(ENT_TOPE_YV, ENT_PASO_YV * ((S.entiendenYv || 0) + MED_VALE_YV * (S.mediasYv || 0))) + VISITA_BONO_YV * (S.visitasYv || 0) * (seminarioYv() ? 2 : 1) : 1; }
function castilloAtiende() { return S.era === 17 ? Math.floor(0.5 * (S.entiendenYv || 0)) : 0; }   // cada dos que entendieron, uno más que aprende bien en el castillo
function pensionYv(r) { return Math.round(PENSION_YV * PAGA_YV[r] * (1 + 0.01 * S.rep)); }
/* cómo sale la lección con estos pasos: la cosa, lo suyo y la palabra (entiende); la palabra primero (repite); lo demás, a medias */
function resultadoYv(pasos, c) {
  if (!pasos.length || pasos[0] === 'nombrar' || !c) return 'repite';
  const C = COSAS_YV[c];
  return PASOS_YV[pasos[0]].g === 'cosa' && pasos[1] === C.medio && pasos[2] === 'nombrar' ? 'entiende' : 'medias';
}
/* LO RAZONABLE para cada niño (el atajo del modal, el bot y la ausencia): empezar por la cosa como la empezaría él, lo que
   esa cosa enseña y, al final, la palabra. Sin cosa, nada: se espera la cesta */
function mejorPasosYv(n) { return n && n.c ? [COSAS_YV[n.c].primero, COSAS_YV[n.c].medio, 'nombrar'] : null; }
function cosaNuevaYv() { const L = COSAS_ESTACION_YV[estacion().i] || COSAS_ESTACION_YV[0]; S.cosaSigYv = (S.cosaSigYv || 0) + 1; return L[S.cosaSigYv % L.length]; }
function tomarCosaYv(n) { // el niño toma una cosa de la cesta (el de Rousseau trae la suya del paseo)
  if (n.c || n.en) return false;
  if (!n.solo) { if ((S.mats.cosas || 0) < 1) return false; S.mats.cosas--; }
  n.c = cosaNuevaYv();
  if (S.rousseau === 2 && !n.p.length && !n.solo) n.p = [COSAS_YV[n.c].primero];   // ROUSSEAU: empieza solo por la cosa
  return true;
}
function entraNinoYv(silencioso, solo = false) { // un niño llega al castillo, y toma de la cesta lo que trajo el paseo (el de Rousseau trae la suya)
  const k = S.ninoSigYv = (S.ninoSigYv || 0) + 1;
  S.ninosYv = S.ninosYv || [];
  const nina = ninasYv() && k % 2 === 0, L = nina ? NINAS_YV_N : NINOS_YV;
  let i = (k - 1) % L.length;
  for (let r = 0; r < L.length && S.ninosYv.some(o => o.n === L[i][0]); r++) i = (i + 1) % L.length;
  const n = { n: L[i][0], l: L[i][1], k, nina, c: null, p: [], w: 0, en: false, t: 0, dur: 0, r: null, solo };
  S.ninosYv.push(n);
  tomarCosaYv(n);
  if (silencioso) return;
  sfx.visita();
  fx.pops.push({ x: PUERTA_YV.x, y: PUERTA_YV.y - 0.6, txt: n.c ? `${COSAS_YV[n.c].ic} llega ${n.n}` : `🧺 llega ${n.n}, sin cosa`, born: performance.now() });
  if (!S.vioNinoYv) {
    S.vioNinoYv = true;
    toast(`${n.c ? COSAS_YV[n.c].ic : '🧒'} <b>Llega ${n.n} al castillo</b>${n.c ? `, con ${COSAS_YV[n.c].que}` : ''}. Espera su lección: <b>toca el castillo y ármala con tres pasos</b>. Primero la cosa (mirarla o tocarla); después lo que esa cosa enseña (lo que tiene número se cuenta, lo que tiene forma se dibuja); al final, la palabra.`, 15000);
  } else if (n.nina && !S.vioNinasYv) {
    S.vioNinasYv = true;
    toast(`👧 <b>Llega ${n.n}, del instituto de niñas.</b> ⚖️ Rosette Kasthofer las trae a las lecciones de cosas: con el mismo método que los niños, pero en una casa aparte y para otra vida, la de la casa y los hijos.`, 13000);
  } else if (n.solo && !S.vioSoloYv) {
    S.vioSoloYv = true;
    toast(`🌳 <b>${n.n} trae su ${COSAS_YV[n.c].n.replace(/^(la|el|las|los) /, '')} del paseo, y arma ${n.nina ? 'sola' : 'solo'} su lección.</b> Es la educación negativa de Rousseau: no le digas nada, ${n.nina ? 'déjala' : 'déjalo'} descubrir. Tarda más, y lo entiende el doble.`, 13000);
  }
}
function pasoYv(i, paso, silencioso = false) { // EL GESTO: el próximo paso de la lección de este niño
  const n = ninosYv()[i];
  if (S.era !== 17 || !n || n.en || !PASOS_YV[paso] || n.p.includes(paso) || n.p.length >= 3) return false;
  if (paso !== 'nombrar' && !n.c) return false;                                  // sin cosa no hay qué mirar, ni qué contar, ni qué dibujar
  n.p.push(paso);
  if (!silencioso) sfx.tap();
  if (n.p[0] === 'nombrar' || n.p.length >= 3) empezarLeccionYv(n, silencioso);  // la palabra primero: recita al toque
  else if (!silencioso) { renderHUD(); guardar(); }
  return true;
}
function deshacerYv(i) { // borrar los pasos elegidos (los de Rousseau vuelven a su primer paso, que es del niño)
  const n = ninosYv()[i];
  if (!n || n.en || !n.p.length) return false;
  n.p = S.rousseau === 2 && n.c && !n.solo ? [COSAS_YV[n.c].primero] : [];
  renderHUD(); guardar();
  return true;
}
function armarYv(i, pasos, silencioso = false) { // la lección entera de una vez (el atajo, el bot, lo que nadie elige)
  const n = ninosYv()[i];
  if (S.era !== 17 || !n || n.en || !pasos || !pasos.length) return false;
  if (pasos[0] !== 'nombrar' && !n.c) return false;
  n.p = pasos.slice(0, pasos[0] === 'nombrar' ? 1 : 3);
  empezarLeccionYv(n, silencioso);
  return true;
}
/* LA RUTINA (⚖️ el plan): armado de memoria, el método se vuelve receta. De cada TRES lecciones que arma el atajo, una sale
   «de receta»: el ayudante se salta lo que la cosa enseña (mira la cosa y dice el nombre) y el niño entiende a medias */
const RECETA_CADA_YV = 3;
function repartirYv(silencioso = false) { // el atajo: a cada uno lo suyo (lo razonable de mejorPasosYv), de una vez
  let k = 0;
  ninosYv().forEach((n, i) => {
    let p = !n.en && mejorPasosYv(n); if (!p) return;
    S.atajoNYv = (S.atajoNYv || 0) + 1;
    const receta = S.atajoNYv % RECETA_CADA_YV === 0;
    if (receta) p = [p[0], 'nombrar'];
    if (armarYv(i, p, true)) { k++; if (receta) { n.receta = true; S.recetaYv = (S.recetaYv || 0) + 1; } }
  });
  if (k && !silencioso) {
    sfx.tap();
    if (!S.vioAtajoYv) { S.vioAtajoYv = true; toast('✨ <b>A cada uno lo suyo.</b> Cada niño, con la lección que pide su cosa. ⚖️ Ojo con la receta: lo mismo para todos, armado de memoria, es lo que el método quería dejar atrás. El atajo no mira la cosa por ti: una de cada tres lecciones sale a medias.', 14000); }
    renderHUD(); guardar();
  }
  return k;
}
/* POR QUÉ salió a medias, en una línea para la tarjeta de la lección (el ½ no se explicaba sino en un aviso posterior) */
function porQueMediasYv(n) {
  const C = n.c ? COSAS_YV[n.c] : null;
  if (n.receta) return 'el atajo se saltó lo que la cosa enseña';
  if (n.ayud) return 'un ayudante le dijo el nombre sin esperar';
  if (!C) return '';
  const p = n.p;
  if (PASOS_YV[p[0]].g !== 'cosa') return 'empezó sin mirar ni tocar la cosa';
  if (p[1] === 'nombrar') return 'dijo el nombre sin contarla ni dibujarla';
  if (p[1] !== C.medio) return `${C.n} ${C.medio === 'contar' ? cosaYv(C, 'se cuenta, no se dibuja', 'se cuentan, no se dibujan') : cosaYv(C, 'se dibuja, no se cuenta', 'se dibujan, no se cuentan')}`;
  return 'la palabra llegó antes de tiempo';
}
function empezarLeccionYv(n, silencioso) {
  const r = resultadoYv(n.p, n.c), C = n.c ? COSAS_YV[n.c] : null;
  if (r === 'repite' && n.c && !n.solo) { S.mats.cosas = (S.mats.cosas || 0) + 1; n.devuelta = true; }   // la palabra sola no usa la cosa: vuelve a la cesta
  n.en = true; n.t = 0; n.r = r;
  n.dur = LECCION_DUR_YV * (r === 'repite' ? REPITE_DUR_YV : 1) * (abcYv() && C && n.p[1] === C.medio ? ABC_DUR_YV : 1) * (n.solo ? SOLO_DUR_YV : 1);
  if (silencioso) return;
  if (!S.vioLeccionYv) { S.vioLeccionYv = true; fx.anillos.push({ born: performance.now(), x: ANCLA_CASTILLO_YV.x, y: ANCLA_CASTILLO_YV.y }); }
  renderHUD(); guardar();
}
function terminarLeccionYv(n, silencioso) { // una lección termina: el niño entendió, entendió a medias o repitió
  const r = n.r, C = n.c ? COSAS_YV[n.c] : null, pago = pensionYv(r), b = Math.round(tasa() * SABER_S_YV[r] * (n.solo ? 2 : 1));
  S.pre += pago; S.apr += b; S.aprTotal += b;
  S.leccionesYv = (S.leccionesYv || 0) + 1;
  if (r === 'entiende') { S.entiendenYv = (S.entiendenYv || 0) + (n.solo ? 2 : 1); S.enterasYv = (S.enterasYv || 0) + 1; } else if (r === 'medias') { if (n.ayud) S.ayMediasYv = (S.ayMediasYv || 0) + 1; else S.mediasYv = (S.mediasYv || 0) + 1; } else if (n.ayud) S.ayRepitenYv = (S.ayRepitenYv || 0) + 1; else S.repitenYv = (S.repitenYv || 0) + 1;   // lo del jugador y lo de los ayudantes se cuentan aparte (la tarjeta de cierre los dice por separado)   // entiendenYv cuenta lo entendido (el de Rousseau, el doble); enterasYv, las lecciones enteras
  if (n.solo) S.solosYv = (S.solosYv || 0) + 1;
  S.ninosYv = ninosYv().filter(x => x !== n);
  /* EL MOMENTO DE LAS TRES LENGUAS: la misma cosa, nombrada en lecciones enteras por niños de tres lenguas */
  let momento = false;
  if (r === 'entiende' && C && !S.vioLenguas) {
    S.palabrasYv = S.palabrasYv || {};
    const P = S.palabrasYv[n.c] = S.palabrasYv[n.c] || {};
    if (!P[n.l]) P[n.l] = n.n;
    const ls = Object.keys(P), ns = ls.map(l => P[l]);
    if (ls.length >= 3) {
      momento = true; S.vioLenguas = true;
      S.lenguasYv = { t: S.tiempoJuego, c: n.c, ls: ls.slice(0, 3), ns: ns.slice(0, 3) };
      S.rep = (S.rep || 0) + 1;
      if (!silencioso) {
        sfx.ijaza(); jubilo();
        fx.anillos.push({ born: performance.now(), x: ANCLA_CASTILLO_YV.x, y: ANCLA_CASTILLO_YV.y });
        const dicen = ls.slice(0, 3).map((l, j) => `${ns[j]}, «${C.palabras[l]}»`).join('; ');
        toast(`${C.ic} <b>La cosa es la misma; la palabra viene después.</b> Tres niños de tres lenguas miraron ${C.n}, ${C.medio === 'contar' ? loYv(C) + ' contaron' : loYv(C) + ' dibujaron'} y al final ${loYv(C)} nombraron: ${dicen}. Los maestros hablaban alemán en una ciudad que hablaba francés, y llegaban niños de Suiza, de los Estados alemanes, de Francia y de España. ⭐ La ciudad lo comenta.`, 17000, { solo: 9000 });   // en el 3D, lo que viene detrás espera 9 s
      }
    }
  }
  /* LOS VISITANTES: llegan por las lecciones que salen enteras */
  const sig = VISITANTES_YV[S.visitasYv || 0];
  if (!S.visitaYv && sig && (S.entiendenYv || 0) >= sig.en) llegaVisitaYv(sig, silencioso);
  if (silencioso) return;
  const quien = n.n;
  fx.pops.push({ x: ANCLA_CASTILLO_YV.x, y: ANCLA_CASTILLO_YV.y - 0.8, txt: `${r === 'entiende' ? '💡' : r === 'medias' ? '½' : '🔁'} ${quien} · +${fmt(pago)} ${monIco()}`, born: performance.now() });
  if (r === 'entiende') { sfx.eureka(); if (!momento && !S.vioEntiendeYv) { S.vioEntiendeYv = true; toast(`💡 <b>${quien} entiende.</b> Miró ${C.n}, ${C.medio === 'contar' ? loYv(C) + ' contó' : loYv(C) + ' dibujó'} y al final dijo su nombre: de lo que se ve a lo que se entiende. Su familia paga la pensión entera, y el castillo aprende más con cada uno que entiende.`, 12000); } }
  else if (r === 'medias') { sfx.hito(); if (!S.vioMediasYv) { S.vioMediasYv = true; toast(`½ <b>${quien} entiende a medias.</b> ${C ? `${C.n.charAt(0).toUpperCase() + C.n.slice(1)} ${C.medio === 'contar' ? cosaYv(C, 'se cuenta, no se dibuja', 'se cuentan, no se dibujan') : cosaYv(C, 'se dibuja, no se cuenta', 'se dibujan, no se cuentan')}: ${C.que}.` : ''} Lo que la cosa enseña depende de la cosa: aprende, pero menos.`, 12000); } }
  else { sfx.polvo(); if (!S.vioRepiteYv) { S.vioRepiteYv = true; toast(`🔁 <b>${quien} repite.</b> Dijo la palabra antes de mirar la cosa, como en las escuelas de entonces, donde los niños recitaban palabras que no entendían: Pestalozzi lo llamaba hablar con la boca, sin pensar y sin mirar. Es rápido, y rinde poco: su familia paga una quinta parte.`, 12000); } }
  renderHUD(); guardar();
}
function llegaVisitaYv(V, silencioso) {
  S.visitaYv = { k: V.k, t: VISITA_DUR_YV };
  if (silencioso) return;
  sfx.visita();
  fx.pops.push({ x: PUERTA_YV.x + 0.6, y: PUERTA_YV.y + 0.4, txt: `${V.ic} ${V.n}`, born: performance.now() });
  toast(TXT_VISITA_YV[V.k].llega, 13000);
}
function seVaVisitaYv(silencioso) {
  const V = VISITANTES_YV.find(x => x.k === (S.visitaYv && S.visitaYv.k)); S.visitaYv = null;
  if (!V) return;
  S.visitasYv = (S.visitasYv || 0) + 1; S.rep = (S.rep || 0) + 1;
  if (silencioso) return;
  sfx.hito(); jubilo();
  toast(TXT_VISITA_YV[V.k].seVa + ` ⭐ +1, y el castillo aprende un ${Math.round(VISITA_BONO_YV * (seminarioYv() ? 2 : 1) * 100)} % más.`, 14000);
  renderHUD(); guardar();
}
/* lo que dice cada visitante al llegar y al irse (las fuentes, en docs/balance-epoca17.md) */
const TXT_VISITA_YV = {
  froebel: { llega: '🧸 <b>Llega Friedrich Fröbel</b> (1808), un joven de Turingia que viene como preceptor de tres muchachos y se queda dos años. Se sienta al fondo del patio a mirar una lección.',
    seVa: '🧸 <b>Fröbel se va de Yverdon</b> (1810). En 1837 abre en Bad Blankenburg un lugar para que los más chicos jueguen y se ocupen con cosas, y en 1840 lo llama kindergarten: el jardín de infancia.' },
  prusia: { llega: '🎓 <b>Llegan los maestros que manda Prusia</b> (1809): el reino, derrotado por Napoleón, quiere rehacer sus escuelas. Se quedan años a aprender el método.',
    seVa: '🎓 <b>Los maestros de Prusia vuelven a su país</b> a dirigir sus seminarios de maestros: Henning el de Köslin, Preuss el de Karalene. El método sale del castillo.' },
  owen: { llega: '🏭 <b>Llega Robert Owen</b> (1818), el dueño de las hilanderías de New Lanark, en Escocia, con el profesor Pictet de Ginebra. Mira una lección de cosas.',
    seVa: '🏭 <b>Owen vuelve a Escocia</b>, a la escuela que abrió en 1816 para los hijos de sus obreros, con clases para los más chicos. Es lo que viene después: la escuela de las fábricas.' }
};
function avanzarLeccionesYv(dt, silencioso) { // los relojes del gesto: llegan niños, esperan su lección, y cada lección termina
  if (!castilloYv()) return;
  if (!silencioso && typeof refrescarLeccion === 'function') refrescarLeccion();
  if (S.visitaYv && (S.visitaYv.t -= dt) <= 0) seVaVisitaYv(silencioso);
  // el primero llega casi enseguida (lo que se aprendió en Florencia: tras crear la pieza, nada que hacer en el patio)
  if (enPuertaYv() < cupoNinosYv()) { S.ninoT = (S.ninoT || 0) + dt; if (S.ninoT >= (S.ninoSigYv ? cadaNinoYv() : 3)) { S.ninoT = 0; entraNinoYv(silencioso); } }
  if (S.rousseau === 2) { S.soloT = (S.soloT || 0) + dt; if (S.soloT >= SOLO_CADA_YV) { S.soloT = 0; entraNinoYv(silencioso, true); } }   // ROUSSEAU: del paseo llegan los que descubren solos
  for (const n of ninosYv().slice()) {
    if (n.en) { n.t = Math.min(1, n.t + dt / n.dur); if (n.t >= 1) terminarLeccionYv(n, silencioso); continue; }
    if (!n.c) tomarCosaYv(n);                                                     // la cesta se llenó: el que esperaba con las manos vacías toma una
    n.w = (n.w || 0) + dt;
    if (n.solo && n.c && n.w >= SOLO_ARMA_YV) { armarYv(ninosYv().indexOf(n), mejorPasosYv(n), silencioso); continue; }   // ROUSSEAU: arma solo su lección
    if (silencioso) { const p = mejorPasosYv(n); if (p) { armarYv(ninosYv().indexOf(n), p, true); continue; } }   // mientras no estabas, lo razonable; el que no tiene cosa, espera como siempre
    if (n.w >= ESPERA_YV) {                                                       // nadie la armó: el ayudante le hace recitar
      const conCosa = n.c && n.p.length && PASOS_YV[n.p[0]].g === 'cosa';
      armarYv(ninosYv().indexOf(n), conCosa ? [n.p[0], 'nombrar'] : ['nombrar'], true);
      n.ayud = true;
      S.porDefectoYv = (S.porDefectoYv || 0) + 1;
      if (!silencioso && !S.vioDefectoYv) { S.vioDefectoYv = true; toast(conCosa ? `🗣️ <b>Nadie armó la lección de ${n.n}</b>, y un ayudante le dice el nombre: ya había mirado su cosa, así que entiende a medias. Para que entienda entero, ármala tú (toca el castillo).` : `🗣️ <b>Nadie armó la lección de ${n.n}</b>, y un ayudante le hace recitar la palabra, como en las escuelas de entonces: repite. Para que entienda, ármala tú (toca el castillo).`, 13000); }
    }
  }
}

/* ============================================================
   NEW LANARK (era18-plan): EL GESTO, LA CAMPANA DE LA FÁBRICA.
   Con la hilandería de Dale (105) llegan los NIÑOS DE LA ALDEA (NINOS_NL, en 09n-newlanark: cuatro, uno más por etapa de
   la hilandería y dos más con el Institute). Cada mañana suena la campana y esperan destino: el jugador lo decide en el
   modal táctil #jornada de jugar.html, niño por niño:
   - A LA HILANDERÍA: algodón (el material de la época) y recursos hoy, al final del turno. Cuánto rinde depende de su edad,
     de si sabe leer (tres días de escuela) y de cuántos días seguidos lleva en el molino: el segundo rinde menos, el
     cuarto mucho menos; cada día de escuela que lleva, rinde más (el buen negocio de Owen), y la aldea con carácter también. EL MONITOR SILENCIOSO (106) lo hace VISIBLE: junto a cada niño que estuvo en el molino, su taco de
     color (blanco, amarillo, azul, negro) según cómo le fue ayer; sin castigo, solo se ve (y la aldea rinde más sin gritos).
   - A LA ESCUELA: saber mañana (el saber de la jornada y el CARÁCTER: cada día de escuela sube lo que la aldea aprende,
     `caracterBono`, con tope) y descanso del molino. La escuela GASTA ALGODÓN al empezar el día: sin algodón no hay con qué
     pagarla y el niño aprende muy poco. Tiene lugares (dos; tres más con el Institute): apretados, cada uno entiende menos.
     Con la escuela de párvulos (107), los menores de siete van a su sala: gastan la mitad, aprenden la mitad y suben el
     ánimo (el canto y el juego).
   LOS EXTREMOS PIERDEN: todos al molino, la aldea produce y no aprende, se cansa (más de la mitad en el molino baja el tope
   del ánimo, `animoNl`) y los tacos se vuelven negros; todos a la escuela, no hay algodón para sostenerla: solo entra el poco
   que hilan los mayores (ADULTOS_ALG_NL), y la aldea avanza, pero despacio.
   COZY: si nadie decide en ESPERA_NL segundos, cada niño sigue donde estuvo ayer (el nuevo, al molino: es lo que la fábrica
   pide). Nada se rompe por no mirar. EL ATAJO «A cada uno lo suyo» (desde la tercera mañana) llama al capataz: reparte por
   edad (los de diez o más al molino, los menores a la escuela) y empieza la jornada; su costo, a la vista: no mira el taco.
   OWEN (la regla que transforma, para siempre): los menores de diez no van a la hilandería y la jornada se acorta (el molino
   da menos algodón pero cansa la mitad y paga lo mismo, la escuela rinde más, el ánimo sube y el carácter llega más alto). ⚖️ Lo presentó como humanidad y como buen negocio, y era el dueño.
   LOS MONITORES DE LANCASTER (109): una elección en el modal: con monitores caben el doble en la escuela y cada uno gasta la
   mitad de algodón, pero entiende bastante menos. LA LEY DE FÁBRICAS (110): los menores de trece que van al molino tienen
   también sus dos horas de escuela; y el Institute (108), su escuela de noche para los que trabajan.
   Las cifras y su porqué: docs/balance-epoca18.md.
   ============================================================ */
const ESPERA_NL = 60, TURNO_NL = 40, ATAJO_DESDE_NL = 2, ALGODON_INICIAL_NL = 3;   // un minuto de juego espera la campana; el turno dura 40 s; el atajo, desde la tercera mañana; el almacén de Dale ya tiene algodón para los primeros días de escuela
const ALG_HIL_NL = 1, PAGA_HIL_NL = 1100, SABER_S_NL = 10, PAR_VALE_NL = 0.5, SIN_ALGODON_NL = 0.3;   // por niño y por jornada: un algodón y 🏺 en el molino; diez segundos de la tasa en la escuela; el párvulo, la mitad; sin algodón, la escuela enseña un 30 %
const OWEN_HIL_NL = 0.85, OWEN_ESC_NL = 1.5, OWEN_EDAD_NL = 10, OWEN_ANIMO_NL = 10, OWEN_CANSA_NL = 0.5, OWEN_CAR_NL = 0.3;   // OWEN: la jornada más corta (el molino da un 15 % menos de algodón, aunque paga lo mismo: su «buen negocio»), la escuela un 50 % más, nadie menor de diez al molino, +10 de tope de ánimo, el molino cansa la mitad (el taco empeora cada dos días) y el carácter de la aldea puede llegar más alto (+30 % de tope)
const MONITOR_HIL_NL = 1.15, LEER_DIAS_NL = 3, LEER_PASO_NL = 0.1, LEER_TOPE_NL = 0.5;   // el monitor silencioso: la conducta sin gritos, +15 % en el molino; cada día de escuela, el niño rinde un 10 % más en el molino (tope +50 %: el buen negocio de Owen); con tres, sabe leer
const CUPO_ESC_NL = 2, INSTITUTE_CUPO_NL = 2, INSTITUTE_ESC_NL = 1.2, NOCHE_NL = 0.15, LEY_ESC_NL = 0.25, LEY_EDAD_NL = 13, PARVULOS_EDAD_NL = 7;
const LANC_CUPO_NL = 2, LANC_ALG_NL = 0.5, LANC_ESC_NL = 0.55;   // LANCASTER: el doble de lugares, la mitad de algodón, un 45 % menos de lo que entiende cada uno
const CAR_PASO_NL = 0.01, CAR_TOPE_NL = 0.6, CANSANCIO_NL = 30, PARVULO_ANIMO_NL = 3;   // cada día de escuela, +1 % a lo que aprende y lo que rinde la aldea (el saber y el molino; tope +60 %, +90 % con Owen); todos en el molino, −30 de tope de ánimo; cada párvulo, +3 (tope +9)
const ADULTOS_ALG_NL = 2, ADULTOS_PAGA_NL = 1500;   // LOS MAYORES HILAN IGUAL: los adultos de la aldea también trabajan en los molinos, así que cada turno entra un poco de algodón y de recursos aunque ningún niño vaya (un piso lento: «todos a la escuela» cierra, más despacio)
const TACO_F_NL = { blanco: 1, amarillo: 0.9, azul: 0.72, negro: 0.5 };
/* DÓNDE se enseña cada saber de New Lanark */
const LUGAR_NL = { hilanderia: 'en los molinos', monitor: 'en el molino', parvulos: 'en la sala de párvulos', institute: 'en el Institute', lancasterNl: 'en la escuela', leyfabricas: 'en la aldea' };
function lugarNl(id) { return LUGAR_NL[id] || 'en New Lanark'; }
function tecNl(i) { return S.era === 18 && S.tecs[i] && S.tecs[i].fase === 'meseta'; }
function hilanderiaNl() { return tecNl(105); }                       // abre la campana (llegan los niños)
function monitorNl() { return tecNl(106); }                          // los tacos se ven, y el molino rinde más
function parvulosNl() { return tecNl(107); }                         // la sala de los menores de siete
function instituteNl() { return tecNl(108); }                        // más lugares en la escuela, dos niños más y la escuela de noche
function lancasterNl() { return tecNl(109); }                        // la elección de los monitores
function leyNl() { return tecNl(110); }                              // los menores de trece del molino, a la escuela dos horas
function ninosNl() { return S.era === 18 ? (S.ninosNl || []) : []; }
function campanaNl() { return S.era === 18 && !!S.jornadaNl && S.jornadaNl.fase === 'campana'; }   // sonó la campana: los niños esperan destino
function turnoNl() { return S.era === 18 && !!S.jornadaNl && S.jornadaNl.fase === 'turno'; }
function owenNl() { return S.era === 18 && S.owen === 2; }
function monitoresNl() { return lancasterNl() && !!S.monitoresNl; }
function cupoNinosNl() { return hilanderiaNl() ? Math.min(NINOS_NL.length, 4 + nivelTec(105) + (instituteNl() ? 2 : 0)) : 0; }
function cupoEscNl() { return (CUPO_ESC_NL + (instituteNl() ? INSTITUTE_CUPO_NL : 0)) * (monitoresNl() ? LANC_CUPO_NL : 1); }
function vaParvulosNl(n) { return parvulosNl() && n.e < PARVULOS_EDAD_NL; }
function destinoNl(n) { return n.d === 'esc' && vaParvulosNl(n) ? 'par' : n.d; }   // adónde va de verdad: el menor de siete que va a la escuela, con la sala de párvulos, va a su sala
function puedeHilNl(n) { return !(owenNl() && n.e < OWEN_EDAD_NL) && !(leyNl() && n.e < 9); }
function edadHilNl(e) { return e >= 12 ? 1 : e >= 10 ? 0.85 : e >= 8 ? 0.65 : 0.45; }
function tacoDeNl(racha) { return racha <= 1 ? 'blanco' : racha <= 2 ? 'amarillo' : racha <= 3 ? 'azul' : 'negro'; }   // la racha cuenta el cansancio: un día de molino es uno (medio con Owen)
function cansaNl() { return owenNl() ? OWEN_CANSA_NL : 1; }
function sabeLeerNl(n) { return (n.dEsc || 0) >= LEER_DIAS_NL; }
/* lo que un niño rendiría hoy en el molino: su edad, cuántos días seguidos lleva (el taco de mañana), si sabe leer, el
   monitor silencioso y la regla de Owen */
function leerNl(n) { return 1 + Math.min(LEER_TOPE_NL, LEER_PASO_NL * (n.dEsc || 0)); }
function rindeHilNl(n) { return edadHilNl(n.e) * TACO_F_NL[tacoDeNl((n.racha || 0) + cansaNl())] * leerNl(n) * caracterBono() * (monitorNl() ? MONITOR_HIL_NL : 1); }
function cuentaNl() { const c = { hil: 0, esc: 0, par: 0 }; for (const n of ninosNl()) c[n.hoy || destinoNl(n)]++; return c; }
function enEscuelaNl() { return cuentaNl().esc; }
/* el ánimo sigue a lo que de verdad pasó: durante el turno, a quiénes están en el molino; mientras suena la campana, al turno
   anterior; y antes de la primera jornada, a nada (el tope caía 30 apenas llegaban los niños, por el destino por defecto, sin
   que nadie hubiera decidido aún) */
function cuentaHechaNl() { if (turnoNl()) return cuentaNl(); const U = S.ultimaNl; return U ? { hil: U.hil || 0, esc: U.esc || 0, par: U.par || 0 } : { hil: 0, esc: 0, par: 0 }; }
function cansancioNl() { const c = cuentaHechaNl(), N = c.hil + c.esc + c.par; if (!N) return 0; return Math.round(CANSANCIO_NL * Math.max(0, c.hil / N - 0.5) * 2); }
function animoNl() { // el tope del ánimo en New Lanark: el molino lo cansa, la sala de párvulos y Owen lo suben
  if (S.era !== 18 || !hilanderiaNl()) return 0;
  return -cansancioNl() + Math.min(9, PARVULO_ANIMO_NL * cuentaHechaNl().par) + (owenNl() ? OWEN_ANIMO_NL : 0);
}
function caracterBono() { return S.era === 18 ? 1 + Math.min(CAR_TOPE_NL + (owenNl() ? OWEN_CAR_NL : 0), CAR_PASO_NL * (S.formadosNl || 0)) : 1; }   // lo que aprende la aldea, con cada día de escuela
function escuelaAtiendeNl() { return S.era === 18 ? Math.floor(0.5 * (S.formadosNl || 0)) : 0; }   // cada dos días de escuela, uno más que aprende bien en la aldea
function atajoNlListo() { return (S.jornadasNl || 0) >= ATAJO_DESDE_NL; }
function porDefectoNl(n) { return puedeHilNl(n) ? 'hil' : 'esc'; }   // la fábrica llama al molino: el niño nuevo va a la hilandería, salvo que la regla lo impida
function capatazNl(n) { return n.e >= OWEN_EDAD_NL && puedeHilNl(n) ? 'hil' : 'esc'; }   // EL ATAJO: el capataz reparte por edad, sin mirar el taco
/* el algodón que pide la escuela hoy: uno por niño (la mitad con los monitores de Lancaster) y medio por párvulo */
function costoAlgNl(n, dd = destinoNl(n)) { return dd === 'hil' ? 0 : dd === 'par' ? PAR_VALE_NL : monitoresNl() ? LANC_ALG_NL : 1; }
function algodonHoyNl() { return Math.ceil(ninosNl().reduce((a, n) => a + costoAlgNl(n), 0) - 1e-9); }
/* LO RAZONABLE (la ausencia y el bot): los que la regla no deja, los menores de nueve (rinden poco en el molino) y los que
   llevan tres días seguidos de molino (taco azul) a la escuela; los demás, al molino. Si la escuela no cabe o el algodón no
   alcanza, los mayores vuelven al molino */
function mejorDestinosNl() {
  const N = ninosNl(), d = N.map(n => !puedeHilNl(n) || n.e < 9 || (n.racha || 0) >= 3 ? 'esc' : 'hil');
  const dd = i => d[i] === 'esc' && vaParvulosNl(N[i]) ? 'par' : d[i];
  const costo = () => Math.ceil(N.reduce((a, n, i) => a + costoAlgNl(n, dd(i)), 0) - 1e-9), enEsc = () => N.filter((n, i) => dd(i) === 'esc').length;
  const mov = N.map((n, i) => i).filter(i => d[i] === 'esc' && puedeHilNl(N[i])).sort((a, b) => N[b].e - N[a].e);
  for (const i of mov) { if (costo() <= (S.mats.algodon || 0) && enEsc() <= cupoEscNl()) break; d[i] = 'hil'; }
  return d;
}
function entraNinoNl(silencioso) {
  S.ninosNl = S.ninosNl || [];
  const D = NINOS_NL[S.ninosNl.length]; if (!D) return;
  const n = { n: D.n, e: D.e, nina: !!D.nina, k: S.ninosNl.length, d: null, ayer: null, racha: 0, dEsc: 0, taco: null };
  n.d = porDefectoNl(n);
  S.ninosNl.push(n);
  if (!silencioso && S.ninosNl.length > 4) fx.pops.push({ x: CAMPANA_NL.x, y: CAMPANA_NL.y - 0.6, txt: `🧒 llega ${n.n}, ${n.e} años`, born: performance.now() });
}
function sonarCampanaNl(silencioso) { // la mañana: llegan los que caben, y cada uno vuelve a esperar donde estuvo ayer
  while (ninosNl().length < cupoNinosNl()) entraNinoNl(silencioso);
  for (const n of ninosNl()) { n.d = n.ayer || n.d || porDefectoNl(n); if (n.d === 'hil' && !puedeHilNl(n)) n.d = 'esc'; n.elegido = false; }
  S.jornadaNl = { fase: 'campana', t: 0 };
  if (silencioso) return;
  sfx.campana();
  fx.pops.push({ x: CAMPANA_NL.x, y: CAMPANA_NL.y - 0.8, txt: '🔔 la campana', born: performance.now() });
  if (!S.vioCampanaNl) { S.vioCampanaNl = true; toast('🔔 <b>Suena la campana de la fábrica.</b> Los niños de la aldea esperan destino: <b>toca la campana y decide adónde va cada uno</b>. A la hilandería, algodón y recursos hoy; a la escuela, saber mañana (pero la escuela gasta algodón). Si nadie decide en un minuto, cada uno sigue donde estuvo ayer.', 16000); }
}
function elegirDestinoNl(i, d) { // EL GESTO: este niño, hoy, al molino o a la escuela
  const n = ninosNl()[i];
  if (!campanaNl() || !n || !DESTINOS_NL[d]) return false;
  const dd = d === 'par' ? 'esc' : d;
  if (dd === 'hil' && !puedeHilNl(n)) return false;
  n.d = dd; n.elegido = true;
  sfx.tap(); renderHUD(); guardar();
  return true;
}
function elegirMonitoresNl(si) { // LANCASTER: la escuela de masas, sí o no
  if (!lancasterNl()) return false;
  S.monitoresNl = !!si;
  if (si && !S.vioMonitoresNl) { S.vioMonitoresNl = true; toast(`👥 <b>Los monitores de Lancaster.</b> Los mayores enseñan a los menores: en la escuela caben el doble (${cupoEscNl()}) y cada uno gasta la mitad de algodón. ⚖️ Pero entiende bastante menos: se repite lo que el monitor acaba de aprender, de memoria y en fila.`, 14000); }
  sfx.tap(); renderHUD(); guardar();
  return true;
}
function empezarJornadaNl(silencioso, como = 'mano') { // la campana deja de sonar: cada uno a su lugar, y la escuela se paga en algodón
  if (!campanaNl()) return false;
  for (const n of ninosNl()) if (n.d === 'hil' && !puedeHilNl(n)) n.d = 'esc';   // una regla nueva (Owen, la Ley) a media mañana: el que ya no puede ir al molino va a la escuela
  const N = ninosNl().map(n => (n.hoy = destinoNl(n), n));
  let usa = 0;
  for (const n of N) { n.pago = true; if (n.hoy === 'hil') continue; const q = costoAlgNl(n, n.hoy); if (Math.ceil(usa + q - 1e-9) <= (S.mats.algodon || 0)) usa += q; else { n.pago = false; S.sinAlgodonNl = (S.sinAlgodonNl || 0) + 1; } }
  S.mats.algodon = Math.max(0, (S.mats.algodon || 0) - Math.ceil(usa - 1e-9));
  S.jornadaNl = { fase: 'turno', t: 0, como };
  if (como === 'mano') S.mananasNl = (S.mananasNl || 0) + 1; else if (como === 'atajo') S.atajoNl = (S.atajoNl || 0) + 1; else if (como === 'defecto') S.porDefectoNl = (S.porDefectoNl || 0) + 1;
  if (silencioso) return true;
  if (usa > 0) debitoMat('algodon', Math.ceil(usa - 1e-9));
  const c = cuentaNl();
  fx.pops.push({ x: CAMPANA_NL.x, y: CAMPANA_NL.y - 0.6, txt: `🏭 ${c.hil} · 📖 ${c.esc}${c.par ? ` · 🎵 ${c.par}` : ''}`, born: performance.now() });
  if (como === 'defecto' && !S.vioDefectoNl) { S.vioDefectoNl = true; toast('🔔 <b>Nadie decidió esta mañana</b>, y cada niño siguió donde estuvo ayer (el que llegó nuevo, al molino: es lo que la fábrica pide). Nada se rompe; pero la mañana se fue esperando. Para elegir, toca la campana.', 13000); }
  const sin = N.filter(n => !n.pago).length;
  if (sin && !S.vioSinAlgodonNl) { S.vioSinAlgodonNl = true; toast(`🧵 <b>No alcanzó el algodón para la escuela.</b> ${sin === 1 ? 'Un niño fue' : sin + ' niños fueron'} sin con qué pagarla: hoy aprende${sin === 1 ? '' : 'n'} muy poco. El algodón lo trae la hilandería: alguien tiene que ir al molino.`, 13000); }
  renderHUD(); guardar();
  return true;
}
function repartirNl(silencioso = false) { // EL ATAJO: a cada uno lo suyo, según el capataz (por edad), y que empiece la jornada
  if (!campanaNl()) return 0;
  for (const n of ninosNl()) n.d = capatazNl(n);
  const k = ninosNl().length;
  empezarJornadaNl(silencioso, 'atajo');
  if (!silencioso && !S.vioAtajoNl) { S.vioAtajoNl = true; toast('✨ <b>A cada uno lo suyo.</b> El capataz reparte por edad: los de diez años o más al molino, los menores a la escuela. ⚖️ Ojo: no mira el taco. El que lleva días seguidos en el molino sigue ahí, cada vez más cansado.', 14000); }
  return k;
}
function terminarJornadaNl(silencioso) { // el turno termina: el molino deja algodón y recursos; la escuela, saber y carácter
  const tz = tasa(), N = ninosNl();
  const nEsc = N.filter(n => n.hoy === 'esc').length, ef = nEsc ? Math.min(1, cupoEscNl() / nEsc) : 1;
  let alg = ADULTOS_ALG_NL, pre = ADULTOS_PAGA_NL, apr = 0, form = 0, negros = 0;   // lo de los mayores, que hilan igual
  const c = { hil: 0, esc: 0, par: 0 };
  for (const n of N) {
    const dd = n.hoy || destinoNl(n); c[dd]++;
    if (dd === 'hil') {
      const f = rindeHilNl(n); alg += ALG_HIL_NL * f * (owenNl() ? OWEN_HIL_NL : 1); pre += PAGA_HIL_NL * f;   // OWEN: la jornada corta da menos algodón, y el molino paga lo mismo (⚖️ su «buen negocio»)
      n.racha = (n.racha || 0) + cansaNl(); n.seg = (n.seg || 0) + 1; n.taco = tacoDeNl(n.racha); if (n.taco === 'negro') negros++;
      const x = (instituteNl() ? NOCHE_NL : 0) + (leyNl() && n.e < LEY_EDAD_NL ? LEY_ESC_NL : 0);   // la escuela de noche del Institute y las dos horas de la Ley
      apr += x * SABER_S_NL; form += x;
      S.diasHilNl = (S.diasHilNl || 0) + 1;
    } else {
      const m = (n.pago === false ? SIN_ALGODON_NL : 1) * (owenNl() ? OWEN_ESC_NL : 1) * (dd === 'par' ? PAR_VALE_NL : ef * (monitoresNl() ? LANC_ESC_NL : 1) * (instituteNl() ? INSTITUTE_ESC_NL : 1));
      apr += m * SABER_S_NL; form += m;
      n.racha = 0; n.seg = 0; n.taco = null;
      if (dd === 'esc') { n.dEsc = (n.dEsc || 0) + 1; S.diasEscNl = (S.diasEscNl || 0) + 1; } else S.diasParNl = (S.diasParNl || 0) + 1;
    }
    n.ayer = n.d; n.hoy = null; n.pago = null;
  }
  S.algFracNl = (S.algFracNl || 0) + alg;
  const algI = Math.floor(S.algFracNl + 1e-9); S.algFracNl -= algI; S.mats.algodon = (S.mats.algodon || 0) + algI;
  const preI = Math.round(pre * (1 + 0.01 * S.rep)), b = Math.round(tz * apr);
  S.pre += preI; S.apr += b; S.aprTotal += b;
  S.formadosNl = (S.formadosNl || 0) + form; S.jornadasNl = (S.jornadasNl || 0) + 1;
  S.ultimaNl = { hil: c.hil, esc: c.esc, par: c.par, alg: algI, pre: preI, negros };
  if (!silencioso) {
    fx.pops.push({ x: HILANDERIA_NL.x, y: HILANDERIA_NL.y - 0.8, txt: `🏭 +${algI} 🧵 · +${fmt(preI)} ${monIco()}`, born: performance.now() });
    if (c.esc + c.par) fx.pops.push({ x: ESCUELA_NL.x, y: ESCUELA_NL.y - 0.8, txt: `📖 +${fmtS(b)} 📖`, born: performance.now() });
    if (!S.vioJornadaNl) { S.vioJornadaNl = true; toast(`🏭 <b>Termina el turno.</b> El molino dejó <b>${algI} 🧵</b> y <b>${fmt(preI)} ${monIco()}</b>${c.esc + c.par ? `; la escuela, saber, y cada día de escuela sube lo que la aldea aprende (hoy, un <b>${Math.round((caracterBono() - 1) * 100)}%</b> más)` : ''}. El que lleva días seguidos en el molino rinde menos: mañana, otra campana.`, 13000); }
    if (monitorNl() && c.hil && !S.vioTacoNl) { S.vioTacoNl = true; toast('🟨 <b>El monitor silencioso.</b> Junto a cada niño que estuvo en el molino, su taco: blanco, amarillo, azul o negro, según cuántos días seguidos lleva en el molino. Nadie grita ni castiga: solo se ve. El que lleva muchos días se pone azul y negro, y rinde menos; un día de escuela lo descansa.', 14000); }
    if (cansancioNl() > 0 && !S.vioCansancioNl) { S.vioCansancioNl = true; toast(`😮‍💨 <b>La aldea está cansada.</b> Más de la mitad de los niños en el molino baja el ánimo (el tope, −${cansancioNl()}), y con el ánimo bajo se aprende más lento.`, 12000); }
    if (c.par && !S.vioParvulosNl) { S.vioParvulosNl = true; toast('🎵 <b>La sala de párvulos.</b> Los menores de siete cantan, bailan, marchan y juegan en el patio: gastan la mitad de algodón, aprenden la mitad y le suben el ánimo a la aldea.', 13000); }
  }
  sonarCampanaNl(silencioso);
}
function avanzarJornadaNl(dt, silencioso) { // los relojes del gesto: la campana espera, el turno corre
  if (!hilanderiaNl()) return;
  if (!S.jornadaNl) { if (!S.almacenNl) { S.almacenNl = true; S.mats.algodon = Math.max(S.mats.algodon || 0, ALGODON_INICIAL_NL); } sonarCampanaNl(silencioso); }
  if (!silencioso && typeof refrescarJornada === 'function') refrescarJornada();
  if (leyNl() && !S.vioLeyNl && !silencioso) { S.vioLeyNl = true; toast('📜 <b>Ahora es ley.</b> Lo que en New Lanark decidía el patrón, desde 1833 lo manda el Parlamento a todas las hilanderías: ningún menor de nueve en el molino, y los menores de trece que trabajan, dos horas de escuela cada día. En la campana se ve: el botón del molino dice «por ley», y los niños del molino tienen sus dos horas.', 15000); }
  const J = S.jornadaNl; J.t += dt;
  if (J.fase === 'campana') {
    if (silencioso) { const d = mejorDestinosNl(); ninosNl().forEach((n, i) => { n.d = d[i]; }); empezarJornadaNl(true, 'ausente'); }   // mientras no estabas, lo razonable
    else if (J.t >= ESPERA_NL) empezarJornadaNl(false, 'defecto');                                                                    // nadie decidió: cada uno, donde estuvo ayer
  } else if (J.t >= TURNO_NL) terminarJornadaNl(silencioso);
}
/* ============================================================
   SANTINIKETAN (era11-santiniketan-plan): EL GESTO, PLANTAR EL AULA.
   Con la escuela bajo los árboles (112) se abre la khoai, la tierra roja del áshram: una grilla de 4 × 3 hoyos (`S.hoyosSn`;
   con Sriniketan, 116, cuatro más en Surul, lejos de toda sombra). En el modal táctil #siembra de jugar.html se toca un hoyo y
   se elige qué plantar con las semillas 🫘 (el material):
   - EL ÁRBOL (caro) tarda y después es un aula: brote, joven (medio corro) y grande (un corro entero). Cada aula sube lo que
     aprende el áshram (`escuelaBonoSn`) y atiende a seis niños más (`corrosAtiendenSn`, por muidAtiende).
   - EL BANCAL (barato) rinde ya: en cuanto prende, los niños que lo trabajan aprenden haciendo (`bancalesBonoSn`), y cada
     estación da su cosecha (una semilla mientras quede hoyo libre). Con el taller (113), la cosecha se vende cada estación (🏺),
     hasta lo que alcanzan a trabajar los corros (2,6 bancales por aula), y en la feria de invierno, el triple.
   - LA SOMBRA: un árbol joven o grande da sombra a las cuatro casillas de su lado; un bancal a la sombra da la mitad.
   - LA LLUVIA: lo que se planta en la estación de lluvias prende solo y crece más rápido; lo que se planta en seco pide riego:
     dos niños cargan cántaros y dejan su corro el resto de esa estación (medio corro menos por cada planta regada).
   ⚖️ LA ELECCIÓN REAL: aulas mañana (árboles) o saber y materia hoy (bancales), y dónde, para que no se estorben. LOS EXTREMOS
   PIERDEN. COZY: si hay 4 semillas o más y nadie siembra en un minuto (de segundos reales, quieto con una ficha abierta; y no
   con las lluvias encima), los niños plantan solos bancales en los hoyos libres con más sol, de a uno. Nada se seca ni se
   muere. EL ATAJO «Plantar en hileras» alterna una hilera de árboles y una de bancales, como una plantación, sin mirar la
   sombra; la tarjeta de cierre cuenta los bancales que quedaron a la sombra.
   TAGORE (la regla que transforma, para siempre): EL BOSQUECILLO CANTA. Tres o más árboles grandes que se tocan forman un
   kunja; cada estación su corro estrena la canción de esa estación (renombre) y sus árboles enseñan la mitad más.
   Las cifras y su porqué: docs/balance-epoca11.md.
   ============================================================ */
const ARBOL_JOVEN_SN = 80, ARBOL_GRANDE_SN = 200, LLUVIA_X_SN = 1.5;      // segundos de juego hasta joven y grande; con las lluvias prende ya joven («una etapa antes») y crece la mitad más rápido
const AULA_JOVEN_SN = 0.5, AULA_GRANDE_SN = 1, KUNJA_X_SN = 1.5, VISVA_X_SN = 1.25, CHHATIM_AULAS_SN = 2;   // medio corro, un corro; el kunja (con Tagore), Visva-Bharati; los dos chhatim de la llegada
const ALFA_SN = 0.08, ATIENDE_SN = 6, RIEGO_SN = 0.5;                     // cuánto sube lo que aprende el áshram por cada aula de más; niños que atiende cada aula; el corro que deja quien riega
const COSECHA_X_SN = 0.24, COSECHA_MIN_SN = 40, SOMBRA_SN = 0.6, TALLER_X_SN = 1.25;   // cuánto sube lo que aprende el áshram por cada bancal que ya da (aprender haciendo); desde qué edad da; lo que da a la sombra; con el taller
const LLUVIA_COSECHA_SN = 1.5, PAGA_SN = 1500, FERIA_X_SN = 3, TALLER_POR_AULA_SN = 2.6;   // la cosecha del arroz (al terminar las lluvias); lo que paga cada cosecha que vende el taller; en la feria de invierno; el taller vende la cosecha de 2,6 bancales por aula (los corros trabajan en el taller; era 1,5 y 2: con el pulido del final más corto y lo que venden los corros, todo bancal y el automático perdían un 22-25 %)
const PAGA_AULA_SN = 200;   // lo que los corros hacen bajo los árboles (cestos, telas, cerámica) se vende en el taller cada estación: 🏺 por aula sobre los dos chhatim; en la feria, el triple (tercera ronda: quien planta árboles y no bancales también junta 🏺)
function pagaAulaSn() { return PAGA_AULA_SN; }
const ESPERA_LLUVIA_SN = 60;   // la política que gana espera las lluvias para los árboles solo si llegan antes de esto; y con las lluvias así de cerca, los niños no plantan solos
const TAGORE_SOLO_SN = 45;   // si nadie lo recibe en este rato (y alcanza el 📖, sin un saber juntando polvo), llega caminando solo
const TAGORE_VIAJE_SN = 60;   // Tagore llega este rato después de las fiestas de las estaciones: de vuelta de un viaje, hacia el minuto 8 (era 110 s; la partida a mano lo vio llegar en el 16)
/* EL PULIDO DEL FINAL (partida a mano: 11 min de puro pulido, una acción por etapa): con Sriniketan creado (el último saber, como el
   Congreso de París), la escuela y la aldea trabajan a la par: pulir cualquier saber de la época cuesta y tarda menos
   (PULIR_ALDEA_SN), y una etapa pulida sigue sola con la siguiente si alcanza el 📖 sin tocar lo que espera formarse
   (encadenarPulidoSn, en tick). Lo dicen el aviso de Sriniketan, su «Además» y la consejera */
const PULIR_ALDEA_SN = 0.65;   // tercera ronda: era 0,5 (con los 🏺 de los corros el bot bajaba de 16)
function pulirAldeaSn() { return S.era === 11 && S.tecs[116] && S.tecs[116].fase !== 'sin'; }
function pulirSnX() { return pulirAldeaSn() ? PULIR_ALDEA_SN : 1; }
function encadenarPulidoSn(i) {   // la etapa siguiente del mismo saber, sola, si alcanza el 📖 (sin el aviso de cada etapa: lo dice el de la etapa pulida)
  const t = S.tecs[i], T = BALANCE.tecnologias[i];
  const reserva = saberesEpoca(11).filter(j => S.tecs[j].fase === 'novedad' || S.tecs[j].fase === 'valle').reduce((a, j) => a + BALANCE.tecnologias[j].formCosto, 0);   // nunca se come el 📖 de formar lo que espera
  if (!pulirAldeaSn() || T.era !== 11 || t.fase !== 'meseta' || (t.nivel || 0) >= 3 || t.prof > 0 || S.apr < profCosto(i) + reserva) return false;
  S.apr -= profCosto(i); t.profDur = Math.round(T.formDur * 0.7 * (1 - tamborRitmo()) * pulirSnX()); t.prof = t.profDur; return true;
}
const AUTO_SN = 60, AUTO_SIGUE_SN = 4, SEMILLAS_INICIAL_SN = 4, SOBRAN_SN = 9, AUTO_DESDE_SN = 4;   // las luces dejan de traer semillas con 9; si hay 4 o más y nadie siembra en un minuto, los niños plantan solos bancales al sol, de a uno, mientras alcance
function chhatimSn() { return S.era === 11 && S.tecs[111] && S.tecs[111].fase !== 'sin'; }
function siembraAbierta() { return S.era === 11 && S.tecs[112] && S.tecs[112].fase === 'meseta'; }
function tallerSnListo() { return S.era === 11 && S.tecs[113] && S.tecs[113].fase === 'meseta'; }
function fiestasSnListas() { return S.era === 11 && S.tecs[114] && S.tecs[114].fase === 'meseta'; }
function visvaLista() { return S.era === 11 && S.tecs[115] && S.tecs[115].fase === 'meseta'; }
function surulAbierto() { return S.era === 11 && S.tecs[116] && S.tecs[116].fase === 'meseta'; }
function kunjaActivo() { return S.era === 11 && S.tagore === 2 && !S.sinTagoreSn; }   // `sinTagoreSn`: solo la ablación del bot
function hoyosSn() { if (!S.hoyosSn) S.hoyosSn = Array.from({ length: 16 }, () => null); return S.hoyosSn; }
function hoyosDisponiblesSn() { return surulAbierto() ? 16 : 12; }
function etapaArbolSn(h) { return !h || h.p !== 'arbol' ? -1 : h.e >= ARBOL_GRANDE_SN ? 2 : h.e >= ARBOL_JOVEN_SN ? 1 : 0; }   // 0 brote · 1 joven · 2 grande
function vecinosSn(i) { if (i >= 12) return [i - 1, i + 1].filter(j => j >= 12 && j < 16); const c = i % 4, f = Math.floor(i / 4), r = []; if (c > 0) r.push(i - 1); if (c < 3) r.push(i + 1); if (f > 0) r.push(i - 4); if (f < 2) r.push(i + 4); return r; }
function sombraSn(i) { const H = hoyosSn(); return vecinosSn(i).some(j => etapaArbolSn(H[j]) >= 1); }   // un árbol joven o grande da sombra a las cuatro casillas de su lado
function kunjasSn() {   // los grupos de tres o más árboles grandes que se tocan (en la khoai)
  const H = hoyosSn(), vis = new Set(), grupos = [];
  for (let i = 0; i < 16; i++) { if (vis.has(i) || etapaArbolSn(H[i]) !== 2) continue; const g = [], pila = [i]; vis.add(i);
    while (pila.length) { const k = pila.pop(); g.push(k); for (const j of vecinosSn(k)) if (!vis.has(j) && etapaArbolSn(H[j]) === 2) { vis.add(j); pila.push(j); } }
    if (g.length >= 3) grupos.push(g); }
  return grupos;
}
function enKunjaSn(i) { return kunjaActivo() && kunjasSn().some(g => g.includes(i)); }
function aulasSn() {   // las aulas del áshram: los dos chhatim, y los árboles de la khoai (medio corro el joven, uno entero el grande; el kunja, la mitad más)
  const H = hoyosSn(), enK = new Set(kunjaActivo() ? kunjasSn().flat() : []);
  let a = CHHATIM_AULAS_SN;
  H.forEach((h, i) => { const e = etapaArbolSn(h); if (e === 1) a += AULA_JOVEN_SN; else if (e === 2) a += AULA_GRANDE_SN * (enK.has(i) ? KUNJA_X_SN : 1); });
  a *= visvaLista() ? VISVA_X_SN : 1;
  a -= RIEGO_SN * H.filter(h => h && h.riego > 0).length;   // los que cargan cántaros dejan su corro
  return Math.max(0, a);
}
function unidadesBancalSn() { const H = hoyosSn(); let u = 0; H.forEach((h, i) => { if (h && h.p === 'bancal' && h.e >= COSECHA_MIN_SN) u += sombraSn(i) ? SOMBRA_SN : 1; }); return u; }   // los bancales que ya dan (los de la sombra, la mitad)
function aulasBonoSn() { return S.era === 11 ? 1 + ALFA_SN * Math.max(0, aulasSn() - CHHATIM_AULAS_SN) : 1; }   // lo que suben las aulas bajo los árboles
function bancalesBonoSn() { return S.era === 11 && siembraAbierta() ? 1 + COSECHA_X_SN * unidadesBancalSn() * (tallerSnListo() ? TALLER_X_SN : 1) : 1; }   // aprender haciendo: los niños que trabajan los bancales (y, con el taller, lo que sale de sus manos)
function escuelaBonoSn() { return aulasBonoSn() * bancalesBonoSn(); }
function corrosSn() { return Math.round(aulasSn()); }   // lo que se dice: corros enteros (aulasSn cuenta medio corro por árbol joven y la mitad más en el kunja)
function corrosAtiendenSn() { return S.era === 11 && siembraAbierta() ? Math.floor(ATIENDE_SN * aulasSn()) : 0; }
function grandesSn() { return hoyosSn().filter(h => etapaArbolSn(h) === 2).length; }
function semillasPorLuzSn() { return 1 + Math.min(3, Math.floor((CHHATIM_AULAS_SN + grandesSn()) / 3)); }
function querenciaSemillasSn() { const r = SEMILLAS_SN.map(q => ({ ...q })); hoyosSn().forEach((h, i) => { if (etapaArbolSn(h) === 2) { const p = hoyoXY(i); r.push({ x: p.x, y: p.y + 0.4, r: 0.3 }); } }); return r; }
function ritoSn() { return estacion().i; }
function lluviasSn() { return S.era === 11 && ritoSn() === RITU_LLUVIAS_SN; }
function libreSn(i) { return i < hoyosDisponiblesSn() && !hoyosSn()[i]; }
function puedePlantarSn(i, p) { return siembraAbierta() && libreSn(i) && (S.mats.semillas || 0) >= PLANTAS_SN[p].costo; }
function plantarSn(i, p, como = 'mano') {   // EL GESTO
  if (!puedePlantarSn(i, p)) return false;
  const llueve = lluviasSn();
  S.mats.semillas -= PLANTAS_SN[p].costo;
  hoyosSn()[i] = { p, e: p === 'arbol' && llueve ? ARBOL_JOVEN_SN : 0, lluvia: llueve, riego: llueve ? 0 : 1, ritu: ritoSn() };   // con las lluvias, el árbol prende ya joven
  S.plantadosSn = (S.plantadosSn || 0) + 1; S.siembraT = 0; if (como !== 'auto') S.autoRachaSn = false;
  if (como === 'auto') S.autoSn = (S.autoSn || 0) + 1;
  if (como === 'hileras') S.hilerasSn = (S.hilerasSn || 0) + 1;
  if (sfx.siembra) sfx.siembra();
  const q = hoyoXY(i); fx.pops.push({ x: q.x, y: q.y - 0.5, txt: `${PLANTAS_SN[p].ic} ${PLANTAS_SN[p].n}${llueve ? ' · con las lluvias' : ' · pide riego'}`, born: performance.now() });
  if (!llueve && !S.vioRiegoSn && como === 'mano') { S.vioRiegoSn = true; toast('🪣 <b>El riego.</b> Lo que se planta fuera de las lluvias pide agua: dos niños cargan cántaros desde el estanque y dejan su corro el resto de esta estación. Con las lluvias, prende solo y crece más rápido.', 13000); }
  if (typeof renderHUD === 'function') renderHUD(); guardar(); return true;
}
function hoyoAutoSn() {   // el automático (cozy): el hoyo libre con más sol, para un bancal
  let best = -1, bv = -1;
  for (let i = 0; i < hoyosDisponiblesSn(); i++) { if (!libreSn(i)) continue; const v = (sombraSn(i) ? 0 : 10) + (i >= 12 ? 2 : i % 4); if (v > bv) { bv = v; best = i; } }
  return best;
}
function plantarHilerasSn() {   // EL ATAJO: alterna árbol y bancal en filas, como una plantación (sin mirar la sombra)
  let n = 0;
  for (let i = 0; i < hoyosDisponiblesSn(); i++) {
    if (!libreSn(i)) continue;
    const p = i < 12 && (i % 4) % 2 === 0 ? 'arbol' : 'bancal';   // hileras: alterna una hilera de árboles y una de bancales (y Surul, bancales), como una plantación
    if (!plantarSn(i, p, 'hileras')) break;   // sigue la hilera en orden: si no alcanza para lo que toca, espera
    n++;
  }
  return n;
}
function avanzarSiembraSn(dt, silencioso) {   // los relojes del gesto
  hoyosSn();
  if (chhatimSn() && !S.semillasIniSn) { S.semillasIniSn = true; S.mats.semillas = Math.max(S.mats.semillas || 0, SEMILLAS_INICIAL_SN); }
  const H = S.hoyosSn, r = ritoSn();
  // crecer: los árboles (más rápido si prendieron con las lluvias) y la edad de los bancales
  for (const h of H) if (h) { h.e += dt * (h.p === 'arbol' && h.lluvia ? LLUVIA_X_SN : 1); }
  for (let i = 0; i < 16; i++) { const h = H[i]; if (h && h.p === 'arbol' && etapaArbolSn(h) === 2 && !h.vioGrande) { h.vioGrande = true; if (!silencioso) { const q = hoyoXY(i); fx.pops.push({ x: q.x, y: q.y - 0.8, txt: '🌳 un aula nueva: un corro entero bajo su copa', born: performance.now() }); if (!S.vioArbolGrande) { S.vioArbolGrande = true; toast('🌳 <b>Un árbol grande.</b> Bajo su copa ya cabe un corro entero con su maestro: es un aula. Y caen semillas a su sombra.', 12000); } } } }
  // cambio de estación: las cosechas de los bancales, el riego que termina, la feria de invierno, el canto del kunja
  if (S.ritoVistoSn !== r) {
    const primera = S.ritoVistoSn === -1 || S.ritoVistoSn == null; S.ritoVistoSn = r;
    if (!primera && siembraAbierta()) {
      for (const h of H) if (h) h.riego = 0;
      let cos = 0, sombra = 0;
      H.forEach((h, i) => { if (!h || h.p !== 'bancal' || h.e < COSECHA_MIN_SN) return; const s = sombraSn(i); if (s) sombra++; cos += (s ? SOMBRA_SN : 1) * (r === RITU_LLUVIAS_SN + 1 ? LLUVIA_COSECHA_SN : 1); });   // el arroz de las lluvias se cosecha al empezar el otoño
      if (cos > 0) {
        S.cosechasSn = (S.cosechasSn || 0) + cos;
        if (H.slice(0, hoyosDisponiblesSn()).some(h => !h)) S.mats.semillas = (S.mats.semillas || 0) + 1;   // la cosecha deja alguna semilla, mientras quede un hoyo libre
        if (!silencioso) fx.pops.push({ x: KHOAI_SN.x0 + 4, y: KHOAI_SN.y0 - 0.6, txt: `🌾 cosecha de los bancales${sombra ? ` (${sombra} a la sombra, la mitad)` : ''}`, born: performance.now() });
        if (tallerSnListo()) {   // el taller vende lo que hace con la cosecha; en la feria de invierno, mucho más
          const feria = r === RITU_FERIA_SN, vende = Math.min(cos, aulasSn() * TALLER_POR_AULA_SN), p = Math.round(PAGA_SN * vende * (feria ? FERIA_X_SN : 1)); S.pre += p;   // lo que hace el taller lo hacen los corros: cada aula trabaja lo de un bancal por estación
          if (feria) { S.ferias = (S.ferias || 0) + 1; if (!silencioso) { fx.pops.push({ x: FERIA_SN.x, y: FERIA_SN.y - 0.6, txt: `🎪 la Poush Mela vende lo del taller · +${fmt(p)} ${monIco()}`, born: performance.now() }); if (!S.vioFeriaSn) { S.vioFeriaSn = true; toast(`🎪 <b>La Poush Mela.</b> En la feria de invierno se vende lo que hizo el taller con la cosecha de los bancales: telas, cerámica, cestos. Paga <span style="white-space:nowrap"><b>${fmt(p)}</b>&nbsp;${monIco()}.</span>`, 13000); } } }
          else if (!silencioso) fx.pops.push({ x: TALLER_SN.x, y: TALLER_SN.y - 0.6, txt: `🧺 el taller vende · +${fmt(p)} ${monIco()}`, born: performance.now() });
        }
      }
      if (tallerSnListo()) {   // lo de los corros: se vende aunque no haya bancales
        const a = Math.max(0, aulasSn() - CHHATIM_AULAS_SN), p = Math.round(pagaAulaSn() * a * (r === RITU_FERIA_SN ? FERIA_X_SN : 1));
        if (p > 0) { S.pre += p; if (!silencioso) fx.pops.push({ x: TALLER_SN.x, y: TALLER_SN.y - 1.1, txt: `🧺 lo que hacen los corros · +${fmt(p)} ${monIco()}`, born: performance.now() }); }
      }
      if (kunjaActivo()) for (const g of kunjasSn()) { S.rep++; S.cantosSn = (S.cantosSn || 0) + 1;
        if (!silencioso) { const q = hoyoXY(g[0]); fx.pops.push({ x: q.x, y: q.y - 0.9, txt: '🎶 el kunja estrena la canción de la estación · ⭐ +1', born: performance.now() }); if (!S.vioKunja) { S.vioKunja = true; toast('🎶 <b>El bosquecillo canta.</b> Tres árboles grandes que se tocan forman un kunja, como el mangal del áshram: cada estación su corro estrena la canción de esa estación, y sus árboles enseñan la mitad más.', 14000); } } }
    }
  }
  // cozy: hay semillas, hoyos libres y nadie siembra en un minuto (de segundos reales; quieto con una ficha o una visita abierta)
  if (siembraAbierta() && (S.mats.semillas || 0) >= (S.autoRachaSn ? PLANTAS_SN.bancal.costo : AUTO_DESDE_SN) && hoyoAutoSn() >= 0) {   // las semillas se juntan de más (las luces ya no traen) y nadie siembra: quien guarda unas pocas para las lluvias no se ve pisado; una vez que empiezan, los niños siguen de a uno mientras alcance
    const quieto = (typeof panelActivo !== 'undefined' && panelActivo) || (typeof fichaActiva !== 'undefined' && fichaActiva) || (typeof visitaAbierta !== 'undefined' && visitaAbierta);
    const vienenLluvias = !lluviasSn() && segHastaLluviasSn() < ESPERA_LLUVIA_SN;   // con las lluvias encima, los niños tampoco plantan solos: las esperan
    if (!quieto && !vienenLluvias) S.siembraT = (S.siembraT || 0) + dt / (typeof warp === 'number' && warp > 0 ? warp : 1);
    if (S.siembraT >= AUTO_SN) { const i = hoyoAutoSn(); if (plantarSn(i, 'bancal', 'auto')) { S.siembraT = AUTO_SN - AUTO_SIGUE_SN; S.autoRachaSn = true; } if (S.autoSn && !S.vioAutoSn && !silencioso) { S.vioAutoSn = true; toast('🌱 <b>Los niños plantaron solos un bancal</b>, en el hoyo con más sol: nadie había sembrado en un rato. No es un error, pero un árbol no lo plantan: eso hay que decidirlo.', 12000); } }
  } else { S.siembraT = 0; S.autoRachaSn = false; }
  if (surulAbierto() && !S.vioSurul && !silencioso) { S.vioSurul = true; toast('🐂 <b>Los hoyos de Surul.</b> Con Sriniketan, la khoai se agranda: cuatro hoyos más en la aldea, al sol, lejos de toda sombra.', 12000); }
}
function feriaSnAbierta() { return tallerSnListo(); }
function segHastaLluviasSn() { const D = DUR_ESTACION_SANTI, u = estacionCruda(), i = ((Math.floor(u) % 6) + 6) % 6; if (i === RITU_LLUVIAS_SN) return 0; const faltan = ((RITU_LLUVIAS_SN - i + 6) % 6) - (u - Math.floor(u)); return Math.max(0, faltan * D); }
function bancalesSombraSn() { const H = hoyosSn(); return H.filter((h, i) => h && h.p === 'bancal' && sombraSn(i)).length; }
function bosqueSn() {   // dónde irían los árboles que faltan para un bosquecillo de seis: pegados a los que ya hay en la khoai REAL (tercera ronda: con la receta fija, BOSQUE_SN, la consejera pedía árboles a quien ya tenía seis en otro lado y nunca le pedía bancales). Desde la khoai vacía da el orden de BOSQUE_SN
  const H = hoyosSn(), arb = new Set(), ban = new Set(), F = [];
  for (let i = 0; i < 12; i++) { const h = H[i]; if (h && h.p === 'arbol') arb.add(i); else if (h) ban.add(i); }
  while (arb.size + F.length < BOSQUE_SN.length) {
    let best = -1, bv = -Infinity;
    for (let i = 0; i < 12; i++) { if (H[i] || F.includes(i)) continue; const vs = vecinosSn(i), v = 10 * vs.filter(j => arb.has(j) || F.includes(j)).length - 3 * vs.filter(j => ban.has(j)).length + (BOSQUE_SN.includes(i) ? 5 - 0.5 * BOSQUE_SN.indexOf(i) : 0); if (v > bv) { bv = v; best = i; } }
    if (best < 0) break; F.push(best);
  }
  return F;
}
function mejorPlantaSn(modo = 'buena') {   // LA POLÍTICA QUE GANA (el bot y la consejera): ¿qué plantar ahora, y dónde? null = esperar. Mira la khoai real: el bosquecillo que falta (bosqueSn) y los bancales al sol de los árboles que hay y los que vendrán
  if (!siembraAbierta()) return null;
  const sem = S.mats.semillas || 0, llueve = lluviasSn(), H = hoyosSn();
  const bosque = bosqueSn();
  if (modo === 'buena' || modo === 'sinlluvia' || modo === 'siemprelluvia') {
    const espera = modo === 'buena' && !llueve && segHastaLluviasSn() < ESPERA_LLUVIA_SN;   // las lluvias llegan pronto: vale la pena esperarlas para los árboles (con ellas prenden ya jóvenes y nadie deja su corro para regar)
    if (modo === 'siemprelluvia' && !llueve) { /* el extremo: los árboles, solo con las lluvias */ }
    else if (bosque.length && sem >= PLANTAS_SN.arbol.costo && !espera) return { i: bosque[0], p: 'arbol' };
    const reserva = bosque.length && !llueve && (espera || modo === 'siemprelluvia') ? Math.min(9, 3 * bosque.length) : 0;   // la lluvia se acerca: guardar semillas para los árboles
    const cand = [...Array(hoyosDisponiblesSn()).keys()].filter(i => libreSn(i) && !bosque.includes(i));
    const sombraFut = i => vecinosSn(i).some(j => (H[j] && H[j].p === 'arbol') || bosque.includes(j)), ord = i => { const k = SOL_SN.indexOf(i); return k < 0 ? 100 + i : k; };
    const enSol = (bosque.length ? cand.filter(i => !sombraFut(i)) : cand).sort((a, b) => (sombraFut(a) - sombraFut(b)) || ord(a) - ord(b));   // con el bosquecillo a medias, solo lo que quedará al sol; con el bosquecillo hecho, también la sombra (rinde un poco más de la mitad: mejor que nada)
    if (enSol.length && sem - reserva >= PLANTAS_SN.bancal.costo) return { i: enSol[0], p: 'bancal' };
    return null;
  }
  return null;
}
function junteArbolSn(i) { const H = hoyosSn(); return vecinosSn(i).some(j => H[j] && H[j].p === 'arbol'); }   // junto a un árbol de cualquier edad: el brote de hoy es la sombra de mañana
function consejoSiembraSn() {   // la consejera, para el gesto (sin abrir el modal: señala la khoai). Dice el principio y, como mucho, la zona: el hoyo lo elige quien juega (partida a mano de Santiniketan: con la casilla dicta no había decisión). Nunca dice algo que el estado contradiga: «llueve» solo con las lluvias, «al sol» solo lejos de todo árbol
  if (!siembraAbierta()) return null;
  const c = mejorPlantaSn('buena'), g = { x: KHOAI_SN.x0 + 2.4, y: KHOAI_SN.y0 + 1.6 }, sem = S.mats.semillas || 0, llueve = lluviasSn(), sg = Math.ceil(segHastaLluviasSn());
  const cuanto = s => s > 90 ? `${Math.round(s / 60)} min` : `${s} s`, H = hoyosSn(), hayArboles = H.some(h => h && h.p === 'arbol');
  if (c && c.p === 'arbol') {
    const n = Math.max(1, Math.min(Math.floor(sem / PLANTAS_SN.arbol.costo), bosqueSn().length));
    const cuantos = `Con ${sem} 🫘 alcanza para ${n === 1 ? 'un árbol' : n + ' árboles'}`, donde = hayArboles ? 'pegados a los que ya crecen' : 'juntos, en un mismo lado de la khoai';
    if (llueve) return { t: `Llueve: lo que se planta ahora prende solo y crece más rápido. ${cuantos}: plántalos ${donde}. Un bosquecillo apretado da sombra a los suyos y deja el resto de la khoai al sol.`, g };
    return { t: `Las lluvias tardan ${cuanto(sg)}, más de un minuto: mucho para esperarlas. Un árbol plantado ahora pide riego (dos niños dejan su corro esta estación), pero empieza a crecer ya. ${cuantos}: plántalos ${donde}.`, g };
  }
  if (c && c.p === 'bancal') {
    const alSol = [...Array(hoyosDisponiblesSn()).keys()].filter(i => libreSn(i) && !junteArbolSn(i));   // lo que dice depende de la khoai real, no de la receta: quien juega pudo plantar sus árboles en otra parte
    if (!alSol.length) return { t: `Los hoyos al sol ya están ocupados: planta bancales igual en los que quedan, junto a los árboles. A la sombra rinden un poco más de la mitad, y el taller vende su cosecha cada estación. Hay ${sem} 🫘.`, g };   // la partida a mano: con «pero rinde» no plantó ninguno, y el taller no tuvo qué vender
    const surul = alSol.every(i => i >= 12);
    return { t: `Hay ${sem} 🫘. Un bancal rinde ya: ponlo al sol, ${surul ? 'en los hoyos de Surul, lejos de toda sombra' : 'lejos de los árboles, que le quitan casi la mitad'}. En cuanto prende, los niños que lo trabajan aprenden haciendo, y su cosecha va al taller.`, g: surul ? { x: SURUL_SN.x0 + 1.5 * SURUL_SN.paso, y: SURUL_SN.y } : g };
  }
  const bosque = BOSQUE_SN.filter(i => libreSn(i));
  if (bosque.length && !llueve && sg < ESPERA_LLUVIA_SN) return { t: `Las lluvias llegan en ${cuanto(sg)}: guarda las semillas para los árboles. Con ellas prenden solos, ya jóvenes, y nadie deja su corro para regarlos.`, g, espera: true };
  return null;
}
function baulVisibleSn() { return S.era === 11 && tallerSnListo() && estacion().i === RITU_FERIA_SN && luzDia() < 0.35; }   // el secreto: el baul y su fuego chico, al borde de la feria, solo las noches del frío (hay feria desde el taller)
/* LA VENTANA DEL SECRETO, GARANTIZADA: el año del áshram (600 s) son justo cuatro días de 150 s, así que cada frío (del s 350 al 450 de
   cada año) empieza a la misma hora: de noche. El baul se ve los primeros 55 s de CADA frío (medido: 350-405,5 · 950-1005,5 · …), nunca
   un año sin ventana. Si cambia DUR_ESTACION_SANTI o el ciclo del día, volver a medirlo (ronda 2, balance-epoca11.md) */
/* ============================================================
   CONWY (era12-plan): EL GESTO, HACER SITIO («¿Dónde vivirá?», nunca «asignar»).
   Con la evacuación (118) llega el tren: los niños bajan con su etiqueta y esperan en la sala del pueblo (`S.esperanCw`). En el
   modal táctil #alojar de jugar.html se toca un niño (se iluminan solo las casas que calzan con lo que necesita) y se toca una
   casa (`S.alojadosCw`, cada uno con su casa, su calce y su nostalgia). Cada tren trae más niños que camas que calcen.
   - LO QUE NECESITA (`NECESIDADES_CW`): 👫 viene con su hermano (van juntos solo donde hay dos camas libres), 🐄 nunca vio el
     campo (la granja), 📖 todavía no lee bien (la casa de los libros), 🗣️ habla solo inglés (la granja y la casa galesa hablan
     galés). La tienda es la casa grande: tres camas y poca gente; con más de un niño, cada uno lo pasa peor.
   - BIEN RECIBIDO (todo lo que necesita): aprende (`alojadosBonoCw`), no extraña, y de su casa salen cartas ✉️ (el material).
     A MEDIAS: aprende menos y su nostalgia sube (más con cada cosa que le falta, y si lo separaron de su hermano); una carta lo
     calma (`darCartaCw`); si nada lo calma, vuelve a su ciudad en el tren y su cama queda libre (vuelve en un tren siguiente).
   - El presupuesto del pueblo (🏺) llega solo, cada minuto, y crece con las casas que reciben (el subsidio de alojamiento, dicho una
     sola vez en la ficha de la evacuación). NINGÚN TEXTO dice que un niño «paga», «rinde», «vale» o «trae»: la época produce cartas y
     lo que los niños aprenden. En vez del aviso de cada estación, una carta al año (`CARTAS_ANO_CW`).
   ⚖️ LA ELECCIÓN REAL: alojar rápido o alojar bien, y a quién le toca la casa buena. LOS EXTREMOS PIERDEN: todos a la primera
   cama (la casa grande primero) extrañan y vuelven; la casa perfecta o nada deja a los niños esperando en la sala. COZY: si
   nadie decide en un minuto (de segundos reales), el oficial de alojamiento los pone en orden de llegada en la cama libre más
   cercana. EL ATAJO «Que elijan las familias»: cada familia elige al niño que parece más fácil; los hermanos se separan y los
   que más necesitan esperan hasta el final (la tarjeta de cierre da cifras, nunca nombres).
   SUSAN ISAACS (la regla que transforma, para siempre): PREGUNTARLE AL NIÑO. Cada niño dice su deseo (se ve al tocar su
   tarjeta); la casa que cumple la necesidad y el deseo lo vuelve bien recibido del todo (aprende la mitad más), y el que empieza
   a extrañar lo dice antes de irse (se lo puede mudar o mandar una carta). Las cifras y su porqué: docs/balance-epoca12.md.
   ============================================================ */
const AUTO_POR_NINO_CW = 4, ULTIMOS_CW = 0, AUTO_SOLO_CW = 32;   // AUTO_SOLO_CW: si nadie tocó la sala desde que llegó el tren (desde el segundo), el oficial llega a los 32 s (trío, 2026-12-01, pregunta 2: el automático perdía un 29 %, la banda es 10-15); con alguna decisión ya tomada (las familias, la casa perfecta), los que quedan esperan el minuto de siempre   // el oficial aloja de a un niño: el primero al minuto sin decisiones, los siguientes cada 8 s (más lento que la mano); con el atajo, los últimos van a las camas que sobran (medido: 30 s +7 %, 32 s +10 %, 33 s +15 %, 35 s +19 %, 40 s +28 %: pasados unos 33 s en la sala, los niños llegan extrañando)
const TREN_CADA_CW = 150, AUTO_CW = 60, CARTAS_SOBRAN_CW = 6, CARTA_CALMA_CW = 0.5;   // un tren cada 150 s de juego (Isaacs llega con dos de los cinco todavía por venir); el oficial al minuto (real); las luces dejan de traer cartas con 6; una carta baja la nostalgia media escala (calma, no cura)
const ALFA_CW = 0.4, Q_BIEN_CW = 1, Q_MEDIAS_CW = 0.05, Q_TODO_CW = 2, TURNO_X_CW = 1.25, RADIO_X_CW = 1.15;   // cuánto sube lo que aprende el pueblo por niño bien recibido (a medias: 1 − 0,9 por lo que le falta, desde 0,05; del todo, 1,5); con el turno doble; con la radio
const NOST_CW = 1 / 280, AVISO_CW = 0.6, TIENDA_LLENA_CW = 1, PAGA_CW = 200, CALMA_CW = 1 / 200;   // nostalgia por cosa que falta y segundo (280 s y vuelve); Isaacs avisa desde 0,6; la casa grande llena cuenta como una cosa que falta (tercera ronda: con tres, todo el que caía ahí volvía); el bien recibido se calma solo (CALMA_CW por segundo); 🏺 por alojado y minuto
const ISAACS_VIAJE_CW = 25, ESPERA_PAR_CW = 45, SALA_CW_X = 0.3, ESPERA_NOST_CW = 4;   // Isaacs llega 40 s después de «lo que dicen los niños» (quedan dos trenes); cada niño que espera en la sala con camas libres le quita al pueblo un 30 % de lo que aprende (hasta un 70 %), y él extraña cuatro veces más rápido
function radioCwLista() { return S.era === 12 && S.tecs[117] && S.tecs[117].fase === 'meseta'; }
function alojarAbierto() { return S.era === 12 && S.tecs[118] && S.tecs[118].fase === 'meseta'; }
function turnoDobleCw() { return S.era === 12 && S.tecs[119] && S.tecs[119].fase === 'meseta'; }
function dicenNinosCw() { return S.era === 12 && S.tecs[120] && S.tecs[120].fase === 'meseta'; }
function entrenarCw() { return S.era === 12 && S.tecs[121] && S.tecs[121].fase === 'meseta'; }
function derechoCw() { return S.era === 12 && S.tecs[122] && S.tecs[122].fase === 'meseta'; }
function isaacsActiva() { return S.era === 12 && S.isaacs === 2 && !S.sinIsaacsCw; }   // `sinIsaacsCw`: solo la ablación del bot
function anoCw() { return Math.min(1945.6, 1939.67 + Math.max(0, (S.tiempoJuego || 0) - (S.eraT0 || 0)) / 180); }   // el calendario de la época: septiembre de 1939 a 1945, tres minutos por año
const FECHA_TREN_CW = [1939.67, 1939.75, 1940.7, 1941.37, 1941.6];   // EL CALENDARIO SIGUE A LOS TRENES (trío, 2026-12-01, pregunta 4): septiembre y octubre de 1939, el Blitz de septiembre de 1940, mayo de 1941 (la segunda ola), el verano de 1941
function fechaCw() { if (S.ganadoCw) return 1945.6; const n = S.trenesCw || 0, prox = n < FECHA_TREN_CW.length ? FECHA_TREN_CW[n] : FECHA_TREN_CW[FECHA_TREN_CW.length - 1] + Math.max(0, (S.tiempoJuego || 0) - (S.ultimoTrenCwT || 0)) / 75; return Math.min(anoCw(), prox, 1945.6); }   // después del último tren, de 1941 a 1945 en unos cinco minutos (sin saltar de 1941 a 1944)   // la fecha de los TEXTOS (cartas, avisos, el título): el reloj de la época, pero sin pasar la del tren que todavía no llega
function campanasCallanCw() { const a = fechaCw(); return S.era === 12 && a >= 1940.45 && a < 1942.87; }   // desde el 13 de junio de 1940 callan las campanas (solo sonarían por una invasión); vuelven en noviembre de 1942
function casaCw(k) { return CASAS_CW.find(c => c.k === k); }
function camasCw(c) { return TIPO_CASA_CW[c.tipo].camas + (c.tipo === 'granja' && entrenarCw() ? 1 : 0); }   // con «entrenar a millones», las granjas tienen brazos para un niño más
function ocupadasCw(c) { return (S.alojadosCw || []).filter(a => a.casa === c.k).reduce((n, a) => n + (a.par ? 2 : 1), 0); }
function libresCw(c) { return Math.max(0, camasCw(c) - ocupadasCw(c)); }
function hayCamaCw(par) { return CASAS_CW.some(c => libresCw(c) >= (par ? 2 : 1)); }
function cabeCw(x) { return x.par ? CASAS_CW.reduce((n, c) => n + libresCw(c), 0) >= 2 : hayCamaCw(false); }   // ¿hay dónde ponerlo? (dos hermanos necesitan dos camas, aunque sea en casas distintas: con una sola, la consejera y el bot los esperaban para siempre)
function faltanCw(nino, c, juntos = !!nino.par || !!nino.junto) {   // `junto`: hermanos separados que se volvieron a juntar en una casa   // lo que no calza de ese niño en esa casa (lista de necesidades)
  const of = TIPO_CASA_CW[c.tipo].ofrece;
  return (nino.nec || []).filter(k => k === 'hermanos' ? !juntos : !of.includes(NECESIDADES_CW[k].calza));
}
function calzaCw(nino, c) { return libresCw(c) >= (nino.par ? 2 : 1) && faltanCw(nino, c).length === 0 && !(c.tipo === 'tienda' && ocupadasCw(c) + (nino.par ? 2 : 1) > 1); }   // la casa grande calza solo para uno: con dos o más, extrañan
function deseoCumpleCw(nino, c) { const d = isaacsActiva() && nino.deseo != null && DESEOS_CW[nino.deseo]; return !!d && (d.k === c.tipo || (d.k === 'galesa' && TIPO_CASA_CW[c.tipo].ofrece.includes('gales')) || (d.k === 'hermanos' && !!(nino.par || nino.junto))); }   // «decir "gracias" en galés» se cumple en toda casa donde se habla galés (la granja también: cuarta partida a mano)   // el deseo 0 (ordeñar) también cuenta; «no quiere dormir solo» se cumple con su hermano al lado, en cualquier casa
function vuelvenListosCw() { return (S.vuelvenCw || []).filter(v => !v.fue || (S.tiempoJuego || 0) - v.fue >= TREN_CADA_CW); }   // el que se fue sube a un tren de vuelta pasado un tren entero
function tiendaLlenaCw(c) { return c.tipo === 'tienda' && ocupadasCw(c) > 1; }
const PESO_FALTA_CW = { hermanos: 1, campo: 1, lee: 1, ingles: 1 };   // cuánto pesa cada cosa que falta (se probó pesar menos el inglés: el automático mejoraba y la casa grande dejaba de perder)
function faltaPesoCw(a, c) { return faltanCw(a, c, a.par || a.junto || false).reduce((s2, k) => s2 + PESO_FALTA_CW[k], 0) + (a.separado ? 1 : 0); }
function calidadCw(a) { const c = casaCw(a.casa); if (!c) return 0; const f = faltaPesoCw(a, c); const q = f ? Math.max(Q_MEDIAS_CW, 1 - 0.9 * f) : deseoCumpleCw(a, c) ? Q_TODO_CW : Q_BIEN_CW; return q * (tiendaLlenaCw(c) ? 0.8 : 1) * (a.par ? 2 : 1); }
/* EL ESTADO DE CADA NIÑO: UNA SOLA FUENTE para la sala, la consejera, los avisos y el conteo (tercera ronda: la sala decía «bien
   recibidos 9» con 8 marcados 💭). 'bien' / 'todo' (necesidad y deseo): le calza todo y ya no extraña; 'calma': le calza todo pero
   todavía extraña (llegó así de la sala) y se va calmando solo; 'medias': le falta algo; 'extrana': le falta algo y ya extraña */
function faltaAlgoCw(a, c) { return !!(faltanCw(a, c, a.par || a.junto).length || a.separado || tiendaLlenaCw(c)); }
function estadoCw(a) { const c = casaCw(a.casa); if (!c) return 'medias'; if (faltaAlgoCw(a, c)) return a.n >= 0.5 ? 'extrana' : 'medias'; return a.n >= 0.5 ? 'calma' : deseoCumpleCw(a, c) ? 'todo' : 'bien'; }
function bienCw(a) { const e = estadoCw(a); return e === 'bien' || e === 'todo'; }
function textoEstadoCw(a) {   // lo que se dice de él en la sala (con su género)
  const c = casaCw(a.casa), e = estadoCw(a), f = c ? faltanCw(a, c, a.par || a.junto).filter(k => !(a.separado && k === 'hermanos')) : [];   // el separado nombra a su hermano (antes decía «estar con su familia» y, además, «su hermana Sheila»)
  const otro = a.separado && a.hermano && !(S.alojadosCw || []).some(o => o !== a && o.id === a.id), suHno = `${a.gh === 'f' ? 'su hermana' : 'su hermano'} ${a.hermano}`;
  const falta = [...f.map(k => k === 'hermanos' ? 'estar con su familia' : NECESIDADES_CW[k].n.replace(/^nunca vio/, 'ver').replace(/^todavía no lee bien/, 'quien le enseñe a leer').replace(/^habla solo inglés/, 'que le hablen en inglés')), ...(a.separado ? [a.hermano ? `${suHno} (${otro ? 'volvió a Liverpool' : 'vive en otra casa'})` : 'su familia'] : []), ...(c && tiendaLlenaCw(c) ? ['menos niños en la casa grande'] : [])];
  const lista = falta.length > 1 ? `${falta.slice(0, -1).join(', ')} y ${falta[falta.length - 1]}` : falta[0] || 'algo';   // con comas y una «y» al final (cuarta partida a mano)
  return e === 'todo' ? `${oCw(a, 'bien recibid')}, del todo` : e === 'bien' ? oCw(a, 'bien recibid') : e === 'calma' ? `esta casa le calza; todavía extraña, pero se va calmando` : `le falta ${lista}${e === 'extrana' ? '; extraña su casa' : a.n > 0.05 ? '; empieza a extrañar' : ''}`;
}
function bienRecibidosCw() { return (S.alojadosCw || []).filter(bienCw).reduce((n, a) => n + (a.par ? 2 : 1), 0); }
function esperanNinosCw() { return (S.esperanCw || []).reduce((n, e) => n + (e.par ? 2 : 1), 0); }   // un solo conteo: niños (los hermanos son dos), como el rótulo de la sala
function alojadosCuentaCw() { return (S.alojadosCw || []).reduce((n, a) => n + (a.par ? 2 : 1), 0); }
function salaLlenaCw() { return S.era === 12 ? Math.max(0.3, 1 - SALA_CW_X * (S.esperanCw || []).filter(e => hayCamaCw(false)).reduce((n, e) => n + (e.par ? 2 : 1), 0)) : 1; }   // mientras hay niños esperando y camas libres, las maestras y las voluntarias atienden la sala: el pueblo aprende menos (si no queda cama, esperan sin culpa de nadie)
function alojadosBonoCw() { if (S.era !== 12) return 1; const q = (S.alojadosCw || []).reduce((s2, a) => s2 + calidadCw(a), 0); return (1 + ALFA_CW * q * (turnoDobleCw() ? TURNO_X_CW : 1) * (radioCwLista() ? RADIO_X_CW : 1)) * salaLlenaCw(); }
function escuelaAtiendeCw() { return S.era === 12 && turnoDobleCw() ? Math.floor(alojadosCuentaCw() * 1.5) : 0; }   // el turno doble: los alojados aprenden de tarde en la escuela
function cartasRitmoCw() { return Math.max(6, Math.min(40, 120 / Math.max(1, bienRecibidosCw()))); }   // cada cuántos segundos nace una carta: de las casas de los bien recibidos (con tres, cada 40 s; con doce, cada 10)
function cartasPorLuzCw() { return 1 + Math.min(2, Math.floor(bienRecibidosCw() / 8)); }
function querenciaCartasCw() { const r = [{ x: BUZON_CW.x, y: BUZON_CW.y - 0.5, r: 0.5 }]; for (const a of (S.alojadosCw || [])) { const c = casaCw(a.casa); if (c && bienCw(a)) r.push({ x: c.px, y: c.py + 0.35, r: 0.25 }); } return r; }
function distAndenCw(c) { return Math.hypot(c.px - ANDEN_CW.x, c.py - ANDEN_CW.y); }   // el oficial cuenta desde el andén, donde bajan
function distSalaCw(c) { return Math.hypot(c.px - SALA_CW.rx, c.py - SALA_CW.ry); }
const NOST_INICIO_CW = 1.25, NOST_FIN_CW = 0.5;   // EL TRAMO FINAL SE ALIVIA (trío, 2026-12-01, pregunta 4b, con el matiz del historiador): los regresos masivos fueron en el primer invierno, la «guerra de broma» de 1939-1940 (trenes 1 y 2); después del último tren, la nostalgia pesa la mitad
function nostalgiaEpocaCw() { const n = S.trenesCw || 0; return n >= TRENES_CW.length ? NOST_FIN_CW : n <= 2 ? NOST_INICIO_CW : 1; }
function nostalgiaRitmoCw(a) { const c = casaCw(a.casa); if (!c) return 0; const f = faltaPesoCw(a, c) + (tiendaLlenaCw(c) ? TIENDA_LLENA_CW : 0); return f * NOST_CW * nostalgiaEpocaCw() * (deseoCumpleCw(a, c) ? 0.5 : 1); }   // con Isaacs, el que vive donde deseaba extraña la mitad
function nuevoNinoCw() {
  const i = S.ninosCw = (S.ninosCw || 0) + 1, tr = NECES_TRENES_CW[Math.max(0, (S.trenesCw || 1) - 1)] || [], nec = (tr[S.tarjetaCw || 0] || []).slice();
  S.tarjetaCw = (S.tarjetaCw || 0) + 1;
  const toma = () => { const k = S.nomCw = (S.nomCw || 0) + 1; return NOMBRES_CW[(k * 7) % NOMBRES_CW.length]; }, [nom, g] = toma(), par = nec.includes('hermanos'), [nom2, g2] = par ? toma() : [null, null];   // nombres únicos en toda la partida
  const propio = i % 2 === 0 && (nec.includes('campo') ? 0 : nec.includes('lee') ? 1 : nec.includes('hermanos') ? 2 : -1);   // la mitad de las veces el deseo va con lo que necesita; si no, es otro
  return { id: i, nom, g, nom2, g2, nec, par, deseo: propio !== false && propio >= 0 ? propio : (i * 3 + 1) % DESEOS_CW.length, t: 0 };
}
function llegaTrenCw(silencioso) {
  const n = TRENES_CW[S.trenesCw] || 0; S.trenesCw++; S.trenT = 0; S.tarjetaCw = 0; S.decidioCw = false; if (S.trenesCw === TRENES_CW.length) S.ultimoTrenCwT = S.tiempoJuego || 0;
  const vuelven = vuelvenListosCw().slice(0, 2);   // los que volvieron a su ciudad pueden volver en un tren siguiente (no en el mismo minuto: tercera partida a mano)
  S.vuelvenCw = (S.vuelvenCw || []).filter(v => !vuelven.includes(v));
  for (const v of vuelven) { const { fue, ...w } = v; S.esperanCw.push({ ...w, t: 0, n: 0, vuelve: true, ...(n ? {} : { sinTren: true }) }); }   // `sinTren`: lo trae la red, sin tren nuevo (si lo pone el oficial, no cuenta como «el automático» en el cierre)
  for (let k = 0; k < n; k++) S.esperanCw.push(nuevoNinoCw());
  if (!silencioso) {
    if (sfx.silbato) sfx.silbato('vapor');
    fx.pops.push({ x: ANDEN_CW.x, y: ANDEN_CW.y - 0.6, txt: `🚂 llega el tren · ${n + vuelven.length} ${n + vuelven.length === 1 ? 'tarjeta' : 'tarjetas'}`, born: performance.now() });
    if (!S.vioTren) { S.vioTren = true; toast('🚂 <b>Llega el tren de Liverpool.</b> Los niños bajan con su etiqueta y la caja de la máscara, y esperan en la sala del pueblo con el té de las voluntarias. Toca la sala: <b>¿dónde vivirá cada uno?</b> Al tocar un niño se iluminan las casas que calzan con lo que necesita.', 16000); }
    else if (S.trenesCw === 4) toast(`🚂 <b>La segunda ola.</b> Tras los bombardeos de Liverpool de mayo de 1941 llega otro tren${vuelven.length ? '; con él vuelven algunos de los que se habían ido' : ''}.`, 12000);
    else if (!n && vuelven.length) { const pl = vuelven.length > 1 || vuelven.some(v => v.par); toast(`🚂 <b>${enListaCw(vuelven.map(nomCw))} ${pl ? 'vuelven' : 'vuelve'} de Liverpool.</b> ${pl ? 'Esperan' : 'Espera'} en la sala del pueblo: toca la sala, ¿dónde vivirá${pl ? 'n' : ''}?`, 12000); }   // LA RED, sin tren nuevo: antes llegaban sin aviso y el oficial los ponía al minuto (cuarta partida a mano)
  }
  if (!n && vuelven.length) { vuelveDichoCw = 0; vuelveLlegoCw = performance.now(); }   // la consejera lo dice primero; hasta entonces (y a lo más 45 s), el oficial espera
}
let vuelveDichoCw = 0, vuelveLlegoCw = 0;   // cuándo (reloj real) la consejera dijo que volvió alguien sin tren nuevo (0 = todavía no) y cuándo llegó
function alojarCw(idx, k, como = 'mano') {   // EL GESTO: el niño que espera en idx vivirá en la casa k
  const nino = (S.esperanCw || [])[idx], c = casaCw(k); if (!nino || !c) return false;
  const libres = libresCw(c);
  if (libres < 1) return false;
  let separado = false;
  if (nino.par && libres < 2) {   // hermanos y una sola cama: se separan (el otro, a la cama libre más cercana)
    const otra = CASAS_CW.filter(d => d !== c && libresCw(d) >= 1).sort((a, b) => distSalaCw(a) - distSalaCw(b))[0];
    if (!otra) return false;
    S.alojadosCw.push({ ...nino, nom2: null, g2: null, par: false, separado: true, casa: c.k, n: nino.n || 0, id2: 1, hermano: nino.nom2, gh: nino.g2 });   // cuarta partida a mano: sin `nom2: null` quedaban «Sheila+Stanley» y «Stanley+Stanley»
    S.alojadosCw.push({ ...nino, nom: nino.nom2, g: nino.g2, nom2: null, g2: null, par: false, separado: true, casa: otra.k, n: nino.n || 0, id2: 2, hermano: nino.nom, gh: nino.g });
    S.separadosCw = (S.separadosCw || 0) + 1; separado = true;
  } else S.alojadosCw.push({ ...nino, casa: c.k, n: nino.n || 0 });
  S.esperanCw.splice(idx, 1); S.alojarT = 0;
  if (nino.t > 90) S.esperaronCw = (S.esperaronCw || 0) + 1;
  if (como === 'auto' && !nino.sinTren) S.autoCw = (S.autoCw || 0) + 1;
  if (nino.vuelve) S.regresaronCw = (S.regresaronCw || 0) + (nino.par ? 2 : 1);   // los que se fueron y volvieron al pueblo (el cierre lo dice: «algunos regresaron después»)
  if (como !== 'auto') S.decidioCw = true;
  if (como === 'familias') S.familiasCw = (S.familiasCw || 0) + 1;
  const a = S.alojadosCw[S.alojadosCw.length - (separado ? 2 : 1)], ok = !separado && bienCw(a), calma = !separado && estadoCw(a) === 'calma';
  if (ok) S.bienCw = (S.bienCw || 0) + (a.par ? 2 : 1);
  if ((ok || calma) && deseoCumpleCw(a, c)) S.delTodoCw = (S.delTodoCw || 0) + 1;   // el deseo cumplido cuenta aunque llegue extrañando de la sala (cuarta partida a mano: con tres deseos cumplidos, `delTodoCw` daba 0)
  if (typeof sfx !== 'undefined' && sfx.recoger) sfx.recoger();
  fx.pops.push({ x: c.px, y: c.py - 0.6, txt: ok ? `🏡 ${textoEstadoCw(a)}` : calma ? '🏡 le calza; todavía extraña' : separado ? `💔 ${nomCw(nino)} se separan` : '🏠 a medias', born: performance.now() });
  if (typeof renderHUD === 'function') renderHUD(); guardar(); return true;
}
function darCartaCw(j) {   // una carta de casa calma al que extraña
  const a = (S.alojadosCw || [])[j]; if (!a || (S.mats.cartas || 0) < 1 || !(a.n > 0.05)) return false;
  S.mats.cartas -= 1; a.n = Math.max(0, a.n - CARTA_CALMA_CW); a.avisado = false; S.cartasDadasCw = (S.cartasDadasCw || 0) + 1;
  const c = casaCw(a.casa); if (c) fx.pops.push({ x: c.px, y: c.py - 0.7, txt: '✉️ una carta de casa', born: performance.now() });
  if (!S.vioCartas) { S.vioCartas = true; toast(`✉️ <b>Una carta de casa.</b> ${a.nom} se calma: su madre le escribe que están bien. La nostalgia vuelve a subir si a la casa le sigue faltando lo que ${a.g === 'f' ? 'ella' : 'él'} necesita.`, 12000); }
  guardar(); return true;
}
function mudarCw(j, k) {   // con Isaacs: el que dice que extraña se puede mudar a otra casa con cama libre
  const a = (S.alojadosCw || [])[j], c = casaCw(k); if (!a || !c || c.k === a.casa || libresCw(c) < (a.par ? 2 : 1) || !isaacsActiva()) return false;
  a.casa = c.k; a.n = Math.max(0, a.n - 0.3); a.avisado = false; S.mudadosCw = (S.mudadosCw || 0) + 1;
  const b = a.separado && (S.alojadosCw || []).find(o => o !== a && o.id === a.id && o.separado);   // JUNTAR A LOS HERMANOS: si se muda a la casa donde vive su hermano, quedan juntos
  if (b && b.casa === c.k) { a.separado = b.separado = false; a.junto = b.junto = true; b.n = Math.max(0, b.n - 0.3); S.juntadosCw = (S.juntadosCw || 0) + 1; }
  fx.pops.push({ x: c.px, y: c.py - 0.6, txt: b && b.casa === c.k ? `🏡 ${a.nom} y ${b.nom}, juntos otra vez` : `🏡 ${a.nom} se muda`, born: performance.now() });
  guardar(); return true;
}
/* LA REGLA DEL OFICIAL (cuarta ronda): mira la tarjeta del niño. Si hay una cama libre que le calza, la más cercana de esas; si no, la más
   cercana que respete su lista (la lengua y los hermanos). No guarda las casas escasas para quien más las necesita ni mira el deseo: atiende
   en orden de llegada, un niño por vez. Antes no miraba lo que el niño necesitaba y el automático perdía un 75 % */
function camaOficialCw(nino, cs) {
  const lista = d => !faltanCw(nino, d, nino.par && libresCw(d) >= 2).some(k => k === 'ingles' || k === 'hermanos');
  return cs.find(d => calzaCw(nino, d)) || cs.find(d => lista(d)) || (nino.par && cs.find(d => libresCw(d) >= 2)) || cs[0];
}
function autoAlojarCw(como = 'auto', max = 99) {   // el oficial de alojamiento: en orden de llegada, a la cama libre más cercana a la sala que respete su lista (la lengua y los hermanos); no mira lo demás ni el deseo
  let n = 0;
  while ((S.esperanCw || []).length && n < max) {
    const i0 = S.esperanCw.findIndex(cabeCw), nino = S.esperanCw[i0], cs = CASAS_CW.filter(c => libresCw(c) >= 1).sort((a, b) => distSalaCw(a) - distSalaCw(b));   // en orden de llegada, saltando a los hermanos que no caben
    if (i0 < 0 || !cs.length) break;
    const c = camaOficialCw(nino, cs);
    if (!alojarCw(i0, c.k, como)) break; n++;
  }
  return n;
}
function familiasEligenCw() {   // EL ATAJO: cada familia elige al niño que parece más fácil (sin hermanos, con menos necesidades)
  let n = 0;
  for (const c of CASAS_CW) {
    while (libresCw(c) >= 1 && (S.esperanCw || []).length) {
      const dif = x => x.nec.length + (x.par ? (libresCw(c) >= 2 ? 0 : 2) : 0);   // una familia con dos camas también recibe a dos hermanos
      const orden = S.esperanCw.map((x, i) => ({ x, i })).sort((a, b) => (calzaCw(b.x, c) ? 1 : 0) - (calzaCw(a.x, c) ? 1 : 0) || dif(a.x) - dif(b.x));   // la familia elige primero a uno que le parece que le va, y entre ellos al más fácil
      const el = orden[0]; if (!el || !calzaCw(el.x, c)) break;   // cuarta ronda: la familia elige entre los que le calzan (la casa grande, uno solo); a los que ninguna eligió los pone el oficial, abajo
      if (S.esperanCw.length > 1 && dif(el.x) >= 3) break;   // los que más necesitan quedan para el final
      if (!alojarCw(el.i, c.k, 'familias')) break; n++;
    }
  }
  // los últimos quedan para quien no quería recibir: van a las camas que sobran, y llegan extrañando
  while (false && (S.esperanCw || []).length && hayCamaCw(false)) {   // cuarta ronda: los que ninguna familia eligió esperan en la sala hasta que los pone el oficial (al minuto), como pasaba
    const cs = CASAS_CW.filter(d => libresCw(d) >= 1).sort((a, b) => distSalaCw(a) - distSalaCw(b)), c = cs.length && camaOficialCw(S.esperanCw[0], cs); if (!c || !alojarCw(0, c.k, 'familias')) break; n++;   // los que nadie eligió los pone el oficial, con su regla
    const a = S.alojadosCw[S.alojadosCw.length - 1]; a.n = Math.min(0.9, (a.n || 0) + ULTIMOS_CW); S.ultimosCw = (S.ultimosCw || 0) + 1;
  }
  return n;
}
function mejorAlojarCw(modo = 'buena') {   // LA POLÍTICA QUE GANA (el bot y la consejera): { i, k } o null (esperar)
  const E0 = S.esperanCw || []; if (!alojarAbierto() || !E0.length) return null;
  const libres = CASAS_CW.filter(c => libresCw(c) >= 1);
  const E = E0.filter(cabeCw), idx = x => E0.indexOf(x);   // solo los que caben (el índice que se devuelve es el de la sala)
  if (!libres.length) return null;
  if (modo === 'buena' || modo === 'perfecta') {
    // primero los que tienen menos casas que les calcen (y, con Isaacs, la que cumple también el deseo)
    const opciones = E.map((x, i) => ({ x, i, calzan: CASAS_CW.filter(c => calzaCw(x, c)) })).sort((a, b) => (a.calzan.length || 99) - (b.calzan.length || 99) || b.x.nec.length - a.x.nec.length);
    for (const o of opciones) {
      if (!o.calzan.length) continue;
      const escasez = c => E.filter(y => y !== o.x && calzaCw(y, c)).length;
      const c = o.calzan.slice().sort((a, b) => (deseoCumpleCw(o.x, b) ? 1 : 0) - (deseoCumpleCw(o.x, a) ? 1 : 0) || escasez(a) - escasez(b) || distSalaCw(a) - distSalaCw(b))[0];
      return { i: idx(o.x), k: c.k };
    }
    if (modo === 'perfecta') return null;
    // nadie tiene casa que calce: el que espera hace más, a la casa donde le falte menos (los hermanos esperan un rato una casa con dos camas)
    const o = E.map((x, i) => ({ x, i })).sort((a, b) => b.x.t - a.x.t)[0];
    if (!o) return null;
    const cs = libres.filter(c => !o.x.par || libresCw(c) >= 2 || !hayCamaCw(true));
    const peso = c => faltaPesoCw(o.x, c) + (c.tipo === 'tienda' && ocupadasCw(c) >= 1 ? 0.6 : 0) + (c.tipo === 'libros' || c.tipo === 'granja' ? 0.7 : 0);   // la casa de los libros y la granja, escasas, se guardan para los que las necesitan
    const c = (cs.length ? cs : libres).slice().sort((a, b) => peso(a) - peso(b) || distSalaCw(a) - distSalaCw(b))[0];
    return { i: idx(o.x), k: c.k };
  }
  if (modo === 'grande') { const t = casaCw('tienda'), c = libresCw(t) >= 1 ? t : libres[0]; return { i: 0, k: c.k }; }
  if (modo === 'azar') return { i: Math.floor(Math.random() * E0.length), k: libres[Math.floor(Math.random() * libres.length)].k };
  return null;
}
function cartaUrgenteCw(umbral = 0.5) { let best = -1, bn = 0; (S.alojadosCw || []).forEach((a, j) => { if (a.n > bn) { bn = a.n; best = j; } }); return bn >= umbral ? best : -1; }   // el que más extraña, si ya extraña de verdad
function avanzarAlojarCw(dt, silencioso) {   // los relojes del gesto
  if (!alojarAbierto()) return;
  if (!S.esperanCw) S.esperanCw = []; if (!S.alojadosCw) S.alojadosCw = [];
  S.trenT = (S.trenT || 0) + dt;
  if (S.trenesCw < TRENES_CW.length && (S.trenesCw === 0 || S.trenT >= TREN_CADA_CW)) llegaTrenCw(silencioso);
  else if (S.trenesCw >= TRENES_CW.length && vuelvenListosCw().length && S.trenT >= TREN_CADA_CW && hayCamaCw(false)) llegaTrenCw(silencioso);   // LA RED (cuarta ronda, cozy: ninguna manera de jugar deja la época sin cerrar): pasado el último tren, los que volvieron a su ciudad siguen volviendo al pueblo, de a dos por tren, mientras haya cama
  for (const e of S.esperanCw) { e.t = (e.t || 0) + dt; if (cabeCw(e)) { const n0 = e.n || 0; e.n = Math.min(0.9, n0 + NOST_CW * ESPERA_NOST_CW * dt); if (n0 < 0.4 && e.n >= 0.4 && !silencioso) { fx.pops.push({ x: SALA_CW.rx, y: SALA_CW.ry - 0.6, txt: `💭 ${nomCw(e)} ${vCw(e, 'espera', 'esperan')} en la sala y ${vCw(e, 'empieza', 'empiezan')} a extrañar`, born: performance.now() }); if (!S.vioEsperaCw) { S.vioEsperaCw = true; toast(`💭 <b>${nomCw(e)} ${vCw(e, 'lleva', 'llevan')} rato esperando en la sala</b>, con camas libres en el pueblo. El que espera empieza a extrañar su casa, y llega a la nueva con esa nostalgia.`, 12000); } } } }   // el que espera en la sala con camas libres empieza a extrañar: llega a su casa con esa nostalgia
  // la nostalgia: sube con lo que falta; con Isaacs, el que empieza a extrañar lo dice; al llegar a 1, vuelve a su ciudad
  for (let j = S.alojadosCw.length - 1; j >= 0; j--) {
    const a = S.alojadosCw[j], rit = nostalgiaRitmoCw(a); a.n = rit > 0 ? Math.min(1, (a.n || 0) + rit * dt) : Math.max(0, (a.n || 0) - CALMA_CW * dt);   // en la casa que le calza, el que llegó extrañando se calma solo
    if (isaacsActiva() && a.n >= AVISO_CW && !a.avisado) { a.avisado = true; const c = casaCw(a.casa); if (!silencioso && c) fx.pops.push({ x: c.px, y: c.py - 0.7, txt: `💭 ${nomCw(a)} ${vCw(a, 'dice', 'dicen')} que ${vCw(a, 'extraña', 'extrañan')} su casa`, born: performance.now() }); }
    if (!S.vioExtrana && a.n >= 0.5 && !silencioso) { S.vioExtrana = true; toast(`💭 <b>${nomCw(a)} ${vCw(a, 'extraña', 'extrañan')} su casa.</b> En la casa le falta algo de lo que necesita, y la nostalgia sube. Una carta ✉️ ${loCw(a)} calma; si nada ${loCw(a)} calma, ${vCw(a, 'vuelve', 'vuelven')} a su ciudad en el tren.`, 13000); }
    if (a.n >= 1) {
      S.alojadosCw.splice(j, 1); S.volvieronCw = (S.volvieronCw || 0) + 1;
      { const ks = [a.nom].concat(a.par && a.nom2 ? [a.nom2] : []); S.volvieronNomCw = (S.volvieronNomCw || []).concat(ks.filter(k => !(S.volvieronNomCw || []).includes(k))); }   // la tarjeta de cierre cuenta NIÑOS, no salidas (los nombres no se repiten en la partida)
      (S.vuelvenCw = S.vuelvenCw || []).push(a.par || (!a.separado && !a.junto) ? { id: a.id, nom: a.nom, g: a.g, nom2: a.nom2, g2: a.g2, nec: a.nec, par: a.par, deseo: a.deseo, fue: S.tiempoJuego || 0 }
        : { id: a.id, nom: a.nom, g: a.g, nom2: null, g2: null, nec: (a.nec || []).filter(k => k !== 'hermanos'), par: false, deseo: a.deseo === 2 ? 4 : a.deseo, fue: S.tiempoJuego || 0 });   // el hermano que vivía separado o «junto» también puede volver (cuarta partida a mano: Stanley no volvía nunca); vuelve solo, sin la necesidad de hermanos (y sin el deseo de no dormir solo)
      if (!silencioso) { fx.pops.push({ x: ANDEN_CW.x, y: ANDEN_CW.y - 0.6, txt: `🧳 ${nomCw(a)} ${vCw(a, 'vuelve', 'vuelven')} a su ciudad`, born: performance.now() }); if (!S.vioVolvio) { S.vioVolvio = true; toast(`🧳 <b>${nomCw(a)} ${vCw(a, 'volvió', 'volvieron')} a Liverpool</b> en el tren. Pasó de verdad: en enero de 1940, sin los bombardeos que se temían, cerca de la mitad de los evacuados había vuelto. Su cama queda libre, y puede volver en un tren siguiente.`, 14000); } }
    }
  }
  // el presupuesto del pueblo: llega solo, cada minuto, y crece con las casas que reciben (sin aviso: ningún texto pone precio a un niño)
  S.pagaCwT = (S.pagaCwT || 0) + dt;
  if (S.pagaCwT >= 60) { S.pagaCwT -= 60; const p = Math.round(PAGA_CW * alojadosCuentaCw() * (1 + 0.02 * S.rep)); if (p > 0) S.pre += p; }
  // una carta al año (en vez del aviso de cada estación)
  { const sig = (S.cartaAnoCw || 1939) + 1;   // las cartas, de a una y en orden, cuando la fecha de los textos llega a su año (antes la de 1943 llegaba antes que el aviso de mayo de 1941)
    if (CARTAS_ANO_CW[sig] && fechaCw() >= sig && (S.tiempoJuego || 0) - (S.cartaAnoT || 0) >= 45) { S.cartaAnoCw = sig; S.cartaAnoT = S.tiempoJuego || 0; if (!silencioso) toast(CARTAS_ANO_CW[sig], 13000); } }
  // cozy: el oficial de alojamiento, si nadie decide en un minuto (de segundos reales; quieto con una ficha o una visita abierta)
  if (S.esperanCw.length && hayCamaCw(false)) {
    const quieto = (typeof panelActivo !== 'undefined' && panelActivo) || (typeof fichaActiva !== 'undefined' && fichaActiva) || (typeof visitaAbierta !== 'undefined' && visitaAbierta);
    const sinDecir = !silencioso && !vuelveDichoCw && performance.now() - vuelveLlegoCw < 45000 && S.trenesCw > TRENES_CW.length && S.esperanCw.some(e => e.vuelve);   // los que vuelven sin tren nuevo: el oficial no los pone antes de que la consejera lo diga
    if (!quieto && !sinDecir) S.alojarT = (S.alojarT || 0) + dt / (typeof warp === 'number' && warp > 0 ? warp : 1);
    const umbral = S.decidioCw || (S.trenesCw || 0) < 2 ? AUTO_CW : AUTO_SOLO_CW;   // con el primer tren, el minuto entero: todavía se está aprendiendo el gesto
    if (S.alojarT >= umbral) { const n = autoAlojarCw('auto', 1); S.alojarT = umbral - AUTO_POR_NINO_CW; /* el oficial es más lento que la mano: uno por vez, y el siguiente un rato después */ if (n && !S.vioAutoCw && !silencioso) { S.vioAutoCw = true; toast('📋 <b>El oficial de alojamiento</b> puso a los que esperaban, en orden de llegada, en la cama libre más cercana: nadie decidía. Nadie se queda sin techo, pero no miró qué necesitaba cada uno.', 13000); } }
  } else S.alojarT = 0;
  if (campanasCallanCw() && !S.vioCampanas && !silencioso) { S.vioCampanas = true; toast('🔕 <b>Las campanas callan.</b> Desde el 13 de junio de 1940 solo sonarían para avisar una invasión. Volverán a sonar en noviembre de 1942.', 12000); }
}
/* EL PULIDO DEL FINAL (tercera ronda, como Santiniketan): con la secundaria para todos creada, toda la escuela trabaja a la par: pulir
   los saberes de Conwy cuesta y tarda la mitad, y una etapa pulida sigue sola con la siguiente si alcanza el 📖 */
const PULIR_CW = 0.5;   // la mitad, como dice la ficha (era 0,9 y la ficha decía «la mitad»; tercera partida a mano: 8 min de pulido tras el último tren)
function pulirCwListo() { return S.era === 12 && S.tecs[122] && S.tecs[122].fase !== 'sin'; }
function pulirCwX() { return pulirCwListo() ? PULIR_CW : 1; }
function encadenarPulidoCw(i) {
  const t = S.tecs[i], T = BALANCE.tecnologias[i];
  const reserva = saberesEpoca(12).filter(j => S.tecs[j].fase === 'novedad' || S.tecs[j].fase === 'valle').reduce((a, j) => a + BALANCE.tecnologias[j].formCosto, 0);
  if (!pulirCwListo() || T.era !== 12 || t.fase !== 'meseta' || (t.nivel || 0) >= 3 || t.prof > 0 || S.apr < profCosto(i) + reserva) return false;
  S.apr -= profCosto(i); t.profDur = Math.round(T.formDur * 0.7 * (1 - tamborRitmo()) * pulirCwX()); t.prof = t.profDur; return true;
}
function gwrychVisibleCw() { const e = estacion().i; return S.era === 12 && fechaCw() < 1941.9 && (e === 1 || e === 2) && luzDia() >= 0.45; }   // los jóvenes de Gwrych: en la cosecha, de día, mientras estuvieron en el castillo (1939-1941)
function radioSecretoCw() { const i = estacion().i; return S.era === 12 && radioCwLista() && (i === 2 || i === 3) && luzDia() < 0.5; }   // otoño e invierno (tercera partida a mano: solo en invierno, la ventana duraba 35 s por año); desde la cuarta, toda la noche y el crepúsculo (con 0,35 eran unos 35 s por noche)   // el secreto: la radio de la escuela, sola, de noche en invierno, habla en polaco
function mejorMudarCw() {   // con Isaacs (y sobre todo después del último tren): juntar a los hermanos separados, o mudar al que extraña a una casa donde le falte menos
  if (!isaacsActiva()) return null;
  const A = S.alojadosCw || [];
  for (let j = 0; j < A.length; j++) { const a = A[j]; if (!a.separado) continue; const b = A.find(o => o !== a && o.id === a.id && o.separado); if (b && libresCw(casaCw(b.casa)) >= 1) return { j, k: b.casa, juntar: b }; }
  let best = null;
  A.forEach((a, j) => { if (a.par || a.separado || a.junto || estadoCw(a) === 'bien' || estadoCw(a) === 'todo') return; const c0 = casaCw(a.casa), p0 = faltaPesoCw(a, c0) + (tiendaLlenaCw(c0) ? TIENDA_LLENA_CW : 0);
    for (const c of CASAS_CW) { if (c === c0 || libresCw(c) < 1) continue; const p = faltanCw(a, c, false).length + (c.tipo === 'tienda' && ocupadasCw(c) >= 1 ? TIENDA_LLENA_CW : 0) - (deseoCumpleCw(a, c) ? 0.5 : 0); if (p < p0 && (!best || p - p0 < best.d)) best = { j, k: c.k, d: p - p0 }; } });
  return best;
}
function enListaCw(L) { if (L.length < 2) return L.join(''); const par = L.some(x => / y /.test(x)); return L.slice(0, -1).join(', ') + (par ? ', y ' : ' y ') + L[L.length - 1]; }   // «Sheila y Stanley, Peggy y Mavis»: comas entre grupos y una sola «y» al final (cada par de hermanos ya trae la suya)
function consejoAlojarCw() {   // la consejera, para el gesto (sin abrir el modal: señala la sala o la casa)
  if (!alojarAbierto()) return null;
  const j = cartaUrgenteCw(0.9), E = S.esperanCw || [], N = esperanNinosCw();   // la consejera pide una carta solo para el que ya está por irse: si no, no dejaría hablar de lo demás
  { const V = S.trenesCw > TRENES_CW.length && hayCamaCw(false) ? E.filter(e => e.vuelve) : [];   // LA RED, sin tren nuevo: lo dice primero, unos 15 s (cuarta partida a mano: llegaban sin que nadie lo dijera y los ponía el oficial)
    if (V.length && (!vuelveDichoCw || performance.now() - vuelveDichoCw < 15000)) { if (!vuelveDichoCw) vuelveDichoCw = performance.now(); const pl = V.length > 1 || V.some(v => v.par); return { t: `${enListaCw(V.map(nomCw))} ${pl ? 'volvieron' : 'volvió'} de Liverpool y ${pl ? 'esperan' : 'espera'} en la sala. Toca la sala: ¿dónde vivirá${pl ? 'n' : ''} ahora?`, g: { x: SALA_CW.rx, y: SALA_CW.ry } }; } }
  if (j >= 0 && (S.mats.cartas || 0) >= 1) { const a = S.alojadosCw[j], c = casaCw(a.casa); return { t: `${nomCw(a)} ${vCw(a, 'extraña', 'extrañan')} su casa, en ${TIPO_CASA_CW[c.tipo].n}. Una carta ✉️ ${loCw(a)} calma (hay ${S.mats.cartas}): toca la sala y, en su casa, «Mandar una carta».`, g: { x: c.px, y: c.py } }; }
  if (E.length && hayCamaCw(false)) { const m = mejorAlojarCw('buena'); if (m) { const x = E[m.i], c = casaCw(m.k); return { t: `${N === 1 ? 'Un niño espera' : N + ' niños esperan'} en la sala. ${nomCw(x)} ${x.nec.filter(k => k !== 'hermanos').length ? x.nec.filter(k => k !== 'hermanos').map(k => NECESIDADES_CW[k].n.replace(/^nunca vio/, vCw(x, 'nunca vio', 'nunca vieron')).replace(/^todavía no lee/, vCw(x, 'todavía no lee', 'todavía no leen')).replace(/^habla/, vCw(x, 'habla', 'hablan'))).join(' y ') : x.par ? 'necesitan una casa con dos camas' : 'no necesita nada especial'}: ${calzaCw(x, c) ? `${TIPO_CASA_CW[c.tipo].n} ${vCw(x, 'le', 'les')} calza` : `ninguna casa libre ${vCw(x, 'le', 'les')} calza del todo; ${TIPO_CASA_CW[c.tipo].n} es donde menos ${vCw(x, 'le', 'les')} falta`}. Toca la sala: ¿dónde vivirá?`, g: { x: SALA_CW.rx, y: SALA_CW.ry } }; } }
  if (E.length && !E.some(cabeCw) && !S.dijoLlenoCw) { S.dijoLlenoCw = true; return { t: `${hayCamaCw(false) ? 'Queda una sola cama libre, y los hermanos necesitan dos' : 'No queda ninguna cama libre en el pueblo'}: ${N === 1 ? 'un niño espera' : N + ' niños esperan'} en la sala, con el té de las voluntarias, hasta que se libere una.`, g: { x: SALA_CW.rx, y: SALA_CW.ry } }; }   // dice lo que hay (se dice una vez)
  const mu = mejorMudarCw(); if (mu) { const a = S.alojadosCw[mu.j], c = casaCw(mu.k); return { t: mu.juntar ? `${a.nom} y ${mu.juntar.nom} viven en casas distintas, y en ${TIPO_CASA_CW[c.tipo].n}, donde vive ${mu.juntar.nom}, quedó una cama libre: toca la sala, toca a ${a.nom}, la casa y «Mudar». Juntos extrañan menos.` : `${a.nom} vive en ${TIPO_CASA_CW[casaCw(a.casa).tipo].n} y ${textoEstadoCw(a).replace(/^le falta/, 'le falta')}; en ${TIPO_CASA_CW[c.tipo].n} quedó una cama libre. Isaacs diría: pregúntale y múda${loCw(a)} (toca la sala, a ${a.nom}, la casa y «Mudar»).`, g: { x: SALA_CW.rx, y: SALA_CW.ry } }; }
  if (j >= 0 && (S.mats.cartas || 0) < 1 && S.alojadosCw[j].n >= 0.8 && !S.dijoSinCartasCw) { S.dijoSinCartasCw = true; const a = S.alojadosCw[j]; return { t: `${nomCw(a)} ${vCw(a, 'extraña', 'extrañan')} su casa y no hay cartas: nacen en las casas de los niños bien recibidos y se juntan en el buzón rojo. Recógelas.`, g: { x: BUZON_CW.x, y: BUZON_CW.y } }; }   // se dice una vez: no tapa al resto de la consejera
  return null;
}
/* ============================================================
   ANGICOS (era13-plan): EL GESTO, ELEGIR LA PALABRA.
   Con el círculo de la palabra (126) se abren los cuatro círculos (la casa, el árbol, la cárcel, el patio). Cada noche (60 s de
   juego) cada círculo necesita su palabra generadora: en el modal táctil #palabra se elige entre tres tarjetas, cada una con su
   palabra en portugués, su traducción y tres señas: 🔤 cuántas familias silábicas nuevas abre (las del MURAL que todavía no
   están encendidas), 🔥 cuánto pesa en la vida del pueblo y 🪜 si es difícil (sílabas trabadas: ch, lh, nh, ão, tr). Ninguna
   tarjeta gana en las tres a la vez (`mazoAn`). La cartilla es un botón chico: abre la familia que sigue en su orden, sin peso.
   - Cada tarjeta gasta una palabra 🗣️ (el material; la cartilla y ejercitar, no).
   - LA DIFÍCIL ANTES DE TIEMPO (con menos de seis familias simples encendidas) se aprende A MEDIAS: sus familias quedan a media luz.
   - LO QUE PESA LLENA EL CÍRCULO: con una palabra que pesa vuelven todos la noche siguiente y el debate deja una palabra nueva;
     con palabras vacías (y con la cartilla), cada noche falta alguien (vuelve cuando llega una que pesa).
   - EL OLVIDO SE VE VENIR: una familia que pasa noches sin usarse se va apagando en el mural; una palabra que la use la vuelve a
     encender. Con PASOS CHICOS (127, la herencia de Skinner) un círculo puede pasar la noche EJERCITANDO: las familias más
     apagadas quedan FIJAS (no se olvidan más).
   Lo que aprende el pueblo sube con el mural (`lectoresBonoAn`): cada familia encendida, por su luz, por la asistencia.
   ⚖️ LA ELECCIÓN REAL: abrir familias, llenar el círculo o fijar lo aprendido; cada noche, una sola cosa. COZY: si nadie elige
   en la noche (un minuto), el coordinador usa la cartilla. EL ATAJO «La palabra que pidan» elige siempre la que más pesa.
   FREIRE (la regla que transforma, para siempre): LEER EL MUNDO ANTES QUE LA PALABRA. Cuando el círculo debate una palabra que
   pesa, en orden (no a medias), compone palabras propias con sus familias: enciende una familia más y deja otra palabra.
   Las cifras y su porqué: docs/balance-epoca13.md.
   ============================================================ */
const NOCHE_AN = 60, SIMPLES_ANTES_AN = 6, FR_BAJA_AN = 0.3, PALABRAS_SOBRAN_AN = 8, MEDIAS_AN = 0.5;   // la noche (un minuto de juego); familias simples antes de las difíciles; cuánto se apaga por noche una familia sin uso; las luces dejan de traer palabras con 8; la luz de lo aprendido a medias
const PAGA_AN = 120, CARTILLA_ASIST_AN = 0.03, EJERCICIO_ASIST_AN = 0.1;   // 🏺 que paga el convenio cada noche por cada familia encendida en un círculo (por su asistencia); lo que vacía el círculo la cartilla y una noche de práctica (cada uno con su cuaderno, sin debate)
const ALFA_AN = 0.8, ASIST_MIN_AN = 0.8, FREIRE_VIAJE_AN = 150, FIJAR_AN = 4;   // cuánto sube lo que aprende el pueblo por familia encendida (promedio de los círculos); la asistencia más baja; Freire llega 150 s después de las fichas; cuántas familias fija una noche de ejercicio
function cartillaAnLista() { return S.era === 13 && S.tecs[123] && S.tecs[123].fase === 'meseta'; }
function escucharAn() { return S.era === 13 && S.tecs[124] && S.tecs[124].fase !== 'sin'; }
function fichasAnListas() { return S.era === 13 && S.tecs[125] && S.tecs[125].fase === 'meseta'; }
function palabraAnAbierta() { return S.era === 13 && S.tecs[126] && S.tecs[126].fase === 'meseta'; }
function pasosAnListos() { return S.era === 13 && S.tecs[127] && S.tecs[127].fase === 'meseta' && !S.sinSkinnerAn; }   // `sinSkinnerAn`: solo la ablación del bot
function hora40Lista() { return S.era === 13 && S.tecs[128] && S.tecs[128].fase === 'meseta'; }
function freireActivo() { return S.era === 13 && S.freireAn === 2 && !S.sinFreireAn; }
function famVaciasAn() { const m = {}; for (const f of FAMILIAS_AN) m[f] = { v: 0, fr: 0, fija: false }; return m; }
function circulosAn() { if (!S.circulosAn) S.circulosAn = CIRCULOS_AN.map(c => ({ k: c.k, a: 1, espera: false, ult: null, mazo: null, m: famVaciasAn() })); return S.circulosAn; }
function famAn(ci) { return circulosAn()[ci].m; }
function muralAn() {   // EL MURAL del pueblo: lo mejor de cada familia en los cuatro círculos (el marcador de progreso)
  const C = circulosAn(), M = famVaciasAn();
  for (const c of C) for (const f of FAMILIAS_AN) { const x = c.m[f]; if (x.v > M[f].v || (x.v === M[f].v && x.fr > M[f].fr)) { M[f].v = x.v; M[f].fr = x.fr; } if (x.fija) M[f].fija = true; }
  return (S.mural = M);
}
function brilloAn(f, ci) { const m = ci === undefined ? muralAn()[f] : famAn(ci)[f]; return !m || !m.v ? 0 : m.fija ? 1 : Math.max(0, Math.min(1, m.fr / 0.5)); }   // la luz de una familia: se apaga de a poco sin uso
function encendidaAn(f, ci) { const m = ci === undefined ? muralAn()[f] : famAn(ci)[f]; return brilloAn(f, ci) >= 0.5 && m.v >= 1; }
function simplesEncendidasAn(ci) { const m = famAn(ci); return FAMILIAS_AN.filter(f => !DIFICILES_AN.includes(f) && m[f].v >= MEDIAS_AN).length; }   // las simples que el círculo ya tiene, aunque sea a media luz
function valorCirculoAn(ci) { const m = famAn(ci); return FAMILIAS_AN.reduce((s2, f) => s2 + m[f].v * brilloAn(f, ci), 0); }
function asistenciaAn() { const C = circulosAn(); return C.reduce((s2, c) => s2 + c.a, 0) / C.length; }
function valorMuralAn() { const C = circulosAn(); return C.reduce((s2, c, i) => s2 + valorCirculoAn(i) * c.a, 0) / C.length; }
function lectoresBonoAn() { return S.era === 13 && palabraAnAbierta() ? 1 + ALFA_AN * valorMuralAn() : 1; }
function apagandoseAn(ci) { const m = famAn(ci); return FAMILIAS_AN.filter(f => m[f].v > 0 && !m[f].fija && brilloAn(f, ci) < 0.8); }
function senasAn(p, ci) {   // las tres señas de una palabra para un círculo, según lo que ya tiene encendido
  const m = famAn(ci), nuevas = p.f.filter(f => m[f].v < 1).length, dificil = !!p.trab || p.f.some(f => DIFICILES_AN.includes(f));
  return { nuevas: Math.min(3, nuevas), abre: nuevas, peso: p.peso, dificil, medias: dificil && simplesEncendidasAn(ci) < SIMPLES_ANTES_AN };   // `abre`: las que de verdad enciende (la seña 🔤 y el texto); `nuevas`, con tope, es lo que vale para el consejero y el bot
}
function deAn(p) { return ('de ' + p.de).replace(/^de el /, 'del '); }   // «del levantamiento», «de la feria»
function esAn(p) { return p.es && p.es !== p.w ? ` (${p.es})` : ''; }   // la traducción entre paréntesis, si no es la misma palabra («voto»)
function mazoAn(ci) {   // las tres tarjetas de la noche para un círculo: la que pesa, la que abre, la fácil; ninguna gana en las tres
  const sem = (S.nochesAn || 0) * 7 + ci, P = PALABRAS_AN.map((p, i) => ({ p, i, s: senasAn(p, ci) }));   // + ci, no + 3·ci: con 3·ci todos los círculos sacaban la misma tarjeta de cada lista (el mismo resto al dividir por 3)
  const tension = o => o.s.dificil || o.s.nuevas <= 1;
  const pesa = P.filter(o => o.s.peso === 2).sort((a, b) => (sem % 2 ? 0 : (tension(a) === tension(b) ? 0 : tension(a) ? -1 : 1)) || a.s.nuevas - b.s.nuevas);   // la que pesa: una noche sí y otra no, difícil o que abre poco; si gana en todo, la regla de abajo la cambia
  const abre = P.filter(o => o.s.peso <= 1 && o.s.nuevas >= 2).sort((a, b) => b.s.nuevas - a.s.nuevas);
  const facil = P.filter(o => !o.s.dificil && o.s.nuevas === 1 && o.s.peso <= 1).sort((a, b) => b.s.peso - a.s.peso);
  const tomar = (L, usadas) => { const l2 = L.filter(o => !usadas.includes(o.i)); return l2.length ? l2[sem % Math.min(3, l2.length)] : null; };
  const out = [], us = [];
  for (const L of [pesa, abre, facil]) { const o = tomar(L, us) || tomar(P.filter(q => q.s.nuevas >= 1), us) || tomar(P, us); if (o) { out.push(o); us.push(o.i); } }
  const gana = (a, b) => a.s.nuevas >= b.s.nuevas && a.s.peso >= b.s.peso && (!a.s.medias || b.s.medias) && (a.s.nuevas > b.s.nuevas || a.s.peso > b.s.peso || (b.s.medias && !a.s.medias));
  for (let k = 0; k < out.length; k++) if (out.length > 1 && out.every((b, j) => j === k || gana(out[k], b))) {
    const alt = P.filter(q => !us.includes(q.i) && !out.every((b, j) => j === k || gana(q, b)) && q.s.peso === out[k].s.peso).sort((a, b) => a.s.nuevas - b.s.nuevas)[0];
    if (alt) { us.push(alt.i); out[k] = alt; }
  }
  /* NINGUNA TARJETA PIERDE EN LAS TRES SEÑAS contra otra de la mano (lo que se ve: 🔤 cuántas abre, 🔥 lo que pesa, 🪜 difícil; la
     primera partida a mano vio BOLA y DEDO perder en todo contra PROMESSA): la dominada se cambia por otra que ni pierda ni gane en
     todo contra las demás (la del peso más parecido). La que pesa no se toca: la regla de
     arriba ya la hace costar algo. */
  const domina = (a, b) => a.s.abre >= b.s.abre && a.s.peso >= b.s.peso && (!a.s.dificil || b.s.dificil) && (a.s.abre > b.s.abre || a.s.peso > b.s.peso || (b.s.dificil && !a.s.dificil));
  for (let pas = 0; pas < 4 && out.length > 1; pas++) {
    let k = -1;
    for (let b = out.length - 1; b >= 0 && k < 0; b--) if (out[b].s.peso < 2 && out.some((a, j) => j !== b && domina(a, out[b]))) k = b;
    if (k < 0) break;
    const libre = q => !us.includes(q.i) && out.every((o, j) => j === k || (!domina(o, q) && !domina(q, o)));
    const alt = P.filter(libre).sort((x, y) => Math.abs(x.s.peso - out[k].s.peso) - Math.abs(y.s.peso - out[k].s.peso) || y.s.abre - x.s.abre)[0];
    if (!alt) break;
    us.push(alt.i); out[k] = alt;
  }
  return out.map(o => o.i);
}
function usarFamiliasAn(ci, fs, nivel) { const m = famAn(ci); for (const f of fs) { m[f].v = Math.max(m[f].v, nivel); m[f].fr = 1; } const u = circulosAn()[ci]; u.usadas = (u.usadas || []).concat(fs); }
function iniciarNocheAn(silencioso) {   // empieza la noche: cada círculo necesita su palabra; lo que no se usó se apaga un poco; el convenio paga
  const C = circulosAn();
  C.forEach((c, i) => { if (c.espera) cartillaAn(i, 'auto'); });   // el coordinador usa la cartilla donde nadie eligió
  if (S.nochesAn) { const p = Math.round(PAGA_AN * C.reduce((s2, c, i) => s2 + FAMILIAS_AN.filter(f => encendidaAn(f, i)).length * c.a, 0)); if (p > 0) { S.pre += p; if (!silencioso) fx.pops.push({ x: SALA_AN.x, y: SALA_AN.y - 0.7, txt: `💰 el convenio paga por los círculos · +${fmt(p)} ${monIco()}`, born: performance.now() }); } }
  C.forEach((c, i) => { const m = c.m; for (const f of FAMILIAS_AN) { const x = m[f]; if (x.v > 0 && !x.fija && !(c.usadas || []).includes(f)) { const antes = brilloAn(f, i); x.fr = Math.max(0, x.fr - FR_BAJA_AN); if (antes >= 0.5 && brilloAn(f, i) < 0.5) { S.apagadasAn = (S.apagadasAn || 0) + 1; if (!S.vioApaga && !silencioso) { S.vioApaga = true; toast(`🕯️ <b>En ${CIRCULOS_AN[i].n} se apaga la familia ${NOMBRE_FAMILIA_AN(f)}.</b> Hace noches que nadie la usa. Una palabra que la tenga, o una noche de práctica, la vuelve a encender.`, 13000); } } } } c.usadas = []; });
  S.nochesAn = (S.nochesAn || 0) + 1; S.nocheT = 0;
  C.forEach((c, i) => { c.espera = true; c.mazo = mazoAn(i); });
  muralAn();
}
function elegirPalabraAn(ci, k, como = 'mano') {   // EL GESTO: el círculo ci recibe la palabra de la tarjeta k
  const c = circulosAn()[ci]; if (!c || !c.espera || !c.mazo || c.mazo[k] === undefined || (S.mats.palabras || 0) < 1) return false;
  const p = PALABRAS_AN[c.mazo[k]], s2 = senasAn(p, ci);
  S.mats.palabras -= 1;
  usarFamiliasAn(ci, p.f, s2.medias ? MEDIAS_AN : 1);   // a medias: toda la palabra queda a media luz (una palabra que la use bien, después, la enciende del todo)
  if (s2.medias) S.mediasAn = (S.mediasAn || 0) + 1;
  c.a = p.peso === 2 ? 1 : Math.max(ASIST_MIN_AN, c.a - (p.peso === 1 ? 0.03 : 0.1));
  if (p.peso === 2 && !s2.medias) {   // el debate de la ficha deja una palabra nueva; con Freire, el círculo compone palabras propias
    S.pesadasAn = (S.pesadasAn || 0) + 1; S.mats.palabras = (S.mats.palabras || 0) + 1;
    if (freireActivo()) { const f = ORDEN_CARTILLA_AN.find(x => famAn(ci)[x].v < 1 && !DIFICILES_AN.includes(x)); if (f) usarFamiliasAn(ci, [f], 1); S.compuestasAn = (S.compuestasAn || 0) + 1;
      if (!S.vioCompone && como === 'mano') { S.vioCompone = true; toast(`✍️ <b>El círculo compone sus palabras.</b> Con las sílabas de «${p.w}» arman palabras propias: leer el mundo antes que la palabra. Se enciende una familia más.`, 12000); } }
  }
  if (s2.medias && !S.vioMedias && como === 'mano') { S.vioMedias = true; toast(`🪜 <b>«${p.w}» se aprendió a medias.</b> Tiene sílabas trabadas y el círculo todavía no tiene sus familias simples: la palabra entera queda a media luz.`, 12000); }
  if (como === 'pidan') S.pidanAn = (S.pidanAn || 0) + 1;
  c.espera = false; c.ult = p.w;
  const C = CIRCULOS_AN[ci]; fx.pops.push({ x: C.px, y: C.py - 0.6, txt: `🗣️ «${p.w}»${s2.medias ? ' · a medias' : p.peso === 2 ? ' · el círculo se llena' : ''}`, born: performance.now() });
  muralAn(); if (typeof renderHUD === 'function') renderHUD(); guardar(); return true;
}
function cartillaAn(ci, como = 'mano') {   // la cartilla: la familia que sigue en su orden, sin peso
  const c = circulosAn()[ci]; if (!c || !c.espera) return false;
  const m = famAn(ci), sig = () => ORDEN_CARTILLA_AN.find(x => m[x].v < 1 && (!DIFICILES_AN.includes(x) || simplesEncendidasAn(ci) >= SIMPLES_ANTES_AN));
  let f = sig(); if (f) usarFamiliasAn(ci, [f], 1);
  if ((S.nochesAn || 0) % 2 === 0) { const f2 = sig(); if (f2) usarFamiliasAn(ci, [f2], 1); }   // la cartilla abre una familia por noche, y una noche sí y otra no, dos: en su orden perfecto
  usarFamiliasAn(ci, FAMILIAS_AN.filter(x => m[x].v > 0 && x !== f), 0);   // la cartilla repasa en orden todo lo que ya tiene: nada se apaga, pero nada se fija
  c.a = Math.max(ASIST_MIN_AN, c.a - CARTILLA_ASIST_AN); c.espera = false; c.ult = 'cartilla';
  S.cartillasAn = (S.cartillasAn || 0) + 1; if (como === 'auto') S.autoAn = (S.autoAn || 0) + 1;
  if (como === 'auto' && !S.vioAutoAn) { S.vioAutoAn = true; toast('📗 <b>El coordinador usó la cartilla</b> donde nadie eligió la palabra de la noche. Se aprende parejo, pero el círculo se va vaciando: la cartilla no habla de la vida de nadie.', 12000); }
  muralAn(); return true;
}
function ejercitarAn(ci) {   // con pasos chicos: el círculo pasa la noche ejercitando; sus familias más apagadas quedan fijas
  const c = circulosAn()[ci]; if (!c || !c.espera || !pasosAnListos()) return false;
  const m = famAn(ci), lista = FAMILIAS_AN.filter(f => m[f].v > 0 && !m[f].fija).sort((a, b) => brilloAn(a, ci) - brilloAn(b, ci) || m[b].v - m[a].v).slice(0, FIJAR_AN);
  if (!lista.length) return false;
  for (const f of lista) { m[f].fija = true; m[f].fr = 1; }   // lo a medias queda fijo a media luz: la práctica no arregla el orden
  c.a = Math.max(ASIST_MIN_AN, c.a - EJERCICIO_ASIST_AN); c.espera = false; c.ult = 'ejercicio'; S.ejerciciosAn = (S.ejerciciosAn || 0) + 1;
  if (!S.vioEjercitar) { S.vioEjercitar = true; toast(`📘 <b>Una noche de práctica.</b> Cada uno con su cuaderno de pasos, la respuesta tapada con una tira de papel: en ${CIRCULOS_AN[ci].n} las familias ${lista.join(', ')} quedan fijas y no se olvidan más.`, 12000); }
  muralAn(); guardar(); return true;
}
function palabraQuePidanAn() { let n = 0; circulosAn().forEach((c, i) => { if (!c.espera || !c.mazo || (S.mats.palabras || 0) < 1) return; const k = c.mazo.map((pi, j) => ({ j, p: PALABRAS_AN[pi].peso })).sort((a, b) => b.p - a.p)[0].j; if (elegirPalabraAn(i, k, 'pidan')) n++; }); return n; }   // EL ATAJO: la que más pesa, en todos los círculos
function mejorPalabraAn(ci, modo = 'buena') {   // LA POLÍTICA QUE GANA (el bot y el consejero): { k } (tarjeta), 'cartilla', 'ejercitar' o null
  const c = circulosAn()[ci]; if (!c || !c.espera || !c.mazo) return null;
  const sinPal = (S.mats.palabras || 0) < 1, m = famAn(ci), apag = apagandoseAn(ci).length;
  if (modo === 'cartilla') return 'cartilla';
  if (pasosAnListos() && (modo === 'ejercitar' || ((modo === 'buena' || modo === 'pesa') && apag >= 2))) { if (FAMILIAS_AN.some(f => m[f].v > 0 && !m[f].fija)) return 'ejercitar'; }
  if (sinPal) return 'cartilla';
  const T = c.mazo.map((pi, k) => ({ k, s: senasAn(PALABRAS_AN[pi], ci) }));
  if (modo === 'azar') return { k: Math.floor(Math.random() * T.length) };
  if (modo === 'pesa') return { k: T.slice().sort((a, b) => b.s.peso - a.s.peso || b.s.nuevas - a.s.nuevas)[0].k };
  if (modo === 'facil') return { k: T.slice().sort((a, b) => (a.s.dificil - b.s.dificil) || a.s.nuevas - b.s.nuevas)[0].k };
  const val = o => o.s.nuevas + 2.5 * o.s.peso - (o.s.medias ? 6 : 0) + (o.s.peso === 2 && !o.s.medias && freireActivo() ? 1 : 0);   // lo que pesa, en orden (nunca a medias), y lo que abre
  return { k: T.slice().sort((a, b) => val(b) - val(a))[0].k };
}
function avanzarPalabraAn(dt, silencioso) {   // los relojes del gesto
  if (!palabraAnAbierta()) return;
  circulosAn();
  S.nocheT = (S.nocheT || 0) + dt;
  if (!S.nochesAn || S.nocheT >= NOCHE_AN) iniciarNocheAn(silencioso);
}
function consejoPalabraAn() {   // el consejero, para el gesto (sin abrir el modal: señala la sala del círculo)
  if (!palabraAnAbierta()) return null;
  const C = circulosAn(), esperan = C.filter(c => c.espera);
  if (!esperan.length) return null;
  const ci = C.indexOf(esperan[0]), m = mejorPalabraAn(ci, 'buena'), n = esperan.length, g = { x: SALA_AN.x, y: SALA_AN.y };
  const quien = `${n === 1 ? 'Un círculo espera' : n + ' círculos esperan'} la palabra de la noche`;
  if (m === 'ejercitar') return { t: `${quien}. En ${CIRCULOS_AN[ci].n} se apagan ${apagandoseAn(ci).length} familias: que pase la noche ejercitando, y quedarán fijas. Toca la sala del círculo.`, g };
  if (m === 'cartilla') return { t: `${quien} y no quedan palabras del pueblo: la cartilla sirve por esta noche. Las palabras nacen donde la gente trabaja y conversa: recógelas.`, g };
  if (m && m.k !== undefined) { const p = PALABRAS_AN[C[ci].mazo[m.k]], s2 = senasAn(p, ci); return { t: `${quien}. Para ${CIRCULOS_AN[ci].n}, «${p.w}»${esAn(p)}: ${s2.abre ? `abre ${s2.abre} ${s2.abre === 1 ? 'familia' : 'familias'}` : 'no abre familias'}${p.peso === 2 ? ' y pesa aquí' : ''}${s2.medias ? ', pero es difícil todavía' : ''}. Toca la sala del círculo.`, g }; }
  return null;
}
function secretoBenzedeiraAn() { return S.era === 13 && escucharAn() && estacion().i === 0 && luzDia() < 0.55 && luzDia() > 0.15; }   // el secreto: la seca, al caer la tarde, en la última casa
function querenciaPalabrasAn() { return [{ x: MATERIAL_AN.x, y: MATERIAL_AN.y - 0.5, r: 0.6 }, { x: FERIA_AN.x, y: FERIA_AN.y + 0.6, r: 0.5 }, ...CIRCULOS_AN.map(c => ({ x: c.px, y: c.py + 0.4, r: 0.3 }))]; }
/* ============================================================
   EL MIT (era19-plan): EL GESTO, INSTRUIR A LA TORTUGA. No es un puzle de programación: cada niño llega con un PROYECTO
   (una casa, una estrella, una flor de cuadrados…) que trae su secuencia ya propuesta. Con la sala de computación (130) se
   abren los cuatro puestos (`S.puestosMit`); en el modal táctil #tortuga, la protagonista es LA FILA de los proyectos que
   vienen (`S.filaMit`, tres a la vista), con cuántas fichas pide cada uno.
   - LA DECISIÓN, CON UN TOQUE: en el proyecto que está por correr, las fichas que se repiten se marcan solas; «Definir» las
     nombra (PARA CUADRADO) y la ficha nueva entra a la paleta (`S.procsMit`): cuesta una sesión ahora (DEF_SEG_MIT) y abarata los
     proyectos que la usan (cada uso, una ficha en vez de muchas). «Correr» lo corre como está.
   - SI SALE DISTINTO, NO ES UN FRACASO: algunos dibujos salen torcidos (más los programas largos). Al depurar, el tramo torcido
     ilumina su ficha sospechosa y el niño confirma: se arregla en un momento y deja una MUESCA (saber para la clase); borrar y
     escribirlo de nuevo cuesta el programa entero y no deja nada.
   - Lo que aprende la sala sube con los proyectos que se terminan en los últimos dos minutos (`tortugaBonoMit`), y más si
     usaron un procedimiento (las ideas poderosas).
   ⚖️ CUÁNDO ABSTRAER: no definir nunca deja cada proyecto igual de largo; definir de todo llena la paleta de procedimientos que
   nadie usa y los niños esperan. Gana definir lo que se repite en la fila. COZY: si nadie decide en un minuto, el proyecto corre
   como viene (y un dibujo torcido se depura solo). EL ATAJO «Que lo escriba el maestro»: sale bien al primer intento, sin
   errores ni procedimientos (la máquina vuelve a programar al niño), y enseña menos.
   PAPERT (la regla que transforma, para siempre): DEPURAR, NO BORRAR. Antes de él, lo torcido se borra entero y no deja nada; con
   él, cada error encontrado es una muesca y se corre de nuevo solo el tramo torcido, y jugar a ser la
   tortuga deja ver uno de cada tres errores antes de correr. VYGOTSKY (el compañero que sabe, 132): el niño que ya definió un
   procedimiento ayuda a otro a encontrar su error: el tramo que se corre de nuevo es más corto, y aprenden los dos (la muesca
   vale una vez y media).
   Las cifras y su porqué: docs/balance-epoca19.md.
   ============================================================ */
const SEG_FICHA_MIT = 2, FIJO_MIT = 30, DEF_SEG_MIT = 40, DEP_SEG_MIT = 6, TRAMO_MIT = 0.4, TRAMO_C_MIT = 0.05, PALETA_SEG_MIT = 18;   // segundos de juego por ficha y por proyecto (cargarlo, que la tortuga dibuje, imprimir); definir (una sesión); depurar: lo mínimo, y el tramo torcido que se corre de nuevo (con el compañero que sabe, más corto); cada procedimiento de un solo proyecto en la paleta demora a todos
const AUTO_MIT = 60, VENTANA_MIT = 120, DISQUETES_SOBRAN_MIT = 8, ERR0_MIT = 0.15, ERRF_MIT = 60;   // el automático (segundos reales); la ventana de lo que aprende la sala; las luces dejan de traer disquetes con 8; los dibujos torcidos: 15 % más una ficha de cada 60
const ALFA_MIT = 0.036, BASE_MIT = 40, VALOR_PROC_MIT = 0.6, VALOR_MAESTRO_MIT = 1.6, MUESCA_S_MIT = 6.5, VYG_M_MIT = 2;   // lo que aprende la sala: ×(1 + 0,036 × (40 + lo terminado en la ventana)); cada proyecto vale 1, 1,6 si usó un procedimiento, 1,6 el del maestro; la muesca: 6,5 s de lo que aprende la sala (el doble con el compañero que sabe)
const PAGA_MIT = 60, PAGA_SEG_MIT = 10, PAPERT_VIAJE_MIT = 280, PULIR_CD_MIT = 0.18;   // 🏺 por proyecto terminado (por su valor) y por segundo de máquina en uso; Papert llega 280 s después de los procedimientos; con el CD-ROM, pulir cuesta y tarda un 82 % menos y la cadena sigue sola (como en Santiniketan)
function tortugaPisoMit() { return S.era === 19 && S.tecs[129] && S.tecs[129].fase !== 'sin'; }
function tortugaMitAbierta() { return S.era === 19 && S.tecs[130] && S.tecs[130].fase === 'meseta'; }
function depurarMitListo() { return papertMitActivo(); }   // DEPURAR, NO BORRAR es la regla de Papert: antes de recibirlo, un programa que falla se borra y se escribe de nuevo, y el error no deja nada
function companeroMit() { return S.era === 19 && S.tecs[132] && S.tecs[132].fase === 'meseta' && !S.sinVygotskyMit; }   // `sinVygotskyMit`: solo la ablación del bot
function legoMit() { return S.era === 19 && S.tecs[133] && S.tecs[133].fase === 'meseta'; }
function cdromMit() { return S.era === 19 && S.tecs[134] && S.tecs[134].fase !== 'sin'; }
function papertMitActivo() { return S.era === 19 && S.papert === 2 && !S.sinPapertMit; }
function pulirMitX() { return cdromMit() ? PULIR_CD_MIT : 1; }
function encadenarPulidoMit(i) {   // la etapa siguiente del mismo saber, sola, si alcanza el 📖 (sin comerse lo que espera formarse); si ese saber ya está entero, la de otro de la sala
  if (!cdromMit() || BALANCE.tecnologias[i].era !== 19) return false;
  const reserva = saberesEpoca(19).filter(j => S.tecs[j].fase === 'novedad' || S.tecs[j].fase === 'valle').reduce((a, j) => a + BALANCE.tecnologias[j].formCosto, 0);
  const puede = j => S.tecs[j].fase === 'meseta' && (S.tecs[j].nivel || 0) < 3 && !(S.tecs[j].prof > 0) && S.apr >= profCosto(j) + reserva;
  const k = puede(i) ? i : ((S.tecs[i].nivel || 0) >= 3 ? saberesEpoca(19).find(puede) : undefined); if (k === undefined) return false;
  const t = S.tecs[k], T = BALANCE.tecnologias[k];
  S.apr -= profCosto(k); t.profDur = Math.round(T.formDur * 0.7 * (1 - tamborRitmo()) * pulirMitX()); t.prof = t.profDur; return true;
}
function proyectoMit(k) { return PROYECTOS_MIT.find(p => p.k === k); }
function procDisponibleMit(q) { const P = PROCS_MIT[q]; return P && S.tecs[P.saber] && S.tecs[P.saber].fase === 'meseta'; }
function fichasMit(p) { const D = S.procsMit || []; return p.sueltas + Object.entries(p.usa).reduce((s2, [q, n]) => s2 + n * (D.includes(q) ? 1 : PROCS_MIT[q].fichas), 0); }
function candidatosMit(p) { const D = S.procsMit || []; return Object.keys(p.usa).filter(q => !D.includes(q) && procDisponibleMit(q)); }
function siguienteProyectoMit() {   // el que sigue en el orden (los de LEGO, solo con la tortuga que se construye)
  for (let g = 0; g < ORDEN_PROYECTOS_MIT.length; g++) { const k = ORDEN_PROYECTOS_MIT[(S.ordenMit = (S.ordenMit || 0) + 1) % ORDEN_PROYECTOS_MIT.length]; const p = proyectoMit(k); if (!p.lego || legoMit()) return k; }
  return 'estrella';
}
function filaMit() { if (!S.filaMit) S.filaMit = []; while (S.filaMit.length < 3) S.filaMit.push(siguienteProyectoMit()); return S.filaMit; }
function puestosMit() { if (!S.puestosMit) S.puestosMit = PUESTOS_MIT.map(() => ({ p: null, t: 0, total: 0, espera: false, error: false, errorPend: false, maestro: false })); return S.puestosMit; }
function tortugaBonoMit() { if (S.era !== 19 || !tortugaMitAbierta()) return 1; const t0 = (S.tiempoJuego || 0) - VENTANA_MIT; return 1 + ALFA_MIT * (BASE_MIT + (S.hechosMit || []).filter(h => h.t >= t0).reduce((s2, h) => s2 + h.v, 0)); }   // la sala con sus máquinas, y lo que se terminó en los últimos dos minutos
function muescaMit() { return Math.round(tasa() * MUESCA_S_MIT * (companeroMit() ? VYG_M_MIT : 1)); }   // un error encontrado (con Papert): saber para la clase; con el compañero que sabe, aprenden los dos
function inutilesMit(p) { return (S.procsMit || []).filter(q => !p.usa[q] && PROCS_MIT[q].solo).length; }   // la paleta llena de procedimientos que nadie más usa (los de un solo proyecto): buscar en ella demora a todos
function errorProbMit(f) { return Math.min(0.7, ERR0_MIT + f / ERRF_MIT); }   // los programas largos salen torcidos más seguido
function tomarProyectoMit(pi) {   // un puesto libre toma el proyecto que encabeza la fila
  const u = puestosMit()[pi], F = filaMit(), k = F.shift(); filaMit();
  const p = proyectoMit(k); Object.assign(u, { p: k, t: 0, total: 0, espera: true, error: false, errorPend: false, maestro: false, usoProc: false });
  if (!candidatosMit(p).length) correrMit(pi, 'solo');   // nada que definir: corre ya
}
function definirMit(pi, q, como = 'mano') {   // LA DECISIÓN: nombrar lo que se repite (PARA CUADRADO): una sesión ahora, y los proyectos que lo usan se acortan
  const u = puestosMit()[pi]; if (!u || !u.p || !u.espera || !procDisponibleMit(q) || (S.procsMit || []).includes(q)) return false;
  if (como === 'mano') { S.autoModoMit = false; S.decideMitT = 0; }
  S.procsMit = (S.procsMit || []).concat([q]); S.definidosMit = (S.definidosMit || 0) + 1;
  u.defT = (u.defT || 0) + DEF_SEG_MIT;   // la sesión de definir se suma a lo que tardará este proyecto
  S.mats.disquetes = (S.mats.disquetes || 0) + 1;   // cada procedimiento definido se guarda en un disquete
  const P = PUESTOS_MIT[pi]; fx.pops.push({ x: P.x, y: P.y - 0.7, txt: `💾 PARA ${PROCS_MIT[q].n}: entra a la paleta`, born: performance.now() });
  if (!S.vioDefinirMit && como === 'mano') { S.vioDefinirMit = true; toast(`💾 <b>PARA ${PROCS_MIT[q].n}.</b> Lo que se repetía tiene nombre: entra a la paleta, y cada proyecto que lo use cuesta una ficha en vez de ${PROCS_MIT[q].fichas}. Definirlo costó una sesión; mira la fila: lo que viene lo aprovecha.`, 13000); }
  if (!candidatosMit(proyectoMit(u.p)).length) correrMit(pi, como);
  guardar(); return true;
}
function correrMit(pi, como = 'mano') {   // correr el proyecto como está (o como lo escribió el maestro)
  const u = puestosMit()[pi]; if (!u || !u.p || !u.espera) return false;
  const p = proyectoMit(u.p), f = como === 'maestro' ? p.sueltas + Object.values(p.usa).reduce((s2, n) => s2 + n, 0) : fichasMit(p);   // el maestro escribe rápido, con sus propios procedimientos (que el niño no ve)
  if (como === 'mano' || como === 'maestro') { S.autoModoMit = false; S.decideMitT = 0; }   // alguien decidió: el reloj del automático vuelve a empezar
  u.espera = false; u.maestro = como === 'maestro'; u.usoProc = !u.maestro && Object.keys(p.usa).some(q => (S.procsMit || []).includes(q));
  if (!u.maestro) Object.keys(p.usa).forEach(q => { if ((S.procsMit || []).includes(q)) (S.usosMit = S.usosMit || {})[q] = (S.usosMit[q] || 0) + 1; });
  u.prog = FIJO_MIT + f * SEG_FICHA_MIT + (u.maestro ? 0 : PALETA_SEG_MIT * inutilesMit(p)); u.total = (u.defT || 0) + u.prog; u.t = u.total; u.defT = 0;
  S.corridasMit = (S.corridasMit || 0) + 1;
  u.error = !u.maestro && ((S.corridasMit * 0.618) % 1) < errorProbMit(f);   // determinista: el bot mide igual cada vez
  if (u.error && papertMitActivo() && S.corridasMit % 3 === 0) {   // JUGAR A SER LA TORTUGA (Papert): caminar la figura deja ver uno de cada tres errores antes de correr
    u.error = false; const b = muescaMit(); S.apr += b; S.aprTotal += b; S.muescasMit = (S.muescasMit || 0) + 1; S.serTortugaMit = (S.serTortugaMit || 0) + 1;
    if (!S.vioSerTortugaMit && como === 'mano') { S.vioSerTortugaMit = true; toast('🚶 <b>Jugar a ser la tortuga.</b> Antes de correr su programa, el niño camina la figura en el piso: «si giro así, me choco con la puerta». El error se ve antes, y también es una muesca.', 12000); }
  }
  if (como === 'auto') S.autoMit = (S.autoMit || 0) + 1;
  if (como === 'maestro') { S.maestroMit = (S.maestroMit || 0) + 1; if (!S.vioMaestroMit) { S.vioMaestroMit = true; toast('👩‍🏫 <b>Que lo escriba el maestro.</b> El programa sale bien al primer intento: sin errores que buscar ni procedimientos nuevos. La máquina vuelve a programar al niño, y el niño aprende menos.', 12000); } }
  return true;
}
function depurarMit(pi, modo = 'depurar', como = 'mano') {   // el dibujo salió torcido: depurar (la ficha sospechosa, una muesca) o borrar y escribirlo de nuevo
  const u = puestosMit()[pi]; if (!u || !u.errorPend) return false;
  u.errorPend = false; S.erroresMit = (S.erroresMit || 0) + 1; if (como === 'mano') { S.autoModoMit = false; S.decideMitT = 0; }
  if (modo === 'borrar' || !depurarMitListo()) { u.t = u.prog || u.total; return true; }   // todo de nuevo: el error no deja nada (y antes de Papert no se sabe hacer otra cosa)
  u.t = Math.max(DEP_SEG_MIT, (u.prog || 0) * (companeroMit() ? TRAMO_C_MIT : TRAMO_MIT));   // se corre de nuevo solo el tramo torcido (con el compañero que sabe, se encuentra antes)
  const b = Math.round(muescaMit() * (como === 'auto' ? 0.75 : 1)); S.apr += b; S.aprTotal += b; S.muescasMit = (S.muescasMit || 0) + 1;   // si se depura solo (nadie confirmó la ficha), se aprende menos
  const P = PUESTOS_MIT[pi]; fx.pops.push({ x: P.x, y: P.y - 0.7, txt: `🐞 el error encontrado: una muesca · +${fmtS(b)} 📖`, born: performance.now() });
  if (!S.vioErrorMit) { S.vioErrorMit = true; toast('🐞 <b>El dibujo salió torcido.</b> No es un fracaso: el tramo torcido señala su ficha sospechosa, el niño la confirma y se arregla. Cada error encontrado es una muesca de saber, como en el hueso de la Época 1.', 13000); }
  return true;
}
function terminarMit(pi, silencioso) {
  const u = puestosMit()[pi], p = proyectoMit(u.p);
  const v = u.maestro ? VALOR_MAESTRO_MIT : 1 + (u.usoProc ? VALOR_PROC_MIT : 0);
  (S.hechosMit = S.hechosMit || []).push({ t: S.tiempoJuego, v, k: u.p });
  if (S.hechosMit.length > 40) S.hechosMit.splice(0, S.hechosMit.length - 40);
  S.terminadosMit = (S.terminadosMit || 0) + 1; S.pre += Math.round(PAGA_MIT * v);
  if (!silencioso) { const P = PUESTOS_MIT[pi]; fx.pops.push({ x: P.x, y: P.y - 0.6, txt: `${p.ic} ${p.n}, a la pared`, born: performance.now() }); }
  Object.assign(u, { p: null, t: 0, total: 0, espera: false, error: false, errorPend: false, maestro: false, usoProc: false });
}
function avanzarTortugaMit(dt, silencioso) {   // los relojes del gesto
  if (!tortugaMitAbierta()) return;
  const U = puestosMit(); filaMit();
  const real = dt / (typeof warp === 'number' && warp > 0 ? warp : 1), quieto = (typeof panelActivo !== 'undefined' && panelActivo) || (typeof fichaActiva !== 'undefined' && fichaActiva) || (typeof visitaAbierta !== 'undefined' && visitaAbierta);
  U.forEach((u, pi) => { if (!u.p) tomarProyectoMit(pi); });
  /* cozy: si nadie decide en un minuto (un solo reloj para la sala), lo que espera corre como viene y lo torcido se depura solo.
     El minuto corre solo mientras algo espera (QA a mano, 2026-11-30: con el reloj siempre en marcha, un proyecto recién llegado
     corría solo a los pocos segundos y la sala pasaba a sola aunque el jugador hubiera decidido todo) */
  if (!decisionesMit().length) S.decideMitT = 0; else if (!quieto) S.decideMitT = (S.decideMitT || 0) + real;
  if (S.decideMitT >= AUTO_MIT || (S.autoModoMit && decisionesMit().length)) {   // y desde entonces la sala sigue sola, como viene, hasta que alguien vuelva a decidir
    S.decideMitT = 0; if (decisionesMit().length) S.autoModoMit = true;
    decisionesMit().forEach(o => { if (o.u.errorPend) depurarMit(o.i, 'depurar', 'auto'); else correrMit(o.i, 'auto'); });
    if (!S.vioAutoMit && !silencioso) { S.vioAutoMit = true; toast('⏱️ <b>Nadie decidió en un minuto</b>, y la sala corre los proyectos como vienen, sin definir nada, hasta que vuelvas a ella. No se rompe nada, pero rinde menos.', 11000); }
  }
  U.forEach((u, pi) => {
    if (!u.p || u.espera || u.errorPend) return;
    u.t -= dt; S.pre += PAGA_SEG_MIT * dt;   // la sala se paga por las horas de máquina en uso: un puesto que espera no cobra
    if (u.t <= 0) { if (u.error) { u.error = false; u.errorPend = true; } else { terminarMit(pi, silencioso); tomarProyectoMit(pi); } }
  });
}
function decisionesMit() { return puestosMit().map((u, i) => ({ u, i })).filter(o => o.u.p && (o.u.espera || o.u.errorPend)); }
function vienenMit(q) { return filaMit().reduce((n, k) => n + (proyectoMit(k).usa[q] || 0) * (PROCS_MIT[q].fichas - 1), 0); }   // las fichas que se ahorran en la fila si se define
function mejorMit(pi, modo = 'buena') {   // LA POLÍTICA QUE GANA (el bot y la consejera): { definir: q } | 'correr' | 'depurar' | 'borrar' | 'maestro' | null
  const u = puestosMit()[pi]; if (!u || !u.p) return null;
  if (u.errorPend) return modo === 'sindepurar' || !depurarMitListo() ? 'borrar' : 'depurar';
  if (!u.espera) return null;
  if (modo === 'maestro') return 'maestro';
  const p = proyectoMit(u.p), C = candidatosMit(p);
  if (!C.length || modo === 'nunca') return 'correr';
  if (modo === 'siempre') return { definir: C[0] };
  if (modo === 'azar') return Math.random() < 0.5 ? { definir: C[Math.floor(Math.random() * C.length)] } : 'correr';
  const ahorro = q => ((p.usa[q] || 0) * (PROCS_MIT[q].fichas - 1) + vienenMit(q)) * SEG_FICHA_MIT;   // lo que se ahorra ahora y en la fila que se ve
  const q = C.slice().sort((a, b) => ahorro(b) - ahorro(a))[0];
  return ahorro(q) > DEF_SEG_MIT ? { definir: q } : 'correr';
}
function hacerMit(pi, m, como = 'mano') { if (!m) return false; if (m === 'correr') return correrMit(pi, como); if (m === 'maestro') return correrMit(pi, 'maestro'); if (m === 'depurar' || m === 'borrar') return depurarMit(pi, m); if (m.definir) return definirMit(pi, m.definir, como); return false; }
function volverSalaMit() { S.autoModoMit = false; S.decideMitT = 0; }   // alguien vuelve a la sala: se decide otra vez a mano
function maestroEscribeMit() { let n = 0; decisionesMit().forEach(o => { if (o.u.errorPend) depurarMit(o.i, 'depurar', 'maestro'); else if (correrMit(o.i, 'maestro')) n++; }); return n; }   // EL ATAJO, en todos los puestos que esperan
function consejoTortugaMit() {   // la consejera, para el gesto (sin abrir el modal: señala la sala)
  if (!tortugaMitAbierta()) return null;
  const D = decisionesMit();
  if (!D.length && S.autoModoMit) {   // la sala corre sola: si en la fila viene algo que conviene nombrar, la consejera lo dice
    const q = Object.keys(PROCS_MIT).find(q => !(S.procsMit || []).includes(q) && procDisponibleMit(q) && vienenMit(q) * SEG_FICHA_MIT > DEF_SEG_MIT);
    return q ? { t: `La sala corre sola, como vienen los proyectos. En la fila vienen varios que repiten ${PROCS_MIT[q].n}: toca la sala para volver a decidir y nombrarlo.`, g: { x: SALA_MIT.x, y: SALA_MIT.y } } : null;
  }
  if (!D.length) return null;
  const M = D.map(o => ({ o, m: mejorMit(o.i, 'buena') })), urg = M.find(x => x.m === 'depurar' || x.m === 'borrar') || M.find(x => x.m && x.m.definir) || M[0];   // lo más urgente: un dibujo torcido, después lo que conviene nombrar
  const o = urg.o, m = urg.m, p = proyectoMit(o.u.p), g = { x: SALA_MIT.x, y: SALA_MIT.y };
  const deP = /^el /.test(p.n) ? 'del ' + p.n.slice(3) : 'de ' + p.n;   // «el dibujo del camino», no «de el camino»
  if (m === 'depurar') return { t: `El dibujo ${deP} salió torcido. No se borra: el tramo torcido señala su ficha sospechosa. Toca la sala y confírmala: es una muesca de saber.`, g };
  if (m === 'borrar') return { t: `El dibujo ${deP} salió torcido, y todavía no se sabe buscar el error: se borra y se escribe de nuevo. Cuando llegue Papert, cada error encontrado será una muesca. Toca la sala.`, g };
  if (m && m.definir) return { t: `En ${p.n} se repite ${PROCS_MIT[m.definir].n}${vienenMit(m.definir) ? ', y en la fila vienen más proyectos que lo usan' : ' tantas veces que ya conviene nombrarlo'}: definirlo cuesta una sesión ahora y abarata lo que viene. Toca la sala.`, g };
  if (m === 'correr' && D.length >= 3) return { t: `Hay ${D.length} proyectos listos para correr: lo que se repite en ellos no está en la fila que se ve, así que no vale la pena nombrarlo todavía. Toca la sala y córrelos.`, g };   // correr no apura: solo cuando se juntan varios (si no, al minuto corren solos)
  return null;
}
function secretoGolemMit() { return S.era === 19 && tortugaPisoMit() && estacion().i === 3 && luzDia() < 0.35; }   // el secreto (el Golem de Wiener, desde el 2026-12-01; antes la ética hacker): una noche de invierno, la ventana del edificio 20
/* ============================================================
   MONTEVIDEO (era20-plan): EL GESTO, QUE LLEGUE A TODOS. Con el Plan Ceibal (136) se abre la red del barrio (el modal táctil
   #red): las 12 casas del tablero, cada una con lo que le llega (💻 laptop con internet, 📱 un celular, a veces compartido entre
   hermanos, 📺📻 la tele o la radio, 🚪 nada: solo el papel o una visita), unidas por líneas (quién le pasa a quién). Cada tanto la
   maestra tiene ALGO PARA MANDAR y elige DOS casas por donde entra; se ve hasta dónde corre solo.
   - CÓMO CORRE: entre laptops va entero; un celular lo deja a medias (y lo que pasa por él sigue a medias, hasta Wikipedia: el
     niño de la laptop busca y completa); en un celular compartido llega a uno de los hermanos; a la tele y la radio solo llega
     desde el cierre de 2020 (139), cuando todo sale también por ahí, y a medias; a una casa sin conexión, solo si la maestra
     empieza ahí: el cuadernillo de PAPEL (desde el cierre; uno por envío, para esa casa, a medias y sin seguir) o una VISITA (entera;
     cuesta las dos elecciones y un dato 📶).
   - LO QUE APRENDE EL BARRIO: cada casa tiene su luz (la ventana encendida en azul), que sube con lo que le llega y baja despacio
     cuando no le llega nada; el barrio aprende con la suma de las luces (`luzBonoMvd`). Empezar por la casa más conectada (el
     grupo de la clase) llega a muchas y rápido, pero siempre a las mismas, que ya están llenas; gana una semilla en el centro y
     otra en la orilla, eligiendo la casa que lleva más envíos sin recibir.
   - LA RED CAMBIA: con los saberes, casas que pasan de nada a un celular o a una laptop, líneas nuevas (Ceibal, Wikipedia y
     Scratch), y con Scratch algunos envíos piden laptop. La semilla buena de ayer no es la de hoy.
   - DESDE EL CIERRE (139), una casa que pasa varios envíos sin recibir nada se apaga, despacio (nunca «se desconectó»), y la red ya
     no la alcanza: solo una visita la vuelve a encender. La consejera nombra cada casa una sola vez.
   - COZY: si nadie elige en un minuto, la maestra lo manda al grupo de la clase, y desde ahí la red sigue sola hasta que se la
     vuelve a abrir. EL ATAJO «Subirlo a la plataforma»: llega al instante a todas las laptops y a ninguna más.
   RESNICK (la regla que transforma, para siempre): EL REMIX. Lo que llega a una casa con laptop vuelve rehecho, corre un paso más,
   la ventana brilla más (su luz pasa de 1) y cada proyecto rehecho es saber para el barrio, más cuantas más ventanas están
   encendidas; tienta a quedarse con los conectados.
   Las cifras y su porqué: docs/balance-epoca20.md.
   ============================================================ */
var ALCANCE_MVD = 2, ENVIO_SEG_MVD = 20, ENVIO_PLAT_SEG_MVD = 6, AUTO_MVD = 60, VISITA_DATOS_MVD = 1, DATOS_SOBRAN_MVD = 8, APAGA_MVD = 5;   // segundos entre un envío y el siguiente (por la plataforma, 6: no hay recorrido que esperar; era 10 hasta el 2026-12-01, cuando el cuadernillo pasó a una casa por envío y el atajo perdía un 35 %); el automático (segundos reales); lo que cuesta una visita; las luces dejan de traer datos con 8; envíos sin recibir para que una ventana se apague (desde el cierre)
var V_LAPTOP_MVD = 1, V_CEL_MVD = 0.5, V_COMP_MVD = 0.35, V_TELE_MVD = 0.5, V_PAPEL_MVD = 0.5, REMIX_V_MVD = 0.35, REMIX_CAP_MVD = 1.5, REMIX_S_MVD = 1.2, REMIX_G_MVD = 0.3, REMIX_N_MVD = 2;   // lo que llega a cada casa según lo que tiene; el remix: lo que vuelve rehecho, hasta dónde brilla, los segundos de lo que aprende el barrio que deja cada proyecto rehecho (por la fracción de ventanas encendidas, al cuadrado: la galería la miran los que están conectados), y cuánto lo pesa la maestra que elige
var RECIBE_MVD = 0.5, EVITA_MVD = 2, VISITA_SEG_MVD = 0, VISITA_PEN_MVD = 0.6, LUZ_VIVA_MVD = 0.15, TODOS_K_MVD = 1.5, TODOS_P_MVD = 2, DECAE_MVD = 1 / 150, DECAE_APAGA_MVD = 1 / 60, W_SIN_MVD = 0.35;   // la visita cuesta las dos elecciones del envío y un dato, no tiempo; QUE LLEGUE A TODOS: 1,5 × 12 × (encendidas / 12)², la última ventana vale más que la primera; la luz baja despacio sin envíos (de llena a nada en 150 s); una ventana apagada se oscurece en un minuto; el peso de los envíos sin recibir para la maestra que elige
var ALFA_MVD = 0.035, BASE_MVD = 6, PAGA_MVD = 120, PAGA_SEG_MVD = 10, RESNICK_VIAJE_MVD = 240, PULIR_VUELTA_MVD = 0.2;   // lo que aprende el barrio: ×(1 + ALFA × (BASE + la suma de las raíces de las luces + que llegue a todos)); 🏺 por lo que llega en cada envío y por segundo de red; Resnick llega un rato después de Scratch; con la vuelta, pulir cuesta y tarda menos y la cadena sigue sola
function webMvd() { return S.era === 20 && S.tecs[135] && S.tecs[135].fase !== 'sin'; }
function redMvdAbierta() { return S.era === 20 && S.tecs[136] && S.tecs[136].fase === 'meseta'; }
function wikiMvd() { return S.era === 20 && S.tecs[137] && S.tecs[137].fase === 'meseta'; }
function scratchMvd() { return S.era === 20 && S.tecs[138] && S.tecs[138].fase === 'meseta'; }
function cierreMvd() { return S.era === 20 && S.tecs[139] && S.tecs[139].fase === 'meseta'; }
function vueltaMvd() { return S.era === 20 && S.tecs[140] && S.tecs[140].fase !== 'sin'; }
function reabiertaMvd() { return S.era === 20 && S.tecs[140] && S.tecs[140].fase === 'meseta'; }   // la escuela se reabre al APRENDER la vuelta, no al crearla (trío del 2026-12-01); hasta entonces sigue cerrada
function resnickMvdActivo() { return S.era === 20 && S.resnick === 2 && !S.sinResnickMvd; }   // `sinResnickMvd`: solo la ablación del bot
function pulirMvdX() { return vueltaMvd() ? PULIR_VUELTA_MVD : 1; }
function encadenarPulidoMvd(i) {   // como el CD-ROM del MIT: la etapa siguiente, sola, si alcanza el 📖; si ese saber está entero, la de otro del barrio
  if (!vueltaMvd() || BALANCE.tecnologias[i].era !== 20) return false;
  const reserva = saberesEpoca(20).filter(j => S.tecs[j].fase === 'novedad' || S.tecs[j].fase === 'valle').reduce((a, j) => a + BALANCE.tecnologias[j].formCosto, 0);
  const puede = j => S.tecs[j].fase === 'meseta' && (S.tecs[j].nivel || 0) < 3 && !(S.tecs[j].prof > 0) && S.apr >= profCosto(j) + reserva;
  const k = puede(i) ? i : ((S.tecs[i].nivel || 0) >= 3 ? saberesEpoca(20).find(puede) : undefined); if (k === undefined) return false;
  const t = S.tecs[k], T = BALANCE.tecnologias[k];
  S.apr -= profCosto(k); t.profDur = Math.round(T.formDur * 0.7 * (1 - tamborRitmo()) * pulirMvdX()); t.prof = t.profDur; return true;
}
function casasMvd() { if (!S.casasMvd) { S.casasMvd = {}; BARRIO_MVD.casas.forEach(c => { S.casasMvd[c.id] = { luz: 0, sin: 0, apagada: false, ult: 0 }; }); } return S.casasMvd; }
function conexionMvd(id) {   // la red cambia: la tabla de la hoja según el momento del barrio
  const T = BARRIO_MVD.conexion;
  return (cierreMvd() ? T.y2020 : wikiMvd() || (S.tecs[136] && (S.tecs[136].nivel || 0) >= 2) ? T.media : redMvdAbierta() ? T.ceibal : T.llegada)[id];
}
function papelMvd() { return cierreMvd(); }   // los cuadernillos llegan con la escuela en casa (la fila de la comida en la puerta de la escuela)
function conRedMvd(con) { return con === 'laptop' || con === 'celular' || con === 'compartido'; }
function lineasMvd() { return BARRIO_MVD.lineas.filter(l => !l.desde || (S.tecs[l.desde] && S.tecs[l.desde].fase === 'meseta')); }
function vecinosMvd(id) { return lineasMvd().filter(l => l.a === id || l.b === id).map(l => l.a === id ? l.b : l.a); }
function capMvd(id) { return conexionMvd(id) === 'laptop' && resnickMvdActivo() ? REMIX_CAP_MVD : 1; }
function valorMvd(con, envio) {   // lo que llega a una casa por la red, según lo que tiene
  if (envio && envio.laptop && con !== 'laptop') return 0;   // un proyecto de Scratch no se manda por radio
  return con === 'laptop' ? V_LAPTOP_MVD : con === 'celular' ? V_CEL_MVD : con === 'compartido' ? V_COMP_MVD : (con === 'tele' || con === 'radio') && cierreMvd() && !(envio && envio.papel) ? V_TELE_MVD : 0;
}
/* EL RECORRIDO: desde las semillas, por las líneas; devuelve lo que llega a cada casa y en qué orden (para la animación) */
function simularEnvioMvd(op, envio) {
  const C = casasMvd(), v = {}, orden = {}, paso = {};
  BARRIO_MVD.casas.forEach(c => { v[c.id] = 0; });
  const llega = (id, x, d) => { if (C[id].apagada && op.tipo !== 'visita') return; if (x > v[id]) { v[id] = x; if (orden[id] === undefined || d < orden[id]) orden[id] = d; } };
  if (op.tipo === 'plataforma') { BARRIO_MVD.casas.forEach(c => { if (conexionMvd(c.id) === 'laptop') llega(c.id, V_LAPTOP_MVD, 0); }); }
  else {
    const semillas = op.tipo === 'visita' ? [op.id] : op.ids;
    const cola = []; let impreso = false;
    semillas.forEach(id => {
      const con = conexionMvd(id);
      if (op.tipo === 'visita') { v[id] = 1; orden[id] = 0; if (conRedMvd(con)) cola.push({ id, q: 1, d: 0, b: ALCANCE_MVD }); return; }
      if (conRedMvd(con)) { const x = valorMvd(con, envio); if (x > 0) { llega(id, x, 0); cola.push({ id, q: con === 'laptop' ? 1 : V_CEL_MVD, d: 0, b: ALCANCE_MVD }); } }
      else if (!impreso && papelMvd() && !op.sinPapel && !(envio && envio.laptop)) { impreso = true; llega(id, V_PAPEL_MVD, 1); }   // EL CUADERNILLO (desde el cierre, en la fila de la comida; trío del 2026-12-01): empezar por una casa sin red es imprimirlo para ESA casa, uno por envío, a medias y sin seguir: hay que seguir eligiendo a quién
    });
    const remix = resnickMvdActivo(), usado = {};
    while (cola.length) {   // por las líneas, hasta donde alcanza solo: cada paso gasta 1 (2 si sale de un celular, que es más lento); lo que pasa por un celular sigue a medias (hasta Wikipedia); con el remix, lo que llega entero a una laptop vuelve rehecho y corre un paso más
      const { id, q, d, b } = cola.shift();
      const conA = conexionMvd(id), gasto = conA === 'laptop' ? 1 : 2;
      let presup = b; if (remix && conA === 'laptop' && v[id] >= 1 && !usado[id]) { usado[id] = true; presup += 1; }
      if (presup < gasto) continue;
      for (const w of vecinosMvd(id)) {
        const con = conexionMvd(w); if (!conRedMvd(con) || C[w].apagada) continue;
        const x = Math.min(wikiMvd() && con === 'laptop' ? 1 : q, valorMvd(con, envio)); if (x <= 0) continue;
        const nb = presup - gasto; if (paso[w] !== undefined && paso[w] >= nb + x * 10) continue; paso[w] = nb + x * 10;
        llega(w, x, d + 1); cola.push({ id: w, q: con === 'laptop' ? q : Math.min(q, V_CEL_MVD), d: d + 1, b: nb });
      }
    }
    if (cierreMvd() && !(envio && (envio.laptop || envio.papel))) BARRIO_MVD.casas.forEach(c => { const con = conexionMvd(c.id); if ((con === 'tele' || con === 'radio') && !C[c.id].apagada) llega(c.id, V_TELE_MVD, 2); });   // desde el cierre, todo sale también por la tele y la radio
  }
  if (resnickMvdActivo()) BARRIO_MVD.casas.forEach(c => { if (v[c.id] >= 1 && conexionMvd(c.id) === 'laptop') v[c.id] += REMIX_V_MVD; });   // EL REMIX: vuelve rehecho (también desde la plataforma: la galería está en la red)
  return { v, orden };
}
function gananciaMvd(res) { const C = casasMvd(); let n0 = 0, n1 = 0; const g = BARRIO_MVD.casas.reduce((g, c) => { const k = C[c.id], x = res.v[c.id], l1 = Math.min(capMvd(c.id), k.luz + x); if (k.luz >= LUZ_VIVA_MVD && !k.apagada) n0++; if (l1 >= LUZ_VIVA_MVD && (!k.apagada || x > 0)) n1++; return g + (1 + W_SIN_MVD * k.sin) * (Math.sqrt(l1) - Math.sqrt(k.luz)) + (k.apagada && x > 0 ? 1.5 : 0) + (cierreMvd() && !k.apagada && k.sin + 1 >= APAGA_MVD && x >= RECIBE_MVD ? EVITA_MVD : 0) + (resnickMvdActivo() && x > 1 ? REMIX_G_MVD : 0); }, 0); return g + TODOS_K_MVD * 12 * (Math.pow(n1 / 12, TODOS_P_MVD) - Math.pow(n0 / 12, TODOS_P_MVD)); }   // encender una ventana a oscuras vale más que llenar una encendida, que lleguen todas vale más que la suma, y la maestra no deja que una ventana se apague si puede llegar a tiempo
function opcionesMvd(modo) {   // lo que la maestra puede hacer con este envío
  const ids = BARRIO_MVD.casas.map(c => c.id), O = [];
  for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) O.push({ tipo: 'semillas', ids: [ids[i], ids[j]], sinPapel: modo === 'sinpapel' });
  if (modo !== 'nuncavisitar' && (S.mats.datos || 0) >= VISITA_DATOS_MVD) ids.forEach(id => O.push({ tipo: 'visita', id }));
  return O;
}
function gradoMvd(id) { return vecinosMvd(id).length; }
function mejorMvd(modo = 'buena') {   // LA POLÍTICA QUE GANA (el bot y la consejera) y las otras
  const e = S.envioMvd; if (!e) return null;
  const C = casasMvd(), ids = BARRIO_MVD.casas.map(c => c.id);
  if (modo === 'atajo') return { tipo: 'plataforma' };
  if (modo === 'centro') return { tipo: 'semillas', ids: [BARRIO_MVD.grupo, BARRIO_MVD.grupo] };   // siempre la más conectada: el grupo de la clase
  if (modo === 'borde') { const o = BARRIO_MVD.orilla.slice().sort((a, b) => C[b].sin - C[a].sin); return { tipo: 'semillas', ids: [o[0], o[1]] }; }
  if (modo === 'visitartodas') { const id = ids.slice().sort((a, b) => (C[b].apagada - C[a].apagada) || (C[b].sin - C[a].sin) || (C[a].luz - C[b].luz))[0]; return (S.mats.datos || 0) >= VISITA_DATOS_MVD ? { tipo: 'visita', id } : { tipo: 'semillas', ids: ids.slice().sort((a, b) => C[a].luz - C[b].luz).slice(0, 2) }; }
  const O = opcionesMvd(modo);
  if (modo === 'azar') return O[Math.floor(Math.random() * O.length)];
  let mejor = null, g0 = -1;
  for (const o of O) { const g = gananciaMvd(simularEnvioMvd(o, e)) - (o.tipo === 'visita' ? VISITA_PEN_MVD : 0); if (g > g0) { g0 = g; mejor = o; } }   // la visita cuesta un dato y las dos elecciones: tiene que valer
  return mejor;
}
function nuevoEnvioMvd() { const L = ENVIOS_MVD.filter(x => !x.laptop || scratchMvd()); const x = L[(S.ordenEnvioMvd = (S.ordenEnvioMvd || 0) + 1) % L.length]; S.envioMvd = { ...x }; S.decideMvdT = 0; }
function mandarMvd(op, como = 'mano') {   // LA DECISIÓN: por dónde entra lo que manda la maestra
  const e = S.envioMvd; if (!e || !op) return false;
  if (op.tipo === 'visita') { if ((S.mats.datos || 0) < VISITA_DATOS_MVD) return false; S.mats.datos -= VISITA_DATOS_MVD; S.visitasMvd = (S.visitasMvd || 0) + 1; }
  if (como === 'mano' || como === 'plataforma') { S.autoModoMvd = false; S.decideMvdT = 0; }
  const res = simularEnvioMvd(op, e), C = casasMvd();
  let suma = 0;
  BARRIO_MVD.casas.forEach(c => {
    const k = C[c.id], x = res.v[c.id];
    if (op.tipo === 'visita' && op.id === c.id && k.apagada) { k.apagada = false; k.luz = Math.max(k.luz, 0.5); }   // la visita vuelve a encender la ventana
    if (x > 0) { k.luz = Math.min(capMvd(c.id), k.luz + x); k.ult = x; suma += x; } else k.ult = 0;
    if (x >= RECIBE_MVD) k.sin = 0; else k.sin = (k.sin || 0) + 1;   // por un celular compartido llega a uno de los hermanos: los otros siguen sin recibir
    if (cierreMvd() && !k.apagada && k.sin >= APAGA_MVD) { k.apagada = true; S.apagadasMvd = (S.apagadasMvd || 0) + 1; }
  });
  if (op.tipo === 'semillas' && papelMvd() && !op.sinPapel && !(e && e.laptop) && op.ids.some(id => !conRedMvd(conexionMvd(id)))) S.papelesMvd = (S.papelesMvd || 0) + 1;   // un cuadernillo por envío
  if (op.tipo === 'plataforma') { S.plataformaMvd = (S.plataformaMvd || 0) + 1; if (!S.vioPlataformaMvd && como !== 'auto') { S.vioPlataformaMvd = true; toast('☁️ <b>Subirlo a la plataforma.</b> Llegó al instante a todas las casas con laptop, y a ninguna más.', 11000); } }
  if (como === 'auto') S.autoEnvMvd = (S.autoEnvMvd || 0) + 1;
  const nRemix = resnickMvdActivo() ? BARRIO_MVD.casas.filter(c => res.v[c.id] > 1).length : 0;
  if (nRemix) { const b = Math.round(tasa() * REMIX_S_MVD * nRemix * Math.pow(encendidasMvd() / 12, REMIX_N_MVD)); S.apr += b; S.aprTotal += b; S.remixMvd = (S.remixMvd || 0) + 1; S.remixadosMvd = (S.remixadosMvd || 0) + nRemix; if (!S.vioRemixMvd && como !== 'auto') { S.vioRemixMvd = true; toast(`🐱 <b>El remix.</b> En ${nRemix === 1 ? 'una casa' : nRemix + ' casas'} con laptop, un niño tomó lo que llegó, lo rehízo y lo devolvió: corre otra vez desde ahí, y es saber para el barrio. Solo pasa entre los conectados: la orilla no lo ve.`, 13000); } }   // EL REMIX (Resnick): cada proyecto rehecho en una casa con laptop es saber para el barrio; solo entre los conectados
  S.pre += Math.round(PAGA_MVD * suma); S.enviosMvd = (S.enviosMvd || 0) + 1;
  S.recorridoMvd = { op, v: res.v, orden: res.orden, envio: e, t: S.tiempoJuego };
  S.envioMvd = null; S.envioMvdT = (op.tipo === 'plataforma' ? ENVIO_PLAT_SEG_MVD : ENVIO_SEG_MVD) + (op.tipo === 'visita' ? VISITA_SEG_MVD : 0);   // la maestra camina hasta la puerta: lo próximo sale un rato después
  if (op.tipo === 'visita' && !S.vioVisitaMvd && como === 'mano') { S.vioVisitaMvd = true; toast('🚶 <b>La visita.</b> La maestra camina con su carpeta hasta la puerta: lo que manda llega entero a esa casa, y si la ventana se había apagado, se vuelve a encender. Cuesta las dos elecciones del envío y un dato del saldo de su celular.', 13000); }
  return true;
}
function volverRedMvd() { S.autoModoMvd = false; S.decideMvdT = 0; }   // alguien vuelve a la red: se decide otra vez a mano
function luzBonoMvd() { if (S.era !== 20 || !redMvdAbierta()) return 1; const C = casasMvd(); const n = BARRIO_MVD.casas.filter(c => C[c.id].luz >= LUZ_VIVA_MVD && !C[c.id].apagada).length; return 1 + ALFA_MVD * (BASE_MVD + BARRIO_MVD.casas.reduce((s2, c) => s2 + Math.sqrt(C[c.id].luz), 0) + TODOS_K_MVD * 12 * Math.pow(n / 12, TODOS_P_MVD)); }   // la raíz: lo que más suma es que llegue a todos, no llenar a los mismos
function encendidasMvd() { const C = casasMvd(); return BARRIO_MVD.casas.filter(c => C[c.id].luz >= 0.25 && !C[c.id].apagada).length; }
function avanzarRedMvd(dt, silencioso) {   // los relojes del gesto
  if (!redMvdAbierta()) return;
  const C = casasMvd();
  if (cierreMvd() && !S.cerradaMvd) { S.cerradaMvd = true; BARRIO_MVD.casas.forEach(c => { C[c.id].sin = 0; }); }   // los envíos sin recibir que apagan una ventana se cuentan desde el cierre: antes, la escuela seguía abierta
  const real = dt / (typeof warp === 'number' && warp > 0 ? warp : 1), quieto = (typeof panelActivo !== 'undefined' && panelActivo) || (typeof fichaActiva !== 'undefined' && fichaActiva) || (typeof visitaAbierta !== 'undefined' && visitaAbierta);
  BARRIO_MVD.casas.forEach(c => { const k = C[c.id]; k.luz = Math.max(0, k.luz - (k.apagada ? DECAE_APAGA_MVD : DECAE_MVD) * dt); });
  S.pre += PAGA_SEG_MVD * dt;   // el programa paga la red del barrio mientras trabaja
  if (!S.envioMvd) { S.envioMvdT = (S.envioMvdT || 0) - dt; if (S.envioMvdT <= 0) nuevoEnvioMvd(); }
  if (S.envioMvd) {
    if (!quieto) S.decideMvdT = (S.decideMvdT || 0) + real;
    if (S.decideMvdT >= AUTO_MVD || S.autoModoMvd) {   // cozy: nadie eligió en un minuto; la maestra lo manda al grupo de la clase, y la red sigue sola hasta que se la vuelve a abrir
      S.autoModoMvd = true; mandarMvd({ tipo: 'semillas', ids: [BARRIO_MVD.grupo, BARRIO_MVD.grupo] }, 'auto');
      if (!S.vioAutoMvd && !silencioso) { S.vioAutoMvd = true; toast('⏱️ <b>Nadie eligió en un minuto</b>, y la maestra lo mandó al grupo de la clase. Llega rápido a los de siempre; la orilla se queda a oscuras. Así sigue hasta que vuelvas a abrir la red.', 12000); }
    }
  }
  if (!silencioso) BARRIO_MVD.casas.forEach(c => {   // la consejera nombra cada casa apagada una sola vez
    const k = C[c.id], N = S.nombradaMvd || (S.nombradaMvd = []);
    if (k.apagada && !N.includes(c.id)) { N.push(c.id); toast(`🌒 <b>La ventana de la casa ${c.id} se fue apagando.</b> Hace varios envíos que no le llega nada. Una visita la vuelve a encender.`, 12000); }
  });
}
function consejoRedMvd() {   // la consejera, para el gesto (señala la escuela, que abre la red)
  if (!redMvdAbierta()) return null;
  if (!S.envioMvd && S.autoModoMvd) return { t: 'La red corre sola: todo va al grupo de la clase, y la orilla se va quedando a oscuras. Toca la escuela para volver a elegir por dónde entra.', g: { x: ESCUELA_MVD.x, y: ESCUELA_MVD.y } };
  if (!S.envioMvd) return null;
  const m = mejorMvd('buena'), e = S.envioMvd, g = { x: ESCUELA_MVD.x, y: ESCUELA_MVD.y }; if (!m) return null;
  if (m.tipo === 'visita') return { t: `Hay algo para mandar: ${e.n}. La ventana de la casa ${m.id} está a oscuras: conviene ir a visitarla. Toca la escuela.`, g };
  const [a, b] = m.ids; return { t: `Hay algo para mandar: ${e.n}. Conviene que entre por la casa ${a} y por la ${b}: ${BARRIO_MVD.orilla.includes(b) || !conRedMvd(conexionMvd(b)) ? 'una lleva a muchas y la otra llega a quien la red no alcanza' : 'así llega más lejos'}. Toca la escuela.`, g };
}
function secretoIemanjaMvd() { return S.era === 20 && webMvd() && estacion().i === 0 && luzDia() < 0.45; }   // el secreto (las ofrendas a Iemanjá, desde el 2026-12-01; antes «lo que enseña un desconocido»): en verano, desde que cae la tarde y de noche, en la playa de la rambla (el 2 de febrero)
