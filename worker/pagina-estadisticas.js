// Pantallas de estadísticas de la consola: Resumen, Por roles, Específicas
// y Equipos. Se insertan en la página de pagina.js (mismo script, mismo
// estilo). Todo lo que viene de la API se pinta con textContent.

export const CSS_ESTADISTICAS = String.raw`
.periodo{display:inline-flex;background:#fff;border:1px solid var(--borde);border-radius:12px;padding:4px}
.periodo button{min-height:38px;padding:0 14px;border:0;border-radius:8px;background:transparent;font-size:13px;font-weight:500;color:var(--suave)}
.periodo button[aria-pressed=true]{background:var(--morado-osc);color:#fff;font-weight:600}
.cabecera-stats{display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:14px}
.cabecera-stats h2{margin:0;font-size:28px;color:var(--morado-osc)}
.cabecera-stats p{margin:6px 0 0;font-size:13px;color:var(--suave)}
.kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:14px}
.kpi{background:#fff;border:1px solid #e3d9fb;border-radius:16px;padding:16px;display:flex;flex-direction:column;gap:6px}
.kpi span{font-size:12px;color:var(--suave)}
.kpi strong{font-size:30px;color:var(--morado-osc);line-height:1.1}
.kpi strong small{font-size:14px;font-weight:500;color:var(--suave)}
.kpi.oscuro{background:var(--morado-osc);border-color:var(--morado-osc)}.kpi.oscuro span,.kpi.oscuro strong small{color:#cbb8ff}.kpi.oscuro strong{color:#fff}
.kpi.ambar{background:#fff6dd;border-color:#f0d39b}.kpi.ambar span,.kpi.ambar strong{color:#6b4a00}
.kpi.rojo{background:#fdecea;border-color:#f3c1bc}.kpi.rojo span,.kpi.rojo strong{color:#8c1d18}
.kpi .ok{color:#0f5e57}
.rejilla{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}
.rejilla>.doble{grid-column:span 2}
@media (max-width:1100px){.rejilla{grid-template-columns:1fr}.rejilla>.doble{grid-column:auto}}
.panel{background:#fff;border:1px solid #e3d9fb;border-radius:18px;padding:20px;display:flex;flex-direction:column;gap:12px;min-width:0}
.panel h3{margin:0;font-size:16px;color:var(--morado-osc)}
.panel .tit{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:baseline;gap:8px}
.panel .nota{font-size:12px;color:var(--suave)}
.grafico{display:flex;gap:10px}
.eje-y{display:flex;flex-direction:column;justify-content:space-between;font-size:11px;color:var(--suave);height:200px;text-align:right;width:30px;flex:none}
.lienzo{flex:1;position:relative;height:200px;border-left:1px solid #eee8fb;border-bottom:1px solid #eee8fb;min-width:0}
.lienzo svg{position:absolute;inset:0;width:100%;height:100%}
.eje-x{display:flex;justify-content:space-between;padding-left:40px;font-size:11px;color:var(--suave)}
.leyenda{display:flex;flex-wrap:wrap;gap:14px;font-size:12px;color:var(--suave)}
.leyenda span{display:inline-flex;align-items:center;gap:6px}
.leyenda i{display:inline-block;width:12px;height:12px;border-radius:3px}
.leyenda i.linea{height:3px;width:16px;border-radius:2px}
.leyenda i.punteada{height:0;width:16px;border-top:2px dashed #26b0a4;border-radius:0;background:none}
.barras{display:flex;align-items:flex-end;gap:3px;height:160px;border-bottom:1px solid #eee8fb}
.barras>div{flex:1;display:flex;flex-direction:column;justify-content:flex-end;height:100%;min-width:2px}
.barras>div>i{display:block;background:var(--morado);border-radius:3px 3px 0 0;min-height:2px}
.barras>div>i.cero{background:#eee8fb}
.apiladas{display:flex;align-items:flex-end;gap:12px;height:220px;border-bottom:1px solid #eee8fb;padding:0 4px}
.apiladas>div{flex:1;height:100%;display:flex;flex-direction:column;justify-content:flex-end;gap:4px;min-width:0}
.apiladas>div>span{font-size:11px;color:var(--suave);text-align:center}
.apiladas .pila{display:flex;flex-direction:column-reverse;border-radius:6px 6px 0 0;overflow:hidden}
.horas-x{display:flex;gap:12px;padding:0 4px;font-size:11px;color:var(--suave)}.horas-x span{flex:1;text-align:center}
.medidor{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px 10px;align-items:center;font-size:13px}
.medidor b{font-weight:600}
.medidor .barra{grid-column:1/-1;height:7px;background:#efe7ff;border-radius:4px;overflow:hidden}
.medidor .barra i{display:block;height:7px;background:var(--morado)}
.medidor.turquesa .barra{background:#e6f6f4}.medidor.turquesa .barra i{background:#26b0a4}
.medidor.osc .barra i{background:var(--morado-osc)}
.alerta{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:12px;border-radius:12px;font-size:13px;border:0;width:100%;text-align:left;min-height:46px;font-weight:500}
.alerta strong{font-size:18px}
.alerta.r{background:#fdecea;color:#8c1d18}.alerta.a{background:#fff6dd;color:#6b4a00}.alerta.n{background:#f6f2ff;color:var(--morado-osc)}
.t.media{min-width:760px}.t.ancha{min-width:1000px}.t.muy-ancha{min-width:1120px}
.leyenda i.morada{background:#8750f7}
.eje-x.sin-margen{padding-left:0}.filtros.sin-margen{margin:0}
.pila-10{display:flex;flex-direction:column;gap:10px}
.t{border-collapse:separate;border-spacing:0;width:100%;min-width:640px}
.t th,.t td{border-bottom:1px solid #eee8fb;padding:10px 12px;text-align:left;font-size:13px;vertical-align:middle}
.t thead th{font-size:11px;letter-spacing:.06em;text-transform:uppercase;color:var(--suave);font-weight:600;white-space:nowrap}
.t tbody th{font-weight:600;text-transform:none;letter-spacing:0;font-size:13px;color:var(--tinta)}
.t .sub{text-transform:none}
.mas{align-self:center}
.t .num{text-align:right;font-variant-numeric:tabular-nums}
.t tbody tr:last-child td,.t tbody tr:last-child th{border-bottom:0}
.t tr.clic{cursor:pointer}.t tr.clic:hover td,.t tr.clic:hover th{background:#faf8ff}
.t tr.mal td,.t tr.mal th{background:#fff7f6}
.t .sub{display:block;color:var(--suave);font-size:12px;font-weight:400}
.t .mono{font-family:ui-monospace,Menlo,Consolas,monospace;font-size:12px}
.t .rojo{color:#8c1d18;font-weight:600}
.cob{display:flex;align-items:center;gap:10px}.cob>div{flex:1;height:6px;background:#efe7ff;border-radius:3px;min-width:60px}.cob>div>i{display:block;height:6px;background:var(--morado);border-radius:3px}.cob>span{width:74px;text-align:right}
.pildoras{display:flex;flex-wrap:wrap;gap:6px}
.pildoras button{min-height:40px;padding:0 14px;border-radius:999px;border:1px solid #cfc3f0;background:#fff;color:var(--morado-osc);font-size:13px;font-weight:600}
.pildoras button[aria-pressed=true]{background:var(--morado-osc);border-color:var(--morado-osc);color:#fff}
.tarjetas-rol{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:14px}
.tarjeta-rol{text-align:left;background:#fff;border:1px solid #e3d9fb;border-radius:18px;padding:16px;display:flex;flex-direction:column;gap:8px;color:var(--tinta);font-weight:400;min-height:0}
.tarjeta-rol:hover{border-color:var(--morado)}
.tarjeta-rol .cab{display:flex;justify-content:space-between;gap:8px;width:100%}
.tarjeta-rol .cab b{font-size:15px;color:var(--morado-osc)}
.tarjeta-rol .vl{font-size:11px;padding:2px 8px;border-radius:999px;background:#efe7ff;color:var(--morado-osc);font-weight:600;white-space:nowrap}
.tarjeta-rol strong{font-size:28px;color:var(--morado-osc)}
.tarjeta-rol .pie{display:flex;justify-content:space-between;gap:8px;width:100%;font-size:12px;color:var(--suave)}
.filtros-stats{display:flex;flex-wrap:wrap;gap:12px;align-items:flex-end;background:#fff;border:1px solid #e3d9fb;border-radius:16px;padding:14px 16px}
.filtros-stats label{font-size:12px}
.filtros-stats select,.filtros-stats input{min-height:44px;padding:0 10px;border:1px solid #cfc3f0;border-radius:10px;font:inherit;font-size:14px;color:var(--tinta);background:#fff}
.filtros-stats .crece{flex:1 1 200px}
.calor{display:flex;flex-direction:column;gap:4px;font-size:11px;color:var(--suave)}
.calor>div{display:flex;gap:4px;align-items:center}
.calor>div>span:first-child{width:40px;flex:none}
.calor .hora{flex:1;text-align:center}
.calor .celda{flex:1;height:34px;border-radius:6px;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:600}
.chips-esp{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.chips-esp h3{font-size:22px;margin-right:6px}
.vacio-stats{padding:20px;text-align:center;color:var(--suave);font-size:14px}
.explica{background:var(--morado-osc);color:#ddd2ff;border-radius:18px;padding:20px 22px}
.explica h3{color:#fff;margin:0 0 10px;font-size:16px}
.explica ol{margin:0;padding-left:20px;font-size:13px;line-height:1.5}
`;

