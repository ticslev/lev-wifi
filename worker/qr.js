// Código QR para conectarse a la red: al escanearlo con la cámara, el
// celular se une a la red con la clave del estudiante.
// Formato estándar: WIFI:T:WPA;S:<red>;P:<clave>;;

import qrcode from 'qrcode-generator';

function escaparWifi(texto) {
  return String(texto).replace(/([\\;,:"])/g, '\\$1');
}

export function svgWifi(red, clave) {
  const qr = qrcode(0, 'M');
  qr.addData(`WIFI:T:WPA;S:${escaparWifi(red)};P:${escaparWifi(clave)};;`);
  qr.make();
  const n = qr.getModuleCount();
  const margen = 2;
  const lado = n + margen * 2;
  let camino = '';
  for (let f = 0; f < n; f++) {
    for (let c = 0; c < n; c++) {
      if (qr.isDark(f, c)) camino += `M${c + margen} ${f + margen}h1v1h-1z`;
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${lado} ${lado}" shape-rendering="crispEdges"><rect width="${lado}" height="${lado}" fill="#ffffff"/><path d="${camino}" fill="#2a1454"/></svg>`;
}
