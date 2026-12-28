// Lógica común de las claves (estudiantes y personal): la usan el portal (el propio
// estudiante) y la consola (TI generando, revocando o dando claves extra).

import { uno, todos, ejecutar, registrarEvento } from './db.js';
import { reglaDe, rolMist, etiquetaCurso, limites } from './reglas.js';
import { leerPerfiles, perfilPorUnidad, perfilListo, datosPersonal } from './perfiles.js';
import { generarClave } from './clave.js';
import { ErrorMist, crearClave, borrarClavePortal } from './mist.js';
import { googleConfigurado } from './google.js';

// Tipos de equipo que se eligen al pedir la clave.
export const TIPOS_EQUIPO = { celular: 'Celular', tableta: 'Tablet', computadora: 'Computadora', otro: 'Otro equipo' };

export const MOTIVOS = {
  primera: 'Primer registro',
  compartida: 'La compartió o cree que alguien más la tiene',
  cambio: 'Quiere cambiarla',
  equipo: 'Cambió de equipo',
  ti: 'Generada por TI',
};

function desdeVentana(env) {
  return new Date(Date.now() - limites(env).diasVentana * 86400000).toISOString();
}

// "ALVAREZ ORTEGA VICTORIA" → "Alvarez Ortega Victoria"
export function nombreBonito(texto) {
  return String(texto || '')
    .toLocaleLowerCase('es')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/(^|\s)(\p{L})/gu, (m, esp, letra) => esp + letra.toLocaleUpperCase('es'));
}

// Todo lo que hace falta saber de una cuenta (estudiante o personal) para
// generar o mostrar su clave: perfil, VLAN, rol de Mist, límites y clave activa.
export async function situacion(env, correo, nombreSesion = null) {
  const perfiles = await leerPerfiles(env);
  // Prioridad: rol asignado a mano por TI > listado de estudiantes > unidad de Google.
  const asig = await uno(env.DB, 'SELECT nombre, perfil, nivel, paralelo FROM asignaciones WHERE correo = ?', correo);
  let est = null;
  let pers = null;
  let perfil = null;
  let origen = null;
  if (asig && asig.perfil === 'estudiante') {
    est = { nombre: asig.nombre, nivel: asig.nivel, paralelo: asig.paralelo };
    perfil = perfiles.estudiante;
    origen = 'manual';
  } else if (asig && perfiles[asig.perfil] && asig.perfil !== 'invitado') {
    perfil = perfiles[asig.perfil];
    origen = 'manual';
  } else {
    est = await uno(env.DB, 'SELECT nombre, nivel, paralelo FROM estudiantes WHERE correo = ?', correo);
    const pl = est ? null : await uno(env.DB, 'SELECT nombre, perfil, departamento FROM personal_listado WHERE correo = ?', correo);
    if (est) {
      perfil = perfiles.estudiante;
      origen = 'listado';
    } else if (pl && perfiles[pl.perfil]) {
      perfil = perfiles[pl.perfil];
      origen = 'personal';
      pers = { nombre: pl.nombre, unidad: null, estado: null, departamento: pl.departamento };
    } else {
      pers = await datosPersonal(env, correo);
      perfil = pers && pers.estado === 'activo' ? perfilPorUnidad(perfiles, pers.unidad) : null;
      if (perfil) origen = 'google';
    }
  }
  const lim = perfil || perfiles.estudiante;

  const bloqueo = await uno(env.DB, 'SELECT cuando, actor, motivo FROM bloqueos WHERE correo = ?', correo);
  const desde = desdeVentana(env);
  // Las claves que genera TI no cuentan para el límite.
  const usadas = await uno(
    env.DB,
    "SELECT COUNT(*) AS n FROM claves WHERE correo = ? AND creada >= ? AND COALESCE(motivo, '') <> ? AND red IS NULL",
    correo, desde, MOTIVOS.ti
  );
  const usadasExtra = await uno(
    env.DB,
    "SELECT COUNT(*) AS n FROM claves WHERE correo = ? AND creada >= ? AND COALESCE(motivo, '') <> ? AND red IS NOT NULL",
    correo, desde, MOTIVOS.ti
  );
  const extras = await uno(env.DB, 'SELECT COUNT(*) AS n FROM extras WHERE correo = ? AND cuando >= ?', correo, desde);
  const activa = await uno(
    env.DB,
    'SELECT id, creada, nombre_mist, perfil, equipos FROM claves WHERE correo = ? AND revocada IS NULL AND red IS NULL ORDER BY creada DESC LIMIT 1',
    correo
  );
  const activaExtra = await uno(
    env.DB,
    'SELECT id, creada, nombre_mist, perfil, equipos, red FROM claves WHERE correo = ? AND revocada IS NULL AND red IS NOT NULL ORDER BY creada DESC LIMIT 1',
    correo
  );
  const nombre = nombreSesion || (activa && activa.nombre_mist) || nombreBonito(est && est.nombre) || (pers && pers.nombre) || (asig && asig.nombre) || correo.split('@')[0];
  const curso = est ? etiquetaCurso(est.nivel, est.paralelo) : null;
  const base = {
    correo,
    nombre,
    nombreListado: est ? est.nombre || nombreSesion || correo : null,
    origen,
    asignacion: asig ? { perfil: asig.perfil, nivel: asig.nivel, paralelo: asig.paralelo } : null,
    red: env.MIST_SSID || '',
    perfil: perfil ? perfil.id : null,
    perfilNombre: perfil ? perfil.nombre : null,
    etiqueta: curso || (perfil ? perfil.nombre : null),
    curso,
    unidad: pers ? pers.unidad : null,
    departamento: pers && pers.departamento ? pers.departamento : null,
    estadoGoogle: pers ? pers.estado : null,
    maxDispositivos: lim.maxDispositivos,
    limite: lim.limiteClaves + (extras ? extras.n : 0),
    extras: extras ? extras.n : 0,
    usadas: usadas ? usadas.n : 0,
    usadasExtra: usadasExtra ? usadasExtra.n : 0,
    extra: perfil && perfil.extra && perfil.id !== 'estudiante' ? perfil.extra : null,
    activa,
    activaExtra,
    bloqueo,
  };
  if (!perfil) return { ...base, permitido: false, motivo: 'sin-perfil' };
  if (!perfilListo(perfil)) return { ...base, permitido: false, motivo: 'perfil-inactivo' };

  let rol;
  let vlan;
  if (est) {
    const regla = reglaDe(est.nivel);
    if (!regla) return { ...base, nivel: est.nivel, paralelo: est.paralelo, permitido: false, motivo: 'nivel' };
    rol = rolMist(est.nivel, est.paralelo);
    vlan = regla.vlan;
  } else {
    rol = perfil.rolMist;
    vlan = perfil.vlan;
  }
  const datos = { ...base, nivel: est ? est.nivel : null, paralelo: est ? est.paralelo : null, rol, vlan };
  if (bloqueo) return { ...datos, permitido: false, motivo: 'bloqueado' };
  return { ...datos, permitido: true };
}

