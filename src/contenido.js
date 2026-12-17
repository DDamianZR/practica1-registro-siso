// Texto de la práctica: objetivo, marco teórico, cuestionario del enunciado y cierre.
export const contenido = {
  objetivo: `<p>Analizar un registro de corrimiento con entrada serie y salida serie (SISO) de 4 bits construido con flip-flops D, y comprobar cómo cada bit de la entrada se propaga un flip-flop por pulso de reloj hasta aparecer en la salida.</p>`,
  teoria: [
    { t: 'El flip-flop D', html: `<p>Un flip-flop D guarda un bit. En el flanco de subida del reloj copia a su salida Q el valor que tiene en ese instante la entrada D, y lo mantiene hasta el siguiente flanco: Q⁺ = D. Fuera del flanco, lo que pase en D no afecta a Q. La entrada CLR es asíncrona: pone Q en 0 sin esperar al reloj.</p>` },
    { t: 'Registro de corrimiento SISO', html: `<p>Un registro es un grupo de flip-flops que comparten el reloj. Si la salida de cada uno se conecta a la entrada del siguiente, en cada flanco todos los bits avanzan una posición: es un registro de corrimiento. En el SISO (<i>serial in, serial out</i>) el dato entra bit por bit por D0 y sale bit por bit por la Q del último flip-flop.</p>
<p>Las ecuaciones de entrada del registro de 4 bits son:</p>
<p><code>D0 = DATO</code> &nbsp; <code>D1 = Q0</code> &nbsp; <code>D2 = Q1</code> &nbsp; <code>D3 = Q2</code> &nbsp; <code>SALIDA = Q3</code></p>
<p>Un bit tarda 4 pulsos en cruzar el registro, así que el SISO funciona como una línea de retardo de N periodos de reloj y como una memoria de N bits a la que solo se accede en orden.</p>` },
    { t: 'Por qué el reloj debe ser común', html: `<p>Los cuatro flip-flops leen su entrada D en el mismo flanco y cambian su Q un instante después (retardo de propagación). Gracias a eso cada uno captura el valor <em>anterior</em> de su vecino y el bit avanza exactamente una posición por pulso. La carta de tiempos lo muestra: cada Q cambia un poco después del flanco, nunca antes.</p>` },
    { t: 'Cómo lo hace el Arduino UNO', html: `<p>La profesora autorizó implementar la lógica dentro del Arduino. Los cuatro flip-flops son el arreglo <code>Q[4]</code>; un flanco de reloj es la función <code>flanco()</code>, que recorre el arreglo del último al primero (<code>Q[i] = Q[i-1]</code>) para que cada posición reciba el valor previo de su vecina, igual que con un reloj común. El circuito físico se reduce a tres pulsadores, cuatro LEDs y un potenciómetro.</p>` },
  ],
  equivalente: [
    ['2 × 74LS74', 'Doble flip-flop D con CLR y PRE asíncronos', 'Los 4 flip-flops: arreglo <code>Q[4]</code> y función <code>flanco()</code>'],
    ['74LS04', 'Séxtuple inversor', 'Acondicionar el reloj del pulsador; aquí lo sustituye el antirrebote por software'],
    ['Resistencias de 10 kΩ', 'Pull-up o pull-down de las entradas', 'El modo <code>INPUT_PULLUP</code> de los pines'],
  ],
  cuestionario: [
    { p: '¿Qué diferencia hay entre un registro SISO y un SIPO?', r: `<p>Los dos reciben el dato en serie, un bit por pulso. La diferencia está en la salida: el SISO solo deja ver la Q del último flip-flop, así que el dato se recupera también en serie y hacen falta N pulsos más para sacarlo; el SIPO (<i>serial in, parallel out</i>) tiene disponibles las Q de todos los flip-flops al mismo tiempo, de modo que después de N pulsos el dato completo se lee en paralelo. El SIPO convierte de serie a paralelo; el SISO solo retrasa o almacena. En este montaje los cuatro LEDs dejan ver el interior del registro, pero la única salida del SISO es Q3.</p>` },
    { p: '¿Qué sucede si no se aplica el mismo reloj a todos los flip-flops?', r: `<p>El corrimiento deja de ser confiable. Si un flip-flop recibe el flanco después que el anterior, cuando lee su entrada el vecino ya cambió: captura el dato nuevo en lugar del anterior y el bit avanza dos posiciones en un solo pulso (o se pierde). Si lo recibe antes, la diferencia se come el margen de tiempo de <i>hold</i>. El resultado depende de los retardos y puede incluir estados metaestables. Por eso el reloj va en una sola línea a todos los flip-flops.</p>` },
    { p: '¿Cómo se comporta el registro si se ingresan más bits que su longitud?', r: `<p>Solo conserva los últimos N. Cada bit nuevo empuja a los demás y el más antiguo sale por Q3; si nadie lo lee en ese pulso, se pierde. En la demostración <code>110101</code> con 4 flip-flops, los dos primeros bits ya salieron y el registro termina con <code>0101</code> (el más reciente en Q0: se lee Q0Q1Q2Q3 = 1010).</p>` },
    { p: '¿Para qué aplicaciones reales se usan los registros de corrimiento?', r: `<ul><li>Comunicación serie: UART, SPI e I²C convierten entre serie y paralelo con registros de corrimiento.</li><li>Ampliar salidas o entradas de un microcontrolador con pocos pines (74HC595, 74HC165), por ejemplo para matrices de LEDs y displays.</li><li>Líneas de retardo digitales y sincronización de señales entre dominios de reloj.</li><li>Generadores de secuencias: contadores de anillo y Johnson, y registros LFSR para números pseudoaleatorios y códigos CRC.</li><li>Multiplicar o dividir entre 2 desplazando un número binario.</li></ul>` },
  ],
  decisiones: [
    'Todo se implementa en el Arduino UNO, como autorizó la profesora. Los 74LS74 aparecen solo como equivalente teórico.',
    'DATO es un nivel y CLK un pulso aparte, como en el circuito del enunciado (botón a D1 y reloj común). En la protoboard real se mantiene presionado DATO mientras se pulsa CLK.',
    'Se numeran los flip-flops en el sentido del corrimiento: Q0 recibe el dato y Q3 es la salida serie. Los LEDs van en ese mismo orden de izquierda a derecha.',
    'Se agregó un potenciómetro para tener reloj automático de velocidad variable; totalmente a la izquierda el reloj queda en manual.',
    'El enunciado pide "inicializar en cero (CLR si es necesario)": hay un botón CLR asíncrono, y el botón RESET de la placa reinicia todo.',
  ],
  problemas: [
    { p: 'Con un pulsador mecánico, un solo toque generaba varios flancos de reloj (rebote).', s: 'Antirrebote por software: se acepta el primer cambio y se ignora el pin durante 30 ms.' },
    { p: 'Al recorrer el arreglo de Q0 a Q3 el dato llegaba a Q3 en un solo pulso.', s: 'Se recorre de Q3 a Q0, para que cada flip-flop copie el valor anterior de su vecino, como ocurre con el reloj común.' },
    { p: 'Con dos manos es incómodo sostener DATO y pulsar CLK a la vez.', s: 'El reloj automático con el potenciómetro, o enviar los bits por el Monitor Serie.' },
    { p: 'El enunciado no dice qué flip-flop es el primero.', s: 'Se documentó la convención (Q0 entra, Q3 sale) en la tabla, la carta de tiempos y el sketch.' },
  ],
  conclusiones: `<p>El registro SISO mueve la información un flip-flop por pulso: al meter 1011 la tabla muestra 1000, 0100, 1010 y 1101, y el primer bit aparece en la salida justo en el cuarto pulso. Con cuatro pulsos más el dato sale completo y el registro queda en ceros, lo que confirma que funciona como una línea de retardo de cuatro periodos.</p>
<p>Lo que hace posible el corrimiento es el reloj común y que cada flip-flop capture el valor previo de su vecino; en el Arduino eso se traduce en el orden en que se recorre el arreglo. La misma estructura, leyendo todas las salidas, es el registro SIPO de la práctica 2.</p>`,
};
