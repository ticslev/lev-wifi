// API del portal del estudiante.
//
//   GET  /api/yo            → quién es, su curso, su clave, historial, aviso de TI
//   POST /api/aceptar       → acepta la política de uso
//   POST /api/mi-clave      → genera su clave (o una nueva, que reemplaza la anterior)
//   GET  /api/mi-qr.svg     → código QR para conectarse con la cámara
//   GET  /api/mis-equipos   → equipos que han usado su clave (según Mist)
//   GET  /api/solicitudes   → sus mensajes a TI
//   POST /api/solicitudes   → escribir a TI
//
// El curso sale del listado importado (tabla estudiantes). Con él se arman
// el rol y la VLAN que se envían a Mist.

import { uno, todos, ejecutar, registrarEvento } from './db.js';
import { limites, zonaDeAp, tipoDeEquipo } from './reglas.js';
import { faltantes, obtenerClave } from './mist.js';
import { situacion, crearClaveEstudiante, MOTIVOS, TIPOS_EQUIPO } from './claves.js';
import { VERSION } from './politica.js';
import { svgWifi } from './qr.js';
import { json, error, CABECERAS_BASE } from './util.js';
import { ultimoPedido, opcionesCurso, apiPedirAcceso } from './asignaciones.js';

const MOTIVOS_ESTUDIANTE = ['primera', 'compartida', 'cambio', 'equipo'];

export const TEMAS = {
  conectar: 'No me puedo conectar',
  extra: 'Necesito otra clave',
  perdi: 'Perdí mi equipo',
  otro: 'Otro',
};

// Mist pone «Unknown» cuando no sabe el sistema: no se muestra.
const soVisible = (x) => (x && !/^unknown$/i.test(String(x).trim()) ? x : null);
const VEINTE_MIN = 20 * 60 * 1000;

async function politicaDe(env, correo) {
  const fila = await uno(env.DB, 'SELECT version, cuando FROM aceptaciones WHERE correo = ?', correo);
  return { aceptada: !!(fila && fila.version === VERSION), cuando: fila ? fila.cuando : null, version: VERSION };
}

