// Llena una base SQLite de prueba con datos ficticios para ver las
// estadísticas de la consola. Uso (con el servidor local ya iniciado una vez
// con SQLITE=/tmp/lev.db para que cree las tablas):
//   node pruebas/datos-estadisticas.mjs /tmp/lev.db
// Todos los nombres y correos son inventados.

import { DatabaseSync } from 'node:sqlite';

const db = new DatabaseSync(process.argv[2] || '/tmp/lev.db');
let semilla = 7;
const azar = () => { semilla = (semilla * 16807) % 2147483647; return (semilla - 1) / 2147483646; };
const elegir = (lista) => lista[Math.floor(azar() * lista.length)];
const AHORA = Date.now();
const MIN = 60000, HORA = 60 * MIN, DIA = 24 * HORA;
const iso = (t) => new Date(t).toISOString();
const mac = (privada) => {
  const b = Array.from({ length: 6 }, () => Math.floor(azar() * 256));
  b[0] = privada ? (b[0] | 2) & 0xfe : b[0] & 0xfc;
  return b.map((x) => x.toString(16).padStart(2, '0')).join('');
};

const NIVELES = ['7MO EGB', '8VO EGB', '9NO EGB', '10MO EGB', '1RO BGU', '2DO BGU', '3RO BGU'];
const PARALELOS = ['HONESTOS', 'POSITIVOS', 'SOLIDARIOS'];
const NOMBRES = ['SOFÍA', 'MATEO', 'VALENTINA', 'SAMUEL', 'CAMILA', 'JOAQUÍN', 'EMILIA', 'DANIEL', 'ISABELLA', 'TOMÁS', 'MARTINA', 'NICOLÁS'];
const APELLIDOS = ['ANDRADE', 'BENÍTEZ', 'CEDEÑO', 'DÍAZ', 'ESPINOZA', 'FLORES', 'GUERRERO', 'HIDALGO', 'IBARRA', 'JARAMILLO', 'LOOR', 'MOREIRA', 'NARVÁEZ', 'ORTIZ', 'PAREDES'];
const APS = ['AP_BACHI_P2_01', 'AP_BACHI_P2_02', 'AP_BACHI_P4_01', 'AP_BAS_P1_01', 'AP_BAS_P2_01', 'AP_COMEDOR_01', 'AP_AUDI_PB_02', 'AP_SAL_PB_01', 'AP_RECT_PB_01', 'AP_BIBLIO_P1_01'];
const EQUIPOS = {
  celular: [['Samsung', 'Galaxy A54', 'Android', 'Android 15'], ['Apple', 'iPhone 13', 'iOS', 'iOS 18'], ['Xiaomi', 'Redmi Note 13', 'Android', 'Android 14'], ['Motorola', 'moto g84', 'Android', 'Android 14'], ['Apple', 'iPhone 15', 'iOS', 'iOS 18']],
  computadora: [['Lenovo', 'IdeaPad 3', 'Windows', 'Windows 11'], ['HP', 'Pavilion 15', 'Windows', 'Windows 11'], ['Apple', 'MacBook Air', 'Mac OS', 'macOS 15'], ['Acer', 'Chromebook 314', 'Chrome OS', 'ChromeOS']],
  tableta: [['Apple', 'iPad (9.ª gen.)', 'iPad', 'iPadOS 18'], ['Samsung', 'Galaxy Tab A9', 'Android', 'Android 14']],
  otro: [['Nintendo', 'Switch', 'Nintendo', 'Switch OS']],
};
const TIPO_PESOS = ['celular', 'celular', 'celular', 'celular', 'celular', 'celular', 'computadora', 'computadora', 'computadora', 'tableta', 'otro'];
const MOT = { primera: 'Primer registro', cambio: 'Quiere cambiarla', equipo: 'Cambió de equipo', compartida: 'La compartió o cree que alguien más la tiene', ti: 'Generada por TI' };

const capital = (p) => p.toLowerCase().replace(/(^|\s)(\p{L})/gu, (m, e, l) => e + l.toUpperCase());
const rolMist = (nivel, paralelo) => {
  const [g, t] = nivel.split(' ');
  return g.toLowerCase() + t + capital(paralelo).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, '');
};

db.exec('BEGIN');
for (const t of ['estudiantes', 'claves', 'dispositivos', 'muestras', 'personal', 'invitados', 'solicitudes', 'bloqueos', 'extras']) db.exec(`DELETE FROM ${t}`);
db.prepare(`UPDATE perfiles SET habilitado = 1, vlan = 80, rol_mist = 'Profesores', unidades = '/Docentes', max_dispositivos = 2 WHERE id = 'profesor'`).run();
db.prepare(`UPDATE perfiles SET habilitado = 1, vlan = 70, rol_mist = 'Directivos', unidades = '/Directivos', max_dispositivos = 2 WHERE id = 'directivo'`).run();
db.prepare(`UPDATE perfiles SET habilitado = 1, vlan = 75, rol_mist = 'Administrativos', unidades = '/Administrativos', max_dispositivos = 2 WHERE id = 'administrativo'`).run();
db.prepare(`UPDATE perfiles SET habilitado = 1, vlan = 110, rol_mist = 'Invitados', dias_max = 3 WHERE id = 'invitado'`).run();

