// Personas y roles asignados a mano.
//
// Consola:
//   GET    /admin/api/personas                 todas las personas con rol, curso, VLAN, rol de Mist y clave
//   POST   /admin/api/asignaciones             registra o cambia el rol (y curso) de una persona
//   DELETE /admin/api/asignaciones?correo=     quita la asignación (vuelve al listado o a Google)
//   GET    /admin/api/pedidos-acceso?estado=   pedidos de acceso desde el portal
//   POST   /admin/api/pedidos-acceso           aprobar (con rol y curso) o rechazar
// Portal:
//   POST   /api/pedir-acceso                   una cuenta sin rol pide el suyo
//
// La asignación manual manda sobre el listado de estudiantes y sobre la
// unidad de Google, y no la borra la importación del listado.

import { uno, todos, ejecutar, registrarEvento } from './db.js';
import { leerPerfiles, perfilPorUnidad, perfilListo } from './perfiles.js';
import { NIVELES, reglaDe, rolMist, etiquetaCurso, normalizarNivel } from './reglas.js';
import { nombreBonito } from './claves.js';
import { json, error } from './util.js';

export const ROLES_ASIGNABLES = ['estudiante', 'profesor', 'directivo', 'administrativo'];

function dominio(env) {
  return (env.DOMINIO || 'lev.edu.ec').toLowerCase();
}

function limpio(v, max) {
  return String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, max);
}

// Niveles habilitados y paralelos conocidos (del listado y de las asignaciones),
// para los formularios.
export async function opcionesCurso(env) {
  const filas = await todos(
    env.DB,
    `SELECT nivel, paralelo FROM estudiantes
     UNION SELECT nivel, paralelo FROM asignaciones WHERE perfil = 'estudiante'`
  );
  const paralelos = {};
  for (const f of filas) {
    const n = normalizarNivel(f.nivel);
    if (!reglaDe(n) || !f.paralelo) continue;
    (paralelos[n] = paralelos[n] || new Set()).add(f.paralelo);
  }
  return Object.keys(NIVELES).map((n) => ({
    nivel: n,
    etiqueta: etiquetaCurso(n, '').replace(/ ·\s*$/, ''),
    vlan: NIVELES[n].vlan,
    paralelos: [...(paralelos[n] || [])].sort((a, b) => a.localeCompare(b, 'es')),
  }));
}

// Valida rol y curso. Devuelve { perfil, nivel, paralelo } o { error }.
function validar(perfiles, c) {
  const perfil = String((c && c.perfil) || '');
  if (!ROLES_ASIGNABLES.includes(perfil)) return { error: 'Elige un rol: estudiante, profesor, directivo o administrativo' };
  if (perfil !== 'estudiante') return { perfil, nivel: null, paralelo: null };
  const nivel = normalizarNivel(c.nivel || '');
  if (!reglaDe(nivel)) return { error: 'Elige un nivel habilitado (7mo EGB a 3ro BGU)' };
  const paralelo = limpio(c.paralelo, 40).toLocaleUpperCase('es');
  if (paralelo.length < 2) return { error: 'Escribe el paralelo' };
  return { perfil, nivel, paralelo };
}

function describir(perfiles, perfil, nivel, paralelo) {
  if (perfil === 'estudiante') {
    const regla = reglaDe(nivel);
    return { etiqueta: etiquetaCurso(nivel, paralelo), vlan: regla ? regla.vlan : null, rolMist: regla ? rolMist(nivel, paralelo) : null };
  }
  const p = perfiles[perfil];
  return { etiqueta: p ? p.nombre : perfil, vlan: p ? p.vlan : null, rolMist: p ? p.rolMist : null };
}