export async function apiYo(env, sesion) {
  const s = await situacion(env, sesion.correo, sesion.nombre);
  const lim = limites(env);
  const desde = new Date(Date.now() - lim.diasVentana * 86400000).toISOString();
  const [politica, aviso, historial, primeraContada] = await Promise.all([
    politicaDe(env, s.correo),
    uno(env.DB, "SELECT valor FROM ajustes WHERE clave = 'aviso'"),
    todos(env.DB, 'SELECT creada, motivo, revocada, motivo_revocacion FROM claves WHERE correo = ? ORDER BY creada DESC LIMIT 10', s.correo),
    uno(env.DB, "SELECT MIN(creada) AS creada FROM claves WHERE correo = ? AND creada >= ? AND COALESCE(motivo, '') <> ?", s.correo, desde, MOTIVOS.ti),
  ]);

  const respuesta = {
    nombre: s.nombre,
    correo: s.correo,
    curso: s.etiqueta || null,
    perfil: s.perfil,
    esEstudiante: s.perfil === 'estudiante',
    permitido: s.permitido,
    motivo: s.motivo || null,
    red: s.red,
    maxDispositivos: s.maxDispositivos,
    limite: s.limite,
    usadas: s.usadas ?? 0,
    renuevaEl: primeraContada && primeraContada.creada
      ? new Date(Date.parse(primeraContada.creada) + lim.diasVentana * 86400000).toISOString()
      : null,
    politica,
    aviso: aviso && aviso.valor ? aviso.valor : null,
    historial: historial.map((k) => ({
      creada: k.creada, motivo: k.motivo, activa: !k.revocada, revocada: k.revocada, motivoRevocacion: k.motivo_revocacion,
    })),
    conectados: 0,
    clave: null,
  };
  // Sin rol: puede pedir uno a TI desde el portal.
  if (s.motivo === 'sin-perfil') {
    respuesta.pedidoAcceso = await ultimoPedido(env, s.correo);
    respuesta.cursos = (await opcionesCurso(env)).map((o) => ({ nivel: o.nivel, etiqueta: o.etiqueta, paralelos: o.paralelos }));
  }

  if (s.permitido && s.activa) {
    const k = await obtenerClave(env, s.activa.id);
    if (k && k.passphrase) {
      respuesta.clave = { frase: k.passphrase, creada: s.activa.creada };
      respuesta.dispositivos = await dispositivosDeClave(env, s.activa);
      const c = await uno(
        env.DB,
        'SELECT COUNT(*) AS n FROM dispositivos WHERE clave_id = ? AND ultima >= ?',
        s.activa.id, new Date(Date.now() - VEINTE_MIN).toISOString()
      );
      respuesta.conectados = c ? c.n : 0;
    } else {
      // La borraron en Mist: se marca como revocada para que pueda generar otra.
      await ejecutar(
        env.DB,
        "UPDATE claves SET revocada = ?, motivo_revocacion = 'No existe en Mist' WHERE id = ?",
        new Date().toISOString(), s.activa.id
      );
    }
  }
  // Red adicional del rol (p. ej. LEV_MOVIL para el celular de asistencia).
  if (s.permitido && s.extra) {
    respuesta.extra = { red: s.extra.red, maxDispositivos: s.extra.maxDispositivos, usadas: s.usadasExtra, limite: s.limite, clave: null, dispositivos: [] };
    if (s.activaExtra) {
      const k = await obtenerClave(env, s.activaExtra.id);
      if (k && k.passphrase) {
        respuesta.extra.clave = { frase: k.passphrase, creada: s.activaExtra.creada };
        respuesta.extra.dispositivos = await dispositivosDeClave(env, s.activaExtra);
      } else {
        await ejecutar(env.DB, "UPDATE claves SET revocada = ?, motivo_revocacion = 'No existe en Mist' WHERE id = ?", new Date().toISOString(), s.activaExtra.id);
      }
    }
  }
  return json(respuesta);
}

export async function apiAceptar(env, sesion) {
  const ahora = new Date().toISOString();
  await ejecutar(
    env.DB,
    'INSERT INTO aceptaciones (correo, version, cuando) VALUES (?, ?, ?) ON CONFLICT (correo) DO UPDATE SET version = excluded.version, cuando = excluded.cuando',
    sesion.correo, VERSION, ahora
  );
  await registrarEvento(env.DB, { correo: sesion.correo, actor: sesion.correo, accion: 'acepta-politica', detalle: { version: VERSION } });
  return json({ ok: true, cuando: ahora });
}

