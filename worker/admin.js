// API de la consola de administración (/admin/api/…), protegida con
// Cloudflare Access. Incluye la herramienta de prueba de claves y la
// importación del listado de estudiantes.

import { generarClave } from './clave.js';
import {
  faltantes, listarClaves, crearClave, borrarClave, listarClientes, listarTodosClientes, esDePrueba, obtenerClave,
} from './mist.js';
import { asegurarEsquema, todos, uno, ejecutar, registrarEvento } from './db.js';
import { TIPOS_EQUIPO, situacion, crearClaveEstudiante, revocarClave, revocarRetirados, nombreBonito } from './claves.js';
import { sincronizarEquipos } from './sincronizar.js';
import { normalizarNivel, reglaDe, rolMist, etiquetaCurso, NIVELES } from './reglas.js';
import { leerPerfiles, guardarPerfil, perfilPorUnidad, perfilListo, datosPersonal, PERSONAL } from './perfiles.js';
import { googleConfigurado, unidadesGoogle } from './google.js';
import { listarInvitados, atenderInvitado } from './invitados.js';
import { actualizarClave } from './mist.js';
import { estadoPersonal, importarPersonal } from './personal.js';
import { apiAsignaciones, listarPersonas, listarPedidos, atenderPedido } from './asignaciones.js';
import { estadisticasGenerales, estadisticasGrupo, estadisticasEquipos } from './estadisticas.js';
import { dominio } from './auth.js';
import { json, error } from './util.js';

function entero(valor, min, max) {
  const n = Number(valor);
  if (!Number.isInteger(n) || n < min || n > max) return null;
  return n;
}

// Resume un cliente de Mist con los campos útiles para la prueba.
function resumirCliente(c, nombresClave) {
  const pskId = c.psk_id || null;
  return {
    mac: c.mac || '',
    nombre: c.hostname || '',
    ip: c.ip || '',
    vlan: c.vlan_id ?? null,
    clave: pskId ? (nombresClave[pskId] || pskId) : (c.psk_name || ''),
    fabricante: c.manufacture || '',
    familia: c.family || '',
    modelo: c.model || '',
    so: c.os || '',
    ap: c.ap_mac || '',
    rssi: c.rssi ?? null,
    visto: c.last_seen ?? null,
  };
}

// ---------- Listado de estudiantes ----------

async function resumenEstudiantes(env) {
  await asegurarEsquema(env.DB);
  const grupos = await todos(
    env.DB,
    `SELECT e.nivel, e.paralelo, COUNT(*) AS total,
            SUM(CASE WHEN EXISTS (SELECT 1 FROM claves c WHERE c.correo = e.correo AND c.revocada IS NULL) THEN 1 ELSE 0 END) AS con_clave
       FROM estudiantes e GROUP BY e.nivel, e.paralelo`
  );
  const ultima = await uno(env.DB, 'SELECT MAX(importado) AS cuando FROM estudiantes');
  const cursos = grupos.map((g) => {
    const regla = reglaDe(g.nivel);
    return {
      nivel: g.nivel,
      paralelo: g.paralelo,
      curso: etiquetaCurso(g.nivel, g.paralelo),
      rol: regla ? rolMist(g.nivel, g.paralelo) : null,
      vlan: regla ? regla.vlan : null,
      total: g.total,
      conClave: g.con_clave || 0,
    };
  });
  const orden = (n) => {
    const m = normalizarNivel(n).match(/^(\d+)/);
    const base = m ? Number(m[1]) : -1;
    return normalizarNivel(n).endsWith('BGU') ? 100 + base : base;
  };
  cursos.sort((a, b) => orden(a.nivel) - orden(b.nivel) || a.paralelo.localeCompare(b.paralelo, 'es'));
  return {
    total: cursos.reduce((s, c) => s + c.total, 0),
    habilitados: cursos.filter((c) => c.vlan !== null).reduce((s, c) => s + c.total, 0),
    conClave: cursos.reduce((s, c) => s + c.conClave, 0),
    ultimaImportacion: ultima ? ultima.cuando : null,
    cursos,
  };
}

