// Sección «Personas» de la consola: pedidos de acceso, registrar o cambiar el
// rol de una persona y la lista de todas las personas con su rol, curso,
// VLAN y rol de Mist. Se inserta en la página de pagina.js.

export const CSS_PERSONAS = String.raw`
.form-persona{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px;align-items:end}
.form-persona label{font-size:12px}
.form-persona input,.form-persona select{min-height:44px;padding:0 10px;border:1px solid #cfc3f0;border-radius:10px;font:inherit;font-size:14px;color:var(--tinta);background:#fff}
.form-persona .acciones-ficha{margin:0}
.resumen-asig{font-size:13px;color:var(--suave);margin:8px 0 0}
.filtros-personas{display:flex;flex-wrap:wrap;gap:10px;align-items:flex-end}
.filtros-personas label{font-size:12px}
.filtros-personas select,.filtros-personas input{min-height:42px;padding:0 10px;border:1px solid #cfc3f0;border-radius:10px;font:inherit;font-size:14px;background:#fff}
.filtros-personas .crece{flex:1 1 220px}
.t .acc{white-space:nowrap}
.t .acc button{min-height:34px;padding:0 10px;font-size:12px;margin-right:4px}
.pedido{border:1px solid #e3d9fb;border-radius:12px;padding:14px;display:flex;flex-direction:column;gap:10px}
.pedido .cab{display:flex;flex-wrap:wrap;justify-content:space-between;gap:6px 12px}
.pedido p{margin:0;font-size:14px}
.pedido textarea{width:100%;box-sizing:border-box;padding:8px 10px;border:1px solid #c8bde6;border-radius:8px;font:inherit;font-size:14px;resize:vertical}
`;

export const HTML_PEDIDOS = String.raw`
<section id="pedidosCaja">
<div class="fila"><h2>Pedidos de acceso <span id="numPedidos" class="chip">0</span></h2><button id="verPedidos" type="button" class="enlace">Ver también los atendidos</button></div>
<p class="vacio">Cuentas del colegio sin rol que pidieron acceso desde el portal. Revisa el rol y el curso antes de aprobar.</p>
<div id="pedidos" class="lista-mensajes"></div>
</section>
`;

export const HTML_PERSONAS = String.raw`
<section id="registroCaja">
<h2>Registrar persona o cambiar su rol</h2>
<p class="vacio">El rol que pongas aquí manda sobre el listado y sobre Google, y la importación del listado no lo borra.</p>
<form id="formPersona" class="form-persona" novalidate>
<label>Correo<input id="regCorreo" type="email" placeholder="persona@lev.edu.ec" required></label>
<label>Nombre<input id="regNombre" placeholder="Nombre y apellido" maxlength="100"></label>
<label>Rol<select id="regRol"><option value="estudiante">Estudiante</option><option value="profesor">Profesor</option><option value="directivo">Directivo</option><option value="administrativo">Administrativo</option></select></label>
<label id="regNivelCaja">Nivel<select id="regNivel"></select></label>
<label id="regParaleloCaja">Paralelo<input id="regParalelo" list="regParalelos" placeholder="p. ej. HONESTOS" maxlength="40"><datalist id="regParalelos"></datalist></label>
<div class="acciones-ficha"><button type="submit" class="primario">Guardar</button><button type="reset">Limpiar</button></div>
</form>
<p id="regAyuda" class="resumen-asig"></p>
<p id="regResumen" class="nueva oculto" role="status"></p>
</section>

<section>
<div class="fila"><h2>Todas las personas <span id="numPersonas" class="chip">0</span></h2><button id="personasCsv" type="button">Exportar CSV</button></div>
<div class="filtros-personas">
<label class="crece">Buscar<input id="perBuscar" type="search" placeholder="Nombre o correo" autocomplete="off"></label>
<label>Rol<select id="perRol"><option value="">Todos</option><option value="estudiante">Estudiante</option><option value="profesor">Profesor</option><option value="directivo">Directivo</option><option value="administrativo">Administrativo</option><option value="sin">Sin rol</option></select></label>
<label>Curso o departamento<select id="perCurso"><option value="">Todos</option></select></label>
<label>Origen<select id="perOrigen"><option value="">Todos</option><option value="listado">Listado</option><option value="manual">Asignado por TI</option><option value="personal">Listado de personal</option><option value="google">Google</option></select></label>
<label>Clave<select id="perClave"><option value="">Todas</option><option value="activa">Activa</option><option value="sin-clave">Sin clave</option><option value="bloqueada">Bloqueada</option></select></label>
</div>
<div class="tabla"><table class="t ancha"><thead><tr><th scope="col">Persona</th><th scope="col">Rol</th><th scope="col">Curso o departamento</th><th scope="col">VLAN</th><th scope="col">Rol en Mist</th><th scope="col">Origen</th><th scope="col">Clave</th><th scope="col">Celular de asistencia</th><th scope="col">Acciones</th></tr></thead><tbody id="perTabla"></tbody></table></div>
<button type="button" id="perMas" class="mas oculto">Ver más personas</button>
</section>
`;

