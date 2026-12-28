import { CSS_ESTADISTICAS, HTML_ESTADISTICAS, JS_ESTADISTICAS } from './pagina-estadisticas.js';
import { CSS_PERSONAS, HTML_PEDIDOS, HTML_PERSONAS, JS_PERSONAS } from './pagina-personas.js';
import { CSS_PERSONAL, HTML_RESUMEN_PERSONAS, HTML_LISTADO_PERSONAL, JS_PERSONAL } from './pagina-personal.js';

// Consola de TI. Todo lo que viene de Mist
// (nombres de equipos, etc.) se muestra con textContent, nunca como HTML.

export function paginaAdmin(nonce) {
  return `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Consola WiFi · Lev</title>
<link rel="icon" href="/img/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/favicon.ico" sizes="32x32">
<link rel="apple-touch-icon" href="/img/apple-touch-icon.png">
<style nonce="${nonce}">
:root{--tinta:#1d1630;--morado:#8750f7;--morado-osc:#2a1454;--fondo:#f6f2ff;--borde:#ddd3f5;--suave:#5a5270;--rojo:#b3261e;--verde:#1e6b43}
*{box-sizing:border-box}
body{margin:0;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;background:var(--fondo);color:var(--tinta);line-height:1.45}
header{background:var(--morado-osc);color:#fff;padding:18px 16px}
header div{max-width:1440px;margin:0 auto;display:flex;flex-wrap:wrap;gap:8px 16px;align-items:baseline;justify-content:space-between}
header h1{margin:0;font-size:20px}
header small{color:#d9ccff}
main{max-width:1440px;margin:0 auto;padding:20px 16px 48px;display:flex;flex-direction:column;gap:20px}
section{background:#fff;border:1px solid var(--borde);border-radius:12px;padding:18px}
h2{margin:0 0 12px;font-size:17px}
p{margin:0 0 10px}
.aviso{background:#fff4e0;border-color:#f0d39b;color:#6b4300}
.error{background:#fdecea;border-color:#f3c1bc;color:var(--rojo)}
.oculto{display:none}
form{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;align-items:end}
label{display:flex;flex-direction:column;gap:4px;font-size:14px;color:var(--suave)}
input{min-height:44px;padding:0 10px;border:1px solid #c8bde6;border-radius:8px;font:inherit;color:var(--tinta);background:#fff}
button{min-height:44px;padding:0 16px;border-radius:8px;font:inherit;font-weight:600;cursor:pointer;border:1px solid var(--morado);background:#fff;color:var(--morado-osc)}
button.primario{background:var(--morado);color:#fff;border-color:var(--morado)}
button.peligro{border-color:var(--rojo);color:var(--rojo);min-height:36px;padding:0 12px}
button:disabled{opacity:.6;cursor:wait}
.nueva{margin-top:14px;padding:14px;border-radius:10px;background:#efe7ff}
.nueva strong{display:block;font-family:ui-monospace,Menlo,Consolas,monospace;font-size:22px;letter-spacing:.02em;word-break:break-all}
.tabla{overflow-x:auto}
table{width:100%;border-collapse:collapse;font-size:14px;min-width:720px}
th,td{text-align:left;padding:8px 10px;border-bottom:1px solid #eee8fb;vertical-align:top}
th{font-size:12px;text-transform:uppercase;letter-spacing:.04em;color:var(--suave)}
td.mono{font-family:ui-monospace,Menlo,Consolas,monospace;font-size:13px}
.fila{display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;margin-bottom:12px}
.fila h2{margin:0}
.vacio{color:var(--suave);font-size:14px}
.acciones{display:flex;flex-wrap:wrap;gap:10px;align-items:center}
button.enlace{border:0;background:none;color:#1a5fb4;text-decoration:underline;font-weight:500;padding:0 6px}
.filtros{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-bottom:12px}
.segmento{display:inline-flex;border:1px solid #c8bde6;border-radius:8px;overflow:hidden}
.segmento button{border:0;border-radius:0;min-height:40px;font-weight:500;background:#fff;color:var(--tinta)}
.segmento button[aria-pressed=true]{background:var(--morado-osc);color:#fff}
.buscar{flex:1 1 260px}
.buscar input{width:100%}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}
table.claves{min-width:1040px}
table.claves th,table.claves td{white-space:nowrap}
td.num{text-align:right;font-variant-numeric:tabular-nums}
.etiqueta{display:inline-block;margin-left:6px;padding:1px 8px;border-radius:999px;background:#efe7ff;color:var(--morado-osc);font-size:12px;font-weight:600}
ol{margin:0;padding-left:20px}
li{margin-bottom:6px}
form.importar{grid-template-columns:minmax(0,1fr) auto}
@media (max-width:560px){form.importar{grid-template-columns:1fr}}
input[type=file]{padding:8px 10px;min-height:44px}
.totales{font-size:15px;margin:14px 0 10px}
table.cursos{min-width:560px}
td.nohab{color:var(--suave)}
ul.rechazos{margin:8px 0 0;padding-left:20px;font-size:14px}
nav.pestanas{display:flex;flex-wrap:wrap;gap:8px}
nav.pestanas button{min-height:44px;font-weight:600}
nav.pestanas button[aria-pressed=true]{background:var(--morado-osc);color:#fff;border-color:var(--morado-osc)}
ul.resultados{list-style:none;margin:12px 0 0;padding:0;display:flex;flex-direction:column;gap:6px}
ul.resultados button{width:100%;display:flex;flex-wrap:wrap;justify-content:space-between;gap:4px 12px;text-align:left;font-weight:500;border-color:#e3d9fb;min-height:52px;padding:8px 14px}
ul.resultados b{font-weight:700;color:var(--morado-osc)}
.chips{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}
.chip{display:inline-block;padding:3px 10px;border-radius:999px;background:#efe7ff;color:var(--morado-osc);font-size:13px;font-weight:600}
.chip.ok{background:#dff5f2;color:#0f5e57}.chip.mal{background:#fdecea;color:var(--rojo)}.chip.gris{background:#eee;color:#444}
.cuadros{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px;margin:16px 0}
.cuadro{border:1px solid #e3d9fb;border-radius:12px;padding:12px 14px;display:flex;flex-direction:column;gap:4px}
.cuadro span{font-size:13px;color:var(--suave)}.cuadro strong{font-size:20px}
.acciones-ficha{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:16px}
.acciones-ficha button{min-height:44px;padding:0 16px}
.cuadro strong.mono{font-family:ui-monospace,Menlo,Consolas,monospace;font-size:17px;word-break:break-all}
.grupo{display:flex;flex-direction:column;gap:20px}
.grupo.oculto{display:none}
h3{margin:0;font-size:20px}
h4{margin:18px 0 8px;font-size:15px}
ul.eventos{list-style:none;margin:0;padding:0;font-size:14px;display:flex;flex-direction:column;gap:6px}
ul.eventos li span{color:var(--suave);margin-right:8px}
.lista-mensajes{display:flex;flex-direction:column;gap:10px}
.mensaje{border:1px solid #e3d9fb;border-radius:12px;padding:14px;display:flex;flex-direction:column;gap:8px}
.mensaje .cab{display:flex;flex-wrap:wrap;justify-content:space-between;gap:6px 12px}
.mensaje p{margin:0;font-size:14px}
.mensaje textarea,.campo-aviso textarea{width:100%;box-sizing:border-box;padding:10px 12px;border:1px solid #c8bde6;border-radius:8px;font:inherit;font-size:14px;resize:vertical}
.campo-aviso{display:block;margin:8px 0 12px}
.mensaje .acciones-ficha{margin:0}
.roles{display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:14px}
.rol{border:1px solid #e3d9fb;border-radius:12px;padding:16px;display:flex;flex-direction:column;gap:12px}
.rol .cab{display:flex;justify-content:space-between;align-items:center;gap:10px}
.rol h3{font-size:17px}
.rol .campos{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.rol textarea{width:100%;min-height:72px;padding:8px 10px;border:1px solid #c8bde6;border-radius:8px;font:inherit;font-size:14px;resize:vertical}
.rol .fijo{font-size:14px;color:var(--tinta);background:#f6f2ff;border-radius:8px;padding:8px 10px}
label.interruptor{flex-direction:row;align-items:center;gap:8px;font-weight:600;color:var(--tinta)}
label.interruptor input{min-height:0;width:20px;height:20px}
.rol .progreso{font-size:13px;color:var(--suave)}
ul.unidades{list-style:none;margin:0 0 12px;padding:0;display:flex;flex-wrap:wrap;gap:6px}
ul.unidades li{margin:0}
.datos-inv{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:4px 16px;font-size:14px}
.datos-inv span{color:var(--suave)}
.mensaje input[type=number]{width:90px}

@font-face{font-family:"Sora";src:url(/fuentes/sora.woff2) format("woff2");font-weight:100 800;font-display:swap}
body{font-family:Sora,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
.marco{display:flex;flex-wrap:wrap;min-height:100vh;align-items:flex-start}
nav.lateral{flex:1 1 220px;max-width:250px;align-self:stretch;background:var(--morado-osc);color:#fff;padding:24px 14px;display:flex;flex-direction:column;gap:4px;box-sizing:border-box}
nav.lateral .marca-lat{display:flex;align-items:center;gap:10px;padding:0 8px 22px}
nav.lateral .marca-lat small{display:block;font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:#cbb8ff}
nav.lateral .marca-lat b{font-size:15px}
nav.lateral button{display:flex;align-items:center;gap:10px;width:100%;min-height:44px;padding:0 12px;border:0;border-radius:10px;background:transparent;color:#ddd2ff;font-weight:500;font-size:14px;text-align:left}
nav.lateral button:hover{background:#3b2170;color:#fff}
nav.lateral button[aria-pressed=true]{background:var(--morado);color:#fff;font-weight:600;border:0}
nav.lateral button .chip,nav.lateral .insignia{margin-left:auto;background:#f5b82e;color:var(--morado-osc);border-radius:999px;padding:1px 8px;font-size:12px;font-weight:700}
nav.lateral .insignia.oculto{display:none}
nav.lateral hr{border:0;height:1px;background:#3b2170;margin:10px 8px;width:auto}
nav.lateral .quien-lat{margin-top:auto;padding:16px 8px 0;font-size:12px;color:#cbb8ff;word-break:break-all;display:flex;flex-direction:column;gap:8px}
nav.lateral .salir-lat{display:flex;align-items:center;gap:8px;min-height:44px;padding:0 12px;border-radius:10px;border:1px solid #4b2d86;color:#fff;text-decoration:none;font-size:14px;font-weight:600;word-break:normal}
nav.lateral .salir-lat:hover{background:#3b2170;color:#fff}
.marco>main{flex:999 1 560px;min-width:0;max-width:none;margin:0;padding:28px 36px 48px;box-sizing:border-box}
section{border-radius:18px;border-color:#e3d9fb}
@media (max-width:820px){nav.lateral{max-width:none;flex-direction:row;flex-wrap:wrap;align-self:auto}nav.lateral button{width:auto}nav.lateral hr{display:none}nav.lateral .quien-lat{margin:0;padding:0;flex-direction:row;align-items:center}nav.lateral .quien-lat small{display:none}.marco>main{padding:20px 14px 40px}}
${CSS_ESTADISTICAS}
${CSS_PERSONAS}
${CSS_PERSONAL}
.oculto{display:none !important}
</style>
</head>
<body>
<div class="marco">
<nav class="pestanas lateral" aria-label="Secciones de la consola">
<div class="marca-lat"><img src="/img/favicon.svg" alt="" width="36" height="36"><div><small>Lev Vygotsky</small><b>Consola WiFi</b></div></div>
<button type="button" data-grupo="grupoResumen" aria-pressed="true"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>Resumen</button>
<button type="button" data-grupo="grupoPorRoles" aria-pressed="false"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="9" cy="8" r="3"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><path d="M16 4a3 3 0 0 1 0 6M21 20c0-2.6-1.6-4.8-4-5.6"/></svg>Por roles</button>
<button type="button" data-grupo="grupoEspecificas" aria-pressed="false"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>Específicas</button>
<button type="button" data-grupo="grupoEquipos" aria-pressed="false"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="4" y="5" width="16" height="11" rx="1.5"/><path d="M2 19h20"/></svg>Equipos</button>
<hr>
<button type="button" id="navPersonas" data-grupo="grupoFicha" aria-pressed="false">Personas <span id="navPedidos" class="insignia oculto">0</span></button>
<button type="button" data-grupo="grupoMensajes" aria-pressed="false">Mensajes <span id="navMensajes" class="insignia oculto">0</span></button>
<button type="button" data-grupo="grupoInvitados" aria-pressed="false">Invitados <span id="numInvitados" class="chip">0</span></button>
<button type="button" data-grupo="grupoRoles" aria-pressed="false">Roles</button>
<button type="button" data-grupo="grupoListado" aria-pressed="false">Listado</button>
<button type="button" data-grupo="grupoClaves" aria-pressed="false">Claves y pruebas</button>
<div class="quien-lat"><small id="quien">Cargando…</small><a class="salir-lat" href="/cdn-cgi/access/logout"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 4h4v16h-4"/><path d="M10 8l-4 4 4 4"/><path d="M6 12h10"/></svg>Cerrar sesión</a></div>
</nav>
<main>
<section id="estado" class="aviso oculto"></section>
${HTML_ESTADISTICAS}

<div id="grupoMensajes" class="grupo oculto">

<section>
<div class="fila"><h2>Mensajes al área de TI <span id="numPendientes" class="chip">0</span></h2><button id="verMensajes" type="button" class="enlace">Ver también los atendidos</button></div>
<div id="mensajes" class="lista-mensajes"></div>
</section>
<section>
<h2>Aviso en el portal</h2>
<p class="vacio">Se muestra arriba en «Mi WiFi» a todos los estudiantes. Déjalo vacío para quitarlo. Máximo 280 caracteres.</p>
<label class="campo-aviso"><span class="sr">Texto del aviso</span><textarea id="avisoTexto" maxlength="280" rows="2" placeholder="Ej.: El viernes de 13:00 a 14:00 habrá mantenimiento en el bloque de Bachillerato."></textarea></label>
<div class="acciones-ficha"><button id="guardarAviso" type="button" class="primario">Guardar aviso</button><button id="quitarAviso" type="button">Quitar aviso</button><span id="avisoEstado" class="vacio"></span></div>
</section>
</div>

<div id="grupoFicha" class="grupo oculto">
${HTML_RESUMEN_PERSONAS}
${HTML_PEDIDOS}
<section>
<div class="fila"><h2>Buscar persona</h2><button id="sincronizar" type="button">Actualizar equipos desde Mist</button></div>
<label class="buscar"><span class="sr">Buscar estudiante</span><input id="buscarEst" type="search" placeholder="Nombre, correo o curso (p. ej. «andrade» o «2do bgu honestos»)" autocomplete="off"></label>
<ul id="resultados" class="resultados"></ul>
</section>
<section id="ficha" class="oculto" aria-live="polite"></section>
${HTML_PERSONAS}
</div>

<div id="grupoInvitados" class="grupo oculto">
<section>
<div class="fila"><h2>Pedidos de invitados</h2><button id="verInvitados" type="button" class="enlace">Ver también los atendidos</button></div>
<p id="invPerfil" class="vacio"></p>
<div id="invitados" class="lista-mensajes"></div>
</section>
</div>

<div id="grupoRoles" class="grupo oculto">
<section>
<h2>Roles de red</h2>
<p class="vacio">Cada rol define la VLAN y el rol que se envían a Mist, cuántos equipos admite cada clave y cuántas claves nuevas puede generar cada persona por trimestre. Los <b>estudiantes</b> se reconocen por el listado; <b>profesores, directivos y administrativos</b>, por su unidad organizativa de Google; los <b>invitados</b> piden acceso en <b>/invitado</b> y TI los aprueba.</p>
<div id="roles" class="roles"></div>
</section>
<section>
<h2>Conexión con Google Workspace</h2>
<p id="googleEstado" class="vacio"></p>
<div class="acciones-ficha"><button id="verUnidades" type="button">Ver unidades organizativas</button></div>
<ul id="unidades" class="unidades"></ul>
<form id="probarGoogle" class="importar">
<label>Probar con un correo<input name="correo" type="email" placeholder="docente@lev.edu.ec" required></label>
<button type="submit">Consultar</button>
</form>
<p id="googleResultado" class="vacio"></p>
</section>
</div>

<div id="grupoListado" class="grupo oculto">
<section>
<div class="fila"><h2>Listado de estudiantes</h2><span id="ultimaImportacion" class="vacio"></span></div>
<p class="vacio">Sube el Excel con las columnas <b>NIVEL</b>, <b>PARALELO_NOMBRE</b>, <b>ESTUDIANTE</b> y <b>CORREO</b> (o un CSV con las mismas columnas). Reemplaza el listado completo. Con él, el portal sabe el curso de cada estudiante y arma el rol y la VLAN que se envían a Mist.</p>
<form id="importar" class="importar">
<label>Archivo del listado<input id="archivo" name="archivo" type="file" accept=".xlsx,.csv" required></label>
<button class="primario" type="submit">Importar listado</button>
</form>
<div id="resultadoImportar" class="nueva oculto" role="status"></div>
<div id="resumenEstudiantes" class="oculto">
<p id="totales" class="totales"></p>
<div class="tabla"><table class="cursos"><thead><tr><th>Curso</th><th>Rol en Mist</th><th>VLAN</th><th>Estudiantes</th><th>Con clave</th></tr></thead><tbody id="cursos"></tbody></table></div>
</div>
<div id="retiros" class="nueva oculto"><p id="retirosTexto"></p><button id="revocarRetiros" type="button">Revocar sus claves ahora</button></div>
</section>
${HTML_LISTADO_PERSONAL}
</div>

<div id="grupoClaves" class="grupo oculto">
<section>
<h2>1. Crear una clave de prueba</h2>
<p class="vacio">Se crea en Mist para la red <b id="ssid">—</b> con un nombre que empieza por «prueba-». Solo esas claves se pueden borrar desde aquí. Usa VLANs reales para comprobar que el FortiGate aplica el perfil correcto.</p>
<form id="crear">
<label>Nombre (p. ej. prueba1)<input name="nombre" required maxlength="40" autocomplete="off"></label>
<label>VLAN<input name="vlan" type="number" min="1" max="4094" required></label>
<label>Rol (opcional, p. ej. 10moPositivos)<input name="rol" maxlength="32" autocomplete="off"></label>
<label>Email (opcional)<input name="email" type="email" maxlength="120" autocomplete="off"></label>
<label>Máx. dispositivos (0 = sin límite)<input name="max" type="number" min="0" max="20" value="1" required></label>
<label>Vigencia (horas)<input name="horas" type="number" min="1" max="720" value="48" required></label>
<button class="primario" type="submit">Crear clave</button>
</form>
<div id="nueva" class="nueva oculto" role="status"></div>
</section>

<section>
<div class="fila"><h2>2. Claves compartidas</h2>
<div class="acciones">
<button id="revelar" type="button" class="enlace">Revelar contraseñas</button>
<button id="recargarClaves" type="button">Actualizar</button>
</div></div>
<div class="filtros">
<div role="group" aria-label="Qué claves mostrar" class="segmento">
<button type="button" id="verPrueba" aria-pressed="true">Claves de prueba</button>
<button type="button" id="verTodas" aria-pressed="false">Todas las del sitio</button>
</div>
<label class="buscar"><span class="sr">Filtrar claves</span><input id="filtro" type="search" placeholder="Filtrar por nombre, email, rol, VLAN o SSID" autocomplete="off"></label>
<span id="contador" class="vacio"></span>
</div>
<p id="notaTodas" class="vacio oculto">Vista de solo lectura: las claves reales del sitio no se pueden borrar ni modificar desde aquí.</p>
<div class="tabla"><table class="claves"><thead><tr><th>Nombre de clave</th><th>Email</th><th>Frase de contraseña</th><th>Uso</th><th>SSID</th><th>ID de VLAN</th><th>Rol</th><th>N.º de usuarios</th><th>Vence</th><th></th></tr></thead><tbody id="claves"></tbody></table></div>
<p id="clavesVacio" class="vacio oculto">No hay claves para mostrar.</p>
</section>

<section>
<div class="fila"><h2>3. Dispositivos conectados con claves de prueba</h2><button id="recargarClientes" type="button">Actualizar</button></div>
<div class="tabla"><table><thead><tr><th>Clave</th><th>VLAN</th><th>IP</th><th>MAC</th><th>Nombre del equipo</th><th>Fabricante · modelo · SO</th><th>AP</th></tr></thead><tbody id="clientes"></tbody></table></div>
<p id="clientesVacio" class="vacio oculto">No hay dispositivos conectados con claves de prueba.</p>
</section>

<section>
<h2>Qué comprobar</h2>
<ol>
<li>Con la clave A (máx. 1) conecta un celular: debe aparecer arriba con la VLAN de esa clave, y el FortiGate debe aplicarle el perfil de esa VLAN.</li>
<li>Con la misma clave A conecta un segundo equipo: Mist debe rechazarlo.</li>
<li>Con la clave B (otra VLAN, máx. 2) conecta dos equipos: ambos entran en la VLAN de B.</li>
<li>Borra la clave A: el celular no debe poder volver a conectarse.</li>
<li>Anota si Mist muestra fabricante, modelo y sistema de cada equipo.</li>
</ol>
</section>
</div>
</main>
</div>
<script nonce="${nonce}">
(function(){
  var $ = function(id){ return document.getElementById(id); };
  var estado = $('estado');

  function mostrarError(msg){
    estado.className = 'error';
    estado.textContent = msg;
  }
  function limpiarError(){ estado.className = 'aviso oculto'; estado.textContent = ''; }

  function pedir(metodo, ruta, cuerpo){
    var op = { method: metodo, headers: { 'X-Lev-Wifi': '1' } };
    if (cuerpo) { op.headers['Content-Type'] = 'application/json'; op.body = JSON.stringify(cuerpo); }
    return fetch(ruta, op).then(function(r){
      return r.json().catch(function(){ return {}; }).then(function(d){
        if (!r.ok) throw new Error(d.error || ('Error ' + r.status));
        return d;
      });
    });
  }

  function celda(fila, texto, clase){
    var td = document.createElement('td');
    td.textContent = texto == null || texto === '' ? '—' : String(texto);
    if (clase) td.className = clase;
    fila.appendChild(td);
    return td;
  }

  function fecha(seg){
    if (!seg) return 'Sin vencimiento';
    return new Date(seg * 1000).toLocaleString('es-EC', { dateStyle: 'short', timeStyle: 'short' });
  }

  var vista = { todas: false, revelar: false, filtro: '', lista: [] };

  function formatoMac(m){
    var x = String(m || '').toLowerCase().replace(/[^0-9a-f]/g, '');
    return x.length === 12 ? x.match(/../g).join(':') : (m || 'sin MAC');
  }

  function usoTexto(k){
    if (k.uso === 'single') return 'Usuario (' + formatoMac(k.mac) + ')';
    if (k.uso === 'macs') return 'Lista de MACs (' + k.macs + ')';
    return 'Múltiples usuarios' + (k.max ? ' · máx. ' + k.max : '');
  }

  function pintarClaves(){
    var q = vista.filtro.trim().toLowerCase();
    var lista = vista.lista.filter(function(k){
      if (!q) return true;
      return [k.nombre, k.email, k.rol, k.ssid, String(k.vlan == null ? '' : k.vlan), k.mac].join(' ').toLowerCase().indexOf(q) !== -1;
    });
    var tb = $('claves'); tb.textContent = '';
    $('clavesVacio').className = lista.length ? 'vacio oculto' : 'vacio';
    $('contador').textContent = lista.length + ' de ' + vista.lista.length + ' claves';
    lista.forEach(function(k){
      var tr = document.createElement('tr');
      var tdNombre = celda(tr, k.nombre);
      if (k.prueba && vista.todas) {
        var et = document.createElement('span'); et.className = 'etiqueta'; et.textContent = 'prueba';
        tdNombre.appendChild(et);
      }
      celda(tr, k.email);
      celda(tr, vista.revelar ? k.clave : '********', 'mono');
      celda(tr, usoTexto(k));
      celda(tr, k.ssid);
      celda(tr, k.vlan, 'mono');
      celda(tr, k.rol);
      celda(tr, k.usuarios, 'num');
      celda(tr, k.vence ? fecha(k.vence) : '—');
      var td = document.createElement('td');
      if (k.prueba) {
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'peligro'; b.textContent = 'Borrar';
        b.addEventListener('click', function(){
          if (!window.confirm('¿Borrar la clave ' + k.nombre + '?')) return;
          b.disabled = true;
          pedir('DELETE', '/admin/api/claves/' + encodeURIComponent(k.id))
            .then(function(){ limpiarError(); return cargarClaves(); })
            .catch(function(e){ b.disabled = false; mostrarError(e.message); });
        });
        td.appendChild(b);
      }
      tr.appendChild(td);
      tb.appendChild(tr);
    });
  }

  function cargarClaves(){
    return pedir('GET', '/admin/api/claves' + (vista.todas ? '?todas=1' : '')).then(function(lista){
      vista.lista = lista;
      pintarClaves();
    });
  }

  function elegirVista(todas){
    vista.todas = todas;
    $('verPrueba').setAttribute('aria-pressed', String(!todas));
    $('verTodas').setAttribute('aria-pressed', String(todas));
    $('notaTodas').className = todas ? 'vacio' : 'vacio oculto';
    cargarClaves().catch(function(e){ mostrarError(e.message); });
  }
  $('verPrueba').addEventListener('click', function(){ elegirVista(false); });
  $('verTodas').addEventListener('click', function(){ elegirVista(true); });
  $('filtro').addEventListener('input', function(e){ vista.filtro = e.target.value; pintarClaves(); });
  $('revelar').addEventListener('click', function(){
    vista.revelar = !vista.revelar;
    $('revelar').textContent = vista.revelar ? 'Ocultar contraseñas' : 'Revelar contraseñas';
    pintarClaves();
  });

  function cargarClientes(){
    return pedir('GET', '/admin/api/clientes').then(function(lista){
      var tb = $('clientes'); tb.textContent = '';
      $('clientesVacio').className = lista.length ? 'vacio oculto' : 'vacio';
      lista.forEach(function(c){
        var tr = document.createElement('tr');
        celda(tr, c.clave);
        celda(tr, c.vlan, 'mono');
        celda(tr, c.ip, 'mono');
        celda(tr, c.mac, 'mono');
        celda(tr, c.nombre);
        celda(tr, [c.fabricante, c.modelo || c.familia, c.so].filter(Boolean).join(' · '));
        celda(tr, c.ap, 'mono');
        tb.appendChild(tr);
      });
    });
  }

  $('crear').addEventListener('submit', function(ev){
    ev.preventDefault();
    var f = ev.target, b = f.querySelector('button');
    b.disabled = true;
    pedir('POST', '/admin/api/claves', {
      nombre: f.nombre.value, vlan: f.vlan.value, rol: f.rol.value, email: f.email.value, max: f.max.value, horas: f.horas.value
    }).then(function(k){
      limpiarError();
      var caja = $('nueva'); caja.textContent = '';
      caja.appendChild(document.createTextNode('Clave ' + k.nombre + ' creada (VLAN ' + k.vlan + (k.rol ? ', rol ' + k.rol : '') + ', máx. ' + (k.max || 'sin límite') + '):'));
      var s = document.createElement('strong'); s.textContent = k.clave; caja.appendChild(s);
      caja.className = 'nueva';
      f.nombre.value = '';
      return cargarClaves();
    }).catch(function(e){ mostrarError(e.message); })
      .then(function(){ b.disabled = false; });
  });

  $('recargarClaves').addEventListener('click', function(){ cargarClaves().catch(function(e){ mostrarError(e.message); }); });
  $('recargarClientes').addEventListener('click', function(){ cargarClientes().catch(function(e){ mostrarError(e.message); }); });

  // ---------- Listado de estudiantes ----------

  function u16(d, o){ return d.getUint16(o, true); }
  function u32(d, o){ return d.getUint32(o, true); }

  // Lector mínimo de .xlsx (un .zip con XML), sin librerías externas.
  async function leerZip(buf){
    var d = new DataView(buf), eocd = -1;
    for (var i = buf.byteLength - 22; i >= Math.max(0, buf.byteLength - 65557); i--) {
      if (u32(d, i) === 0x06054b50) { eocd = i; break; }
    }
    if (eocd < 0) throw new Error('El archivo no parece un Excel (.xlsx) válido');
    var n = u16(d, eocd + 10), p = u32(d, eocd + 16), archivos = {};
    for (var k = 0; k < n; k++) {
      if (u32(d, p) !== 0x02014b50) break;
      var ln = u16(d, p + 28), le = u16(d, p + 30), lc = u16(d, p + 32);
      var nombre = new TextDecoder().decode(new Uint8Array(buf, p + 46, ln));
      archivos[nombre] = { metodo: u16(d, p + 10), comp: u32(d, p + 20), off: u32(d, p + 42) };
      p += 46 + ln + le + lc;
    }
    async function texto(nombre){
      var a = archivos[nombre]; if (!a) return null;
      var ini = a.off + 30 + u16(d, a.off + 26) + u16(d, a.off + 28);
      var datos = new Uint8Array(buf.slice(ini, ini + a.comp));
      if (a.metodo === 8) {
        var s = new Blob([datos]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
        datos = new Uint8Array(await new Response(s).arrayBuffer());
      }
      return new TextDecoder().decode(datos);
    }
    return { texto: texto, nombres: Object.keys(archivos) };
  }

  function xml(texto){ return new DOMParser().parseFromString(texto, 'application/xml'); }
  function etiquetas(nodo, nombre){ return Array.prototype.slice.call(nodo.getElementsByTagNameNS('*', nombre)); }
  function columna(ref){
    var letras = String(ref || '').replace(/[0-9]/g, ''), n = 0;
    for (var i = 0; i < letras.length; i++) n = n * 26 + (letras.charCodeAt(i) - 64);
    return n - 1;
  }

  async function filasXlsx(buf){
    var zip = await leerZip(buf);
    var compartidos = [];
    var ss = await zip.texto('xl/sharedStrings.xml');
    if (ss) compartidos = etiquetas(xml(ss), 'si').map(function(si){
      return etiquetas(si, 't').map(function(t){ return t.textContent; }).join('');
    });
    var hojas = zip.nombres.filter(function(x){ return /^xl\\/worksheets\\/sheet\\d+\\.xml$/.test(x); }).sort();
    var hoja = zip.nombres.indexOf('xl/worksheets/sheet1.xml') >= 0 ? 'xl/worksheets/sheet1.xml' : hojas[0];
    if (!hoja) throw new Error('No se encontró ninguna hoja en el Excel');
    return etiquetas(xml(await zip.texto(hoja)), 'row').map(function(fila){
      var valores = [];
      etiquetas(fila, 'c').forEach(function(c){
        var t = c.getAttribute('t'), v = etiquetas(c, 'v')[0], valor = '';
        if (t === 's' && v) valor = compartidos[Number(v.textContent)] || '';
        else if (t === 'inlineStr') valor = etiquetas(c, 't').map(function(x){ return x.textContent; }).join('');
        else if (v) valor = v.textContent;
        valores[columna(c.getAttribute('r'))] = valor;
      });
      return valores;
    });
  }

  function filasCsv(buf){
    var texto = new TextDecoder('utf-8').decode(buf);
    if (texto.indexOf('\\uFFFD') >= 0) texto = new TextDecoder('windows-1252').decode(buf);
    texto = texto.replace(/^\\uFEFF/, '');
    var primera = texto.split(/\\r?\\n/)[0] || '';
    var sep = (primera.split(';').length > primera.split(',').length) ? ';' : ',';
    var filas = [], fila = [], campo = '', comillas = false;
    for (var i = 0; i < texto.length; i++) {
      var ch = texto[i];
      if (comillas) {
        if (ch === '"' && texto[i + 1] === '"') { campo += '"'; i++; }
        else if (ch === '"') comillas = false;
        else campo += ch;
      } else if (ch === '"') comillas = true;
      else if (ch === sep) { fila.push(campo); campo = ''; }
      else if (ch === '\\n' || ch === '\\r') {
        if (ch === '\\r' && texto[i + 1] === '\\n') i++;
        fila.push(campo); filas.push(fila); fila = []; campo = '';
      } else campo += ch;
    }
    if (campo || fila.length) { fila.push(campo); filas.push(fila); }
    return filas;
  }

  function normal(t){ return String(t || '').normalize('NFD').replace(/[\\u0300-\\u036f]/g, '').toUpperCase().trim(); }

  function aEstudiantes(filas){
    var idx = -1, col = null;
    for (var i = 0; i < Math.min(filas.length, 15); i++) {
      var h = (filas[i] || []).map(normal);
      var c = {
        correo: h.findIndex(function(x){ return x.indexOf('CORREO') >= 0 || x.indexOf('EMAIL') >= 0; }),
        nivel: h.findIndex(function(x){ return x === 'NIVEL' || x.indexOf('NIVEL') === 0; }),
        paralelo: h.findIndex(function(x){ return x.indexOf('PARALELO') >= 0; }),
        nombre: h.findIndex(function(x){ return x.indexOf('ESTUDIANTE') >= 0 || x === 'NOMBRE' || x === 'NOMBRES'; })
      };
      if (c.correo >= 0 && c.nivel >= 0 && c.paralelo >= 0) { idx = i; col = c; break; }
    }
    if (idx < 0) throw new Error('No encontré las columnas NIVEL, PARALELO_NOMBRE y CORREO en las primeras filas');
    var lista = [];
    for (var j = idx + 1; j < filas.length; j++) {
      var f = filas[j] || [];
      var vacia = !f.some(function(x){ return String(x || '').trim(); });
      if (vacia) continue;
      lista.push({
        fila: j + 1,
        correo: String(f[col.correo] || '').trim(),
        nivel: String(f[col.nivel] || '').trim(),
        paralelo: String(f[col.paralelo] || '').trim(),
        nombre: col.nombre >= 0 ? String(f[col.nombre] || '').trim() : ''
      });
    }
    return lista;
  }

  function pintarResumen(r){
    $('resumenEstudiantes').className = r.total ? '' : 'oculto';
    $('ultimaImportacion').textContent = r.ultimaImportacion ? 'Última importación: ' + new Date(r.ultimaImportacion).toLocaleString('es-EC', { dateStyle: 'short', timeStyle: 'short' }) : 'Sin listado importado';
    $('totales').textContent = r.total + ' estudiantes en el listado · ' + r.habilitados + ' pueden usar el portal · ' + r.conClave + ' ya generaron su clave';
    var tb = $('cursos'); tb.textContent = '';
    r.cursos.forEach(function(c){
      var tr = document.createElement('tr');
      celda(tr, c.curso);
      celda(tr, c.rol || 'No habilitado', c.rol ? 'mono' : 'nohab');
      celda(tr, c.vlan, 'mono');
      celda(tr, c.total, 'num');
      celda(tr, c.vlan === null ? '' : c.conClave, 'num');
      tb.appendChild(tr);
    });
  }

  function cargarEstudiantes(){
    return pedir('GET', '/admin/api/estudiantes').then(pintarResumen);
  }

  $('importar').addEventListener('submit', function(ev){
    ev.preventDefault();
    var archivo = $('archivo').files[0], b = ev.target.querySelector('button');
    if (!archivo) return;
    b.disabled = true; limpiarError();
    var caja = $('resultadoImportar');
    archivo.arrayBuffer().then(function(buf){
      return /\\.csv$/i.test(archivo.name) ? filasCsv(buf) : filasXlsx(buf);
    }).then(function(filas){
      var lista = aEstudiantes(filas);
      if (!window.confirm('Se reemplazará el listado actual con ' + lista.length + ' filas de «' + archivo.name + '». ¿Continuar?')) return null;
      return pedir('POST', '/admin/api/estudiantes', { filas: lista });
    }).then(function(r){
      if (!r) return;
      caja.textContent = '';
      caja.appendChild(document.createTextNode(r.importados + ' estudiantes importados.' + (r.rechazadas.length ? ' ' + r.rechazadas.length + ' filas no se importaron:' : '')));
      if (r.rechazadas.length) {
        var ul = document.createElement('ul'); ul.className = 'rechazos';
        r.rechazadas.slice(0, 50).forEach(function(x){
          var li = document.createElement('li');
          li.textContent = 'Fila ' + x.fila + (x.correo ? ' (' + x.correo + ')' : '') + ': ' + x.motivo;
          ul.appendChild(li);
        });
        caja.appendChild(ul);
      }
      mostrarRetiros(r.fueraDelListadoConClave || 0);
      caja.className = 'nueva';
      pintarResumen(r.resumen);
      ev.target.reset();
    }).catch(function(e){ mostrarError(e.message); })
      .then(function(){ b.disabled = false; });
  });

  // ---------- Pestañas ----------
  var botonesGrupo = document.querySelectorAll('nav.pestanas button');
  Array.prototype.forEach.call(botonesGrupo, function(b){
    b.addEventListener('click', function(){
      Array.prototype.forEach.call(botonesGrupo, function(x){
        var activo = x === b;
        x.setAttribute('aria-pressed', String(activo));
        $(x.getAttribute('data-grupo')).classList.toggle('oculto', !activo);
      });
    });
  });

  // ---------- Ficha del estudiante ----------
  function el(tag, clase, texto){
    var e = document.createElement(tag);
    if (clase) e.className = clase;
    if (texto != null) e.textContent = String(texto);
    return e;
  }
  function fechaIso(t){
    if (!t) return '—';
    return new Date(t).toLocaleString('es-EC', { dateStyle: 'short', timeStyle: 'short' });
  }
  function tabla(encabezados, filas){
    var caja = el('div', 'tabla'), t = el('table'), th = el('thead'), tr = el('tr'), tb = el('tbody');
    t.style.minWidth = '760px';
    encabezados.forEach(function(h){ tr.appendChild(el('th', null, h)); });
    th.appendChild(tr); t.appendChild(th);
    filas.forEach(function(f){
      var r = el('tr');
      f.forEach(function(v){ var td = el('td', null, v == null || v === '' ? '—' : v); r.appendChild(td); });
      tb.appendChild(r);
    });
    t.appendChild(tb); caja.appendChild(t);
    return caja;
  }
  var ACCIONES_EVENTO = {
    'clave-primera': 'Generó su primera clave', 'clave-nueva': 'Generó una clave nueva', 'clave-revocada': 'Clave revocada',
    'clave-extra': 'TI le dio una clave extra', 'bloqueo': 'TI bloqueó su acceso', 'desbloqueo': 'TI desbloqueó su acceso',
    'error-crear': 'Error al crear la clave', 'error-revocar': 'Error al revocar la clave',
    'acepta-politica': 'Aceptó la política de uso', 'solicitud': 'Escribió a TI', 'solicitud-aprobada': 'TI aprobó su mensaje',
    'solicitud-resuelta': 'TI resolvió su mensaje', 'solicitud-rechazada': 'TI no aprobó su mensaje',
    'invitado-pide': 'Pidió acceso como invitado', 'invitado-aprobado': 'TI aprobó su acceso de invitado',
    'invitado-rechazado': 'TI no aprobó su acceso de invitado', 'invitado-revocado': 'TI revocó su acceso de invitado'
  };

  var temporizador = null, fichaActual = null;
  $('buscarEst').addEventListener('input', function(e){
    clearTimeout(temporizador);
    var q = e.target.value;
    temporizador = setTimeout(function(){ buscar(q); }, 250);
  });

  function buscar(q){
    var ul = $('resultados');
    if (q.trim().length < 2) { ul.textContent = ''; return; }
    pedir('GET', '/admin/api/buscar?q=' + encodeURIComponent(q)).then(function(lista){
      ul.textContent = '';
      if (!lista.length) { ul.appendChild(el('li', 'vacio', 'No hay personas que coincidan. Para el personal, escribe el correo completo y se consulta en Google.')); return; }
      lista.forEach(function(x){
        var li = el('li'), b = el('button');
        b.type = 'button';
        var izq = el('span'); izq.appendChild(el('b', null, x.nombre)); izq.appendChild(document.createTextNode(' · ' + x.correo));
        var estado = x.bloqueado ? 'Bloqueado' : (!x.habilitado ? 'No habilitado' : (x.conClave ? 'Con clave' : 'Sin clave'));
        b.appendChild(izq); b.appendChild(el('span', 'vacio', x.curso + ' · ' + estado));
        b.addEventListener('click', function(){ abrirFicha(x.correo); });
        li.appendChild(b); ul.appendChild(li);
      });
    }).catch(function(e){ mostrarError(e.message); });
  }

  function abrirFicha(correo, conFrase){
    fichaActual = correo;
    return pedir('GET', '/admin/api/ficha?correo=' + encodeURIComponent(correo) + (conFrase ? '&frase=1' : ''))
      .then(function(f){ limpiarError(); pintarFicha(f); })
      .catch(function(e){ mostrarError(e.message); });
  }

  function accion(nombre, pregunta, confirmar){
    var motivo = '';
    if (pregunta) {
      motivo = window.prompt(pregunta, '');
      if (motivo === null) return;
    } else if (confirmar && !window.confirm(confirmar)) return;
    pedir('POST', '/admin/api/ficha', { correo: fichaActual, accion: nombre, motivo: motivo }).then(function(r){
      return abrirFicha(fichaActual).then(function(){
        var aviso = el('div', 'nueva', r.mensaje);
        if (r.frase) { var s = el('strong', null, r.frase); aviso.appendChild(s); }
        $('ficha').insertBefore(aviso, $('ficha').children[1] || null);
      });
    }).catch(function(e){ mostrarError(e.message); });
  }

  function pintarFicha(f){
    var c = $('ficha'); c.textContent = ''; c.className = '';
    var cab = el('div');
    cab.appendChild(el('h3', null, f.nombreListado || f.nombre));
    cab.appendChild(el('div', 'vacio', f.correo + (f.claveActiva && f.claveActiva.nombreMist ? ' · en Mist: ' + f.claveActiva.nombreMist : '')));
    var chips = el('div', 'chips');
    if (f.curso) chips.appendChild(el('span', 'chip', f.curso));
    if (f.rol) chips.appendChild(el('span', 'chip', 'Rol ' + f.rol));
    if (f.vlan != null) chips.appendChild(el('span', 'chip', 'VLAN ' + f.vlan));
    var estado = f.bloqueo ? ['Bloqueado', 'mal']
      : f.motivo === 'sin-perfil' ? ['Sin perfil de red', 'mal']
      : f.motivo === 'perfil-inactivo' ? ['Rol no habilitado', 'gris']
      : f.motivo === 'nivel' ? ['Nivel no habilitado', 'gris']
      : f.claveActiva ? ['Clave activa', 'ok'] : ['Sin clave', 'gris'];
    chips.appendChild(el('span', 'chip ' + estado[1], estado[0]));
    cab.appendChild(chips);
    c.appendChild(cab);
    if (!f.esEstudiante) {
      var g = f.estadoGoogle ? 'Google: ' + (f.estadoGoogle === 'activo' ? 'unidad ' + (f.unidad || '/') : 'cuenta ' + f.estadoGoogle) : 'Sin datos de Google todavía';
      c.appendChild(el('p', 'vacio', g));
    }
    var ORIGEN_FICHA = { listado: 'Su rol sale del listado de estudiantes.', manual: 'Rol asignado a mano por TI' + '.', google: 'Su rol sale de su unidad de Google.', personal: 'Su rol sale del listado de personal (AsistApp)' + (f.departamento ? ' · ' + f.departamento : '') + '.' };
    c.appendChild(el('p', 'vacio', f.origen ? ORIGEN_FICHA[f.origen] : 'No tiene rol: asígnale uno con «Cambiar rol o curso».'));
    if (f.bloqueo) c.appendChild(el('p', 'vacio', 'Bloqueado el ' + fechaIso(f.bloqueo.cuando) + ' por ' + (f.bloqueo.actor || 'TI') + (f.bloqueo.motivo ? ': ' + f.bloqueo.motivo : '')));

    var cuadros = el('div', 'cuadros');
    var c1 = el('div', 'cuadro'); c1.appendChild(el('span', null, 'Clave activa'));
    if (f.claveActiva) {
      c1.appendChild(el('strong', 'mono', f.claveActiva.frase || '••••••••••'));
      c1.appendChild(el('span', null, 'Desde ' + fechaIso(f.claveActiva.creada)));
      if (!f.claveActiva.frase) {
        var ver = el('button', 'enlace', 'Ver la clave'); ver.type = 'button';
        ver.addEventListener('click', function(){ abrirFicha(f.correo, true); });
        c1.appendChild(ver);
      }
    } else c1.appendChild(el('strong', null, 'Ninguna'));
    var conectados = f.equipos.filter(function(d){ return d.conectado && d.claveActual; }).length;
    var c2 = el('div', 'cuadro'); c2.appendChild(el('span', null, 'Claves nuevas (90 días)'));
    c2.appendChild(el('strong', null, f.usadas + ' de ' + f.limite));
    c2.appendChild(el('span', null, f.extras ? 'Incluye ' + f.extras + ' extra(s) dada(s) por TI' : 'Sin claves extra'));
    var c3 = el('div', 'cuadro'); c3.appendChild(el('span', null, 'Equipos conectados ahora'));
    c3.appendChild(el('strong', null, conectados + ' de ' + f.maxDispositivos));
    c3.appendChild(el('span', null, f.equipos.length + ' equipo(s) registrados en total'));
    cuadros.appendChild(c1); cuadros.appendChild(c2); cuadros.appendChild(c3);
    if (f.redExtra) {
      var c4 = el('div', 'cuadro'); c4.appendChild(el('span', null, 'Clave de ' + f.redExtra.red + ' (VLAN ' + f.redExtra.vlan + ')'));
      if (f.claveExtra) {
        c4.appendChild(el('strong', 'mono', f.claveExtra.frase || '••••••••••'));
        c4.appendChild(el('span', null, 'Desde ' + fechaIso(f.claveExtra.creada) + ' · ' + f.redExtra.maxDispositivos + ' equipo(s)'));
        if (!f.claveExtra.frase) {
          var verE = el('button', 'enlace', 'Ver la clave'); verE.type = 'button';
          verE.addEventListener('click', function(){ abrirFicha(f.correo, true); });
          c4.appendChild(verE);
        }
      } else c4.appendChild(el('strong', null, 'Ninguna'));
      cuadros.appendChild(c4);
    }
    c.appendChild(cuadros);

    var acc = el('div', 'acciones-ficha');
    function boton(texto, clase, fn){ var b = el('button', clase, texto); b.type = 'button'; b.addEventListener('click', fn); acc.appendChild(b); }
    if (f.permitido) boton(f.claveActiva ? 'Generar clave nueva (TI)' : 'Generar clave (TI)', 'primario', function(){
      accion('generar', null, f.claveActiva ? 'Se reemplazará su clave actual y sus equipos se desconectarán. ¿Continuar?' : null);
    });
    if (!f.bloqueo) boton('Dar 1 clave extra', null, function(){ accion('extra', 'Motivo de la clave extra (opcional):'); });
    if (f.claveActiva) boton('Revocar clave', 'peligro', function(){ accion('revocar', 'Motivo de la revocación (opcional). Sus equipos se desconectarán:'); });
    if (f.redExtra && f.permitido) boton(f.claveExtra ? 'Nueva clave de ' + f.redExtra.red + ' (TI)' : 'Generar clave de ' + f.redExtra.red + ' (TI)', null, function(){
      accion('generar-extra', null, f.claveExtra ? 'Se reemplazará su clave de ' + f.redExtra.red + ' y su celular se desconectará. ¿Continuar?' : null);
    });
    if (f.claveExtra) boton('Revocar clave de ' + f.redExtra.red, 'peligro', function(){ accion('revocar-extra', 'Motivo de la revocación (opcional):'); });
    boton('Cambiar rol o curso', null, function(){
      prepararRegistro({ correo: f.correo, nombre: f.nombreListado || f.nombre, perfil: f.asignacion ? f.asignacion.perfil : f.perfil,
        nivel: f.asignacion ? f.asignacion.nivel : f.nivel, paralelo: f.asignacion ? f.asignacion.paralelo : f.paralelo });
    });
    if (!f.esEstudiante) boton('Consultar Google ahora', null, function(){ accion('refrescar'); });
    if (f.bloqueo) boton('Desbloquear acceso', null, function(){ accion('desbloquear', null, '¿Desbloquear el acceso al portal?'); });
    else boton('Bloquear acceso', 'peligro', function(){ accion('bloquear', 'Motivo del bloqueo. Se revoca su clave y no podrá generar otra:'); });
    c.appendChild(acc);

    c.appendChild(el('h4', null, 'Equipos que usaron su clave'));
    if (f.equipos.length) {
      c.appendChild(tabla(['Nombre del equipo', 'Equipo', 'MAC', 'Último AP', 'Primera vez', 'Última vez', 'Clave'],
        f.equipos.map(function(d){
          return [d.nombre, [d.fabricante, d.modelo || d.familia, d.so].filter(Boolean).join(' · '), formatoMac(d.mac), d.ap,
            fechaIso(d.primera), d.conectado ? 'Conectado ahora' : fechaIso(d.ultima), d.claveActual ? 'Actual' : 'Anterior'];
        })));
    } else c.appendChild(el('p', 'vacio', 'Todavía no hay equipos registrados. Mist los informa cada 15 minutos.'));

    c.appendChild(el('h4', null, 'Historial de claves'));
    if (f.claves.length) {
      c.appendChild(tabla(['Creada', 'Red', 'Motivo', 'Para', 'Nombre en Mist', 'Rol', 'VLAN', 'Estado'],
        f.claves.map(function(k){
          return [fechaIso(k.creada), k.red, k.motivo, k.equipos, k.nombreMist, k.rol, k.vlan,
            k.activa ? 'Activa' : 'Revocada el ' + fechaIso(k.revocada) + (k.motivoRevocacion ? ': ' + k.motivoRevocacion : '')];
        })));
    } else c.appendChild(el('p', 'vacio', 'Todavía no ha generado claves.'));

    c.appendChild(el('h4', null, 'Actividad'));
    var ul = el('ul', 'eventos');
    if (!f.eventos.length) ul.appendChild(el('li', 'vacio', 'Sin actividad registrada.'));
    f.eventos.forEach(function(ev){
      var li = el('li'); li.appendChild(el('span', null, fechaIso(ev.cuando)));
      var quien = ev.actor && ev.actor !== f.correo ? ' (' + ev.actor + ')' : '';
      var det = ev.detalle && ev.detalle.motivo ? ': ' + ev.detalle.motivo : '';
      li.appendChild(document.createTextNode((ACCIONES_EVENTO[ev.accion] || ev.accion) + det + quien));
      ul.appendChild(li);
    });
    c.appendChild(ul);
    c.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  $('sincronizar').addEventListener('click', function(){
    var b = this; b.disabled = true;
    pedir('POST', '/admin/api/sincronizar').then(function(r){
      limpiarError();
      b.textContent = 'Equipos actualizados (' + r.equipos + ')';
      if (fichaActual) abrirFicha(fichaActual);
    }).catch(function(e){ mostrarError(e.message); }).then(function(){ b.disabled = false; });
  });

  function mostrarRetiros(n){
    $('retiros').className = n ? 'nueva' : 'nueva oculto';
    $('retirosTexto').textContent = n + ' cuenta(s) con clave activa ya no están en el listado. El sistema las revoca solo cada hora; también puedes hacerlo ahora.';
  }
  $('revocarRetiros').addEventListener('click', function(){
    var b = this; b.disabled = true;
    pedir('POST', '/admin/api/retiros').then(function(r){
      limpiarError();
      $('retirosTexto').textContent = r.revocadas + ' clave(s) revocada(s).' + (r.pendientes ? ' Quedan ' + r.pendientes + ': vuelve a pulsar el botón.' : '') + (r.errores.length ? ' ' + r.errores.length + ' con error.' : '');
      if (!r.pendientes) b.classList.add('oculto');
    }).catch(function(e){ mostrarError(e.message); }).then(function(){ b.disabled = false; });
  });

  // ---------- Invitados ----------
  var verTodosInv = false;
  var ESTADO_INV = { pendiente: ['Pendiente', ''], aprobada: ['Aprobado', 'ok'], rechazada: ['No aprobado', 'mal'], vencida: ['Vencido', 'gris'], revocada: ['Revocado', 'mal'], caducada: ['Caducado', 'gris'] };
  function cargarInvitados(){
    return pedir('GET', '/admin/api/invitados' + (verTodosInv ? '?todos=1' : '')).then(function(r){
      var pend = r.invitados.filter(function(i){ return i.estado === 'pendiente'; }).length;
      $('numInvitados').textContent = String(pend);
      $('numInvitados').className = 'chip' + (pend ? ' mal' : '');
      var pf = r.perfil;
      $('invPerfil').textContent = pf.habilitado
        ? 'Rol Invitado: VLAN ' + pf.vlan + ', rol ' + pf.rolMist + ', ' + pf.maxDispositivos + ' equipo(s) por clave, hasta ' + pf.diasMax + ' días. Formulario público: /invitado'
        : 'El rol Invitado no está habilitado: el formulario /invitado no recibe pedidos. Configúralo en la pestaña Roles.';
      var cont = $('invitados'); cont.textContent = '';
      if (!r.invitados.length) { cont.appendChild(el('p', 'vacio', verTodosInv ? 'No hay pedidos.' : 'No hay pedidos pendientes.')); return; }
      r.invitados.forEach(function(i){
        var caja = el('div', 'mensaje'), cab = el('div', 'cab');
        var izq = el('span'); izq.appendChild(el('b', null, i.nombre)); izq.appendChild(document.createTextNode(' · ' + i.correo));
        var est = ESTADO_INV[i.estado] || [i.estado, ''];
        var der = el('span', 'vacio', 'Pedido el ' + fechaIso(i.cuando) + ' ');
        der.appendChild(el('span', 'chip ' + est[1], est[0]));
        cab.appendChild(izq); cab.appendChild(der); caja.appendChild(cab);
        var datos = el('div', 'datos-inv');
        function dato(t, v){ var d = el('div'); d.appendChild(el('span', null, t + ': ')); d.appendChild(document.createTextNode(v || '—')); datos.appendChild(d); }
        dato('Teléfono', i.telefono); dato('Institución', i.procedencia); dato('Días pedidos', String(i.dias));
        if (i.vence) dato(i.estado === 'aprobada' ? 'Vence' : 'Terminó', fechaIso(i.vence));
        caja.appendChild(datos);
        caja.appendChild(el('p', null, 'Motivo: ' + i.motivo));
        if (i.respuesta) caja.appendChild(el('p', 'vacio', 'Respuesta: ' + i.respuesta));
        if (i.atendida_por) caja.appendChild(el('p', 'vacio', 'Atendido por ' + i.atendida_por + ' el ' + fechaIso(i.atendida)));
        var acc = el('div', 'acciones-ficha');
        var hacer = function(accionInv, extra){
          return function(){
            var b = this; b.disabled = true;
            var cuerpo = { id: i.id, accion: accionInv };
            Object.keys(extra || {}).forEach(function(k){ cuerpo[k] = extra[k](); });
            pedir('POST', '/admin/api/invitados', cuerpo).then(function(r2){ limpiarError(); avisoOk(r2.mensaje); cargarInvitados(); })
              .catch(function(e){ b.disabled = false; mostrarError(e.message); });
          };
        };
        if (i.estado === 'pendiente') {
          var ta = el('textarea'); ta.rows = 2; ta.maxLength = 300; ta.placeholder = 'Nota para el invitado (opcional, la ve en su enlace)';
          ta.setAttribute('aria-label', 'Nota para ' + i.nombre); caja.appendChild(ta);
          var lDias = el('label', null, 'Días'); var nDias = el('input'); nDias.type = 'number'; nDias.min = '1'; nDias.max = '30'; nDias.value = String(i.dias);
          lDias.appendChild(nDias); acc.appendChild(lDias);
          var b1 = el('button', 'primario', 'Aprobar'); b1.type = 'button';
          b1.addEventListener('click', hacer('aprobar', { dias: function(){ return Number(nDias.value); }, respuesta: function(){ return ta.value; } }));
          var b2 = el('button', 'peligro', 'No aprobar'); b2.type = 'button';
          b2.addEventListener('click', hacer('rechazar', { respuesta: function(){ return ta.value; } }));
          acc.appendChild(b1); acc.appendChild(b2);
        } else if (i.estado === 'aprobada') {
          var b3 = el('button', 'peligro', 'Revocar acceso'); b3.type = 'button';
          b3.addEventListener('click', function(){ if (window.confirm('¿Revocar la clave de ' + i.nombre + '? Se desconectará.')) hacer('revocar').call(this); });
          acc.appendChild(b3);
        }
        if (acc.children.length) caja.appendChild(acc);
        cont.appendChild(caja);
      });
    });
  }
  function avisoOk(texto){
    var a = el('div', 'nueva', texto); var cont = $('invitados');
    cont.parentNode.insertBefore(a, cont); setTimeout(function(){ a.remove(); }, 6000);
  }
  $('verInvitados').addEventListener('click', function(){
    verTodosInv = !verTodosInv;
    this.textContent = verTodosInv ? 'Ver solo los pendientes' : 'Ver también los atendidos';
    cargarInvitados().catch(function(e){ mostrarError(e.message); });
  });

  // ---------- Roles ----------
  function campoNum(etiqueta, valor, min, max){
    var l = el('label', null, etiqueta), i = el('input'); i.type = 'number'; i.min = String(min); i.max = String(max);
    i.value = valor == null ? '' : String(valor); l.appendChild(i); return { label: l, input: i };
  }
  function campoTexto(etiqueta, valor, ph){
    var l = el('label', null, etiqueta), i = el('input'); i.value = valor || ''; i.placeholder = ph || ''; i.maxLength = 32;
    l.appendChild(i); return { label: l, input: i };
  }
  function tarjetaRol(p, niveles){
    var caja = el('div', 'rol'), cab = el('div', 'cab');
    var h = el('h3', null, p.nombre);
    var sw = el('label', 'interruptor'), chk = el('input'); chk.type = 'checkbox'; chk.checked = p.habilitado;
    sw.appendChild(chk); sw.appendChild(document.createTextNode('Habilitado'));
    cab.appendChild(h); cab.appendChild(sw); caja.appendChild(cab);
    var estado = el('span', 'chip ' + (p.listo ? 'ok' : 'gris'), p.listo ? 'Activo' : 'Inactivo');
    var lin = el('div'); lin.appendChild(estado);
    if (p.id !== 'invitado') lin.appendChild(document.createTextNode('  ' + p.clavesActivas + ' clave(s) activa(s)'));
    caja.appendChild(lin);
    var campos = el('div', 'campos'), vlan = null, rol = null, uni = null, dias = null, lim = null, redEx = null, vlanEx = null, rolEx = null, maxEx = null;
    if (p.id === 'estudiante') {
      var vl = Object.keys(niveles).map(function(n){ return n + ' → ' + niveles[n].vlan; }).join(' · ');
      var f1 = el('div', 'fijo', 'VLAN según el nivel: ' + vl);
      var f2 = el('div', 'fijo', 'Rol en Mist según el curso (p. ej. 2doBGUHonestos)');
      caja.appendChild(f1); caja.appendChild(f2);
    } else {
      vlan = campoNum('VLAN', p.vlan, 1, 4094); rol = campoTexto('Rol en Mist', p.rolMist, p.nombre);
      campos.appendChild(vlan.label); campos.appendChild(rol.label);
    }
    var max = campoNum('Equipos por clave', p.maxDispositivos, 1, 10); campos.appendChild(max.label);
    if (p.id === 'invitado') { dias = campoNum('Días máximos', p.diasMax, 1, 30); campos.appendChild(dias.label); }
    else { lim = campoNum('Claves nuevas por trimestre', p.limiteClaves, 1, 20); campos.appendChild(lim.label); }
    caja.appendChild(campos);
    if (['profesor', 'directivo', 'administrativo'].indexOf(p.id) >= 0) {
      var lu = el('label', null, 'Unidades organizativas de Google (una por línea; incluye sus subunidades)');
      uni = el('textarea'); uni.value = p.unidades.join(String.fromCharCode(10)); uni.placeholder = '/Docentes';
      lu.appendChild(uni); caja.appendChild(lu);
      var ex = p.extra || {};
      var tEx = el('div', 'fijo', 'Red adicional (segunda clave, p. ej. el celular de asistencia). Déjala vacía si este rol no la usa.');
      caja.appendChild(tEx);
      var camposEx = el('div', 'campos');
      var redEx = campoTexto('Red (SSID)', ex.red, 'LEV_MOVIL'); redEx.input.maxLength = 32;
      var vlanEx = campoNum('VLAN', ex.vlan, 1, 4094);
      var rolEx = campoTexto('Rol en Mist', ex.rolMist, 'Asistencia');
      var maxEx = campoNum('Equipos', ex.maxDispositivos || 1, 1, 10);
      [redEx, vlanEx, rolEx, maxEx].forEach(function(x){ camposEx.appendChild(x.label); });
      caja.appendChild(camposEx);
    }
    var acc = el('div', 'acciones-ficha'), guardar = el('button', 'primario', 'Guardar'); guardar.type = 'button';
    acc.appendChild(guardar);
    var prog = el('span', 'progreso');
    guardar.addEventListener('click', function(){
      guardar.disabled = true;
      pedir('POST', '/admin/api/perfiles', {
        id: p.id, habilitado: chk.checked, vlan: vlan ? vlan.input.value : null, rolMist: rol ? rol.input.value : null,
        unidades: uni ? uni.value : '', maxDispositivos: Number(max.input.value),
        limiteClaves: lim ? Number(lim.input.value) : null, diasMax: dias ? Number(dias.input.value) : null,
        redExtra: redEx ? redEx.input.value : null, vlanExtra: vlanEx ? vlanEx.input.value : null,
        rolExtra: rolEx ? rolEx.input.value : null, maxExtra: maxEx ? Number(maxEx.input.value) : null
      }).then(function(){
        limpiarError(); cargarRoles(); cargarInvitados().catch(function(){});
      }).catch(function(e){ guardar.disabled = false; mostrarError(e.message); });
    });
    if (p.id !== 'invitado' && p.clavesActivas > 0) {
      var aplicar = el('button', null, 'Aplicar a las claves activas'); aplicar.type = 'button';
      aplicar.addEventListener('click', function(){
        var que = p.id === 'estudiante' ? 'el límite de equipos' : 'el límite de equipos, la VLAN y el rol';
        if (!window.confirm('Se cambiará en Mist ' + que + ' de las ' + p.clavesActivas + ' claves activas de ' + p.nombre + ', con los valores guardados. ¿Continuar?')) return;
        aplicar.disabled = true;
        var hechas = 0, errores = [];
        function paso(desde){
          pedir('POST', '/admin/api/perfiles/aplicar', { id: p.id, desde: desde }).then(function(r){
            hechas += r.procesadas; errores = errores.concat(r.errores);
            prog.textContent = 'Actualizadas ' + hechas + ' de ' + r.total + (errores.length ? ' · ' + errores.length + ' con error' : '');
            if (r.siguiente) paso(r.siguiente);
            else { aplicar.disabled = false; prog.textContent += ' · listo'; if (errores.length) mostrarError('No se pudo actualizar: ' + errores.slice(0, 5).map(function(x){ return x.correo + ' (' + x.error + ')'; }).join('; ')); }
          }).catch(function(e){ aplicar.disabled = false; mostrarError(e.message); });
        }
        paso('');
      });
      acc.appendChild(aplicar);
    }
    acc.appendChild(prog);
    caja.appendChild(acc);
    if (p.actualizado) caja.appendChild(el('span', 'vacio', 'Cambiado el ' + fechaIso(p.actualizado) + (p.actor ? ' por ' + p.actor : '')));
    return caja;
  }
  function cargarRoles(){
    return pedir('GET', '/admin/api/perfiles').then(function(r){
      var cont = $('roles'); cont.textContent = '';
      r.perfiles.forEach(function(p){ cont.appendChild(tarjetaRol(p, r.niveles)); });
      $('googleEstado').textContent = r.google.configurado
        ? 'Conectado con la cuenta de servicio ' + r.google.cuenta + ', consultando como ' + r.google.admin + '.'
        : 'Sin configurar: faltan GOOGLE_SA_EMAIL, GOOGLE_SA_KEY y GOOGLE_ADMIN en Cloudflare. Sin esto, solo los estudiantes del listado pueden generar clave.';
    });
  }
  $('verUnidades').addEventListener('click', function(){
    var b = this; b.disabled = true;
    pedir('GET', '/admin/api/google/unidades').then(function(lista){
      limpiarError(); var ul = $('unidades'); ul.textContent = '';
      lista.forEach(function(u){ ul.appendChild(el('li', 'chip', u)); });
    }).catch(function(e){ mostrarError(e.message); }).then(function(){ b.disabled = false; });
  });
  $('probarGoogle').addEventListener('submit', function(ev){
    ev.preventDefault();
    var correoG = this.elements.correo.value;
    $('googleResultado').textContent = 'Consultando…';
    pedir('GET', '/admin/api/google/usuario?correo=' + encodeURIComponent(correoG)).then(function(d){
      limpiarError();
      $('googleResultado').textContent = d.estado === 'activo'
        ? (d.nombre || d.correo) + ' · unidad ' + d.unidad + ' · rol: ' + d.perfil
        : d.correo + ' · cuenta ' + d.estado;
    }).catch(function(e){ $('googleResultado').textContent = ''; mostrarError(e.message); });
  });
  cargarRoles().catch(function(e){ mostrarError(e.message); });
  cargarInvitados().catch(function(e){ mostrarError(e.message); });

  // ---------- Mensajes y aviso ----------
  var verAtendidos = false;
  var ESTADO_MSG = { pendiente: ['Pendiente', ''], aprobada: ['Aprobada', 'ok'], resuelta: ['Resuelta', 'ok'], rechazada: ['No aprobada', 'mal'] };
  function cargarMensajes(){
    return pedir('GET', '/admin/api/solicitudes?estado=' + (verAtendidos ? 'todas' : 'pendiente')).then(function(lista){
      var pend = lista.filter(function(m){ return m.estado === 'pendiente'; }).length;
      $('numPendientes').textContent = String(pend);
      $('numPendientes').className = 'chip' + (pend ? ' mal' : ' ok');
      var cont = $('mensajes'); cont.textContent = '';
      if (!lista.length) { cont.appendChild(el('p', 'vacio', verAtendidos ? 'No hay mensajes.' : 'No hay mensajes pendientes.')); return; }
      lista.forEach(function(m){
        var caja = el('div', 'mensaje'), cab = el('div', 'cab'), izq = el('span');
        izq.appendChild(el('b', null, m.nombre));
        izq.appendChild(document.createTextNode(' · ' + (m.curso || m.correo)));
        var est = ESTADO_MSG[m.estado] || [m.estado, ''];
        var der = el('span', 'vacio', m.temaTexto + ' · ' + fechaIso(m.cuando) + ' ');
        der.appendChild(el('span', 'chip ' + est[1], est[0]));
        cab.appendChild(izq); cab.appendChild(der); caja.appendChild(cab);
        caja.appendChild(el('p', null, m.mensaje || ''));
        if (m.estado !== 'pendiente') {
          if (m.respuesta) caja.appendChild(el('p', 'vacio', 'Respuesta: ' + m.respuesta));
          caja.appendChild(el('p', 'vacio', 'Atendida por ' + (m.atendidaPor || 'TI') + ' el ' + fechaIso(m.atendida)));
        } else {
          var ta = el('textarea'); ta.rows = 2; ta.maxLength = 500; ta.placeholder = 'Respuesta para el estudiante (la verá en el portal)';
          ta.setAttribute('aria-label', 'Respuesta para ' + m.nombre);
          caja.appendChild(ta);
          var acc = el('div', 'acciones-ficha');
          var atender = function(estado){
            return function(){
              var b = this; b.disabled = true;
              pedir('POST', '/admin/api/solicitudes', { id: m.id, estado: estado, respuesta: ta.value }).then(function(r){
                limpiarError(); cargarMensajes();
                if (fichaActual === m.correo) abrirFicha(m.correo);
              }).catch(function(e){ b.disabled = false; mostrarError(e.message); });
            };
          };
          var b1 = el('button', 'primario', m.tema === 'extra' ? 'Aprobar y dar 1 clave extra' : 'Marcar como resuelta');
          b1.type = 'button'; b1.addEventListener('click', atender(m.tema === 'extra' ? 'aprobada' : 'resuelta'));
          var b2 = el('button', 'peligro', 'No aprobar'); b2.type = 'button'; b2.addEventListener('click', atender('rechazada'));
          var b3 = el('button', null, 'Ver ficha'); b3.type = 'button';
          b3.addEventListener('click', function(){ abrirFicha(m.correo); });
          acc.appendChild(b1); if (m.tema === 'extra') acc.appendChild(b2); acc.appendChild(b3);
          caja.appendChild(acc);
        }
        cont.appendChild(caja);
      });
    });
  }
  $('verMensajes').addEventListener('click', function(){
    verAtendidos = !verAtendidos;
    this.textContent = verAtendidos ? 'Ver solo los pendientes' : 'Ver también los atendidos';
    cargarMensajes().catch(function(e){ mostrarError(e.message); });
  });
  function guardarAviso(texto){
    pedir('POST', '/admin/api/aviso', { texto: texto }).then(function(r){
      limpiarError();
      $('avisoTexto').value = r.valor || '';
      $('avisoEstado').textContent = r.valor ? 'Aviso publicado en el portal.' : 'Sin aviso.';
    }).catch(function(e){ mostrarError(e.message); });
  }
  $('guardarAviso').addEventListener('click', function(){ guardarAviso($('avisoTexto').value); });
  $('quitarAviso').addEventListener('click', function(){ guardarAviso(''); });
  pedir('GET', '/admin/api/aviso').then(function(r){
    $('avisoTexto').value = r.valor || '';
    $('avisoEstado').textContent = r.valor ? 'Publicado el ' + fechaIso(r.cuando) + (r.actor ? ' por ' + r.actor : '') : 'Sin aviso.';
  }).catch(function(){});
  cargarMensajes().catch(function(e){ mostrarError(e.message); });

  cargarEstudiantes().catch(function(e){ mostrarError(e.message); });

  pedir('GET', '/admin/api/estado').then(function(s){
    $('quien').textContent = s.correo;
    $('ssid').textContent = s.ssid || '(sin configurar)';
    if (s.faltan && s.faltan.length) {
      estado.className = 'aviso';
      estado.textContent = 'Falta configurar en Cloudflare: ' + s.faltan.join(', ') + '. Revisa el README.';
      return;
    }
    return Promise.all([cargarClaves(), cargarClientes()]);
  }).catch(function(e){ mostrarError(e.message); });
${JS_PERSONAS}
${JS_PERSONAL}
${JS_ESTADISTICAS}
})();
</script>
</body>
</html>`;
}