const insEst = db.prepare('INSERT INTO estudiantes (correo, nombre, nivel, paralelo, importado) VALUES (?, ?, ?, ?, ?)');
const insClave = db.prepare('INSERT INTO claves (id, correo, nombre_mist, rol, vlan, creada, motivo, revocada, motivo_revocacion, perfil, equipos) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)');
const insDisp = db.prepare('INSERT OR IGNORE INTO dispositivos (mac, clave_id, correo, nombre, fabricante, modelo, familia, so, ap, primera, ultima) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)');
let n = 0;
const personas = [];
for (const nivel of NIVELES) for (const par of PARALELOS) for (let i = 0; i < 28; i++) {
  n++;
  const correo = `estudiante${String(n).padStart(3, '0')}@lev.edu.ec`;
  insEst.run(correo, `${elegir(APELLIDOS)} ${elegir(APELLIDOS)} ${elegir(NOMBRES)}`, nivel, par, iso(AHORA - 30 * DIA));
  const vlan = nivel === '7MO EGB' ? 94 : nivel.endsWith('BGU') ? 98 : 96;
  personas.push({ correo, perfil: 'estudiante', rol: rolMist(nivel, par), vlan, prob: 0.55 + NIVELES.indexOf(nivel) * 0.04, max: 1 });
}
for (let i = 0; i < 50; i++) insEst.run(`menor${i}@lev.edu.ec`, `${elegir(APELLIDOS)} ${elegir(NOMBRES)}`, '6TO EGB', 'ECUÁNIMES', iso(AHORA));
const insPers = db.prepare('INSERT INTO personal (correo, nombre, unidad, estado, verificado) VALUES (?, ?, ?, ?, ?)');
for (const [perfil, unidad, cant, rol, vlan] of [['profesor', '/Docentes/Bachillerato', 70, 'Profesores', 80], ['directivo', '/Directivos', 9, 'Directivos', 70], ['administrativo', '/Administrativos', 22, 'Administrativos', 75]]) {
  for (let i = 0; i < cant; i++) {
    const correo = `${perfil}${i}@lev.edu.ec`;
    insPers.run(correo, capital(`${elegir(NOMBRES)} ${elegir(APELLIDOS)}`), unidad, 'activo', iso(AHORA));
    personas.push({ correo, perfil, rol, vlan, prob: 0.8, max: 2 });
  }
}

let idClave = 0;
for (const p of personas) {
  if (azar() > p.prob) continue;
  // historial: a veces una clave anterior revocada
  const tipos = p.max === 1 ? [elegir(TIPO_PESOS)] : [...new Set([elegir(TIPO_PESOS), 'computadora'])].slice(0, 2);
  let creada = AHORA - Math.floor(azar() * 60 * DIA);
  if (azar() < 0.25) {
    const vieja = `k${++idClave}`;
    const antes = creada - Math.floor(azar() * 20 * DIA) - DIA;
    insClave.run(vieja, p.correo, p.correo, p.rol, p.vlan, iso(antes), MOT.primera, iso(creada), 'Reemplazada', p.perfil, JSON.stringify(tipos));
    const [fab, mod, fam, so] = elegir(EQUIPOS[tipos[0]]);
    insDisp.run(mac(azar() < 0.7), vieja, p.correo, null, fab, mod, fam, so, elegir(APS), iso(antes + HORA), iso(creada - HORA));
  }
  const id = `k${++idClave}`;
  const motivo = azar() < 0.75 ? MOT.primera : elegir([MOT.cambio, MOT.equipo, MOT.compartida, MOT.ti]);
  insClave.run(id, p.correo, p.correo, p.rol, p.vlan, iso(creada), motivo, null, null, p.perfil, JSON.stringify(tipos));
  for (const t of tipos) {
    if (azar() < 0.1) continue; // aún no se conecta
    const real = azar() < 0.05 ? elegir(['celular', 'computadora', 'tableta']) : t;
    const [fab, mod, fam, so] = elegir(EQUIPOS[real]);
    const conectado = azar() < 0.45;
    const ultima = conectado ? AHORA - Math.floor(azar() * 12 * MIN) : AHORA - Math.floor(azar() * 7 * DIA) - HORA;
    insDisp.run(mac(azar() < 0.7), id, p.correo, real === 'celular' ? `${mod}`.replace(/\s/g, '-') : null, fab, mod, fam, so, elegir(APS), iso(creada + 10 * MIN), iso(Math.max(ultima, creada + 20 * MIN)));
  }
}
// unos cuantos en el límite
const usadas = db.prepare('SELECT correo, perfil, rol, vlan FROM claves WHERE perfil = ? LIMIT 8').all('estudiante');
for (const u of usadas) for (let i = 0; i < 3; i++) {
  insClave.run(`k${++idClave}`, u.correo, u.correo, u.rol, u.vlan, iso(AHORA - (i + 2) * DIA), MOT.cambio, iso(AHORA - (i + 1) * DIA), 'Reemplazada', 'estudiante', '["celular"]');
}