export async function guardarAsignacion(env, c, actor, origen = 'manual') {
  const perfiles = await leerPerfiles(env);
  const correo = limpio(c && c.correo, 120).toLowerCase();
  if (!correo.endsWith('@' + dominio(env)) || correo.length <= dominio(env).length + 1) return { error: `Escribe un correo @${dominio(env)}` };
  const v = validar(perfiles, c);
  if (v.error) return v;
  const nombre = limpio(c.nombre, 100) || null;
  await ejecutar(
    env.DB,
    `INSERT INTO asignaciones (correo, nombre, perfil, nivel, paralelo, origen, cuando, actor) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT (correo) DO UPDATE SET nombre = COALESCE(excluded.nombre, asignaciones.nombre), perfil = excluded.perfil,
       nivel = excluded.nivel, paralelo = excluded.paralelo, origen = excluded.origen, cuando = excluded.cuando, actor = excluded.actor`,
    correo, nombre, v.perfil, v.nivel, v.paralelo, origen, new Date().toISOString(), actor
  );
  const d = describir(perfiles, v.perfil, v.nivel, v.paralelo);
  await registrarEvento(env.DB, { correo, actor, accion: 'asignar-rol', detalle: { perfil: v.perfil, curso: d.etiqueta, vlan: d.vlan } });
  const activa = await uno(env.DB, 'SELECT perfil, rol FROM claves WHERE correo = ? AND revocada IS NULL AND red IS NULL LIMIT 1', correo);
  const aviso = activa && (activa.perfil !== v.perfil || (d.rolMist && activa.rol !== d.rolMist))
    ? ' Su clave actual se creó con otro rol o curso: genera una nueva desde su ficha para que Mist use el rol y la VLAN nuevos.'
    : '';
  return { ok: true, correo, mensaje: `${correo}: ${d.etiqueta}${d.vlan ? ' · VLAN ' + d.vlan : ''}.${aviso}` };
}

export async function apiAsignaciones(request, env, url, actor) {
  if (request.method === 'POST') {
    let c;
    try { c = await request.json(); } catch { return error('Datos inválidos'); }
    const r = await guardarAsignacion(env, c, actor);
    return r.error ? error(r.error) : json(r);
  }
  if (request.method === 'DELETE') {
    const correo = String(url.searchParams.get('correo') || '').toLowerCase();
    const f = await uno(env.DB, 'SELECT perfil FROM asignaciones WHERE correo = ?', correo);
    if (!f) return error('Esa persona no tiene un rol asignado a mano', 404);
    await ejecutar(env.DB, 'DELETE FROM asignaciones WHERE correo = ?', correo);
    await registrarEvento(env.DB, { correo, actor, accion: 'quitar-rol', detalle: { perfil: f.perfil } });
    return json({ ok: true, mensaje: 'Asignación quitada: ahora su rol sale del listado o de Google. Si ya no tiene ninguno, su clave se revoca sola.' });
  }
  return error('Método no permitido', 405);
}

