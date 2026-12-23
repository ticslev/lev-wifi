// Página pública /invitado: el visitante pide acceso a la red, TI lo aprueba
// en la consola y aquí mismo el invitado ve su clave y el código QR.
// El enlace privado (#t=…) va en el fragmento de la URL: no llega a los registros del servidor.

import { ESTILOS, LAPTOP_WIFI, icono } from './portal.js';

const SCRIPT = `
(function(){
  var $ = function(id){ return document.getElementById(id); };
  var GUARDADO = 'lev-wifi-invitado';
  var token = null, temporizador = null, config = null;
  var ESTADOS = {
    pendiente: ['En revisión', 'pend', 'Tu pedido está en revisión', 'El área de TI lo revisará pronto. Deja esta página abierta o guarda el enlace: aquí aparecerá tu clave.'],
    aprobada: ['Aprobado', 'ok', '¡Listo! Ya puedes conectarte', 'Escanea el código con la cámara de tu equipo o escribe la clave en la red WiFi.'],
    rechazada: ['No aprobado', 'mal', 'Tu pedido no fue aprobado', 'Si necesitas la red, acércate al área de TI.'],
    vencida: ['Terminado', 'mal', 'Tu acceso terminó', 'Si necesitas más días, haz un pedido nuevo.'],
    revocada: ['Retirado', 'mal', 'Tu acceso fue retirado', 'Si crees que es un error, acércate al área de TI.'],
    caducada: ['Caducado', 'mal', 'Tu pedido caducó', 'No se respondió a tiempo. Puedes hacer un pedido nuevo.']
  };

  function el(tag, clase, texto){ var e = document.createElement(tag); if (clase) e.className = clase; if (texto != null) e.textContent = String(texto); return e; }
  function ver(id, si){ $(id).classList.toggle('oculto', !si); }
  var tToast = null;
  function avisar(texto, tipo){
    var t = $('toast'); t.textContent = texto; t.className = 'toast ' + (tipo || 'error');
    clearTimeout(tToast); tToast = setTimeout(function(){ t.className = 'toast oculto'; }, tipo === 'ok' ? 4000 : 7000);
  }
  function fecha(iso){
    return new Date(iso).toLocaleString('es-EC', { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
  }
  function guardar(t){ try { if (t) localStorage.setItem(GUARDADO, t); else localStorage.removeItem(GUARDADO); } catch (e) {} }
  function leerGuardado(){ try { return localStorage.getItem(GUARDADO); } catch (e) { return null; } }
  function pedir(metodo, ruta, cuerpo){
    var op = { method: metodo, headers: { 'X-Lev-Wifi': '1' } };
    if (cuerpo) { op.headers['Content-Type'] = 'application/json'; op.body = JSON.stringify(cuerpo); }
    return fetch(ruta, op).then(function(r){
      return r.json().catch(function(){ return {}; }).then(function(d){
        if (!r.ok) { var e = new Error(d.error || ('Error ' + r.status)); e.estado = r.status; throw e; }
        return d;
      });
    });
  }
  function copiar(texto, boton, etiqueta){
    var listo = function(){ boton.textContent = 'Copiado'; setTimeout(function(){ boton.textContent = etiqueta; }, 2000); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(texto).then(listo, function(){});
  }

  function mostrarFormulario(){
    clearTimeout(temporizador);
    ver('estado', false);
    var abierto = config && config.habilitado;
    ver('formulario', abierto); ver('cerrado', !abierto);
  }

  function pintarEstado(d){
    var e = ESTADOS[d.estado] || ESTADOS.pendiente;
    ver('formulario', false); ver('cerrado', false); ver('estado', true);
    $('estChip').textContent = e[0]; $('estChip').className = 'chip ' + e[1];
    $('estTitulo').textContent = e[2];
    $('estTexto').textContent = e[3];
    $('estNombre').textContent = d.nombre;
    ver('estRespuesta', !!d.respuesta);
    $('estRespuesta').textContent = d.respuesta ? 'TI: ' + d.respuesta : '';
    var conClave = d.estado === 'aprobada' && d.clave;
    ver('estClave', !!conClave);
    if (conClave) {
      $('estQr').src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(d.qr);
      $('estRed').textContent = d.red;
      $('estFrase').textContent = d.clave;
      $('estVence').textContent = 'Válida hasta el ' + fecha(d.vence) + ' · Sirve para ' + d.maxDispositivos + (d.maxDispositivos === 1 ? ' equipo' : ' equipos') + ' a la vez';
    }
    ver('estEnlaceCaja', d.estado === 'pendiente' || d.estado === 'aprobada');
    ver('otroPedido', ['rechazada', 'vencida', 'revocada', 'caducada'].indexOf(d.estado) >= 0);
    clearTimeout(temporizador);
    if (d.estado === 'pendiente') temporizador = setTimeout(consultar, 30000);
  }

  function consultar(){
    pedir('POST', '/api/invitado/estado', { t: token }).then(pintarEstado).catch(function(e){
      if (e.estado === 404) { guardar(null); token = null; history.replaceState(null, '', '/invitado'); mostrarFormulario(); avisar(e.message); }
      else { avisar('No se pudo consultar tu pedido. Revisa tu conexión.'); temporizador = setTimeout(consultar, 30000); }
    });
  }

  function enlace(){ return location.origin + '/invitado#t=' + token; }

  $('estCopiarEnlace').addEventListener('click', function(){ copiar(enlace(), this, 'Copiar enlace'); });
  $('estCopiarClave').addEventListener('click', function(){ copiar($('estFrase').textContent, this, 'Copiar clave'); });
  $('otroPedido').addEventListener('click', function(){ guardar(null); token = null; history.replaceState(null, '', '/invitado'); mostrarFormulario(); });
  $('acepta').addEventListener('change', function(){ $('enviar').disabled = !this.checked; });

  $('pedido').addEventListener('submit', function(ev){
    ev.preventDefault();
    var b = $('enviar'); b.disabled = true;
    pedir('POST', '/api/invitado', {
      nombre: $('nombre').value, correo: $('correo').value, telefono: $('telefono').value,
      procedencia: $('procedencia').value, motivo: $('motivo').value, dias: Number($('dias').value), acepta: $('acepta').checked
    }).then(function(r){
      token = r.token; guardar(token);
      history.replaceState(null, '', '/invitado#t=' + token);
      avisar('Pedido enviado. Guarda el enlace de esta página.', 'ok');
      consultar();
    }).catch(function(e){ avisar(e.message); b.disabled = !$('acepta').checked; });
  });

  var m = /[#&]t=([A-Za-z0-9_-]+)/.exec(location.hash);
  token = m ? m[1] : leerGuardado();
  if (token && !m) history.replaceState(null, '', '/invitado#t=' + token);
  if (token) guardar(token);

  pedir('GET', '/api/invitado/config').then(function(c){
    config = c;
    var sel = $('dias'); sel.textContent = '';
    for (var i = 1; i <= c.diasMax; i++) { var o = el('option', null, i + (i === 1 ? ' día' : ' días')); o.value = String(i); sel.appendChild(o); }
    var redes = document.querySelectorAll('.t-red');
    for (var j = 0; j < redes.length; j++) redes[j].textContent = c.red;
    if (token) consultar(); else mostrarFormulario();
  }).catch(function(){ config = { habilitado: false }; if (token) consultar(); else mostrarFormulario(); });
})();
`;

