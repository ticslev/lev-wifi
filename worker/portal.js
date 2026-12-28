// Página del estudiante (wifi.lev.edu.ec), según el mockup aprobado:
// inicio de sesión, primera vez (política), Mi WiFi (clave y QR), Equipos,
// Guías, Ayuda (clave nueva y mensajes a TI) y Mi cuenta.
// Todo lo que viene del servidor se pinta con textContent.

import { POLITICA } from './politica.js';

export function esc(t) {
  return String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

const ICONOS = {
  wifi: '<path d="M2 8.5a15 15 0 0 1 20 0"/><path d="M5 12a10 10 0 0 1 14 0"/><path d="M8.5 15.5a5 5 0 0 1 7 0"/><circle cx="12" cy="19" r="1"/>',
  telefono: '<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>',
  laptop: '<rect x="4" y="5" width="16" height="11" rx="1.5"/><path d="M2 19h20"/>',
  tableta: '<rect x="5" y="2" width="14" height="20" rx="2"/><path d="M11 18h2"/>',
  otro: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8"/><path d="M12 16v4"/>',
  guia: '<path d="M4 19V5a2 2 0 0 1 2-2h12v16H6a2 2 0 0 0-2 2z"/><path d="M8 7h6"/>',
  ayuda: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 0 1 5 0c0 2-2.5 2-2.5 4"/><path d="M12 17h.01"/>',
  nueva: '<path d="M21 12a9 9 0 1 1-3-6.7"/><path d="M21 3v6h-6"/>',
  volver: '<path d="M15 18l-6-6 6-6"/>',
  check: '<path d="M5 12l5 5L20 7"/>',
  candado: '<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
  aviso: '<path d="M3 11l18-8-8 18-2-8z"/>',
  salir: '<path d="M15 4h4v16h-4"/><path d="M10 8l-4 4 4 4"/><path d="M6 12h10"/>',
};

export function icono(nombre, clase = 'ico') {
  return `<svg class="${clase}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONOS[nombre]}</svg>`;
}

function encabezado(titulo) {
  return `<div class="cabecera"><a class="volver" href="#inicio" aria-label="Volver">${icono('volver')}</a><h1>${titulo}</h1></div>`;
}

const GOOGLE = '<svg width="22" height="22" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.6 5.4 2.6 13.3l7.9 6.2C12.4 13.7 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.3-4.6 6.9l7.2 5.6c4.2-3.9 7.1-9.6 7.1-17z"/><path fill="#FBBC05" d="M10.5 28.6c-.5-1.4-.8-2.9-.8-4.6s.3-3.2.8-4.6l-7.9-6.2C.9 16.6 0 20.2 0 24s.9 7.4 2.6 10.8l7.9-6.2z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.2-5.6c-2 1.4-4.7 2.3-8.7 2.3-6.3 0-11.6-4.2-13.5-10l-7.9 6.2C6.6 42.6 14.6 48 24 48z"/></svg>';

export const LAPTOP_WIFI = `<svg class="ilustracion" viewBox="0 0 180 200" aria-hidden="true">
<path d="M42 52 A68 68 0 0 1 138 52" fill="none" stroke="#26b0a4" stroke-width="10" stroke-linecap="round"/>
<path d="M57.5 67.5 A46 46 0 0 1 122.5 67.5" fill="none" stroke="#cbb8ff" stroke-width="10" stroke-linecap="round"/>
<path d="M73 83 A24 24 0 0 1 107 83" fill="none" stroke="#f5b82e" stroke-width="10" stroke-linecap="round"/>
<circle cx="90" cy="100" r="7" fill="#f5b82e"/>
<rect x="22" y="116" width="136" height="70" rx="9" fill="#8750f7"/>
<rect x="30" y="124" width="120" height="54" rx="5" fill="#f6f2ff"/>
<circle cx="90" cy="151" r="14" fill="#26b0a4"/>
<path d="M83 151 l5 5 l9 -10" fill="none" stroke="#ffffff" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
<rect x="6" y="186" width="168" height="10" rx="5" fill="#cbb8ff"/>
<rect x="76" y="186" width="28" height="4" rx="2" fill="#8750f7"/>
</svg>`;

const CELULAR_WIFI = `<svg class="ilustracion-cel" viewBox="0 0 96 128" aria-hidden="true">
<rect x="18" y="10" width="60" height="108" rx="12" fill="#8750f7"/>
<rect x="24" y="20" width="48" height="86" rx="6" fill="#f6f2ff"/>
<path d="M30 56 A26 26 0 0 1 66 56" fill="none" stroke="#26b0a4" stroke-width="6" stroke-linecap="round"/>
<path d="M37 64 A16 16 0 0 1 59 64" fill="none" stroke="#8750f7" stroke-width="6" stroke-linecap="round"/>
<circle cx="48" cy="74" r="5" fill="#f5b82e"/>
<rect x="40" y="110" width="16" height="3" rx="1.5" fill="#cbb8ff"/>
</svg>`;

const LAPTOP_PEQUENA = `<svg class="ilustracion-guia" viewBox="0 0 84 74" aria-hidden="true">
<path d="M26 22 A22 22 0 0 1 58 22" fill="none" stroke="#26b0a4" stroke-width="5" stroke-linecap="round"/>
<path d="M33 29 A12 12 0 0 1 51 29" fill="none" stroke="#f5b82e" stroke-width="5" stroke-linecap="round"/>
<rect x="12" y="38" width="60" height="30" rx="4" fill="#8750f7"/>
<rect x="16" y="42" width="52" height="22" rx="2" fill="#efe7ff"/>
<rect x="4" y="68" width="76" height="5" rx="2.5" fill="#cbb8ff"/>
</svg>`;

export const ESTILOS = `
@font-face{font-family:"Sora";src:url(/fuentes/sora.woff2) format("woff2");font-weight:100 800;font-display:swap}
:root{--morado:#8750f7;--osc:#2a1454;--lavanda:#f6f2ff;--borde:#e3d9fb;--tinta:#1d1630;--texto:#3b3352;--suave:#5a5270;--dorado:#f5b82e;--turquesa:#26b0a4;--verde-texto:#0f5e57;--rojo:#b3261e}
*{box-sizing:border-box}
html,body{margin:0}
body{font-family:Sora,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;background:#e9e2fa;color:var(--tinta);line-height:1.45}
a{color:var(--osc)}a:hover{color:var(--morado)}
.app{max-width:480px;margin:0 auto;min-height:100vh;background:var(--lavanda);position:relative;display:flex;flex-direction:column}
.oculto{display:none !important}
.vista{flex:1;display:flex;flex-direction:column;gap:14px;padding:18px 18px 96px}
.vista.sin-nav{padding-bottom:28px}
h1{margin:0;font-size:22px;line-height:1.15;font-weight:700;color:var(--osc)}
h2{margin:0;font-size:16px;font-weight:700;color:var(--osc)}
p{margin:0}
.ico{width:22px;height:22px;flex:none}
.tarjeta{background:#fff;border:1px solid var(--borde);border-radius:18px;padding:16px;display:flex;flex-direction:column;gap:12px}
.tarjeta-interna,.pila{display:flex;flex-direction:column;gap:12px}
.pila-10{display:flex;flex-direction:column;gap:10px}
.suave{color:var(--suave);font-size:13px}
.chip{align-self:flex-start;display:inline-block;padding:3px 10px;border-radius:999px;background:#e8defd;color:var(--osc);font-size:12px;font-weight:700}
.chip.oro{background:var(--dorado)}
.chip.ok{background:#dff5f2;color:var(--verde-texto)}
.chip.pend{background:#fff6dd;color:#6b4a00}
.chip.mal{background:#fdecea;color:var(--rojo)}
.boton{display:flex;align-items:center;justify-content:center;gap:10px;min-height:52px;padding:0 18px;border-radius:14px;border:0;background:var(--morado);color:#fff;font:inherit;font-size:15px;font-weight:700;text-decoration:none;cursor:pointer;width:100%}
.boton:hover{color:#fff;background:#7440e6}
.boton.claro{background:#fff;color:var(--osc);border:1px solid #cfc3f0}
.boton.claro:hover{background:#f6f2ff;color:var(--osc)}
.boton.oscuro{background:var(--osc)}
.boton:disabled{background:#d9cff3;color:#4c4366;cursor:not-allowed}
.boton.claro:disabled{background:#fff;color:#8a82a0}
.dos{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.toast{position:fixed;top:12px;left:50%;transform:translateX(-50%);width:min(440px,calc(100% - 32px));padding:12px 14px;border-radius:12px;font-size:14px;z-index:20;box-shadow:0 6px 24px rgba(42,20,84,.18)}
.toast.ok{background:#dff5f2;color:var(--verde-texto)}
.toast.error{background:#fdecea;color:var(--rojo)}
.hero{background:var(--osc);color:#fff;padding:24px 24px 0;position:relative;min-height:360px;display:flex;flex-direction:column}
.hero-top{display:flex;align-items:center;justify-content:space-between;gap:10px}
.marca{display:flex;align-items:center;gap:10px}
.marca img{width:52px;height:33px;object-fit:contain;background:#fff;border-radius:8px;padding:4px}
.marca small{display:block;font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:#cbb8ff}
.marca span{font-size:14px;font-weight:600}
.pildora{display:inline-flex;align-items:center;gap:6px;padding:6px 10px;border-radius:999px;background:rgba(255,255,255,.12);font-size:12px;font-weight:600;color:#fff}
.pildora .ico{width:14px;height:14px;color:var(--dorado)}
.hero h1{margin-top:34px;font-size:34px;line-height:1.1;color:#fff;max-width:230px}
.hero p{margin-top:12px;font-size:14px;color:#ddd2ff;max-width:210px}
.ilustracion{position:absolute;right:12px;bottom:28px;width:160px;height:178px}
.hoja{background:var(--lavanda);border-radius:28px 28px 0 0;margin-top:-18px;position:relative;padding:28px 24px 28px;display:flex;flex-direction:column;gap:18px;flex:1}
ol.pasos{margin:0;padding:0;list-style:none;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
ol.pasos li{display:flex;flex-direction:column;align-items:center;gap:6px;text-align:center;font-size:12px;color:var(--texto)}
ol.pasos b{width:34px;height:34px;border-radius:50%;background:var(--morado);color:#fff;display:flex;align-items:center;justify-content:center;font-size:14px}
.boton.google{background:#fff;color:#1f1f1f;border:1px solid #d6cdea;min-height:56px;font-size:16px;font-weight:600}
.boton.google:hover{background:#faf8ff;color:#1f1f1f}
.nota{display:flex;gap:12px;align-items:flex-start;padding:14px;border-radius:14px;background:#fff6dd;color:#5c3d00;font-size:13px}
.nota .ico{width:20px;height:20px;color:#7a5200}
.enlaces{display:flex;justify-content:center;gap:18px;font-size:13px;font-weight:600}
.visitante{text-align:center;font-size:14px;color:var(--texto)}.visitante a{font-weight:700}
label.campo input,label.campo select{min-height:48px;padding:0 12px;border-radius:12px;border:1px solid #cfc3f0;font:inherit;font-size:15px;font-weight:400;color:var(--tinta);background:#fff;width:100%}
label.campo small{font-weight:500;color:var(--suave)}
.dos-campos{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
@media (max-width:420px){.dos-campos{grid-template-columns:1fr}}
.centro{text-align:center}
.saludo{display:flex;align-items:center;justify-content:space-between;gap:12px}
.saludo div{display:flex;flex-direction:column;gap:4px}
.avatar{width:44px;height:44px;border-radius:50%;background:var(--morado);color:#fff;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:16px;text-decoration:none;flex:none}
.avatar:hover{color:#fff}
.aviso-ti{display:flex;gap:10px;align-items:center;padding:10px 12px;border-radius:12px;background:#fff6dd;color:#5c3d00;font-size:13px}
.aviso-ti .ico{width:18px;height:18px;color:#7a5200}
.clave-fila{display:flex;gap:14px;align-items:center}
.qr{flex:none;width:132px;height:132px;border-radius:12px;border:1px solid var(--borde);background:#fff;padding:4px}
.red{display:flex;flex-direction:column;gap:4px;min-width:0}
.red strong{font-size:22px;color:var(--osc)}
.frase-caja{display:flex;flex-direction:column;gap:4px;padding:10px 12px;border-radius:12px;background:var(--lavanda)}
.frase{font-family:ui-monospace,Menlo,Consolas,monospace;font-size:18px;font-weight:700;color:var(--osc);word-break:break-all}
.stat{background:#fff;border:1px solid var(--borde);border-radius:16px;padding:12px;display:flex;flex-direction:column;gap:6px}
.stat strong{font-size:20px;color:var(--osc)}
.stat strong small{font-size:13px;font-weight:500;color:var(--suave)}
.barra{display:block;height:6px;border-radius:3px;background:#ece5fb;overflow:hidden}
.barra i{display:block;height:6px;width:0;border-radius:3px;background:var(--turquesa)}
.barra.oro i{background:var(--dorado)}
.atajo{display:flex;align-items:center;gap:10px;min-height:56px;padding:0 12px;border-radius:14px;background:#fff;border:1px solid var(--borde);text-decoration:none;color:var(--tinta);font-size:13px;font-weight:600}
.atajo .ico{color:var(--morado)}
.bienvenida{position:relative;background:var(--osc);color:#fff;border-radius:22px;padding:22px 20px;min-height:168px;overflow:hidden}
.bienvenida h1{color:#fff;font-size:26px;margin-top:4px;max-width:210px}
.bienvenida .chip{margin-top:12px}
.bienvenida p{font-size:13px;color:#cbb8ff}
.bienvenida .correo{font-size:12px;color:#ddd2ff;margin-top:10px;max-width:210px;word-break:break-all}
.ilustracion-cel{position:absolute;right:16px;top:20px;width:92px;height:122px}
ul.checks{margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:10px;font-size:13px;color:var(--texto)}
ul.checks li{display:flex;gap:10px}
ul.checks .ico{width:18px;height:18px;color:var(--verde-texto);margin-top:1px}
label.acepto{display:flex;gap:12px;align-items:flex-start;padding:12px;border-radius:12px;background:var(--lavanda);font-size:13px;cursor:pointer}
label.acepto input,label.opcion input{width:20px;height:20px;margin:0;flex:none;accent-color:var(--morado)}
.empuja{margin-top:auto;display:flex;flex-direction:column;gap:10px}
.cabecera{display:flex;align-items:center;gap:10px}
.volver{width:44px;height:44px;border-radius:12px;background:#fff;border:1px solid var(--borde);display:flex;align-items:center;justify-content:center;color:var(--osc);flex:none}
.resumen{background:var(--osc);color:#fff;border-radius:18px;padding:16px;display:flex;flex-direction:column;gap:10px}
.resumen .fila{display:flex;align-items:baseline;justify-content:space-between;gap:10px}
.resumen span{font-size:14px;color:#ddd2ff}
.resumen strong{font-size:24px}
.resumen strong small{font-size:14px;font-weight:500;color:#ddd2ff}
.resumen strong span{font-size:24px;color:#fff}
.segmentos{display:grid;gap:6px}
.segmentos i{display:block;height:8px;border-radius:4px;background:rgba(255,255,255,.18)}
.segmentos i.lleno{background:var(--turquesa)}
.equipo{background:#fff;border:1px solid var(--borde);border-radius:16px;padding:14px;display:flex;gap:12px;align-items:flex-start}
.equipo .icono{flex:none;width:44px;height:44px;border-radius:12px;background:#efe7ff;display:flex;align-items:center;justify-content:center;color:var(--morado)}
.equipo .datos{flex:1;min-width:0;display:flex;flex-direction:column;gap:3px}
.equipo .titulo{display:flex;justify-content:space-between;gap:8px;align-items:center}
.equipo strong{font-size:15px;color:var(--osc);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.equipo .chip{flex:none;align-self:center}
.equipo .linea{font-size:13px;color:var(--texto)}
.anterior{background:#fff;border:1px dashed #cfc3f0;border-radius:14px;padding:12px 14px;display:flex;justify-content:space-between;gap:10px;font-size:13px;color:var(--texto)}
.cuidado{background:#fff6dd;border-radius:16px;padding:14px;display:flex;flex-direction:column;gap:10px;color:#5c3d00;font-size:13px}
.vacio-caja{background:#fff;border:1px dashed #cfc3f0;border-radius:14px;padding:16px;font-size:13px;color:var(--texto)}
.sistemas{display:flex;flex-wrap:wrap;gap:6px}
.sistemas button,.temas button{min-height:40px;padding:0 14px;border-radius:999px;border:1px solid #cfc3f0;background:#fff;color:var(--osc);font:inherit;font-size:13px;font-weight:600;cursor:pointer}
.sistemas button[aria-selected=true],.temas button[aria-pressed=true]{background:var(--osc);border-color:var(--osc);color:#fff}
.guia{position:relative;overflow:hidden}
ol.pasos-guia{margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:10px;max-width:calc(100% - 84px)}
ol.pasos-guia li{display:flex;gap:10px;align-items:flex-start;font-size:13px;color:var(--texto)}
ol.pasos-guia b{flex:none;width:24px;height:24px;border-radius:50%;background:#efe7ff;color:var(--osc);font-size:12px;display:flex;align-items:center;justify-content:center}
.ilustracion-guia{position:absolute;right:12px;bottom:14px;width:80px;height:70px}
details{background:#fff;border:1px solid var(--borde);border-radius:14px;padding:0 14px}
summary{min-height:46px;display:flex;align-items:center;font-size:13px;font-weight:600;cursor:pointer}
details p{margin:0 0 12px;font-size:13px;color:var(--texto)}
.pestanas{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));padding:4px;border-radius:14px;background:#e8defd}
.pestanas button{min-height:42px;border:0;border-radius:10px;background:transparent;color:#4c4366;font:inherit;font-size:13px;font-weight:600;cursor:pointer}
.pestanas button[aria-selected=true]{background:#fff;color:var(--osc);font-weight:700}
fieldset{border:0;margin:0;padding:0;display:flex;flex-direction:column;gap:8px}
legend{font-size:13px;font-weight:700;margin-bottom:8px}
label.opcion{display:flex;gap:10px;align-items:center;min-height:46px;padding:6px 12px;border-radius:12px;border:1px solid #d9cff3;font-size:13px;cursor:pointer}
.temas{display:flex;flex-wrap:wrap;gap:6px}
.temas button{min-height:38px;padding:0 12px;font-size:12px}
textarea{padding:10px 12px;border-radius:12px;border:1px solid #cfc3f0;font:inherit;font-size:13px;font-weight:400;resize:vertical;color:var(--tinta);min-height:84px}
label.campo{display:flex;flex-direction:column;gap:6px;font-size:13px;font-weight:700}
.restantes{display:flex;flex-wrap:wrap;justify-content:space-between;gap:4px 12px;font-size:12px;color:var(--suave)}
.solicitud{background:#fff;border:1px solid var(--borde);border-radius:14px;padding:12px 14px;display:flex;flex-direction:column;gap:6px}
.solicitud .fila{display:flex;justify-content:space-between;gap:10px;align-items:center}
.solicitud strong{font-size:13px}
.respuesta{font-size:12px;color:var(--texto);background:var(--lavanda);border-radius:10px;padding:8px 10px}
.perfil{flex-direction:row;align-items:center;gap:14px}
.perfil .avatar{width:56px;height:56px;font-size:22px}
.perfil div{display:flex;flex-direction:column;gap:3px;min-width:0}
.perfil strong{font-size:16px;color:var(--osc)}
.perfil .suave{word-break:break-all}
ol.historial{margin:0;padding:0;list-style:none}
ol.historial li{display:flex;gap:12px;padding:8px 0;border-bottom:1px solid #f0eafc}
ol.historial i{flex:none;width:10px;height:10px;margin-top:5px;border-radius:50%;background:#b7add0}
ol.historial i.activa{background:var(--turquesa)}
ol.historial div{flex:1;display:flex;flex-direction:column;gap:2px}
ol.historial .fila{display:flex;flex-direction:row;justify-content:space-between;gap:8px}
ol.historial strong{font-size:13px}
ol.historial span{font-size:12px;color:var(--texto)}
.politica-seccion{display:flex;flex-direction:column;gap:4px}
.politica-seccion p{font-size:13px;color:var(--texto)}
nav.inferior{position:fixed;bottom:0;left:50%;transform:translateX(-50%);width:min(480px,100%);height:68px;background:#fff;border-top:1px solid var(--borde);display:grid;grid-template-columns:repeat(4,minmax(0,1fr));z-index:10}
nav.inferior a{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;text-decoration:none;color:var(--suave);font-size:11px;font-weight:600}
nav.inferior a[aria-current=page]{color:var(--morado);font-weight:700}
@media (min-width:600px) and (max-width:899px){.app{box-shadow:0 0 0 1px var(--borde)}}
.nav-marca,nav.inferior a.nav-cuenta,nav.inferior a.nav-salir{display:none}
.arriba-der{display:flex;align-items:center;gap:8px;flex:none}
.salir-ico{width:44px;height:44px;border-radius:50%;border:1px solid var(--borde);background:#fff;display:flex;align-items:center;justify-content:center;color:var(--osc)}
.salir-ico:hover{color:var(--rojo)}
.tipos-caja{display:flex;flex-direction:column;gap:8px}
.tipos-caja>span{font-size:13px;font-weight:700;color:var(--osc)}
.tipos{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px}
.tipo span{font-size:11px;letter-spacing:-.01em}
.tipo{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;min-height:76px;padding:8px 2px;min-width:0;border-radius:14px;border:1px solid #d9cff3;background:#fff;color:var(--osc);font:inherit;font-size:12px;font-weight:600;cursor:pointer;text-align:center}
.tipo .ico{width:26px;height:26px;color:var(--morado)}
.tipo[aria-pressed=true]{background:var(--osc);border-color:var(--osc);color:#fff}
.tipo[aria-pressed=true] .ico{color:var(--dorado)}
.disp-lista{display:flex;flex-direction:column;gap:8px}
.disp{display:flex;gap:12px;align-items:center;padding:10px 12px;border-radius:14px;background:var(--lavanda)}
.disp .icono{flex:none;width:42px;height:42px;border-radius:12px;background:#fff;display:flex;align-items:center;justify-content:center;color:var(--morado)}
.disp.pendiente .icono{color:#8a82a0;border:1px dashed #cfc3f0;background:transparent}
.disp .datos{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}
.disp strong{font-size:14px;color:var(--osc);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.disp .chip{flex:none}
@media (min-width:900px){
body{background:var(--lavanda)}
.app{max-width:none;min-height:100vh}
.app.con-nav{display:grid;grid-template-columns:264px minmax(0,1fr);align-items:start}
.app.con-nav>section{grid-column:2;grid-row:1}
nav.inferior{position:sticky;top:0;left:auto;transform:none;width:auto;height:100vh;grid-column:1;grid-row:1;border-top:0;border-right:1px solid var(--borde);display:flex;flex-direction:column;gap:4px;padding:24px 16px}
nav.inferior a{flex-direction:row;justify-content:flex-start;gap:12px;min-height:46px;padding:0 14px;border-radius:12px;font-size:14px}
nav.inferior a:hover{background:#f6f2ff;color:var(--osc)}
nav.inferior a[aria-current=page]{background:#efe7ff}
.nav-marca{display:flex;align-items:center;gap:10px;padding:0 8px 24px}
.nav-marca img{width:52px;height:33px;object-fit:contain}
.nav-marca small{display:block;font-size:11px;letter-spacing:.06em;text-transform:uppercase;color:var(--suave)}
.nav-marca span{font-size:15px;font-weight:700;color:var(--osc)}
nav.inferior a.nav-salir{display:flex;margin-top:auto;color:var(--suave)}
nav.inferior a.nav-salir:hover{color:var(--rojo);background:#fdecea}
nav.inferior a.nav-cuenta{display:flex;min-height:68px;padding:12px 10px}
nav.inferior a.nav-cuenta .avatar{width:38px;height:38px;font-size:15px}
.nav-persona{display:flex;flex-direction:column;min-width:0}
.nav-persona b{font-size:13px;color:var(--osc);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.nav-persona small{font-size:11px;font-weight:500;color:var(--suave);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.vista{width:100%;max-width:1040px;margin:0 auto;padding:40px 48px 56px;gap:18px}
.vista.sin-nav{padding-bottom:48px}
h1{font-size:28px}
.app.con-nav .cabecera .volver{display:none}
.tarjeta{padding:22px;border-radius:20px}
#vista-inicio .saludo .arriba-der{display:none}
#conClave{display:grid;grid-template-columns:200px minmax(0,1fr);gap:14px 28px;align-items:start}
#conClave .clave-fila{display:contents}
#conClave .qr{width:200px;height:200px;grid-column:1;grid-row:1/span 3}
#conClave .red,#conClave .frase-caja,#conClave .dos{grid-column:2}
#conClave .frase{font-size:24px}
#conClave .dos{max-width:420px}
#atajos{grid-template-columns:repeat(4,minmax(0,1fr))}
#eqLista{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
#eqLista .vacio-caja{grid-column:1/-1}
#eqAnteriores{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.cuidado{flex-direction:row;align-items:center;gap:20px}
.cuidado .boton{width:auto;flex:none}
.guia{min-height:240px}
ol.pasos-guia{max-width:calc(100% - 200px)}
.ilustracion-guia{width:170px;height:150px;right:28px;bottom:28px}
.pestanas{max-width:440px}
#ayudaClave,#ayudaTi{max-width:720px}
#vista-cuenta{max-width:820px}
#vista-politica{max-width:820px}
#vista-bienvenida{max-width:1040px;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);grid-template-rows:auto auto auto;gap:20px 28px;align-content:start}
#vista-bienvenida .saludo{grid-column:1/-1}
#vista-bienvenida .bienvenida{grid-column:1;grid-row:2/span 2;min-height:420px;padding:36px;align-self:stretch}
#vista-bienvenida .bienvenida h1{font-size:38px;max-width:300px}
#vista-bienvenida .correo{max-width:300px}
#vista-bienvenida .ilustracion-cel{width:160px;height:212px;right:32px;top:auto;bottom:32px}
#vista-bienvenida .tarjeta{grid-column:2;grid-row:2}
#vista-bienvenida .empuja{grid-column:2;grid-row:3;margin-top:0}
.dividida{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);min-height:100vh}
.dividida .hero{min-height:100vh;padding:48px 56px;overflow:hidden}
.dividida .hero h1{margin-top:auto;font-size:54px;max-width:520px}
.dividida .hero p{font-size:17px;max-width:420px;margin-bottom:auto}
.dividida .ilustracion{position:static;align-self:flex-end;width:300px;height:334px;margin:-40px 0 24px}
.dividida .hoja{margin:0;border-radius:0;padding:56px;justify-content:center;align-items:center}
.dividida .hoja>*{width:100%;max-width:440px}
.dividida .empuja{margin-top:8px}
}
`;

const SCRIPT = `
(function(){
  var $ = function(id){ return document.getElementById(id); };
  var datos = null, visible = false, vistaActual = '', equiposCache = null;

  var GUIAS = {
    android: { nombre: 'Android', titulo: 'En tu celular Android', pasos: ['Abre Ajustes y toca «Wi-Fi».', 'Elige la red RED. Si ya la tenías, tócala y elige «Olvidar».', 'Escribe tu clave personal o toca el ícono de QR y escanea el código de «Mi WiFi» desde otro equipo.', 'Toca «Conectar».'] },
    iphone: { nombre: 'iPhone', titulo: 'En tu iPhone o iPad', pasos: ['Abre Ajustes y toca «Wi-Fi».', 'Elige la red RED. Si ya la tenías, toca la (i) y «Omitir esta red».', 'Escribe tu clave personal. También puedes apuntar la cámara al código QR de «Mi WiFi» mostrado en otro equipo.', 'Toca «Conectarse».'] },
    windows: { nombre: 'Windows', titulo: 'En tu laptop con Windows', pasos: ['Haz clic en el ícono de red, abajo a la derecha.', 'Elige RED y marca «Conectar automáticamente».', 'Escribe tu clave personal y haz clic en «Siguiente».', 'Si pregunta si quieres que te vean otros equipos, elige «No».'] },
    mac: { nombre: 'Mac', titulo: 'En tu Mac', pasos: ['Haz clic en el ícono de Wi-Fi en la barra de arriba.', 'Elige la red RED.', 'Escribe tu clave personal y haz clic en «Conectarse».'] },
    chromebook: { nombre: 'Chromebook', titulo: 'En tu Chromebook', pasos: ['Haz clic en la hora, abajo a la derecha.', 'Elige la red RED.', 'Escribe tu clave personal y haz clic en «Conectar».'] }
  };
  var ORDEN_GUIAS = ['android', 'iphone', 'windows', 'mac', 'chromebook'];
  var TEMAS = [['conectar', 'No me puedo conectar'], ['extra', 'Necesito otra clave'], ['perdi', 'Perdí mi equipo'], ['otro', 'Otro']];
  var ESTADOS = { pendiente: ['Pendiente', 'pend'], aprobada: ['Aprobada', 'ok'], resuelta: ['Resuelta', 'ok'], rechazada: ['No aprobada', 'mal'] };
  var ua = navigator.userAgent;
  var sistema = /iphone|ipad/i.test(ua) ? 'iphone' : /android/i.test(ua) ? 'android' : /windows/i.test(ua) ? 'windows' : /cros/i.test(ua) ? 'chromebook' : /mac/i.test(ua) ? 'mac' : 'android';
  var tema = 'conectar', pestanaAyuda = 'clave';
  var TIPOS = [['celular', 'Celular'], ['tableta', 'Tablet'], ['computadora', 'Computadora'], ['otro', 'Otro']];
  var NOMBRE_TIPO = { celular: 'celular', tableta: 'tablet', computadora: 'computadora', otro: 'equipo' };
  var seleccion = [];
  function icoDe(tipo){ return ICO[tipo] || ICO.celular; }

  function el(tag, clase, texto){
    var e = document.createElement(tag);
    if (clase) e.className = clase;
    if (texto != null) e.textContent = String(texto);
    return e;
  }
  function ver(id, si){ $(id).classList.toggle('oculto', !si); }
  function textoEn(clase, texto){
    var els = document.querySelectorAll('.' + clase);
    for (var i = 0; i < els.length; i++) els[i].textContent = texto;
  }
  var tToast = null;
  function avisar(texto, tipo){
    var t = $('toast'); t.textContent = texto; t.className = 'toast ' + (tipo || 'error');
    clearTimeout(tToast); tToast = setTimeout(function(){ t.className = 'toast oculto'; }, tipo === 'ok' ? 4000 : 7000);
  }
  function fechaCorta(iso){
    if (!iso) return '';
    return new Date(iso).toLocaleDateString('es-EC', { day: 'numeric', month: 'short', year: 'numeric' });
  }
  function haceCuanto(iso){
    var min = Math.round((Date.now() - Date.parse(iso)) / 60000);
    if (min < 60) return 'hace ' + Math.max(1, min) + ' min';
    var h = Math.round(min / 60);
    if (h < 24) return 'hace ' + h + (h === 1 ? ' hora' : ' horas');
    var d = new Date(iso);
    var ayer = new Date(); ayer.setDate(ayer.getDate() - 1);
    var hora = d.toLocaleTimeString('es-EC', { hour: '2-digit', minute: '2-digit' });
    if (d.toDateString() === ayer.toDateString()) return 'ayer a las ' + hora;
    return 'el ' + d.toLocaleDateString('es-EC', { day: 'numeric', month: 'short' });
  }

  function pedir(metodo, ruta, cuerpo){
    var op = { method: metodo, headers: { 'X-Lev-Wifi': '1' }, credentials: 'same-origin' };
    if (cuerpo) { op.headers['Content-Type'] = 'application/json'; op.body = JSON.stringify(cuerpo); }
    return fetch(ruta, op).then(function(r){
      return r.json().catch(function(){ return {}; }).then(function(d){
        if (!r.ok) { var e = new Error(d.error || ('Error ' + r.status)); e.estado = r.status; throw e; }
        return d;
      });
    });
  }

  var MENSAJES = {
    dominio: 'Entra con tu cuenta del colegio (@lev.edu.ec), no con una cuenta personal.',
    error: 'No se pudo completar el inicio de sesión. Inténtalo otra vez.',
    configuracion: 'El portal aún no está listo. Avisa al área de TI.'
  };
  var estadoUrl = new URLSearchParams(location.search).get('estado');
  if (estadoUrl && MENSAJES[estadoUrl]) avisar(MENSAJES[estadoUrl]);
  if (estadoUrl) history.replaceState(null, '', '/' + location.hash);

  // ---------- Navegación ----------
  var VISTAS = ['entrar', 'bienvenida', 'inicio', 'equipos', 'guias', 'ayuda', 'cuenta', 'politica'];
  var PUBLICAS = ['guias', 'politica'];
  function destino(){
    var h = (location.hash || '').replace('#', '');
    if (h === 'ayuda-ti') { pestanaAyuda = 'ti'; h = 'ayuda'; }
    if (!datos) return PUBLICAS.indexOf(h) >= 0 ? h : 'entrar';
    if (datos.permitido && !datos.politica.aceptada && h !== 'politica') return 'bienvenida';
    if (VISTAS.indexOf(h) < 0 || h === 'entrar' || h === 'bienvenida') return 'inicio';
    return h;
  }
  function mostrar(){
    var v = destino();
    VISTAS.forEach(function(x){ ver('vista-' + x, x === v); });
    var conNav = !!datos && v !== 'bienvenida' && v !== 'entrar';
    ver('nav', conNav);
    document.querySelector('.app').classList.toggle('con-nav', conNav);
    var links = document.querySelectorAll('nav.inferior a');
    for (var i = 0; i < links.length; i++) {
      if (links[i].getAttribute('data-vista') === v) links[i].setAttribute('aria-current', 'page');
      else links[i].removeAttribute('aria-current');
    }
    var volver = datos ? (datos.politica.aceptada || !datos.permitido ? '#cuenta' : '#bienvenida') : '#';
    $('volverPolitica').setAttribute('href', volver);
    var volverGuias = document.querySelector('#vista-guias .volver');
    volverGuias.setAttribute('href', datos ? '#inicio' : '#');
    if (v !== vistaActual) window.scrollTo(0, 0);
    vistaActual = v;
    if (v === 'equipos') cargarEquipos();
    if (v === 'ayuda') { pintarAyuda(); if (pestanaAyuda === 'ti') cargarSolicitudes(); }
  }
  window.addEventListener('hashchange', mostrar);

  // ---------- Datos ----------
  function pintarFrase(){
    $('frase').textContent = datos && datos.clave ? (visible ? datos.clave.frase : '•••• •••• •••• ••••') : '';
    $('mostrar').textContent = visible ? 'Ocultar' : 'Mostrar';
  }
  function barra(id, valor, total){
    var pct = total ? Math.min(100, Math.round(valor * 100 / total)) : 0;
    $(id).style.width = pct + '%';
  }

  function pintar(){
    if (!datos) { mostrar(); return; }
    var primer = String(datos.nombre || '').split(' ')[0];
    textoEn('t-saludo', 'Hola, ' + primer);
    textoEn('t-nombre', datos.nombre);
    textoEn('t-correo', datos.correo);
    textoEn('t-curso', datos.curso || '');
    textoEn('t-inicial', (primer.charAt(0) || '?').toUpperCase());
    textoEn('t-red', datos.red || 'LEV');
    textoEn('t-max', String(datos.maxDispositivos));
    var uno = datos.maxDispositivos === 1;
    textoEn('t-equipos', datos.maxDispositivos + (uno ? ' equipo' : ' equipos'));
    var te = $('textoEquipos'); te.textContent = 'Sirve para ';
    te.appendChild(el('b', null, datos.maxDispositivos + (uno ? ' dispositivo' : ' dispositivos')));
    te.appendChild(document.createTextNode(uno ? ' a la vez: elige el equipo que usarás en el colegio.' : ' tuyos a la vez, por ejemplo tu celular y tu laptop.'));
    textoEn('t-limite', String(datos.limite));
    var cursos = document.querySelectorAll('.t-curso');
    for (var i = 0; i < cursos.length; i++) cursos[i].classList.toggle('oculto', !datos.curso);

    ver('avisoTi', !!datos.aviso);
    $('avisoTexto').textContent = datos.aviso || '';

    var tiene = !!datos.clave;
    ver('sinPermiso', !datos.permitido);
    if (!datos.permitido) {
      $('sinPermiso').textContent = {
        nivel: 'Tu curso todavía no puede registrar dispositivos en la red. Si crees que es un error, escríbenos desde «Ayuda».',
        bloqueado: 'Tu acceso a la red está suspendido. Acércate al área de TI.',
        'perfil-inactivo': 'El acceso a la red para tu perfil (' + (datos.curso || '') + ') todavía no está habilitado. Acércate al área de TI.'
      }[datos.motivo] || 'Tu cuenta todavía no tiene un rol en la red. Pídelo aquí abajo y el área de TI lo revisará.';
    }
    ver('pedirAcceso', datos.motivo === 'sin-perfil');
    if (datos.motivo === 'sin-perfil') pintarPedidoAcceso();
    ver('sinClave', datos.permitido && !tiene);
    ver('conClave', datos.permitido && tiene);
    ver('estadisticas', datos.permitido);
    if (tiene) $('qr').src = '/api/mi-qr.svg?v=' + encodeURIComponent(datos.clave.creada);
    pintarFrase();

    var libres = Math.max(0, datos.limite - datos.usadas);
    $('statEquipos').textContent = String(datos.conectados);
    $('statLibres').textContent = String(libres);
    barra('barraEquipos', datos.conectados, datos.maxDispositivos);
    barra('barraLibres', libres, datos.limite);

    $('botonAceptar').textContent = tiene ? 'Aceptar y continuar' : 'Aceptar y generar mi clave';
    $('tiposBienvenida').parentNode.classList.toggle('oculto', tiene || !datos.permitido);

    var ol = $('historial'); ol.textContent = '';
    if (!datos.historial.length) ol.appendChild(el('li', 'suave', 'Todavía no has generado claves.'));
    datos.historial.forEach(function(h){
      var li = el('li'), caja = el('div'), fila = el('div', 'fila');
      fila.appendChild(el('strong', null, h.activa ? 'Clave actual' : 'Reemplazada'));
      fila.appendChild(el('span', null, fechaCorta(h.creada)));
      caja.appendChild(fila);
      caja.appendChild(el('span', null, h.motivo || ''));
      li.appendChild(el('i', h.activa ? 'activa' : '')); li.appendChild(caja); ol.appendChild(li);
    });
    var pol = datos.politica;
    $('politicaEstado').textContent = pol.aceptada ? 'Aceptada' : 'Pendiente';
    $('politicaEstado').className = 'chip ' + (pol.aceptada ? 'ok' : 'pend');
    $('politicaFecha').textContent = pol.aceptada && pol.cuando ? 'La aceptaste el ' + fechaCorta(pol.cuando) + '.' : 'Todavía no la has aceptado.';
    pintarGuia();
    pintarTipos();
    pintarDispositivos();
    pintarExtra();
    mostrar();
  }

  function cargar(){
    return pedir('GET', '/api/yo').then(function(d){ datos = d.sesion === false ? null : d; equiposCache = null; pintar(); })
      .catch(function(e){ avisar(e.message); mostrar(); });
  }

  // ---------- Acciones ----------
  // ---------- Pedir acceso (cuenta sin rol) ----------
  var ESTADO_PA = { pendiente: 'en revisión', aprobado: 'aprobado', rechazado: 'no aprobado' };
  function pintarPedidoAcceso(){
    var pa = datos.pedidoAcceso;
    var sel = $('paNivel');
    if (!sel.options.length) {
      (datos.cursos || []).forEach(function(c){ var op = el('option', null, c.etiqueta); op.value = c.nivel; sel.appendChild(op); });
      pintarParalelosPa();
    }
    var pendiente = pa && pa.estado === 'pendiente';
    ver('paForm', !pendiente);
    var t = '';
    if (pa) {
      t = 'Tu pedido como ' + pa.rol + (pa.curso ? ' (' + pa.curso + ')' : '') + ' está ' + (ESTADO_PA[pa.estado] || pa.estado) + '.';
      if (pa.estado === 'pendiente') t += ' Lo enviaste el ' + fechaCorta(pa.cuando) + '. Vuelve a entrar más tarde.';
      if (pa.respuesta) t += ' TI: ' + pa.respuesta;
      if (pa.estado === 'rechazado') t += ' Puedes enviar otro pedido.';
    } else t = 'Dinos quién eres. El área de TI revisa tu pedido y, cuando lo apruebe, podrás generar tu clave aquí.';
    $('paEstado').textContent = t;
    ver('paCurso', $('paRol').value === 'estudiante');
  }
  function pintarParalelosPa(){
    var c = (datos.cursos || []).filter(function(x){ return x.nivel === $('paNivel').value; })[0];
    var dl = $('paParalelos'); dl.textContent = '';
    (c ? c.paralelos : []).forEach(function(p){ var op = el('option'); op.value = p; dl.appendChild(op); });
  }
  $('paRol').addEventListener('change', function(){ ver('paCurso', this.value === 'estudiante'); });
  $('paNivel').addEventListener('change', pintarParalelosPa);
  $('paForm').addEventListener('submit', function(ev){
    ev.preventDefault();
    var b = $('paEnviar'); b.disabled = true;
    var est = $('paRol').value === 'estudiante';
    pedir('POST', '/api/pedir-acceso', { perfil: $('paRol').value, nivel: est ? $('paNivel').value : null, paralelo: est ? $('paParalelo').value : null, mensaje: $('paMensaje').value })
      .then(function(){ avisar('Pedido enviado. El área de TI lo revisará.', 'ok'); return cargar(); })
      .catch(function(e){ avisar(e.message); })
      .then(function(){ b.disabled = false; });
  });

  // ---------- Tipo de equipo ----------
  function pintarTipos(){
    var max = datos ? datos.maxDispositivos : 1;
    if (seleccion.length > max) seleccion = seleccion.slice(0, max);
    textoEn('t-pregunta-tipo', max === 1 ? '¿En qué equipo la vas a usar?' : '¿En qué equipos la vas a usar? Elige hasta ' + max);
    ['tiposBienvenida', 'tiposSinClave', 'tiposNueva'].forEach(function(id){
      var cont = $(id); cont.textContent = '';
      TIPOS.forEach(function(t){
        var b = el('button', 'tipo'); b.type = 'button';
        b.setAttribute('aria-pressed', String(seleccion.indexOf(t[0]) >= 0));
        b.innerHTML = icoDe(t[0]);
        b.appendChild(el('span', null, t[1]));
        b.addEventListener('click', function(){
          var i = seleccion.indexOf(t[0]);
          if (i >= 0) seleccion.splice(i, 1);
          else if (max === 1) seleccion = [t[0]];
          else if (seleccion.length < max) seleccion.push(t[0]);
          else { avisar('Tu clave sirve para ' + max + ' equipos: quita uno para elegir otro.'); return; }
          pintarTipos();
        });
        cont.appendChild(b);
      });
    });
    actualizarBotones();
  }
  function actualizarBotones(){
    var hay = seleccion.length > 0;
    var tiene = datos && datos.clave;
    $('botonAceptar').disabled = !$('acepto').checked || (!tiene && datos && datos.permitido && !hay);
    $('generarPrimera').disabled = !hay;
    if (datos) {
      var libres = Math.max(0, datos.limite - datos.usadas);
      $('generarNueva').disabled = !hay || libres === 0 || !datos.permitido;
    }
  }
  function textoTipos(lista){
    var n = lista.map(function(t){ return NOMBRE_TIPO[t] || 'equipo'; });
    return n.length > 1 ? n.slice(0, -1).join(', ') + ' y ' + n[n.length - 1] : (n[0] || 'equipo');
  }

  function generar(boton, motivo){
    if (!seleccion.length) { avisar('Elige en qué equipo vas a usar la clave.'); return Promise.resolve(); }
    boton.disabled = true;
    var elegidos = seleccion.slice();
    return pedir('POST', '/api/mi-clave', { motivo: motivo, equipos: elegidos }).then(function(){
      visible = true; seleccion = [];
      return cargar().then(function(){
        location.hash = '#inicio';
        avisar('¡Listo! Conecta tu ' + textoTipos(elegidos) + ' con esta clave o escanea el QR.', 'ok');
      });
    }).catch(function(e){ avisar(e.message); })
      .then(function(){ pintarAyuda(); pintarTipos(); });
  }

  // ---------- Mis dispositivos (inicio) ----------
  function pintarDispositivos(){
    var lista = (datos && datos.clave && datos.dispositivos) || [];
    ver('misDispositivos', !!(datos && datos.clave));
    pintarListaDisp($('dispLista'), lista);
  }
  function pintarListaDisp(cont, lista){
    cont.textContent = '';
    if (!lista.length) cont.appendChild(el('p', 'suave', 'Cuando te conectes, tu equipo aparecerá aquí.'));
    lista.forEach(function(d){
      var fila = el('div', 'disp' + (d.pendiente ? ' pendiente' : ''));
      var ic = el('span', 'icono'); ic.innerHTML = icoDe(d.tipo);
      var info = el('div', 'datos');
      info.appendChild(el('strong', null, d.nombre));
      info.appendChild(el('span', 'suave', d.pendiente ? 'Aún no se conecta con tu clave' : (d.detalle || (d.conectado ? 'Conectado' : 'Visto ' + haceCuanto(d.ultima)))));
      fila.appendChild(ic); fila.appendChild(info);
      if (d.pendiente) fila.appendChild(el('span', 'chip pend', 'Pendiente'));
      else if (!d.declarado) fila.appendChild(el('span', 'chip mal', 'No lo elegiste'));
      else if (d.conectado) fila.appendChild(el('span', 'chip ok', 'Conectado'));
      else fila.appendChild(el('span', 'chip', 'Desconectado'));
      cont.appendChild(fila);
    });
  }

  // ---------- Red adicional (celular de asistencia) ----------
  var visibleEx = false;
  function pintarExtra(){
    var ex = datos && datos.permitido ? datos.extra : null;
    ver('claveExtra', !!ex);
    if (!ex) return;
    $('exRed').textContent = ex.red; $('exRedNombre').textContent = ex.red;
    var tiene = !!ex.clave;
    ver('exGenerar', !tiene); ver('exCon', tiene);
    $('exTexto').textContent = tiene
      ? 'Úsala solo en el celular con el que registras la asistencia. Sirve para ' + ex.maxDispositivos + (ex.maxDispositivos === 1 ? ' equipo.' : ' equipos.')
      : 'Para el celular con el que registras la asistencia. Es una clave aparte, de la red ' + ex.red + ', y sirve para ' + ex.maxDispositivos + (ex.maxDispositivos === 1 ? ' equipo.' : ' equipos.');
    if (tiene) {
      $('exQr').src = '/api/mi-qr.svg?red=extra&v=' + encodeURIComponent(ex.clave.creada);
      $('exFrase').textContent = visibleEx ? ex.clave.frase : '•••• •••• •••• ••••';
      $('exMostrar').textContent = visibleEx ? 'Ocultar' : 'Mostrar';
      pintarListaDisp($('exDisp'), ex.dispositivos || []);
    }
  }
  function generarExtra(boton, motivo){
    boton.disabled = true;
    return pedir('POST', '/api/mi-clave', { red: 'extra', motivo: motivo }).then(function(){
      visibleEx = true;
      return cargar().then(function(){ avisar('¡Listo! Conecta el celular de asistencia a la red ' + datos.extra.red + ' con esta clave.', 'ok'); });
    }).catch(function(e){ avisar(e.message); }).then(function(){ boton.disabled = false; });
  }
  $('exGenerar').addEventListener('click', function(){ generarExtra(this, 'primera'); });
  $('exNueva').addEventListener('click', function(){
    if (!window.confirm('La clave actual de asistencia dejará de funcionar y el celular se desconectará. ¿Generar una nueva?')) return;
    generarExtra(this, 'equipo');
  });
  $('exMostrar').addEventListener('click', function(){ visibleEx = !visibleEx; pintarExtra(); });
  $('exCopiar').addEventListener('click', function(){
    if (!datos || !datos.extra || !datos.extra.clave) return;
    var b = this;
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(datos.extra.clave.frase).then(function(){ b.textContent = 'Copiada'; setTimeout(function(){ b.textContent = 'Copiar clave'; }, 2000); }, function(){ visibleEx = true; pintarExtra(); });
    else { visibleEx = true; pintarExtra(); }
  });

  $('generarPrimera').addEventListener('click', function(){ generar(this, 'primera'); });
  $('mostrar').addEventListener('click', function(){ visible = !visible; pintarFrase(); });
  $('copiar').addEventListener('click', function(){
    if (!datos || !datos.clave) return;
    var b = this;
    var listo = function(){ b.textContent = 'Copiada'; setTimeout(function(){ b.textContent = 'Copiar clave'; }, 2000); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(datos.clave.frase).then(listo, function(){ visible = true; pintarFrase(); });
    else { visible = true; pintarFrase(); }
  });

  $('acepto').addEventListener('change', actualizarBotones);
  $('botonAceptar').addEventListener('click', function(){
    var b = this; b.disabled = true;
    pedir('POST', '/api/aceptar').then(function(){
      datos.politica.aceptada = true;
      if (!datos.clave && datos.permitido) return generar(b, 'primera');
      return cargar().then(function(){ location.hash = '#inicio'; });
    }).catch(function(e){ avisar(e.message); b.disabled = false; });
  });

  // ---------- Equipos ----------
  function tarjetaEquipo(d){
    var art = el('article', 'equipo');
    var ic = el('span', 'icono');
    ic.innerHTML = icoDe(d.tipo);
    var datosEq = el('div', 'datos'), titulo = el('div', 'titulo');
    titulo.appendChild(el('strong', null, d.nombre || d.equipo));
    if (d.conectado) titulo.appendChild(el('span', 'chip ok', 'Conectado'));
    datosEq.appendChild(titulo);
    var linea = [d.nombre ? d.equipo : null, d.so].filter(Boolean).join(' · ');
    if (linea) datosEq.appendChild(el('span', 'linea', linea));
    var lugar = (d.zona ? ' en ' + d.zona : '') + (d.red ? ' · red ' + d.red : '');
    datosEq.appendChild(el('span', 'suave', d.conectado ? 'Ahora' + lugar : 'Visto ' + haceCuanto(d.ultima) + lugar));
    art.appendChild(ic); art.appendChild(datosEq);
    return art;
  }
  function cargarEquipos(){
    if (equiposCache) { pintarEquipos(equiposCache); return; }
    pedir('GET', '/api/mis-equipos').then(function(r){ equiposCache = r; pintarEquipos(r); }).catch(function(e){ avisar(e.message); });
  }
  function pintarEquipos(r){
    var actuales = r.equipos.filter(function(d){ return d.claveActual; });
    var anteriores = r.equipos.filter(function(d){ return !d.claveActual; }).slice(0, 5);
    var conectados = actuales.filter(function(d){ return d.conectado && !d.red; }).length;
    $('eqConectados').textContent = String(conectados);
    var seg = $('eqSegmentos'); seg.textContent = '';
    seg.style.gridTemplateColumns = 'repeat(' + r.maxDispositivos + ', minmax(0, 1fr))';
    for (var i = 0; i < r.maxDispositivos; i++) seg.appendChild(el('i', i < conectados ? 'lleno' : ''));
    $('eqTexto').textContent = conectados >= r.maxDispositivos
      ? (r.maxDispositivos === 1 ? 'Ya hay un equipo usando tu clave. Otro no podrá conectarse mientras este siga conectado.' : 'Llegaste al máximo. Otro equipo no podrá conectarse mientras estos estén conectados.')
      : (r.maxDispositivos === 1 ? 'Tu clave sirve para 1 equipo a la vez. Para cambiar de equipo, genera una clave nueva.' : 'Puedes conectar hasta ' + r.maxDispositivos + ' equipos a la vez con tu clave.');
    var lista = $('eqLista'); lista.textContent = '';
    if (!actuales.length) lista.appendChild(el('p', 'vacio-caja', datos && datos.clave ? 'Todavía no vemos equipos con tu clave. Aparecen unos minutos después de conectarte.' : 'Cuando generes tu clave y te conectes, tus equipos aparecerán aquí.'));
    actuales.forEach(function(d){ lista.appendChild(tarjetaEquipo(d)); });
    ver('eqAnterioresCaja', anteriores.length > 0);
    var ant = $('eqAnteriores'); ant.textContent = '';
    anteriores.forEach(function(d){
      var f = el('div', 'anterior');
      f.appendChild(el('span', null, [d.equipo, d.so].filter(Boolean).join(' · ')));
      f.appendChild(el('span', 'suave', 'Hasta el ' + fechaCorta(d.ultima)));
      ant.appendChild(f);
    });
  }

  // ---------- Guías ----------
  function pintarGuia(){
    var red = datos ? datos.red : 'LEV';
    var cont = $('sistemas'); cont.textContent = '';
    ORDEN_GUIAS.forEach(function(id){
      var b = el('button', null, GUIAS[id].nombre);
      b.type = 'button'; b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', String(id === sistema));
      b.addEventListener('click', function(){ sistema = id; pintarGuia(); });
      cont.appendChild(b);
    });
    $('guiaTitulo').textContent = GUIAS[sistema].titulo;
    var ol = $('guiaPasos'); ol.textContent = '';
    GUIAS[sistema].pasos.forEach(function(p, i){
      var li = el('li'); li.appendChild(el('b', null, i + 1)); li.appendChild(el('span', null, p.split('RED').join(red || 'LEV'))); ol.appendChild(li);
    });
  }

  // ---------- Ayuda ----------
  function pintarAyuda(){
    var tabs = document.querySelectorAll('.pestanas button');
    for (var i = 0; i < tabs.length; i++) tabs[i].setAttribute('aria-selected', String(tabs[i].getAttribute('data-tab') === pestanaAyuda));
    ver('ayudaClave', pestanaAyuda === 'clave');
    ver('ayudaTi', pestanaAyuda === 'ti');
    var cont = $('temas'); cont.textContent = '';
    TEMAS.forEach(function(t){
      var b = el('button', null, t[1]); b.type = 'button'; b.setAttribute('aria-pressed', String(tema === t[0]));
      b.addEventListener('click', function(){ tema = t[0]; pintarAyuda(); });
      cont.appendChild(b);
    });
    if (!datos) return;
    var libres = Math.max(0, datos.limite - datos.usadas);
    ver('nuevaSinClave', !datos.clave);
    ver('nuevaForm', !!datos.clave);
    $('restantesTexto').textContent = libres > 0
      ? 'Te quedan ' + libres + ' de ' + datos.limite + ' este trimestre'
      : 'Ya usaste tus ' + datos.limite + ' claves nuevas de este trimestre';
    $('renuevaTexto').textContent = datos.renuevaEl && libres < datos.limite ? 'Se libera una el ' + fechaCorta(datos.renuevaEl) : '';
    actualizarBotones();
    ver('pedirExtra', libres === 0);
  }
  var tabsAyuda = document.querySelectorAll('.pestanas button');
  for (var j = 0; j < tabsAyuda.length; j++) tabsAyuda[j].addEventListener('click', function(){
    pestanaAyuda = this.getAttribute('data-tab'); pintarAyuda(); if (pestanaAyuda === 'ti') cargarSolicitudes();
  });
  $('pedirExtra').addEventListener('click', function(){ pestanaAyuda = 'ti'; tema = 'extra'; pintarAyuda(); cargarSolicitudes(); });
  $('generarNueva').addEventListener('click', function(){
    var m = document.querySelector('input[name=motivo]:checked');
    if (!window.confirm('Tu clave actual dejará de funcionar en todos tus equipos. ¿Generar una nueva?')) return;
    generar(this, m ? m.value : 'cambio');
  });
  function cargarSolicitudes(){
    pedir('GET', '/api/solicitudes').then(function(lista){
      var cont = $('solicitudes'); cont.textContent = '';
      ver('solicitudesCaja', lista.length > 0);
      lista.forEach(function(s){
        var caja = el('div', 'solicitud'), fila = el('div', 'fila'), izq = el('div');
        izq.appendChild(el('strong', null, s.temaTexto));
        izq.appendChild(el('div', 'suave', 'Enviado el ' + fechaCorta(s.cuando)));
        var est = ESTADOS[s.estado] || [s.estado, 'pend'];
        fila.appendChild(izq); fila.appendChild(el('span', 'chip ' + est[1], est[0]));
        caja.appendChild(fila);
        if (s.respuesta) caja.appendChild(el('p', 'respuesta', 'TI: ' + s.respuesta));
        cont.appendChild(caja);
      });
    }).catch(function(e){ avisar(e.message); });
  }
  $('enviarTi').addEventListener('click', function(){
    var b = this, mensaje = $('mensajeTi').value;
    b.disabled = true;
    pedir('POST', '/api/solicitudes', { tema: tema, mensaje: mensaje }).then(function(){
      $('mensajeTi').value = '';
      avisar('Mensaje enviado. TI te responderá aquí mismo.', 'ok');
      cargarSolicitudes();
    }).catch(function(e){ avisar(e.message); }).then(function(){ b.disabled = false; });
  });

  pintarGuia();
  cargar();
})();
`;

export function paginaPortal(nonce) {
  const politicaHtml = POLITICA.map((s) => `<div class="politica-seccion"><h2>${esc(s.titulo)}</h2><p>${esc(s.texto)}</p></div>`).join('');
  const icoScript = `var ICO = ${JSON.stringify({ celular: icono('telefono'), tableta: icono('tableta'), computadora: icono('laptop'), otro: icono('otro') })};`;

  return `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<meta name="theme-color" content="#2a1454">
<title>WiFi del Lev</title>
<link rel="icon" href="/img/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/favicon.ico" sizes="32x32">
<link rel="apple-touch-icon" href="/img/apple-touch-icon.png">
<link rel="preload" href="/fuentes/sora.woff2" as="font" type="font/woff2" crossorigin>
<style nonce="${nonce}">${ESTILOS}</style>
</head>
<body>
<div class="app">
<div id="toast" class="toast oculto" role="status" aria-live="polite"></div>

<section id="vista-entrar" class="dividida oculto" aria-labelledby="titulo-entrar">
<div class="hero">
<div class="hero-top">
<div class="marca"><img src="/img/logo-lev.png" alt="Unidad Educativa Lev Vygotsky"><div><small>Unidad Educativa</small><span>Lev Vygotsky</span></div></div>
<span class="pildora">${icono('wifi')}Red <span class="t-red">LEV</span></span>
</div>
<h1 id="titulo-entrar">Tu WiFi del Lev, en un minuto</h1>
<p>Entra con tu cuenta del colegio y recibe tu clave personal.</p>
${LAPTOP_WIFI}
</div>
<div class="hoja">
<ol class="pasos">
<li><b>1</b>Entra con Google</li>
<li><b>2</b>Recibe tu clave o escanea el QR</li>
<li><b>3</b>Conéctate a la red <span class="t-red">LEV</span></li>
</ol>
<div class="pila-10">
<a class="boton google" href="/auth/login">${GOOGLE}Continuar con Google</a>
<p class="suave centro">Solo cuentas <b>@lev.edu.ec</b></p>
</div>
<div class="nota">${icono('candado')}<p>Tu clave es personal. Si la compartes, otra persona usa tu espacio y tu acceso puede suspenderse.</p></div>
<div class="empuja">
<p class="visitante">¿Eres visitante? <a href="/invitado">Pide acceso como invitado</a></p>
<div class="enlaces"><a href="#guias">¿Cómo funciona?</a><span aria-hidden="true">·</span><a href="#politica">Política de uso</a></div>
<p class="suave centro">¿Sin internet? Regístrate desde casa o con tus datos móviles.</p>
</div>
</div>
</section>

<section id="vista-bienvenida" class="vista sin-nav oculto">
<div class="saludo"><strong>WiFi del Lev</strong><a href="/auth/salir">Salir</a></div>
<div class="bienvenida">
<p>¡Te damos la bienvenida!</p>
<h1 class="t-saludo">Hola</h1>
<span class="chip oro t-curso"></span>
<div class="correo t-correo"></div>
${CELULAR_WIFI}
</div>
<div class="tarjeta">
<h2>Antes de tu primera clave</h2>
<ul class="checks">
<li>${icono('check')}<span id="textoEquipos">Sirve para <b class="t-equipos">1 dispositivo</b>.</span></li>
<li>${icono('check')}<span>La red aplica los filtros de tu curso. Los VPN y programas para saltarlos no están permitidos.</span></li>
<li>${icono('check')}<span>El colegio registra qué equipos usan tu clave y en qué zona se conectan.</span></li>
</ul>
<a href="#politica">Leer la política de uso completa</a>
<div class="tipos-caja"><span class="t-pregunta-tipo">¿En qué equipo la vas a usar?</span><div id="tiposBienvenida" class="tipos" role="group" aria-label="Tipo de equipo"></div></div>
<label class="acepto"><input id="acepto" type="checkbox"><span>Leí y acepto la política de uso de la red del Lev.</span></label>
</div>
<div class="empuja">
<button id="botonAceptar" class="boton" type="button" disabled>Aceptar y generar mi clave</button>
<p class="suave centro">Podrás pedir hasta <span class="t-limite">3</span> claves nuevas por trimestre.</p>
</div>
</section>

<section id="vista-inicio" class="vista oculto">
<div class="saludo">
<div><h1 class="t-saludo">Hola</h1><span class="chip t-curso"></span></div>
<div class="arriba-der"><a class="avatar t-inicial" href="#cuenta" aria-label="Mi cuenta">?</a><a class="salir-ico" href="/auth/salir" aria-label="Cerrar sesión" title="Cerrar sesión">${icono('salir')}</a></div>
</div>
<div id="avisoTi" class="aviso-ti oculto" role="status">${icono('aviso')}<span><b>Aviso de TI:</b> <span id="avisoTexto"></span></span></div>
<p id="sinPermiso" class="nota oculto"></p>
<div id="pedirAcceso" class="tarjeta oculto">
<h2>Pide tu acceso a la red</h2>
<p id="paEstado" class="suave"></p>
<form id="paForm" class="pila" novalidate>
<label class="campo">Soy<select id="paRol"><option value="estudiante">Estudiante</option><option value="profesor">Profesor</option><option value="directivo">Directivo</option><option value="administrativo">Administrativo</option></select></label>
<div id="paCurso" class="dos-campos">
<label class="campo">Nivel<select id="paNivel"></select></label>
<label class="campo">Paralelo<input id="paParalelo" list="paParalelos" maxlength="40" placeholder="p. ej. Honestos"><datalist id="paParalelos"></datalist></label>
</div>
<label class="campo">Mensaje para TI <small>(opcional)</small><textarea id="paMensaje" maxlength="300" placeholder="Ej.: soy nuevo en el colegio"></textarea></label>
<button id="paEnviar" class="boton" type="submit">Enviar pedido</button>
</form>
</div>
<div id="sinClave" class="tarjeta oculto">
<h2>Aún no tienes tu clave</h2>
<p class="suave">Genérala aquí. Sirve para <span class="t-equipos">1 equipo</span> a la vez.</p>
<div class="tipos-caja"><span class="t-pregunta-tipo">¿En qué equipo la vas a usar?</span><div id="tiposSinClave" class="tipos" role="group" aria-label="Tipo de equipo"></div></div>
<button id="generarPrimera" class="boton" type="button" disabled>Generar mi clave</button>
</div>
<div id="conClave" class="tarjeta oculto">
<div class="clave-fila">
<img id="qr" class="qr" alt="Código QR para conectarse a la red con tu clave" width="132" height="132">
<div class="red"><span class="suave">Red WiFi</span><strong class="t-red">LEV</strong><span class="suave">Escanea el código con la cámara de tu otro equipo y se conecta solo.</span></div>
</div>
<div class="frase-caja"><span class="suave">Tu clave personal</span><span id="frase" class="frase"></span></div>
<div class="dos">
<button id="mostrar" class="boton claro" type="button">Mostrar</button>
<button id="copiar" class="boton" type="button">Copiar clave</button>
</div>
</div>
<div id="claveExtra" class="tarjeta oculto">
<div class="saludo"><h2>Celular de asistencia</h2><span id="exRed" class="chip oro">LEV_MOVIL</span></div>
<p id="exTexto" class="suave"></p>
<button id="exGenerar" class="boton oculto" type="button">Generar clave de asistencia</button>
<div id="exCon" class="pila oculto">
<div class="clave-fila">
<img id="exQr" class="qr" alt="Código QR de la red para el celular de asistencia" width="132" height="132">
<div class="red"><span class="suave">Red WiFi</span><strong id="exRedNombre">LEV_MOVIL</strong><span class="suave">Escanea el código con la cámara del celular de asistencia.</span></div>
</div>
<div class="frase-caja"><span class="suave">Clave de asistencia</span><span id="exFrase" class="frase"></span></div>
<div class="dos">
<button id="exMostrar" class="boton claro" type="button">Mostrar</button>
<button id="exCopiar" class="boton" type="button">Copiar clave</button>
</div>
<div id="exDisp" class="disp-lista"></div>
<button id="exNueva" class="boton claro" type="button">Generar una clave nueva de asistencia</button>
</div>
</div>
<div id="misDispositivos" class="tarjeta oculto">
<div class="saludo"><h2>Mis dispositivos</h2><a href="#equipos">Ver todo</a></div>
<div id="dispLista" class="disp-lista"></div>
</div>
<div id="estadisticas" class="dos oculto">
<div class="stat"><span class="suave">Equipos conectados</span><strong><span id="statEquipos">0</span> <small>de <span class="t-max">2</span></small></strong><span class="barra"><i id="barraEquipos"></i></span></div>
<div class="stat"><span class="suave">Claves nuevas</span><strong><span id="statLibres">0</span> <small>de <span class="t-limite">3</span> libres</small></strong><span class="barra oro"><i id="barraLibres"></i></span></div>
</div>
<div id="atajos" class="dos">
<a class="atajo" href="#equipos">${icono('telefono')}Mis dispositivos</a>
<a class="atajo" href="#guias">${icono('guia')}Cómo conectarme</a>
<a class="atajo" href="#ayuda-ti">${icono('ayuda')}Pedir ayuda</a>
<a class="atajo" href="#ayuda">${icono('nueva')}Clave nueva</a>
</div>
</section>

<section id="vista-equipos" class="vista oculto">
${encabezado('Mis dispositivos')}
<div class="resumen">
<div class="fila"><span>Equipos usando tu clave ahora</span><strong><span id="eqConectados">0</span> <small>de <span class="t-max">2</span></small></strong></div>
<span id="eqSegmentos" class="segmentos"></span>
<span id="eqTexto"></span>
</div>
<div id="eqLista" class="pila-10"></div>
<div id="eqAnterioresCaja" class="pila-10 oculto"><h2>Con tu clave anterior</h2><div id="eqAnteriores" class="pila-10"></div></div>
<div class="cuidado">
<p><b>¿No reconoces un equipo?</b> Alguien más podría tener tu clave. Genera una nueva: todos los equipos se desconectan y vuelves a conectar solo los tuyos.</p>
<a class="boton oscuro" href="#ayuda">Generar una clave nueva</a>
</div>
</section>

<section id="vista-guias" class="vista oculto">
${encabezado('Cómo conectarme')}
<div id="sistemas" class="sistemas" role="tablist" aria-label="Tu equipo"></div>
<div class="tarjeta guia">
<h2 id="guiaTitulo"></h2>
<ol id="guiaPasos" class="pasos-guia"></ol>
${LAPTOP_PEQUENA}
</div>
<h2>Si algo no funciona</h2>
<details><summary>Dice «contraseña incorrecta»</summary><p>Olvida la red en tu equipo y vuelve a escribir la clave: todo en minúsculas, la palabra y los cuatro números juntos, sin espacios. Si generaste una nueva, la anterior ya no sirve.</p></details>
<details><summary>No se conecta otro equipo</summary><p>Tu clave sirve para <span class="t-equipos">1 equipo</span> a la vez. Revisa en «Equipos» cuál la está usando. Para cambiar de equipo, genera una clave nueva en «Ayuda».</p></details>
<details><summary>Conectado, pero sin internet</summary><p>Desactiva cualquier VPN o «datos privados» del navegador. Si sigue igual, escríbenos desde «Ayuda».</p></details>
</section>

<section id="vista-ayuda" class="vista oculto">
${encabezado('Ayuda')}
<div class="pestanas" role="tablist" aria-label="Qué necesitas">
<button type="button" role="tab" data-tab="clave" aria-selected="true">Clave nueva</button>
<button type="button" role="tab" data-tab="ti" aria-selected="false">Escribir a TI</button>
</div>
<div id="ayudaClave" class="tarjeta">
<h2>Generar una clave nueva</h2>
<p id="nuevaSinClave" class="suave oculto">Todavía no tienes clave. Genérala en «Mi WiFi».</p>
<div id="nuevaForm" class="tarjeta-interna">
<p class="suave">Tu clave actual dejará de funcionar en <b>todos</b> tus equipos. Si solo la olvidaste, la ves en «Mi WiFi».</p>
<div class="tipos-caja"><span class="t-pregunta-tipo">¿En qué equipo la vas a usar?</span><div id="tiposNueva" class="tipos" role="group" aria-label="Tipo de equipo"></div></div>
<fieldset>
<legend>¿Por qué la necesitas?</legend>
<label class="opcion"><input type="radio" name="motivo" value="equipo" checked>Cambié de equipo y no puedo conectarlo</label>
<label class="opcion"><input type="radio" name="motivo" value="compartida">La compartí o alguien más la tiene</label>
<label class="opcion"><input type="radio" name="motivo" value="cambio">Quiero cambiarla</label>
</fieldset>
<div class="restantes"><span id="restantesTexto"></span><span id="renuevaTexto"></span></div>
<button id="generarNueva" class="boton" type="button">Generar clave nueva</button>
<button id="pedirExtra" class="boton claro oculto" type="button">Pedir a TI una clave extra</button>
</div>
</div>
<div id="ayudaTi" class="tarjeta oculto">
<h2>Escribir al área de TI</h2>
<div id="temas" class="temas" role="group" aria-label="Tema"></div>
<label class="campo">Cuéntanos qué pasa<textarea id="mensajeTi" maxlength="500" placeholder="Ej.: me cambiaron el celular por garantía"></textarea></label>
<button id="enviarTi" class="boton" type="button">Enviar a TI</button>
</div>
<div id="solicitudesCaja" class="pila-10 oculto"><h2>Mis mensajes a TI</h2><div id="solicitudes" class="pila-10"></div></div>
</section>

<section id="vista-cuenta" class="vista oculto">
${encabezado('Mi cuenta')}
<div class="tarjeta perfil">
<span class="avatar t-inicial">?</span>
<div><strong class="t-nombre"></strong><span class="suave t-correo"></span><span class="chip oro t-curso"></span></div>
</div>
<div class="tarjeta">
<h2>Historial de mis claves</h2>
<ol id="historial" class="historial"></ol>
</div>
<div class="tarjeta">
<div class="saludo"><h2>Política de uso de la red</h2><span id="politicaEstado" class="chip ok">Aceptada</span></div>
<p id="politicaFecha" class="suave"></p>
<a href="#politica">Leer la política completa</a>
</div>
<a class="boton claro" href="/auth/salir">${icono('salir')}Cerrar sesión</a>
</section>

<section id="vista-politica" class="vista sin-nav oculto">
<div class="cabecera"><a id="volverPolitica" class="volver" href="#" aria-label="Volver">${icono('volver')}</a><h1>Política de uso de la red</h1></div>
<div class="tarjeta">${politicaHtml}</div>
<p class="suave">Si tienes dudas, escríbele al área de TI desde «Ayuda».</p>
</section>

<nav id="nav" class="inferior oculto" aria-label="Secciones">
<div class="nav-marca"><img src="/img/logo-lev.png" alt=""><div><small>Lev Vygotsky</small><span>WiFi del Lev</span></div></div>
<a href="#inicio" data-vista="inicio">${icono('wifi')}Mi WiFi</a>
<a href="#equipos" data-vista="equipos">${icono('telefono')}Equipos</a>
<a href="#guias" data-vista="guias">${icono('guia')}Guías</a>
<a href="#ayuda" data-vista="ayuda">${icono('ayuda')}Ayuda</a>
<a class="nav-salir" href="/auth/salir">${icono('salir')}Cerrar sesión</a>
<a class="nav-cuenta" href="#cuenta" data-vista="cuenta"><span class="avatar t-inicial">?</span><span class="nav-persona"><b class="t-nombre"></b><small class="t-correo"></small></span></a>
</nav>
</div>
<script nonce="${nonce}">${icoScript}${SCRIPT}</script>
</body>
</html>`;
}
