// Invitados: piden acceso en /invitado (sin cuenta del colegio), TI aprueba
// en la consola y la clave se crea en Mist con fecha de caducidad.
//
// Público:
//   GET  /api/invitado/config   → si está habilitado, días máximos, red
//   POST /api/invitado          → envía el pedido; devuelve un enlace privado
//   POST /api/invitado/estado   → estado del pedido y, si se aprobó, la clave y el QR
//
// El enlace privado (token) solo lo conoce el invitado: en D1 se guarda su SHA-256.

import { uno, todos, ejecutar, registrarEvento } from './db.js';
import { leerPerfiles, perfilListo } from './perfiles.js';
import { generarClave } from './clave.js';
import { ErrorMist, crearClave, obtenerClave, borrarClavePortal } from './mist.js';
import { VERSION } from './politica.js';
import { svgWifi } from './qr.js';
import { json, error, aleatorio } from './util.js';

const DIA = 86400000;
const MAX_POR_ORIGEN = 3; // pedidos por conexión cada 24 horas
const MAX_PENDIENTES = 100;
const DIAS_PENDIENTE = 7; // un pedido sin respuesta caduca a los 7 días
const DIAS_RETENCION = 180;

async function sha256(texto) {
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(texto));
  return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

function limpio(v, max) {
  return String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, max);
}

async function perfilInvitado(env) {
  return (await leerPerfiles(env)).invitado;
}

export async function apiConfigInvitado(env) {
  const p = await perfilInvitado(env);
  return json({
    habilitado: perfilListo(p),
    diasMax: p.diasMax || 1,
    maxDispositivos: p.maxDispositivos,
    red: env.MIST_SSID || 'LEV',
  });
}

export async function apiPedirInvitado(request, env) {
  const p = await perfilInvitado(env);
  if (!perfilListo(p)) return error('El acceso para invitados no está disponible en este momento.', 503);
  let c;
  try { c = await request.json(); } catch { return error('Datos inválidos'); }

  const nombre = limpio(c.nombre, 80);
  const correo = limpio(c.correo, 120).toLowerCase();
  const telefono = limpio(c.telefono, 20);
  const procedencia = limpio(c.procedencia, 80);
  const motivo = limpio(c.motivo, 300);
  const dias = Number(c.dias);
  if (nombre.length < 3) return error('Escribe tu nombre completo');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(correo)) return error('Escribe un correo válido');
  if (telefono && !/^[+0-9 ()-]{6,20}$/.test(telefono)) return error('El teléfono solo puede tener números');
  if (motivo.length < 5) return error('Cuéntanos a quién visitas o para qué necesitas la red');
  if (!Number.isInteger(dias) || dias < 1 || dias > (p.diasMax || 1)) return error('Elige cuántos días necesitas');
  if (c.acepta !== true) return error('Debes aceptar la política de uso de la red');

  const ip = request.headers.get('CF-Connecting-IP') || 'local';
  const origen = (await sha256(`${ip}|${env.SESSION_SECRET || ''}`)).slice(0, 32);
  const hace24 = new Date(Date.now() - DIA).toISOString();
  const recientes = await uno(env.DB, 'SELECT COUNT(*) AS n FROM invitados WHERE origen = ? AND cuando >= ?', origen, hace24);
  if (recientes && recientes.n >= MAX_POR_ORIGEN) return error('Ya se enviaron varios pedidos desde esta conexión. Inténtalo mañana o acércate al área de TI.', 429);
  const pendientes = await uno(env.DB, "SELECT COUNT(*) AS n FROM invitados WHERE estado = 'pendiente'");
  if (pendientes && pendientes.n >= MAX_PENDIENTES) return error('Hay muchos pedidos pendientes. Acércate al área de TI.', 429);

  const token = aleatorio(24);
  const ahora = new Date().toISOString();
  await ejecutar(
    env.DB,
    'INSERT INTO invitados (token, nombre, correo, telefono, procedencia, motivo, dias, cuando, origen) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
    await sha256(token), nombre, correo, telefono || null, procedencia || null, motivo, dias, ahora, origen
  );
  await registrarEvento(env.DB, { correo, actor: correo, accion: 'invitado-pide', detalle: { dias, politica: VERSION } });
  return json({ token }, 201);
}