// Todas las personas conocidas: listado, asignaciones y personal visto en Google.
export async function listarPersonas(env) {
  const [perfiles, estudiantes, asignaciones, personal, activas, bloqueos, opciones, listadoPersonal, extras, equiposExtra] = await Promise.all([
    leerPerfiles(env),
    todos(env.DB, 'SELECT correo, nombre, nivel, paralelo FROM estudiantes'),
    todos(env.DB, 'SELECT correo, nombre, perfil, nivel, paralelo, origen, cuando, actor FROM asignaciones'),
    todos(env.DB, 'SELECT correo, nombre, unidad, estado FROM personal'),
    todos(env.DB, 'SELECT correo, perfil, rol, vlan, creada, equipos FROM claves WHERE revocada IS NULL AND red IS NULL'),
    todos(env.DB, 'SELECT correo FROM bloqueos'),
    opcionesCurso(env),
    todos(env.DB, 'SELECT correo, nombre, cargo, departamento, perfil, mac, asistencia FROM personal_listado'),
    todos(env.DB, 'SELECT id, correo FROM claves WHERE revocada IS NULL AND red IS NOT NULL'),
    todos(env.DB, `SELECT d.correo, d.mac FROM dispositivos AS d JOIN claves AS c ON c.id = d.clave_id
                    WHERE c.revocada IS NULL AND c.red IS NOT NULL`),
  ]);
  const mapa = new Map();
  for (const p of personal) {
    const perfil = p.estado === 'activo' ? perfilPorUnidad(perfiles, p.unidad) : null;
    mapa.set(p.correo, { correo: p.correo, nombre: p.nombre || p.correo, perfil: perfil ? perfil.id : null, nivel: null, paralelo: null, origen: 'google', detalleOrigen: p.estado === 'activo' ? p.unidad : 'Cuenta ' + p.estado });
  }
  const datosPersonal = new Map(listadoPersonal.map((p) => [p.correo, p]));
  for (const p of listadoPersonal) {
    mapa.set(p.correo, { correo: p.correo, nombre: p.nombre, perfil: p.perfil, nivel: null, paralelo: null, origen: 'personal', detalleOrigen: p.cargo || null });
  }
  for (const e of estudiantes) {
    mapa.set(e.correo, { correo: e.correo, nombre: nombreBonito(e.nombre), perfil: 'estudiante', nivel: e.nivel, paralelo: e.paralelo, origen: 'listado', detalleOrigen: null });
  }
  for (const a of asignaciones) {
    const previo = mapa.get(a.correo);
    mapa.set(a.correo, {
      correo: a.correo,
      nombre: a.nombre || (previo && previo.nombre) || a.correo,
      perfil: a.perfil, nivel: a.nivel, paralelo: a.paralelo,
      origen: 'manual',
      detalleOrigen: `${a.origen === 'pedido' ? 'Pedido aprobado' : 'Asignado'} por ${a.actor || 'TI'}`,
    });
  }
  const claveDe = new Map(activas.map((k) => [k.correo, k]));
  const conExtra = new Set(extras.map((k) => k.correo));
  const macsExtra = new Map();
  for (const d of equiposExtra) (macsExtra.get(d.correo) || macsExtra.set(d.correo, new Set()).get(d.correo)).add(d.mac);
  const bloq = new Set(bloqueos.map((b) => b.correo));
  const lista = [...mapa.values()].map((p) => {
    const d = p.perfil ? describir(perfiles, p.perfil, p.nivel, p.paralelo) : { etiqueta: 'Sin rol', vlan: null, rolMist: null };
    const k = claveDe.get(p.correo);
    const habilitado = p.perfil === 'estudiante' ? !!reglaDe(p.nivel) && perfilListo(perfiles.estudiante) : perfilListo(perfiles[p.perfil]);
    const lp = datosPersonal.get(p.correo);
    let celular = null;
    if (conExtra.has(p.correo)) {
      const vistos = macsExtra.get(p.correo);
      celular = !vistos || !vistos.size ? 'sin-conexion' : lp && lp.mac ? (vistos.has(lp.mac) ? 'coincide' : 'distinto') : 'conectado';
    }
    return {
      ...p,
      departamento: lp ? lp.departamento : null,
      cargo: lp ? lp.cargo : null,
      asistencia: lp ? !!lp.asistencia : null,
      claveExtra: conExtra.has(p.correo),
      celular,
      perfilNombre: p.perfil ? perfiles[p.perfil].nombre : 'Sin rol',
      curso: p.perfil === 'estudiante' ? d.etiqueta : null,
      vlan: d.vlan,
      rolMist: d.rolMist,
      habilitado,
      clave: bloq.has(p.correo) ? 'bloqueada' : k ? 'activa' : 'sin-clave',
      claveDistinta: !!(k && d.rolMist && k.rol !== d.rolMist),
    };
  }).sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
  const pendientes = await uno(env.DB, "SELECT COUNT(*) AS n FROM pedidos_acceso WHERE estado = 'pendiente'");
  const resumenPerfiles = Object.fromEntries(Object.values(perfiles).map((p) => [p.id, {
    nombre: p.nombre, vlan: p.id === 'estudiante' ? '94–98' : p.vlan, habilitado: perfilListo(p), extra: p.extra,
  }]));
  return json({ personas: lista, opciones, perfiles: resumenPerfiles, pedidosPendientes: pendientes ? pendientes.n : 0 });
}

// ---------- Pedidos de acceso ----------

export async function ultimoPedido(env, correo) {
  const f = await uno(
    env.DB,
    'SELECT id, perfil, nivel, paralelo, cuando, estado, respuesta FROM pedidos_acceso WHERE correo = ? ORDER BY cuando DESC LIMIT 1',
    correo
  );
  if (!f) return null;
  const perfiles = await leerPerfiles(env);
  return { ...f, rol: perfiles[f.perfil] ? perfiles[f.perfil].nombre : f.perfil, curso: f.perfil === 'estudiante' ? etiquetaCurso(f.nivel, f.paralelo) : null };
}

