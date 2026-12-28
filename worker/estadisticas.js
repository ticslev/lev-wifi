// Estadísticas de la consola (/admin/api/estadisticas…).
//
//   GET /admin/api/estadisticas?periodo=hoy|7|30|90   resumen general y por roles
//   GET /admin/api/estadisticas/grupo?…               un curso o un rol (específicas)
//   GET /admin/api/estadisticas/equipos?q=&tipo=&coinciden=no   historial de equipos
//
// Todo sale de D1: claves, dispositivos (lo que Mist informa cada 15 min),
// muestras (equipos conectados por rol y grupo cada 15 min), invitados.
// Las horas y días se cuentan en hora de Ecuador (UTC−5, sin horario de verano).

import { todos, uno } from './db.js';
import { leerPerfiles, perfilPorUnidad, perfilListo } from './perfiles.js';
import { reglaDe, rolMist, etiquetaCurso, normalizarNivel, zonaDeAp, tipoDeEquipo, sistemaDe, esMacPrivada } from './reglas.js';
import { MOTIVOS, TIPOS_EQUIPO, nombreBonito } from './claves.js';
import { json, error } from './util.js';

const HORA = 3600 * 1000;
const DIA = 24 * HORA;
const DESFASE = -5 * HORA; // Ecuador
const TZ = '-5 hours';
const VEINTE_MIN = 20 * 60 * 1000;
const HORAS_DIA = [6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18];
const ORDEN_SO = ['Android', 'iOS / iPadOS', 'Windows', 'macOS', 'ChromeOS', 'Linux', 'Otro'];
const MOTIVOS_CAMBIO = [MOTIVOS.cambio, MOTIVOS.equipo, MOTIVOS.compartida];

// Las claves de invitados viven en la tabla invitados; para unir los equipos
// con su dueño se usan las dos.
const CLAVES_TODAS = `(SELECT id, correo, perfil, rol AS grupo, equipos, CASE WHEN revocada IS NULL THEN 1 ELSE 0 END AS activa FROM claves
  UNION ALL SELECT clave_id, correo, 'invitado', 'invitado', NULL, CASE WHEN estado = 'aprobada' THEN 1 ELSE 0 END FROM invitados WHERE clave_id IS NOT NULL)`;

function inicioDiaLocal(t) {
  return t - ((t + DESFASE) % DIA + DIA) % DIA;
}

function fechaLocal(iso) {
  return new Date(Date.parse(iso) + DESFASE).toISOString().slice(0, 10);
}

function rango(periodo) {
  const ahora = Date.now();
  const hoy = inicioDiaLocal(ahora);
  const dias = { hoy: 1, 7: 7, 30: 30, 90: 90 }[periodo] || 30;
  const desde = periodo === 'hoy' ? hoy : ahora - dias * DIA;
  return { ahora, hoy, dias, desde: new Date(desde).toISOString(), clave: periodo in { hoy: 1, 7: 1, 30: 1, 90: 1 } ? periodo : '30' };
}

function declarados(texto) {
  try { return JSON.parse(texto || '[]'); } catch { return []; }
}

function contar(lista, f) {
  const m = new Map();
  for (const x of lista) {
    const k = f(x);
    if (k == null) continue;
    m.set(k, (m.get(k) || 0) + 1);
  }
  return m;
}

function porcentajes(mapa) {
  const total = [...mapa.values()].reduce((s, n) => s + n, 0) || 1;
  return ORDEN_SO.filter((k) => mapa.get(k)).map((k) => ({ nombre: k, n: mapa.get(k), pct: Math.round(mapa.get(k) * 100 / total) }))
    .sort((a, b) => b.n - a.n);
}

