// Consulta a Google Workspace (Admin SDK Directory) con una cuenta de
// servicio con delegación de todo el dominio. Solo lectura:
//   - la unidad organizativa de una cuenta (para saber su perfil de red)
//   - la lista de unidades organizativas (para configurar los perfiles)
//
// Variables (secretos en Cloudflare):
//   GOOGLE_SA_EMAIL  correo de la cuenta de servicio (…@….iam.gserviceaccount.com)
//   GOOGLE_SA_KEY    la "private_key" del JSON de la cuenta de servicio
//   GOOGLE_ADMIN     correo de un administrador del dominio, en cuyo nombre se consulta

import { aBase64url } from './util.js';

export const ALCANCES = [
  'https://www.googleapis.com/auth/admin.directory.user.readonly',
  'https://www.googleapis.com/auth/admin.directory.orgunit.readonly',
];

export class ErrorGoogle extends Error {}

export function googleConfigurado(env) {
  return !!(env.GOOGLE_SA_EMAIL && env.GOOGLE_SA_KEY && env.GOOGLE_ADMIN);
}

let cache = null; // { token, vence, cuenta }

function texto64(t) {
  return aBase64url(new TextEncoder().encode(t));
}

async function claveFirma(pem) {
  const limpio = String(pem)
    .replace(/\\n/g, '\n')
    .replace(/-----[^-]+-----/g, '')
    .replace(/\s+/g, '');
  let der;
  try {
    der = Uint8Array.from(atob(limpio), (c) => c.charCodeAt(0));
  } catch {
    throw new ErrorGoogle('GOOGLE_SA_KEY no es una clave privada válida (copia el valor "private_key" del JSON).');
  }
  try {
    return await crypto.subtle.importKey('pkcs8', der, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['sign']);
  } catch {
    throw new ErrorGoogle('GOOGLE_SA_KEY no es una clave privada válida (copia el valor "private_key" del JSON).');
  }
}

async function tokenAcceso(env) {
  if (cache && cache.cuenta === env.GOOGLE_SA_EMAIL && cache.vence > Date.now() + 60000) return cache.token;
  const ahora = Math.floor(Date.now() / 1000);
  const cabecera = texto64(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const cuerpo = texto64(JSON.stringify({
    iss: env.GOOGLE_SA_EMAIL,
    sub: env.GOOGLE_ADMIN,
    scope: ALCANCES.join(' '),
    aud: 'https://oauth2.googleapis.com/token',
    iat: ahora,
    exp: ahora + 3600,
  }));
  const firma = await crypto.subtle.sign(
    'RSASSA-PKCS1-v1_5', await claveFirma(env.GOOGLE_SA_KEY), new TextEncoder().encode(`${cabecera}.${cuerpo}`)
  );
  const r = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: `${cabecera}.${cuerpo}.${aBase64url(new Uint8Array(firma))}`,
    }),
  });
  const d = await r.json().catch(() => ({}));
  if (!r.ok || !d.access_token) {
    const detalle = d.error_description || d.error || `HTTP ${r.status}`;
    const pista = /unauthorized_client/.test(d.error || '')
      ? ' Revisa la delegación de todo el dominio en la consola de Google (ID de cliente y los dos alcances).'
      : '';
    throw new ErrorGoogle(`Google rechazó la cuenta de servicio: ${detalle}.${pista}`);
  }
  cache = { token: d.access_token, vence: Date.now() + (d.expires_in || 3600) * 1000, cuenta: env.GOOGLE_SA_EMAIL };
  return d.access_token;
}

async function pedir(env, ruta) {
  const token = await tokenAcceso(env);
  const r = await fetch(`https://admin.googleapis.com/admin/directory/v1${ruta}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (r.status === 404) return null;
  const d = await r.json().catch(() => ({}));
  if (!r.ok) {
    const msg = (d.error && d.error.message) || `HTTP ${r.status}`;
    throw new ErrorGoogle(`Google respondió ${r.status}: ${msg}`);
  }
  return d;
}

// { primaryEmail, name: { fullName }, orgUnitPath, suspended, archived } o null si no existe.
export async function usuarioGoogle(env, correo) {
  return pedir(
    env,
    `/users/${encodeURIComponent(correo)}?projection=basic&viewType=admin_view&fields=primaryEmail,name/fullName,orgUnitPath,suspended,archived`
  );
}

// ["/", "/Docentes", "/Docentes/Básica", …]
export async function unidadesGoogle(env) {
  const d = await pedir(env, '/customer/my_customer/orgunits?type=all&fields=organizationUnits(orgUnitPath)');
  const rutas = ((d && d.organizationUnits) || []).map((u) => u.orgUnitPath).filter(Boolean);
  return ['/', ...rutas.sort((a, b) => a.localeCompare(b, 'es'))];
}
