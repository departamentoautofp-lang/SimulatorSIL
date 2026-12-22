'use strict';
/* Prácticas del manual ELWE de clase (texto del manual abreviado) */
const BASE = {
"2.1": {
"code": "2.1",
"ut": "UT1",
"title": "Tensión, intensidad de corriente, circuito",
"montaje": "Monte el circuito según el esquema: polo positivo de la fuente → interruptor → lámpara → polo negativo. Voltímetro en paralelo con la fuente (alcance 10 V CC).",
"material": [
"Aparato de alimentación de tensión ajustable de 0 … 12 V CC",
"Multímetros (2 unidades)",
"Interruptor de tecla",
"Casquillo E 10",
"Lámpara incandescente 10 V; 0,2 A",
"Panel base reticular",
"Cables de conexión"
],
"steps": [
"Con el interruptor abierto, ajuste la fuente hasta que el voltímetro indique 10 V CC. Cierre el interruptor y observe la lámpara y la tensión. Después intercale el amperímetro antes de la lámpara y, a continuación, después de la lámpara (con la fuente desconectada para cambiarlo)."
],
"tables": [
[
[
"Medida",
"Valor medido"
],
[
"U con el circuito abierto",
""
],
[
"U con el circuito cerrado",
""
],
[
"I antes de la lámpara",
""
],
[
"I después de la lámpara",
""
]
]
]
},
"2.2": {
"code": "2.2",
"ut": "UT1",
"title": "Ley de Ohm: dependencia de la corriente con la tensión (R constante)",
"montaje": "Monte el circuito según el esquema, colocando la resistencia R = 100 Ω en el lugar de la lámpara. Voltímetro en paralelo con la fuente.",
"material": [
"Aparato de alimentación de tensión ajustable de 0 … 12 V CC",
"Multímetros (2 unidades)",
"Resistencia 100 Ω",
"Panel base reticular",
"Cables de conexión"
],
"steps": [
"Voltímetro en 10 V CC y amperímetro en el alcance adecuado. Ajuste la tensión de 0 a 10 V en pasos de 2 V y mida cada vez la corriente."
],
"tables": [
[
[
"U en V",
"0",
"2",
"4",
"6",
"8",
"10"
],
[
"I en mA",
"",
"",
"",
"",
"",
""
]
]
]
},
"2.3": {
"code": "2.3",
"ut": "UT1",
"title": "Ley de Ohm: dependencia de la corriente del valor de la resistencia (U constante)",
"montaje": "Monte el circuito según el esquema, con la resistencia (línea discontinua) en lugar de la lámpara. Voltímetro en paralelo con la fuente.",
"material": [
"Aparato de alimentación de tensión ajustable de 0 … 12 V CC",
"Multímetros (2 unidades)",
"Resistencias 100 Ω, 220 Ω, 470 Ω y 1 kΩ",
"Casquillo E 10",
"Panel base reticular",
"Cables de conexión"
],
"steps": [
"Con la resistencia de 100 Ω, ajuste U = 10 V CC y mida la corriente. Sustituya la resistencia, una tras otra, por las de la tabla (con la fuente desconectada), manteniendo U = 10 V."
],
"tables": [
[
[
"R en Ω",
"100",
"220",
"470",
"1000"
],
[
"I en mA",
"",
"",
"",
""
]
]
]
},
"3.1.1": {
"code": "3.1.1",
"ut": "UT1",
"title": "Conexión en serie de resistencias: la corriente en circuitos en serie",
"montaje": "Monte R1 = 100 Ω, R2 = 220 Ω y R3 = 470 Ω en serie. Voltímetro en 10 V CC y amperímetro en el alcance adecuado.",
"material": [
"Aparato de alimentación de tensión ajustable de 0 … 12 V CC",
"Multímetros (2 unidades)",
"Resistencias 100 Ω, 220 Ω y 470 Ω",
"Panel base reticular",
"Cables de conexión"
],
"steps": [
"Ajuste 7,9 V CC. Mida la corriente en los cuatro puntos de la tabla, cambiando el amperímetro de sitio con la fuente desconectada."
],
"tables": [
[
[
"Punto de medida",
"I en mA"
],
[
"Entre la fuente (+) y R1",
""
],
[
"Entre R1 y R2",
""
],
[
"Entre R2 y R3",
""
],
[
"Entre R3 y la fuente (−)",
""
]
]
]
},
"3.1.2": {
"code": "3.1.2",
"ut": "UT1",
"title": "Conexión en serie de resistencias: tensiones parciales, tensión total, resistencia total",
"montaje": "Monte R1 = 100 Ω, R2 = 220 Ω y R3 = 470 Ω en serie con el amperímetro. Voltímetro en paralelo con la fuente.",
"material": [
"Aparato de alimentación de tensión ajustable de 0 … 12 V CC",
"Multímetros (2 unidades)",
"Resistencias 100 Ω, 220 Ω y 470 Ω",
"Panel base reticular",
"Cables de conexión"
],
"steps": [
"Ajuste U = 7,9 V CC y mida la corriente: I = ________ mA. Después mida las tensiones parciales eligiendo el alcance adecuado en cada caso."
],
"tables": [
[
[
"U1 en V",
"U2 en V",
"U3 en V",
"U en V"
],
[
"",
"",
"",
"7,9"
]
]
]
},
"3.2.1": {
"code": "3.2.1",
"ut": "UT1",
"title": "Conexión en paralelo de resistencias: tensión",
"montaje": "Monte R1 = 100 Ω, R2 = 220 Ω y R3 = 470 Ω en paralelo. Voltímetro en el alcance 10 V CC.",
"material": [
"Aparato de alimentación de tensión ajustable de 0 … 12 V CC",
"Multímetros (2 unidades)",
"Resistencias 100 Ω, 220 Ω y 470 Ω",
"Panel base reticular",
"Cables de conexión"
],
"steps": [
"Ajuste una tensión continua de 10 V. Mida la tensión en R1, R2 y R3."
],
"tables": [
[
[
"U en R1",
"U en R2",
"U en R3"
],
[
"",
"",
""
]
]
]
},
"3.2.2": {
"code": "3.2.2",
"ut": "UT1",
"title": "Conexión en paralelo de resistencias: corriente total, corrientes parciales, resistencia",
"montaje": "Monte R1 = 100 Ω, R2 = 220 Ω y R3 = 470 Ω en paralelo, con el amperímetro en la línea principal y el voltímetro en paralelo con la fuente.",
"material": [
"Aparato de alimentación de tensión ajustable de 0 … 12 V CC",
"Multímetros (2 unidades)",
"Resistencias 100 Ω, 220 Ω y 470 Ω",
"Panel base reticular",
"Cables de conexión"
],
"steps": [
"Ajuste U = 10 V CC. Mida la corriente total IT. Para cada corriente parcial, conecte el amperímetro después de la resistencia (con la fuente desconectada) y vuelva a ajustar 10 V."
],
"tables": [
[
[
"IT en mA",
"I1 en mA",
"I2 en mA",
"I3 en mA"
],
[
"",
"",
"",
""
]
]
]
},
"3.3": {
"code": "3.3",
"ut": "UT1",
"title": "Conexión en grupos de resistencias",
"montaje": "Monte el circuito según el esquema con R1 = 2,2 kΩ, R2 = 10 kΩ y R3 = 1 kΩ.",
"material": [
"Aparato de alimentación de tensión 0 … 12 V CC estabilizada",
"Multímetros (2 unidades)",
"Resistencias 1 kΩ, 2,2 kΩ y 10 kΩ",
"Panel base reticular",
"Cables de conexión"
],
"steps": [
"Aplique una tensión continua de 10 V. Mida las corrientes y las tensiones parciales."
],
"tables": [
[
[
"U en V",
"U1/2 en V",
"U3 en V",
"IT en mA",
"I1 en mA",
"I2 en mA",
"I3 en mA"
],
[
"10",
"",
"",
"",
"",
"",
""
]
]
]
},
"4.2": {
"code": "4.2",
"ut": "UT1",
"title": "Funcionamiento de un relé",
"montaje": "Monte el circuito según el esquema (primero sin tensión para medir los contactos; después el circuito con la lámpara).",
"material": [
"Aparato de alimentación de tensión 12 V CC",
"Multímetro",
"Interruptor de tecla",
"Relé",
"Casquillo E 10",
"Lámpara incandescente 12 V; 0,1 A"
],
"steps": [
"Mida con el multímetro la resistencia entre los contactos 1 – 3 y 2 – 3 sin pulsar la tecla S1. Repita pulsando la tecla S1.",
"Monte el circuito con la lámpara según el esquema y pulse la tecla S1. Anote lo que ocurre con la lámpara."
],
"tables": [
[
[
"Contactos",
"1 – 3",
"2 – 3"
],
[
"Sin accionar la tecla (R en Ω)",
"",
""
],
[
"Pulsando la tecla (R en Ω)",
"",
""
]
]
]
},
"5.1": {
"code": "5.1",
"ut": "UT1",
"title": "Resistencia dependiente de la temperatura: bombilla",
"montaje": "Monte el circuito según el esquema y conéctelo a la salida 0 … 12 V CC. Ajuste los alcances adecuados.",
"material": [
"Aparato de alimentación de tensión 0 … 12 V CC estabilizada",
"Multímetros (2 unidades)",
"Lámpara incandescente 12 V; 0,1 A",
"Casquillo E 10"
],
"steps": [
"Ajuste los valores de tensión de la tabla, mida la corriente y calcule la resistencia de la bombilla R = U / I."
],
"tables": [
[
[
"U en V",
"0,5",
"1",
"2",
"4",
"6",
"8",
"10"
],
[
"I en mA",
"",
"",
"",
"",
"",
"",
""
],
[
"R = U / I en Ω",
"",
"",
"",
"",
"",
"",
""
]
]
]
},
"5.2": {
"code": "5.2",
"ut": "UT1",
"title": "La resistencia PTC (positor)",
"montaje": "Monte el circuito según el esquema: R1 = 100 Ω y R2 = 220 Ω en paralelo, en serie con la PTC; amperímetro en serie y voltímetro en paralelo con la PTC.",
"material": [
"Aparato de alimentación de tensión 12 V CC estabilizada",
"Multímetros (2 unidades)",
"Resistencias 100 Ω y 220 Ω",
"Resistencia PTC",
"Conmutador",
"Reloj con indicación de segundos (lo maneja el profesor)"
],
"steps": [
"Accione el interruptor y mida cada 10 segundos la corriente y la tensión. Calcule cada vez la resistencia de la PTC."
],
"tables": [
[
[
"t en s",
"0",
"10",
"20",
"30",
"40",
"50",
"60",
"70"
],
[
"U en V",
"",
"",
"",
"",
"",
"",
"",
""
],
[
"I en mA",
"",
"",
"",
"",
"",
"",
"",
""
],
[
"RPTC = U / I en Ω",
"",
"",
"",
"",
"",
"",
"",
""
]
]
]
},
"5.4": {
"code": "5.4",
"ut": "UT1",
"title": "La resistencia NTC (termistor)",
"montaje": "Monte el circuito según el esquema: R1 = 100 Ω y R2 = 220 Ω en paralelo, en serie con la NTC; amperímetro en serie y voltímetro en paralelo con la NTC.",
"material": [
"Aparato de alimentación de tensión 12 V CC estabilizada",
"Multímetros (2 unidades)",
"Resistencias 100 Ω y 220 Ω",
"Resistencia NTC",
"Conmutador",
"Reloj con indicación de segundos (lo maneja el profesor)"
],
"steps": [
"Cierre el circuito y mida, en los tiempos de la tabla, la corriente y la tensión. Calcule cada vez la resistencia de la NTC."
],
"tables": [
[
[
"t en s",
"0",
"20",
"40",
"60",
"80",
"100",
"120",
"140"
],
[
"U en V",
"",
"",
"",
"",
"",
"",
"",
""
],
[
"I en mA",
"",
"",
"",
"",
"",
"",
"",
""
],
[
"RNTC en Ω",
"",
"",
"",
"",
"",
"",
"",
""
]
]
]
},
"6.1": {
"code": "6.1",
"ut": "UT1",
"title": "Potencia eléctrica",
"montaje": "Monte el circuito según el esquema, entre la salida 0 … 12 V CC y el casquillo 0. Ajuste los alcances adecuados.",
"material": [
"Aparato de alimentación de tensión ajustable de 0 … 12 V CC",
"Multímetros (2 unidades)",
"Resistencia 100 Ω",
"Panel base reticular",
"Cables de conexión"
],
"steps": [
"Ajuste las tensiones de la tabla, mida la corriente y calcule la potencia P = U · I."
],
"tables": [
[
[
"U en V",
"0",
"2",
"4",
"6",
"8",
"10",
"11"
],
[
"I en mA",
"",
"",
"",
"",
"",
"",
""
],
[
"P en mW",
"",
"",
"",
"",
"",
"",
""
]
]
]
},
"7.1": {
"code": "7.1",
"ut": "UT1",
"title": "Divisor de tensión sin carga",
"montaje": "Monte el circuito según el esquema y aplique una tensión continua de 10 V.",
"material": [
"Aparato de alimentación de tensión 0 … 12 V CC estabilizada",
"Multímetros (2 unidades)",
"Potenciómetro 1 kΩ lin."
],
"steps": [
"Mida las tensiones U1 y U2 en las posiciones del electrodo de ajuste (cursor) indicadas en la tabla."
],
"tables": [
[
[
"Posición del cursor (partes de escala)",
"0",
"2",
"4",
"6",
"8",
"10"
],
[
"U1 en V",
"",
"",
"",
"",
"",
""
],
[
"U2 en V",
"",
"",
"",
"",
"",
""
],
[
"U en V",
"10",
"10",
"10",
"10",
"10",
"10"
]
]
]
},
"12.1": {
"code": "12.1",
"ut": "UT2",
"title": "Características de los diodos de germanio y silicio",
"montaje": "Monte el circuito según el esquema eléctrico, primero con el diodo de germanio.",
"material": [
"Fuente de alimentación 0 … 12 V CC estabilizada",
"Multímetros (2 unidades)",
"Resistencia 220 Ω",
"Osciloscopio",
"Diodo de silicio 1N4007",
"Diodo de germanio AA143"
],
"steps": [
"Ajuste la corriente IF de la tabla y mida UF. Repita con el diodo de silicio.",
"Con el diodo de silicio e IF = 20 mA, mida UF con el osciloscopio y dibuje la traza con sus escalas."
],
"tables": [
[
[
"IF (mA)",
"1",
"5",
"20",
"50"
],
[
"Germanio · UF (V)",
"",
"",
"",
""
],
[
"Silicio · UF (V)",
"",
"",
"",
""
]
],
[
[
"UF medida con el osciloscopio (V)",
""
]
]
]
},
"12.2": {
"code": "12.2",
"ut": "UT2",
"title": "El diodo en corriente continua y en corriente alterna",
"montaje": "Monte el circuito según el esquema a. Después, los esquemas b y c.",
"material": [
"Fuente de alimentación 12 V CC y 12 V CA estabilizada",
"Multímetro universal",
"Osciloscopio",
"Diodo de silicio 1N4007",
"Bombilla 12 V; 0,1 A",
"Portalámparas E 10"
],
"steps": [
"Diodo en corriente continua: aplique 12 V CC y mida la corriente en los circuitos a, b y c.",
"Diodo en corriente alterna: aplique 12 V CA y repita a, b y c.",
"Con 12 V CA y el circuito b, mida con el osciloscopio la tensión en la lámpara H y dibuje el oscilograma con sus escalas."
],
"tables": [
[
[
"Circuito",
"a. (sin diodo)",
"b. (con diodo) polaridad + ▷| −",
"c. (con diodo) polaridad − ▷| +"
],
[
"I (mA)",
"",
"",
""
]
],
[
[
"Circuito",
"a. (sin diodo)",
"b. (con diodo) polaridad + ▷| −",
"c. (con diodo) polaridad − ▷| +"
],
[
"I (mA)",
"",
"",
""
]
]
]
},
"12.3": {
"code": "12.3",
"ut": "UT2",
"title": "Rectificador de media onda",
"montaje": "Monte el circuito según el esquema, sin condensador.",
"material": [
"Fuente de alimentación 12 V CA",
"Osciloscopio de doble traza",
"Multímetros (2 unidades)",
"Resistencia 4,7 kΩ",
"Condensadores 0,47 µF, 10 µF y 47 µF (bipolares)",
"Diodo 1N4007"
],
"steps": [
"Mida con los multímetros la tensión alterna de entrada UE y la continua de salida UA. Represente UE y UA en función del tiempo.",
"Monte C = 0,47 µF y mida UE y UA. Repita con C = 10 µF y C = 47 µF."
],
"tables": [
[
[
"UE (V CA)",
"UA (V CC)"
],
[
"",
""
]
],
[
[
"C (µF)",
"0,47",
"10",
"47"
],
[
"UE (V)",
"",
"",
""
],
[
"UA (V)",
"",
"",
""
]
]
]
},
"12.4": {
"code": "12.4",
"ut": "UT2",
"title": "Puente rectificador",
"montaje": "Monte el puente rectificador según el esquema, sin condensador.",
"material": [
"Fuente de alimentación 12 V CA",
"Osciloscopio",
"Multímetros (2 unidades)",
"Resistencia 4,7 kΩ",
"Condensadores 0,47 µF, 10 µF y 47 µF (bipolares)",
"Diodos 1N4007 (4 unidades)"
],
"steps": [
"Mida con los multímetros UE (V CA) y UA (V CC). Lleve al osciloscopio UE y, a continuación, UA. Represente estas tensiones en función del tiempo.",
"Monte C = 0,47 µF y mida UE y UA. Repita con C = 10 µF y C = 47 µF."
],
"tables": [
[
[
"UE (V CA)",
"UA (V CC)"
],
[
"",
""
]
],
[
[
"C (µF)",
"0,47",
"10",
"47"
],
[
"UE (V)",
"",
"",
""
],
[
"UA (V)",
"",
"",
""
]
]
]
},
"13.1": {
"code": "13.1",
"ut": "UT2",
"title": "Características de los diodos Z",
"montaje": "Monte el circuito según el esquema eléctrico a, con V = ZD 6,2.",
"material": [
"Fuente de alimentación 0 … 12 V CC estabilizada",
"Multímetros (2 unidades)",
"Resistencia 100 Ω",
"Diodo Z, ZD 6,2",
"Diodo Z, ZD 8,2",
"Osciloscopio"
],
"steps": [
"Esquema a: ajuste la corriente de la tabla y mida la tensión. Repita con ZD 8,2.",
"Cambie al esquema b, ajuste la corriente de la tabla y mida la tensión con los dos diodos.",
"Con ZD 8,2 e IR = 10 mA, mida UR con el osciloscopio y dibuje la traza con sus escalas."
],
"tables": [
[
[
"IF (mA)",
"1",
"10",
"40"
],
[
"ZD 6,2 · UF (V)",
"",
"",
""
],
[
"ZD 8,2 · UF (V)",
"",
"",
""
]
],
[
[
"IR (mA)",
"1",
"10",
"30"
],
[
"ZD 6,2 · UR (V)",
"",
"",
""
],
[
"ZD 8,2 · UR (V)",
"",
"",
""
]
],
[
[
"UR medida con el osciloscopio (V)",
""
]
]
]
},
"13.2": {
"code": "13.2",
"ut": "UT2",
"title": "Estabilización con diodos Z",
"montaje": "Monte el circuito según el esquema eléctrico, con el diodo ZD 8,2 y sin R2.",
"material": [
"Fuente de alimentación 0 … 12 V CC estabilizada",
"Multímetros (2 unidades)",
"Diodo Z, ZD 6,2",
"Diodo Z, ZD 8,2",
"Décadas de resistencias × 100 Ω y × 1 kΩ",
"Resistencia 100 Ω",
"Osciloscopio (2 canales)"
],
"steps": [
"Ajuste UE según la tabla y mida UA. Represente UA en función de UE.",
"Cambie a ZD 6,2. Con UE = 12 V, cargue la salida (R2 = RL) con los valores de la tabla y mida UA.",
"Con RL = 1 kΩ, mida con el osciloscopio UE y UA a la vez (dos canales, masa común en 0) y dibuje las dos trazas con sus escalas."
],
"tables": [
[
[
"UE (V)",
"5",
"6",
"7",
"8",
"9",
"10",
"11",
"12"
],
[
"UA (V)",
"",
"",
"",
"",
"",
"",
"",
""
]
],
[
[
"RL (kΩ)",
"2",
"1",
"0,5",
"0,2",
"0,1"
],
[
"UA (V)",
"",
"",
"",
"",
""
]
]
]
},
"13.3": {
"code": "13.3",
"ut": "UT2",
"title": "Protección contra sobretensiones con diodos Z",
"montaje": "Conecte el circuito según el esquema, sin el diodo Z (línea de trazos).",
"material": [
"Fuente de alimentación 0 … 12 V CC",
"Pulsador",
"Diodo Z, 8,2 V",
"Relé 12 V",
"Multímetro",
"Osciloscopio"
],
"steps": [
"Ponga 8 V CC, accione el pulsador y observe en el osciloscopio la tensión inducida. Anote su valor y represéntela con sus escalas.",
"Conecte el diodo Z (línea de trazos). Aplique 8 V CC, accione el pulsador y represente la curva de tensión."
],
"tables": [
[
[
"Tensión inducida sin diodo Z (V)",
""
]
]
]
}
};
Object.assign(BASE, {"3.09.2-4": {"code": "3.09.2-4", "ut": "UT2", "title": "Generador Hall", "montaje": "Monte el circuito según el esquema eléctrico.", "material": ["Fuente de alimentación", "Resistencia 1 kΩ", "Resistencia 2,2 kΩ", "Accionamiento del generador con barrera Hall y rotor con pantallas", "Multímetro", "Osciloscopio (2 canales)"], "steps": ["Gire lentamente las pantallas (con la mano) a través de la barrera magnética Hall y anote el resultado.", "Conecte el motor de accionamiento. A revoluciones medias, dibuje la señal del generador Hall con sus escalas."], "tables": [[["Posición del cubo con pantallas", "Tensión (V)", "Estado de la etapa final del IC Hall"], ["Pantalla en la barrera", "", ""], ["Sin pantalla en la barrera", "", ""]]]}, "3.09.2-10": {"code": "3.09.2-10", "ut": "UT2", "title": "Acción conjunta del generador Hall y la etapa de conmutación", "montaje": "Monte el circuito según el montaje y el esquema eléctrico.", "material": ["Fuente de alimentación", "Accionamiento del distribuidor con barrera Hall y rotor con pantallas", "Osciloscopio (2 canales)", "Resistencias 1 kΩ, 2,2 kΩ, 4,7 kΩ y 22 kΩ", "Lámpara incandescente 12 V; 0,1 A", "Transistores BC 108 C y BD 135-6", "Diodo 1N4007", "Diodo Z 8,2 V"], "steps": ["Ponga el accionamiento a revoluciones medias. Observe en el osciloscopio la tensión en los puntos a-b y c-b y dibuje los oscilogramas."], "tables": []}, "3.09.3-6": {"code": "3.09.3-6", "ut": "UT2", "title": "Generador inductivo", "montaje": "Monte el experimento según el esquema.", "material": ["Fuente de alimentación", "Accionamiento del generador con barrera inductiva y rueda disparadora", "Multímetro", "Osciloscopio"], "steps": ["Gire lentamente los salientes de la rueda polar con la mano, en el sentido de las agujas del reloj, hasta que coincidan con los del estátor, y continúe hasta que se separen. Anote el sentido de la indicación del voltímetro.", "Conecte el motor de accionamiento. A revoluciones medias, dibuje la señal con sus escalas."], "tables": [[["Los salientes de la rueda polar…", "se mueven hasta los del estátor", "se separan de los del estátor"], ["Indicación del voltímetro", "", ""]]]}, "3.09.3-8": {"code": "3.09.3-8", "ut": "UT2", "title": "Generador inductivo con etapa de forma postconectada", "montaje": "Monte el circuito según la figura y el esquema eléctrico.", "material": ["Osciloscopio (2 canales)", "Fuente de alimentación", "Accionamiento del generador con generador inductivo y rueda disparadora", "Resistencias 10 Ω, 220 Ω, 700 Ω, 2 × 2,2 kΩ, 2 × 4,7 kΩ y 9 kΩ", "Diodos 1N4007 (2)", "Diodo Z ZD 8,2", "Condensador 0,1 µF", "Transistores BC 108 (2)"], "steps": ["Conecte el motor de accionamiento a la salida ajustable, a revoluciones bajas. Observe las tensiones en los puntos a y b a revoluciones bajas y altas, y dibuje los oscilogramas con sus escalas."], "tables": []}, "3.09.3-10": {"code": "3.09.3-10", "ut": "UT2", "title": "Controlador del ángulo de cierre", "montaje": "Monte el circuito según la figura y el esquema eléctrico.", "material": ["Osciloscopio (2 canales)", "Fuente de alimentación", "Accionamiento del generador con generador inductivo y rueda disparadora", "Resistencias 10 Ω, 220 Ω, 470 Ω, 700 Ω, 1 kΩ, 2 × 2,2 kΩ, 2 × 4,7 kΩ y 9 kΩ", "Diodos 1N4007 (2)", "Diodo Z ZD 8,2", "Condensadores 0,1 µF y 47 µF", "Transistores BC 108 (2)", "Transistor BD 135"], "steps": ["Conecte el motor de accionamiento a la salida ajustable, a revoluciones «bajas». Observe simultáneamente las señales en los puntos a y b y dibuje el oscilograma.", "Aumente las revoluciones y observe la señal en b. Dibuje la variación con trazo discontinuo en el mismo oscilograma."], "tables": []}});
const ORDER = ["2.1", "2.2", "2.3", "3.1.1", "3.1.2", "3.2.1", "3.2.2", "3.3", "4.2", "5.1", "5.2", "5.4", "6.1", "7.1", "12.1", "12.2", "12.3", "12.4", "13.1", "13.2", "13.3", "3.09.2-4", "3.09.2-10", "3.09.3-6", "3.09.3-8", "3.09.3-10"];
// Datos propios del simulador (piezas, fuente, esquema de referencia y valores esperados)
const OVER = {
 '2.1': {parts: [['SW'], ['LAMP','10V']], src: 'dc', fig: 'ut1_2.1.png',
   refs: [{name: 'esquema', c: [['SRC','p','n'],['SW','p','a'],['LAMP:10V','a','n']]}],
   exp: [[null,[null,10],[null,10],[null,200],[null,200]]]},
 '2.2': {parts: [['R',100]], src: 'dc', fig: 'ut1_2.2.png',
   refs: [{name: 'R = 100 Ω', c: [['SRC','p','n'],['R:100','p','n']]}],
   exp: [[null,[null,0,20,40,60,80,100]]]},
 '2.3': {parts: [['R',100],['R',220],['R',470],['R',1000],['LAMP','10V']], src: 'dc', fig: 'ut1_2.3.png',
   refs: [{name: 'resistencia', c: [['SRC','p','n'],['R:100|220|470|1000','p','n']]}, {name: 'lámpara', c: [['SRC','p','n'],['LAMP:10V','p','n']]}],
   exp: [[null,[null,100,45.5,21.3,10]]]},
 '3.1.1': {parts: [['R',100],['R',220],['R',470]], src: 'dc', fig: 'ut1_3.1.1.png',
   refs: [{name: 'serie', c: [['SRC','p','n'],['R:100','p','a'],['R:220','a','b'],['R:470','b','n']]}],
   exp: [[null,[null,10],[null,10],[null,10],[null,10]]]},
 '3.1.2': {parts: [['R',100],['R',220],['R',470]], src: 'dc', fig: 'ut1_3.1.2.png',
   refs: [{name: 'serie', c: [['SRC','p','n'],['R:100','p','a'],['R:220','a','b'],['R:470','b','n']]}],
   exp: [[null,[1.0,2.2,4.7,null]]]},
 '3.2.1': {parts: [['R',100],['R',220],['R',470]], src: 'dc', fig: 'ut1_3.2.1.png',
   refs: [{name: 'paralelo', c: [['SRC','p','n'],['R:100','p','n'],['R:220','p','n'],['R:470','p','n']]}],
   exp: [[null,[10,10,10]]]},
 '3.2.2': {parts: [['R',100],['R',220],['R',470]], src: 'dc', fig: 'ut1_3.2.2.png',
   refs: [{name: 'paralelo', c: [['SRC','p','n'],['R:100','p','n'],['R:220','p','n'],['R:470','p','n']]}],
   exp: [[null,[166.8,100,45.5,21.3]]]},
 '3.3': {parts: [['R',2200],['R',10000],['R',1000]], src: 'dc', fig: 'ut1_3.3.png',
   refs: [{name: 'mixto', c: [['SRC','p','n'],['R:2200','p','a'],['R:10000','p','a'],['R:1000','a','n']]}],
   exp: [[null,[null,6.43,3.57,3.57,2.92,0.643,3.57]]]},
 '4.2': {parts: [['SW'],['RELAY'],['LAMP','12V']], src: 'dc', v0: 12, fig: 'ut1_4.2.png',
   refs: [{name: 'medida de contactos', c: [['SRC','p','n'],['SW','p','a'],['RELAY','a','n','x1','x2','x3']]},
          {name: 'lámpara en el contacto 1', c: [['SRC','p','n'],['SW','p','a'],['RELAY','a','n','b','x2','p'],['LAMP:12V','b','n']]},
          {name: 'lámpara en el contacto 2', c: [['SRC','p','n'],['SW','p','a'],['RELAY','a','n','x1','b','p'],['LAMP:12V','b','n']]}],
   exp: [[null,[null,'OL',0],[null,0,'OL']]]},
 '5.1': {parts: [['LAMP','12V']], src: 'dc', fig: 'ut1_5.1.png', tol: 0.15,
   refs: [{name: 'esquema', c: [['SRC','p','n'],['LAMP:12V','p','n']]}], exp: 'lamp51'},
 '5.2': {parts: [['R',100],['R',220],['PTC'],['CONM']], src: 'dc', v0: 12, fig: 'ut1_5.2.png', clock: true,
   refs: [{name: 'esquema', c: [['SRC','p','n'],['SW','p','a'],['R:100','a','b'],['R:220','a','b'],['PTC','b','n']]}]},
 '5.4': {parts: [['R',100],['R',220],['NTC'],['CONM']], src: 'dc', v0: 12, fig: 'ut1_5.4.png', clock: true,
   refs: [{name: 'esquema', c: [['SRC','p','n'],['SW','p','a'],['R:100','a','b'],['R:220','a','b'],['NTC','b','n']]}]},
 '6.1': {parts: [['R',100]], src: 'dc', fig: 'ut1_6.1.png', tol: 0.2,
   refs: [{name: 'esquema', c: [['SRC','p','n'],['R:100','p','n']]}],
   exp: [[null,[null,0,20,40,60,80,100,110],[null,0,40,160,360,640,1000,1210]]]},
 '7.1': {parts: [['POT']], src: 'dc', fig: 'ut1_7.1.png',
   refs: [{name: 'esquema', c: [['SRC','p','n'],['POT','p','n','w']]}],
   exp: [[null,[null,{alt:[10,0]},{alt:[8,2]},{alt:[6,4]},{alt:[4,6]},{alt:[2,8]},{alt:[0,10]}],[null,{alt:[0,10]},{alt:[2,8]},{alt:[4,6]},{alt:[6,4]},{alt:[8,2]},{alt:[10,0]}],null]]},
 '12.1': {parts: [['R',220],['D','Si'],['D','Ge']], src: 'dc', fig: 'ut2_12.1.png', tol: 0.15,
   refs: [{name: 'esquema', c: [['SRC','p','n'],['R:220','p','a'],['D:Si|Ge','a','n']]}],
   exp: [[null,[null,0.22,0.32,0.52,0.80],[null,0.58,0.66,0.74,0.80]],[null,[0.74]]]},
 '12.2': {parts: [['D','Si'],['LAMP','12V']], src: 'both', fig: 'ut2_12.2.png',
   refs: [{name: 'a (sin diodo)', c: [['SRC','p','n'],['LAMP:12V','p','n']]},
          {name: 'b (diodo + ▷| −)', c: [['SRC','p','n'],['D:Si','p','a'],['LAMP:12V','a','n']]},
          {name: 'c (diodo − ▷| +)', c: [['SRC','p','n'],['D:Si','a','p'],['LAMP:12V','a','n']]}],
   exp: [[null,[null,100,95,{r:[-1,1]}]],[null,[null,100,{r:[38,58]},{r:[-58,-38]}]]]},
 '12.3': {parts: [['D','Si'],['R',4700],['C',0.47],['C',10],['C',47]], src: 'ac', fig: 'ut2_12.3.png',
   refs: [{name: 'sin condensador', c: [['SRC','p','n'],['D:Si','p','a'],['R:4700','a','n']]},
          {name: 'con condensador', c: [['SRC','p','n'],['D:Si','p','a'],['R:4700','a','n'],['C:*','a','n']]}],
   exp: [[null,[12,5.0]],[null,[null,12,12,12],[null,5.6,14,15.5]]]},
 '12.4': {parts: [['D','Si'],['R',4700],['C',0.47],['C',10],['C',47]], src: 'ac', fig: 'ut2_12.4.png',
   refs: [{name: 'puente sin condensador', c: [['SRC','p','n'],['D:Si','p','o'],['D:Si','n','o'],['D:Si','m','p'],['D:Si','m','n'],['R:4700','o','m']]},
          {name: 'puente con condensador', c: [['SRC','p','n'],['D:Si','p','o'],['D:Si','n','o'],['D:Si','m','p'],['D:Si','m','n'],['R:4700','o','m'],['C:*','o','m']]}],
   exp: [[null,[12,9.5]],[null,[null,12,12,12],[null,10,14.5,15.3]]]},
 '13.1': {parts: [['R',100],['Z','6.2'],['Z','8.2']], src: 'dc', fig: 'ut2_13.1.png',
   refs: [{name: 'a (conducción)', c: [['SRC','p','n'],['R:100','p','a'],['Z:6.2|8.2','a','n']]},
          {name: 'b (bloqueo)', c: [['SRC','p','n'],['R:100','p','a'],['Z:6.2|8.2','n','a']]}],
   exp: [[null,[null,0.65,0.72,0.78],[null,0.65,0.72,0.78]],[null,[null,6.0,6.2,6.3],[null,8.0,8.2,8.4]],[null,[8.2]]]},
 '13.2': {parts: [['R',100],['Z','6.2'],['Z','8.2'],['DEC']], src: 'dc', fig: 'ut2_13.2.png', tol: 0.05,
   refs: [{name: 'sin carga', c: [['SRC','p','n'],['R:100','p','a'],['Z:6.2|8.2','n','a']]},
          {name: 'con carga R2', c: [['SRC','p','n'],['R:100','p','a'],['Z:6.2|8.2','n','a'],['DEC:*','a','n']]}],
   exp: [[null,[null,5,6,7,7.9,8.1,8.2,8.3,8.3]],[null,[null,6.2,6.2,6.2,6.2,6.0]]]},
 '13.3': {parts: [['PB'],['Z','8.2'],['RELAY']], src: 'dc', v0: 8, fig: 'ut2_13.3.png',
   refs: [{name: 'sin diodo Z', c: [['SRC','p','n'],['SW','p','a'],['RELAY','b','n','x1','b','a']]},
          {name: 'sin diodo Z', c: [['SRC','p','n'],['SW','p','a'],['RELAY','b','n','x1','a','b']]},
          {name: 'con diodo Z', c: [['SRC','p','n'],['SW','p','a'],['RELAY','b','n','x1','b','a'],['Z:8.2','b','a']]},
          {name: 'con diodo Z', c: [['SRC','p','n'],['SW','p','a'],['RELAY','b','n','x1','a','b'],['Z:8.2','b','a']]}],
   exp: [[null,[{abs:[40,160]}]]]},
};


