// Montaje físico: de esta descripción salen el dibujo de la protoboard, la guía pin a pin,
// la tabla de pines y wokwi/diagram.json.
import { crearHW } from '../kit/hw.js';

export const hw = crearHW()
  .pot('VEL', { col: 1, pin: 'A5', etiqueta: 'VEL (velocidad del reloj)', corto: 'VEL', nota: 'A la izquierda: reloj manual. Al girarlo: reloj automático' })
  .boton('DATO', { col: 9, pin: 'D2', etiqueta: 'DATO', color: 'azul', cable: 'azul', tecla: 'd', modo: 'nivel', nota: 'Entrada serie: presionado = 1' })
  .boton('CLK', { col: 14, pin: 'D3', etiqueta: 'CLK', color: 'amarillo', cable: 'amarillo', tecla: 'c', nota: 'Reloj: cada pulsación es un flanco' })
  .boton('CLR', { col: 19, pin: 'D4', etiqueta: 'CLR', color: 'rojo', cable: 'blanco', tecla: 'x', nota: 'Borrado asíncrono' })
  .led('Q0', { col: 26, pin: 'D5', color: 'rojo', cable: 'naranja' })
  .led('Q1', { col: 29, pin: 'D6', color: 'rojo', cable: 'verde' })
  .led('Q2', { col: 32, pin: 'D7', color: 'rojo', cable: 'violeta' })
  .led('Q3', { col: 35, pin: 'D8', color: 'verde', etiqueta: 'Q3 (salida serie)', corto: 'Q3', cable: 'gris' })
  .pin('D13', 'Salida', 'LED integrado "L"', 'Cambia en cada flanco de reloj')
  .fin();