async function importarEstudiantes(env, cuerpo, actor) {
  await asegurarEsquema(env.DB);
  const filas = Array.isArray(cuerpo && cuerpo.filas) ? cuerpo.filas : null;
  if (!filas || filas.length === 0) return error('El archivo no tiene filas de estudiantes');
  if (filas.length > 5000) return error('Demasiadas filas (máximo 5000)');

  const dom = '@' + dominio(env);
  const aceptadas = new Map();
  const rechazadas = [];
  filas.forEach((f, i) => {
    const fila = Number.isInteger(f && f.fila) ? f.fila : i + 2;
    const correo = String((f && f.correo) || '').trim().toLowerCase();
    const nivel = String((f && f.nivel) || '').replace(/\s+/g, ' ').trim();
    const paralelo = String((f && f.paralelo) || '').replace(/\s+/g, ' ').trim();
    const nombre = String((f && f.nombre) || '').replace(/\s+/g, ' ').trim().slice(0, 120);
    let motivo = null;
    if (!correo) motivo = 'Sin correo';
    else if (!/^[^\s@]+@[^\s@]+$/.test(correo)) motivo = 'Correo no válido';
    else if (!correo.endsWith(dom)) motivo = `El correo no es ${dom}`;
    else if (!nivel || !paralelo) motivo = 'Falta el nivel o el paralelo';
    else if (aceptadas.has(correo)) motivo = 'Correo repetido';
    if (motivo) rechazadas.push({ fila, correo, motivo });
    else aceptadas.set(correo, { c: correo, n: nombre, v: nivel, p: paralelo });
  });
  if (aceptadas.size === 0) return json({ importados: 0, rechazadas }, 400);

  // Reemplaza el listado completo en dos sentencias (json_each), para no
  // pasar del límite de consultas por pedido de D1.
  const ahora = new Date().toISOString();
  await env.DB.batch([
    env.DB.prepare('DELETE FROM estudiantes'),
    env.DB.prepare(
      `INSERT INTO estudiantes (correo, nombre, nivel, paralelo, importado)
       SELECT json_extract(value, '$.c'), json_extract(value, '$.n'), json_extract(value, '$.v'),
              json_extract(value, '$.p'), ?2
         FROM json_each(?1)`
    ).bind(JSON.stringify([...aceptadas.values()]), ahora),
  ]);

  // Claves activas de estudiantes que ya no están en el listado.
  const huerfanas = await uno(
    env.DB,
    `SELECT COUNT(DISTINCT correo) AS n FROM claves
      WHERE revocada IS NULL AND correo NOT IN (SELECT correo FROM estudiantes)`
  );
  await registrarEvento(env.DB, {
    actor, accion: 'importar-listado',
    detalle: { importados: aceptadas.size, rechazadas: rechazadas.length },
  });
  return json({
    importados: aceptadas.size,
    rechazadas,
    fueraDelListadoConClave: huerfanas ? huerfanas.n : 0,
    resumen: await resumenEstudiantes(env),
  });
}

// ---------- Ficha del estudiante y acciones de TI ----------

