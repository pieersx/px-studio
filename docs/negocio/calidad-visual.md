# Que no parezca hecho por IA: checklist de calidad visual

Lo que delata a una web generada en serie: degradados morados, tarjetas de vidrio en todas partes, emojis como iconos, textos genéricos ("Soluciones innovadoras para tu negocio"), todas las secciones iguales y animaciones que rebotan sin motivo.

## Prohibido (si aparece, se rehace)

- Degradados genéricos (morado-azul) y "manchas" de color difuminadas detrás del hero. Sí se permiten los **gradientes de material del Rubro** (brasa, luz de neón, madera), preparados como imagen (ver «Kit visual»).
- Tarjetas de vidrio (glassmorphism) con un icono arriba y dos líneas de texto.
- La grilla de "3 beneficios" con iconos, y secciones que repiten el mismo molde.
- Hero centrado con titular genérico + subtítulo largo + dos botones.
- Emojis como iconos, ilustraciones 3D de personajes genéricos y fotos de stock de "gente sonriendo con laptop".
- Textos que podrían ser de cualquier negocio ("Soluciones innovadoras", "Lleva tu negocio al siguiente nivel").
- Animaciones en todo: rebotes, parallax en cada sección, contadores que suben sin motivo.

## Obligatorio en la Demo insignia

- **Una idea visual central** por Demo (p. ej. "el flyer cobra vida") y todo responde a ella.
- **Tipografía como imagen**: titulares grandes con un tratamiento propio (recorte, contorno, letras que reaccionan).
- **Grillas asimétricas** y cambios de escala fuertes entre secciones.
- **Microcopy con voz local**, corto y específico: "Quedan 18", "Arma tu box", "Muéstralo en puerta".
- **Detalles de oficio**: estados vacío, cargando, error y agotado diseñados; foco visible; números tabulares en precios.
- **Movimiento con propósito**: cada animación explica algo (llegó, se reservó, se agotó). Exactamente 3 momentos de animación por Demo (tabla de puntaje); lo demás son transiciones cortas que responden a un toque.

## Revisión por pantalla

Antes de dar por terminada una pantalla:

1. ¿Se entiende en 3 segundos qué hacer, con el pulgar, sin leer párrafos?
2. ¿Hay algo de la lista "Prohibido"?
3. Captura en celular junto a otra web del rubro: ¿la nuestra se ve más cuidada y más propia?
4. Con "reducir movimiento" activado, ¿sigue funcionando y se ve bien?
5. Lighthouse móvil ≥ 90 en rendimiento, accesibilidad, buenas prácticas y SEO, y axe sin errores graves.

## Kit visual: lo que hace que se vea innovadora y propia

Lo visual es lo que vende. Todo cabe dentro de las reglas de abajo (Lighthouse ≥ 90, exactamente 3 momentos de animación, 3D con imagen fija de respaldo).