function estadoVisible(f) {
  if (f.estado === 'aprobada' && f.vence && Date.parse(f.vence) <= Date.now()) return 'vencida';
  return f.estado;
}

export async function apiEstadoInvitado(request, env) {
  let c;
  try { c = await request.json(); } catch { return error('Datos inválidos'); }
  const token = String((c && c.t) || '');
  if (!/^[A-Za-z0-9_-]{20,64}$/.test(token)) return error('Enlace no válido', 404);
  const f = await uno(
    env.DB,
    'SELECT id, nombre, dias, cuando, estado, respuesta, clave_id, vence FROM invitados WHERE token = ?',
    await sha256(token)
  );
  if (!f) return error('No encontramos ese pedido. Puede haber caducado.', 404);
  const p = await perfilInvitado(env);
  const estado = estadoVisible(f);
  const r = {
    nombre: f.nombre,
    dias: f.dias,
    cuando: f.cuando,
    estado,
    respuesta: f.respuesta || null,
    vence: f.vence || null,
    red: env.MIST_SSID || 'LEV',
    maxDispositivos: p.maxDispositivos,
    clave: null,
    qr: null,
  };
  if (estado === 'aprobada' && f.clave_id) {
    const k = await obtenerClave(env, f.clave_id);
    if (k && k.passphrase) {
      r.clave = k.passphrase;
      r.qr = svgWifi(r.red, k.passphrase);
    } else {
      r.estado = 'revocada';
    }
  }
  return json(r);
}

// ---------- Consola ----------

export async function listarInvitados(env, todosLos) {
  const filas = await todos(
    env.DB,
    `SELECT id, nombre, correo, telefono, procedencia, motivo, dias, cuando, estado, respuesta, atendida, atendida_por, vence
       FROM invitados ${todosLos ? '' : "WHERE estado = 'pendiente'"}
      ORDER BY ${todosLos ? 'cuando DESC' : 'cuando ASC'} LIMIT 100`
  );
  const p = await perfilInvitado(env);
  return json({
    perfil: { habilitado: perfilListo(p), diasMax: p.diasMax, vlan: p.vlan, rolMist: p.rolMist, maxDispositivos: p.maxDispositivos },
    invitados: filas.map((f) => ({ ...f, estado: estadoVisible(f) })),
  });
}

