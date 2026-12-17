/*
  Práctica 1: registro de corrimiento SISO de 4 bits (entrada serie, salida serie)
  Arduino UNO. Los 4 flip-flops D viven en el arreglo Q[]; el circuito físico son solo
  botones y LEDs. Equivalente en hardware: dos 74LS74 (4 flip-flops D) con reloj común.

  En cada flanco de reloj:   Q0 <- DATO,  Q1 <- Q0,  Q2 <- Q1,  Q3 <- Q2
  La salida serie es Q3: cada bit sale 4 pulsos después de haber entrado.

  Conexiones (botones entre el pin y GND, con INPUT_PULLUP: presionado = LOW):
    D2  botón DATO   mantenlo presionado para meter un 1; suelto mete un 0
    D3  botón CLK    cada pulsación es un flanco de reloj
    D4  botón CLR    borrado asíncrono: pone los cuatro flip-flops en 0
    D5..D8  LEDs Q0, Q1, Q2, Q3 (cada uno con su resistencia de 220 ohms a GND)
    A5  potenciómetro VEL: a la izquierda el reloj es manual; al girarlo, automático
    D13 LED "L" de la placa: cambia de estado en cada flanco

  Monitor serie a 9600 baudios: envía bits (por ejemplo 1011) y cada uno entra con su
  pulso de reloj; 'c' equivale a CLR.
*/

const uint8_t PIN_DATO = 2, PIN_CLK = 3, PIN_CLR = 4;
const uint8_t PIN_Q[4] = {5, 6, 7, 8};        // Q0, Q1, Q2, Q3
const uint8_t PIN_VEL = A5;
const uint8_t PIN_LATIDO = LED_BUILTIN;       // D13
const unsigned long REBOTE_MS = 30;

bool Q[4] = {0, 0, 0, 0};       // salidas de los flip-flops
unsigned int pulsos = 0;        // flancos de reloj desde el arranque
bool latido = false;
unsigned long tReloj = 0;       // instante del último flanco automático
unsigned int perAnterior = 0;           // para detectar que cambió la velocidad

// Botón con antirrebote: acepta el cambio de inmediato y luego ignora el pin 30 ms.
struct Boton { uint8_t pin; bool nivel; unsigned long t; };
Boton bDato = {PIN_DATO, false, 0}, bClk = {PIN_CLK, false, 0}, bClr = {PIN_CLR, false, 0};

// Devuelve 1 al presionar, -1 al soltar y 0 si no cambió.
int8_t leer(Boton &b) {
  bool n = digitalRead(b.pin) == LOW;
  if (n != b.nivel && millis() - b.t >= REBOTE_MS) { b.nivel = n; b.t = millis(); return n ? 1 : -1; }
  return 0;
}

// Periodo del reloj automático en ms (0 = reloj manual).
unsigned int periodo() {
  int v = analogRead(PIN_VEL);
  if (v < 24) return 0;
  return map(v, 24, 1023, 1500, 80);
}

void mostrar() {
  for (uint8_t i = 0; i < 4; i++) digitalWrite(PIN_Q[i], Q[i] ? HIGH : LOW);
  digitalWrite(PIN_LATIDO, latido ? HIGH : LOW);
}

void imprimirQ() {
  Serial.print(F("Q0..Q3="));
  for (uint8_t i = 0; i < 4; i++) Serial.print(Q[i] ? 1 : 0);
}

// Flanco de subida del reloj común: los 4 flip-flops cargan su entrada D al mismo tiempo.
void flanco(bool dato) {
  for (int8_t i = 3; i > 0; i--) Q[i] = Q[i - 1];   // Di = Q(i-1)
  Q[0] = dato;                                       // D0 = DATO
  if (bClr.nivel) for (uint8_t i = 0; i < 4; i++) Q[i] = 0;   // CLR tiene prioridad
  pulsos++;
  latido = !latido;
  mostrar();
  Serial.print(F("n=")); Serial.print(pulsos);
  Serial.print(F(" DATO=")); Serial.print(dato ? 1 : 0);
  Serial.print(' '); imprimirQ();
  Serial.print(F(" SALIDA=")); Serial.println(Q[3] ? 1 : 0);
}

void borrar() {
  for (uint8_t i = 0; i < 4; i++) Q[i] = 0;
  mostrar();
  Serial.println(F("CLR -> Q0..Q3=0000"));
}

void setup() {
  pinMode(PIN_DATO, INPUT_PULLUP);
  pinMode(PIN_CLK, INPUT_PULLUP);
  pinMode(PIN_CLR, INPUT_PULLUP);
  for (uint8_t i = 0; i < 4; i++) pinMode(PIN_Q[i], OUTPUT);
  pinMode(PIN_LATIDO, OUTPUT);
  Serial.begin(9600);
  Serial.println(F("Practica 1: registro SISO de 4 bits"));
  Serial.println(F("DATO=D2 CLK=D3 CLR=D4. Envia bits (ej. 1011) o 'c' para CLR."));
  Serial.println(F("n=0 Q0..Q3=0000 SALIDA=0"));
  mostrar();
}

void loop() {
  leer(bDato);                                  // DATO es un nivel: solo se actualiza
  if (leer(bClr) == 1) borrar();
  if (leer(bClk) == 1) flanco(bDato.nivel);     // reloj manual

  unsigned int per = periodo();                 // reloj automático

  if (per != perAnterior) {                     // al cambiar la velocidad no se acumulan pulsos atrasados

    perAnterior = per;

    if (per != 0 && millis() - tReloj > per) tReloj = millis() - per;

  }
  if (per == 0) tReloj = millis();
  else if (millis() - tReloj >= per) { tReloj += per; flanco(bDato.nivel); }

  while (Serial.available()) {
    char c = Serial.read();
    if (c == '0' || c == '1') flanco(c == '1');
    else if (c == 'c' || c == 'C') borrar();
  }
}
