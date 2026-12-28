// Listado de personal (Excel de empleados de AsistApp).
//
//   GET  /admin/api/personal   → cuántos hay, cuándo se importó, por rol
//   POST /admin/api/personal   → reemplaza el listado { filas: [...] }
//
// La consola lee el Excel en el navegador, aplica las reglas cargo/departamento
// → rol que TI revisa, y envía solo: nombre, correo, cargo, departamento, rol,
// MAC del celular de asistencia y si marca asistencia. La cédula y el horario
// no salen del navegador.

import { uno, todos, registrarEvento } from './db.js';
import { json, error } from './util.js';

const ROLES = ['profesor', 'directivo', 'administrativo'];

function dominio(env) {
  return (env.DOMINIO || 'lev.edu.ec').toLowerCase();
}

function limpio(v, max) {
  return String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, max);
}

// "08:3F:21:0B:6A:9C" → "083f210b6a9c" (como la guarda Mist)
export function normalizarMac(v) {
  const t = String(v || '').toLowerCase().replace(/[^0-9a-f]/g, '');
  return t.length === 12 ? t : null;
}

export async function estadoPersonal(env) {
  const [total, porRol] = await Promise.all([
    uno(env.DB, 'SELECT COUNT(*) AS n, MAX(importado) AS cuando, SUM(asistencia) AS asistencia FROM personal_listado'),
    todos(env.DB, 'SELECT perfil, COUNT(*) AS n FROM personal_listado GROUP BY perfil'),
  ]);
  return json({
    total: total ? total.n : 0,
    importado: total ? total.cuando : null,
    asistencia: total ? total.asistencia || 0 : 0,
    porRol: Object.fromEntries(porRol.map((r) => [r.perfil, r.n])),
  });
}

export async function importarPersonal(env, cuerpo, actor) {
  const filas = Array.isArray(cuerpo && cuerpo.filas) ? cuerpo.filas : null;
  if (!filas || !filas.length) return error('El archivo no tiene personas');
  if (filas.length > 3000) return error('Demasiadas filas (máximo 3000)');
  const sufijo = '@' + dominio(env);
  const aceptadas = new Map();
  const rechazadas = [];
  filas.forEach((f, i) => {
    const correo = limpio(f && f.correo, 120).toLowerCase();
    const nombre = limpio(f && f.nombre, 100);
    const perfil = String((f && f.perfil) || '');
    if (!correo.endsWith(sufijo) || correo.length <= sufijo.length) return rechazadas.push({ fila: i + 1, motivo: `correo que no es ${sufijo}` });
    if (!nombre) return rechazadas.push({ fila: i + 1, motivo: 'sin nombre' });
    if (!ROLES.includes(perfil)) return rechazadas.push({ fila: i + 1, motivo: 'rol no válido' });
    aceptadas.set(correo, {
      correo,
      nombre,
      cargo: limpio(f.cargo, 60) || null,
      departamento: limpio(f.departamento, 60) || null,
      perfil,
      mac: normalizarMac(f.mac),
      asistencia: f.asistencia ? 1 : 0,
    });
  });
  if (!aceptadas.size) return json({ importados: 0, rechazadas }, 400);
  const ahora = new Date().toISOString();
  await env.DB.batch([
    env.DB.prepare('DELETE FROM personal_listado'),
    env.DB.prepare(
      `INSERT INTO personal_listado (correo, nombre, cargo, departamento, perfil, mac, asistencia, importado)
       SELECT json_extract(value, '$.correo'), json_extract(value, '$.nombre'), json_extract(value, '$.cargo'),
              json_extract(value, '$.departamento'), json_extract(value, '$.perfil'), json_extract(value, '$.mac'),
              json_extract(value, '$.asistencia'), ?2
         FROM json_each(?1)`
    ).bind(JSON.stringify([...aceptadas.values()]), ahora),
  ]);
  const porRol = {};
  for (const p of aceptadas.values()) porRol[p.perfil] = (porRol[p.perfil] || 0) + 1;
  await registrarEvento(env.DB, { actor, accion: 'importar-personal', detalle: { importados: aceptadas.size, rechazadas: rechazadas.length, porRol } });
  return json({ importados: aceptadas.size, rechazadas: rechazadas.slice(0, 50), porRol });
}
