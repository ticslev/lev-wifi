// Base de datos D1 "lev-wifi" (binding DB). Las tablas se crean solas.
//
// No guarda frases de contraseña: esas viven solo en Mist.

const ESQUEMA = [
  // Listado de estudiantes importado desde el Excel (correo → curso).
  `CREATE TABLE IF NOT EXISTS estudiantes (
    correo TEXT PRIMARY KEY,
    nombre TEXT,
    nivel TEXT NOT NULL,
    paralelo TEXT NOT NULL,
    importado TEXT NOT NULL
  )`,
  // Cada clave que el portal creó en Mist.
  `CREATE TABLE IF NOT EXISTS claves (
    id TEXT PRIMARY KEY,
    correo TEXT NOT NULL,
    nombre_mist TEXT,
    rol TEXT,
    vlan INTEGER,
    creada TEXT NOT NULL,
    motivo TEXT,
    revocada TEXT,
    motivo_revocacion TEXT
  )`,
  `CREATE INDEX IF NOT EXISTS claves_correo ON claves (correo, creada)`,
  // Registro de lo que pasa (quién hizo qué y cuándo).
  `CREATE TABLE IF NOT EXISTS eventos (
    id INTEGER PRIMARY KEY,
    cuando TEXT NOT NULL,
    correo TEXT,
    actor TEXT,
    accion TEXT NOT NULL,
    detalle TEXT
  )`,
  `CREATE INDEX IF NOT EXISTS eventos_correo ON eventos (correo, cuando)`,
  // Claves extra que TI aprueba cuando un estudiante llegó al límite.
  `CREATE TABLE IF NOT EXISTS extras (
    id INTEGER PRIMARY KEY,
    correo TEXT NOT NULL,
    cuando TEXT NOT NULL,
    actor TEXT,
    motivo TEXT
  )`,
  // Estudiantes a los que TI les quitó el acceso al portal.
  `CREATE TABLE IF NOT EXISTS bloqueos (
    correo TEXT PRIMARY KEY,
    cuando TEXT NOT NULL,
    actor TEXT,
    motivo TEXT
  )`,
  // Equipos que se han conectado con cada clave del portal (lo informa Mist).
  `CREATE TABLE IF NOT EXISTS dispositivos (
    mac TEXT NOT NULL,
    clave_id TEXT NOT NULL,
    correo TEXT NOT NULL,
    nombre TEXT,
    fabricante TEXT,
    modelo TEXT,
    familia TEXT,
    so TEXT,
    ap TEXT,
    primera TEXT NOT NULL,
    ultima TEXT NOT NULL,
    PRIMARY KEY (mac, clave_id)
  )`,
  `CREATE INDEX IF NOT EXISTS dispositivos_correo ON dispositivos (correo, ultima)`,
  // Aceptación de la política de uso (una fila por estudiante).
  `CREATE TABLE IF NOT EXISTS aceptaciones (
    correo TEXT PRIMARY KEY,
    version TEXT NOT NULL,
    cuando TEXT NOT NULL
  )`,
  // Mensajes de estudiantes al área de TI.
  `CREATE TABLE IF NOT EXISTS solicitudes (
    id INTEGER PRIMARY KEY,
    correo TEXT NOT NULL,
    tema TEXT NOT NULL,
    mensaje TEXT,
    cuando TEXT NOT NULL,
    estado TEXT NOT NULL DEFAULT 'pendiente',
    respuesta TEXT,
    atendida TEXT,
    atendida_por TEXT
  )`,
  `CREATE INDEX IF NOT EXISTS solicitudes_estado ON solicitudes (estado, cuando)`,
  `CREATE INDEX IF NOT EXISTS solicitudes_correo ON solicitudes (correo, cuando)`,
  // Ajustes que TI cambia desde la consola (por ejemplo, el aviso del portal).
  `CREATE TABLE IF NOT EXISTS ajustes (
    clave TEXT PRIMARY KEY,
    valor TEXT,
    cuando TEXT,
    actor TEXT
  )`,
  // Perfiles de red (roles): VLAN, rol en Mist, unidades de Google y límites.
  // Se editan en la consola, pestaña «Roles».
  `CREATE TABLE IF NOT EXISTS perfiles (
    id TEXT PRIMARY KEY,
    nombre TEXT NOT NULL,
    orden INTEGER NOT NULL,
    habilitado INTEGER NOT NULL DEFAULT 0,
    vlan INTEGER,
    rol_mist TEXT,
    unidades TEXT,
    max_dispositivos INTEGER NOT NULL DEFAULT 1,
    limite_claves INTEGER NOT NULL DEFAULT 3,
    dias_max INTEGER,
    actualizado TEXT,
    actor TEXT
  )`,
  `INSERT OR IGNORE INTO perfiles (id, nombre, orden, habilitado, max_dispositivos, limite_claves, dias_max) VALUES
    ('estudiante', 'Estudiante', 1, 1, 1, 3, NULL),
    ('profesor', 'Profesor', 2, 0, 2, 3, NULL),
    ('directivo', 'Directivo', 3, 0, 2, 3, NULL),
    ('administrativo', 'Administrativo', 4, 0, 2, 3, NULL),
    ('invitado', 'Invitado', 5, 0, 1, 1, 7)`,
  // Personal (cuentas que no están en el listado de estudiantes): la unidad
  // organizativa de Google, consultada como máximo cada 12 horas.
  `CREATE TABLE IF NOT EXISTS personal (
    correo TEXT PRIMARY KEY,
    nombre TEXT,
    unidad TEXT,
    estado TEXT NOT NULL,
    verificado TEXT NOT NULL
  )`,
  // Pedidos de acceso de invitados (formulario público, aprobación de TI).
  // token guarda el SHA-256 del enlace privado del invitado, no el enlace.
  `CREATE TABLE IF NOT EXISTS invitados (
    id INTEGER PRIMARY KEY,
    token TEXT NOT NULL UNIQUE,
    nombre TEXT NOT NULL,
    correo TEXT NOT NULL,
    telefono TEXT,
    procedencia TEXT,
    motivo TEXT NOT NULL,
    dias INTEGER NOT NULL,
    cuando TEXT NOT NULL,
    origen TEXT,
    estado TEXT NOT NULL DEFAULT 'pendiente',
    respuesta TEXT,
    atendida TEXT,
    atendida_por TEXT,
    clave_id TEXT,
    vence TEXT
  )`,
  `CREATE INDEX IF NOT EXISTS invitados_estado ON invitados (estado, cuando)`,
  `CREATE INDEX IF NOT EXISTS invitados_origen ON invitados (origen, cuando)`,
  // Cada 15 minutos: equipos conectados por rol y grupo (curso o rol de Mist).
  // Es la base de los gráficos por hora de la consola. Se guarda 90 días.
  `CREATE TABLE IF NOT EXISTS muestras (
    cuando TEXT NOT NULL,
    perfil TEXT NOT NULL,
    grupo TEXT NOT NULL,
    equipos INTEGER NOT NULL,
    PRIMARY KEY (cuando, perfil, grupo)
  )`,
  `CREATE INDEX IF NOT EXISTS muestras_grupo ON muestras (grupo, cuando)`,
  // Rol (y curso) asignado a mano por TI. Manda sobre el listado y sobre Google.
  `CREATE TABLE IF NOT EXISTS asignaciones (
    correo TEXT PRIMARY KEY,
    nombre TEXT,
    perfil TEXT NOT NULL,
    nivel TEXT,
    paralelo TEXT,
    origen TEXT NOT NULL DEFAULT 'manual',
    cuando TEXT NOT NULL,
    actor TEXT
  )`,
  // Pedidos de acceso: una cuenta del colegio sin rol pide el suyo desde el portal.
  `CREATE TABLE IF NOT EXISTS pedidos_acceso (
    id INTEGER PRIMARY KEY,
    correo TEXT NOT NULL,
    nombre TEXT,
    perfil TEXT NOT NULL,
    nivel TEXT,
    paralelo TEXT,
    mensaje TEXT,
    cuando TEXT NOT NULL,
    estado TEXT NOT NULL DEFAULT 'pendiente',
    respuesta TEXT,
    atendido TEXT,
    atendido_por TEXT
  )`,
  `CREATE INDEX IF NOT EXISTS pedidos_acceso_estado ON pedidos_acceso (estado, cuando)`,
  // Listado de personal importado desde AsistApp (sin cédula ni horario).
  // Su rol manda sobre la unidad de Google, no sobre el asignado a mano.
  `CREATE TABLE IF NOT EXISTS personal_listado (
    correo TEXT PRIMARY KEY,
    nombre TEXT NOT NULL,
    cargo TEXT,
    departamento TEXT,
    perfil TEXT NOT NULL,
    mac TEXT,
    asistencia INTEGER NOT NULL DEFAULT 0,
    importado TEXT NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS pedidos_acceso_correo ON pedidos_acceso (correo, cuando)`,
  `CREATE INDEX IF NOT EXISTS dispositivos_ultima ON dispositivos (ultima)`,
];