// Promedio de equipos conectados por hora del día, a partir de las muestras.
async function promediosPorHora(env, desde, filtroGrupo = null) {
  const cond = filtroGrupo ? 'AND grupo = ?2' : '';
  const params = filtroGrupo ? [desde, filtroGrupo] : [desde];
  const [sumas, cuentas] = await Promise.all([
    todos(env.DB, `SELECT date(cuando, '${TZ}') AS d, CAST(strftime('%H', cuando, '${TZ}') AS INTEGER) AS h,
        CAST(strftime('%w', cuando, '${TZ}') AS INTEGER) AS w, perfil, SUM(equipos) AS n
      FROM muestras WHERE cuando >= ?1 ${cond} GROUP BY d, h, perfil`, ...params),
    todos(env.DB, `SELECT date(cuando, '${TZ}') AS d, CAST(strftime('%H', cuando, '${TZ}') AS INTEGER) AS h, COUNT(DISTINCT cuando) AS c
      FROM muestras WHERE cuando >= ?1 GROUP BY d, h`, desde),
  ]);
  const muestrasEn = new Map(cuentas.map((c) => [`${c.d}|${c.h}`, c.c]));
  // filas: { d, h, w, perfil, promedio }
  return sumas.map((s) => ({ ...s, promedio: s.n / (muestrasEn.get(`${s.d}|${s.h}`) || 1) }));
}

// ---------- Resumen general y por roles ----------

