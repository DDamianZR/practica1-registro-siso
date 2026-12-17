// Modelo único del registro SISO de 4 bits. De aquí salen la protoboard, la tabla de estados,
// la carta de tiempos, el circuito lógico y el monitor serie; el sketch hace exactamente lo mismo.
import { periodoVel } from '../kit/arduino.js';

export const N = 4;
const cadena = (q) => q.join('');

// Ecuaciones de entrada de los flip-flops: D0 = DATO, Di = Q(i-1). Con CLR activo todo queda en 0.
export function siguiente(q, dato, clr = 0) {
  if (clr) return q.map(() => 0);
  return [dato ? 1 : 0, ...q.slice(0, N - 1)];
}
const linea = (n, dato, q) => `n=${n} DATO=${dato} Q0..Q3=${cadena(q)} SALIDA=${q[N - 1]}`;

function flanco(est, dato, clr) {
  const q = siguiente(est.q, dato, clr);
  const n = est.n + 1;
  return { est: { ...est, q, n, latido: est.latido ? 0 : 1 }, serie: [linea(n, dato ? 1 : 0, q)], flanco: true };
}
function borrar(est) {
  return { est: { ...est, q: est.q.map(() => 0) }, serie: ['CLR -> Q0..Q3=0000'] };
}

export const modelo = {
  entradas: { DATO: { tipo: 'boton' }, CLK: { tipo: 'boton' }, CLR: { tipo: 'boton' }, VEL: { tipo: 'pot', ini: 0 } },
  inicial: () => ({ q: [0, 0, 0, 0], n: 0, latido: 0, forzado: null }),
  arranque: () => ['Practica 1: registro SISO de 4 bits', "DATO=D2 CLK=D3 CLR=D4. Envia bits (ej. 1011) o 'c' para CLR.", 'n=0 Q0..Q3=0000 SALIDA=0'],
  boton(est, id, ent) {
    if (id === 'CLK') return flanco(est, ent.DATO, ent.CLR);
    if (id === 'CLR') return borrar(est);
    return null;
  },
  tick: (est, ent) => flanco(est, ent.DATO, ent.CLR),
  periodo: (est, ent) => periodoVel(ent.VEL),
  periodoDe: periodoVel,
  // Por Serial: cada '0' o '1' es un bit de DATO con su pulso de reloj; 'c' es CLR.
  texto(est, txt, ent) {
    const pasos = [];
    let e = est;
    for (const c of txt) {
      if (c === '0' || c === '1') {
        e = { ...e, forzado: Number(c) }; pasos.push({ est: e });
        const r = flanco(e, Number(c), ent.CLR); e = r.est; pasos.push(r);
      } else if (c === 'c' || c === 'C') { const r = borrar(e); e = r.est; pasos.push(r); }
    }
    pasos.push({ est: { ...e, forzado: null } });
    return pasos;
  },
  senales(est, ent) {
    const dato = est.forzado ?? (ent.DATO ? 1 : 0);
    const s = { DATO: dato, CLR: ent.CLR ? 1 : 0 };
    est.q.forEach((v, i) => { s[`Q${i}`] = v; });
    s.SALIDA = est.q[N - 1];
    return s;
  },
  salidas: (est) => ({ pines: { D5: est.q[0], D6: est.q[1], D7: est.q[2], D8: est.q[3], D13: est.latido } }),
  resumen: (est, ent) => `Q0..Q3 = ${cadena(est.q)}   salida serie = ${est.q[N - 1]}   pulsos = ${est.n}${ent.CLR ? '   CLR activo' : ''}`,
};

// Mete una cadena de bits desde el registro en ceros y devuelve el estado tras cada pulso.
export function correr(bits) {
  let q = [0, 0, 0, 0];
  return [...bits].map((b) => { q = siguiente(q, Number(b)); return cadena(q); });
}