// Columnas agregadas después de la primera versión.
async function migrar(db) {
  const cols = await db.prepare('PRAGMA table_info(claves)').all();
  const nombres = new Set((cols.results || []).map((c) => c.name));
  if (!nombres.has('perfil')) {
    await db.prepare("ALTER TABLE claves ADD COLUMN perfil TEXT NOT NULL DEFAULT 'estudiante'").run();
  }
  // Tipos de equipo que la persona dijo que usaría con la clave (JSON: ["celular"]).
  if (!nombres.has('equipos')) {
    await db.prepare('ALTER TABLE claves ADD COLUMN equipos TEXT').run();
  }
  // Red de la clave: NULL = la red principal (MIST_SSID); si no, el SSID de la
  // red adicional del rol (p. ej. LEV_MOVIL para el celular de asistencia).
  if (!nombres.has('red')) {
    await db.prepare('ALTER TABLE claves ADD COLUMN red TEXT').run();
  }
  const colsP = await db.prepare('PRAGMA table_info(perfiles)').all();
  const nombresP = new Set((colsP.results || []).map((c) => c.name));
  if (!nombresP.has('red_extra')) {
    for (const sql of [
      'ALTER TABLE perfiles ADD COLUMN red_extra TEXT',
      'ALTER TABLE perfiles ADD COLUMN vlan_extra INTEGER',
      'ALTER TABLE perfiles ADD COLUMN rol_extra TEXT',
      'ALTER TABLE perfiles ADD COLUMN max_extra INTEGER',
      // Lo definido por TI (dic 2026): todo el personal tiene una segunda clave
      // para el celular de asistencia en LEV_MOVIL (VLAN 30, 1 equipo); los
      // profesores usan la VLAN 30 en LEV con hasta 4 equipos.
      "UPDATE perfiles SET red_extra = 'LEV_MOVIL', vlan_extra = 30, rol_extra = 'Asistencia', max_extra = 1 WHERE id IN ('profesor', 'directivo', 'administrativo')",
      "UPDATE perfiles SET vlan = COALESCE(vlan, 30), rol_mist = COALESCE(rol_mist, 'Profesores'), max_dispositivos = 4 WHERE id = 'profesor'",
    ]) await db.prepare(sql).run();
  }
}

let listo = null;

export function asegurarEsquema(db) {
  if (!db) throw new Error('Falta el binding DB (base D1 lev-wifi) en wrangler.jsonc');
  if (!listo) {
    listo = db.batch(ESQUEMA.map((sql) => db.prepare(sql))).then(() => migrar(db)).catch((e) => {
      listo = null;
      throw e;
    });
  }
  return listo;
}

export async function uno(db, sql, ...params) {
  return db.prepare(sql).bind(...params).first();
}

export async function todos(db, sql, ...params) {
  const r = await db.prepare(sql).bind(...params).all();
  return r.results || [];
}

export async function ejecutar(db, sql, ...params) {
  return db.prepare(sql).bind(...params).run();
}

export async function registrarEvento(db, { correo = null, actor = null, accion, detalle = null }) {
  await ejecutar(
    db,
    'INSERT INTO eventos (cuando, correo, actor, accion, detalle) VALUES (?, ?, ?, ?, ?)',
    new Date().toISOString(), correo, actor, accion, detalle == null ? null : JSON.stringify(detalle)
  );
}
