// API del portal del estudiante.
//
//   GET  /api/yo        → quién es, su curso y su clave actual (si tiene)
//   POST /api/mi-clave  → genera su clave (o una nueva, que reemplaza la anterior)
//
// El curso sale del listado importado (tabla estudiantes). Con él se arman
// el rol y la VLAN que se envían a Mist.

import { ejecutar } from './db.js';
import { limites } from './reglas.js';
import { faltantes, obtenerClave } from './mist.js';
import { situacion, crearClaveEstudiante } from './claves.js';
import { json, error } from './util.js';

const MOTIVOS_ESTUDIANTE = ['primera', 'compartida', 'cambio', 'equipo'];

export async function apiYo(env, sesion) {
  const s = await situacion(env, sesion.correo, sesion.nombre);
  const respuesta = {
    nombre: s.nombre,
    correo: s.correo,
    curso: s.curso || null,
    permitido: s.permitido,
    motivo: s.motivo || null,
    red: s.red,
    maxDispositivos: s.maxDispositivos,
    limite: s.limite,
    usadas: s.usadas ?? 0,
    clave: null,
  };
  if (s.permitido && s.activa) {
    const k = await obtenerClave(env, s.activa.id);
    if (k && k.passphrase) {
      respuesta.clave = { frase: k.passphrase, creada: s.activa.creada };
    } else {
      // La borraron en Mist: se marca como revocada para que pueda generar otra.
      await ejecutar(
        env.DB,
        "UPDATE claves SET revocada = ?, motivo_revocacion = 'No existe en Mist' WHERE id = ?",
        new Date().toISOString(), s.activa.id
      );
    }
  }
  return json(respuesta);
}

export async function apiMiClave(request, env, sesion) {
  const falta = faltantes(env);
  if (falta.length) return error('El portal aún no está configurado. Avisa al área de TI.', 503);

  let cuerpo = {};
  try { cuerpo = await request.json(); } catch { /* sin cuerpo */ }
  const motivo = MOTIVOS_ESTUDIANTE.includes(cuerpo.motivo) ? cuerpo.motivo : 'primera';

  const s = await situacion(env, sesion.correo, sesion.nombre);
  if (!s.permitido) return error('Tu cuenta no puede generar una clave. Acércate al área de TI.', 403);
  if (s.usadas >= s.limite) {
    return error(`Ya generaste ${s.limite} claves en los últimos ${limites(env).diasVentana} días. Acércate al área de TI.`, 429);
  }
  if (s.activa && Date.now() - Date.parse(s.activa.creada) < 60 * 1000) {
    return error('Acabas de generar una clave. Espera un minuto antes de pedir otra.', 429);
  }

  try {
    const r = await crearClaveEstudiante(env, s, motivo, s.correo);
    return json({ frase: r.frase, red: s.red, maxDispositivos: s.maxDispositivos, creada: r.creada }, 201);
  } catch (e) {
    if (e.estado) return error(e.message.replace('La clave anterior', 'Tu clave anterior').replace('la clave.', 'tu clave.'), e.estado);
    throw e;
  }
}
