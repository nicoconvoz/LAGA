# ¿Aguanta el cuadrado si la curva se arruga sin fin?

25 de diciembre de 2026. Idea y dirección: Jesús Nicolás Astorga. Caja de las dos diagonales: Yui (ChatGPT, OpenAI).
Banco, cuenta de vueltas y pruebas: con la ayuda de Doc (Claude, Anthropic).

## La pregunta

La conjetura de Toeplitz pregunta si toda curva cerrada tiene un cuadrado inscripto. La dificultad está en las curvas
infinitamente arrugadas: son límite de curvas simples que sí lo tienen, pero esos cuadrados podrían achicarse hasta un punto.

El autor propuso **dudar del enunciado**, su coeficiente de marco. En lugar de "¿hay un cuadrado?", preguntar: **si la curva
se arruga cada vez más, ¿el cuadrado más grande se achica o aguanta?**

## Qué se hizo

Se tomaron 300 polígonos al azar, de 4 a 7 lados. Cada tramo se cambió por cuatro, con un pico hacia un lado sorteado, y se
repitió seis veces. Si se siguiera sin fin, el resultado sería una curva cerrada, sin cruces y de longitud infinita. Los
[pronósticos](PRONOSTICOS.md) se guardaron antes de correr.

## Resultado

El lado se mide contra el tamaño de la curva: la distancia de su centro al vértice inicial más lejano.

| Ángulo de la arruga | Lado mayor respecto de la curva sin arrugar | Cambio del nivel 4 al 6 (mediana) | Con garantía en el límite | Menor lado garantizado |
|---:|---:|---:|---:|---:|
| 20° | mediana 1,00; mínimo 0,83 | 0,02 % | **100 de 100** | 0,242 |
| 40° | mediana 1,01; mínimo 0,68 | 0,04 % | **100 de 100** | 0,306 |
| 58° | mediana 1,06; mínimo 0,84 | 0,09 % | **100 de 100** | 0,435 |

**El cuadrado aguanta.** Las primeras arrugas lo corren un poco y las siguientes casi no lo tocan. Se cumplieron los cuatro
pronósticos.

## Por qué se puede hablar del límite

Se elige una esquina A en un arco de la curva y la opuesta C en otro. Las otras dos, B y D, quedan determinadas. Se anota a qué
distancia de la curva queda cada una, positiva afuera y negativa adentro. Al recorrer el borde de la caja (A, C), ese par de
números dibuja un camino. **Si da una vuelta alrededor del cero, adentro de la caja hay un cuadrado.**

Las arrugas que faltan mueven la curva menos que una cota conocida, porque cada tramo queda encerrado en un rombo. Si el
camino pasa siempre más lejos del cero que esa cota, ninguna arruga posterior puede deshacer la vuelta. El cuadrado existe
también en la curva límite. Como los dos arcos están separados, su lado tiene un mínimo.

**Intento de romperlo.** Se comprobaron 35 curvas a medio arrugar y se las siguió arrugando de tres maneras distintas cada una.
En las 105 el cuadrado seguía dentro de su caja, con el lado prometido. Una primera versión de esta prueba no halló uno: la
búsqueda lo había pasado por alto, y partiendo la caja apareció.

## Qué ya se sabía

Se buscó después de publicar la versión 2.2.0.

- **El mecanismo es conocido.** [Chambers (2022)](https://arxiv.org/abs/2203.02613) demuestra que una curva cercana a otra suave,
  de curvatura acotada, tiene un cuadrado inscripto. También lo demuestra para toda curva que rodea un anillo con R/r ≤ 1 + √2.
- **Ese segundo teorema ya cubre 24 de nuestras 300 curvas**, al menos: 16 de 20°, 7 de 40° y 1 de 58° (`node src/anillo.js`). En
  ellas la existencia no es novedad. Las otras 276 no entran en ese anillo.
- **El copo de Koch clásico** ya estaba resuelto, por su simetría. Las curvas de aquí se arrugan hacia lados al azar.
- **No se encontró** un trabajo con esta garantía, curva por curva, para polígonos arrugados al azar. La búsqueda fue corta:
  faltó leer el panorama de Matschke (2014), que incluye condiciones generales que podrían abarcarlas. **No se afirma prioridad.**

## Qué no dice

- **No demuestra la conjetura de Toeplitz.** Garantiza un cuadrado en cada una de estas 300 curvas y en cualquier forma de
  seguir arrugándolas con la misma regla. No abarca toda curva imaginable.
- Las cuentas se hicieron con la precisión común de la máquina, con márgenes muy superiores a su error. Para una demostración
  formal habría que repetirlas con aritmética de intervalos.
- El argumento de contar vueltas es conocido en topología.
- A partir de 60° los tramos pueden cruzarse, y no se midió.

## Reproducir

```sh
node src/probar_arrugas.js     # pruebas del banco, segundos
node src/arrugas.js            # las 300 curvas, unos dos minutos y medio con 4 hilos
node src/probar_garantia.js    # el intento de romper la garantía, menos de dos minutos
node src/anillo.js             # curvas ya cubiertas por el teorema del anillo
```

Los registros están en [datos/arrugas.csv](datos/arrugas.csv).
