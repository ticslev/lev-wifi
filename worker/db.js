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
];

let listo = null;

export function asegurarEsquema(db) {
  if (!db) throw new Error('Falta el binding DB (base D1 lev-wifi) en wrangler.jsonc');
  if (!listo) {
    listo = db.batch(ESQUEMA.map((sql) => db.prepare(sql))).catch((e) => {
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
