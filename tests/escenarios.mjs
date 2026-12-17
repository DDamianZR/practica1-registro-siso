// Guiones que se ejecutan igual en el modelo de la página y en el sketch compilado.
export const escenarios = [
  { nombre: 'caso del enunciado: meter 1011', pasos: [
    ['presionar', 'DATO'], ['pulsar', 'CLK'], ['soltar', 'DATO'], ['pulsar', 'CLK'],
    ['presionar', 'DATO'], ['pulsar', 'CLK'], ['pulsar', 'CLK'], ['soltar', 'DATO'],
    ['pulsar', 'CLK'], ['pulsar', 'CLK'], ['pulsar', 'CLK'], ['pulsar', 'CLK'], ['pulsar', 'CLK'] ] },
  { nombre: 'CLR asíncrono y CLR sostenido durante el reloj', pasos: [
    ['presionar', 'DATO'], ['pulsar', 'CLK'], ['pulsar', 'CLK'], ['pulsar', 'CLR'], ['pulsar', 'CLK'],
    ['presionar', 'CLR'], ['pulsar', 'CLK'], ['pulsar', 'CLK'], ['soltar', 'CLR'], ['pulsar', 'CLK'] ] },
  { nombre: 'reloj automático con el potenciómetro', pasos: [
    ['presionar', 'DATO'], ['pot', 'VEL', 1023], ['esperar', 280], ['soltar', 'DATO'], ['esperar', 160],
    ['pot', 'VEL', 0], ['esperar', 600], ['pot', 'VEL', 500], ['esperar', 2600], ['pulsar', 'CLK'] ] },
  { nombre: 'acelerar el reloj a medio periodo no suelta pulsos atrasados', pasos: [
    ['presionar', 'DATO'], ['pot', 'VEL', 30], ['esperar', 1300], ['pot', 'VEL', 1023], ['esperar', 30], ['esperar', 300], ['pot', 'VEL', 200], ['esperar', 700] ] },
  { nombre: 'bits por el monitor serie y reinicio', pasos: [
    ['enviar', '1011'], ['enviar', '0000'], ['enviar', '11c1'], ['reiniciar'], ['enviar', '1'], ['pulsar', 'CLK'] ] },
];
