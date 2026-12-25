# LAGA 2.0 · El cuadrado que gira y se contrae

**Jesús Nicolás Astorga** · Mendoza, Argentina · 25 de diciembre de 2026  
Cuaderno de geometría experimental. Versión 2.0. DOI [10.5281/zenodo.25642635](https://doi.org/10.5281/zenodo.25642635). Asistencia de ChatGPT (Yui, OpenAI) en formulación, programación, pruebas y redacción.

## Resumen

¿Es más fácil mover cuatro puntos por un borde hasta que formen un cuadrado, o mover un cuadrado hasta que sus cuatro vértices toquen el borde? Comparamos ambas estrategias en cinco curvas planas. La primera alcanzó la tolerancia en 115 de 120 salidas. Para la segunda, un barrido radial con rotación seguido de ajuste local alcanzó 120 de 120, y otras 120 de 120 con salidas desplazadas. El control sin giro exploratorio alcanzó 108 de 120. En los tres casos de barrido, el ajuste local conserva libertad para rotar.

**Alcance.** LAGA es el nombre provisional de un modelo experimental. No se establece prioridad científica, una nueva ley universal ni una demostración general de la conjetura de Toeplitz. Las cinco curvas son lisas y su existencia de cuadrados ya está cubierta por resultados conocidos. Lo que evaluamos es si estos procedimientos consiguen localizarlos.

## 1. Del acertijo a una condición exacta

Cuatro hormiguitas recorren el borde de un charco. Cada una tiende un hilo a la de enfrente. Queremos hilos iguales, perpendiculares, que se corten por la mitad y tengan longitud positiva.

En el plano, sean A, B, C y D los vértices en sentido antihorario para el cuadrado buscado. El operador J(x,y) = (−y,x) gira un cuarto de vuelta. Definimos

    O = (A+C)/2             u = (A−C)/2
    B* = O + Ju             D* = O − Ju

Si A y C son distintos, basta que B* y D* pertenezcan a la curva. La longitud del lado es |A−C|/√2. La dirección exterior hacia interior obtiene O. La vuelta de interior a exterior predice B* y D*.

Sea Q la suma de los cuadrados de los cuatro lados y S el área **orientada** calculada mediante la fórmula del cordón. La identidad central es

    ℰ = ‖A+C−B−D‖² + ‖(B−D)−J(A−C)‖²
      = Q − 4S
      = 2 (‖B−B*‖² + ‖D−D*‖²).

**Demostración.** Al expandir Q se obtiene ‖A+C−B−D‖² + ‖A−C‖² + ‖B−D‖². El producto escalar (B−D)·J(A−C) vale 2S. Sustituir ambos valores da la primera igualdad. Para la segunda, los dos vectores de la primera línea son, salvo signo, suma y diferencia de los dos errores de predicción. Se aplica la identidad del paralelogramo.

Para Q positivo definimos H = 4S/Q. Así, 1−H = ℰ/Q. La igualdad H = 1 caracteriza exactamente los cuadrados con la orientación elegida. Si se invierte el orden hay que intercambiar B y D. Con área orientada, H puede ser negativo. Si los cuatro puntos coinciden, H queda indefinido. El código evalúa directamente ℰ/Q para evitar la cancelación al restar números muy próximos a uno.

### Una formulación global

Para una curva compacta Γ, sea Mₙ el máximo sobre Γ⁴ de ‖A−C‖² − nℰ. Se permiten repeticiones aquí. El máximo existe y decrece con n. Su límite es la mayor diagonal al cuadrado entre las configuraciones con ℰ = 0, incluyendo la colapsada.

En efecto, el máximo está acotado inferiormente por ese valor. En un maximizador, nℰ no supera el diámetro de Γ al cuadrado, pues la configuración colapsada da cero. Una subsucesión de maximizadores converge por compacidad y su límite tiene ℰ = 0. Como Mₙ no excede la diagonal al cuadrado del respectivo maximizador, se obtiene la cota inversa. Probar que el límite es positivo para toda curva de Jordan sigue siendo el obstáculo.

## 2. El recorrido por la esfera y el hiperespacio

Estas construcciones explican el origen de la estrategia. Son ejemplos diseñados con simetrías. Una deformación arbitraria del plano hacia una esfera puede arruinar los ángulos rectos y las longitudes al volver.

**Página 01.** Escribimos P(t,h) = R(cos t cos h, sen t cos h, sen h). En la curva inicial h(t) = 0,48 + cos(2t)[0,43 + 0,18 sen(3t+0,3) + 0,09 cos(5t+0,6)], los parámetros π/4 + kπ/2 anulan el factor cos(2t). Los cuatro puntos tienen altura común y el lado vale √2 R cos(0,48). La animación modifica una fase dentro del corchete sin perder esos puntos. Girar juntos esfera y cuadrado conserva los contactos.

**Página 02.** Si h(t+π/2) = h(t) y |h| < π/2, cada grupo de cuatro longitudes a intervalos de 90° produce un cuadrado. Con h(t) = A sen(4t+φ) el lado varía entre √2 R cos A y √2 R. Para A fijo menor que π/2 hay un mínimo positivo. Para aproximarse arbitrariamente a cero se necesitan amplitudes cada vez más próximas a π/2.

**Página 03.** Un cubo inscrito necesita dos cuadrados alineados en z = ±R/√3. La distancia entre planos coincide con el lado 2R/√3. La animación emplea curvas reflejadas de latitud ±(π/2) sen ψ(t), con ψ(t+π/2) = ψ(t)+2π. Una bisección busca la latitud arcsen(1/√3). La fase del programa es estrictamente creciente porque su derivada es como mínimo 4(1−0,55−0,34) > 0. Las curvas pueden cruzarse y repetir los polos. Cada capa usa un radio propio.

**Página 04.** En cuatro dimensiones se parte de los 16 puntos (±1,±1,±1,±1)/2 de la esfera unitaria. Las cuatro curvas tienen forma (cos a, sen a, cos b, sen b)/√2 con a = t+φ y b = a+kπ/2+δ(t), k = 0,1,2,3. La perturbación δ contiene el factor sen(4(t−π/4)), que se anula en t = π/4+jπ/2. Allí recuperamos los 16 vértices rotados. Las rotaciones ortogonales conservan la figura en 4D. La proyección en pantalla altera las medidas visibles. En dimensión n, las coordenadas ±R/√n dan 2ⁿ vértices y arista 2R/√n.

## 3. Las cinco curvas del banco

Los ángulos se expresan en radianes y las unidades son adimensionales. Escribimos e(t) = (cos t, sen t).

| Curva | Parametrización P(t) |
|---|---|
| Irregular | r₁(t)e(t), con rₘ definido debajo |
| Elipse | (1,36 cos t, 0,68 sen t) |
| Deformada | (cos t, sen t + 0,61 cos 2t) |
| Circular | e(t) |
| Flor | (1 + 0,44 cos 5t)e(t) |

    rₘ(t) = 1 + 0,22 cos(2t+0,3)
          + m [0,14 sen(3t−0,4) + 0,10 cos(5t+0,6)].

Para 0 ≤ m ≤ 1, rₘ ≥ 0,54. La flor tiene radio mínimo 0,56. La deformada es la imagen de una circunferencia bajo la transformación invertible (x,y) ↦ (x,y+0,61(2x²−1)). Estas propiedades permiten construir referencias explícitas sobre cada borde.

## 4. Página 05 · La búsqueda bidireccional

Elegimos A = P(a) y C = P(b) en la curva irregular. Para un punto no nulo X definimos f(X) = ‖X‖−rₘ(arg X). Se buscan ceros simultáneos de F(a,b) = (f(B*), f(D*)). Usamos Newton amortiguado con diferencias hacia adelante de 10⁻⁶, incrementos limitados inicialmente a 0,6 radianes por componente y reducción por mitades hasta disminuir el error. Límite de 22 ajustes y lado superior a 0,2 en los pasos aceptados.

Desde (0,15; 3,43), los 101 valores m = 0; 0,01; …; 1 alcanzaron error inferior a 10⁻⁹. Para m = 1, el error pasó de 0,526199 a 2,22 × 10⁻¹⁶ en seis correcciones. El lado aproximado fue 1,410786930875. Los CSV incluyen la familia y la traza de este caso.

### Existencia local por aritmética de intervalos

Para m = 1 consideramos el rectángulo de centro (0,779296; 3,758246) y semiancho h = 10⁻⁴ en cada eje. En el centro, ambos errores absolutos son menores que 5 × 10⁻⁷. El programa de intervalos obtiene las siguientes inclusiones sobre todo el rectángulo.

| Componente | Derivada en a | Derivada en b |
|---|---|---|
| f(B*) | [−0,295; −0,289] | [−1,007; −1,002] |
| f(D*) | [−0,506; −0,501] | [0,348; 0,354] |

Para f(B*) en las caras de b constante, domina el cambio en b. El margen de signo es al menos (1,002−0,295)h − 5 × 10⁻⁷ > 0. Para f(D*) en las caras de a constante, el margen es al menos (0,501−0,354)h − 5 × 10⁻⁷ > 0. En ambos casos el signo es positivo en la cara inferior y negativo en la superior del eje correspondiente.

Aplicando Poincaré–Miranda a (f(D*), f(B*)) se obtiene una raíz. El script verifica además que la separación horizontal entre A y C supera una unidad y que los puntos evaluados evitan el origen y el corte angular. La raíz corresponde a un cuadrado de lado positivo. Es un argumento asistido por cálculo de intervalos para este rectángulo y esta curva, condicionado a la corrección de la implementación aritmética. No es una prueba formal verificada por un asistente de teoremas.

## 5. Página 06 · LAGA 1.0, las hormiguitas

Cada tᵢ determina un punto P(tᵢ) en el borde. La energía utiliza las seis distancias dᵢⱼ entre los cuatro puntos distintos.

    W = Σᵢ<ⱼ (dᵢⱼ + ℓ²/dᵢⱼ)
    U = (1−H) W
    dtᵢ/dτ = −∂U/∂tᵢ

La contribución de cada par, positiva hacia el otro punto, es (1−H)(1−ℓ²/d²). El gradiente completo incluye también W∇H en la fuerza y la restricción de movimiento al borde. En un cuadrado positivo, 1−H y su gradiente se anulan. Para una curva diferenciable y puntos distintos, la regla de la cadena da

    dU/dτ = −Σᵢ (∂U/∂tᵢ)² ≤ 0.

La monotonía no excluye mínimos locales imperfectos. El término ℓ²/d no basta por sí solo para probar que el producto diverge si 1−H también tiende a cero.

**Implementación.** Se fija ℓ = 0,85. Se estima el gradiente mediante diferencias centrales de paso 10⁻⁶. El paso inicial es el menor de 0,25 y 0,18/‖∇U‖. Se reduce por mitades con criterio de descenso suficiente de coeficiente 0,15 y se exige separación angular cíclica mayor que 10⁻⁷. El límite es 1.500 iteraciones. El éxito requiere ℰ/Q ≤ 10⁻¹⁶. Esa tolerancia se aplica a un defecto cuadrático, no a la distancia lineal entre vértices. En la flor fallaron los índices 4, 9, 14, 19 y 21, numerados desde cero.

## 6. Página 07 · LAGA 2.0, contracción rotatoria

La segunda estrategia cambia las variables. En lugar de deformar un cuadrilátero sobre la curva, se conserva un cuadrado de centro O, radio r y ángulo θ. En general sus cuatro vértices están fuera del borde durante la búsqueda.

    Vₖ = O + r e(θ + kπ/2),   k = 0,1,2,3
    r(t) = 1,65 − 1,45t
    θ(t) = θ₀ + 2πNt,          t = j/64, j = 1,…,64

El centro inicial es el promedio de los cuatro puntos de salida. Para estimar θ₀ se deshacen los giros kπ/2 de esos puntos y se toma el argumento de su promedio. El centro permanece fijo en el barrido. El radio explorado desciende hasta 0,20. N indica las vueltas disponibles si se agotan las muestras. Las salidas exitosas se detienen antes.

**Contacto.** Para cada vértice V se toma como referencia P(inv(V)). En la irregular, la circular y la flor se usa el ángulo polar. En la elipse se deshace antes el escalado. En la deformada se resta 0,61(2x²−1) a la coordenada vertical. El residuo apila las cuatro diferencias vectoriales V−P(inv(V)). Se mide su norma euclídea en ocho componentes. Esta referencia no siempre es el punto más cercano. Que el residuo se anule implica contacto.

**Corrección local.** Si el residuo no supera 0,85 se prueban hasta 32 pasos de mínimos cuadrados amortiguados sobre centro, radio y ángulo. Con jacobiano K por diferencias hacia adelante de paso 10⁻⁶, se resuelve (KᵀK+μI)Δ = −Kᵀresiduo. Se inicia μ en 10⁻⁴. Al mejorar se divide por tres hasta un piso de 10⁻⁹. En caso contrario se multiplica por diez. Se rechazan radios ≤ 0,12. Si el intento falla se retoma el barrido. El ajuste puede girar incluso en N = 0, aumentar el radio y trasladar el centro.

**Criterio de éxito.** Se exige residuo menor que 10⁻¹⁰ y ℰ/Q ≤ 10⁻¹⁶ en los cuatro puntos de referencia de la curva. El cuadrado ideal tiene armonía unitaria por construcción. La segunda verificación se aplica a sus referencias, no al cuadrado ideal.

## 7. Pruebas, controles y resultados

En cada curva se parte de los parámetros (0,15; 1,21; 3,43; 5,24) más un desplazamiento común de 2πi/24, con i de 0 a 23. La columna extra suma 7,5° a cada desplazamiento. Son ensayos deterministas en las mismas cinco curvas. Las posiciones desplazadas se evaluaron después de explorar parámetros. No constituyen un conjunto independiente de nuevas curvas.

| Curva | LAGA 1 | N = 0 | N = 1 | N = 2 | N = 2 extra |
|---|---:|---:|---:|---:|---:|
| Irregular | 24 | 24 | 24 | 24 | 24 |
| Elipse | 24 | 24 | 24 | 24 | 24 |
| Deformada | 24 | 13 | 22 | 24 | 24 |
| Circular | 24 | 24 | 24 | 24 | 24 |
| Flor | 19 | 23 | 24 | 24 | 24 |
| **Total sobre 120** | **115** | **108** | **118** | **120** | **120** |

**Lectura.** Entre N = 0 y N = 2 se recuperaron once salidas de la deformada y una de la flor. En los dos grupos N = 2, el máximo residuo aceptado fue 9,862 × 10⁻¹¹ por redondeo hacia arriba. Los grupos terminaron a más tardar en las muestras 24 y 23 de 64. Hubo 121 y 120 llamadas al refinador, respectivamente. Estos 240 aciertos no representan 240 cuadrados necesariamente distintos.

LAGA 1 y LAGA 2 difieren en sus variables, objetivos y actualizaciones. Solo la comparación interna N = 0, 1 y 2 mantiene fijo el resto del procedimiento. Tampoco hay evidencia de que incrementar N siempre mejore la búsqueda. Un cuadrado sin etiquetas se repite cada cuarto de vuelta. Cambiar N altera qué orientaciones se prueban a cada radio.

## 8. Qué conviene comprobar después

1. Separar ajuste y evaluación con curvas nuevas, parámetros fijados de antemano y más de una escala física.
2. Ensayar polígonos, bordes con entrantes y familias sin inversa angular cómoda. Registrar también los fallos y el costo en evaluaciones.
3. Variar el piso de radio. Una configuración con radio inferior a 0,12 queda excluida del refinamiento actual.
4. Verificar cada raíz local con intervalos y comparar contra otros buscadores antes de afirmar ventajas generales.

## 9. Reproducción y bibliografía

El repositorio incluye el motor JavaScript, los controles de las siete páginas, un programa de intervalos y los registros sin filtrar. Las instrucciones y el diccionario de datos están en README.md. Entorno de referencia: Node.js 24.24.0, Python 3.12 y mpmath 1.3.0.

- Terence Tao, [An integration approach to the Toeplitz square peg problem](https://arxiv.org/abs/1611.07441), 2017. Discute las dificultades de los cuadrados arbitrariamente pequeños.
- [On the square peg problem](https://arxiv.org/abs/2203.02613), arXiv 2203.02613. Resultado parcial de estabilidad para curvas próximas a curvas regulares.
- Eric W. Weisstein, [Square Inscribing](https://mathworld.wolfram.com/SquareInscribing.html), MathWorld. Enunciado y antecedentes de los casos lisos y convexos.

Los nombres «murciélago» y «LAGA» describen el recorrido creativo del proyecto. La revisión bibliográfica es inicial. Las identidades geométricas, la aritmética de intervalos y los métodos de optimización se emplean como herramientas conocidas.
