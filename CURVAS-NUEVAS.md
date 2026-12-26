# LAGA frente a curvas que nunca vio

25 de diciembre de 2026. Idea y dirección: Jesús Nicolás Astorga. LAGA 2.0: con la ayuda de Yui (ChatGPT, OpenAI).
Esta prueba y la versión 2.1: con la ayuda de Doc (Claude, Anthropic).

El informe de LAGA 2.0 pedía separar ajuste y evaluación, y probar puntas, entrantes y otros tamaños. Se hizo en dos
rondas. Los [pronósticos](PRONOSTICOS.md) se guardaron en git antes de cada corrida.

## Resumen

- **Se salvaron todas: las 4.000 curvas de la última ronda entregaron su cuadrado,** y siempre con el cuadrado que gira y se
  contrae. LAGA 2.2 lo encontró en 3.998. Las dos restantes fallaban por un error al medir la distancia a la curva. Corregido
  (LAGA 2.4), aparece desde las seis salidas, con las 64 paradas de siempre.
- **LAGA 2.0 no estaba hecho a medida de sus cinco curvas.** En 400 curvas nuevas, suaves y con puntas, acertó 2.370 de
  2.400 salidas. Sin giro exploratorio, 1.884.
- **Se quebraba en dos lugares:** curvas con entrantes (275 de 600) y cambios de tamaño (0 de 300 si la curva es diez
  veces más grande o más chica).
- **LAGA 2.1 corrige las dos causas.** En otras 400 curvas nuevas acertó **2.395 de 2.400** y encontró al menos un
  cuadrado en **las 400**. A escala 10 y 0,1 las 2.400 salidas dan el mismo resultado.

## Primera ronda · El motor 2.0 congelado

Aciertos sobre seis salidas por curva. *Azar* usa 64 orientaciones sorteadas en lugar de un giro ordenado.

| Familia | LAGA 1 | N = 0 | N = 1 | N = 2 | Azar |
|---|---:|---:|---:|---:|---:|
| Suaves (200 curvas) | 782 | 908 | 1.185 | **1.185** | 1.178 |
| Puntas (200) | 682 | 976 | 1.183 | **1.185** | 1.182 |
| Entrantes (100) | 226 | 198 | 235 | **275** | 259 |

| Escala de las primeras 50 suaves | 0,1 | 0,5 | 1 | 2 | 10 |
|---|---:|---:|---:|---:|---:|
| N = 2, sobre 300 | 0 | 300 | 291 | 114 | 0 |

| | Pronóstico | Resultado |
|---|---|---|
| P1 | 95 % en suaves nuevas | **Se cumple:** 98,8 % |
| P2 | Girar ayuda | **Se cumple:** mejor en 127 curvas y peor en ninguna (suaves); 62 contra 6 (entrantes) |
| P3 | Giro y azar difieren en menos de 2 puntos | **Falla:** 0,6 y 0,3 puntos en suaves y puntas, pero 2,7 en entrantes |
| P4 | Las puntas cuestan más | **Falla:** 1.185 y 1.185, iguales |
| P5 | Los radios fijos atan a un tamaño | **Se cumple:** 0 de 300 en ambos extremos |

**Lectura.** Lo que ayuda es sobre todo probar orientaciones distintas. El giro ordenado queda igual o apenas mejor que
el azar: 9 curvas contra 1 en suaves (p = 0,02), 5 contra 2 en puntas y 26 contra 16 en entrantes (p = 0,16). No alcanza
para afirmar que el orden del giro importe por sí mismo.

## Qué cambia en 2.1

Se conservan las 64 muestras, las dos vueltas y el ajuste local. Cambian dos reglas:

1. **La curva pone la medida.** El radio inicial es la distancia del centro al punto más lejano del borde. Un cuadrado con
   ese centro y un radio mayor no puede tocarlo. Los demás umbrales conservan su proporción con el radio inicial de 2.0.
2. **Cada vértice busca el punto más cercano.** 2.0 usaba el punto de igual parámetro en la inversa de la curva, que con
   entrantes puede quedar lejos. Ya no hace falta conocer una inversa: basta con poder recorrer la curva.

## Segunda ronda · Cien curvas nuevas por familia

| Familia | 2.0 | 2.1 sin giro | **2.1** | 2.1 a escala 10 y 0,1 |
|---|---:|---:|---:|---:|
| Suaves | 590 | 552 | **600** | 600 y 600 |
| Puntas | 598 | 548 | **599** | 599 y 599 |
| Entrantes | 268 | 595 | **599** | 599 y 599 |
| Quebradas: polígonos de 12 vértices al azar | no se aplica | 583 | **597** | 597 y 597 |