export async function apiMiClave(request, env, sesion) {
  const falta = faltantes(env);
  if (falta.length) return error('El portal aún no está configurado. Avisa al área de TI.', 503);

  let cuerpo = {};
  try { cuerpo = await request.json(); } catch { /* sin cuerpo */ }
  const motivo = MOTIVOS_ESTUDIANTE.includes(cuerpo.motivo) ? cuerpo.motivo : 'primera';
  const enRedExtra = cuerpo.red === 'extra';
  const equipos = enRedExtra ? ['celular'] : Array.isArray(cuerpo.equipos) ? [...new Set(cuerpo.equipos.map(String))] : [];

  const politica = await politicaDe(env, sesion.correo);
  if (!politica.aceptada) return error('Primero acepta la política de uso de la red.', 403);

  const s = await situacion(env, sesion.correo, sesion.nombre);
  if (!s.permitido) return error('Tu cuenta no puede generar una clave. Acércate al área de TI.', 403);
  if (enRedExtra) {
    if (!s.extra) return error('Tu rol no tiene una red adicional.', 403);
    if (s.usadasExtra >= s.limite) {
      return error(`Ya generaste ${s.limite} claves de ${s.extra.red} en los últimos ${limites(env).diasVentana} días. Escribe a TI desde «Ayuda».`, 429);
    }
    if (s.activaExtra && Date.now() - Date.parse(s.activaExtra.creada) < 60 * 1000) {
      return error('Acabas de generar esta clave. Espera un minuto antes de pedir otra.', 429);
    }
    try {
      const r = await crearClaveEstudiante(env, s, motivo, s.correo, equipos, true);
      return json({ frase: r.frase, red: s.extra.red, creada: r.creada }, 201);
    } catch (e) {
      if (e.estado) return error(e.message.replace('La clave anterior', 'Tu clave anterior').replace('la clave.', 'tu clave.'), e.estado);
      throw e;
    }
  }
  if (!equipos.length || equipos.some((t) => !Object.hasOwn(TIPOS_EQUIPO, t))) {
    return error('Elige en qué equipo vas a usar la clave.');
  }
  if (equipos.length > s.maxDispositivos) {
    return error(`Tu clave sirve para ${s.maxDispositivos} ${s.maxDispositivos === 1 ? 'equipo' : 'equipos'}: elige ${s.maxDispositivos === 1 ? 'solo uno' : 'hasta ' + s.maxDispositivos}.`);
  }
  if (s.usadas >= s.limite) {
    return error(`Ya generaste ${s.limite} claves en los últimos ${limites(env).diasVentana} días. Escribe a TI desde «Ayuda».`, 429);
  }
  if (s.activa && Date.now() - Date.parse(s.activa.creada) < 60 * 1000) {
    return error('Acabas de generar una clave. Espera un minuto antes de pedir otra.', 429);
  }

  try {
    const r = await crearClaveEstudiante(env, s, motivo, s.correo, equipos);
    return json({ frase: r.frase, red: s.red, maxDispositivos: s.maxDispositivos, creada: r.creada }, 201);
  } catch (e) {
    if (e.estado) return error(e.message.replace('La clave anterior', 'Tu clave anterior').replace('la clave.', 'tu clave.'), e.estado);
    throw e;
  }
}

export async function apiQr(env, sesion, url) {
  const s = await situacion(env, sesion.correo, sesion.nombre);
  const extra = url && url.searchParams.get('red') === 'extra';
  const activa = extra ? s.activaExtra : s.activa;
  if (!s.permitido || !activa || (extra && !s.extra)) return error('No tienes una clave activa', 404);
  const k = await obtenerClave(env, activa.id);
  if (!k || !k.passphrase) return error('No tienes una clave activa', 404);
  return new Response(svgWifi(extra ? s.extra.red : s.red, k.passphrase), {
    headers: { ...CABECERAS_BASE, 'Content-Type': 'image/svg+xml; charset=utf-8' },
  });
}

// Lo que la persona dijo que usaría (equipos de la clave) junto con lo que
// Mist ha visto conectado con esa clave. Se emparejan por tipo.
async function dispositivosDeClave(env, activa) {
  let declarados = [];
  try { declarados = JSON.parse(activa.equipos || '[]'); } catch { declarados = []; }
  const vistos = await todos(
    env.DB,
    'SELECT nombre, fabricante, modelo, familia, so, ultima FROM dispositivos WHERE clave_id = ? ORDER BY ultima DESC LIMIT 10',
    activa.id
  );
  const pendientes = [...declarados];
  const ahora = Date.now();
  // Un mismo equipo puede aparecer con dos MAC (la MAC privada cambia si se
  // olvida la red): se muestra una sola vez, la conexión más reciente.
  const unicos = [];
  const vistosClave = new Set();
  for (const d of vistos) {
    const k = [d.nombre, d.fabricante, d.modelo].map((x) => String(x || '').toLowerCase()).join('|');
    if (k !== '||' && vistosClave.has(k)) continue;
    vistosClave.add(k);
    unicos.push(d);
  }
  const lista = unicos.map((d) => {
    const tipo = tipoDeEquipo(d);
    const i = pendientes.indexOf(tipo);
    if (i >= 0) pendientes.splice(i, 1);
    return {
      tipo,
      nombre: d.nombre || [d.fabricante, d.modelo || d.familia].filter(Boolean).join(' ') || TIPOS_EQUIPO[tipo],
      detalle: [d.nombre ? [d.fabricante, d.modelo || d.familia].filter(Boolean).join(' ') : null, soVisible(d.so)].filter(Boolean).join(' · '),
      conectado: ahora - Date.parse(d.ultima) < VEINTE_MIN,
      ultima: d.ultima,
      // «No lo elegiste» solo si el tipo no está entre los que eligió.
      declarado: !declarados.length || declarados.includes(tipo),
    };
  });
  for (const tipo of pendientes) {
    lista.push({ tipo, nombre: TIPOS_EQUIPO[tipo] || 'Equipo', detalle: null, conectado: false, ultima: null, declarado: true, pendiente: true });
  }
  return lista;
}