export const HTML_ESTADISTICAS = String.raw`
<div id="grupoResumen" class="grupo">
<div class="cabecera-stats">
<div><h2>Resumen general</h2><p id="resActualizado">Cargando…</p></div>
<div class="acciones"><div class="periodo" role="group" aria-label="Período"><button type="button" data-periodo="hoy">Hoy</button><button type="button" data-periodo="7">7 días</button><button type="button" data-periodo="30" aria-pressed="true">30 días</button><button type="button" data-periodo="90">Trimestre</button></div>
<button type="button" id="resCsv">Exportar CSV</button></div>
</div>
<div id="resKpis" class="kpis"></div>
<div class="rejilla">
<section class="panel doble"><div class="tit"><h3>Equipos conectados durante el día</h3><div class="leyenda"><span><i class="linea morada"></i>Hoy</span><span><i class="punteada"></i><span id="resLeyendaProm">Promedio</span></span></div></div>
<div class="grafico"><div class="eje-y" id="resEjeY"></div><div class="lienzo" id="resLinea"></div></div><div class="eje-x" id="resEjeX"></div></section>
<section class="panel"><h3>Alertas</h3><div id="resAlertas" class="pila-10"></div></section>
</div>
<div class="rejilla">
<section class="panel doble"><div class="tit"><h3>Claves generadas por día</h3><span class="nota" id="resClavesNota"></span></div><div id="resBarras" class="barras"></div><div class="eje-x sin-margen" id="resBarrasX"></div></section>
<section class="panel"><h3>Tipo de equipo</h3><p class="nota">Elegido al pedir la clave (claves activas) vs. detectado por Mist en el período</p><div id="resTipos" class="pila-10"></div></section>
</div>
<div class="rejilla">
<section class="panel doble"><div class="tit"><h3>Por rol</h3><button type="button" class="enlace" data-ir="grupoPorRoles">Ver detalle por roles</button></div>
<div class="tabla"><table class="t"><thead><tr><th scope="col">Rol</th><th scope="col">VLAN</th><th scope="col" class="num">Con clave</th><th scope="col" class="num">Equipos ahora</th><th scope="col" class="num">Claves del período</th></tr></thead><tbody id="resRoles"></tbody></table></div></section>
<section class="panel"><h3>Zonas con más equipos ahora</h3><div id="resZonas" class="pila-10"></div></section>
</div>
</div>

<div id="grupoPorRoles" class="grupo oculto">
<div class="cabecera-stats">
<div><h2>Estadísticas por rol</h2><p id="rolNota"></p></div>
<div class="periodo" role="group" aria-label="Período"><button type="button" data-periodo="hoy">Hoy</button><button type="button" data-periodo="7">7 días</button><button type="button" data-periodo="30" aria-pressed="true">30 días</button><button type="button" data-periodo="90">Trimestre</button></div>
</div>
<div id="rolPestanas" class="pildoras" role="group" aria-label="Rol"></div>
<div id="rolTarjetas" class="tarjetas-rol"></div>
<div id="rolKpis" class="kpis oculto"></div>
<div class="rejilla">
<section class="panel doble"><div class="tit"><h3>Equipos conectados por rol, por hora</h3><div id="rolLeyenda" class="leyenda"></div></div><p class="nota" id="rolHorasNota"></p><div id="rolApiladas" class="apiladas"></div><div id="rolHorasX" class="horas-x"></div></section>
<section class="panel"><h3>Sistemas operativos</h3><p class="nota" id="rolSoNota"></p><div id="rolSistemas" class="pila-10"></div></section>
</div>
<section class="panel"><div class="tit"><h3>Comparación de roles</h3><button type="button" id="rolCsv">Exportar CSV</button></div>
<div class="tabla"><table class="t ancha"><thead><tr><th scope="col">Rol</th><th scope="col">VLAN</th><th scope="col">Rol en Mist</th><th scope="col" class="num">Personas</th><th scope="col" class="num">Con clave</th><th scope="col" class="num">Cobertura</th><th scope="col" class="num">Equipos ahora</th><th scope="col" class="num">Claves</th><th scope="col" class="num">Revocadas</th><th scope="col" class="num">Por clave</th></tr></thead><tbody id="rolTabla"></tbody></table></div></section>
<section class="panel"><div class="tit"><h3>Estudiantes por nivel</h3><button type="button" class="enlace" data-ir="grupoEspecificas">Abrir un curso</button></div>
<div class="tabla"><table class="t media"><thead><tr><th scope="col">Nivel</th><th scope="col">VLAN</th><th scope="col" class="num">Estudiantes</th><th scope="col">Con clave</th><th scope="col" class="num">Equipos ahora</th><th scope="col" class="num">Claves del período</th></tr></thead><tbody id="rolNiveles"></tbody></table></div></section>
</div>

<div id="grupoEspecificas" class="grupo oculto">
<div class="cabecera-stats"><div><h2>Estadísticas específicas</h2><p>Un curso o un rol: cuándo se conectan, desde dónde y quién tiene alertas</p></div></div>
<form id="espFiltros" class="filtros-stats">
<label>Rol<select id="espRol"><option value="estudiante">Estudiante</option><option value="profesor">Profesor</option><option value="directivo">Directivo</option><option value="administrativo">Administrativo</option><option value="invitado">Invitado</option></select></label>
<label id="espCursoCaja">Curso<select id="espCurso"></select></label>
<label>Zona<select id="espZona"><option value="">Todas</option></select></label>
<label class="crece">Persona<input id="espPersona" type="search" placeholder="Nombre o correo" autocomplete="off"></label>
<label>Período<select id="espPeriodo"><option value="7">7 días</option><option value="30" selected>30 días</option><option value="90">Trimestre</option></select></label>
</form>
<div id="espChips" class="chips-esp"></div>
<div id="espKpis" class="kpis"></div>
<div class="rejilla">
<section class="panel doble"><div class="tit"><h3>Cuándo se conectan</h3><span class="nota">Equipos conectados en promedio, por día y hora</span></div><div id="espCalor" class="calor"></div></section>
<section class="panel"><h3>Zonas</h3><div id="espZonas" class="pila-10"></div></section>
</div>
<section class="panel"><div class="tit"><h3 id="espTablaTit">Personas</h3><span class="nota">Clic en una fila para abrir su ficha</span></div>
<div class="tabla"><table class="t ancha"><thead><tr><th scope="col">Persona</th><th scope="col">Clave</th><th scope="col">Eligió</th><th scope="col">Equipo detectado</th><th scope="col">Última conexión</th><th scope="col">Zona</th><th scope="col" class="num">Claves</th></tr></thead><tbody id="espTabla"></tbody></table></div></section>
</div>

<div id="grupoEquipos" class="grupo oculto">
<div class="cabecera-stats"><div><h2>Historial de equipos</h2><p>Cada equipo que se conectó con una clave del portal, según Mist. Se guarda 180 días.</p></div><button type="button" id="eqCsv">Exportar CSV</button></div>
<div id="eqKpis" class="kpis"></div>
<div class="rejilla">
<section class="panel"><h3>Marcas (30 días)</h3><div id="eqMarcas" class="pila-10"></div></section>
<section class="explica doble"><h3>Cómo se arma este historial</h3><ol>
<li>Cada 15 minutos el portal le pide a Mist los equipos conectados a la red y con qué clave entró cada uno.</li>
<li>De cada equipo guarda la MAC, el nombre, la marca, el modelo, el sistema, el último AP y las fechas de primera y última conexión, ligados a la clave y a la persona.</li>
<li>Si la persona cambia de clave, el equipo queda con la clave anterior; uno nuevo con la misma clave aparece como otra fila.</li>
<li>Con MAC privada, si alguien «olvida la red» o restablece el equipo, este puede volver con otra MAC y aparecer como nuevo.</li>
</ol></section>
</div>
<section class="panel">
<div class="filtros sin-margen"><label class="buscar"><span class="sr">Buscar equipos</span><input id="eqBuscar" type="search" placeholder="MAC, marca, modelo, persona o correo" autocomplete="off"></label>
<div id="eqTipos" class="pildoras" role="group" aria-label="Tipo de equipo"><button type="button" data-tipo="" aria-pressed="true">Todos</button><button type="button" data-tipo="celular">Celular</button><button type="button" data-tipo="computadora">Computadora</button><button type="button" data-tipo="tableta">Tablet</button><button type="button" data-tipo="otro">Otro</button><button type="button" data-tipo="no">Solo los que no coinciden</button></div></div>
<p id="eqNota" class="nota"></p>
<div class="tabla"><table class="t muy-ancha"><thead><tr><th scope="col">MAC</th><th scope="col">Equipo</th><th scope="col">Tipo</th><th scope="col">Persona</th><th scope="col">Clave</th><th scope="col">Primera vez</th><th scope="col">Última vez</th><th scope="col">Último AP</th></tr></thead><tbody id="eqTabla"></tbody></table></div>
<button type="button" id="eqMas" class="mas oculto">Ver más equipos</button>
</section>
</div>
`;

