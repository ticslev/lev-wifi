// Consola: importar el listado de personal (Excel de AsistApp) y el resumen
// por pestañas de la sección Personas (estudiantes por nivel, profesores por
// departamento, directivos y administrativos, todos). Se inserta en pagina.js.

export const CSS_PERSONAL = String.raw`
.reglas select{min-height:40px;min-width:170px;padding:0 10px;border:1px solid #cfc3f0;border-radius:10px;font:inherit;font-size:14px;background:#fff}
.chips-col{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0}
.chips-col span{padding:4px 10px;border-radius:999px;font-size:12px;font-weight:600;background:#dff5f2;color:#0f5e57}
.chips-col span.no{background:#eee;color:#444;text-decoration:line-through}
.resumen-tabs{display:inline-flex;flex-wrap:wrap;background:#f1ecfc;border-radius:12px;padding:4px;gap:2px}
.resumen-tabs button{min-height:40px;padding:0 16px;border:0;border-radius:9px;background:transparent;color:var(--suave);font-size:13px;font-weight:600}
.resumen-tabs button[aria-selected=true]{background:#fff;color:var(--morado-osc);box-shadow:0 1px 3px rgba(42,20,84,.15)}
.resumen-tabs button small{opacity:.75;font-weight:500;margin-left:4px;font-size:12px}
.kpis-mini{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px}
.kpi-mini{background:#f6f2ff;border-radius:14px;padding:14px;display:flex;flex-direction:column;gap:4px}
.kpi-mini span{font-size:12px;color:var(--suave)}
.kpi-mini strong{font-size:26px;color:var(--morado-osc);line-height:1.1}
.kpi-mini strong small{font-size:14px;font-weight:500;color:var(--suave)}
.kpi-mini.oscuro{background:var(--morado-osc)}.kpi-mini.oscuro span,.kpi-mini.oscuro strong small{color:#cbb8ff}.kpi-mini.oscuro strong{color:#fff}
.kpi-mini.ambar{background:#fff6dd}.kpi-mini.ambar span,.kpi-mini.ambar strong{color:#6b4a00}
.dos-paneles{display:grid;grid-template-columns:minmax(0,3fr) minmax(0,2fr);gap:20px}
@media (max-width:1000px){.dos-paneles{grid-template-columns:1fr}}
.dos-paneles h3{margin:0 0 10px;font-size:15px;color:var(--morado-osc)}
.barra-nivel{display:grid;grid-template-columns:110px minmax(0,1fr) 100px;gap:10px;align-items:center;font-size:13px;margin-bottom:6px}
.barra-nivel b{font-weight:600}
.barra-nivel .pista{display:flex;height:14px;border-radius:4px;overflow:hidden;background:#f6f2ff}
.barra-nivel .pista i{display:block;height:14px}
.barra-nivel span{text-align:right;color:var(--suave);white-space:nowrap}
.leyenda-mini{display:flex;flex-wrap:wrap;gap:14px;font-size:12px;color:var(--suave);margin-bottom:8px}
.leyenda-mini span{display:inline-flex;align-items:center;gap:6px}
.leyenda-mini i{width:10px;height:10px;border-radius:3px;display:inline-block}
.tarjetas-roles{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px}
.tarjeta-mini{border:1px solid #e3d9fb;border-radius:14px;padding:14px;display:flex;flex-direction:column;gap:6px}
.tarjeta-mini .cab{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:6px 8px}
.tarjeta-mini .cab .chip{white-space:nowrap}
.dos-paneles .t,#resPanel .t{min-width:0}
.tarjeta-mini .cab b{color:var(--morado-osc)}
.tarjeta-mini strong{font-size:26px;color:var(--morado-osc)}
.tarjeta-mini span.n{font-size:12px;color:var(--suave)}
`;

export const HTML_RESUMEN_PERSONAS = String.raw`
<section id="resumenPersonas">
<div class="fila"><h2>Resumen</h2><div class="acciones"><div id="resTabs" class="resumen-tabs" role="tablist" aria-label="Grupo"></div><button id="irImportarPersonal" type="button">Importar listado de personal</button></div></div>
<div id="resPanel" class="pila-10"><p class="vacio">Cargando…</p></div>
</section>
`;

