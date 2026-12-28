// lev-wifi · Portal de registro a la red WiFi de la Unidad Educativa Lev Vygotsky.
//
//   /                 portal (estudiantes y personal, entran con Google @lev.edu.ec)
//   /invitado         pedido de acceso para invitados (aprobación de TI)
//   /auth/…           inicio y cierre de sesión con Google
//   /api/yo           datos del estudiante y su clave
//   /api/mi-clave     genera su clave en Mist (rol y VLAN según su curso)
//   /admin            consola de administración (Cloudflare Access)
//   /admin/api/…      API de la consola

import { verificarAcceso } from './acceso.js';
import { ErrorMist } from './mist.js';
import { ErrorGoogle } from './google.js';
import { apiConfigInvitado, apiPedirInvitado, apiEstadoInvitado } from './invitados.js';
import { paginaInvitado } from './pagina-invitado.js';
import { paginaAdmin } from './pagina.js';
import { paginaPortal } from './portal.js';
import { apiAdmin } from './admin.js';
import { apiYo, apiMiClave, apiAceptar, apiQr, apiMisEquipos, apiSolicitudes, apiPedirAccesoPortal } from './estudiante.js';
import { iniciar, volverDeGoogle, salir, sesionActual } from './auth.js';
import { asegurarEsquema } from './db.js';
import { tareaProgramada } from './sincronizar.js';
import { CABECERAS_BASE, json, error, html, nonceNuevo, redirigir } from './util.js';

function textoPlano(texto, estado) {
  return new Response(texto, { status: estado, headers: { ...CABECERAS_BASE, 'Content-Type': 'text/plain; charset=utf-8' } });
}

function manejarError(e) {
  if (e instanceof ErrorMist) {
    console.error('Mist', e.estado, e.message, JSON.stringify(e.detalle));
    return error(e.message, e.estado === 403 ? 403 : 502, e.detalle);
  }
  if (e instanceof ErrorGoogle) {
    console.error('Google', e.message);
    return error(e.message, 502);
  }
  console.error(e);
  return error('Error inesperado. Inténtalo otra vez o avisa al área de TI.', 500);
}

async function consola(request, env, url) {
  let correo;
  try {
    correo = await verificarAcceso(request, env);
  } catch (e) {
    return textoPlano(`Acceso denegado: ${e.message}`, 403);
  }
  if (url.pathname === '/admin') return redirigir('/admin/');
  if (url.pathname === '/admin/' && request.method === 'GET') {
    const nonce = nonceNuevo();
    return html(paginaAdmin(nonce), nonce);
  }
  if (url.pathname.startsWith('/admin/api/')) {
    try {
      return await apiAdmin(request, env, url, correo);
    } catch (e) {
      return manejarError(e);
    }
  }
  return textoPlano('No encontrado', 404);
}

async function portal(request, env, url) {
  const ruta = url.pathname;

  if (ruta === '/' && request.method === 'GET') {
    const nonce = nonceNuevo();
    return html(paginaPortal(nonce), nonce);
  }
  if ((ruta === '/invitado' || ruta === '/invitado/') && request.method === 'GET') {
    const nonce = nonceNuevo();
    return html(paginaInvitado(nonce), nonce);
  }
  if (ruta === '/auth/login') return iniciar(request, env);
  if (ruta === '/auth/callback') return volverDeGoogle(request, env);
  if (ruta === '/auth/salir') return salir();

  // Invitados: sin sesión (formulario público con aprobación de TI).
  if (ruta.startsWith('/api/invitado')) {
    try {
      if (!env.DB) return error('El portal aún no está configurado. Avisa al área de TI.', 503);
      await asegurarEsquema(env.DB);
      if (request.method !== 'GET' && request.headers.get('X-Lev-Wifi') !== '1') return error('Pedido no permitido', 403);
      if (ruta === '/api/invitado/config' && request.method === 'GET') return await apiConfigInvitado(env);
      if (ruta === '/api/invitado' && request.method === 'POST') return await apiPedirInvitado(request, env);
      if (ruta === '/api/invitado/estado' && request.method === 'POST') return await apiEstadoInvitado(request, env);
      return error('No encontrado', 404);
    } catch (e) {
      return manejarError(e);
    }
  }

  if (ruta.startsWith('/api/')) {
    try {
      const sesion = await sesionActual(request, env);
      if (!sesion) {
        if (ruta === '/api/yo') return json({ sesion: false });
        return error('Inicia sesión con tu cuenta del colegio', 401);
      }
      if (!env.DB) return error('El portal aún no está configurado. Avisa al área de TI.', 503);
      await asegurarEsquema(env.DB);
      // Las operaciones que cambian algo exigen una cabecera propia (CSRF).
      if (request.method !== 'GET' && request.headers.get('X-Lev-Wifi') !== '1') return error('Pedido no permitido', 403);
      if (ruta === '/api/yo' && request.method === 'GET') return await apiYo(env, sesion);
      if (ruta === '/api/aceptar' && request.method === 'POST') return await apiAceptar(env, sesion);
      if (ruta === '/api/mi-clave' && request.method === 'POST') return await apiMiClave(request, env, sesion);
      if (ruta === '/api/mi-qr.svg' && request.method === 'GET') return await apiQr(env, sesion, url);
      if (ruta === '/api/mis-equipos' && request.method === 'GET') return await apiMisEquipos(env, sesion);
      if (ruta === '/api/solicitudes' && (request.method === 'GET' || request.method === 'POST')) return await apiSolicitudes(request, env, sesion);
      if (ruta === '/api/pedir-acceso' && request.method === 'POST') return await apiPedirAccesoPortal(request, env, sesion);
      return error('No encontrado', 404);
    } catch (e) {
      return manejarError(e);
    }
  }

  if (ruta === '/robots.txt') return textoPlano('User-agent: *\nDisallow: /\n', 200);

  // Fuente y logo (carpeta public/, servida por Workers Assets).
  if ((ruta.startsWith('/fuentes/') || ruta.startsWith('/img/') || ruta === '/favicon.ico') && env.ASSETS && request.method === 'GET') {
    const r = await env.ASSETS.fetch(request);
    if (r.ok) {
      const cabeceras = new Headers(r.headers);
      cabeceras.set('Cache-Control', 'public, max-age=604800');
      cabeceras.set('X-Content-Type-Options', 'nosniff');
      return new Response(r.body, { status: r.status, headers: cabeceras });
    }
  }
  return textoPlano('No encontrado', 404);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/admin' || url.pathname.startsWith('/admin/')) return consola(request, env, url);
    return portal(request, env, url);
  },
  // Cron Triggers (ver "triggers" en wrangler.jsonc).
  async scheduled(event, env, ctx) {
    ctx.waitUntil(tareaProgramada(event, env).catch((e) => console.error('Tarea programada', event.cron, e)));
  },
};

