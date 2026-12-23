// Lógica común de las claves de estudiantes: la usan el portal (el propio
// estudiante) y la consola (TI generando, revocando o dando claves extra).

import { uno, todos, ejecutar, registrarEvento } from './db.js';
import { reglaDe, rolMist, etiquetaCurso, limites } from './reglas.js';
import { generarClave } from './clave.js';
import { ErrorMist, crearClave, borrarClavePortal } from './mist.js';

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

// Todo lo que hace falta saber de un estudiante para generar o mostrar su clave.
export async function situacion(env, correo, nombreSesion = null) {
  const lim = limites(env);
  const est = await uno(env.DB, 'SELECT nombre, nivel, paralelo FROM estudiantes WHERE correo = ?', correo);
  const bloqueo = await uno(env.DB, 'SELECT cuando, actor, motivo FROM bloqueos WHERE correo = ?', correo);
  const desde = desdeVentana(env);
  // Las claves que genera TI no cuentan para el límite del estudiante.
  const usadas = await uno(
    env.DB,
    "SELECT COUNT(*) AS n FROM claves WHERE correo = ? AND creada >= ? AND COALESCE(motivo, '') <> ?",
    correo, desde, MOTIVOS.ti
  );
  const extras = await uno(env.DB, 'SELECT COUNT(*) AS n FROM extras WHERE correo = ? AND cuando >= ?', correo, desde);
  const activa = await uno(
    env.DB,
    'SELECT id, creada, nombre_mist FROM claves WHERE correo = ? AND revocada IS NULL ORDER BY creada DESC LIMIT 1',
    correo
  );
  const nombre = nombreSesion || (activa && activa.nombre_mist) || nombreBonito(est && est.nombre) || correo.split('@')[0];
  const base = {
    correo,
    nombre,
    nombreListado: est ? est.nombre : null,
    red: env.MIST_SSID || '',
    maxDispositivos: lim.maxDispositivos,
    limite: lim.limiteClaves + (extras ? extras.n : 0),
    extras: extras ? extras.n : 0,
    usadas: usadas ? usadas.n : 0,
    activa,
    bloqueo,
  };
  if (!est) return { ...base, permitido: false, motivo: 'no-listado' };
  const curso = etiquetaCurso(est.nivel, est.paralelo);
  const regla = reglaDe(est.nivel);
  if (!regla) return { ...base, curso, nivel: est.nivel, paralelo: est.paralelo, permitido: false, motivo: 'nivel' };
  if (bloqueo) {
    return { ...base, curso, nivel: est.nivel, paralelo: est.paralelo, rol: rolMist(est.nivel, est.paralelo), vlan: regla.vlan, permitido: false, motivo: 'bloqueado' };
  }
  return {
    ...base,
    curso,
    nivel: est.nivel,
    paralelo: est.paralelo,
    rol: rolMist(est.nivel, est.paralelo),
    vlan: regla.vlan,
    permitido: true,
  };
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
export async function crearClaveEstudiante(env, s, motivoClave, actor) {
  const motivo = MOTIVOS[motivoClave] || MOTIVOS.cambio;
  const ahora = new Date().toISOString();
  const frase = generarClave();
  const datos = {
    name: s.nombre,
    email: s.correo,
    passphrase: frase,
    usage: 'multi',
    max_usage: s.maxDispositivos,
    vlan_id: s.vlan,
    role: s.rol,
    note: `lev-wifi · ${s.curso}`,
  };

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
        creada = await crearClave(env, { ...datos, name: `${s.nombre} (${s.correo.split('@')[0]})` });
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
    'INSERT INTO claves (id, correo, nombre_mist, rol, vlan, creada, motivo) VALUES (?, ?, ?, ?, ?, ?, ?)',
    creada.id, s.correo, creada.name || datos.name, s.rol, s.vlan, ahora, motivo
  );
  await registrarEvento(env.DB, {
    correo: s.correo, actor, accion: s.activa ? 'clave-nueva' : 'clave-primera',
    detalle: { id: creada.id, rol: s.rol, vlan: s.vlan, motivo },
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
      WHERE revocada IS NULL AND correo NOT IN (SELECT correo FROM estudiantes)
      LIMIT 12`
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
    'SELECT COUNT(*) AS n FROM claves WHERE revocada IS NULL AND correo NOT IN (SELECT correo FROM estudiantes)'
  );
  return { revocadas, errores, pendientes: quedan ? quedan.n : 0 };
}