export async function atenderInvitado(env, c, actor) {
  const id = Number(c && c.id);
  const accion = String((c && c.accion) || '');
  const respuesta = limpio(c && c.respuesta, 300) || null;
  if (!Number.isInteger(id)) return error('Falta el pedido');
  const f = await uno(env.DB, 'SELECT * FROM invitados WHERE id = ?', id);
  if (!f) return error('No existe ese pedido', 404);
  const ahora = new Date();

  if (accion === 'rechazar') {
    if (f.estado !== 'pendiente') return error('Ese pedido ya fue atendido');
    await ejecutar(
      env.DB,
      "UPDATE invitados SET estado = 'rechazada', respuesta = ?, atendida = ?, atendida_por = ? WHERE id = ?",
      respuesta, ahora.toISOString(), actor, id
    );
    await registrarEvento(env.DB, { correo: f.correo, actor, accion: 'invitado-rechazado', detalle: { motivo: respuesta } });
    return json({ ok: true, mensaje: 'Pedido no aprobado.' });
  }

  if (accion === 'revocar') {
    if (f.estado !== 'aprobada') return error('Ese invitado no tiene una clave activa');
    if (f.clave_id) await borrarClavePortal(env, f.clave_id);
    await ejecutar(
      env.DB,
      "UPDATE invitados SET estado = 'revocada', vence = ?, respuesta = COALESCE(?, respuesta) WHERE id = ?",
      ahora.toISOString(), respuesta, id
    );
    await registrarEvento(env.DB, { correo: f.correo, actor, accion: 'invitado-revocado', detalle: { motivo: respuesta } });
    return json({ ok: true, mensaje: 'Clave del invitado revocada.' });
  }

  if (accion !== 'aprobar') return error('Acción desconocida');
  if (f.estado !== 'pendiente') return error('Ese pedido ya fue atendido');
  const p = await perfilInvitado(env);
  if (!perfilListo(p)) return error('Configura y habilita el perfil Invitado (pestaña Roles) antes de aprobar.');
  const dias = Number(c.dias ?? f.dias);
  if (!Number.isInteger(dias) || dias < 1 || dias > 30) return error('Días: un número de 1 a 30');

  const vence = new Date(ahora.getTime() + dias * DIA);
  const datos = {
    name: `Invitado ${f.nombre}`.slice(0, 64),
    email: f.correo,
    passphrase: generarClave(),
    usage: 'multi',
    max_usage: p.maxDispositivos,
    vlan_id: p.vlan,
    role: p.rolMist,
    expire_time: Math.floor(vence.getTime() / 1000),
    note: `lev-wifi · invitado #${id}`,
  };
  let creada;
  try {
    creada = await crearClave(env, datos);
  } catch (e) {
    if (!(e instanceof ErrorMist && e.estado === 400)) throw e;
    creada = await crearClave(env, { ...datos, passphrase: generarClave(), name: `Invitado ${f.nombre}`.slice(0, 56) + ` #${id}` });
  }
  if (!creada || !creada.id) return error('Mist no devolvió el ID de la clave', 502);
  await ejecutar(
    env.DB,
    "UPDATE invitados SET estado = 'aprobada', dias = ?, respuesta = ?, atendida = ?, atendida_por = ?, clave_id = ?, vence = ? WHERE id = ?",
    dias, respuesta, ahora.toISOString(), actor, creada.id, vence.toISOString(), id
  );
  await registrarEvento(env.DB, { correo: f.correo, actor, accion: 'invitado-aprobado', detalle: { dias, vlan: p.vlan } });
  return json({ ok: true, mensaje: `Aprobado por ${dias} ${dias === 1 ? 'día' : 'días'}. El invitado ve su clave en su enlace.` });
}

// Tarea programada: borra en Mist las claves vencidas (Mist ya no las
// acepta, pero así no se acumulan), caduca pedidos sin respuesta y borra
// los datos de invitados de hace más de 180 días.
export async function mantenerInvitados(env) {
  const ahora = new Date().toISOString();
  const vencidas = await todos(
    env.DB,
    "SELECT id, clave_id FROM invitados WHERE estado = 'aprobada' AND vence <= ? LIMIT 5",
    ahora
  );
  for (const f of vencidas) {
    try {
      if (f.clave_id) await borrarClavePortal(env, f.clave_id);
      await ejecutar(env.DB, "UPDATE invitados SET estado = 'vencida' WHERE id = ?", f.id);
    } catch (e) {
      console.error('Invitado vencido', f.id, e);
    }
  }
  await ejecutar(
    env.DB,
    "UPDATE invitados SET estado = 'caducada', respuesta = 'Sin respuesta a tiempo' WHERE estado = 'pendiente' AND cuando < ?",
    new Date(Date.now() - DIAS_PENDIENTE * DIA).toISOString()
  );
  await ejecutar(
    env.DB,
    "DELETE FROM invitados WHERE cuando < ? AND estado <> 'aprobada'",
    new Date(Date.now() - DIAS_RETENCION * DIA).toISOString()
  );
  return { vencidas: vencidas.length };
}
