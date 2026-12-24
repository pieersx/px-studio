# Estándares de código

Reglas que se aplican al **revisar** un cambio. Lo que una máquina puede revisar (lint, tipos, pruebas) vive en `bun lint` (con la config de ESLint), `bun run verificar` y la CI, no aquí: aquí quedan las reglas que piden criterio.

## Vocabulario

- El código, los textos de la interfaz y las pruebas usan los términos de [`GLOSSARY.md`](GLOSSARY.md). Las palabras de cada _Avoid_ no aparecen en nombres de clases, variables ni textos de la demo que toca ese término.
- Un término nuevo del dominio entra al glosario en el mismo cambio que lo usa.

## Decisiones

- El cambio cumple las decisiones vigentes de [`docs/decisiones.md`](docs/decisiones.md). Cuando una decisión reemplaza a otra, el mismo cambio borra lo que dejó la anterior: datos, estilos y dependencias sin uso.

## Commits

- Un cambio que solo da formato (`bun fmt` sobre archivos que no se tocan por otra razón) va en su propio commit y su hash entra en [`.git-blame-ignore-revs`](.git-blame-ignore-revs). Mezclado con un cambio real, el formato esconde el cambio en el diff y en `git blame`.

## Portada de PX Studio

- El estudio es neutro y el color, la letra y las fotos los pone cada Demo (decisión 145). Un Rubro nuevo entra en `src/lib/catalog.ts` con su color, su letra (`src/components/home/letras.ts`) y su aviso; no se inventa un color del estudio para él.
- Lo que devuelve una promesa no se pasa como cuerpo de un `useEffect` (`useEffect(() => escena.mostrar(x))`): React la toma por la limpieza y la página se cae en el siguiente cambio. Va entre llaves.
- Si un cambio altera lo que se ve de una demo, el mismo cambio renueva sus capturas de la portada (`bun run capturas:portada <demo>`, en `public/home/`) y su texto en `src/lib/catalog.ts`. La portada es lo primero que ve un cliente: una captura vieja vende una demo que ya no existe. `next/image` guarda en caché cada imagen optimizada por su nombre: si una captura nueva reemplaza a una ya publicada y la portada sigue mostrando la vieja, publícala con otro nombre.

## Pruebas

- Cada prueba nueva se ve **en rojo** una vez antes de confiar en ella: contra el código sin corregir o con la falla forzada en una copia temporal. Una prueba que nunca falló puede no estar revisando nada.
- La PR dice cómo se vio en rojo cada prueba nueva: contra qué código o con qué falla forzada. Sin eso, el revisor no puede comprobar la regla anterior.
- Las pruebas usan los ayudantes de [`e2e/ayudantes.ts`](e2e/ayudantes.ts) para navegar, pagar y medir lo que se ve en pantalla (`pixelesDe`, `croma`, `luminancia`, `contraste`). `pixelesDe` captura en escala CSS: una captura normal en celular trae varios píxeles por px CSS y la caja medida apunta a otro lugar.
- Un mínimo calibrado contra la pantalla (croma, contraste) deja margen: lo medido en Android queda al menos 15 % por encima. WebKit pinta sombras y degradados un poco distinto y la prueba de iPhone solo corre en la CI: en el #31, Año Nuevo pasó en Android con 0,0353 y falló en iPhone con 0,0345 contra un mínimo de 0,035.
- Una prueba cuyo resultado cambia según el día o la hora (la barbería cierra los domingos) fija la fecha con `page.clock.setFixedTime` y se escribe una vez por cada caso, en vez de depender de cuándo corre la CI. En la PR #37 la reserva de barbería falló en los 3 dispositivos un domingo y estaba en verde el sábado.
- Con `page.clock.install()` el tiempo sigue corriendo después de un `fastForward`: mientras la prueba hace algo lento (pagar en otra pestaña), puede llegar otro temporizador. La prueba busca lo que espera por su marca o su texto, no por su posición en una lista. El reloj falso adelanta los temporizadores de JS, no las transiciones CSS (que corren en tiempo real), y deja a medias las animaciones de Motion: lo que se mide con reloj falso se limita a lo que no anima Motion.
- Cuando una prueba deja algo fuera de la regla que mide (como `data-fuera-44px`), la misma prueba comprueba que la excepción no crece: un conteo exacto de lo que queda fuera.

## Material para Clientes

- Todo documento o pantalla para un Cliente usa la identidad de la landing (`src/app/globals.css`: blanco, tinta y señal; Archivo ancha en títulos y Geist en lo demás). Se compara contra ella antes de darlo por bueno.
- Los PDF se revisan abiertos, página por página, no solo con el comando que los genera.

## Rendimiento de la portada

- Un 3D que se ve al entrar se arma en un worker con `OffscreenCanvas` (`src/components/home/celulares-worker.ts`), no en el hilo de la página: compilar sus materiales la traba varios segundos en un celular. La CI no lo ve porque no tiene tarjeta gráfica y se queda con las imágenes: se mide en una PC con ella, con `bun run lh http://localhost:3000/`.
- Lighthouse da un LCP **simulado** (red lenta calculada) y uno **observado**; lo que ve una persona se parece al observado. Antes de perseguir un LCP alto, mira el observado en el JSON de `bun run lh` y no cambies código por la simulación sola.
- Lo que se pinta primero (portada, flyer, fondo) no usa filtros ni mezclas en el navegador (`blur`, `backdrop-blur`, `mix-blend-*`, `grayscale`, transformaciones 3D fijas). El efecto se prepara en la imagen de antemano, como en `scripts/orbita-flyers.mjs`. En celulares lentos esos filtros retrasan la primera pintura y bajan Lighthouse de 90. Una sombra quieta (`box-shadow`, como la del flyer o el resplandor del #31) sí se permite: no es un filtro y Lighthouse se quedó en 94 con ella.

## Recursos

- Toda foto, fuente o ícono de terceros tiene su fila en [`CREDITOS.md`](CREDITOS.md) con autor, licencia y enlace. Las versiones modificadas se acreditan como derivadas.
