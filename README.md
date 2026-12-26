# LAGA 2.6 · El cuadrado que gira y se contrae

Jesús Nicolás Astorga · Mendoza, Argentina · 25 de diciembre de 2026  
Con la ayuda de **Yui (ChatGPT, OpenAI)** en la formulación, el código, las pruebas y la redacción.

¿Se puede encontrar un cuadrado sobre un borde irregular haciendo que gire mientras se achica? Este laboratorio compara el movimiento de cuatro puntos por un borde con el de un cuadrado rígido que busca cuatro contactos.

**Resultado principal.** En cinco curvas lisas y 24 salidas por curva, el control sin giro exploratorio consiguió 108/120 contactos dentro de tolerancia. Con dos vueltas disponibles consiguió 120/120 y repitió 120/120 en posiciones desplazadas. Son experimentos numéricos. La conjetura de Toeplitz en toda su generalidad queda fuera de lo demostrado.

**Novedad · El cuadrado aguanta.** Trescientas curvas que se arrugan sin fin, y en las trescientas queda garantizado un cuadrado que no se achica hasta desaparecer. La garantía está verificada con aritmética de intervalos. [Cómo se comprobó y qué no dice](ARRUGAS.md).

**Auditoría.** Yui repitió las mediciones, escribió un segundo verificador y encontró un error que ya está corregido. [Informe](AUDITORIA-LAGA.md) · [Explorar los certificados y las salidas](https://nicoconvoz.github.io/LAGA/auditoria-laga.html).

**Un cuarto de vuelta.** Un cuadrado relleno que gira 90° sobre su centro cubre el disco entero, con [demostración](giro/README.md). [Moverlo](https://nicoconvoz.github.io/LAGA/giro/LAGA-Giro.html) · [Los 300 cuadrados juntos](https://nicoconvoz.github.io/LAGA/giro/LAGA-300.html). Es geometría elemental y no prueba la conjetura de Toeplitz.

**El giro que se contrae las encontró todas.** En 4.000 curvas que nunca había visto, con puntas, entrantes y polígonos al azar, LAGA 2.5 halló un cuadrado en las 4.000, a cualquier tamaño. Ya no depende del tamaño ni necesita una fórmula inversa. [Resultados, pronósticos fallados y límites](CURVAS-NUEVAS.md).

🌐 **[Abrir el laboratorio interactivo](https://nicoconvoz.github.io/LAGA/)** · 📒 **[Informe](INFORME.md)** · 📊 **[Datos](datos/ensayos.csv)**

[![DOI](https://img.shields.io/badge/DOI-10.5281%2Fzenodo.25642634-1682D4.svg)](https://doi.org/10.5281/zenodo.25642634)
[![License: Apache 2.0](https://img.shields.io/badge/License-Apache_2.0-blue.svg)](LICENSE)

## Abrir el laboratorio

En línea: <https://nicoconvoz.github.io/LAGA/>. También funciona sin conexión.

Descomprimí todo el paquete y abrí [index.html](index.html) en un navegador moderno. No se necesita conexión, servidor ni bibliotecas externas para las páginas. Mantené juntas las carpetas y la página de inicio. En GitHub, los enlaces siguientes muestran el código; para usarlas, entrar por la página en línea.

1. [Curva y esfera](paginas/esfera.html)
2. [Familia de cuadrados](paginas/familia.html)
3. [Cubos concéntricos](paginas/cubos.html)
4. [Teseracto](paginas/teseracto.html)
5. [Búsqueda por diagonales](paginas/diagonales.html)
6. [LAGA 1.0 · Las hormiguitas](paginas/hormigas.html)
7. [LAGA 2.0 · Contracción rotatoria](paginas/espiral.html)

Las páginas 6 y 7 permiten repetir los 600 ensayos sin instalar Node. La rotación y los cambios de vista de las primeras cuatro páginas son ilustraciones geométricas. Las últimas tres páginas calculan trayectorias en el plano. Las siete son reconstrucciones editadas de los prototipos del chat con controles unificados.

**Lectura** · [Informe científico](INFORME.md) · [Versión HTML](informe.html) · [Créditos](CREDITOS.md) · [Licencia](LICENSE).

## Reproducir sin modificar los registros originales

Desde la carpeta raíz del proyecto, con Node.js 24.24.0 como referencia, sin paquetes npm:

```sh
node src/reproducir.js
node src/probar_paginas.js
```

El primer programa escribe en reproduccion/ y acepta otra carpeta como primer argumento. Comprueba además, en los casos exitosos, centros, productos escalares y longitudes de diagonales. El segundo ejecuta los siete módulos de interfaz con un lienzo simulado en Node. No sustituye una inspección visual.

Para la comprobación local por intervalos se utiliza Python 3.12 y mpmath 1.3.0. Con esa dependencia instalada:

```sh
python src/verificar.py
```

Para instalar la dependencia en un entorno de Python propio se puede usar `python -m pip install -r requirements.txt`. No usar el modo -O porque deshabilita las aserciones del verificador.

## Archivos y datos

- [src/motor.js](src/motor.js) contiene las curvas, los tres buscadores y el banco común. [src/laboratorio.js](src/laboratorio.js) dibuja las figuras y anima las soluciones. El sitio no envía datos ni usa servicios externos.
- [datos/ensayos.csv](datos/ensayos.csv) conserva los 600 registros, incluidos los fallos. Se usan comas como separadores y punto decimal.
- [datos/bidireccional.csv](datos/bidireccional.csv) describe los 101 valores de m. [datos/iteraciones.csv](datos/iteraciones.csv) contiene la traza de m = 1 desde el paso cero.
- [datos/intervalos.txt](datos/intervalos.txt) reproduce las cotas de derivadas. [datos/entorno.txt](datos/entorno.txt) registra versiones y resultados.
- [src/laga21.js](src/laga21.js) es LAGA 2.1. [datos/nuevas.csv](datos/nuevas.csv) y [datos/nuevas21.csv](datos/nuevas21.csv) registran las dos rondas con curvas nuevas.
- [MANIFEST.sha256](MANIFEST.sha256) permite comprobar la integridad de los archivos originales del paquete mediante `sha256sum -c MANIFEST.sha256` en sistemas compatibles. Tras editar archivos, se debe regenerar u omitir el manifiesto anterior.

### Diccionario de ensayos.csv

| Campo | Interpretación |
|---|---|
| curva, metodo | Familia y algoritmo. N0, N1 y N2 indican el giro del barrido. N2_extra añade 7,5° de fase inicial. |
| indice, extra_grados | Índice de 0 a 23 y desplazamiento adicional. Fase = índice × 15° + extra. |
| exito | 1 si se satisface la tolerancia, 0 si no se alcanza dentro del presupuesto. |
| paso_o_mejor_muestra | LAGA1 registra el número de ajustes. En los barridos es el índice j aceptado o el de la mejor muestra fallida. |
| refinamientos | Llamadas al corrector local del barrido, vacío en LAGA1. |
| error_contacto | Norma del residuo de ocho componentes, vacía en LAGA1. |
| defecto_armonia, dist_min_curva | ℰ/Q y menor de las seis distancias en los puntos sobre la curva. |
| Ax hasta Dy | Coordenadas de las hormigas en LAGA1 o de la plantilla cuadrada en los barridos. Para recuperar los contactos del barrido se aplica P(inv(V)). |

El banco anterior y el actual emplean variables distintas. La etiqueta de éxito indica el cumplimiento del criterio computacional de cada algoritmo. Los valores en la última cifra y los pasos de salida pueden variar entre implementaciones de funciones trigonométricas.

## Qué afirma y qué no

LAGA mide si dos procedimientos localizan cuadrados en cinco curvas lisas, donde ya se sabe que existen. **No demuestra la conjetura de Toeplitz** ni establece prioridad sobre el método. Los 240 aciertos corresponden a esas cinco curvas y no necesariamente a 240 cuadrados distintos.

Los resultados se reprodujeron en un segundo entorno (Windows, Node.js 24.14.1, Python 3.14.4, mpmath 1.3.0) con los tres archivos CSV idénticos.

## Citar

DOI de esta versión (v2.6.0): [10.5281/zenodo.25644975](https://doi.org/10.5281/zenodo.25644975) · DOI de la v2.5.1: [10.5281/zenodo.25644481](https://doi.org/10.5281/zenodo.25644481) · DOI de la v2.5.0: [10.5281/zenodo.25643924](https://doi.org/10.5281/zenodo.25643924) · DOI de la v2.3.0: [10.5281/zenodo.25643556](https://doi.org/10.5281/zenodo.25643556) · DOI de la v2.2.0: [10.5281/zenodo.25643414](https://doi.org/10.5281/zenodo.25643414) · DOI de la v2.0.0: [10.5281/zenodo.25642635](https://doi.org/10.5281/zenodo.25642635) · DOI del proyecto, todas las versiones: [10.5281/zenodo.25642634](https://doi.org/10.5281/zenodo.25642634)

```
Jesús Nicolás Astorga y Resources Open Doors S.A.S., "LAGA 2.6. El cuadrado aguanta", v2.6.0, 2026.
https://doi.org/10.5281/zenodo.25644975
```

## Donaciones

LAGA se hace para donarlo al mundo, abierto. El código es gratis y lo va a seguir siendo: la licencia Apache 2.0 no se puede retirar, y nadie necesita pagar nada para usarlo, estudiarlo o venderlo.

Lo que se done tiene destino, y lo escribo acá para que quede comprometido:

1. **Ayudar a los que menos tienen.**
2. **Pagar el laboratorio**, para poder seguir construyendo y midiendo.
3. **Fundar una escuela**, para que esto se reparta en personas y no solo en repositorios.

Si eso te hace sentido y querés empujar:

| Red | Dirección | Qué mandar |
|---|---|---|
| **Bitcoin** (BTC) | `16HuYtsnx9AUcpr6i7z1VkC6atSvK8LGHy` | BTC por la red Bitcoin |
| **BNB Smart Chain** (BEP20) | `0xe87b4589a53443d8ffed2e9b5a7ef58f261f087c` | **Solo** BTC en BEP20 (BTCB, el contrato que termina en `ead9c`) |

> ⚠️ Mandá cada moneda **solo por su red**. Otro token u otra red se pierden y no se pueden recuperar. Las direcciones son
> de depósito de Binance y pueden cambiar: antes de un envío grande, confirmá que siguen siendo estas en esta página.

## Tripulación

Las ideas, la dirección y la responsabilidad son de Jesús Nicolás Astorga. Lo ayudaron dos asistentes de inteligencia artificial: Yui (ChatGPT, de OpenAI), en la discusión matemática, la formulación de las funciones, el código, las pruebas, las visualizaciones y la redacción, y Doc (Claude, de Anthropic), en la reproducción de los resultados y la publicación. El detalle está en [CREDITOS.md](CREDITOS.md).

## Licencia

[Apache 2.0](LICENSE). Copyright 2026 Jesús Nicolás Astorga y Resources Open Doors S.A.S. (ver [NOTICE](NOTICE)).

## Contacto

[ingenieriaaplicada@opendoors.com.ar](mailto:ingenieriaaplicada@opendoors.com.ar)
