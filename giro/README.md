# LAGA · Un cuarto de vuelta cubre el disco

Jesús Nicolás Astorga · Desarrollo y verificación asistidos por Yui (ChatGPT)

Abrí **LAGA-Giro.html** sin conexión. Tocá «Girar desde 0°» y seguí la huella turquesa. El cuadrado dorado conserva su tamaño. A los 90° vuelve a ocupar su posición inicial, pero su huella acumulada cubre el disco entero.

## Proposición y demostración

Sea D el disco cerrado de centro O y radio R > 0. Sea Q el cuadrado relleno con vértices (±R, 0) y (0, ±R) en coordenadas centradas en O. Denotamos por Rθ la rotación de ángulo θ alrededor de O. Para 0 ≤ α ≤ π/2 definimos

S(α) = unión de todos los Rθ(Q) con θ entre 0 y α, incluidos los extremos.

**Resultado.** S(π/2) = D.

1. Cada posición del cuadrado está contenida en D porque sus cuatro vértices pertenecen al disco y el disco es convexo.
2. Tomemos cualquier punto P de D distinto de O. La dirección del rayo OP se escribe como kπ/2 + θ, con k entero y 0 ≤ θ < π/2. Al girar θ, un vértice queda sobre ese rayo a distancia R. El segmento del centro al vértice está en el cuadrado por convexidad y contiene a P. El centro pertenece a todas las posiciones.

Las dos inclusiones prueban la igualdad de conjuntos, incluido el borde. Para un recorrido continuo desde 0 hasta α menor que 90° quedan arcos sin visitar. Por tanto, un cuarto de vuelta es el mínimo para ese tipo de recorrido.

**Si solo se dibujan los lados**, el barrido alcanza la corona cerrada de radios R/√2 y R. En cada dirección la distancia al borde varía continuamente entre esos extremos durante el giro. El relleno es esencial para cubrir el centro.

## Área durante el giro

En cada cuadrante los vértices recorren un arco de amplitud α. En esas direcciones el radio cubierto es R. En el hueco restante de ancho δ = π/2 − α, llamemos x a la distancia angular al extremo más cercano. El alcance máximo es R/(cos x + sen x), por la ecuación del lado del cuadrado en sus propios ejes. La región tiene cuatro sectores iguales. Integrando en coordenadas polares y dividiendo por πR² queda

**A(α) / (πR²) = (2/π) [α + 2t/(1+t)]**, donde t = tan(δ/2).

En efecto, en cada mitad del hueco la sustitución u = tan x convierte la integral de 1/(cos x + sen x)² en la de 1/(1+u)². Entre 0 y t da t/(1+t). En los extremos se recuperan 2/π y 1.

## De los 300 al continuo

La muestra del nivel 6 de LAGA 2.5 aporta 300 orientaciones. Tras centrar los cuadrados e igualar sus radios al vértice, su unión cubre el 99,513554714 % del disco, redondeado. Las filas siguientes agregan orientaciones simuladas en el punto medio del mayor hueco angular, módulo 90°. Esas orientaciones adicionales no se buscaron sobre las curvas originales.

| Orientaciones | Área cubierta |
|---:|---:|
| 300 | 99,513554714 % |
| 600 | 99,853706056 % |
| 3.000 | 99,972790960 % |
| 30.000 | 99,997269275 % |
| Giro continuo de 90° | 100 % exacto |

Cada hueco positivo deja una franja de área positiva descubierta. Una colección finita siempre deja al menos uno. Incluso una colección numerable densa puede cubrir todo el interior y tener área completa sin contener toda la circunferencia, pues solo aporta una cantidad numerable de vértices. El barrido continuo sí alcanza cada punto del borde.

**Alcance.** Esta demostración geométrica trata del movimiento de un cuadrado dado. No prueba la existencia de un cuadrado inscrito en toda curva de Jordan ni establece una nueva ley física. Los fotogramas ilustran el resultado. La igualdad exacta se obtiene mediante la demostración.

## Reproducción y materiales

- Ejecutá `python verificar.py` con Python 3.8 o posterior, sin instalar dependencias. Compara la fórmula con una integración numérica en 100.000 direcciones por cuadrante para cinco giros y reproduce la tabla desde cuadrados.csv. La salida está en comprobacion.txt.
- LAGA-Giro.html calcula el barrido continuo en cada instante con arcos y segmentos. LAGA-300.html permite explorar la muestra finita.
- LEEME.md documenta los datos del [proyecto LAGA](https://github.com/nicoconvoz/LAGA) y los controles originales. El script opcional reproducir.py requiere NumPy y regenera cuadrados.csv en el directorio de ejecución.
