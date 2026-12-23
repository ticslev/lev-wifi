// Política de uso de la red WiFi que el estudiante acepta antes de su
// primera clave. Si cambias el texto de forma importante, sube VERSION:
// el portal volverá a pedir la aceptación a todos.
//
// Borrador para revisar con la rectoría antes de publicarlo.

export const VERSION = '2027-02';

export const POLITICA = [
  {
    titulo: 'Tu clave es personal',
    texto: 'La clave WiFi está ligada a tu cuenta del colegio o, si eres invitado, a tu pedido de acceso. No la compartas ni uses la de otra persona. Sirve solo para la cantidad de equipos que indica el portal para tu rol.',
  },
  {
    titulo: 'Uso académico y filtros',
    texto: 'La red es para actividades del colegio. Aplica los filtros de contenido de tu curso o perfil. Está prohibido usar VPN, proxys u otros programas para saltar esos filtros.',
  },
  {
    titulo: 'Qué registra el colegio',
    texto: 'Para cuidar la red se registran los equipos que usan tu clave (marca, modelo, dirección MAC), la zona del colegio donde se conectan y las fechas. Estos datos se guardan hasta 180 días y solo los consulta el área de TI.',
  },
  {
    titulo: 'Si algo no está bien',
    texto: 'TI puede revocar o suspender una clave cuando se comparte, se usa para saltar los filtros o se incumple el reglamento. Si pierdes tu equipo o crees que alguien tiene tu clave, genera una nueva o escribe a TI desde el portal.',
  },
];