Object.assign(OVER, {
 '3.09.2-4': {parts: [['R',1000],['R',2200],['HALL']], src: 'dc', v0: 12, fig: 'ut2_3.09.2-4.png', gen: 'hall',
   refs: [{name: 'esquema', c: [['SRC','p','n'],['R:1000','p','h'],['R:2200','p','o'],['HALL','h','o','n']]}],
   exp: [[null,[null,{r:[10.5,12.5]},{txt:'bloq|abiert|no conduc|corta'}],[null,{r:[0,0.6]},{txt:'^(?!.*no conduc).*(conduc|satur|cerrad)'}]]]},
 '3.09.2-10': {parts: [['R',1000],['R',2200],['R',4700],['R',22000],['LAMP','12V'],['Q','BC108'],['Q','BD135'],['D','Si'],['Z','8.2'],['HALL']], src: 'dc', v0: 12, fig: 'ut2_3.09.2-10.png', gen: 'hall',
   refs: [{name: 'esquema', c: [['SRC','p','n'],['R:1000','p','h'],['Z:8.2','n','h'],['R:2200','p','o'],['D:Si','n','o'],['R:22000','o','bb'],['R:4700','bb','n'],['Q:BC108','bb','c','x'],['Q:BD135','x','c','n'],['LAMP:12V','p','c'],['HALL','h','o','n']]}]},
 '3.09.3-6': {parts: [['IND']], src: 'dc', nosrc: true, fig: 'ut2_3.09.3-6.png', gen: 'ind',
   refs: [{name: 'esquema', c: [['IND','a','b']]}],
   exp: [[null,[null,{txt:'\\+|posit|derech'},{txt:'−|-|negat|izq'}]]]},
 '3.09.3-8': {parts: [['R',10],['R',220],['R',700],['R',2200],['R',4700],['R',9000],['D','Si'],['Z','8.2'],['C',0.1],['Q','BC108'],['IND']], src: 'dc', v0: 12, fig: 'ut2_3.09.3-8.png', gen: 'ind',
   refs: [{name: 'esquema', c: [['SRC','p','n'],['R:220','p','u'],['Z:8.2','n','u'],['C:0.1','u','n'],['R:4700','u','d'],['D:Si','d','bq'],['R:9000','bq','r3'],['D:Si','r3','a'],['IND','a','n'],
     ['Q:BC108','bq','c4','e'],['R:2200','u','c4'],['R:10','e','n'],['R:2200','c4','b5'],['R:4700','b5','n'],['Q:BC108','b5','b','e'],['R:700','u','b']]}]},
 '3.09.3-10': {parts: [['R',10],['R',220],['R',470],['R',700],['R',1000],['R',2200],['R',4700],['R',9000],['D','Si'],['Z','8.2'],['C',0.1],['C',47],['Q','BC108'],['Q','BD135'],['IND']], src: 'dc', v0: 12, fig: 'ut2_3.09.3-10.png', gen: 'ind',
   refs: [{name: 'esquema', c: [['SRC','p','n'],['R:220','p','u'],['Z:8.2','n','u'],['C:0.1','u','n'],['R:4700','u','d'],['D:Si','d','bq'],['R:9000','bq','r3'],['D:Si','r3','a'],['IND','a','n'],
     ['Q:BC108','bq','c4','e'],['R:2200','u','c4'],['R:10','e','n'],['R:2200','c4','b5'],['R:4700','b5','n'],['Q:BC108','b5','x','e'],['R:700','u','x'],
     ['C:47','x','y'],['R:470','u','y'],['Q:BD135','y','b','n'],['R:1000','p','b']]}]},
});
const PRACTICES = ORDER.map(c => Object.assign({}, BASE[c], OVER[c]));
const GROUPS = [
  ['UT1 · Electricidad básica', ['2.1','2.2','2.3','3.1.1','3.1.2','3.2.1','3.2.2','3.3','4.2','5.1','5.2','5.4','6.1','7.1']],
  ['UT2 · Diodos y rectificación', ['12.1','12.2','12.3','12.4','13.1','13.2','13.3']],
  ['UT2 · Generadores de señal', ['3.09.2-4','3.09.2-10','3.09.3-6','3.09.3-8','3.09.3-10']],
];
const SOON = {'3.09.2-4':'Generador Hall','3.09.2-10':'Hall + etapa de conmutación','3.09.3-6':'Generador inductivo','3.09.3-8':'Inductivo + etapa de forma','3.09.3-10':'Ángulo de cierre'};