// Muestras de los últimos 30 días hábiles: grupos (cursos y personal).
const grupos = db.prepare("SELECT perfil, rol AS grupo, COUNT(*) AS n FROM claves WHERE revocada IS NULL GROUP BY perfil, rol").all();
const insM = db.prepare('INSERT OR REPLACE INTO muestras (cuando, perfil, grupo, equipos) VALUES (?, ?, ?, ?)');
const curva = (h) => (h < 6.5 || h > 18 ? 0 : Math.max(0, Math.sin(((h - 6.5) / 11.5) * Math.PI) ** 1.4));
const inicioHoy = AHORA - ((AHORA - 5 * HORA) % DIA + DIA) % DIA;
for (let d = 30; d >= 0; d--) {
  const dia = inicioHoy - d * DIA;
  const w = new Date(dia + 12 * HORA - 5 * HORA).getUTCDay();
  if (w === 0 || w === 6) continue;
  for (let m = 6 * 60 + 30; m <= 18 * 60; m += 15) {
    const t = dia + m * MIN;
    if (t > AHORA) break;
    for (const g of grupos) {
      const tope = g.perfil === 'estudiante' ? (m > 13 * 60 + 30 ? 0.25 : 0.8) : 0.85;
      const e = Math.round(g.n * tope * curva(m / 60) * (0.85 + azar() * 0.3) * (w === 5 ? 0.85 : 1));
      if (e > 0) insM.run(iso(t), g.perfil, g.grupo, e);
    }
  }
}
// Invitados, mensajes, bloqueos, extras.
const insInv = db.prepare('INSERT INTO invitados (token, nombre, correo, motivo, dias, cuando, estado, atendida, atendida_por, clave_id, vence) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)');
insInv.run('t1', 'Ana Visitante', 'ana@ejemplo.com', 'Charla 3ro BGU', 2, iso(AHORA - DIA), 'aprobada', iso(AHORA - DIA), 'admin@lev.edu.ec', 'inv1', iso(inicioHoy + 20 * HORA));
insInv.run('t2', 'Luis Proveedor', 'luis@ejemplo.com', 'Mantenimiento proyectores', 3, iso(AHORA - 2 * DIA), 'aprobada', iso(AHORA - 2 * DIA), 'admin@lev.edu.ec', 'inv2', iso(AHORA + 2 * DIA));
insInv.run('t3', 'Carla Capacitadora', 'carla@ejemplo.com', 'Taller docentes', 1, iso(AHORA - 3 * HORA), 'pendiente', null, null, null, null);
insInv.run('t4', 'Pedro Padre', 'pedro@ejemplo.com', 'Reunión', 1, iso(AHORA - 2 * HORA), 'pendiente', null, null, null, null);
insInv.run('t5', 'Rosa Visita', 'rosa@ejemplo.com', 'Sin motivo claro', 1, iso(AHORA - 5 * DIA), 'rechazada', iso(AHORA - 5 * DIA), 'admin@lev.edu.ec', null, null);
insDisp.run(mac(true), 'inv1', 'ana@ejemplo.com', null, 'Apple', 'iPad Air', 'iPad', 'iPadOS 18', 'AP_AUDI_PB_02', iso(AHORA - DIA), iso(AHORA - 4 * MIN));
insDisp.run(mac(true), 'inv2', 'luis@ejemplo.com', null, 'Samsung', 'Galaxy S23', 'Android', 'Android 15', 'AP_BAS_P1_01', iso(AHORA - 2 * DIA), iso(AHORA - 7 * MIN));
const insSol = db.prepare("INSERT INTO solicitudes (correo, tema, mensaje, cuando) VALUES (?, ?, ?, ?)");
insSol.run('estudiante004@lev.edu.ec', 'extra', 'Me cambiaron el celular por garantía', iso(AHORA - 3 * HORA));
insSol.run('estudiante120@lev.edu.ec', 'conectar', 'No me conecta la laptop', iso(AHORA - 5 * HORA));
insSol.run('profesor3@lev.edu.ec', 'otro', 'Necesito conectar el proyector', iso(AHORA - DIA));
const insB = db.prepare('INSERT INTO bloqueos (correo, cuando, actor, motivo) VALUES (?, ?, ?, ?)');
for (const c of ['estudiante010@lev.edu.ec', 'estudiante200@lev.edu.ec', 'estudiante333@lev.edu.ec']) insB.run(c, iso(AHORA - 3 * DIA), 'admin@lev.edu.ec', 'Compartió la clave');
db.prepare('INSERT INTO extras (correo, cuando, actor, motivo) VALUES (?, ?, ?, ?)').run('estudiante004@lev.edu.ec', iso(AHORA - DIA), 'admin@lev.edu.ec', 'Garantía');
db.exec('COMMIT');
console.log('Listo:', db.prepare('SELECT COUNT(*) AS n FROM claves').get().n, 'claves,', db.prepare('SELECT COUNT(*) AS n FROM dispositivos').get().n, 'equipos,', db.prepare('SELECT COUNT(*) AS n FROM muestras').get().n, 'muestras');