export async function estadisticasGenerales(env, url) {
  const r = rango(url.searchParams.get('periodo'));
  const ahoraIso = new Date(r.ahora).toISOString();
  const hace90 = new Date(r.ahora - 90 * DIA).toISOString();
  const hace30 = new Date(r.ahora - 30 * DIA).toISOString();
  const hace20 = r.ahora - VEINTE_MIN;
  const desdeEquipos = new Date(Math.min(Date.parse(r.desde), hace20)).toISOString();
  const finHoy = new Date(r.hoy + DIA).toISOString();
  const desdeHoras = r.clave === 'hoy' ? new Date(r.hoy - 7 * DIA).toISOString() : r.desde;

  const [perfiles, estudiantes, personal, activas, nuevas, claves90, revocadas, extras, equipos, horas, pendientes, inv, bloqueos] = await Promise.all([
    leerPerfiles(env),
    todos(env.DB, "SELECT correo, nivel, paralelo FROM (SELECT correo, nombre, nivel, paralelo FROM estudiantes WHERE correo NOT IN (SELECT correo FROM asignaciones) UNION ALL SELECT correo, COALESCE(nombre, correo), nivel, paralelo FROM asignaciones WHERE perfil = 'estudiante')"),
    todos(env.DB, "SELECT correo, unidad FROM personal WHERE estado = 'activo'"),
    todos(env.DB, 'SELECT correo, perfil FROM claves WHERE revocada IS NULL AND red IS NULL'),
    uno(env.DB, 'SELECT COUNT(*) AS n FROM (SELECT correo, MIN(creada) AS m FROM claves GROUP BY correo) WHERE m >= ?', r.desde),
    todos(env.DB, 'SELECT correo, perfil, creada, motivo FROM claves WHERE creada >= ?', hace90),
    todos(env.DB, "SELECT perfil, COUNT(*) AS n FROM claves WHERE revocada >= ? AND COALESCE(motivo_revocacion, '') NOT LIKE 'Reemplazada%' GROUP BY perfil", r.desde),
    todos(env.DB, 'SELECT correo, COUNT(*) AS n FROM extras WHERE cuando >= ? GROUP BY correo', hace90),
    todos(env.DB, `SELECT d.mac, d.correo, d.clave_id, d.nombre, d.fabricante, d.modelo, d.familia, d.so, d.ap, d.ultima, k.perfil, k.equipos, k.activa
      FROM dispositivos AS d JOIN ${CLAVES_TODAS} AS k ON k.id = d.clave_id WHERE d.ultima >= ?`, desdeEquipos),
    promediosPorHora(env, desdeHoras),
    uno(env.DB, "SELECT COUNT(*) AS n FROM solicitudes WHERE estado = 'pendiente'"),
    uno(env.DB, `SELECT SUM(estado = 'pendiente') AS pendientes,
        SUM(estado = 'aprobada' AND vence > ?1) AS activos,
        SUM(estado = 'aprobada' AND vence > ?1 AND vence <= ?2) AS vencenHoy,
        SUM(cuando >= ?3) AS pedidos,
        SUM(atendida >= ?3 AND clave_id IS NOT NULL) AS aprobados,
        SUM(estado = 'revocada' AND vence >= ?3) AS revocados
      FROM invitados`, ahoraIso, finHoy, r.desde),
    uno(env.DB, 'SELECT COUNT(*) AS n FROM bloqueos'),
  ]);

  const nivelDe = new Map(estudiantes.map((e) => [e.correo, e]));
  const enPeriodo = claves90.filter((k) => k.creada >= r.desde);

  // Equipos: ahora, en el período, tipos, sistemas, zonas, alertas.
  const ahora = equipos.filter((d) => Date.parse(d.ultima) >= hace20);
  const periodoEq = equipos.filter((d) => d.ultima >= r.desde);
  const macs = new Set(periodoEq.map((d) => d.mac));
  const activosEq = periodoEq.filter((d) => d.activa);
  const elegidos = new Map();
  const clavesActivasDecl = await todos(env.DB, "SELECT j.value AS tipo, COUNT(*) AS n FROM claves AS c, json_each(c.equipos) AS j WHERE c.revocada IS NULL AND c.equipos IS NOT NULL GROUP BY j.value");
  for (const f of clavesActivasDecl) elegidos.set(f.tipo, f.n);
  const detectados = contar(activosEq, (d) => tipoDeEquipo(d));
  const noCoinciden = new Set(
    activosEq.filter((d) => {
      const decl = declarados(d.equipos);
      return decl.length && !decl.includes(tipoDeEquipo(d));
    }).map((d) => d.clave_id)
  );
  const zonas = [...contar(ahora, (d) => zonaDeAp(d.ap) || 'Sin AP')].sort((a, b) => b[1] - a[1]).slice(0, 6)
    .map(([nombre, n]) => ({ nombre, n }));

  // Línea del día: hoy contra el promedio de los otros días con datos.
  const hoyFecha = fechaLocal(ahoraIso);
  const totalesDia = new Map(); // d|h → total
  for (const f of horas) totalesDia.set(`${f.d}|${f.h}`, (totalesDia.get(`${f.d}|${f.h}`) || 0) + f.promedio);
  const diasConDatos = [...new Set(horas.map((f) => f.d))].filter((d) => d !== hoyFecha);
  const serieHoy = HORAS_DIA.map((h) => (totalesDia.has(`${hoyFecha}|${h}`) ? Math.round(totalesDia.get(`${hoyFecha}|${h}`)) : null));
  const seriePromedio = HORAS_DIA.map((h) => {
    if (!diasConDatos.length) return null;
    const s = diasConDatos.reduce((acc, d) => acc + (totalesDia.get(`${d}|${h}`) || 0), 0);
    return Math.round(s / diasConDatos.length);
  });
  let pico = null;
  serieHoy.forEach((n, i) => { if (n != null && (!pico || n > pico.n)) pico = { n, hora: HORAS_DIA[i] }; });

  // Por rol y hora (promedio de los días con datos del período).
  const diasPeriodo = [...new Set(horas.filter((f) => r.clave !== 'hoy' || f.d === hoyFecha).map((f) => f.d))];
  const horasRol = {};
  for (const id of Object.keys(perfiles)) {
    horasRol[id] = HORAS_DIA.map((h) => {
      const filas = horas.filter((f) => f.perfil === id && f.h === h && diasPeriodo.includes(f.d));
      const s = filas.reduce((acc, f) => acc + f.promedio, 0);
      return diasPeriodo.length ? Math.round(s / diasPeriodo.length) : 0;
    });
  }

  // Claves por día.
  const diasSerie = Math.max(r.dias, 7);
  const porDia = contar(claves90.filter((k) => Date.parse(k.creada) >= r.hoy - (diasSerie - 1) * DIA), (k) => fechaLocal(k.creada));
  const clavesPorDia = [];
  for (let i = diasSerie - 1; i >= 0; i--) {
    const fecha = fechaLocal(new Date(r.hoy - i * DIA + HORA).toISOString());
    clavesPorDia.push({ fecha, n: porDia.get(fecha) || 0 });
  }

  // Alertas de límite.
  const usadas90 = contar(claves90.filter((k) => k.motivo !== MOTIVOS.ti), (k) => k.correo);
  const perfilDeCorreo = new Map(activas.map((a) => [a.correo, a.perfil]));
  for (const k of claves90) if (!perfilDeCorreo.has(k.correo)) perfilDeCorreo.set(k.correo, k.perfil);
  const extrasDe = new Map(extras.map((e) => [e.correo, e.n]));
  let alLimite = 0;
  for (const [correo, n] of usadas90) {
    const p = perfiles[perfilDeCorreo.get(correo)] || perfiles.estudiante;
    if (n >= p.limiteClaves + (extrasDe.get(correo) || 0)) alLimite++;
  }
  const en30 = contar(claves90.filter((k) => k.creada >= hace30), (k) => k.correo);
  const masDe3 = [...en30.values()].filter((n) => n > 3).length;

  // Roles.
  const conClave = contar(activas, (a) => a.perfil);
  const personasPerfil = contar(activas, (a) => a.perfil); // claves activas = una por persona
  const clavesRol = contar(enPeriodo, (k) => k.perfil);
  const cambiosRol = contar(enPeriodo.filter((k) => MOTIVOS_CAMBIO.includes(k.motivo)), (k) => k.perfil);
  const revRol = new Map(revocadas.map((x) => [x.perfil, x.n]));
  const ahoraRol = contar(ahora, (d) => d.perfil);
  const soRol = {};
  for (const id of [...Object.keys(perfiles), 'todos']) {
    soRol[id] = porcentajes(contar(periodoEq.filter((d) => id === 'todos' || d.perfil === id), (d) => sistemaDe(d)));
  }
  const tipoRol = {};
  for (const id of Object.keys(perfiles)) {
    const t = [...contar(periodoEq.filter((d) => d.perfil === id), (d) => tipoDeEquipo(d))].sort((a, b) => b[1] - a[1])[0];
    tipoRol[id] = t ? TIPOS_EQUIPO[t[0]] : null;
  }
  const habilitadosEst = estudiantes.filter((e) => reglaDe(e.nivel)).length;
  const perfilDe = new Map();
  for (const p of personal) { const x = perfilPorUnidad(perfiles, p.unidad); if (x) perfilDe.set(p.correo, x.id); }
  for (const p of await todos(env.DB, 'SELECT correo, perfil FROM personal_listado')) perfilDe.set(p.correo, p.perfil);
  for (const a of await todos(env.DB, "SELECT correo, perfil FROM asignaciones WHERE perfil <> 'estudiante'")) perfilDe.set(a.correo, a.perfil);
  const conocidos = contar([...perfilDe.values()], (x) => x);
  const roles = Object.values(perfiles).map((p) => {
    const esInv = p.id === 'invitado';
    const total = p.id === 'estudiante' ? habilitadosEst : esInv ? (inv.pedidos || 0) : (conocidos.get(p.id) || 0);
    const con = esInv ? (inv.activos || 0) : (personasPerfil.get(p.id) || 0);
    return {
      id: p.id,
      nombre: p.nombre,
      listo: perfilListo(p),
      vlan: p.id === 'estudiante' ? '94–98' : p.vlan,
      rolMist: p.id === 'estudiante' ? 'Por curso' : p.rolMist,
      total,
      totalTexto: p.id === 'estudiante' ? 'habilitados' : esInv ? 'pedidos' : 'conocidos',
      conClave: con,
      cobertura: total ? Math.round(con * 100 / total) : null,
      equiposAhora: ahoraRol.get(p.id) || 0,
      claves: esInv ? (inv.aprobados || 0) : (clavesRol.get(p.id) || 0),
      cambios: cambiosRol.get(p.id) || 0,
      revocadas: esInv ? (inv.revocados || 0) : (revRol.get(p.id) || 0),
      porClave: p.maxDispositivos,
      tipoFrecuente: tipoRol[p.id],
    };
  });

  // Niveles de estudiantes.
  const niveles = new Map();
  for (const e of estudiantes) {
    const n = normalizarNivel(e.nivel);
    if (!niveles.has(n)) niveles.set(n, { nivel: e.nivel, vlan: reglaDe(e.nivel) ? reglaDe(e.nivel).vlan : null, estudiantes: 0, conClave: 0, equiposAhora: 0, claves: 0 });
    niveles.get(n).estudiantes++;
  }
  const sumar = (correo, campo) => {
    const e = nivelDe.get(correo);
    if (e) niveles.get(normalizarNivel(e.nivel))[campo]++;
  };
  for (const a of activas) if (a.perfil === 'estudiante') sumar(a.correo, 'conClave');
  for (const d of ahora) if (d.perfil === 'estudiante') sumar(d.correo, 'equiposAhora');
  for (const k of enPeriodo) if (k.perfil === 'estudiante') sumar(k.correo, 'claves');
  const orden = (n) => {
    const m = normalizarNivel(n).match(/^(\d+)/);
    const base = m ? Number(m[1]) : -1;
    return normalizarNivel(n).endsWith('BGU') ? 100 + base : base;
  };
  const listaNiveles = [...niveles.values()].filter((n) => n.vlan !== null).sort((a, b) => orden(a.nivel) - orden(b.nivel))
    .map((n) => ({ ...n, nivel: etiquetaCurso(n.nivel, '').replace(/ ·\s*$/, '') }));

  const totalConClave = [...conClave.values()].reduce((s, n) => s + n, 0) + (inv.activos || 0);
  return json({
    periodo: r.clave,
    generado: ahoraIso,
    ultimaMuestra: (await uno(env.DB, 'SELECT MAX(cuando) AS c FROM muestras')).c,
    kpi: {
      personasConClave: totalConClave,
      personasNuevas: nuevas ? nuevas.n : 0,
      equiposAhora: ahora.length,
      pico,
      claves: enPeriodo.length,
      cambios: enPeriodo.filter((k) => MOTIVOS_CAMBIO.includes(k.motivo)).length,
      equiposRegistrados: macs.size,
      mensajes: pendientes ? pendientes.n : 0,
      invitadosPendientes: inv.pendientes || 0,
    },
    dia: { horas: HORAS_DIA, hoy: serieHoy, promedio: seriePromedio, diasPromedio: diasConDatos.length },
    clavesPorDia,
    tipos: Object.keys(TIPOS_EQUIPO).map((t) => ({ tipo: t, nombre: TIPOS_EQUIPO[t], elegido: elegidos.get(t) || 0, detectado: detectados.get(t) || 0 })),
    zonas,
    alertas: {
      noCoinciden: noCoinciden.size,
      alLimite,
      masDe3,
      bloqueadas: bloqueos ? bloqueos.n : 0,
      invitadosVencenHoy: inv.vencenHoy || 0,
    },
    roles,
    horasRol: { horas: HORAS_DIA, series: horasRol, dias: diasPeriodo.length },
    sistemas: soRol,
    niveles: listaNiveles,
  });
}