export const JS_ESTADISTICAS = String.raw`
  // ======================= Estadísticas =======================
  var COLOR_ROL = { estudiante: '#8750f7', profesor: '#26b0a4', directivo: '#f5b82e', administrativo: '#2a1454', invitado: '#d6578e' };
  var periodoStats = '30', datosStats = null, rolSel = 'todos', cargando = {};
  var SVGNS = 'http://www.w3.org/2000/svg';
  function ver(id, si){ $(id).classList.toggle('oculto', !si); }
  function svgEl(tag, attrs){ var e = document.createElementNS(SVGNS, tag); Object.keys(attrs).forEach(function(k){ e.setAttribute(k, attrs[k]); }); return e; }
  function nf(n){ return n == null ? '—' : Number(n).toLocaleString('es-EC'); }
  function hace(iso){
    if (!iso) return '—';
    var min = Math.round((Date.now() - Date.parse(iso)) / 60000);
    if (min < 20) return 'Ahora';
    if (min < 60) return 'Hace ' + min + ' min';
    var h = Math.round(min / 60); if (h < 24) return 'Hace ' + h + ' h';
    return new Date(iso).toLocaleDateString('es-EC', { day: 'numeric', month: 'short' }) + ', ' + new Date(iso).toLocaleTimeString('es-EC', { hour: '2-digit', minute: '2-digit', hour12: false });
  }
  function fechaCorta(iso){ return new Date(iso).toLocaleDateString('es-EC', { day: 'numeric', month: 'short' }) + ', ' + new Date(iso).toLocaleTimeString('es-EC', { hour: '2-digit', minute: '2-digit', hour12: false }); }
  function macBonita(m){ var s = String(m || '').toUpperCase(); return s.length === 12 ? s.match(/../g).join(':') : s; }
  function kpi(cont, titulo, valor, sub, clase, extra){
    var k = el('div', 'kpi' + (clase ? ' ' + clase : ''));
    k.appendChild(el('span', null, titulo));
    var s = el('strong', null, valor);
    if (extra) { s.appendChild(document.createTextNode(' ')); s.appendChild(el('small', null, extra)); }
    k.appendChild(s);
    if (sub) k.appendChild(el('span', sub.clase || null, sub.texto || sub));
    cont.appendChild(k);
  }
  function medidor(cont, nombre, valorTexto, pct, clase){
    var m = el('div', 'medidor' + (clase ? ' ' + clase : ''));
    m.appendChild(el('span', null, nombre)); m.appendChild(el('b', null, valorTexto));
    var b = el('div', 'barra'), i = el('i'); i.style.width = Math.max(0, Math.min(100, pct)) + '%'; b.appendChild(i); m.appendChild(b);
    cont.appendChild(m);
  }
  function fila(tbody, celdas, opciones){
    var tr = el('tr', opciones && opciones.clase);
    celdas.forEach(function(c, i){
      var obj = c && typeof c === 'object' ? c : null;
      var td = el(i === 0 && opciones && opciones.cabecera ? 'th' : 'td', obj && obj.clase || null);
      if (i === 0 && opciones && opciones.cabecera) td.setAttribute('scope', 'row');
      if (obj && obj.nodo) td.appendChild(obj.nodo);
      else td.textContent = obj ? (obj.texto == null ? '—' : obj.texto) : (c == null || c === '' ? '—' : c);
      if (obj && obj.sub) td.appendChild(el('span', 'sub', obj.sub));
      tr.appendChild(td);
    });
    if (opciones && opciones.alClic) tr.addEventListener('click', opciones.alClic);
    tbody.appendChild(tr);
    return tr;
  }
  function chip(texto, clase){ return el('span', 'chip' + (clase ? ' ' + clase : ''), texto); }
  function descargarCsv(nombre, filas){
    var texto = filas.map(function(f){
      return f.map(function(v){ var s = v == null ? '' : String(v); return /[";,\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }).join(';');
    }).join('\r\n');
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['\ufeff' + texto], { type: 'text/csv;charset=utf-8' }));
    a.download = nombre; document.body.appendChild(a); a.click(); a.remove();
  }

  // ---------- Navegación lateral ----------
  function irA(grupo){
    var b = document.querySelector('nav.pestanas button[data-grupo="' + grupo + '"]');
    if (b) b.click();
  }
  Array.prototype.forEach.call(document.querySelectorAll('nav.pestanas button'), function(b){
    b.addEventListener('click', function(){
      var g = b.getAttribute('data-grupo');
      if (location.hash !== '#' + g) history.replaceState(null, '', '#' + g);
      window.scrollTo(0, 0);
      cargarGrupo(g);
    });
  });
  Array.prototype.forEach.call(document.querySelectorAll('[data-ir]'), function(b){
    b.addEventListener('click', function(){ irA(b.getAttribute('data-ir')); });
  });
  function cargarGrupo(g){
    if (g === 'grupoResumen' || g === 'grupoPorRoles') { if (!datosStats) cargarStats(); }
    else if (g === 'grupoEspecificas') { if (!cargando.esp) cargarEspecificas(); }
    else if (g === 'grupoEquipos') { if (!cargando.eq) cargarEquiposStats(); }
  }

  // ---------- Resumen y roles ----------
  Array.prototype.forEach.call(document.querySelectorAll('.periodo button'), function(b){
    b.addEventListener('click', function(){
      periodoStats = b.getAttribute('data-periodo');
      Array.prototype.forEach.call(document.querySelectorAll('.periodo button'), function(x){ x.setAttribute('aria-pressed', String(x.getAttribute('data-periodo') === periodoStats)); });
      cargarStats();
    });
  });
  var NOMBRE_PERIODO = { hoy: 'hoy', 7: 'últimos 7 días', 30: 'últimos 30 días', 90: 'último trimestre' };
  function cargarStats(){
    $('resActualizado').textContent = 'Cargando…';
    return pedir('GET', '/admin/api/estadisticas?periodo=' + periodoStats).then(function(d){
      datosStats = d; limpiarError();
      pintarResumenStats(d); pintarRoles(d);
      var nav = $('navMensajes'); if (nav) { nav.textContent = String(d.kpi.mensajes); nav.classList.toggle('oculto', !d.kpi.mensajes); }
    }).catch(function(e){ mostrarError(e.message); });
  }

  function lineaSvg(cont, series, max){
    cont.textContent = '';
    var w = 600, h = 200, paso = w / (series[0].valores.length - 1);
    var svg = svgEl('svg', { viewBox: '0 0 600 200', preserveAspectRatio: 'none', role: 'img', 'aria-label': 'Equipos conectados por hora' });
    svg.appendChild(svgEl('path', { d: 'M0 50H600M0 100H600M0 150H600', stroke: '#f1ecfc', 'stroke-width': '1', 'vector-effect': 'non-scaling-stroke', fill: 'none' }));
    series.forEach(function(s){
      var pts = [];
      s.valores.forEach(function(v, i){ if (v != null) pts.push((i * paso).toFixed(1) + ',' + (h - (v / max) * h).toFixed(1)); });
      if (pts.length < 2) return;
      if (s.relleno) {
        var primero = pts[0].split(','), ultimo = pts[pts.length - 1].split(',');
        svg.appendChild(svgEl('polygon', { points: primero[0] + ',200 ' + pts.join(' ') + ' ' + ultimo[0] + ',200', fill: s.color, 'fill-opacity': '.1' }));
      }
      var attrs = { points: pts.join(' '), fill: 'none', stroke: s.color, 'stroke-width': s.grosor || '3', 'vector-effect': 'non-scaling-stroke', 'stroke-linejoin': 'round' };
      if (s.punteada) attrs['stroke-dasharray'] = '6 5';
      svg.appendChild(svgEl('polyline', attrs));
    });
    cont.appendChild(svg);
  }
  function escala(max){
    var pasos = [10, 20, 40, 80, 100, 160, 200, 240, 320, 400, 500, 600, 800, 1000, 1200, 1600, 2000];
    for (var i = 0; i < pasos.length; i++) if (pasos[i] >= max) return pasos[i];
    return Math.ceil(max / 500) * 500;
  }

  function pintarResumenStats(d){
    var k = d.kpi;
    $('resActualizado').textContent = 'Datos de ' + NOMBRE_PERIODO[d.periodo] + ' · última lectura de Mist: ' + (d.ultimaMuestra ? hace(d.ultimaMuestra).toLowerCase() : 'aún no hay');
    var c = $('resKpis'); c.textContent = '';
    kpi(c, 'Personas con clave', nf(k.personasConClave), { texto: '+' + nf(k.personasNuevas) + ' nuevas en el período', clase: 'ok' });
    kpi(c, 'Equipos conectados ahora', nf(k.equiposAhora), k.pico ? 'Hora más concurrida hoy: ' + k.pico.hora + ':00 (' + nf(k.pico.n) + ')' : 'Sin lecturas hoy', 'oscuro');
    kpi(c, 'Claves generadas', nf(k.claves), nf(k.cambios) + ' por cambio');
    kpi(c, 'Equipos registrados', nf(k.equiposRegistrados), 'MAC distintas vistas por Mist');
    kpi(c, 'Por atender', nf(k.mensajes + k.invitadosPendientes), nf(k.mensajes) + ' mensajes · ' + nf(k.invitadosPendientes) + ' invitados', k.mensajes + k.invitadosPendientes ? 'ambar' : '');

    var max = escala(Math.max.apply(null, d.dia.hoy.concat(d.dia.promedio).map(function(v){ return v || 0; }).concat([10])));
    var ey = $('resEjeY'); ey.textContent = '';
    [max, max * 3 / 4, max / 2, max / 4, 0].forEach(function(v){ ey.appendChild(el('span', null, nf(Math.round(v)))); });
    lineaSvg($('resLinea'), [
      { valores: d.dia.promedio, color: '#26b0a4', punteada: true, grosor: '2' },
      { valores: d.dia.hoy, color: '#8750f7', relleno: true },
    ], max);
    $('resLeyendaProm').textContent = d.dia.diasPromedio ? 'Promedio de ' + d.dia.diasPromedio + ' días' : 'Promedio (sin datos aún)';
    var ex = $('resEjeX'); ex.textContent = '';
    d.dia.horas.forEach(function(h, i){ if (i % 2 === 0) ex.appendChild(el('span', null, h + ':00')); });

    var al = $('resAlertas'); al.textContent = '';
    function alerta(texto, n, clase, accion){
      var b = el('button', 'alerta ' + clase); b.type = 'button';
      b.appendChild(el('span', null, texto)); b.appendChild(el('strong', null, nf(n)));
      if (accion) b.addEventListener('click', accion);
      al.appendChild(b);
    }
    alerta('Equipo distinto al que eligieron', d.alertas.noCoinciden, d.alertas.noCoinciden ? 'r' : 'n', function(){ eqTipo = 'no'; marcarTipos(); irA('grupoEquipos'); cargarEquiposStats(); });
    alerta('Llegaron al límite de claves', d.alertas.alLimite, d.alertas.alLimite ? 'a' : 'n');
    alerta('Más de 3 claves en 30 días', d.alertas.masDe3, d.alertas.masDe3 ? 'a' : 'n');
    alerta('Cuentas bloqueadas', d.alertas.bloqueadas, 'n');
    alerta('Invitados que vencen hoy', d.alertas.invitadosVencenHoy, 'n', function(){ irA('grupoInvitados'); });

    var barras = $('resBarras'); barras.textContent = '';
    var maxB = Math.max.apply(null, d.clavesPorDia.map(function(x){ return x.n; }).concat([1]));
    var pico = d.clavesPorDia.reduce(function(a, x){ return x.n > a.n ? x : a; }, { n: -1 });
    d.clavesPorDia.forEach(function(x){
      var col = el('div'); col.title = x.fecha + ': ' + x.n + ' claves';
      var i = el('i', x.n ? null : 'cero'); i.style.height = Math.max(1, Math.round(x.n / maxB * 100)) + '%';
      if (x === pico && x.n) i.style.background = '#f5b82e';
      col.appendChild(i); barras.appendChild(col);
    });
    var fechaTexto = function(f){ return new Date(f + 'T12:00:00').toLocaleDateString('es-EC', { day: 'numeric', month: 'short' }); };
    $('resClavesNota').textContent = d.clavesPorDia.length + ' días' + (pico.n > 0 ? ' · día con más: ' + fechaTexto(pico.fecha) + ' (' + pico.n + ')' : '');
    var bx = $('resBarrasX'); bx.textContent = '';
    var L = d.clavesPorDia.length;
    [0, Math.floor(L / 4), Math.floor(L / 2), Math.floor(3 * L / 4), L - 1].forEach(function(i){ bx.appendChild(el('span', null, fechaTexto(d.clavesPorDia[i].fecha))); });

    var t = $('resTipos'); t.textContent = '';
    var maxT = Math.max.apply(null, d.tipos.map(function(x){ return Math.max(x.elegido, x.detectado); }).concat([1]));
    d.tipos.forEach(function(x){ medidor(t, x.nombre, nf(x.elegido) + ' elegidos · ' + nf(x.detectado) + ' detectados', x.elegido / maxT * 100); });

    var tb = $('resRoles'); tb.textContent = '';
    d.roles.forEach(function(r){
      fila(tb, [r.nombre, r.listo ? (r.vlan == null ? '—' : String(r.vlan)) : 'No habilitado',
        { texto: r.id === 'invitado' ? nf(r.conClave) + ' activos' : nf(r.conClave) + ' de ' + nf(r.total), clase: 'num' },
        { texto: nf(r.equiposAhora), clase: 'num' }, { texto: nf(r.claves), clase: 'num' }], { cabecera: true });
    });
    var z = $('resZonas'); z.textContent = '';
    if (!d.zonas.length) z.appendChild(el('p', 'vacio', 'No hay equipos conectados ahora.'));
    var maxZ = d.zonas.length ? d.zonas[0].n : 1;
    d.zonas.forEach(function(x){ medidor(z, x.nombre, nf(x.n), x.n / maxZ * 100, 'turquesa'); });
  }
  $('resCsv').addEventListener('click', function(){
    if (!datosStats) return;
    var d = datosStats, filas = [['Indicador', 'Valor']];
    filas.push(['Período', NOMBRE_PERIODO[d.periodo]], ['Personas con clave', d.kpi.personasConClave], ['Equipos conectados ahora', d.kpi.equiposAhora],
      ['Claves generadas', d.kpi.claves], ['Equipos registrados', d.kpi.equiposRegistrados], [], ['Rol', 'VLAN', 'Con clave', 'Personas', 'Equipos ahora', 'Claves', 'Revocadas']);
    d.roles.forEach(function(r){ filas.push([r.nombre, r.vlan, r.conClave, r.total, r.equiposAhora, r.claves, r.revocadas]); });
    filas.push([], ['Fecha', 'Claves generadas']);
    d.clavesPorDia.forEach(function(x){ filas.push([x.fecha, x.n]); });
    descargarCsv('wifi-lev-resumen-' + d.periodo + '.csv', filas);
  });

  function pintarRoles(d){
    $('rolNota').textContent = 'Datos de ' + NOMBRE_PERIODO[d.periodo];
    var pest = $('rolPestanas'); pest.textContent = '';
    [{ id: 'todos', nombre: 'Todos' }].concat(d.roles).forEach(function(r){
      var b = el('button', null, r.nombre); b.type = 'button'; b.setAttribute('aria-pressed', String(r.id === rolSel));
      b.addEventListener('click', function(){ rolSel = r.id; pintarRoles(datosStats); });
      pest.appendChild(b);
    });
    var todos = rolSel === 'todos';
    var sel = d.roles.filter(function(r){ return r.id === rolSel; })[0];
    ver('rolTarjetas', todos); ver('rolKpis', !todos);
    var tj = $('rolTarjetas'); tj.textContent = '';
    d.roles.forEach(function(r){
      var b = el('button', 'tarjeta-rol'); b.type = 'button';
      var cab = el('span', 'cab'); cab.appendChild(el('b', null, r.nombre)); cab.appendChild(el('span', 'vl', r.listo ? 'VLAN ' + (r.vlan == null ? '—' : r.vlan) : 'Inactivo'));
      b.appendChild(cab);
      b.appendChild(el('strong', null, r.cobertura == null ? nf(r.conClave) : r.cobertura + '%'));
      b.appendChild(el('span', 'nota', r.id === 'invitado' ? nf(r.conClave) + ' invitados activos · ' + nf(r.total) + ' pedidos' : nf(r.conClave) + ' con clave de ' + nf(r.total) + ' ' + r.totalTexto));
      var barra = el('span', 'cob'); var bd = el('div'), bi = el('i'); bi.style.width = (r.cobertura || 0) + '%'; bi.style.background = COLOR_ROL[r.id]; bd.appendChild(bi); barra.appendChild(bd); b.appendChild(barra);
      var pie = el('span', 'pie'); pie.appendChild(el('span', null, nf(r.equiposAhora) + ' equipos ahora')); pie.appendChild(el('span', null, r.porClave + ' por clave'));
      b.appendChild(pie);
      b.addEventListener('click', function(){ rolSel = r.id; pintarRoles(datosStats); });
      tj.appendChild(b);
    });
    if (sel) {
      var kc = $('rolKpis'); kc.textContent = '';
      kpi(kc, sel.nombre + (sel.vlan != null ? ' · VLAN ' + sel.vlan : ''), nf(sel.conClave), sel.cobertura == null ? (sel.id === 'invitado' ? 'invitados activos' : '') : 'con clave de ' + nf(sel.total) + ' (' + sel.cobertura + '%)', 'oscuro');
      kpi(kc, 'Equipos conectados ahora', nf(sel.equiposAhora), sel.porClave + ' equipo(s) por clave');
      kpi(kc, 'Claves generadas', nf(sel.claves), nf(sel.cambios) + ' por cambio');
      kpi(kc, 'Revocadas', nf(sel.revocadas), 'por TI o automáticas');
      kpi(kc, 'Equipo más usado', sel.tipoFrecuente || '—', d.sistemas[sel.id] && d.sistemas[sel.id][0] ? d.sistemas[sel.id][0].nombre + ' es el sistema más común' : 'Sin equipos en el período');
    }
    // Apiladas por hora
    var visibles = d.roles.filter(function(r){ return todos || r.id === rolSel; });
    var horas = d.horasRol.horas, idx = [];
    horas.forEach(function(h, i){ if (h >= 7 && h <= 17) idx.push(i); });
    var totales = idx.map(function(i){ return visibles.reduce(function(s, r){ return s + (d.horasRol.series[r.id] ? d.horasRol.series[r.id][i] : 0); }, 0); });
    var maxH = Math.max.apply(null, totales.concat([1]));
    var ap = $('rolApiladas'); ap.textContent = '';
    var hx = $('rolHorasX'); hx.textContent = '';
    idx.forEach(function(i, j){
      var col = el('div'); col.appendChild(el('span', null, nf(totales[j])));
      var pila = el('div', 'pila'); pila.style.height = Math.round(totales[j] / maxH * 88) + '%';
      visibles.forEach(function(r){
        var v = d.horasRol.series[r.id] ? d.horasRol.series[r.id][i] : 0; if (!v) return;
        var p = el('div'); p.style.height = (v / (totales[j] || 1) * 100).toFixed(1) + '%'; p.style.background = COLOR_ROL[r.id]; p.title = r.nombre + ': ' + v;
        pila.appendChild(p);
      });
      col.appendChild(pila); ap.appendChild(col);
      hx.appendChild(el('span', null, horas[i] + ':00'));
    });
    $('rolHorasNota').textContent = d.horasRol.dias ? 'Promedio de ' + d.horasRol.dias + ' día(s) con datos' : 'Aún no hay lecturas guardadas (se toman cada 15 minutos).';
    var lg = $('rolLeyenda'); lg.textContent = '';
    visibles.forEach(function(r){ var s = el('span'); var i = el('i'); i.style.background = COLOR_ROL[r.id]; s.appendChild(i); s.appendChild(document.createTextNode(r.nombre)); lg.appendChild(s); });
    var so = $('rolSistemas'); so.textContent = '';
    var lista = d.sistemas[todos ? 'todos' : rolSel] || [];
    $('rolSoNota').textContent = (todos ? 'Todos los roles' : sel.nombre) + ' · equipos vistos en el período';
    if (!lista.length) so.appendChild(el('p', 'vacio', 'Sin equipos en el período.'));
    lista.forEach(function(x){ medidor(so, x.nombre, x.pct + '%', x.pct, 'osc'); });

    var tb = $('rolTabla'); tb.textContent = '';
    d.roles.forEach(function(r){
      fila(tb, [r.nombre, r.listo ? (r.vlan == null ? '—' : String(r.vlan)) : 'Inactivo', r.rolMist || '—',
        { texto: nf(r.total), sub: r.totalTexto, clase: 'num' }, { texto: nf(r.conClave), clase: 'num' },
        { texto: r.cobertura == null ? '—' : r.cobertura + ' %', clase: 'num' }, { texto: nf(r.equiposAhora), clase: 'num' },
        { texto: nf(r.claves), clase: 'num' }, { texto: nf(r.revocadas), clase: 'num' }, { texto: String(r.porClave), clase: 'num' }], { cabecera: true });
    });
    var tn = $('rolNiveles'); tn.textContent = '';
    d.niveles.forEach(function(n){
      var pct = n.estudiantes ? Math.round(n.conClave * 100 / n.estudiantes) : 0;
      var cob = el('div', 'cob'); var bd = el('div'), bi = el('i'); bi.style.width = pct + '%'; bd.appendChild(bi); cob.appendChild(bd); cob.appendChild(el('span', null, nf(n.conClave) + ' · ' + pct + ' %'));
      fila(tn, [n.nivel, String(n.vlan), { texto: nf(n.estudiantes), clase: 'num' }, { nodo: cob }, { texto: nf(n.equiposAhora), clase: 'num' }, { texto: nf(n.claves), clase: 'num' }], { cabecera: true });
    });
  }
  $('rolCsv').addEventListener('click', function(){
    if (!datosStats) return;
    var filas = [['Rol', 'VLAN', 'Rol en Mist', 'Personas', 'Con clave', 'Cobertura %', 'Equipos ahora', 'Claves', 'Revocadas', 'Equipos por clave']];
    datosStats.roles.forEach(function(r){ filas.push([r.nombre, r.vlan, r.rolMist, r.total, r.conClave, r.cobertura, r.equiposAhora, r.claves, r.revocadas, r.porClave]); });
    filas.push([], ['Nivel', 'VLAN', 'Estudiantes', 'Con clave', 'Equipos ahora', 'Claves']);
    datosStats.niveles.forEach(function(n){ filas.push([n.nivel, n.vlan, n.estudiantes, n.conClave, n.equiposAhora, n.claves]); });
    descargarCsv('wifi-lev-roles-' + datosStats.periodo + '.csv', filas);
  });

  // ---------- Específicas ----------
  var datosEsp = null;
  function cargarEspecificas(){
    cargando.esp = true;
    var rol = $('espRol').value, curso = $('espCurso').value;
    var partes = curso ? curso.split('|') : ['', ''];
    var url = '/admin/api/estadisticas/grupo?perfil=' + encodeURIComponent(rol) + '&periodo=' + $('espPeriodo').value +
      (rol === 'estudiante' && curso ? '&nivel=' + encodeURIComponent(partes[0]) + '&paralelo=' + encodeURIComponent(partes[1]) : '');
    return pedir('GET', url).then(function(d){ datosEsp = d; limpiarError(); pintarEspecificas(); }).catch(function(e){ mostrarError(e.message); });
  }
  ['espRol', 'espCurso', 'espPeriodo'].forEach(function(id){ $(id).addEventListener('change', function(){ if (id === 'espRol') $('espZona').value = ''; cargarEspecificas(); }); });
  $('espZona').addEventListener('change', pintarTablaEsp);
  $('espPersona').addEventListener('input', pintarTablaEsp);
  $('espFiltros').addEventListener('submit', function(e){ e.preventDefault(); });
  function pintarEspecificas(){
    var d = datosEsp;
    if (d.vacio) {
      ['espKpis', 'espCalor', 'espZonas', 'espTabla'].forEach(function(id){ $(id).textContent = ''; });
      $('espChips').textContent = '';
      $('espChips').appendChild(el('p', 'vacio', 'Todavía no hay cursos: importa el listado de estudiantes en «Listado».'));
      return;
    }
    ver('espCursoCaja', d.perfil === 'estudiante');
    var sc = $('espCurso');
    if (!sc.options.length || sc.getAttribute('data-n') !== String(d.opciones.length)) {
      sc.textContent = '';
      d.opciones.forEach(function(o){ var op = el('option', null, o.etiqueta); op.value = o.nivel + '|' + o.paralelo; sc.appendChild(op); });
      sc.setAttribute('data-n', String(d.opciones.length));
    }
    if (d.perfil === 'estudiante') {
      var actual = d.opciones.filter(function(o){ return o.etiqueta === d.titulo; })[0];
      if (actual) sc.value = actual.nivel + '|' + actual.paralelo;
    }
    var ch = $('espChips'); ch.textContent = '';
    ch.appendChild(el('h3', null, d.titulo));
    if (d.vlan != null) ch.appendChild(chip('VLAN ' + d.vlan));
    if (d.rolMist) ch.appendChild(chip('Rol en Mist ' + d.rolMist));
    var k = d.kpi, c = $('espKpis'); c.textContent = '';
    kpi(c, 'Con clave', nf(k.conClave), null, '', 'de ' + nf(k.personas));
    kpi(c, 'Equipos conectados ahora', nf(k.equiposAhora), null, 'oscuro');
    kpi(c, 'Claves generadas', nf(k.claves), 'en el período');
    kpi(c, 'Horas de uso al día', k.horasUso == null ? '—' : String(k.horasUso).replace('.', ',') + ' h', 'promedio por persona con clave');
    kpi(c, 'Con alertas', nf(k.alertas), 'equipo distinto o límite de claves', k.alertas ? 'rojo' : '');
    var cal = $('espCalor'); cal.textContent = '';
    var max = Math.max.apply(null, d.mapa.dias.reduce(function(a, x){ return a.concat(x.celdas); }, [1]));
    var cab = el('div'); cab.appendChild(el('span')); d.mapa.horas.forEach(function(h){ cab.appendChild(el('span', 'hora', h + ':00')); }); cal.appendChild(cab);
    var COLORES = ['#f6f2ff', '#e8defd', '#cbb8ff', '#a27cf9', '#8750f7', '#5b2fc2'];
    d.mapa.dias.forEach(function(x){
      var f = el('div'); f.appendChild(el('span', null, x.dia));
      x.celdas.forEach(function(n){
        var i = Math.min(5, Math.round(n / max * 5));
        var c2 = el('div', 'celda', nf(n)); c2.style.background = COLORES[i]; c2.style.color = i >= 3 ? '#fff' : '#2a1454';
        f.appendChild(c2);
      });
      cal.appendChild(f);
    });
    var z = $('espZonas'); z.textContent = '';
    if (!d.zonas.length) z.appendChild(el('p', 'vacio', 'Sin equipos en el período.'));
    d.zonas.forEach(function(x){ medidor(z, x.nombre, x.pct + '%', x.pct, 'turquesa'); });
    var sz = $('espZona'), elegida = sz.value; sz.textContent = '';
    var op0 = el('option', null, 'Todas'); op0.value = ''; sz.appendChild(op0);
    var zs = {}; d.personas.forEach(function(p){ if (p.zona) zs[p.zona] = 1; });
    Object.keys(zs).sort().forEach(function(n){ var op = el('option', null, n); op.value = n; sz.appendChild(op); });
    sz.value = zs[elegida] ? elegida : '';
    $('espTablaTit').textContent = d.perfil === 'estudiante' ? 'Estudiantes del curso' : 'Personas con rol ' + d.titulo;
    pintarTablaEsp();
  }
  function pintarTablaEsp(){
    if (!datosEsp) return;
    var zona = $('espZona').value, q = $('espPersona').value.trim().toLowerCase();
    var tb = $('espTabla'); tb.textContent = '';
    var lista = datosEsp.personas.filter(function(p){
      return (!zona || p.zona === zona) && (!q || (p.nombre + ' ' + p.correo).toLowerCase().indexOf(q) >= 0);
    });
    if (!lista.length) { var tr = el('tr'), td = el('td', 'vacio-stats', 'No hay personas con estos filtros.'); td.colSpan = 7; tr.appendChild(td); tb.appendChild(tr); return; }
    var ESTADO = { activa: ['Activa', 'ok'], 'sin-clave': ['Sin clave', 'gris'], bloqueada: ['Bloqueada', 'mal'] };
    lista.forEach(function(p){
      var e = ESTADO[p.estado];
      var lim = p.limite != null && p.usadas >= p.limite;
      fila(tb, [
        { texto: p.nombre, sub: p.correo },
        { nodo: chip(e[0], e[1]) },
        p.eligio || '—',
        { texto: p.equipo ? p.equipo + (p.noCoincide ? ' — no coincide' : '') : '—', clase: p.noCoincide ? 'rojo' : null },
        p.ultima ? (p.conectado ? 'Conectado ahora' : hace(p.ultima)) : 'Nunca',
        p.zona || '—',
        { texto: p.limite == null ? nf(p.usadas) : p.usadas + ' de ' + p.limite, clase: 'num' + (lim ? ' rojo' : '') },
      ], { cabecera: true, clase: 'clic' + (p.noCoincide ? ' mal' : ''), alClic: datosEsp.perfil === 'invitado' ? null : function(){ irA('grupoFicha'); abrirFicha(p.correo); } });
    });
  }

  // ---------- Equipos ----------
  var eqTipo = '', datosEq = null, tEq = null, eqVisibles = 50;
  $('eqMas').addEventListener('click', function(){ eqVisibles += 50; pintarEquiposStats(); });
  function marcarTipos(){ Array.prototype.forEach.call(document.querySelectorAll('#eqTipos button'), function(b){ b.setAttribute('aria-pressed', String(b.getAttribute('data-tipo') === eqTipo)); }); }
  Array.prototype.forEach.call(document.querySelectorAll('#eqTipos button'), function(b){
    b.addEventListener('click', function(){ eqTipo = b.getAttribute('data-tipo'); marcarTipos(); cargarEquiposStats(); });
  });
  $('eqBuscar').addEventListener('input', function(){ clearTimeout(tEq); tEq = setTimeout(cargarEquiposStats, 300); });
  function cargarEquiposStats(){
    cargando.eq = true;
    var q = $('eqBuscar').value.trim();
    var url = '/admin/api/estadisticas/equipos?q=' + encodeURIComponent(q) + (eqTipo === 'no' ? '&coinciden=no' : (eqTipo ? '&tipo=' + eqTipo : ''));
    return pedir('GET', url).then(function(d){ datosEq = d; eqVisibles = 50; limpiarError(); pintarEquiposStats(); }).catch(function(e){ mostrarError(e.message); });
  }
  function pintarEquiposStats(){
    var d = datosEq, c = $('eqKpis'); c.textContent = '';
    kpi(c, 'Equipos registrados', nf(d.kpi.registrados), 'MAC distintas, últimos 30 días');
    kpi(c, 'Nuevos esta semana', nf(d.kpi.nuevos), 'primera conexión');
    kpi(c, 'Con MAC privada', d.kpi.privadas + '%', 'dirección aleatoria del equipo');
    kpi(c, 'Distinto al elegido', nf(d.kpi.noCoinciden), 'tipo detectado ≠ tipo elegido', d.kpi.noCoinciden ? 'rojo' : '');
    var m = $('eqMarcas'); m.textContent = '';
    var maxM = d.marcas.length ? d.marcas[0].n : 1;
    d.marcas.forEach(function(x){ medidor(m, x.nombre, nf(x.n), x.n / maxM * 100); });
    if (!d.marcas.length) m.appendChild(el('p', 'vacio', 'Sin equipos todavía.'));
    $('eqNota').textContent = d.equipos.length >= 300 ? 'Los 300 equipos más recientes; usa la búsqueda para encontrar otros.' : d.equipos.length + ' equipo(s)';
    var tb = $('eqTabla'); tb.textContent = '';
    if (!d.equipos.length) { var tr = el('tr'), td = el('td', 'vacio-stats', 'No hay equipos con estos filtros.'); td.colSpan = 8; tr.appendChild(td); tb.appendChild(tr); return; }
    ver('eqMas', d.equipos.length > eqVisibles);
    d.equipos.slice(0, eqVisibles).forEach(function(x){
      fila(tb, [
        { texto: macBonita(x.mac), clase: 'mono' },
        { texto: x.equipo, sub: [x.so, x.privada ? 'MAC privada' : null].filter(Boolean).join(' · ') },
        { texto: x.tipoNombre + (x.noCoincide ? ' (eligió ' + x.eligio + ')' : ''), clase: x.noCoincide ? 'rojo' : null },
        { texto: x.persona, sub: x.detalle },
        { nodo: chip(x.clave === 'actual' ? 'Actual' : 'Anterior', x.clave === 'actual' ? 'ok' : 'gris') },
        fechaCorta(x.primera),
        x.conectado ? 'Ahora' : hace(x.ultima),
        { texto: x.ap || '—', clase: 'mono' },
      ], { clase: x.noCoincide ? 'mal' : null });
    });
  }
  $('eqCsv').addEventListener('click', function(){
    if (!datosEq) return;
    var filas = [['MAC', 'Equipo', 'Sistema', 'MAC privada', 'Tipo', 'Eligió', 'No coincide', 'Persona', 'Correo', 'Curso o rol', 'Clave', 'Primera vez', 'Última vez', 'Último AP']];
    datosEq.equipos.forEach(function(x){ filas.push([macBonita(x.mac), x.equipo, x.so, x.privada ? 'sí' : 'no', x.tipoNombre, x.eligio, x.noCoincide ? 'sí' : 'no', x.persona, x.correo, x.detalle, x.clave, x.primera, x.ultima, x.ap]); });
    descargarCsv('wifi-lev-equipos.csv', filas);
  });

  window.addEventListener('hashchange', function(){
    var g = (location.hash || '').replace('#', '');
    var b = document.querySelector('nav.pestanas button[data-grupo="' + g + '"]');
    if (b && b.getAttribute('aria-pressed') !== 'true') b.click();
  });
  // Abre la sección del enlace (#grupoEquipos, …) o el Resumen.
  (function(){
    var g = (location.hash || '').replace('#', '');
    if (g && document.querySelector('nav.pestanas button[data-grupo="' + g + '"]')) irA(g);
    else cargarGrupo('grupoResumen');
  })();
`;