function normalizar(t) {
  return String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

async function buscarEstudiantes(env, q) {
  await asegurarEsquema(env.DB);
  const texto = normalizar(q).trim();
  if (texto.length < 2) return json([]);
  const palabras = texto.split(/\s+/);
  // Los listados completos caben en pocas consultas; se filtra aquí para que
  // la búsqueda no dependa de tildes ni del orden de las palabras.
  const [estudiantes, personal, otros, perfiles] = await Promise.all([
    todos(env.DB, 'SELECT correo, nombre, nivel, paralelo FROM estudiantes'),
    todos(env.DB, 'SELECT correo, nombre, unidad, estado FROM personal'),
    todos(env.DB, 'SELECT correo, MAX(nombre_mist) AS nombre FROM claves WHERE correo NOT IN (SELECT correo FROM estudiantes) AND correo NOT IN (SELECT correo FROM personal) GROUP BY correo'),
    leerPerfiles(env),
  ]);
  const lista = [
    ...estudiantes.map((e) => ({
      correo: e.correo, nombre: nombreBonito(e.nombre), curso: etiquetaCurso(e.nivel, e.paralelo),
      habilitado: !!reglaDe(e.nivel) && perfilListo(perfiles.estudiante), heno: `${e.nombre} ${e.correo} ${e.nivel} ${e.paralelo} estudiante`,
    })),
    ...personal.map((p) => {
      const perfil = p.estado === 'activo' ? perfilPorUnidad(perfiles, p.unidad) : null;
      return {
        correo: p.correo, nombre: p.nombre || p.correo, curso: perfil ? perfil.nombre : (p.estado === 'activo' ? 'Sin perfil' : 'Cuenta ' + p.estado),
        habilitado: perfilListo(perfil), heno: `${p.nombre} ${p.correo} ${p.unidad} ${perfil ? perfil.nombre : ''}`,
      };
    }),
    ...otros.map((o) => ({ correo: o.correo, nombre: o.nombre || o.correo, curso: 'Sin perfil', habilitado: false, heno: `${o.nombre} ${o.correo}` })),
  ];
  const hallados = lista.filter((e) => palabras.every((p) => normalizar(e.heno).includes(p))).slice(0, 30);
  // Un correo completo del dominio que aún no se conoce: se ofrece abrir su
  // ficha, que lo consulta en Google.
  const correoQ = String(q).trim().toLowerCase();
  if (!hallados.length && correoQ.endsWith('@' + dominio(env)) && googleConfigurado(env)) {
    return json([{ correo: correoQ, nombre: correoQ, curso: 'Consultar en Google', habilitado: true, conClave: false, bloqueado: false }]);
  }
  if (hallados.length === 0) return json([]);
  const correos = JSON.stringify(hallados.map((e) => e.correo));
  const activas = await todos(
    env.DB,
    'SELECT correo, MAX(creada) AS creada FROM claves WHERE revocada IS NULL AND correo IN (SELECT value FROM json_each(?)) GROUP BY correo',
    correos
  );
  const bloqueados = await todos(env.DB, 'SELECT correo FROM bloqueos WHERE correo IN (SELECT value FROM json_each(?))', correos);
  const conClave = new Set(activas.map((a) => a.correo));
  const bloq = new Set(bloqueados.map((x) => x.correo));
  return json(hallados.map((e) => ({
    correo: e.correo,
    nombre: e.nombre,
    curso: e.curso,
    habilitado: e.habilitado,
    conClave: conClave.has(e.correo),
    bloqueado: bloq.has(e.correo),
  })));
}

async function ficha(env, correo, conFrase) {
  await asegurarEsquema(env.DB);
  let s = await situacion(env, correo);
  if (!s.origen && !s.nombreListado && !s.activa && !s.unidad && !s.estadoGoogle) {
    const alguna = await uno(env.DB, 'SELECT 1 AS si FROM claves WHERE correo = ? LIMIT 1', correo);
    if (!alguna && correo.endsWith('@' + dominio(env)) && googleConfigurado(env)) {
      await datosPersonal(env, correo, { forzar: true });
      s = await situacion(env, correo);
    }
    if (!alguna && !s.estadoGoogle) return error('Ese correo no está en el listado, no tiene claves y no se encontró en Google', 404);
  }
  const [claves, equipos, eventos] = await Promise.all([
    todos(env.DB, 'SELECT id, nombre_mist, rol, vlan, creada, motivo, revocada, motivo_revocacion, equipos, red FROM claves WHERE correo = ? ORDER BY creada DESC LIMIT 50', correo),
    todos(env.DB, 'SELECT mac, clave_id, nombre, fabricante, modelo, familia, so, ap, primera, ultima FROM dispositivos WHERE correo = ? ORDER BY ultima DESC LIMIT 50', correo),
    todos(env.DB, 'SELECT cuando, actor, accion, detalle FROM eventos WHERE correo = ? ORDER BY cuando DESC LIMIT 30', correo),
  ]);
  let frase = null;
  let fraseExtra = null;
  if (conFrase && s.activa) {
    const k = await obtenerClave(env, s.activa.id);
    frase = k ? k.passphrase || null : null;
  }
  if (conFrase && s.activaExtra) {
    const k = await obtenerClave(env, s.activaExtra.id);
    fraseExtra = k ? k.passphrase || null : null;
  }
  const hace20 = Date.now() - 20 * 60 * 1000;
  const extraHoy = await uno(env.DB, 'SELECT MAX(cuando) AS cuando FROM extras WHERE correo = ?', correo);
  return json({
    correo,
    nombre: s.nombre,
    nombreListado: s.nombreListado ? nombreBonito(s.nombreListado) : null,
    curso: s.etiqueta || null,
    perfil: s.perfil,
    origen: s.origen,
    nivel: s.nivel || null,
    paralelo: s.paralelo || null,
    asignacion: s.asignacion,
    esEstudiante: !!s.nombreListado,
    unidad: s.unidad,
    estadoGoogle: s.estadoGoogle,
    departamento: s.departamento,
    rol: s.rol || null,
    vlan: s.vlan ?? null,
    permitido: s.permitido,
    motivo: s.motivo || null,
    bloqueo: s.bloqueo || null,
    usadas: s.usadas,
    limite: s.limite,
    extras: s.extras,
    ultimaExtra: extraHoy ? extraHoy.cuando : null,
    maxDispositivos: s.maxDispositivos,
    claveActiva: s.activa ? { id: s.activa.id, creada: s.activa.creada, nombreMist: s.activa.nombre_mist, frase } : null,
    redExtra: s.extra ? { red: s.extra.red, vlan: s.extra.vlan, rolMist: s.extra.rolMist, maxDispositivos: s.extra.maxDispositivos } : null,
    claveExtra: s.activaExtra ? { id: s.activaExtra.id, creada: s.activaExtra.creada, nombreMist: s.activaExtra.nombre_mist, red: s.activaExtra.red, frase: fraseExtra } : null,
    claves: claves.map((k) => ({
      creada: k.creada, motivo: k.motivo, nombreMist: k.nombre_mist, rol: k.rol, vlan: k.vlan, red: k.red || env.MIST_SSID || 'Principal',
      equipos: k.equipos ? JSON.parse(k.equipos).map((t) => TIPOS_EQUIPO[t] || t).join(', ') : null,
      revocada: k.revocada, motivoRevocacion: k.motivo_revocacion, activa: !k.revocada,
    })),
    equipos: equipos.map((d) => ({
      mac: d.mac, nombre: d.nombre, fabricante: d.fabricante, modelo: d.modelo, familia: d.familia, so: d.so, ap: d.ap,
      primera: d.primera, ultima: d.ultima,
      claveActual: !!((s.activa && d.clave_id === s.activa.id) || (s.activaExtra && d.clave_id === s.activaExtra.id)),
      red: s.activaExtra && d.clave_id === s.activaExtra.id ? s.activaExtra.red : null,
      conectado: Date.parse(d.ultima) >= hace20,
    })),
    eventos: eventos.map((e) => ({ cuando: e.cuando, actor: e.actor, accion: e.accion, detalle: e.detalle ? JSON.parse(e.detalle) : null })),
  });
}

async function accionFicha(env, cuerpo, actor) {
  await asegurarEsquema(env.DB);
  const correo = String((cuerpo && cuerpo.correo) || '').trim().toLowerCase();
  const accion = String((cuerpo && cuerpo.accion) || '');
  const motivo = String((cuerpo && cuerpo.motivo) || '').trim().slice(0, 200);
  if (!correo) return error('Falta el correo');
  const s = await situacion(env, correo);
  const ahora = new Date().toISOString();

  if (accion === 'extra') {
    await ejecutar(env.DB, 'INSERT INTO extras (correo, cuando, actor, motivo) VALUES (?, ?, ?, ?)', correo, ahora, actor, motivo || null);
    await registrarEvento(env.DB, { correo, actor, accion: 'clave-extra', detalle: { motivo } });
    return json({ ok: true, mensaje: 'Se le dio 1 clave nueva adicional para este trimestre.' });
  }

  if (accion === 'revocar-extra') {
    if (!s.activaExtra) return error('No tiene una clave activa en la red adicional');
    await revocarClave(env, s.activaExtra.id, `Revocada por TI${motivo ? ': ' + motivo : ''}`, actor, correo);
    return json({ ok: true, mensaje: `Clave de ${s.activaExtra.red} revocada.` });
  }

  if (accion === 'generar-extra') {
    if (!s.permitido) return error('No se puede generar: la persona no está habilitada.');
    if (!s.extra) return error('Su rol no tiene red adicional (configúrala en Roles).');
    try {
      const r = await crearClaveEstudiante(env, s, 'ti', actor, ['celular'], true);
      return json({ ok: true, frase: r.frase, mensaje: `Clave de ${s.extra.red} generada. Entrégala a la persona.` });
    } catch (e) {
      if (e.estado) return error(e.message, e.estado);
      throw e;
    }
  }

  if (accion === 'revocar') {
    if (!s.activa) return error('No tiene una clave activa');
    await revocarClave(env, s.activa.id, `Revocada por TI${motivo ? ': ' + motivo : ''}`, actor, correo);
    return json({ ok: true, mensaje: 'Clave revocada. Sus equipos ya no podrán conectarse con ella.' });
  }

  if (accion === 'bloquear') {
    await ejecutar(
      env.DB,
      'INSERT INTO bloqueos (correo, cuando, actor, motivo) VALUES (?, ?, ?, ?) ON CONFLICT (correo) DO UPDATE SET cuando = excluded.cuando, actor = excluded.actor, motivo = excluded.motivo',
      correo, ahora, actor, motivo || null
    );
    if (s.activa) await revocarClave(env, s.activa.id, `Acceso bloqueado por TI${motivo ? ': ' + motivo : ''}`, actor, correo);
    if (s.activaExtra) await revocarClave(env, s.activaExtra.id, `Acceso bloqueado por TI${motivo ? ': ' + motivo : ''}`, actor, correo);
    await registrarEvento(env.DB, { correo, actor, accion: 'bloqueo', detalle: { motivo } });
    return json({ ok: true, mensaje: 'Acceso bloqueado: no puede generar claves hasta que lo desbloquees.' });
  }

  if (accion === 'desbloquear') {
    await ejecutar(env.DB, 'DELETE FROM bloqueos WHERE correo = ?', correo);
    await registrarEvento(env.DB, { correo, actor, accion: 'desbloqueo', detalle: null });
    return json({ ok: true, mensaje: 'Acceso desbloqueado: ya puede generar su clave en el portal.' });
  }

  if (accion === 'refrescar') {
    if (s.nombreListado) return error('Es estudiante: su perfil sale del listado, no de Google.');
    if (!googleConfigurado(env)) return error('Falta configurar la conexión con Google (pestaña Roles).');
    const d = await datosPersonal(env, correo, { forzar: true });
    return json({ ok: true, mensaje: `Google: ${d.estado === 'activo' ? 'unidad ' + d.unidad : 'cuenta ' + d.estado}.` });
  }

  if (accion === 'generar') {
    if (!s.permitido) {
      const porque = {
        'sin-perfil': 'no está en el listado de estudiantes y su unidad de Google no tiene perfil',
        'perfil-inactivo': `el perfil ${s.perfilNombre || ''} no está habilitado o le falta VLAN/rol`,
        nivel: 'su nivel no está habilitado',
        bloqueado: 'su acceso está bloqueado',
      }[s.motivo] || 'no está habilitado';
      return error(`No se puede generar: ${porque}.`);
    }
    try {
      const r = await crearClaveEstudiante(env, s, 'ti', actor);
      return json({ ok: true, frase: r.frase, mensaje: 'Clave generada. Entrégala a la persona.' });
    } catch (e) {
      if (e.estado) return error(e.message, e.estado);
      throw e;
    }
  }

  return error('Acción desconocida');
}

// ---------- Mensajes de estudiantes y aviso del portal ----------

const TEMAS_TEXTO = { conectar: 'No me puedo conectar', extra: 'Necesito otra clave', perdi: 'Perdí mi equipo', otro: 'Otro' };

async function listarSolicitudes(env, estado) {
  await asegurarEsquema(env.DB);
  const filas = await todos(
    env.DB,
    `SELECT s.id, s.correo, s.tema, s.mensaje, s.cuando, s.estado, s.respuesta, s.atendida, s.atendida_por,
            e.nombre, e.nivel, e.paralelo
       FROM solicitudes s LEFT JOIN estudiantes e ON e.correo = s.correo
      WHERE (?1 = 'todas' OR s.estado = ?1)
      ORDER BY s.cuando ${estado === 'pendiente' ? 'ASC' : 'DESC'} LIMIT 100`,
    estado
  );
  return json(filas.map((f) => ({
    id: f.id, correo: f.correo, tema: f.tema, temaTexto: TEMAS_TEXTO[f.tema] || f.tema, mensaje: f.mensaje,
    cuando: f.cuando, estado: f.estado, respuesta: f.respuesta, atendida: f.atendida, atendidaPor: f.atendida_por,
    nombre: f.nombre ? nombreBonito(f.nombre) : f.correo, curso: f.nivel ? etiquetaCurso(f.nivel, f.paralelo) : null,
  })));
}

async function atenderSolicitud(env, cuerpo, actor) {
  await asegurarEsquema(env.DB);
  const id = Number(cuerpo && cuerpo.id);
  const estado = String((cuerpo && cuerpo.estado) || '');
  const respuesta = String((cuerpo && cuerpo.respuesta) || '').replace(/\s+/g, ' ').trim().slice(0, 500);
  if (!Number.isInteger(id)) return error('Falta la solicitud');
  if (!['aprobada', 'resuelta', 'rechazada'].includes(estado)) return error('Estado no válido');
  const sol = await uno(env.DB, 'SELECT id, correo, tema, estado FROM solicitudes WHERE id = ?', id);
  if (!sol) return error('No existe esa solicitud', 404);
  const ahora = new Date().toISOString();
  await ejecutar(
    env.DB,
    'UPDATE solicitudes SET estado = ?, respuesta = ?, atendida = ?, atendida_por = ? WHERE id = ?',
    estado, respuesta || null, ahora, actor, id
  );
  let extra = false;
  if (estado === 'aprobada' && sol.tema === 'extra' && sol.estado !== 'aprobada') {
    await ejecutar(env.DB, 'INSERT INTO extras (correo, cuando, actor, motivo) VALUES (?, ?, ?, ?)', sol.correo, ahora, actor, 'Solicitud aprobada');
    extra = true;
  }
  await registrarEvento(env.DB, {
    correo: sol.correo, actor, accion: 'solicitud-' + estado, detalle: { motivo: respuesta || TEMAS_TEXTO[sol.tema], extra },
  });
  return json({ ok: true, extra });
}

async function aviso(env, request, actor) {
  await asegurarEsquema(env.DB);
  if (request.method === 'GET') {
    const fila = await uno(env.DB, "SELECT valor, cuando, actor FROM ajustes WHERE clave = 'aviso'");
    return json(fila || { valor: null });
  }
  let cuerpo;
  try { cuerpo = await request.json(); } catch { return error('Datos inválidos'); }
  const texto = String((cuerpo && cuerpo.texto) || '').replace(/\s+/g, ' ').trim().slice(0, 280);
  await ejecutar(
    env.DB,
    "INSERT INTO ajustes (clave, valor, cuando, actor) VALUES ('aviso', ?, ?, ?) ON CONFLICT (clave) DO UPDATE SET valor = excluded.valor, cuando = excluded.cuando, actor = excluded.actor",
    texto || null, new Date().toISOString(), actor
  );
  return json({ ok: true, valor: texto || null });
}

// ---------- Perfiles (roles) y Google ----------

async function verPerfiles(env) {
  const perfiles = await leerPerfiles(env);
  const activas = await todos(env.DB, 'SELECT perfil, COUNT(*) AS n FROM claves WHERE revocada IS NULL GROUP BY perfil');
  const cuenta = Object.fromEntries(activas.map((a) => [a.perfil, a.n]));
  return json({
    perfiles: Object.values(perfiles).map((p) => ({ ...p, listo: perfilListo(p), clavesActivas: cuenta[p.id] || 0 })),
    niveles: NIVELES,
    google: { configurado: googleConfigurado(env), cuenta: env.GOOGLE_SA_EMAIL || null, admin: env.GOOGLE_ADMIN || null },
  });
}

// Lleva a Mist el límite de equipos (y, en el personal, la VLAN y el rol) del
// perfil para las claves ya creadas. Pocas por llamada: la consola repite.
async function aplicarPerfil(env, cuerpo, actor) {
  const perfiles = await leerPerfiles(env);
  const p = perfiles[String((cuerpo && cuerpo.id) || '')];
  if (!p || p.id === 'invitado') return error('Perfil no válido');
  const esPersonal = PERSONAL.includes(p.id);
  if (esPersonal && !perfilListo(p)) return error('Primero completa la VLAN y el rol de Mist del perfil');
  const desde = String((cuerpo && cuerpo.desde) || '');
  const filas = await todos(
    env.DB,
    'SELECT id, correo, red FROM claves WHERE revocada IS NULL AND perfil = ? AND id > ? ORDER BY id LIMIT 20',
    p.id, desde
  );
  const total = await uno(env.DB, 'SELECT COUNT(*) AS n FROM claves WHERE revocada IS NULL AND perfil = ?', p.id);
  const datos = esPersonal ? { max_usage: p.maxDispositivos, vlan_id: p.vlan, role: p.rolMist } : { max_usage: p.maxDispositivos };
  const datosExtra = esPersonal && p.extra ? { max_usage: p.extra.maxDispositivos, vlan_id: p.extra.vlan, role: p.extra.rolMist } : null;
  const errores = [];
  const hechas = [];
  const hechasExtra = [];
  for (const f of filas) {
    try {
      if (f.red) {
        if (!datosExtra) continue;
        await actualizarClave(env, f.id, datosExtra);
        hechasExtra.push(f.id);
        continue;
      }
      await actualizarClave(env, f.id, datos);
      hechas.push(f.id);
    } catch (e) {
      errores.push({ correo: f.correo, error: String(e.message || e) });
    }
  }
  if (esPersonal && hechas.length) {
    await ejecutar(
      env.DB,
      'UPDATE claves SET vlan = ?, rol = ? WHERE id IN (SELECT value FROM json_each(?))',
      p.vlan, p.rolMist, JSON.stringify(hechas)
    );
  }
  if (hechasExtra.length) {
    await ejecutar(
      env.DB,
      'UPDATE claves SET vlan = ?, rol = ? WHERE id IN (SELECT value FROM json_each(?))',
      datosExtra.vlan_id, datosExtra.role, JSON.stringify(hechasExtra)
    );
  }
  const siguiente = filas.length === 20 ? filas[filas.length - 1].id : null;
  if (!siguiente) await registrarEvento(env.DB, { actor, accion: 'aplicar-perfil', detalle: { perfil: p.id, ...datos } });
  return json({ procesadas: hechas.length + hechasExtra.length, errores, siguiente, total: total ? total.n : 0 });
}

async function probarGoogle(env, correo) {
  if (!googleConfigurado(env)) return error('Faltan GOOGLE_SA_EMAIL, GOOGLE_SA_KEY o GOOGLE_ADMIN en Cloudflare.');
  const c = String(correo || '').trim().toLowerCase();
  if (!c.endsWith('@' + dominio(env))) return error(`Escribe un correo @${dominio(env)}`);
  const d = await datosPersonal(env, c, { forzar: true });
  const enListado = await uno(env.DB, 'SELECT 1 AS si FROM estudiantes WHERE correo = ?', c);
  const perfiles = await leerPerfiles(env);
  const p = d.estado === 'activo' ? perfilPorUnidad(perfiles, d.unidad) : null;
  return json({
    correo: c, nombre: d.nombre, unidad: d.unidad, estado: d.estado,
    perfil: enListado ? 'Estudiante (está en el listado)' : p ? p.nombre : 'Ninguno',
  });
}

// ---------- Rutas ----------

export async function apiAdmin(request, env, url, correo) {
  const ruta = url.pathname.replace(/^\/admin/, '');
  const falta = faltantes(env);
  if (env.DB) await asegurarEsquema(env.DB);

  if (ruta === '/api/estado' && request.method === 'GET') {
    return json({ correo, ssid: env.MIST_SSID || null, faltan: falta, baseDatos: !!env.DB });
  }

  // Las operaciones que cambian algo exigen una cabecera propia: un
  // formulario de otro sitio no puede enviarla sin pasar por CORS.
  if (request.method !== 'GET' && request.headers.get('X-Lev-Wifi') !== '1') {
    return error('Pedido no permitido', 403);
  }

  if (ruta === '/api/estudiantes' && request.method === 'GET') {
    if (!env.DB) return error('Falta la base de datos D1 (binding DB)', 500);
    return json(await resumenEstudiantes(env));
  }
  if (ruta === '/api/estudiantes' && request.method === 'POST') {
    if (!env.DB) return error('Falta la base de datos D1 (binding DB)', 500);
    let cuerpo;
    try { cuerpo = await request.json(); } catch { return error('Datos inválidos'); }
    return importarEstudiantes(env, cuerpo, correo);
  }

  if (ruta === '/api/buscar' && request.method === 'GET') {
    if (!env.DB) return error('Falta la base de datos D1 (binding DB)', 500);
    return buscarEstudiantes(env, url.searchParams.get('q') || '');
  }

  if (falta.length) return error(`Falta configurar: ${falta.join(', ')}`, 500);
  if (!env.DB && ruta !== '/api/claves' && ruta !== '/api/clientes' && !ruta.startsWith('/api/claves/')) {
    return error('Falta la base de datos D1 (binding DB)', 500);
  }

  if (ruta === '/api/ficha' && request.method === 'GET') {
    const correo = String(url.searchParams.get('correo') || '').trim().toLowerCase();
    if (!correo) return error('Falta el correo');
    return ficha(env, correo, url.searchParams.get('frase') === '1');
  }
  if (ruta === '/api/ficha' && request.method === 'POST') {
    let cuerpo;
    try { cuerpo = await request.json(); } catch { return error('Datos inválidos'); }
    return accionFicha(env, cuerpo, correo);
  }
  if (ruta === '/api/solicitudes' && request.method === 'GET') {
    const estado = ['pendiente', 'todas'].includes(url.searchParams.get('estado')) ? url.searchParams.get('estado') : 'pendiente';
    return listarSolicitudes(env, estado);
  }
  if (ruta === '/api/solicitudes' && request.method === 'POST') {
    let cuerpo;
    try { cuerpo = await request.json(); } catch { return error('Datos inválidos'); }
    return atenderSolicitud(env, cuerpo, correo);
  }
  if (ruta === '/api/aviso' && (request.method === 'GET' || request.method === 'POST')) {
    return aviso(env, request, correo);
  }
  if (ruta === '/api/personas' && request.method === 'GET') return listarPersonas(env);
  if (ruta === '/api/personal' && request.method === 'GET') return estadoPersonal(env);
  if (ruta === '/api/personal' && request.method === 'POST') {
    let cuerpo;
    try { cuerpo = await request.json(); } catch { return error('Datos inválidos'); }
    return importarPersonal(env, cuerpo, correo);
  }
  if (ruta === '/api/asignaciones') return apiAsignaciones(request, env, url, correo);
  if (ruta === '/api/pedidos-acceso' && request.method === 'GET') return listarPedidos(env, url.searchParams.get('estado') === 'todos' ? 'todos' : 'pendiente');
  if (ruta === '/api/pedidos-acceso' && request.method === 'POST') {
    let cuerpo;
    try { cuerpo = await request.json(); } catch { return error('Datos inválidos'); }
    return atenderPedido(env, cuerpo, correo);
  }
  if (ruta === '/api/estadisticas' && request.method === 'GET') return estadisticasGenerales(env, url);
  if (ruta === '/api/estadisticas/grupo' && request.method === 'GET') return estadisticasGrupo(env, url);
  if (ruta === '/api/estadisticas/equipos' && request.method === 'GET') return estadisticasEquipos(env, url);
  if (ruta === '/api/perfiles' && request.method === 'GET') return verPerfiles(env);
  if (ruta === '/api/perfiles' && request.method === 'POST') {
    let cuerpo;
    try { cuerpo = await request.json(); } catch { return error('Datos inválidos'); }
    const r = await guardarPerfil(env, cuerpo, correo);
    if (r.error) return error(r.error);
    await registrarEvento(env.DB, { actor: correo, accion: 'perfil-editado', detalle: { perfil: r.perfil.id } });
    return json(r);
  }
  if (ruta === '/api/perfiles/aplicar' && request.method === 'POST') {
    let cuerpo;
    try { cuerpo = await request.json(); } catch { return error('Datos inválidos'); }
    return aplicarPerfil(env, cuerpo, correo);
  }
  if (ruta === '/api/google/unidades' && request.method === 'GET') {
    if (!googleConfigurado(env)) return error('Faltan GOOGLE_SA_EMAIL, GOOGLE_SA_KEY o GOOGLE_ADMIN en Cloudflare.');
    return json(await unidadesGoogle(env));
  }
  if (ruta === '/api/google/usuario' && request.method === 'GET') return probarGoogle(env, url.searchParams.get('correo'));
  if (ruta === '/api/invitados' && request.method === 'GET') return listarInvitados(env, url.searchParams.get('todos') === '1');
  if (ruta === '/api/invitados' && request.method === 'POST') {
    let cuerpo;
    try { cuerpo = await request.json(); } catch { return error('Datos inválidos'); }
    return atenderInvitado(env, cuerpo, correo);
  }

  if (ruta === '/api/retiros' && request.method === 'POST') {
    await asegurarEsquema(env.DB);
    const r = await revocarRetirados(env, correo);
    if (r.revocadas || r.errores.length) await registrarEvento(env.DB, { actor: correo, accion: 'revocar-retirados', detalle: r });
    return json(r);
  }
  if (ruta === '/api/sincronizar' && request.method === 'POST') {
    await asegurarEsquema(env.DB);
    return json(await sincronizarEquipos(env));
  }

  if (ruta === '/api/claves' && request.method === 'GET') {
    const todas = url.searchParams.get('todas') === '1';
    const [claves, clientes] = await Promise.all([listarClaves(env, { todas }), listarTodosClientes(env)]);
    // N.º de usuarios: dispositivos conectados ahora con cada clave.
    const conectados = {};
    for (const c of clientes) if (c.psk_id) conectados[c.psk_id] = (conectados[c.psk_id] || 0) + 1;
    const lista = claves.map((k) => ({
      id: k.id,
      nombre: k.name || '',
      email: k.email || '',
      clave: k.passphrase || '',
      uso: k.usage || 'multi',
      mac: k.mac || '',
      macs: Array.isArray(k.macs) ? k.macs.length : 0,
      ssid: k.ssid || '',
      vlan: k.vlan_id ?? null,
      rol: k.role || '',
      max: k.max_usage ?? 0,
      vence: k.expire_time ?? null,
      usuarios: conectados[k.id] || 0,
      prueba: esDePrueba(k, env),
    }));
    lista.sort((a, b) => a.nombre.localeCompare(b.nombre, 'es', { sensitivity: 'base' }));
    return json(lista);
  }

  if (ruta === '/api/claves' && request.method === 'POST') {
    let cuerpo;
    try { cuerpo = await request.json(); } catch { return error('Datos inválidos'); }
    const etiqueta = String(cuerpo.nombre || '').trim().toLowerCase()
      .normalize('NFD').replace(/[̀-ͯ]/g, '')
      .replace(/[^a-z0-9._-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40);
    const vlan = entero(cuerpo.vlan, 1, 4094);
    const max = entero(cuerpo.max, 0, 20);
    const horas = entero(cuerpo.horas, 1, 24 * 30);
    if (!etiqueta) return error('Escribe un nombre para la clave');
    if (vlan === null) return error('La VLAN debe ser un número entre 1 y 4094');
    if (max === null) return error('Máximo de dispositivos: de 0 (sin límite) a 20');
    if (horas === null) return error('Vigencia: de 1 hora a 30 días');
    const rol = String(cuerpo.rol || '').trim();
    const email = String(cuerpo.email || '').trim().toLowerCase();
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return error('El correo no es válido');
    if (rol && !/^[A-Za-z0-9_.-]{1,32}$/.test(rol)) return error('El rol solo admite letras, números, punto, guion y guion bajo (máx. 32)');

    const clave = generarClave();
    const creada = await crearClave(env, {
      name: `prueba-${etiqueta}`,
      passphrase: clave,
      usage: 'multi',
      vlan_id: vlan,
      max_usage: max,
      expire_time: Math.floor(Date.now() / 1000) + horas * 3600,
      note: `Prueba lev-wifi creada por ${correo}`,
      ...(rol ? { role: rol } : {}),
      ...(email ? { email } : {}),
    });
    return json({ id: creada && creada.id, nombre: `prueba-${etiqueta}`, clave, vlan, max, rol }, 201);
  }

  const borrar = ruta.match(/^\/api\/claves\/([A-Za-z0-9-]{8,64})$/);
  if (borrar && request.method === 'DELETE') {
    const clave = await borrarClave(env, borrar[1]);
    return json({ borrada: clave.name });
  }

  if (ruta === '/api/clientes' && request.method === 'GET') {
    const claves = await listarClaves(env);
    const clientes = await listarClientes(env, new Set(claves.map((k) => k.id)));
    const nombres = Object.fromEntries(claves.map((k) => [k.id, k.name]));
    return json(clientes.map((c) => resumirCliente(c, nombres)));
  }

  return error('No encontrado', 404);
}
