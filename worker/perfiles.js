// Perfiles de red (roles): Estudiante, Profesor, Directivo, Administrativo
// e Invitado. Se configuran en la consola (tabla perfiles).
//
//   - Estudiante: quien está en el listado importado. VLAN según el nivel
//     (reglas.js) y rol de Mist según el curso.
//   - Profesor, Directivo, Administrativo: según la unidad organizativa de
//     su cuenta en Google Workspace. VLAN y rol de Mist del perfil.
//   - Invitado: formulario público con aprobación de TI (invitados.js).

import { uno, ejecutar, todos } from './db.js';
import { googleConfigurado, usuarioGoogle } from './google.js';

export const IDS = ['estudiante', 'profesor', 'directivo', 'administrativo', 'invitado'];
export const PERSONAL = ['profesor', 'directivo', 'administrativo'];
const DOCE_HORAS = 12 * 3600 * 1000;

function lineas(texto) {
  return String(texto || '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
}

function aPerfil(f) {
  return {
    id: f.id,
    nombre: f.nombre,
    orden: f.orden,
    habilitado: !!f.habilitado,
    vlan: f.vlan ?? null,
    rolMist: f.rol_mist || null,
    unidades: lineas(f.unidades),
    maxDispositivos: f.max_dispositivos,
    limiteClaves: f.limite_claves,
    diasMax: f.dias_max ?? null,
    // Red adicional (segunda clave), p. ej. LEV_MOVIL para el celular de asistencia.
    extra: f.red_extra ? { red: f.red_extra, vlan: f.vlan_extra ?? null, rolMist: f.rol_extra || null, maxDispositivos: f.max_extra || 1 } : null,
    actualizado: f.actualizado || null,
    actor: f.actor || null,
  };
}

export async function leerPerfiles(env) {
  const filas = await todos(env.DB, 'SELECT * FROM perfiles ORDER BY orden');
  const mapa = {};
  for (const f of filas) mapa[f.id] = aPerfil(f);
  return mapa;
}

// Un perfil del personal está listo para crear claves si tiene VLAN y rol.
export function perfilListo(p) {
  if (!p || !p.habilitado) return false;
  if (p.id === 'estudiante') return true;
  return Number.isInteger(p.vlan) && !!p.rolMist;
}

function normalizarUnidad(u) {
  let t = String(u || '').trim().replace(/\/+$/, '');
  if (!t.startsWith('/')) t = '/' + t;
  return t.toLocaleLowerCase('es');
}

// La unidad configurada más específica que contiene a la de la cuenta:
// "/Docentes" incluye "/Docentes/Básica".
export function perfilPorUnidad(perfiles, unidad) {
  if (!unidad) return null;
  const u = normalizarUnidad(unidad);
  let mejor = null;
  let largo = -1;
  for (const id of PERSONAL) {
    const p = perfiles[id];
    if (!p) continue;
    for (const raiz of p.unidades) {
      const r = normalizarUnidad(raiz);
      const coincide = r === '/' || u === r || u.startsWith(r + '/');
      if (coincide && r.length > largo) {
        mejor = p;
        largo = r.length;
      }
    }
  }
  return mejor;
}

// Datos de Google de una cuenta del personal, guardados en D1 hasta 12 horas.
// Devuelve { correo, nombre, unidad, estado, verificado } o null si no se sabe.
export async function datosPersonal(env, correo, { forzar = false } = {}) {
  const fila = await uno(env.DB, 'SELECT correo, nombre, unidad, estado, verificado FROM personal WHERE correo = ?', correo);
  if (fila && !forzar && Date.now() - Date.parse(fila.verificado) < DOCE_HORAS) return fila;
  if (!googleConfigurado(env)) return fila || null;
  let u;
  try {
    u = await usuarioGoogle(env, correo);
  } catch (e) {
    if (forzar) throw e;
    console.error('Google', correo, e.message);
    return fila || null;
  }
  const nueva = {
    correo,
    nombre: (u && u.name && u.name.fullName) || (fila && fila.nombre) || null,
    unidad: (u && u.orgUnitPath) || null,
    estado: !u ? 'no-existe' : u.suspended || u.archived ? 'suspendido' : 'activo',
    verificado: new Date().toISOString(),
  };
  await ejecutar(
    env.DB,
    `INSERT INTO personal (correo, nombre, unidad, estado, verificado) VALUES (?, ?, ?, ?, ?)
     ON CONFLICT (correo) DO UPDATE SET nombre = excluded.nombre, unidad = excluded.unidad, estado = excluded.estado, verificado = excluded.verificado`,
    nueva.correo, nueva.nombre, nueva.unidad, nueva.estado, nueva.verificado
  );
  return nueva;
}

const RE_ROL = /^[A-Za-z0-9_-]{1,32}$/;

function enteroEn(v, min, max) {
  const n = Number(v);
  return Number.isInteger(n) && n >= min && n <= max ? n : null;
}

// Valida y guarda los cambios de un perfil hechos en la consola.
// Devuelve { ok: true, perfil } o { error }.
export async function guardarPerfil(env, cuerpo, actor) {
  const id = String((cuerpo && cuerpo.id) || '');
  if (!IDS.includes(id)) return { error: 'Perfil desconocido' };
  const actual = (await leerPerfiles(env))[id];

  const max = enteroEn(cuerpo.maxDispositivos, 1, 10);
  if (max === null) return { error: 'Equipos por clave: un número de 1 a 10' };
  let limite = actual.limiteClaves;
  if (id !== 'invitado') {
    limite = enteroEn(cuerpo.limiteClaves, 1, 20);
    if (limite === null) return { error: 'Claves nuevas por trimestre: un número de 1 a 20' };
  }
  let dias = actual.diasMax;
  if (id === 'invitado') {
    dias = enteroEn(cuerpo.diasMax, 1, 30);
    if (dias === null) return { error: 'Días máximos: un número de 1 a 30' };
  }
  let vlan = null;
  let rol = null;
  let unidades = '';
  if (id !== 'estudiante') {
    const textoVlan = String(cuerpo.vlan ?? '').trim();
    if (textoVlan) {
      vlan = enteroEn(textoVlan, 1, 4094);
      if (vlan === null) return { error: 'La VLAN debe ser un número de 1 a 4094' };
    }
    rol = String(cuerpo.rolMist || '').trim() || null;
    if (rol && !RE_ROL.test(rol)) return { error: 'El rol de Mist solo puede tener letras sin tildes, números, guion y guion bajo (sin espacios)' };
  }
  if (PERSONAL.includes(id)) {
    const lista = lineas(cuerpo.unidades).map((u) => (u.startsWith('/') ? u : '/' + u)).slice(0, 20);
    if (lista.some((u) => u.length > 200)) return { error: 'Una unidad organizativa es demasiado larga' };
    unidades = lista.join('\n');
  }
  let extra = { red: null, vlan: null, rol: null, max: null };
  if (PERSONAL.includes(id)) {
    const red = String(cuerpo.redExtra || '').trim();
    if (red) {
      if (!/^[A-Za-z0-9 _-]{1,32}$/.test(red)) return { error: 'El nombre de la red adicional solo puede tener letras sin tildes, números, espacio, guion y guion bajo' };
      const vlanE = enteroEn(cuerpo.vlanExtra, 1, 4094);
      if (vlanE === null) return { error: 'La VLAN de la red adicional debe ser un número de 1 a 4094' };
      const rolE = String(cuerpo.rolExtra || '').trim();
      if (!RE_ROL.test(rolE)) return { error: 'Pon el rol de Mist de la red adicional (letras sin tildes, números, guion; sin espacios)' };
      const maxE = enteroEn(cuerpo.maxExtra, 1, 10);
      if (maxE === null) return { error: 'Equipos de la red adicional: un número de 1 a 10' };
      extra = { red, vlan: vlanE, rol: rolE, max: maxE };
    }
  }
  const habilitado = !!cuerpo.habilitado;
  if (habilitado && id !== 'estudiante' && (vlan === null || !rol)) {
    return { error: 'Para habilitar este perfil pon su VLAN y su rol de Mist' };
  }
  if (habilitado && PERSONAL.includes(id) && !unidades) {
    return { error: 'Para habilitar este perfil indica al menos una unidad organizativa de Google' };
  }
  await ejecutar(
    env.DB,
    `UPDATE perfiles SET habilitado = ?, vlan = ?, rol_mist = ?, unidades = ?, max_dispositivos = ?, limite_claves = ?,
       dias_max = ?, red_extra = ?, vlan_extra = ?, rol_extra = ?, max_extra = ?, actualizado = ?, actor = ? WHERE id = ?`,
    habilitado ? 1 : 0, vlan, rol, unidades || null, max, limite, dias, extra.red, extra.vlan, extra.rol, extra.max, new Date().toISOString(), actor, id
  );
  return { ok: true, perfil: (await leerPerfiles(env))[id] };
}
