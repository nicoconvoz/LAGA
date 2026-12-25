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