export async function revocarClave(env, id, motivo, actor, correo) {
  await borrarClavePortal(env, id);
  await ejecutar(
    env.DB,
    'UPDATE claves SET revocada = ?, motivo_revocacion = ? WHERE id = ? AND revocada IS NULL',
    new Date().toISOString(), motivo, id
  );
  await registrarEvento(env.DB, { correo, actor, accion: 'clave-revocada', detalle: { id, motivo } });
}

// Crea la clave en Mist (borrando antes la anterior) y la registra en D1.
// No revisa límites: eso lo decide quien llama.
// Devuelve { frase, creada } o lanza un Error con un mensaje para mostrar.
// Crea la clave de la red principal o, con enRedExtra, la de la red adicional
// del rol (p. ej. LEV_MOVIL para el celular de asistencia), reemplazando la
// que hubiera en esa misma red.
export async function crearClaveEstudiante(env, s0, motivoClave, actor, equipos = [], enRedExtra = false) {
  if (enRedExtra && !s0.extra) throw new Error('Este rol no tiene red adicional');
  const s = enRedExtra
    ? { ...s0, activa: s0.activaExtra, maxDispositivos: s0.extra.maxDispositivos, vlan: s0.extra.vlan, rol: s0.extra.rolMist, etiqueta: `${s0.etiqueta} · ${s0.extra.red}` }
    : s0;
  const red = enRedExtra ? s0.extra.red : null;
  const motivo = MOTIVOS[motivoClave] || MOTIVOS.cambio;
  const ahora = new Date().toISOString();
  let frase = generarClave();
  const datos = {
    name: enRedExtra ? `${s.nombre} · ${red}` : s.nombre,
    email: s.correo,
    passphrase: frase,
    usage: 'multi',
    max_usage: s.maxDispositivos,
    vlan_id: s.vlan,
    role: s.rol,
    note: `lev-wifi · ${s.etiqueta}${equipos.length ? ' · ' + equipos.map((t) => TIPOS_EQUIPO[t]).join(', ') : ''}`,
  };
  if (red) datos.ssid = red;

  // Primero se borra la clave anterior (así el nombre en Mist queda libre y
  // la clave vieja deja de funcionar). Si después falla la creación, se
  // puede volver a intentar: ya no hay clave activa.
  if (s.activa) {
    await borrarClavePortal(env, s.activa.id);
    await ejecutar(
      env.DB,
      'UPDATE claves SET revocada = ?, motivo_revocacion = ? WHERE id = ?',
      ahora, `Reemplazada: ${motivo}`, s.activa.id
    );
  }

  let creada;
  try {
    try {
      creada = await crearClave(env, datos);
    } catch (e) {
      // Si Mist rechaza el nombre (por ejemplo, porque otra clave ya se llama
      // igual), se reintenta agregando el usuario del correo.
      if (e instanceof ErrorMist && e.estado === 400) {
        // (o la frase, si por casualidad ya la tiene otra clave de la red).
        frase = generarClave();
        creada = await crearClave(env, { ...datos, passphrase: frase, name: `${s.nombre} (${s.correo.split('@')[0]})` });
      } else {
        throw e;
      }
    }
    if (!creada || !creada.id) throw new Error('Mist no devolvió el ID de la clave nueva');
  } catch (e) {
    await registrarEvento(env.DB, {
      correo: s.correo, actor, accion: 'error-crear', detalle: { error: String(e.message || e) },
    });
    console.error('No se pudo crear la clave', s.correo, e);
    const err = new Error(
      s.activa
        ? 'La clave anterior ya no funciona, pero no se pudo crear la nueva. Vuelve a intentarlo en un momento.'
        : 'No se pudo crear la clave. Vuelve a intentarlo en un momento.'
    );
    err.estado = 502;
    throw err;
  }

  await ejecutar(
    env.DB,
    'INSERT INTO claves (id, correo, nombre_mist, rol, vlan, creada, motivo, perfil, equipos, red) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
    creada.id, s.correo, creada.name || datos.name, s.rol, s.vlan, ahora, motivo, s.perfil, equipos.length ? JSON.stringify(equipos) : null, red
  );
  await registrarEvento(env.DB, {
    correo: s.correo, actor, accion: s.activa ? 'clave-nueva' : 'clave-primera',
    detalle: { id: creada.id, rol: s.rol, vlan: s.vlan, motivo, equipos, red },
  });
  return { frase, creada: ahora };
}