// ---------- Específicas: un curso o un rol ----------

export async function estadisticasGrupo(env, url) {
  const r = rango(url.searchParams.get('periodo'));
  const perfilId = url.searchParams.get('perfil') || 'estudiante';
  const nivelQ = url.searchParams.get('nivel') || '';
  const paraleloQ = url.searchParams.get('paralelo') || '';
  const perfiles = await leerPerfiles(env);
  const perfil = perfiles[perfilId];
  if (!perfil) return error('Rol desconocido');

  const cursos = await todos(env.DB, "SELECT nivel, paralelo, COUNT(*) AS n FROM (SELECT correo, nombre, nivel, paralelo FROM estudiantes WHERE correo NOT IN (SELECT correo FROM asignaciones) UNION ALL SELECT correo, COALESCE(nombre, correo), nivel, paralelo FROM asignaciones WHERE perfil = 'estudiante') GROUP BY nivel, paralelo");
  const opciones = cursos.filter((c) => reglaDe(c.nivel)).map((c) => ({ nivel: c.nivel, paralelo: c.paralelo, etiqueta: etiquetaCurso(c.nivel, c.paralelo) }));

  let personas = [];
  let grupo = null;
  let titulo = perfil.nombre;
  let vlan = perfil.vlan;
  if (perfilId === 'estudiante') {
    const elegido = opciones.find((o) => o.nivel === nivelQ && o.paralelo === paraleloQ) || opciones[0];
    if (!elegido) return json({ opciones, perfil: perfilId, personas: [], vacio: true });
    personas = (await todos(env.DB, "SELECT correo, nombre FROM (SELECT correo, nombre, nivel, paralelo FROM estudiantes WHERE correo NOT IN (SELECT correo FROM asignaciones) UNION ALL SELECT correo, COALESCE(nombre, correo), nivel, paralelo FROM asignaciones WHERE perfil = 'estudiante') WHERE nivel = ? AND paralelo = ?", elegido.nivel, elegido.paralelo))
      .map((p) => ({ correo: p.correo, nombre: nombreBonito(p.nombre) }));
    grupo = rolMist(elegido.nivel, elegido.paralelo);
    titulo = elegido.etiqueta;
    vlan = reglaDe(elegido.nivel).vlan;
  } else if (perfilId === 'invitado') {
    personas = (await todos(env.DB, "SELECT correo, nombre FROM invitados WHERE clave_id IS NOT NULL AND atendida >= ? ORDER BY atendida DESC LIMIT 200", r.desde))
      .map((p) => ({ correo: p.correo, nombre: p.nombre }));
    grupo = 'invitado';
  } else {
    const pers = await todos(env.DB, "SELECT correo, nombre, unidad FROM personal WHERE estado = 'activo'");
    const asig = await todos(env.DB, 'SELECT correo, nombre, perfil FROM asignaciones');
    const manual = new Map(asig.map((a) => [a.correo, a]));
    const listado = await todos(env.DB, 'SELECT correo, nombre, perfil FROM personal_listado');
    const enListado = new Set(listado.map((p) => p.correo));
    personas = pers.filter((p) => { if (manual.has(p.correo) || enListado.has(p.correo)) return false; const x = perfilPorUnidad(perfiles, p.unidad); return x && x.id === perfilId; })
      .map((p) => ({ correo: p.correo, nombre: p.nombre || p.correo, unidad: p.unidad }))
      .concat(listado.filter((p) => p.perfil === perfilId && !manual.has(p.correo)).map((p) => ({ correo: p.correo, nombre: p.nombre })))
      .concat(asig.filter((a) => a.perfil === perfilId).map((a) => ({ correo: a.correo, nombre: a.nombre || a.correo })));
    grupo = perfil.rolMist;
  }
  const correos = JSON.stringify(personas.map((p) => p.correo));
  const hace90 = new Date(r.ahora - 90 * DIA).toISOString();
  const desdeMapa = new Date(Math.min(Date.parse(r.desde), r.ahora - 7 * DIA)).toISOString();

  const [activas, usadas, extras, bloqueos, claves, equipos, horas] = await Promise.all([
    perfilId === 'invitado'
      ? todos(env.DB, "SELECT clave_id AS id, correo, NULL AS equipos, atendida AS creada FROM invitados WHERE estado = 'aprobada' AND vence > ? AND correo IN (SELECT value FROM json_each(?))", new Date(r.ahora).toISOString(), correos)
      : todos(env.DB, 'SELECT id, correo, equipos, creada FROM claves WHERE revocada IS NULL AND red IS NULL AND correo IN (SELECT value FROM json_each(?))', correos),
    todos(env.DB, 'SELECT correo, COUNT(*) AS n FROM claves WHERE creada >= ? AND motivo <> ? AND correo IN (SELECT value FROM json_each(?)) GROUP BY correo', hace90, MOTIVOS.ti, correos),
    todos(env.DB, 'SELECT correo, COUNT(*) AS n FROM extras WHERE cuando >= ? AND correo IN (SELECT value FROM json_each(?)) GROUP BY correo', hace90, correos),
    todos(env.DB, 'SELECT correo FROM bloqueos WHERE correo IN (SELECT value FROM json_each(?))', correos),
    uno(env.DB, 'SELECT COUNT(*) AS n FROM claves WHERE creada >= ? AND correo IN (SELECT value FROM json_each(?))', r.desde, correos),
    todos(env.DB, `SELECT d.correo, d.clave_id, d.nombre, d.fabricante, d.modelo, d.familia, d.so, d.ap, d.ultima
      FROM dispositivos AS d WHERE d.correo IN (SELECT value FROM json_each(?)) AND d.ultima >= ? ORDER BY d.ultima DESC`, correos, desdeMapa),
    grupo ? promediosPorHora(env, desdeMapa, grupo) : Promise.resolve([]),
  ]);

  const activaDe = new Map(activas.map((a) => [a.correo, a]));
  const usadasDe = new Map(usadas.map((u) => [u.correo, u.n]));
  const extrasDe = new Map(extras.map((e) => [e.correo, e.n]));
  const bloq = new Set(bloqueos.map((b) => b.correo));
  const hace20 = r.ahora - VEINTE_MIN;
  const limite = perfilId === 'invitado' ? null : perfil.limiteClaves;
  let alertas = 0;
  const filas = personas.map((p) => {
    const a = activaDe.get(p.correo);
    const eq = a ? equipos.find((d) => d.clave_id === a.id) : null;
    const decl = a ? declarados(a.equipos) : [];
    const tipo = eq ? tipoDeEquipo(eq) : null;
    const noCoincide = !!(eq && decl.length && !decl.includes(tipo));
    const lim = limite == null ? null : limite + (extrasDe.get(p.correo) || 0);
    const usadasN = usadasDe.get(p.correo) || 0;
    if (noCoincide || (lim != null && usadasN >= lim)) alertas++;
    return {
      correo: p.correo,
      nombre: p.nombre,
      estado: bloq.has(p.correo) ? 'bloqueada' : a ? 'activa' : 'sin-clave',
      eligio: decl.map((t) => TIPOS_EQUIPO[t]).join(', ') || null,
      equipo: eq ? [[eq.fabricante, eq.modelo || eq.familia].filter(Boolean).join(' ') || eq.nombre || 'Equipo', eq.so].filter(Boolean).join(' · ') : null,
      noCoincide,
      conectado: !!(eq && Date.parse(eq.ultima) >= hace20),
      ultima: eq ? eq.ultima : null,
      zona: eq ? zonaDeAp(eq.ap) : null,
      usadas: usadasN,
      limite: lim,
    };
  }).sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));

  // Mapa de días (lunes a viernes) y horas.
  const horasMapa = [7, 8, 9, 10, 11, 12, 13, 14, 15];
  const porWh = new Map();
  for (const f of horas) {
    const k = `${f.w}|${f.h}`;
    const x = porWh.get(k) || { s: 0, dias: new Set() };
    x.s += f.promedio; x.dias.add(f.d);
    porWh.set(k, x);
  }
  const NOMBRES = { 1: 'Lun', 2: 'Mar', 3: 'Mié', 4: 'Jue', 5: 'Vie' };
  const mapa = [1, 2, 3, 4, 5].map((w) => ({
    dia: NOMBRES[w],
    celdas: horasMapa.map((h) => { const x = porWh.get(`${w}|${h}`); return x ? Math.round(x.s / x.dias.size) : 0; }),
  }));
  const zonas = [...contar(equipos.filter((d) => d.ultima >= r.desde), (d) => zonaDeAp(d.ap) || 'Sin AP')].sort((a, b) => b[1] - a[1]).slice(0, 6);
  const totalZonas = zonas.reduce((s, z) => s + z[1], 0) || 1;
  // Horas de uso: cada muestra son 15 minutos de un equipo conectado.
  const diasConDatos = new Set(horas.filter((f) => f.d >= fechaLocal(r.desde)).map((f) => f.d)).size;
  const equipoHoras = horas.filter((f) => f.d >= fechaLocal(r.desde)).reduce((s, f) => s + f.promedio, 0); // promedio por hora = equipos·hora
  const conClave = filas.filter((f) => f.estado === 'activa').length;

  return json({
    opciones,
    perfil: perfilId,
    titulo,
    vlan,
    rolMist: grupo,
    kpi: {
      personas: personas.length,
      conClave,
      equiposAhora: filas.filter((f) => f.conectado).length,
      claves: claves ? claves.n : 0,
      horasUso: conClave && diasConDatos ? Math.round(equipoHoras / diasConDatos / conClave * 10) / 10 : null,
      alertas,
    },
    mapa: { horas: horasMapa, dias: mapa },
    zonas: zonas.map(([nombre, n]) => ({ nombre, n, pct: Math.round(n * 100 / totalZonas) })),
    personas: filas,
  });
}

