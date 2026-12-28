// Cliente mínimo de la API de Juniper Mist.
//
// Variables y secretos:
//   MIST_API      servidor de la API (p. ej. https://api.ac2.mist.com, sin /api/v1)
//   MIST_TOKEN    (secreto) token de API de Mist
//   MIST_ORG_ID   ID de la organización
//   MIST_SITE_ID  ID del sitio (para ver los clientes conectados)
//   MIST_SSID     SSID donde se crean las claves de prueba.
//
// La herramienta solo ve y borra claves de ese SSID cuyo nombre empieza
// con "prueba-". Así se puede usar sobre una red Multi-PSK en producción
// sin listar ni tocar las claves reales de estudiantes y personal.

export const PREFIJO = 'prueba-';
const esDePrueba = (k, env) => k && k.ssid === env.MIST_SSID && String(k.name || '').startsWith(PREFIJO);

export class ErrorMist extends Error {
  constructor(mensaje, estado, detalle) {
    super(mensaje);
    this.estado = estado;
    this.detalle = detalle;
  }
}

export function faltantes(env) {
  return ['MIST_API', 'MIST_TOKEN', 'MIST_ORG_ID', 'MIST_SITE_ID', 'MIST_SSID'].filter(
    (v) => !String(env[v] || '').trim()
  );
}

async function llamar(env, metodo, ruta, cuerpo) {
  const base = String(env.MIST_API).replace(/\/$/, '');
  const r = await fetch(`${base}/api/v1${ruta}`, {
    method: metodo,
    headers: {
      Authorization: `Token ${env.MIST_TOKEN}`,
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo),
  });
  const texto = await r.text();
  let datos = null;
  try { datos = texto ? JSON.parse(texto) : null; } catch { datos = texto; }
  if (!r.ok) {
    const motivo = r.status === 401 || r.status === 403
      ? `Mist rechazó el token (código ${r.status}, ${metodo} ${ruta.split('?')[0].replace(/[0-9a-f-]{36}/g, '…')}): revisa MIST_TOKEN, sus permisos y que MIST_API sea la región correcta`
      : r.status === 404
        ? 'Mist no encontró el recurso (revisa MIST_API, MIST_ORG_ID o MIST_SITE_ID)'
        : `Mist respondió ${r.status}`;
    throw new ErrorMist(motivo, r.status, datos);
  }
  return datos;
}

// Las claves se manejan a nivel de SITIO: la organización de Mist la
// administra el proveedor, y una cuenta con permisos solo sobre el sitio
// no puede crear claves de organización.
const sitio = (env) => `/sites/${env.MIST_SITE_ID}`;

// Lee todas las páginas de un listado de Mist (máximo 1000 por página).
async function listarTodo(env, ruta) {
  const porPagina = 1000;
  const todo = [];
  for (let pagina = 1; pagina <= 20; pagina++) {
    const sep = ruta.includes('?') ? '&' : '?';
    const lote = await llamar(env, 'GET', `${ruta}${sep}limit=${porPagina}&page=${pagina}`);
    if (!Array.isArray(lote)) break;
    todo.push(...lote);
    if (lote.length < porPagina) break;
  }
  return todo;
}

export { esDePrueba };

// Claves del sitio. Por defecto solo las de prueba; con todas=true, todas
// las del sitio (para verlas, nunca para borrarlas).
export async function listarClaves(env, { todas = false } = {}) {
  const lista = await listarTodo(env, `${sitio(env)}/psks`);
  return todas ? lista : lista.filter((k) => esDePrueba(k, env));
}

export async function crearClave(env, datos) {
  return llamar(env, 'POST', `${sitio(env)}/psks`, { ...datos, ssid: datos.ssid || env.MIST_SSID });
}

// Cambia campos de una clave del portal (límite de equipos, VLAN, rol).
export async function actualizarClave(env, id, datos) {
  return llamar(env, 'PUT', `${sitio(env)}/psks/${encodeURIComponent(id)}`, datos);
}

export async function borrarClave(env, id) {
  // Comprueba primero que sea una clave de prueba.
  const clave = await llamar(env, 'GET', `${sitio(env)}/psks/${encodeURIComponent(id)}`);
  if (!esDePrueba(clave, env)) {
    throw new ErrorMist('Solo se pueden borrar claves de prueba creadas con esta herramienta', 403);
  }
  await llamar(env, 'DELETE', `${sitio(env)}/psks/${encodeURIComponent(id)}`);
  return clave;
}

// ---------- Claves del portal (una por estudiante) ----------
// El portal solo lee o borra claves cuyo ID guardó él mismo en D1.

export async function obtenerClave(env, id) {
  try {
    return await llamar(env, 'GET', `${sitio(env)}/psks/${encodeURIComponent(id)}`);
  } catch (e) {
    if (e instanceof ErrorMist && e.estado === 404) return null;
    throw e;
  }
}

// Devuelve true si la borró o si ya no existía.
export async function borrarClavePortal(env, id) {
  try {
    await llamar(env, 'DELETE', `${sitio(env)}/psks/${encodeURIComponent(id)}`);
  } catch (e) {
    if (!(e instanceof ErrorMist && e.estado === 404)) throw e;
  }
  return true;
}

// Todos los clientes inalámbricos conectados ahora en el sitio.
export async function listarTodosClientes(env) {
  return listarTodo(env, `${sitio(env)}/stats/clients`);
}

// Solo los clientes conectados con alguna de las claves de prueba.
export async function listarClientes(env, idsPrueba) {
  const todos = await listarTodosClientes(env);
  return todos.filter((c) => c.ssid === env.MIST_SSID && c.psk_id && idsPrueba.has(c.psk_id));
}

// Access points del sitio: MAC → nombre (para mostrar «AP_BACHI_P2_02»).
export async function nombresDeAps(env) {
  const aps = await listarTodo(env, `${sitio(env)}/stats/devices?type=ap`);
  const nombres = {};
  for (const ap of aps) if (ap && ap.mac) nombres[String(ap.mac).toLowerCase()] = ap.name || ap.mac;
  return nombres;
}