Se cumplen los cinco pronósticos. En entrantes, 2.1 supera a 2.0 en 90 curvas y no pierde en ninguna (p = 1,6 × 10⁻²⁷). El
giro sigue ayudando en suaves: 35 curvas contra ninguna (p = 5,8 × 10⁻¹¹). Cada acierto se comprobó aparte con sus
cuatro lados y sus dos diagonales. El menor cuadrado hallado tiene un lado de 0,10 veces el radio inicial.

**Los cinco fallos** son salidas sueltas: puntas 43, entrante 52, quebradas 13 (dos) y 89. En las cuatro curvas, otra
salida encontró un cuadrado.

## Tercera ronda · LAGA 2.2

En los cinco fallos había un cuadrado: 64 paradas no alcanzaban para caer cerca. LAGA 2.2 ([src/laga22.js](src/laga22.js))
duplica las paradas, hasta 1.024, sólo cuando no encuentra nada. Mil curvas nuevas por familia, seis salidas cada una:

| Familia | 2.1 | **2.2** | Curvas con cuadrado hallado |
|---|---:|---:|---:|
| Suaves | 5.998 | **6.000** | 1.000 de 1.000 |
| Puntas | 5.952 | **5.978** | 998 de 1.000 |
| Entrantes | 5.998 | **6.000** | 1.000 de 1.000 |
| Quebradas | 5.976 | **5.992** | 1.000 de 1.000 |
| Total | 23.924 | **23.970 de 24.000** | 3.998 de 4.000 |

| | Pronóstico | Resultado |
|---|---|---|
| R1 | 99,95 % de las salidas | **Falla:** 99,88 % |
| R2 | Un cuadrado en cada curva | **Falla:** faltan dos |
| R3 | Afinar rescata el 90 % de los fallos | **Falla:** 46 de 76, el 61 % |
| R4 | El tamaño no importa | **Se cumple:** ninguna diferencia en 4.800 |
| R5 | A lo sumo 10 % más de ajustes | **Falla:** 44 % más; casi todo se gasta en las salidas que igual fallan |

### Las dos que faltaban, salvadas · LAGA 2.4

Son las puntas 96 y 603. **El giro no tenía la culpa, sino la regla con que se medía.** Para hallar el punto más cercano se tomaba la
muestra más próxima de la curva y se afinaba alrededor. En una punta fina, esa muestra puede estar del otro lado: una esquina que
ya tocaba el borde figuraba a 0,02 o 0,04 de distancia. LAGA 2.4 ([src/laga24.js](src/laga24.js)) compara los tres intervalos más
cercanos y no cambia nada más.

| Curva | 2.2 | **2.4** | Paradas |
|---|---:|---:|---:|
| Puntas 96 | 0 de 6 salidas | **6 de 6** | 64 |
| Puntas 603 | 0 de 6 salidas | **6 de 6** | 64 |

**Curvas con cuadrado hallado: 3.998 + 2 = 4.000 de 4.000.** Cada uno se comprobó con sus cuatro lados y sus dos diagonales.

De las 30 salidas que fallaban con 2.2, 2.4 rescata 13. Las 17 restantes son salidas sueltas de curvas que ya tenían cuadrado desde
otra. La corrección se encontró mirando estos fallos y no se midió todavía en curvas nuevas: los 4.000 suman las dos versiones, no
son un resultado de 2.4 sola. *Corrección:* hasta la versión 2.3.0 este documento decía que en estas dos curvas hacía falta mover el
centro. Era un diagnóstico equivocado.

## Qué no demuestra

Son curvas suaves por tramos, para las que la existencia del cuadrado ya se conoce en gran medida. **Aquí se prueba que el
método los encuentra, no que existan para toda curva.** La conjetura de Toeplitz para curvas de Jordan cualesquiera sigue
abierta. El obstáculo es el que señala el informe de 2.0: impedir que los cuadrados se achiquen hasta un punto cuando la
curva es arbitrariamente quebrada. Tampoco se comparó con otros buscadores.

Los siete ejemplos del informe 2.0 se recalcularon aparte: la identidad ℰ = Q − 4S en 100.000 cuadriláteros, el cuadrado en
la esfera, la familia continua, el cubo, los vértices en 4, 5 y 7 dimensiones y los signos de la caja del ejemplo
bidireccional. Todos coinciden.

## Reproducir

```sh
node src/nuevas.js      # primera ronda, unos 2 minutos con 4 hilos
node src/nuevas21.js    # segunda ronda, alrededor de un minuto y medio
node src/probar22.js    # prueba de LAGA 2.2
node src/nuevas22.js    # tercera ronda, unos tres minutos y medio
node src/rescate.js     # las dos curvas que faltaban, segundos
```

Escriben en reproduccion/. Los registros completos, con los fallos, están en [datos/nuevas.csv](datos/nuevas.csv),
[datos/nuevas21.csv](datos/nuevas21.csv) y [datos/nuevas22.csv](datos/nuevas22.csv). El método está en [src/laga21.js](src/laga21.js).