// Revoca las claves activas de quienes ya no están en el listado (retiros).
// Procesa pocas por vez para no pasar del límite de consultas y pedidos por
// ejecución del plan gratuito de Cloudflare; el cron sigue con el resto.
export async function revocarRetirados(env, actor = 'automático') {
  const filas = await todos(
    env.DB,
    `SELECT id, correo FROM claves
      WHERE revocada IS NULL AND perfil = 'estudiante' AND correo NOT IN (SELECT correo FROM estudiantes)
        AND correo NOT IN (SELECT correo FROM asignaciones WHERE perfil = 'estudiante')
      LIMIT 8`
  );
  let revocadas = 0;
  const errores = [];
  for (const f of filas) {
    try {
      await revocarClave(env, f.id, 'Ya no está en el listado de estudiantes', actor, f.correo);
      revocadas++;
    } catch (e) {
      errores.push({ correo: f.correo, error: String(e.message || e) });
    }
  }
  const quedan = await uno(
    env.DB,
    "SELECT COUNT(*) AS n FROM claves WHERE revocada IS NULL AND perfil = 'estudiante' AND correo NOT IN (SELECT correo FROM estudiantes) AND correo NOT IN (SELECT correo FROM asignaciones WHERE perfil = 'estudiante')"
  );
  return { revocadas, errores, pendientes: quedan ? quedan.n : 0 };
}

// Revisa en Google las cuentas del personal con clave activa (cada 12 horas
// como máximo): si la cuenta ya no existe, está suspendida o cambió de
// perfil, revoca la clave. Pocas por vez, igual que los retiros.
export async function revisarPersonal(env, actor = 'automático') {
  if (!googleConfigurado(env)) return { revisadas: 0, revocadas: 0, errores: [] };
  const hace12 = new Date(Date.now() - 12 * 3600 * 1000).toISOString();
  const filas = await todos(
    env.DB,
    `SELECT c.id, c.correo, c.perfil FROM claves c LEFT JOIN personal p ON p.correo = c.correo
      WHERE c.revocada IS NULL AND c.perfil <> 'estudiante' AND (p.verificado IS NULL OR p.verificado < ?)
        AND c.correo NOT IN (SELECT correo FROM asignaciones)
        AND c.correo NOT IN (SELECT correo FROM personal_listado)
      LIMIT 5`,
    hace12
  );
  if (!filas.length) return { revisadas: 0, revocadas: 0, errores: [] };
  const perfiles = await leerPerfiles(env);
  let revocadas = 0;
  const errores = [];
  for (const f of filas) {
    try {
      const pers = await datosPersonal(env, f.correo, { forzar: true });
      const p = pers && pers.estado === 'activo' ? perfilPorUnidad(perfiles, pers.unidad) : null;
      let motivo = null;
      if (!pers || pers.estado === 'no-existe') motivo = 'La cuenta ya no existe en Google';
      else if (pers.estado === 'suspendido') motivo = 'La cuenta está suspendida en Google';
      else if (!p) motivo = 'Su unidad de Google ya no tiene perfil de red';
      else if (p.id !== f.perfil) motivo = `Cambió de perfil (ahora ${p.nombre})`;
      if (motivo) {
        await revocarClave(env, f.id, motivo, actor, f.correo);
        revocadas++;
      }
    } catch (e) {
      errores.push({ correo: f.correo, error: String(e.message || e) });
    }
  }
  return { revisadas: filas.length, revocadas, errores };
}
