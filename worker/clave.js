// Generador de claves fáciles de dictar y escribir en un celular:
// una palabra + cuatro dígitos, p. ej. "ceibo4821" (decisión de TI, dic 2026).
// Usa el generador criptográfico del Worker (crypto.getRandomValues).
//
// Ojo: son ~1,3 millones de combinaciones. Quien capture el saludo WPA2 de
// un equipo puede probarlas todas fuera de línea en poco tiempo. La clave
// sigue siendo personal y limitada a pocos equipos, pero no es fuerte.

const PALABRAS = [
  'agua', 'aire', 'alba', 'ancla', 'arco', 'arena', 'astro', 'avena',
  'bahia', 'balsa', 'barco', 'bosque', 'brisa', 'bruma', 'cabra', 'cacao',
  'calle', 'campo', 'canoa', 'carbon', 'casa', 'cedro', 'ceibo', 'cerro',
  'cielo', 'cisne', 'clavo', 'cobre', 'cometa', 'conejo', 'copa', 'coral',
  'cuarzo', 'cueva', 'delta', 'duna', 'eco', 'faro', 'feria', 'flor',
  'foca', 'fruta', 'fuego', 'gato', 'globo', 'grano', 'grillo', 'guante',
  'hielo', 'hoja', 'huerto', 'isla', 'jade', 'jardin', 'lago', 'lana',
  'laurel', 'leon', 'lima', 'lince', 'lirio', 'llama', 'lobo', 'luna',
  'maiz', 'mango', 'mapa', 'mar', 'menta', 'mesa', 'miel', 'mirlo',
  'monte', 'mora', 'musgo', 'nido', 'niebla', 'nieve', 'norte', 'nube',
  'nuez', 'ola', 'olivo', 'oro', 'oso', 'palma', 'pan', 'papel',
  'pato', 'perla', 'piedra', 'pino', 'plata', 'playa', 'pluma', 'polen',
  'puente', 'puma', 'quinua', 'rama', 'rana', 'rayo', 'remo', 'rio',
  'roble', 'roca', 'rosa', 'sal', 'salvia', 'selva', 'sierra', 'sol',
  'sur', 'tapir', 'tierra', 'tigre', 'trigo', 'trueno', 'tucan', 'tuna',
  'valle', 'vela', 'verde', 'viento', 'volcan', 'yuca', 'zafiro', 'zorro',
];

function aleatorio(n) {
  // Rechazo de muestras para no sesgar el resultado.
  const limite = Math.floor(0x100000000 / n) * n;
  const buf = new Uint32Array(1);
  do { crypto.getRandomValues(buf); } while (buf[0] >= limite);
  return buf[0] % n;
}

// WPA2 pide al menos 8 caracteres: solo palabras de 4 letras o más.
const PALABRAS_CLAVE = PALABRAS.filter((p) => p.length >= 4);

export function generarClave() {
  const palabra = PALABRAS_CLAVE[aleatorio(PALABRAS_CLAVE.length)];
  const numero = String(aleatorio(10000)).padStart(4, '0');
  return palabra + numero;
}
