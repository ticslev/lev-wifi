// Tareas programadas (Cron Triggers de Cloudflare).
//
//   cada 15 minutos → guarda qué equipos están usando cada clave del portal
//                      (MAC, fabricante, modelo, sistema, AP), según Mist.
//   cada hora       → revoca las claves de quienes ya no están en el listado
//                      y borra los registros de equipos de más de 180 días.

import { asegurarEsquema, ejecutar, registrarEvento } from './db.js';
import { faltantes, listarTodosClientes, nombresDeAps } from './mist.js';
import { revocarRetirados, revisarPersonal } from './claves.js';
import { mantenerInvitados } from './invitados.js';

const DIAS_RETENCION = 180;

export async function sincronizarEquipos(env) {
  const [clientes, aps] = await Promise.all([listarTodosClientes(env), nombresDeAps(env).catch(() => ({}))]);
  const filas = clientes
    .filter((c) => c && c.psk_id && c.mac)
    .map((c) => ({
      mac: String(c.mac).toLowerCase(),
      clave: c.psk_id,
      nombre: c.hostname || null,
      fabricante: c.manufacture || null,
      modelo: c.model || null,
      familia: c.family || null,
      so: c.os || null,
      ap: c.ap_mac ? (aps[String(c.ap_mac).toLowerCase()] || c.ap_mac) : null,
    }));
  if (filas.length === 0) return { equipos: 0 };
  const ahora = new Date().toISOString();
  // Una sola sentencia para todos los equipos. El JOIN con las claves hace que
  // solo se guarden los equipos que usan claves creadas por el portal
  // (personas e invitados).
  const r = await ejecutar(
    env.DB,
    `INSERT INTO dispositivos (mac, clave_id, correo, nombre, fabricante, modelo, familia, so, ap, primera, ultima)
     SELECT json_extract(j.value, '$.mac'), c.id, c.correo,
            json_extract(j.value, '$.nombre'), json_extract(j.value, '$.fabricante'),
            json_extract(j.value, '$.modelo'), json_extract(j.value, '$.familia'),
            json_extract(j.value, '$.so'), json_extract(j.value, '$.ap'), ?2, ?2
       FROM json_each(?1) AS j
       JOIN (SELECT id, correo, perfil, rol AS grupo FROM claves
               UNION ALL SELECT clave_id, correo, 'invitado', 'invitado' FROM invitados WHERE clave_id IS NOT NULL) AS c ON c.id = json_extract(j.value, '$.clave')
      WHERE true
     ON CONFLICT (mac, clave_id) DO UPDATE SET
       nombre = COALESCE(excluded.nombre, nombre),
       fabricante = COALESCE(excluded.fabricante, fabricante),
       modelo = COALESCE(excluded.modelo, modelo),
       familia = COALESCE(excluded.familia, familia),
       so = COALESCE(excluded.so, so),
       ap = excluded.ap,
       ultima = excluded.ultima`,
    JSON.stringify(filas), ahora
  );
  // Muestra para las estadísticas: cuántos equipos hay conectados ahora por
  // rol y grupo (el curso de los estudiantes, el rol de Mist del personal).
  await ejecutar(
    env.DB,
    `INSERT OR REPLACE INTO muestras (cuando, perfil, grupo, equipos)
     SELECT ?1, k.perfil, COALESCE(k.grupo, ''), COUNT(*)
       FROM dispositivos AS d
       JOIN (SELECT id, correo, perfil, rol AS grupo FROM claves
               UNION ALL SELECT clave_id, correo, 'invitado', 'invitado' FROM invitados WHERE clave_id IS NOT NULL) AS k ON k.id = d.clave_id
      WHERE d.ultima = ?1
      GROUP BY k.perfil, k.grupo`,
    ahora
  );
  return { equipos: r && r.meta ? r.meta.changes : filas.length };
}

export async function limpiarEquiposViejos(env) {
  const limite = new Date(Date.now() - DIAS_RETENCION * 86400000).toISOString();
  await ejecutar(env.DB, 'DELETE FROM dispositivos WHERE ultima < ?', limite);
  await ejecutar(env.DB, 'DELETE FROM muestras WHERE cuando < ?', new Date(Date.now() - 90 * 86400000).toISOString());
}

export async function tareaProgramada(event, env) {
  if (!env.DB || faltantes(env).length) return;
  await asegurarEsquema(env.DB);
  if (event.cron === '0 * * * *') {
    const r = await revocarRetirados(env);
    if (r.revocadas || r.errores.length) {
      await registrarEvento(env.DB, { actor: 'automático', accion: 'revocar-retirados', detalle: r });
    }
    const rp = await revisarPersonal(env);
    if (rp.revocadas || rp.errores.length) {
      await registrarEvento(env.DB, { actor: 'automático', accion: 'revisar-personal', detalle: rp });
    }
    await limpiarEquiposViejos(env);
  } else {
    await sincronizarEquipos(env);
    await mantenerInvitados(env);
  }
}