export const HTML_LISTADO_PERSONAL = String.raw`
<section id="seccionPersonal">
<div class="fila"><h2>Listado de personal (AsistApp)</h2><span id="personalEstado" class="vacio"></span></div>
<p class="vacio">Sube el Excel de empleados que descargas de AsistApp, tal como viene. La consola lo lee aquí mismo: <b>la cédula y el horario no se envían ni se guardan</b>. La MAC sirve para comprobar que el celular conectado a la red de asistencia sea el registrado en AsistApp. El rol de este listado manda sobre la unidad de Google, pero no sobre el que asignes a mano.</p>
<form id="formPersonal" class="importar">
<label>Archivo de empleados<input id="archivoPersonal" type="file" accept=".xlsx,.csv" required></label>
<button type="submit">Leer archivo</button>
</form>
<div id="previaPersonal" class="pila-10 oculto">
<p id="personalArchivo" class="totales"></p>
<div class="chips-col" id="personalColumnas"></div>
<h3>Cargo y departamento → rol en la red</h3>
<div class="tabla"><table class="t reglas"><thead><tr><th scope="col">Cargo</th><th scope="col">Departamento</th><th scope="col" class="num">Personas</th><th scope="col">Marcan asistencia</th><th scope="col">Rol en la red</th></tr></thead><tbody id="reglasPersonal"></tbody></table></div>
<h3>Vista previa</h3>
<div class="tabla"><table class="t"><thead><tr><th scope="col">Nombre</th><th scope="col">Correo</th><th scope="col">Cargo</th><th scope="col">Departamento</th><th scope="col">Rol</th><th scope="col">Asistencia</th></tr></thead><tbody id="filasPersonal"></tbody></table></div>
<div class="acciones-ficha"><button id="importarPersonal" type="button" class="primario">Importar</button><span id="personalNota" class="vacio">Reemplaza el listado de personal anterior. Los estudiantes no se tocan.</span></div>
</div>
<div id="resultadoPersonal" class="nueva oculto" role="status"></div>
</section>
`;