export async function apiPedirAcceso(request, env, sesion, s) {
  if (s.perfil) return error('Tu cuenta ya tiene un rol asignado.');
  let c;
  try { c = await request.json(); } catch { return error('Datos inválidos'); }
  const perfiles = await leerPerfiles(env);
  const v = validar(perfiles, c);
  if (v.error) return error(v.error);
  const previo = await ultimoPedido(env, sesion.correo);
  if (previo && previo.estado === 'pendiente') return error('Ya tienes un pedido en revisión. TI te responderá aquí.');
  const hoy = await uno(env.DB, "SELECT COUNT(*) AS n FROM pedidos_acceso WHERE correo = ? AND cuando >= ?", sesion.correo, new Date(Date.now() - 86400000).toISOString());
  if (hoy && hoy.n >= 3) return error('Ya enviaste varios pedidos hoy. Acércate al área de TI.', 429);
  const mensaje = limpio(c.mensaje, 300) || null;
  await ejecutar(
    env.DB,
    'INSERT INTO pedidos_acceso (correo, nombre, perfil, nivel, paralelo, mensaje, cuando) VALUES (?, ?, ?, ?, ?, ?, ?)',
    sesion.correo, sesion.nombre || null, v.perfil, v.nivel, v.paralelo, mensaje, new Date().toISOString()
  );
  await registrarEvento(env.DB, { correo: sesion.correo, actor: sesion.correo, accion: 'pedir-acceso', detalle: { perfil: v.perfil, nivel: v.nivel, paralelo: v.paralelo } });
  return json({ ok: true }, 201);
}

export async function listarPedidos(env, estado) {
  const perfiles = await leerPerfiles(env);
  const filas = await todos(
    env.DB,
    `SELECT id, correo, nombre, perfil, nivel, paralelo, mensaje, cuando, estado, respuesta, atendido, atendido_por
       FROM pedidos_acceso ${estado === 'todos' ? '' : "WHERE estado = 'pendiente'"}
      ORDER BY cuando ${estado === 'todos' ? 'DESC' : 'ASC'} LIMIT 100`
  );
  return json(filas.map((f) => ({
    ...f,
    rol: perfiles[f.perfil] ? perfiles[f.perfil].nombre : f.perfil,
    curso: f.perfil === 'estudiante' ? etiquetaCurso(f.nivel, f.paralelo) : null,
  })));
}

export async function atenderPedido(env, c, actor) {
  const id = Number(c && c.id);
  if (!Number.isInteger(id)) return error('Falta el pedido');
  const f = await uno(env.DB, 'SELECT * FROM pedidos_acceso WHERE id = ?', id);
  if (!f) return error('No existe ese pedido', 404);
  if (f.estado !== 'pendiente') return error('Ese pedido ya fue atendido');
  const respuesta = limpio(c.respuesta, 300) || null;
  const ahora = new Date().toISOString();
  if (c.accion === 'rechazar') {
    await ejecutar(env.DB, "UPDATE pedidos_acceso SET estado = 'rechazado', respuesta = ?, atendido = ?, atendido_por = ? WHERE id = ?", respuesta, ahora, actor, id);
    await registrarEvento(env.DB, { correo: f.correo, actor, accion: 'pedido-rechazado', detalle: { motivo: respuesta } });
    return json({ ok: true, mensaje: 'Pedido no aprobado.' });
  }
  if (c.accion !== 'aprobar') return error('Acción desconocida');
  const r = await guardarAsignacion(env, {
    correo: f.correo,
    nombre: f.nombre,
    perfil: c.perfil || f.perfil,
    nivel: c.nivel ?? f.nivel,
    paralelo: c.paralelo ?? f.paralelo,
  }, actor, 'pedido');
  if (r.error) return error(r.error);
  await ejecutar(env.DB, "UPDATE pedidos_acceso SET estado = 'aprobado', respuesta = ?, atendido = ?, atendido_por = ? WHERE id = ?", respuesta, ahora, actor, id);
  return json({ ok: true, mensaje: 'Aprobado. ' + r.mensaje + ' Ya puede generar su clave en el portal.' });
}