// ---------- Historial de equipos ----------

export async function estadisticasEquipos(env, url) {
  const ahora = Date.now();
  const q = String(url.searchParams.get('q') || '').trim().toLowerCase().slice(0, 60);
  const tipo = url.searchParams.get('tipo') || '';
  const soloNoCoinciden = url.searchParams.get('coinciden') === 'no';
  const hace30 = new Date(ahora - 30 * DIA).toISOString();
  const hace7 = new Date(ahora - 7 * DIA).toISOString();

  const base = `SELECT d.mac, d.correo, d.clave_id, d.nombre, d.fabricante, d.modelo, d.familia, d.so, d.ap, d.primera, d.ultima,
      k.perfil, k.equipos, k.activa,
      COALESCE(e.nombre, p.nombre, i.nombre) AS persona, e.nivel, e.paralelo
    FROM dispositivos AS d
    JOIN ${CLAVES_TODAS} AS k ON k.id = d.clave_id
    LEFT JOIN estudiantes AS e ON e.correo = d.correo
    LEFT JOIN personal AS p ON p.correo = d.correo
    LEFT JOIN invitados AS i ON i.clave_id = d.clave_id`;
  const like = `%${q.replace(/[%_]/g, '')}%`;
  const [ultimos30, lista, perfiles] = await Promise.all([
    todos(env.DB, `SELECT d.mac, d.primera, d.nombre, d.fabricante, d.modelo, d.familia, d.so, k.equipos, k.activa
      FROM dispositivos AS d JOIN ${CLAVES_TODAS} AS k ON k.id = d.clave_id WHERE d.ultima >= ?`, hace30),
    todos(env.DB, `${base} ${q ? `WHERE lower(d.mac) LIKE ?1 OR lower(COALESCE(d.fabricante,'')) LIKE ?1 OR lower(COALESCE(d.modelo,'')) LIKE ?1
        OR lower(COALESCE(d.nombre,'')) LIKE ?1 OR lower(d.correo) LIKE ?1 OR lower(COALESCE(e.nombre, p.nombre, i.nombre, '')) LIKE ?1` : ''}
      ORDER BY d.ultima DESC LIMIT 1000`, ...(q ? [like] : [])),
    leerPerfiles(env),
  ]);

  const macs = new Map();
  for (const d of ultimos30) {
    const m = macs.get(d.mac) || { primera: d.primera, d };
    if (d.primera < m.primera) m.primera = d.primera;
    macs.set(d.mac, m);
  }
  const noCoincide = (d) => {
    const decl = declarados(d.equipos);
    return !!(d.activa && decl.length && !decl.includes(tipoDeEquipo(d)));
  };
  const marcas = [...contar([...macs.values()], (m) => m.d.fabricante || 'Sin dato')].sort((a, b) => b[1] - a[1]).slice(0, 6)
    .map(([nombre, n]) => ({ nombre, n }));
  const hace20 = ahora - VEINTE_MIN;
  const filas = lista
    .map((d) => {
      const t = tipoDeEquipo(d);
      const decl = declarados(d.equipos);
      return {
        mac: d.mac,
        nombre: d.nombre,
        equipo: [d.fabricante, d.modelo || d.familia].filter(Boolean).join(' ') || d.nombre || 'Equipo',
        so: d.so,
        privada: esMacPrivada(d.mac),
        tipo: t,
        tipoNombre: TIPOS_EQUIPO[t],
        eligio: decl.map((x) => TIPOS_EQUIPO[x]).join(', ') || null,
        noCoincide: noCoincide(d),
        persona: d.persona ? (d.perfil === 'estudiante' ? nombreBonito(d.persona) : d.persona) : d.correo,
        correo: d.correo,
        detalle: d.nivel ? etiquetaCurso(d.nivel, d.paralelo) : (perfiles[d.perfil] ? perfiles[d.perfil].nombre : d.perfil),
        clave: d.activa ? 'actual' : 'anterior',
        primera: d.primera,
        ultima: d.ultima,
        conectado: Date.parse(d.ultima) >= hace20,
        ap: d.ap,
      };
    })
    .filter((f) => (!tipo || f.tipo === tipo) && (!soloNoCoinciden || f.noCoincide))
    .slice(0, 300);

  const unicos = [...macs.values()];
  return json({
    kpi: {
      registrados: unicos.length,
      nuevos: unicos.filter((m) => m.primera >= hace7).length,
      privadas: unicos.length ? Math.round(unicos.filter((m) => esMacPrivada(m.d.mac)).length * 100 / unicos.length) : 0,
      noCoinciden: new Set(ultimos30.filter(noCoincide).map((d) => d.mac)).size,
    },
    marcas,
    equipos: filas,
  });
}