export const JS_PERSONAL = String.raw`
  // ======================= Listado de personal =======================
  var personalLeido = null; // { filas: [...], grupos: [...] }
  var ROLES_PERSONAL = [['profesor', 'Profesor'], ['directivo', 'Directivo'], ['administrativo', 'Administrativo'], ['', 'No importar']];
  function sinAcentos(t){ return String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim(); }
  function rolSugerido(cargo, depto){
    var c = sinAcentos(cargo), d = sinAcentos(depto);
    if (/docente|profesor/.test(c)) return 'profesor';
    if (/rector|directiv|vicerrect/.test(d) || /rector|directiv|director/.test(c)) return 'directivo';
    return 'administrativo';
  }
  function leerPersonal(filas){
    var h = -1, col = {};
    for (var i = 0; i < Math.min(filas.length, 20); i++) {
      var f = (filas[i] || []).map(function(x){ return sinAcentos(x); });
      var ic = f.indexOf('correo');
      if (ic >= 0 && f.some(function(x){ return x.indexOf('cargo') === 0; })) {
        h = i;
        f.forEach(function(x, j){
          if (x.indexOf('nombre') === 0 && col.nombre == null) col.nombre = j;
          else if (x === 'correo') col.correo = j;
          else if (x.indexOf('cargo') === 0) col.cargo = j;
          else if (x.indexOf('departamento') === 0) col.departamento = j;
          else if (x.indexOf('mac') === 0) col.mac = j;
          else if (x.indexOf('marca') === 0) col.marca = j;
          else if (x === 'estado') col.estado = j;
        });
        break;
      }
    }
    if (h < 0 || col.correo == null || col.nombre == null) throw new Error('No encontré las columnas «Nombre completo», «Correo» y «Cargo» en las primeras filas');
    var datos = [], inactivos = 0;
    for (var k = h + 1; k < filas.length; k++) {
      var r = filas[k] || [];
      var correo = String(r[col.correo] || '').trim().toLowerCase();
      if (!correo) continue;
      if (col.estado != null && r[col.estado] && sinAcentos(r[col.estado]) !== 'activo') { inactivos++; continue; }
      datos.push({
        nombre: String(r[col.nombre] || '').replace(/\s+/g, ' ').trim(),
        correo: correo,
        cargo: String(r[col.cargo] || '').trim(),
        departamento: col.departamento != null ? String(r[col.departamento] || '').trim() : '',
        mac: col.mac != null ? String(r[col.mac] || '').trim() : '',
        asistencia: col.marca != null ? /^s/.test(sinAcentos(r[col.marca])) : false
      });
    }
    var cabecera = (filas[h] || []).map(function(x){ return String(x || '').trim(); }).filter(Boolean);
    return { datos: datos, inactivos: inactivos, cabecera: cabecera };
  }
  function agrupar(datos){
    var g = {};
    datos.forEach(function(p){
      var clave = p.cargo + '|' + p.departamento;
      if (!g[clave]) g[clave] = { cargo: p.cargo, departamento: p.departamento, n: 0, asistencia: 0, rol: rolSugerido(p.cargo, p.departamento) };
      g[clave].n++; if (p.asistencia) g[clave].asistencia++;
    });
    return Object.keys(g).map(function(k){ return g[k]; }).sort(function(a, b){ return b.n - a.n; });
  }
  function rolDe(p){
    var g = personalLeido.grupos.filter(function(x){ return x.cargo === p.cargo && x.departamento === p.departamento; })[0];
    return g ? g.rol : '';
  }
  function pintarPreviaPersonal(){
    var L = personalLeido;
    var tb = $('reglasPersonal'); tb.textContent = '';
    L.grupos.forEach(function(g){
      var sel = el('select'); sel.setAttribute('aria-label', 'Rol para ' + g.cargo + ' de ' + (g.departamento || 'sin departamento'));
      ROLES_PERSONAL.forEach(function(o){ var op = el('option', null, o[1]); op.value = o[0]; sel.appendChild(op); });
      sel.value = g.rol;
      sel.addEventListener('change', function(){ g.rol = sel.value; pintarFilasPersonal(); });
      fila(tb, [g.cargo || '—', g.departamento || '—', { texto: nf(g.n), clase: 'num' }, nf(g.asistencia), { nodo: sel }], { cabecera: true });
    });
    pintarFilasPersonal();
  }
  function pintarFilasPersonal(){
    var L = personalLeido, tb = $('filasPersonal'); tb.textContent = '';
    var NOMBRES = { profesor: 'Profesor', directivo: 'Directivo', administrativo: 'Administrativo', '': 'No se importa' };
    L.datos.slice(0, 8).forEach(function(p){ fila(tb, [p.nombre, p.correo, p.cargo, p.departamento || '—', NOMBRES[rolDe(p)], p.asistencia ? 'Sí' : 'No'], { cabecera: true }); });
    var cuenta = { profesor: 0, directivo: 0, administrativo: 0, '': 0 };
    L.datos.forEach(function(p){ cuenta[rolDe(p)]++; });
    var n = L.datos.length - cuenta[''];
    $('importarPersonal').textContent = 'Importar ' + nf(n) + ' personas';
    $('personalArchivo').textContent = nf(L.datos.length) + ' empleados activos' + (L.inactivos ? ' (' + L.inactivos + ' inactivos se omiten)' : '') +
      ' · ' + cuenta.profesor + ' profesores, ' + cuenta.directivo + ' directivos, ' + cuenta.administrativo + ' administrativos' + (cuenta[''] ? ', ' + cuenta[''] + ' sin importar' : '');
  }
  $('formPersonal').addEventListener('submit', function(ev){
    ev.preventDefault();
    var archivo = $('archivoPersonal').files[0]; if (!archivo) return;
    archivo.arrayBuffer().then(function(buf){ return /\.csv$/i.test(archivo.name) ? filasCsv(buf) : filasXlsx(buf); }).then(function(filas){
      var r = leerPersonal(filas);
      if (!r.datos.length) throw new Error('El archivo no tiene empleados activos');
      personalLeido = { datos: r.datos, inactivos: r.inactivos, grupos: agrupar(r.datos) };
      var cc = $('personalColumnas'); cc.textContent = '';
      r.cabecera.forEach(function(c){ var noUsa = /c[eé]dula|horario/i.test(c); cc.appendChild(el('span', noUsa ? 'no' : null, c)); });
      limpiarError(); ver('previaPersonal', true); ver('resultadoPersonal', false);
      pintarPreviaPersonal();
    }).catch(function(e){ mostrarError(e.message); });
  });
  $('importarPersonal').addEventListener('click', function(){
    if (!personalLeido) return;
    var b = this; b.disabled = true;
    // Solo estos campos salen del navegador (sin cédula ni horario).
    var filas = personalLeido.datos.filter(function(p){ return rolDe(p); }).map(function(p){
      return { nombre: p.nombre, correo: p.correo, cargo: p.cargo, departamento: p.departamento, mac: p.mac, asistencia: p.asistencia, perfil: rolDe(p) };
    });
    pedir('POST', '/admin/api/personal', { filas: filas }).then(function(r){
      limpiarError(); ver('previaPersonal', false);
      var res = $('resultadoPersonal'); res.classList.remove('oculto');
      res.textContent = 'Importadas ' + nf(r.importados) + ' personas.' + (r.rechazadas.length ? ' ' + r.rechazadas.length + ' filas rechazadas (p. ej. fila ' + r.rechazadas[0].fila + ': ' + r.rechazadas[0].motivo + ').' : '');
      $('archivoPersonal').value = ''; personalLeido = null;
      cargarEstadoPersonal(); if (datosPersonas) cargarPersonas();
    }).catch(function(e){ mostrarError(e.message); }).then(function(){ b.disabled = false; });
  });
  function cargarEstadoPersonal(){
    return pedir('GET', '/admin/api/personal').then(function(r){
      $('personalEstado').textContent = r.total ? nf(r.total) + ' personas · importado el ' + fechaIso(r.importado) : 'Aún no se ha importado';
    }).catch(function(){});
  }
  cargarEstadoPersonal();

  // ======================= Resumen de personas por pestañas =======================
  var tabResumen = 'estudiantes';
  $('irImportarPersonal').addEventListener('click', function(){ irA('grupoListado'); setTimeout(function(){ $('seccionPersonal').scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 50); });
  function ordenNivel(n){
    var t = sinAcentos(n);
    if (/inicial/.test(t)) return 0;
    if (/prepara/.test(t)) return 1;
    var m = t.match(/(\d+)/);
    var num = m ? Number(m[1]) : 50;
    return /bgu|bach/.test(t) ? 20 + num : 1 + num;
  }
  function seccionDe(n){
    var o = ordenNivel(n);
    if (o <= 2) return 'Inicial y Preparatoria';
    if (o <= 5) return 'Básica Elemental';
    if (o <= 8) return 'Básica Media';
    if (o <= 11) return 'Básica Superior';
    return 'Bachillerato';
  }
  function etiquetaNivel(p){ return p.curso ? p.curso.split(' · ')[0] : String(p.nivel || ''); }
  function kpiMini(cont, titulo, valor, sub, clase, extra){
    var k = el('div', 'kpi-mini' + (clase ? ' ' + clase : ''));
    k.appendChild(el('span', null, titulo));
    var s = el('strong', null, valor); if (extra) { s.appendChild(document.createTextNode(' ')); s.appendChild(el('small', null, extra)); }
    k.appendChild(s); if (sub) k.appendChild(el('span', null, sub)); cont.appendChild(k);
  }
  function pct(a, b){ return b ? Math.round(a * 100 / b) + ' %' : '—'; }
  function pintarResumenPersonas(){
    if (!datosPersonas) return;
    var P = datosPersonas.personas, perf = datosPersonas.perfiles || {};
    var grupos = {
      estudiantes: P.filter(function(p){ return p.perfil === 'estudiante'; }),
      profesores: P.filter(function(p){ return p.perfil === 'profesor'; }),
      otros: P.filter(function(p){ return p.perfil === 'directivo' || p.perfil === 'administrativo'; })
    };
    var tabs = [['estudiantes', 'Estudiantes', grupos.estudiantes.length], ['profesores', 'Profesores', grupos.profesores.length], ['otros', 'Directivos y administrativos', grupos.otros.length], ['todos', 'Todos', P.length]];
    var bar = $('resTabs'); bar.textContent = '';
    tabs.forEach(function(t){
      var b = el('button', null, t[1]); b.type = 'button'; b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', String(t[0] === tabResumen));
      b.appendChild(el('small', null, nf(t[2])));
      b.addEventListener('click', function(){ tabResumen = t[0]; pintarResumenPersonas(); });
      bar.appendChild(b);
    });
    var panel = $('resPanel'); panel.textContent = '';
    var kp = el('div', 'kpis-mini'); panel.appendChild(kp);
    var dos = el('div', 'dos-paneles');
    var izq = el('div'), der = el('div'); dos.appendChild(izq); dos.appendChild(der);

    if (tabResumen === 'estudiantes') {
      var E = grupos.estudiantes, acceso = E.filter(function(p){ return p.habilitado; });
      var con = acceso.filter(function(p){ return p.clave === 'activa'; }).length;
      kpiMini(kp, 'Estudiantes', nf(E.length), 'listado y asignados por TI');
      kpiMini(kp, 'Con acceso a la red', nf(acceso.length), 'niveles habilitados');
      kpiMini(kp, 'Con clave', nf(con), 'de los que tienen acceso', 'oscuro', pct(con, acceso.length));
      kpiMini(kp, 'Pedidos de acceso', nf(datosPersonas.pedidosPendientes), 'cuentas sin rol', datosPersonas.pedidosPendientes ? 'ambar' : '');
      izq.appendChild(el('h3', null, 'Estudiantes por nivel'));
      var ley = el('div', 'leyenda-mini');
      [['#8750f7', 'Con clave'], ['#cbb8ff', 'Sin clave'], ['#e7e3ef', 'Sin acceso a la red']].forEach(function(x){ var s = el('span'), i = el('i'); i.style.background = x[0]; s.appendChild(i); s.appendChild(document.createTextNode(x[1])); ley.appendChild(s); });
      izq.appendChild(ley);
      var niveles = {};
      E.forEach(function(p){
        var k = etiquetaNivel(p);
        if (!niveles[k]) niveles[k] = { nombre: k, orden: ordenNivel(p.nivel), total: 0, con: 0, acceso: p.habilitado, vlan: p.vlan };
        niveles[k].total++; if (p.clave === 'activa') niveles[k].con++;
      });
      var lista = Object.keys(niveles).map(function(k){ return niveles[k]; }).sort(function(a, b){ return a.orden - b.orden; });
      var max = Math.max.apply(null, lista.map(function(n){ return n.total; }).concat([1]));
      if (!lista.length) izq.appendChild(el('p', 'vacio', 'Importa el listado de estudiantes en «Listado».'));
      lista.forEach(function(n){
        var f = el('div', 'barra-nivel'); f.appendChild(el('b', null, n.nombre));
        var pista = el('div', 'pista'), a = el('i'), b = el('i');
        a.style.width = (n.con / max * 100).toFixed(1) + '%'; a.style.background = '#8750f7';
        b.style.width = ((n.total - n.con) / max * 100).toFixed(1) + '%'; b.style.background = n.acceso ? '#cbb8ff' : '#e7e3ef';
        pista.appendChild(a); pista.appendChild(b); f.appendChild(pista);
        f.appendChild(el('span', null, n.acceso ? n.con + ' de ' + n.total : n.total + ' sin red'));
        izq.appendChild(f);
      });
      der.appendChild(el('h3', null, 'Por sección'));
      var secs = {};
      lista.forEach(function(n){
        var s = seccionDe(n.nombre);
        if (!secs[s]) secs[s] = { total: 0, con: 0, vlans: {} };
        secs[s].total += n.total; secs[s].con += n.con; if (n.acceso && n.vlan != null) secs[s].vlans[n.vlan] = 1;
      });
      var t = el('table', 't'), th = el('thead'), tr = el('tr');
      ['Sección', 'VLAN', 'Estudiantes', 'Con clave'].forEach(function(x, i){ var c = el('th', i > 1 ? 'num' : null, x); c.setAttribute('scope', 'col'); tr.appendChild(c); });
      th.appendChild(tr); t.appendChild(th); var tb = el('tbody'); t.appendChild(tb);
      ['Inicial y Preparatoria', 'Básica Elemental', 'Básica Media', 'Básica Superior', 'Bachillerato'].forEach(function(s){
        var x = secs[s]; if (!x) return;
        var v = Object.keys(x.vlans);
        fila(tb, [s, v.length ? v.join(' · ') : '—', { texto: nf(x.total), clase: 'num' }, { texto: v.length ? nf(x.con) : '—', clase: 'num' }], { cabecera: true });
      });
      var caja = el('div', 'tabla'); caja.appendChild(t); der.appendChild(caja);
      panel.appendChild(dos);
    } else if (tabResumen === 'profesores') {
      var R = grupos.profesores, pp = perf.profesor || {};
      var conP = R.filter(function(p){ return p.clave === 'activa'; }).length;
      var asis = R.filter(function(p){ return p.asistencia; }).length;
      var conE = R.filter(function(p){ return p.claveExtra; }).length;
      var dist = R.filter(function(p){ return p.celular === 'distinto'; }).length;
      var red2 = pp.extra ? pp.extra.red : 'la red de asistencia';
      kpiMini(kp, 'Profesores', nf(R.length), 'listado de personal, Google o TI');
      kpiMini(kp, 'Con clave de LEV', nf(conP), pp.vlan ? 'VLAN ' + pp.vlan : 'VLAN por definir', 'oscuro', 'de ' + nf(R.length));
      kpiMini(kp, 'Marcan asistencia', nf(asis), nf(conE) + ' con clave de ' + red2);
      kpiMini(kp, 'Celular de asistencia distinto', nf(dist), 'MAC conectada ≠ MAC de AsistApp', dist ? 'ambar' : '');
      var dep = {};
      R.forEach(function(p){
        var k = p.departamento || 'Sin departamento';
        if (!dep[k]) dep[k] = { n: 0, asis: 0, con: 0, extra: 0 };
        dep[k].n++; if (p.asistencia) dep[k].asis++; if (p.clave === 'activa') dep[k].con++; if (p.claveExtra) dep[k].extra++;
      });
      var deps = Object.keys(dep).sort(function(a, b){ return dep[b].n - dep[a].n; });
      izq.appendChild(el('h3', null, 'Claves por departamento'));
      var t2 = el('table', 't'), th2 = el('thead'), tr2 = el('tr');
      ['Departamento', 'Profesores', 'Marcan asistencia', 'Clave LEV', 'Clave ' + (pp.extra ? pp.extra.red : 'asistencia')].forEach(function(x, i){ var c = el('th', i ? 'num' : null, x); c.setAttribute('scope', 'col'); tr2.appendChild(c); });
      th2.appendChild(tr2); t2.appendChild(th2); var tb2 = el('tbody'); t2.appendChild(tb2);
      deps.forEach(function(k){ var x = dep[k]; fila(tb2, [k, { texto: nf(x.n), clase: 'num' }, { texto: nf(x.asis), clase: 'num' }, { texto: nf(x.con), clase: 'num' }, { texto: nf(x.extra), clase: 'num' }], { cabecera: true }); });
      if (!deps.length) izq.appendChild(el('p', 'vacio', 'Importa el listado de personal en «Listado».'));
      else { var c2 = el('div', 'tabla'); c2.appendChild(t2); izq.appendChild(c2); }
      der.appendChild(el('h3', null, 'Profesores por departamento'));
      var maxD = deps.length ? dep[deps[0]].n : 1;
      deps.forEach(function(k){ medidor(der, k, nf(dep[k].n), dep[k].n / maxD * 100, 'turquesa'); });
      panel.appendChild(dos);
    } else if (tabResumen === 'otros') {
      var O = grupos.otros;
      var dirs = O.filter(function(p){ return p.perfil === 'directivo'; }).length;
      var asisO = O.filter(function(p){ return p.asistencia; }).length;
      var vd = (perf.directivo || {}).vlan, va = (perf.administrativo || {}).vlan;
      kpiMini(kp, 'Directivos', nf(dirs), vd ? 'VLAN ' + vd : 'VLAN por definir');
      kpiMini(kp, 'Administrativos', nf(O.length - dirs), va ? 'VLAN ' + va : 'VLAN por definir');
      kpiMini(kp, 'Marcan asistencia', nf(asisO), nf(O.filter(function(p){ return p.claveExtra; }).length) + ' con clave de asistencia');
      kpiMini(kp, 'Con clave de LEV', nf(O.filter(function(p){ return p.clave === 'activa'; }).length), 'de ' + nf(O.length), 'oscuro');
      var g = {};
      O.forEach(function(p){
        var k = (p.departamento || 'Sin departamento') + '|' + p.perfil;
        if (!g[k]) g[k] = { depto: p.departamento || 'Sin departamento', cargo: p.cargo || '—', rol: p.perfilNombre, n: 0, asis: 0, con: 0 };
        g[k].n++; if (p.asistencia) g[k].asis++; if (p.clave === 'activa') g[k].con++;
      });
      var filas3 = Object.keys(g).map(function(k){ return g[k]; }).sort(function(a, b){ return b.n - a.n; });
      var t3 = el('table', 't'), th3 = el('thead'), tr3 = el('tr');
      ['Departamento', 'Cargo', 'Rol en la red', 'Personas', 'Marcan asistencia', 'Con clave'].forEach(function(x, i){ var c = el('th', i > 2 ? 'num' : null, x); c.setAttribute('scope', 'col'); tr3.appendChild(c); });
      th3.appendChild(tr3); t3.appendChild(th3); var tb3 = el('tbody'); t3.appendChild(tb3);
      filas3.forEach(function(x){ fila(tb3, [x.depto, x.cargo, x.rol, { texto: nf(x.n), clase: 'num' }, { texto: nf(x.asis), clase: 'num' }, { texto: nf(x.con), clase: 'num' }], { cabecera: true }); });
      if (!filas3.length) panel.appendChild(el('p', 'vacio', 'Todavía no hay directivos ni administrativos.'));
      else { var c3 = el('div', 'tabla'); c3.appendChild(t3); panel.appendChild(c3); }
    } else {
      var cont = el('div', 'tarjetas-roles');
      [['estudiante', 'Estudiantes'], ['profesor', 'Profesores'], ['directivo', 'Directivos'], ['administrativo', 'Administrativos']].forEach(function(r){
        var L = P.filter(function(p){ return p.perfil === r[0]; });
        var info = perf[r[0]] || {};
        var c = el('div', 'tarjeta-mini'), cab = el('div', 'cab');
        cab.appendChild(el('b', null, r[1])); cab.appendChild(chip(info.vlan ? 'VLAN ' + info.vlan : 'VLAN por definir', info.habilitado ? 'ok' : 'gris'));
        c.appendChild(cab); c.appendChild(el('strong', null, nf(L.length)));
        c.appendChild(el('span', 'n', nf(L.filter(function(p){ return p.clave === 'activa'; }).length) + ' con clave' + (info.habilitado ? '' : ' · rol no habilitado')));
        cont.appendChild(c);
      });
      var sin = P.filter(function(p){ return !p.perfil; }).length;
      var cs = el('div', 'tarjeta-mini'), cabS = el('div', 'cab'); cabS.appendChild(el('b', null, 'Sin rol')); cs.appendChild(cabS);
      cs.appendChild(el('strong', null, nf(sin))); cs.appendChild(el('span', 'n', nf(datosPersonas.pedidosPendientes) + ' pedidos de acceso pendientes'));
      cont.appendChild(cs);
      panel.appendChild(cont);
      kp.remove();
    }
  }
`;
