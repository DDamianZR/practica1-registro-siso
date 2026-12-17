# Práctica 1: Registro SISO

Registro de corrimiento de 4 bits con entrada serie y salida serie, implementado en un **Arduino UNO**. Los cuatro flip-flops D viven en el sketch; el circuito físico son tres pulsadores, cuatro LEDs y un potenciómetro.

**Simulador en línea:** https://ddamianzr.github.io/practica1-registro-siso/

La página incluye la protoboard interactiva, el circuito lógico equivalente con flip-flops D, la tabla de estados, la carta de tiempos, la guía de conexiones imprimible, el sketch y el cuestionario del enunciado. Todo sale de un solo modelo (`src/modelo.js`).

## Funcionamiento

En cada flanco de reloj: `Q0 ← DATO`, `Q1 ← Q0`, `Q2 ← Q1`, `Q3 ← Q2`. La salida serie es `Q3`.

| Pulso | DATO | Q0 | Q1 | Q2 | Q3 |
|---|---|---|---|---|---|
| 0 | – | 0 | 0 | 0 | 0 |
| 1 | 1 | 1 | 0 | 0 | 0 |
| 2 | 0 | 0 | 1 | 0 | 0 |
| 3 | 1 | 1 | 0 | 1 | 0 |
| 4 | 1 | 1 | 1 | 0 | 1 |

## Conexiones

| Pin | Va a | Nota |
|---|---|---|
| 2 | Botón DATO → GND | `INPUT_PULLUP`; presionado = 1 |
| 3 | Botón CLK → GND | cada pulsación es un flanco |
| 4 | Botón CLR → GND | borrado asíncrono |
| 5, 6, 7, 8 | LEDs Q0, Q1, Q2, Q3 | cada LED con 220 Ω a GND |
| A5 | Cursor del potenciómetro VEL | a la izquierda: reloj manual; al girarlo: automático |
| 13 | LED "L" de la placa | cambia en cada flanco |

La guía hoyo por hoyo está en la sección **Armado** de la página (botón *Imprimir guía*).

## Archivos

- `arduino/registro_siso/registro_siso.ino`: sketch (Monitor Serie a 9600 baudios; acepta bits como `1011` y `c` para CLR).
- `wokwi/diagram.json`: el mismo hardware para [Wokwi](https://wokwi.com/projects/new/arduino-uno).
- `src/`: modelo, hardware y contenido de la página. `kit/`: componentes comunes a las 10 prácticas (copia de [practicas-dsd](https://github.com/DDamianZR/practicas-dsd)).
- `tests/`: `npm test` (Node 20 o superior, sin dependencias).

## Pruebas

`npm test` verifica el caso del enunciado (1011) y los límites, que el cableado dibujado sea eléctricamente correcto y que el sketch, compilado con g++ contra un Arduino simulado, produzca los mismos LEDs y el mismo Monitor Serie que el modelo de la página (se omite si no hay g++).

Para verlo en local: `npx serve .` o `python -m http.server` y abrir la dirección que indique (los módulos ES no cargan con `file://`).

Las otras prácticas: https://ddamianzr.github.io/practicas-dsd/
