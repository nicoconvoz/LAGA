# Curvas nuevas · Pronósticos escritos antes de correr

25 de diciembre de 2026. Este archivo y `src/nuevas.js` se guardaron en git antes de la primera corrida.

LAGA 2.0 se ajustó y se evaluó sobre las mismas cinco curvas. Aquí el motor queda congelado y cambian las curvas.

**Curvas.** 200 suaves de cinco armónicos, 200 polígonos con puntas y 100 retorcidas con entrantes. Las sortea un
generador con semilla fija (20261225 en adelante). Ninguna se descarta después de verla. Seis salidas por curva.

**Métodos.** LAGA 1, N = 0, N = 1, N = 2 y un control nuevo, *azar*: el mismo barrido con 64 orientaciones sorteadas en
lugar de un giro ordenado. La unidad de comparación es la curva, no la salida, porque las seis salidas de una curva
se parecen entre sí.

| | Pronóstico | Se cumple si |
|---|---|---|
| P1 | N = 2 sirve en curvas suaves nuevas | al menos 95 % de las salidas |
| P2 | Girar ayuda | N = 2 supera a N = 0 con p < 0,01 en suaves y en entrantes |
| P3 | Lo que ayuda es variar la orientación, no el giro ordenado | N = 2 y azar difieren en menos de 2 puntos en las tres familias |
| P4 | Las puntas cuestan más | N = 2 acierta menos en polígonos que en suaves |
| P5 | Los radios fijos del barrido (1,65 a 0,20) atan el método a un tamaño | N = 2 baja del 50 % en escalas 0,1 y 10 |

---

# Segunda ronda · LAGA 2.1

Escrita después de ver la primera ronda y antes de correr `src/nuevas21.js`. La primera mostró dónde se quiebra 2.0: en
curvas con entrantes y al cambiar el tamaño. LAGA 2.1 (`src/laga21.js`) cambia dos cosas y conserva el resto: mide todos
los largos contra el tamaño de la propia curva, y compara cada vértice con el punto **más cercano** del borde. Se ensayó
con 48 curvas de la primera ronda, que por eso no cuentan como prueba. Queda congelada con estos pronósticos.

**Curvas.** Cien nuevas por familia, semillas 20270001 en adelante: suaves, puntas, entrantes y una familia no usada
antes, *quebrada*: polígonos simples de 12 vértices al azar, sin centro y sin inversa conocida.

| | Pronóstico | Se cumple si |
|---|---|---|
| Q1 | 2.1 resuelve las entrantes | al menos 95 % de las salidas, y supera a 2.0 con p < 0,01 |
| Q2 | No empeora donde 2.0 ya servía | en suaves y puntas, a lo sumo 1 punto por debajo de 2.0 |
| Q3 | El tamaño deja de importar | a escala 10 y 0,1, a lo sumo 1 % de diferencia con escala 1 en cada familia |
| Q4 | Sirve sin fórmula de la curva | al menos 90 % en quebradas |
| Q5 | Girar todavía ayuda | 2.1 supera a 2.1 sin giro con p < 0,01 en suaves |

---

# Tercera ronda · LAGA 2.2

Escrita después de ver los cinco fallos de 2.1 y antes de correr `src/nuevas22.js`. En los cinco había un cuadrado; el
ajuste local caía en mínimos falsos. Más pasos de ajuste no rescataron ninguno, y 1.024 paradas en el mismo giro rescataron
los cinco. LAGA 2.2 (`src/laga22.js`) usa 64 paradas y, sólo si falla, duplica hasta 1.024. Los cinco casos sirvieron para
elegir el cambio y no cuentan como prueba.

**Curvas.** Mil nuevas por familia, las mismas cuatro, semillas 20280001 en adelante; seis salidas por curva: 24.000.

| | Pronóstico | Se cumple si |
|---|---|---|
| R1 | Casi no quedan fallos | acierta al menos 99,95 % de las salidas |
| R2 | Todas las curvas entregan un cuadrado | ninguna de las 4.000 queda sin acierto |
| R3 | Afinar rescata | al menos 90 % de las salidas que fallan con 64 paradas |
| R4 | El tamaño no importa | a lo sumo 1 diferencia en 4.800 salidas a escala 10 y 0,1 |
| R5 | Cuesta poco | a lo sumo 10 % más ajustes locales que 2.1 en total |

---

# Cuarta ronda · ¿Hay un piso?

Escrita antes de correr `src/arrugas.js` con sus semillas. Se ensayó con unas treinta curvas de otras semillas, que no
cuentan. Idea del Capitán, su coeficiente de marco: dudar del enunciado. En lugar de "¿toda curva tiene un cuadrado?", se
pregunta si el cuadrado más grande se achica cuando la curva se arruga sin fin. La comprobación usa la caja de las dos
diagonales de Yui.

**Curvas.** Cien por ángulo de arruga (20, 40 y 58 grados), semillas 20290001 en adelante, seis niveles de arrugas.

| | Pronóstico | Se cumple si |
|---|---|---|
| S1 | El cuadrado aguanta | en el nivel 6, el lado mayor es al menos 0,7 veces el del nivel 0 en el 95 % de las curvas |
| S2 | Deja de cambiar | entre los niveles 4 y 6, la mediana del cambio es menor que 1 % en cada ángulo |
| S3 | La caja lo garantiza en el límite | en al menos 90 % de las curvas a 20 y 40 grados, y 75 % a 58 |
| S4 | Hay un piso común | ningún lado mayor del nivel 6 baja de 0,2 veces el tamaño de la curva |

---

# Quinta ronda · La garantía con intervalos

Escrita antes de correr `src/intervalos.js` sobre las 300 curvas de la cuarta ronda; se ensayó con otras 18. Es una verificación,
no curvas nuevas.

| | Pronóstico | Se cumple si |
|---|---|---|
| T1 | La garantía resiste el redondeo | se verifican las 300 |
| T2 | Es la misma garantía | mismas vueltas, y lado mínimo a menos de 1 % del publicado, en cada curva |

---

# Sexta ronda · LAGA 2.4 sola

Escrita antes de correr `src/nuevas22.js` con la opción 24. LAGA 2.4 corrige la medida del punto más cercano; se encontró mirando
los fallos de la tercera ronda. Mil curvas nuevas por familia, semillas 20320001 en adelante; seis salidas por curva: 24.000.

| | Pronóstico | Se cumple si |
|---|---|---|
| U1 | Todas las curvas entregan un cuadrado | las 4.000 |
| U2 | Pocas salidas sueltas fallan | acierta al menos 99,9 % |
| U3 | El tamaño no importa | a lo sumo 1 diferencia en 4.800 salidas a escala 10 y 0,1 |

---

# Séptima ronda · LAGA 2.5

Escrita después de ver la sexta: 2.4 dejó una curva de 4.000 sin cuadrado, otra vez por medir mal la distancia en una punta fina.
LAGA 2.5 mide sobre la forma de la curva y no sobre su parámetro, y se probó antes contra polígonos exactos. Curvas nuevas, semillas
20330001 en adelante. Es la última corrección de esta serie: el resultado se publica como salga.

| | Pronóstico | Se cumple si |
|---|---|---|
| V1 | Todas las curvas entregan un cuadrado | las 4.000 |
| V2 | Pocas salidas sueltas fallan | acierta al menos 99,9 % |
| V3 | El tamaño no importa | a lo sumo 1 diferencia en 4.800 salidas a escala 10 y 0,1 |
