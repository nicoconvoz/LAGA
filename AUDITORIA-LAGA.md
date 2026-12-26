# LAGA 2.5 · Auditoría de las curvas y sus certificados

25 de diciembre de 2026 · Para Jesús Nicolás Astorga y el Doc. Revisión computacional asistida por Yui (ChatGPT, OpenAI). Fuente [nicoconvoz/LAGA](https://github.com/nicoconvoz/LAGA). Archivos identificados por contenido en auditoria/origen.sha256. Se revisó una copia local sin cambiar el repositorio.

## Dictamen

**Reproducido.** El programa publicado encuentra un cuadrado numérico en cada una de las 4.000 curvas del banco. Falla en 13 de 24.000 salidas. Un segundo programa escrito para esta revisión, con aritmética entera y sin llamar al buscador ni al verificador JavaScript, confirma un giro no nulo y una cota positiva de lado en cada una de las 300 cajas del experimento de arrugas. Es una comprobación computacional de estas familias bajo su regla de continuación. No certifica toda curva de Jordan ni establece prioridad científica.

**Corrección recomendada.** El medidor original puede no terminar cuando se traslada una curva lejos del origen. El parche adjunto corrige el ejemplo y conserva los indicadores de éxito de las 28.800 filas. Debe revisarse antes de incorporarlo. El visor muestra la versión original.

## 1. Qué se reprodujo

Se ejecutaron Node.js 24.24.0 y Python 3.12.16. Se regeneraron arrugas.csv (2.100 filas), cajas.jsonl (300 recetas), intervalos_arrugas.csv (300 filas) y nuevas25.csv (28.800 filas). Los cuatro archivos coincidieron byte por byte con las copias del repositorio. Los registros de consola y CSV se conservan en auditoria/.

| Familia | Con 64 paradas | Con refinamiento | Curvas con algún éxito |
|---|---:|---:|---:|
| Suave | 5.991 | 6.000 | 1.000 |
| Puntas | 5.977 | 5.995 | 1.000 |
| Entrante | 5.995 | 5.999 | 1.000 |
| Quebrada | 5.976 | 5.993 | 1.000 |
| Total | 23.939 | 23.987 | 4.000 |

Las seis salidas de cada curva comparten geometría. No son ensayos independientes. Las 4.800 filas adicionales cubren 100 curvas de cada familia y dos factores, 0,1 y 10. Coincidió la clasificación éxito/fallo en todos los pares comparados. Esto no significa que toda escala o toda traslación sea segura. Tampoco extrapolaría una probabilidad de fallo universal a partir de esta batería determinista.

Se recuperó un testigo por curva y se recompararon sus cuatro lados y dos diagonales. El máximo desvío de longitud normalizada respecto de 1 y √2 fue 3,98 × 10⁻¹¹, redondeado hacia arriba. La búsqueda usa el motor del proyecto. Este control geométrico adicional no es una prueba exacta de pertenencia a una curva continua.

**Salidas fallidas**, con identificadores desde cero. Puntas 1/8, 242/12, 288/0, 307/16 y 841/12. Entrante 640/20. Quebradas 522/12, 522/20, 538/20, 743/16, 776/8, 776/16 y 941/0. La notación es curva/salida. Son 11 curvas distintas. Por ejemplo, la 522 conserva cuatro salidas exitosas.

## 2. Garantía del límite

| Ángulo | Cajas confirmadas | Mínimo publicado, truncado a 6 decimales | Mínimo del segundo control |
|---|---:|---:|---:|
| 20° | 100/100 | 0,242091 | 0,242742 |
| 40° | 100/100 | 0,305737 | 0,306691 |
| 58° | 100/100 | 0,435290 | 0,437359 |

Las unidades son lados divididos por R, distancia máxima desde el promedio de los vértices del polígono inicial a dichos vértices. Los 300 giros coinciden incluso en orientación, 162 negativos y 138 positivos. En cada fila la nueva cota es mayor que la publicada. La mejora mínima observada es superior a 0,000308 R. Es una cota inferior de existencia, no una estimación del cuadrado máximo. En particular, al publicar desigualdades conviene truncar hacia abajo. El redondeo a 0,306 del mínimo original de 40° no sería por sí solo una cota conservadora.

El verificador publicado superó sus pruebas de 120.000 operaciones y 450 controles de distancia y signo. De 1.200 cajas aleatorias aceptó 152 y rechazó 1.048. Rechazar una caja significa que ese procedimiento no certificó la propiedad. La prueba de continuaciones dio 105/105 en 35 bases con tres extensiones cada una. Otras 10 de las 45 bases no generaron caja en nivel 4. La prueba comprueba tolerancias de geometría finita, con error máximo de 1,05 tramos. No sustituye el argumento del límite.

### Por qué funciona el segundo control

El archivo entero.py comparte las recetas y el argumento topológico con el original. Cambia tanto la aritmética como el recorrido. Toma los decimales del JSON como racionales al redondear la base. La precisión de la rejilla cubre también la lectura habitual en doble precisión de estas coordenadas. No llama a intervalos.js.

1. **Regla geométrica.** Para un tramo AB, se ponen puntos a fracción S = 1/(2(1+cos α)) desde cada extremo y el pico a mitad de camino, desplazado en perpendicular ±H veces la longitud, con H = tan(α/2)/2. Cada hijo mide S veces el padre. En coordenadas de un tramo unitario horizontal, el rombo del padre viene dado por |y| ≤ 2H min(x,1−x). Al sustituir los vértices de los cuatro rombos hijos en esta desigualdad se usa S = 1/4 + H² y S < 1/3. Los hijos ocupan las franjas consecutivas de x delimitadas por 0, S, 1/2, 1−S y 1. Para los tres ángulos, los rombos hijos consecutivos solo se tocan en su extremo común. La reflexión cubre las dos elecciones de signo. En la base se comprueba separación de rombos no adyacentes por proyecciones enteras y apertura angular de los adyacentes. Las comprobaciones se hacen sobre las 300 bases, sin inferirlas de las semillas.
2. **Redondeo.** Se acotan π mediante Machin y seno y coseno mediante series alternantes racionales. Se encierran S y H entre dos múltiplos consecutivos de 10⁻¹⁶. En unidades de rejilla Q = 10¹¹, la base tiene error por coordenada ≤ 1. Las interpolaciones son convexas y la altura aporta a lo sumo 2H veces el error anterior. Con diferencias de coordenadas menores que 5Q, el error de coeficiente es inferior a 0,00005 unidades. Los truncamientos suman menos de dos unidades. Para una cota e ≥ 1 basta e siguiente = 2e + 2. A los seis niveles resulta e ≤ 190. En distancia euclídea se reservan 300 unidades. Se comprueba que R usado como divisor se acote por arriba mediante una cota entera para el radio base.
3. **Recorrido completo.** Se inspeccionan los 76.416 intervalos elementales de los bordes de las cajas. En cada paso se mueve A o C. Su arco futuro permanece dentro de un disco de radio L/2 alrededor del punto medio de la cuerda, con L una cota superior de la mayor longitud de tramo del nivel 6. Al construir B y D a partir de la media diagonal, la variación de cada uno es a lo sumo L/(2√2), inferior a 0,354 L. A esto se suma H L por las arrugas pendientes y una reserva de 4 × 300 + 8 unidades de rejilla para los extremos, las operaciones de punto medio y el polígono redondeado. La prueba usa desigualdades estrictas de distancia punto-segmento, con productos cruzados y enteros sin límite fijo de bits.
4. **Signos y vueltas.** Si el disco de seguridad de B o D evita la poligonal, el signo se determina mediante un rayo horizontal y paridad. La deformación de la poligonal hacia el límite queda dentro de los rombos y no cambia ese signo. Se guarda el semiplano protegido en cada paso. Dos semiplanos consecutivos comparten la imagen del extremo común y no pueden ser opuestos. Se puede sustituir cada arco por un camino hacia la dirección cardinal de su semiplano, sin cruzar el origen por convexidad. En cada transición se conectan las dos direcciones por el cuarto de vuelta corto, o se mantiene la misma dirección. La suma da el grado del borde. Si el mapa continuo de las dos distancias con signo no tuviera un cero dentro, el borde tendría grado cero. La contradicción asegura el contacto simultáneo.
5. **Tamaño.** Cada arco se contiene en una bola centrada en un vértice central. El radio se acota con las distancias a los puntos medios de sus tramos más L/2 y reserva de redondeo. La distancia entre centros menos ambos radios es una cota positiva de la diagonal. Se multiplica por 0,70710678 < 1/√2 y se divide por la cota superior de R, truncando a millonésimas. Esta es la diferencia que permite una cota más ajustada.

La comprobación depende del código y de este argumento geométrico. No se ha formalizado en un asistente de pruebas. La visualización dibuja los mayores cuadrados hallados en las poligonales finitas. El certificado puede corresponder a otro cuadrado y no exige que los siete dibujos representen el mismo testigo.

## 3. Bloqueo y parche opcional

Caso mínimo reproducido en src/laga25.js, función medir. Se toma P(t) = (20000 + cos t, sen t) y se mide el propio vértice (20001,0). En el origen la consulta devuelve cero. Tras la traslación, el programa original supera el tiempo máximo. Hay 720 cuerdas de longitud aproximada 0,00873. El umbral corto resulta 0,020001 por depender de la coordenada máxima absoluta. Las 720 cuerdas cumplen la condición y el índice avanza indefinidamente módulo 720. El bloqueo comprobado corresponde a la consulta directa del medidor. No se afirma que todas las búsquedas sobre esa circunferencia se bloqueen.

El parche usa una escala medida desde la primera muestra, comprueba que sea finita y positiva y limita a n los pasos de búsqueda de segmentos vecinos. Se probó en una copia. Las dos consultas devuelven cero. Las 28.800 clasificaciones de éxito o fallo permanecieron iguales. Cambiaron 12.429 filas en alguna columna, 12.428 valores de lado relativo, 3 niveles de parada, 281 conteos de ajustes a 64 y 283 conteos de ajustes totales. Los dos CSV se conservan para comparación. El cambio merece versión propia. No reemplazar los datos históricos.

La prueba de distancia en 400 polígonos conservó cero errores de signo en 120.000 puntos. El error máximo informado quedó en 1,7 × 10⁻⁴. La mediana por caso pasó de 2,1 × 10⁻⁶ a 2,9 × 10⁻⁶. La corrección persigue terminación y una escala local, sin prometer mejoras de precisión en todas las mediciones. La discretización por muestras puede omitir rasgos estrechos. Subsiste la pérdida de precisión por traslaciones extremas.

## 4. Para el Doc

- Copiar auditoria-laga.html a la raíz de LAGA junto a index.html. Enlazar con `<a href="auditoria-laga.html">Explorar los certificados y las salidas</a>`. Funciona sin conexión. La representación de signos es discreta, no es una gráfica de distancias reales.
- En el paquete, ejecutar `python auditoria/entero.py auditoria/cajas.jsonl control.csv` sin optimización y comparar con auditoria/entero.csv. Cada dígito de semiplanos vale 0 para B exterior, 1 para D exterior, 2 para B interior y 3 para D interior.
- Para probar la interfaz por cálculo ejecutar `node auditoria/prueba.cjs auditoria-laga.html`. Se ensayaron los siete niveles, la selección de familias, las once curvas con fallos, las 300 sucesiones de signos y las 4.000 entradas. Se inspeccionaron dos vistas SVG renderizadas. Queda la revisión visual del sitio completo en navegador de escritorio y móvil.
- En una copia de LAGA con la carpeta auditoria/ añadida, comprobar la procedencia con `sha256sum -c auditoria/origen.sha256`. Si difiere, revisar la versión antes de comparar. El original queda en [GitHub](https://github.com/nicoconvoz/LAGA). El ZIP incluye la evidencia y el control independiente. Para repetir los programas del autor se necesita su repositorio.

```sh
node src/arrugas.js reproduccion
node src/intervalos.js datos/cajas.jsonl reproduccion
node src/probar_intervalos.js
node src/probar_garantia.js
node src/probar25.js
node src/nuevas22.js reproduccion 25
node auditoria/traslacion.cjs
```

El último comando debe salir con error de tiempo en la versión original. En una rama de prueba, si se desea evaluar el parche, ejecutar por separado:

```sh
git apply --check auditoria/traslacion.patch
git apply auditoria/traslacion.patch
node auditoria/traslacion.cjs
node src/probar25.js
node src/nuevas22.js control-parche 25
```

Como material auxiliar se adjuntan testigos.js para ejecutar desde src/ en una copia original y testigos-arrugas.diff para consultar la instrumentación de captura. Esa instrumentación escribe en una carpeta visual/ previamente creada. No forma parte del parche recomendado.

## 5. Créditos

Jesús Nicolás Astorga, idea y dirección de LAGA. Doc (Claude, Anthropic) y Yui (ChatGPT, OpenAI), asistencia según la [documentación original](https://github.com/nicoconvoz/LAGA/blob/main/ARRUGAS.md). Revisión, verificador adicional y visualización preparados con Yui. Datos y generadores adaptados de LAGA, Jesús Nicolás Astorga y Resources Open Doors S.A.S. Se incluye Apache 2.0 en auditoria/LICENSE. No se realizó publicación ni modificación remota.
