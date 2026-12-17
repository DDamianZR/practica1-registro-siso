import assert from 'node:assert/strict';
import { test } from 'node:test';
import { crearSim, filasTabla, tramosCarta } from '../kit/sim.js';
import { modelo, siguiente, correr } from '../src/modelo.js';

test('caso del enunciado: 1011 se propaga un flip-flop por pulso', () => {
  assert.deepEqual(correr('1011'), ['1000', '0100', '1010', '1101']);
});
test('la salida serie entrega cada bit 4 pulsos después de entrar', () => {
  const bits = '1011001110';
  const estados = correr(bits + '0000');
  for (let i = 0; i < bits.length; i++) assert.equal(estados[i + 3][3], bits[i]);
});
test('límite: con más bits que flip-flops los primeros se pierden', () => {
  assert.equal(correr('110101').at(-1), '1010'); // quedan los últimos 4: 0101, el más reciente en Q0
});
test('límite: cuatro ceros vacían el registro', () => {
  assert.equal(correr('11110000').at(-1), '0000');
});
test('CLR tiene prioridad sobre el reloj', () => {
  assert.deepEqual(siguiente([1, 1, 1, 1], 1, 1), [0, 0, 0, 0]);
});
test('ecuaciones de entrada: D0 = DATO y Di = Q(i-1) en las 32 combinaciones', () => {
  for (let v = 0; v < 16; v++) for (const d of [0, 1]) {
    const q = [0, 1, 2, 3].map((i) => (v >> i) & 1);
    assert.deepEqual(siguiente(q, d), [d, q[0], q[1], q[2]]);
  }
});
test('tabla y carta de tiempos salen del mismo historial', () => {
  const sim = crearSim(modelo);
  for (const b of '1011') { sim.nivel('DATO', Number(b)); sim.pulsar('CLK'); }
  const filas = filasTabla(sim.hist, [{ k: 'n' }, { k: 'DATO', de: 'antes' }, { k: 'Q0' }, { k: 'Q1' }, { k: 'Q2' }, { k: 'Q3' }]);
  assert.deepEqual(filas.map((f) => f.celdas.join('')), ['000000', '111000', '200100', '311010', '411101']);
  const tr = tramosCarta(sim.hist);
  const flancos = tr.filter((t) => t.flanco);
  assert.deepEqual(flancos.map((t) => `${t.n}${t.v.Q0}${t.v.Q1}${t.v.Q2}${t.v.Q3}`), ['11000', '20100', '31010', '41101']);
  // En la carta, DATO ya vale lo correcto en el medio ciclo anterior a cada flanco.
  flancos.forEach((f, i) => assert.equal(tr[tr.indexOf(f) - 1].v.DATO, Number('1011'[i])));
});
test('el reloj automático obedece al potenciómetro y se detiene en cero', () => {
  const sim = crearSim(modelo);
  sim.pot('VEL', 1023); // 80 ms por pulso
  sim.avanzar(410);
  assert.equal(sim.n, 5);
  sim.pot('VEL', 0); sim.avanzar(5000);
  assert.equal(sim.n, 5);
});
test('RESET de la placa regresa al estado inicial', () => {
  const sim = crearSim(modelo);
  sim.enviar('1111'); sim.reiniciar();
  assert.deepEqual(sim.est.q, [0, 0, 0, 0]);
  assert.equal(sim.hist.length, 1);
});