export function paginaInvitado(nonce) {
  return `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<meta name="theme-color" content="#2a1454">
<title>WiFi del Lev · Invitados</title>
<link rel="icon" href="/img/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/favicon.ico" sizes="32x32">
<link rel="apple-touch-icon" href="/img/apple-touch-icon.png">
<link rel="preload" href="/fuentes/sora.woff2" as="font" type="font/woff2" crossorigin>
<style nonce="${nonce}">${ESTILOS}
.invitado-qr{display:flex;gap:16px;align-items:center}
.invitado-qr .qr{width:148px;height:148px}
.enlace-caja{display:flex;flex-direction:column;gap:8px;padding:12px;border-radius:12px;background:var(--lavanda);font-size:13px;color:var(--texto)}
</style>
</head>
<body>
<div class="app">
<div id="toast" class="toast oculto" role="status" aria-live="polite"></div>
<section class="dividida" aria-labelledby="titulo-invitado">
<div class="hero">
<div class="hero-top">
<div class="marca"><img src="/img/logo-lev.png" alt="Unidad Educativa Lev Vygotsky"><div><small>Unidad Educativa</small><span>Lev Vygotsky</span></div></div>
<span class="pildora">${icono('wifi')}Red <span class="t-red">LEV</span></span>
</div>
<h1 id="titulo-invitado">WiFi para invitados</h1>
<p>Llena tus datos. El área de TI revisa tu pedido y aquí mismo recibes tu clave.</p>
${LAPTOP_WIFI}
</div>
<div class="hoja">

<form id="pedido" novalidate>
<div id="formulario" class="pila oculto">
<h2>Pide tu acceso</h2>
<label class="campo">Nombre completo<input id="nombre" autocomplete="name" maxlength="80" required></label>
<label class="campo">Correo<input id="correo" type="email" autocomplete="email" maxlength="120" required></label>
<div class="dos-campos">
<label class="campo">Teléfono <small>(opcional)</small><input id="telefono" type="tel" autocomplete="tel" maxlength="20"></label>
<label class="campo">Días que la necesitas<select id="dias"></select></label>
</div>
<label class="campo">Institución o empresa <small>(opcional)</small><input id="procedencia" autocomplete="organization" maxlength="80"></label>
<label class="campo">¿A quién visitas o para qué la necesitas?<textarea id="motivo" maxlength="300" placeholder="Ej.: charla para 3ro BGU con la profesora Andrade"></textarea></label>
<label class="acepto"><input id="acepta" type="checkbox"><span>Leí y acepto la <a href="/#politica" target="_blank" rel="noopener">política de uso de la red</a> del Lev.</span></label>
<button id="enviar" class="boton" type="submit" disabled>Enviar pedido</button>
<p class="visitante">¿Eres del colegio? <a href="/">Entra con tu cuenta</a></p>
</div>
</form>

<div id="cerrado" class="tarjeta oculto">
<h2>Acceso para invitados no disponible</h2>
<p class="suave">En este momento no se reciben pedidos de invitados. Acércate al área de TI del colegio.</p>
<a class="boton claro" href="/">Soy del colegio</a>
</div>

<div id="estado" class="pila oculto">
<div class="tarjeta">
<span id="estChip" class="chip pend">En revisión</span>
<h2 id="estTitulo"></h2>
<p class="suave">Pedido de <b id="estNombre"></b></p>
<p id="estTexto" class="suave"></p>
<p id="estRespuesta" class="respuesta oculto"></p>
<div id="estClave" class="pila oculto">
<div class="invitado-qr">
<img id="estQr" class="qr" alt="Código QR para conectarse a la red" width="148" height="148">
<div class="red"><span class="suave">Red WiFi</span><strong id="estRed">LEV</strong></div>
</div>
<div class="frase-caja"><span class="suave">Tu clave</span><span id="estFrase" class="frase"></span></div>
<button id="estCopiarClave" class="boton" type="button">Copiar clave</button>
<p id="estVence" class="suave"></p>
</div>
</div>
<div id="estEnlaceCaja" class="enlace-caja oculto">
<b>Guarda este enlace</b>
<span>Es tu acceso privado a este pedido. No lo compartas.</span>
<button id="estCopiarEnlace" class="boton claro" type="button">Copiar enlace</button>
</div>
<button id="otroPedido" class="boton claro oculto" type="button">Hacer un pedido nuevo</button>
</div>

</div>
</section>
</div>
<script nonce="${nonce}">${SCRIPT}</script>
</body>
</html>`;
}