export async function apiMisEquipos(env, sesion) {
  const s = await situacion(env, sesion.correo, sesion.nombre);
  const filas = await todos(
    env.DB,
    'SELECT mac, clave_id, nombre, fabricante, modelo, familia, so, ap, primera, ultima FROM dispositivos WHERE correo = ? ORDER BY ultima DESC LIMIT 20',
    s.correo
  );
  const ahora = Date.now();
  return json({
    maxDispositivos: s.maxDispositivos,
    equipos: filas.map((d) => ({
      nombre: d.nombre || null,
      equipo: [d.fabricante, d.modelo || d.familia].filter(Boolean).join(' ') || 'Equipo',
      so: soVisible(d.so),
      tipo: tipoDeEquipo(d),
      zona: zonaDeAp(d.ap),
      primera: d.primera,
      ultima: d.ultima,
      conectado: ahora - Date.parse(d.ultima) < VEINTE_MIN,
      claveActual: !!((s.activa && d.clave_id === s.activa.id) || (s.activaExtra && d.clave_id === s.activaExtra.id)),
      red: s.activaExtra && d.clave_id === s.activaExtra.id ? s.extra && s.extra.red : null,
    })),
  });
}

export async function apiSolicitudes(request, env, sesion) {
  if (request.method === 'GET') {
    const filas = await todos(
      env.DB,
      'SELECT id, tema, mensaje, cuando, estado, respuesta, atendida FROM solicitudes WHERE correo = ? ORDER BY cuando DESC LIMIT 10',
      sesion.correo
    );
    return json(filas.map((f) => ({ ...f, temaTexto: TEMAS[f.tema] || f.tema })));
  }
  let cuerpo = {};
  try { cuerpo = await request.json(); } catch { return error('Datos inválidos'); }
  const tema = Object.hasOwn(TEMAS, cuerpo.tema) ? cuerpo.tema : null;
  const mensaje = String(cuerpo.mensaje || '').replace(/\s+/g, ' ').trim().slice(0, 500);
  if (!tema) return error('Elige un tema');
  if (mensaje.length < 5) return error('Cuéntanos un poco más qué pasa');
  const pendientes = await uno(env.DB, "SELECT COUNT(*) AS n FROM solicitudes WHERE correo = ? AND estado = 'pendiente'", sesion.correo);
  if (pendientes && pendientes.n >= 3) return error('Ya tienes 3 mensajes pendientes. Espera la respuesta de TI.', 429);
  const ahora = new Date().toISOString();
  await ejecutar(
    env.DB,
    'INSERT INTO solicitudes (correo, tema, mensaje, cuando) VALUES (?, ?, ?, ?)',
    sesion.correo, tema, mensaje, ahora
  );
  await registrarEvento(env.DB, { correo: sesion.correo, actor: sesion.correo, accion: 'solicitud', detalle: { motivo: TEMAS[tema] } });
  return json({ ok: true }, 201);
}

export async function apiPedirAccesoPortal(request, env, sesion) {
  const s = await situacion(env, sesion.correo, sesion.nombre);
  return apiPedirAcceso(request, env, sesion, s);
}
