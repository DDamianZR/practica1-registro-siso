import { iniciarPractica } from '../kit/app.js';
import { modelo, correr } from './modelo.js';
import { hw } from './hardware.js';
import { contenido } from './contenido.js';

const bit = (v) => v;

iniciarPractica({
  num: 1,
  titulo: 'Registro SISO',
  subtitulo: 'Entrada serie y salida serie con 4 flip-flops D en un Arduino UNO',
  modelo,
  hw,
  sketch: { ruta: 'arduino/registro_siso/registro_siso.ino', nombre: 'registro_siso.ino' },
  ayuda: 'En la protoboard, <b>DATO</b> se queda presionado al hacer clic (como si lo sostuvieras con un dedo) y <b>CLK</b> da un flanco por pulsación. Gira el potenciómetro <b>VEL</b> para que el reloj corra solo. Teclas: <kbd>D</kbd> dato, <kbd>C</kbd> o <kbd>espacio</kbd> reloj, <kbd>X</kbd> CLR, <kbd>R</kbd> reinicio.',
  controles: {
    paso: { id: 'CLK', etiqueta: 'Pulso de reloj' },
    velocidad: 'VEL',
    demos: [
      { nombre: 'Meter 1011 (caso del enunciado)', pasos: [['reiniciar'], ['nivel', 'DATO', 1], ['pulsar', 'CLK'], ['nivel', 'DATO', 0], ['pulsar', 'CLK'], ['nivel', 'DATO', 1], ['pulsar', 'CLK'], ['pulsar', 'CLK'], ['nivel', 'DATO', 0]] },
      { nombre: 'Sacar el dato por la salida serie (4 pulsos más)', pasos: [['nivel', 'DATO', 0], ['pulsar', 'CLK'], ['pulsar', 'CLK'], ['pulsar', 'CLK'], ['pulsar', 'CLK']] },
      { nombre: 'Más bits que flip-flops: 110101', pasos: [['reiniciar'], ['enviar', '110101']] },
      { nombre: 'Borrado con CLR', pasos: [['enviar', '1111'], ['espera', 500], ['pulsar', 'CLR']] },
    ],
  },
  tabla: {
    titulo: 'Tabla de estados',
    leyenda: 'Estado de cada flip-flop después de cada pulso de reloj',
    columnas: [
      { k: 'n', t: 'Pulso' },
      { k: 'DATO', t: 'DATO', de: 'antes', fmt: bit, ayuda: 'Valor de la entrada serie en el flanco' },
      { k: 'Q0', t: 'Q0', grupo: 'b' }, { k: 'Q1', t: 'Q1' }, { k: 'Q2', t: 'Q2' }, { k: 'Q3', t: 'Q3' },
      { k: 'SALIDA', t: 'Salida serie', grupo: 'b2' },
    ],
    nota: 'Cada renglón es un flanco de reloj. DATO es el valor que tenía la entrada en ese flanco; las Q son el estado después del flanco.',
  },
  serie: { ejemplo: '1011', nota: 'Envía bits (por ejemplo <code>1011</code>): cada uno entra con su pulso de reloj. <code>c</code> equivale a CLR.' },
  carta: {
    senales: [
      { k: 'CLK', tipo: 'clk' },
      { k: 'DATO', entrada: true, cls: 'entrada' },
      { k: 'Q0' }, { k: 'Q1' }, { k: 'Q2' }, { k: 'Q3', etq: 'Q3 (salida)' },
    ],
    intro: 'Se dibuja con el mismo historial que llena la tabla: cada número de arriba es un pulso de reloj y corresponde al renglón con ese número. DATO se prepara antes del flanco; cada Q cambia justo después, con un pequeño retardo de propagación.',
  },
  logica: {
    titulo: 'Circuito lógico equivalente',
    intro: 'Cuatro flip-flops D en cascada con reloj común: la salida de cada uno es la entrada del siguiente. Es lo que hace el arreglo <code>Q[4]</code> del sketch en cada flanco.',
    w: 820, h: 236,
    dibujar(e) {
      const x0 = 150; const paso = 150; const y = 52;
      const ff = [0, 1, 2, 3].map((i) => e.ffd(x0 + i * paso, y, { nombre: `FF${i}`, q: `Q${i}` }));
      const tDato = e.terminal(96, y + 16, 'DATO', 'DATO');
      e.cable('DATO', [tDato, ff[0].d]);
      for (let i = 0; i < 3; i++) e.cable(`Q${i}`, [ff[i].q, ff[i + 1].d]);
      const tSal = e.terminal(x0 + 3 * paso + 110, y + 16, 'SALIDA', 'Q3', { lado: 'der' });
      e.cable('Q3', [ff[3].q, tSal]);
      ff.forEach((f, i) => {
        // LED de cada salida
        e.union(`Q${i}`, f.q[0] + 22, f.q[1]);
        e.cable(`Q${i}`, [[f.q[0] + 22, f.q[1]], [f.q[0] + 22, y - 22]]);
        e.texto(f.q[0] + 22, y - 28, `LED Q${i} (D${5 + i})`, { cls: 'tenue', ancla: 'middle' });
        // Reloj común
        e.union(null, f.clk[0] - 16, 166);
        e.cable(null, [[f.clk[0] - 16, 166], [f.clk[0] - 16, f.clk[1]], f.clk]);
        // Borrado común
        e.union('CLR', f.clr[0], 196);
        e.cable('CLR', [[f.clr[0], 196], f.clr]);
      });
      const tClk = e.terminal(96, 166, 'CLK', null);
      e.cable(null, [tClk, [ff[3].clk[0] - 16, 166]]);
      const tClr = e.terminal(96, 196, 'CLR', 'CLR');
      e.cable('CLR', [tClr, [ff[3].clr[0], 196]]);
      e.texto(x0 + 3 * paso + 70, 170, 'D0 = DATO', { cls: 'tenue' });
      e.texto(x0 + 3 * paso + 70, 186, 'Di = Q(i−1)', { cls: 'tenue' });
    },
  },
  contenido,
  pruebas() {
    const casos = [
      ['1011', ['1000', '0100', '1010', '1101'], 'Caso del enunciado'],
      ['10110000', ['1000', '0100', '1010', '1101', '0110', '0011', '0001', '0000'], 'El dato sale completo por Q3 y el registro se vacía'],
      ['110101', ['1000', '1100', '0110', '1011', '0101', '1010'], 'Más bits que flip-flops: los dos primeros se pierden'],
      ['0000', ['0000', '0000', '0000', '0000'], 'Límite: solo ceros'],
      ['1111', ['1000', '1100', '1110', '1111'], 'Límite: solo unos'],
    ];
    return {
      cab: ['Bits de entrada', 'Q0Q1Q2Q3 esperado tras cada pulso', 'Obtenido', 'Qué comprueba'],
      filas: casos.map(([bits, esp, nota]) => {
        const obt = correr(bits);
        return { celdas: [`<code>${bits}</code>`, esp.join(' → '), obt.join(' → '), nota], ok: obt.join() === esp.join() };
      }),
    };
  },
});