| Elemento | Qué se hace | Límite |
|---|---|---|
| Tipografía | Una display con carácter para titulares, tratada como imagen (gigante, recortada, letras que reaccionan al toque), y una neutra para el texto. Una display distinta por Rubro | Máximo 2 familias, subconjunto latino. La licencia de las de Fontshare se verifica antes de venderlas (ticket #18) |
| Color | Un acento por Cliente, sacado de su producto (brasa y crema, no un rojo cualquiera) | Contraste AA |
| Gradientes | De material del Rubro: brasa, luz de neón, humo, madera. Se preparan como imagen con `scripts/`, no con `blur` ni mezclas en el navegador | Regla de `CODING_STANDARDS.md` sobre lo que se pinta primero |
| Animación | Exactamente 3 momentos con sentido (p. ej. el producto vuela al pedido, el pedido se arma, el estado avanza) | Respeta «reducir movimiento» |
| 3D | Uno por proyecto. CSS 3D con Motion primero; `three` directo, sin React Three Fiber, para una sola escena que lo justifique, como el Plano (decisión 141) | Va después del primer pantallazo, nunca en lo que se pinta primero (`CODING_STANDARDS.md`). ~300 KB de JS como tope, carga al final, imagen fija en celulares lentos o con movimiento reducido (decisión 86) |
| Foto | La del Cliente, con el fondo quitado, grande y a sangre, como cartel | WebP y `sizes` correctos |
| Scroll narrativo | Lenis y GSAP solo en la landing de PX Studio, no en la carta de un Cliente | La carta se usa con el pulgar y tiene que ser rápida |

## Ficha de producto: el piso (no es lo que te diferencia)

Una Ficha de producto es lo que el Usuario final ve de un producto (ver `GLOSSARY.md`). Estas reglas evitan perder puntos; lo que impresiona es el kit visual.

- [ ] **Título `h3`** con el nombre descriptivo del producto, de 2 o más palabras («Combo Brasa 1/4 con papas», no «Combo»).
- [ ] **Foto con `alt`** que nombra el producto.
- [ ] **Precio en soles** con números tabulares; si hay precio anterior, se muestra junto al actual.
- [ ] **Botón de agregar** de 44 px como mínimo y con nombre accesible («Agregar Combo Brasa»).
- [ ] **Solo datos reales:** nada de estrellas, descuentos ni tiempos inventados. Se usan señales que el Cliente sí puede dar: «El más pedido», «Combo», «Listo en 20 min».
- [ ] La jerarquía visual separa nombre, precio y botón sin leer: el precio y el botón destacan; el resto, no.

Las 5 primeras (que suman 6 reglas medibles) las vigila un revisor automático (ticket #19); la última depende del ojo.

## Tabla de puntaje para competir (Demo insignia)

Se mide en un celular de 375 px antes de enseñar la Demo. Órbita tiene que cumplir todas las metas y no perder ninguna fila contra los referentes.

| Criterio | Meta de Órbita | Kza Lounge | Hï Ibiza | fabric | DICE | Joinnus | ValeTodo (Lima) |
|---|---|---|---|---|---|---|---|
| Popups al abrir | Cero | Cero | Aviso de cookies | Newsletter a pantalla completa | Pide bajar la app | Aviso de cookies | Sin medir |
| Flyer visible en el primer pantallazo | Completo | Sí, al 60 % del ancho | No | No | No | Parcial, tapado | No (video «Vive la noche» en portada) |
| Comprar desde la portada | Sí, botón fijo | Sí, botón fijo | No | No | No (app) | No | Botón «Adquiere tus entradas»; el pie dice «Powered by flavioroller.com» (destino sin verificar) |
| Tiempo hasta el QR | < 45 s | Sin medir | Sin medir | Sin medir | Sin medir | Sin medir | Sin medir |
| Toques para comprar | ≤ 3 | Sin medir | Sin medir | Sin medir | Sin medir | Sin medir | Sin medir |
| Momentos de animación con sentido | Exactamente 3 | 2 (titular, noche en scroll) | Sin medir | Sin medir | Sin medir | Sin medir | Sin medir |
| Lighthouse móvil (rendimiento) | ≥ 90 | Sin medir | Sin medir | Sin medir | Sin medir | Sin medir | Sin medir |

Fuente: revisión en el navegador del 18 de diciembre de 2026. Las celdas "Sin medir" se llenan cuando Órbita esté lista para compararse.

## Reglas de este estudio

### Identidad
- [ ] **Un color de acento a la vez**, no cinco: el del Cliente o, en una discoteca, el del Evento elegido (decisión 67). El resto: un fondo y un color de texto con 2–3 tonos.
- [ ] **Tipografía con carácter**: una para títulos (serif, grotesca o display) y una neutra para texto. Cada cliente tiene la suya.
- [ ] Textura o detalle propio (grano, líneas, formas del rubro) en lugar de degradados genéricos.

### Contenido
- [ ] **Textos reales del negocio**: precios en soles, dirección, horarios, nombres de platos y barberos. Nada de "Lorem ipsum" ni "Servicio 1".
- [ ] Titulares que hablan del resultado del cliente final ("Tu silla, sin esperar"), no de la tecnología.
- [ ] Fotos reales del local y los productos. Si no hay, contrata una sesión o usa ilustración; evita fotos de stock obvias.

### Composición
- [ ] Ritmo variado: alterna secciones claras/oscuras, columnas asimétricas y tamaños de texto muy contrastados.
- [ ] Mucho espacio en blanco. Si dudas, quita un elemento.
- [ ] Grid consistente (contenedor de 1280 px, o 1440 px donde una decisión lo diga, márgenes de 20/40 px).

### Movimiento
- [ ] Animaciones **cortas (200–700 ms)** con curva suave (`cubic-bezier(0.16, 1, 0.3, 1)`). Los momentos protagonistas de una página pueden durar hasta ~1 s y usar su propia curva.
- [ ] Animar solo lo que comunica algo: aparece un pedido, avanza un paso, cambia una categoría.
- [ ] Respeta "reducir movimiento" del sistema (`MotionConfig reducedMotion="user"`).

### Uso
- [ ] Primero celular: botones de 44 px mínimo, acción principal al alcance del pulgar. Lo vigila `e2e/botones.spec.ts`; las únicas excepciones son la barra de demo, los links dentro de un párrafo y los Boxes de «Todo el local» (decisión 111).
- [ ] Contraste AA como mínimo. Navegable con teclado.
- [ ] Lighthouse móvil ≥ 90 en rendimiento, accesibilidad, buenas prácticas y SEO (lo revisa la CI, decisión 101).
- [ ] Estados vacíos, de carga y de error diseñados (no solo el caso feliz).

## Librerías de UI y animación (diciembre 2026)

| Uso | Librería | Cuándo |
|---|---|---|
| Base de estilos | **Tailwind CSS v4** | Siempre |
| Componentes accesibles | **shadcn/ui** (Radix / Base UI) | Paneles, formularios, diálogos, tablas |
| Animación de interfaz | **Motion** (`motion/react`) | Transiciones, gestos, layout, scroll |
| Animación de escena | **GSAP** + ScrollTrigger | Landings muy narrativas, líneas de tiempo complejas |
| Scroll suave | **Lenis** | Landings editoriales (no en paneles) |
| Iconos | **Lucide** | Siempre, en lugar de emojis |
| Gráficos del panel | **Recharts** o **Tremor** | Reportes de ventas |
| 3D (opcional) | CSS 3D con Motion; **`three`** directo para una sola escena (decisión 141) | Solo si el cliente lo justifica (discoteca, producto), con tope y respaldo estático (decisión 86) |

> ⚠️ Más librerías no es más calidad. La calidad viene de la tipografía, el espacio y los textos reales.