export const JS_PERSONAS = String.raw`
  // ======================= Personas y roles =======================
  var datosPersonas = null, perVisibles = 100, verTodosPedidos = false;
  function resultado(texto){ var r = $('regResumen'); r.textContent = texto; r.classList.remove('oculto'); }
  var ORIGEN = { listado: 'Listado', manual: 'Asignado por TI', google: 'Google', personal: 'Listado de personal' };
  var CELULAR = { coincide: ['Coincide con AsistApp', 'ok'], distinto: ['Otro celular', 'mal'], 'sin-conexion': ['Aún no se conecta', 'gris'], conectado: ['Conectado', 'ok'] };
  var ESTADO_CLAVE = { activa: ['Activa', 'ok'], 'sin-clave': ['Sin clave', 'gris'], bloqueada: ['Bloqueada', 'mal'] };

  function opcionesNivel(sel, valor){
    sel.textContent = '';
    (datosPersonas ? datosPersonas.opciones : []).forEach(function(o){
      var op = el('option', null, o.etiqueta + ' · VLAN ' + o.vlan); op.value = o.nivel; sel.appendChild(op);
    });
    if (valor) sel.value = valor;
  }
  function paralelosDe(nivel){
    var o = (datosPersonas ? datosPersonas.opciones : []).filter(function(x){ return x.nivel === nivel; })[0];
    return o ? o.paralelos : [];
  }
  function pintarParalelos(){
    var dl = $('regParalelos'); dl.textContent = '';
    paralelosDe($('regNivel').value).forEach(function(p){ var op = el('option'); op.value = p; dl.appendChild(op); });
  }
  function actualizarFormulario(){
    var est = $('regRol').value === 'estudiante';
    ver('regNivelCaja', est); ver('regParaleloCaja', est);
    pintarParalelos();
    var o = (datosPersonas ? datosPersonas.opciones : []).filter(function(x){ return x.nivel === $('regNivel').value; })[0];
    $('regAyuda').textContent = est
      ? (o ? 'VLAN ' + o.vlan + ' · el rol de Mist se arma con el nivel y el paralelo (p. ej. 2doBGUHonestos).' : '')
      : 'La VLAN y el rol de Mist son los del rol, configurados en «Roles».';
  }
  $('regRol').addEventListener('change', actualizarFormulario);
  $('regNivel').addEventListener('change', actualizarFormulario);
  $('formPersona').addEventListener('reset', function(){ setTimeout(actualizarFormulario, 0); });
  $('formPersona').addEventListener('submit', function(ev){
    ev.preventDefault();
    var b = this.querySelector('button[type=submit]'); b.disabled = true;
    var est = $('regRol').value === 'estudiante';
    pedir('POST', '/admin/api/asignaciones', {
      correo: $('regCorreo').value, nombre: $('regNombre').value, perfil: $('regRol').value,
      nivel: est ? $('regNivel').value : null, paralelo: est ? $('regParalelo').value : null
    }).then(function(r){
      limpiarError(); resultado(r.mensaje);
      var correoReg = r.correo;
      cargarPersonas().then(function(){ if (fichaActual === correoReg) abrirFicha(correoReg); });
    }).catch(function(e){ mostrarError(e.message); }).then(function(){ b.disabled = false; });
  });

  // Llena el formulario con los datos de una persona (desde la ficha o la lista).
  function prepararRegistro(p){
    if (!datosPersonas) { cargarPersonas().then(function(){ prepararRegistro(p); }); return; }
    var est = p.perfil === 'estudiante';
    $('regCorreo').value = p.correo;
    $('regNombre').value = p.nombre || '';
    $('regRol').value = p.perfil || 'estudiante';
    opcionesNivel($('regNivel'), est ? String(p.nivel || '').toUpperCase() : null);
    $('regParalelo').value = est ? (p.paralelo || '') : '';
    actualizarFormulario();
    $('registroCaja').scrollIntoView({ behavior: 'smooth', block: 'start' });
    $('regRol').focus();
  }

  function cargarPersonas(){
    return pedir('GET', '/admin/api/personas').then(function(d){
      datosPersonas = d; perVisibles = 100;
      var nivelActual = $('regNivel').value;
      opcionesNivel($('regNivel'), nivelActual);
      actualizarFormulario();
      var sc = $('perCurso'), actual = sc.value; sc.textContent = '';
      var op0 = el('option', null, 'Todos'); op0.value = ''; sc.appendChild(op0);
      var cursos = {};
      d.personas.forEach(function(p){ if (p.curso) cursos[p.curso] = 1; if (p.departamento) cursos[p.departamento] = 1; });
      Object.keys(cursos).sort(function(a, b){ return a.localeCompare(b, 'es', { numeric: true }); }).forEach(function(c){ var op = el('option', null, c); op.value = c; sc.appendChild(op); });
      sc.value = cursos[actual] ? actual : '';
      marcarPedidos(d.pedidosPendientes);
      pintarPersonas();
      pintarResumenPersonas();
    }).catch(function(e){ mostrarError(e.message); });
  }
  function filtradas(){
    var q = $('perBuscar').value.trim().toLowerCase(), rol = $('perRol').value, curso = $('perCurso').value, origen = $('perOrigen').value, clave = $('perClave').value;
    return datosPersonas.personas.filter(function(p){
      return (!q || (p.nombre + ' ' + p.correo).toLowerCase().indexOf(q) >= 0) &&
        (!rol || (rol === 'sin' ? !p.perfil : p.perfil === rol)) &&
        (!curso || p.curso === curso || p.departamento === curso) && (!origen || p.origen === origen) && (!clave || p.clave === clave);
    });
  }
  function pintarPersonas(){
    if (!datosPersonas) return;
    var lista = filtradas();
    $('numPersonas').textContent = nf(lista.length);
    var tb = $('perTabla'); tb.textContent = '';
    if (!lista.length) { var tr = el('tr'), td = el('td', 'vacio-stats', 'No hay personas con estos filtros.'); td.colSpan = 9; tr.appendChild(td); tb.appendChild(tr); }
    lista.slice(0, perVisibles).forEach(function(p){
      var acc = el('span'), bF = el('button', null, 'Ficha'), bC = el('button', null, 'Cambiar rol');
      bF.type = 'button'; bC.type = 'button';
      bF.addEventListener('click', function(ev){ ev.stopPropagation(); abrirFicha(p.correo); $('ficha').scrollIntoView({ behavior: 'smooth', block: 'start' }); });
      bC.addEventListener('click', function(ev){ ev.stopPropagation(); prepararRegistro(p); });
      acc.appendChild(bF); acc.appendChild(bC);
      if (p.origen === 'manual') {
        var bQ = el('button', 'peligro', 'Quitar'); bQ.type = 'button';
        bQ.addEventListener('click', function(ev){
          ev.stopPropagation();
          if (!window.confirm('¿Quitar el rol asignado a ' + p.nombre + '? Su rol volverá a salir del listado o de Google.')) return;
          pedir('DELETE', '/admin/api/asignaciones?correo=' + encodeURIComponent(p.correo)).then(function(r){ limpiarError(); resultado(r.mensaje); cargarPersonas(); })
            .catch(function(e){ mostrarError(e.message); });
        });
        acc.appendChild(bQ);
      }
      var e = ESTADO_CLAVE[p.clave];
      var chipClave = chip(e[0], e[1]);
      if (p.claveDistinta) chipClave.title = 'La clave se creó con otro rol de Mist';
      var celClave = el('span'); celClave.appendChild(chipClave);
      if (p.claveDistinta) celClave.appendChild(el('span', 'sub', 'Creada con otro rol'));
      fila(tb, [
        { texto: p.nombre, sub: p.correo },
        { texto: p.perfilNombre, sub: p.perfil && !p.habilitado ? 'No habilitado' : null },
        { texto: p.curso || p.departamento || '—', sub: p.departamento && p.cargo ? p.cargo : null },
        p.vlan == null ? '—' : String(p.vlan),
        { texto: p.rolMist || '—', clase: 'mono' },
        { texto: ORIGEN[p.origen], sub: p.detalleOrigen },
        { nodo: celClave },
        p.celular ? { nodo: chip(CELULAR[p.celular][0], CELULAR[p.celular][1]) } : (p.asistencia ? 'Sin clave de asistencia' : '—'),
        { nodo: acc, clase: 'acc' },
      ], { cabecera: true, clase: p.perfil ? null : 'mal' });
    });
    ver('perMas', lista.length > perVisibles);
  }
  ['perBuscar', 'perRol', 'perCurso', 'perOrigen', 'perClave'].forEach(function(id){
    $(id).addEventListener(id === 'perBuscar' ? 'input' : 'change', function(){ perVisibles = 100; pintarPersonas(); });
  });
  $('perMas').addEventListener('click', function(){ perVisibles += 100; pintarPersonas(); });
  $('personasCsv').addEventListener('click', function(){
    if (!datosPersonas) return;
    var filas = [['Nombre', 'Correo', 'Rol', 'Curso', 'Departamento', 'Cargo', 'VLAN', 'Rol en Mist', 'Origen', 'Detalle', 'Clave', 'Marca asistencia', 'Celular de asistencia']];
    filtradas().forEach(function(p){ filas.push([p.nombre, p.correo, p.perfilNombre, p.curso, p.departamento, p.cargo, p.vlan, p.rolMist, ORIGEN[p.origen], p.detalleOrigen, ESTADO_CLAVE[p.clave][0], p.asistencia == null ? '' : (p.asistencia ? 'Sí' : 'No'), p.celular ? CELULAR[p.celular][0] : '']); });
    descargarCsv('wifi-lev-personas.csv', filas);
  });

  // ---------- Pedidos de acceso ----------
  function marcarPedidos(n){
    $('numPedidos').textContent = String(n);
    $('numPedidos').className = 'chip' + (n ? ' mal' : '');
    var nav = $('navPedidos'); nav.textContent = String(n); nav.classList.toggle('oculto', !n);
  }
  var ESTADO_PEDIDO = { pendiente: ['Pendiente', ''], aprobado: ['Aprobado', 'ok'], rechazado: ['No aprobado', 'mal'] };
  function cargarPedidos(){
    return pedir('GET', '/admin/api/pedidos-acceso' + (verTodosPedidos ? '?estado=todos' : '')).then(function(lista){
      var pend = lista.filter(function(x){ return x.estado === 'pendiente'; }).length;
      if (!verTodosPedidos) marcarPedidos(pend);
      var cont = $('pedidos'); cont.textContent = '';
      if (!lista.length) { cont.appendChild(el('p', 'vacio', verTodosPedidos ? 'No hay pedidos.' : 'No hay pedidos pendientes.')); return; }
      lista.forEach(function(x){
        var caja = el('div', 'pedido'), cab = el('div', 'cab');
        var izq = el('span'); izq.appendChild(el('b', null, x.nombre || x.correo)); izq.appendChild(document.createTextNode(' · ' + x.correo));
        var est = ESTADO_PEDIDO[x.estado] || [x.estado, ''];
        var der = el('span', 'vacio', fechaIso(x.cuando) + ' '); der.appendChild(chip(est[0], est[1]));
        cab.appendChild(izq); cab.appendChild(der); caja.appendChild(cab);
        caja.appendChild(el('p', null, 'Pide: ' + x.rol + (x.curso ? ' · ' + x.curso : '')));
        if (x.mensaje) caja.appendChild(el('p', 'vacio', '«' + x.mensaje + '»'));
        if (x.estado !== 'pendiente') {
          if (x.respuesta) caja.appendChild(el('p', 'vacio', 'Respuesta: ' + x.respuesta));
          caja.appendChild(el('p', 'vacio', 'Atendido por ' + (x.atendido_por || 'TI') + ' el ' + fechaIso(x.atendido)));
          cont.appendChild(caja); return;
        }
        var form = el('div', 'form-persona');
        var lRol = el('label', null, 'Rol'), sRol = el('select');
        [['estudiante', 'Estudiante'], ['profesor', 'Profesor'], ['directivo', 'Directivo'], ['administrativo', 'Administrativo']].forEach(function(o){ var op = el('option', null, o[1]); op.value = o[0]; sRol.appendChild(op); });
        sRol.value = x.perfil; lRol.appendChild(sRol);
        var lNiv = el('label', null, 'Nivel'), sNiv = el('select'); opcionesNivel(sNiv, x.nivel); lNiv.appendChild(sNiv);
        var lPar = el('label', null, 'Paralelo'), iPar = el('input'); iPar.value = x.paralelo || ''; iPar.maxLength = 40; lPar.appendChild(iPar);
        var lResp = el('label', null, 'Respuesta (la ve en el portal)'), iResp = el('input'); iResp.maxLength = 300; iResp.placeholder = 'Opcional'; lResp.appendChild(iResp);
        function ajustar(){ var e2 = sRol.value === 'estudiante'; lNiv.classList.toggle('oculto', !e2); lPar.classList.toggle('oculto', !e2); }
        sRol.addEventListener('change', ajustar); ajustar();
        form.appendChild(lRol); form.appendChild(lNiv); form.appendChild(lPar); form.appendChild(lResp);
        caja.appendChild(form);
        var acc = el('div', 'acciones-ficha');
        var hacer = function(accionP){
          return function(){
            var b = this; b.disabled = true;
            var cuerpo = { id: x.id, accion: accionP, respuesta: iResp.value };
            if (accionP === 'aprobar') { cuerpo.perfil = sRol.value; cuerpo.nivel = sNiv.value; cuerpo.paralelo = iPar.value; }
            pedir('POST', '/admin/api/pedidos-acceso', cuerpo).then(function(r){
              limpiarError(); resultado(r.mensaje); cargarPedidos(); cargarPersonas();
            }).catch(function(e){ b.disabled = false; mostrarError(e.message); });
          };
        };
        var b1 = el('button', 'primario', 'Aprobar'); b1.type = 'button'; b1.addEventListener('click', hacer('aprobar'));
        var b2 = el('button', 'peligro', 'No aprobar'); b2.type = 'button'; b2.addEventListener('click', hacer('rechazar'));
        acc.appendChild(b1); acc.appendChild(b2); caja.appendChild(acc);
        cont.appendChild(caja);
      });
    }).catch(function(e){ mostrarError(e.message); });
  }
  $('verPedidos').addEventListener('click', function(){
    verTodosPedidos = !verTodosPedidos;
    this.textContent = verTodosPedidos ? 'Ver solo los pendientes' : 'Ver también los atendidos';
    cargarPedidos();
  });
  var personasCargadas = false;
  $('navPersonas').addEventListener('click', function(){
    if (personasCargadas) return;
    personasCargadas = true;
    cargarPersonas().then(cargarPedidos);
  });
  // El número de pedidos pendientes en el menú, desde el principio.
  pedir('GET', '/admin/api/pedidos-acceso').then(function(l){ marcarPedidos(l.length); }).catch(function(){});
`;
