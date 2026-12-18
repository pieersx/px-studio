# Decisiones (diciembre 2026)

| # | Decisión | Elegido |
|---|---|---|
| 1 | Mercado | Clientes locales en Lima (soles) primero; portafolio preparado para clientes en USD más adelante |
| 2 | Stack | Next.js + TypeScript + Tailwind + shadcn/ui + Motion; Supabase para datos; Vercel para publicar |
| 3 | Oferta | Paquetes Básico / Pro / Premium; el catálogo empieza con landing + función clave por rubro |
| 4 | Rubros iniciales | Brostería, barbería, discoteca |
| 5 | Dónde vive | GitHub `pieersx` (portafolio público, clientes privados) + Vercel; la PC solo para desarrollar |
| 6 | Marca | Estudio "PX Studio" con Piers visible detrás |
| 7 | Tarjeta | Web `/card` con QR y vCard; tarjeta NFC física opcional que abra esa página |
| 8 | Gestión | Notion (negocio y portal del cliente) + GitHub Projects (tareas de código); Linear solo con 3+ proyectos |

## Pendiente de ti

- [ ] Número de WhatsApp, correo con dominio, enlace de Cal.com e Instagram en `src/lib/site.ts`
- [ ] Comprar dominio (ej. `pxstudio.pe`) y conectarlo en Vercel
- [ ] Publicar el repo en GitHub y desplegar en Vercel
- [ ] Pedir permiso al dueño de la discoteca (caso en curso) para nombrarlo en el portafolio
- [ ] Crear el espacio de Notion con la estructura de `docs/negocio/herramientas.md`

## Ronda 2 (grill-with-docs)

| # | Decisión | Elegido |
|---|---|---|
| 9 | Vocabulario | **Cliente** = negocio que paga; **Usuario final** = quien usa su web (ver `GLOSSARY.md`). En textos comerciales dirigidos al dueño se dice "tus clientes" |
| 10 | Fases | Las mismas 6 en web, Propuesta y Portal: Contacto, Propuesta, Diseño, Desarrollo, Lanzamiento, Soporte |
| 11 | De Demo a Cliente | Copiar la Demo a un repo privado por Cliente. Replantear (y escribir un ADR) al llegar a 5+ Clientes del mismo Rubro |
| 12 | Repositorio | `pieersx/px-studio` público; proyectos de Clientes privados (ADR 0002) |
| 13 | Caso Kza | Pedir permiso al dueño al publicar; hasta entonces, "Discoteca en Lima" |
| 14 | Dominio | `pxstudio.pe` si está libre (verificar en punto.pe). `pxstudio.com` ya está registrado por otro: para USD, evaluar `pxstudio.dev` u otro nombre |
| 15 | Prospección | Google Maps + mensaje con la Demo del Rubro + visita presencial con la Tarjeta. Plataformas freelance, después. Guía en `docs/negocio/prospeccion.md` |

## Ronda 3: rediseño visual (grill-with-docs)

| # | Decisión | Elegido |
|---|---|---|
| 16 | Imágenes | Fotos de stock reales (Unsplash/Pexels, licencia comercial libre) + Flyers diseñados en código; IA solo como último recurso. Con Clientes reales, sus propias fotos |
| 17 | Landing | Mostrar en lugar de explicar: hero con 3 celulares con las Demos en movimiento, Catálogo con capturas grandes, Paquetes en una franja y Contacto. ~60% menos texto |
| 18 | Datos de las Demos | Sin base de datos: el ciclo completo se simula en el navegador y la Vista del dueño recibe en vivo lo que hace el Usuario final. La base de datos real va en el kit para Clientes |
| 19 | Discoteca | Flyer grande, Cupos que bajan, precio por etapas, combos de Box y pago en 2 toques. En Clientes reales, los Cupos siempre verdaderos |
| 20 | Barbería | Cortes: taper fade (el más pedido), low, mid y burst fade, french crop, mullet moderno, buzz cut, diseño/freestyle y perfilado de barba |
| 21 | Calidad | Playwright (E2E) + axe (accesibilidad) + Lighthouse en cada push. Meta: 0 errores graves de accesibilidad y Lighthouse móvil ≥ 90. Auditoría antes de rediseñar |
| 22 | Orden | Primero las 3 Demos, después la landing |

## Ronda 4: sistema real (grill-with-docs)

| # | Decisión | Elegido |
|---|---|---|
| 23 | Pago en las Demos | Simulado con la experiencia de una pasarela real (Yape con código, tarjeta), etiquetado "pago de prueba" |
| 24 | Pasarela en Clientes | Ver ADR 0003: Mercado Pago sin RUC, Culqi con RUC, Izipay si pide Plin; confirmación siempre por webhook |
| 25 | WhatsApp | Pro: enlaces `wa.me`. Premium: WhatsApp Cloud API con plantillas utility, costo en el Mantenimiento. Correos con Resend |
| 26 | Kit base | Se extrae del primer Cliente que pague; mientras tanto, `docs/arquitectura-referencia.md` |
| 27 | Imágenes | Fotos con licencia libre para uso comercial, descargadas a `public/demos/` con autor y licencia en `CREDITOS.md` |
| 28 | IA de respaldo | Máximo 3–4 imágenes con Figma AI, solo si no hay alternativa en stock |
| 29 | Facturación SUNAT | Fuera de las Demos; agregado del Paquete Premium con un proveedor autorizado elegido con el contador del Cliente |

## Ronda 5: Demo insignia (grill-with-docs)

| # | Decisión | Elegido |
|---|---|---|
| 30 | Rendimiento | Primero subir Lighthouse móvil a ≥ 90 en todo el sitio; luego 90 en rendimiento y accesibilidad bloquea el CI |
| 31 | Demo insignia | Discoteca. Lo aprendido se lleva después a brostería y barbería |
| 32 | Proceso de diseño | 2 Direcciones visuales como prototipos en `/lab` (A "Flyer vivo", B "Editorial nocturno"); se elige una y recién se construye |
| 33 | Herramientas | Motion, GSAP (ScrollTrigger, SplitText), Lenis, View Transitions, CSS moderno; 3D (React Three Fiber) solo en la Entrada y cargado al final |
| 34 | Anti-"hecho por IA" | Checklist en `docs/negocio/calidad-visual.md`, revisada en cada pantalla |
| 35 | Imágenes de la discoteca | Diseño guiado por tipografía, luz y color generados en código, con 2–3 fotos buenas; fotos reales de Kza cuando dé permiso |
| 36 | Interacciones clave | Plano interactivo de Boxes, Entrada como objeto 3D que se rompe al pagar, compra en 2 toques en hoja inferior |
| 37 | Vocabulario | Entrada es lo que se vende; Pase es el comprobante con QR que se muestra en la puerta |
| 38 | Marca de la Demo insignia | Órbita · Noche Neón (Barranco), ficticia |
| 39 | Plano | 12 Boxes en 3 zonas: Pista (6 Silver), Mezzanine VIP (4 Gold), Terraza (2 Black); zoom por zona en celular; ocupados en vivo |
| 40 | Vista del dueño | Rediseñada al mismo nivel, más Modo puerta (cámara o código a mano), después del flujo de compra |
| 41 | Tipografías | Solo gratuitas con licencia comercial (Google Fonts, Fontshare), alojadas con `next/font/local` |
| 42 | Tema e idioma | Solo modo oscuro y español de Perú |
| 43 | Sonido | Ninguno |
| 44 | Aprobación | Rama `demo-insignia` + PR con vista previa de Vercel; producción cambia solo con aprobación de Piers |
| 45 | Orden | Lighthouse 90 → checklist anti-IA → 2 Direcciones en `/lab` (pausa para elegir) → discoteca completa → Vista del dueño + Modo puerta → pruebas con 90 obligatorio |


## Ronda 6: competir en UI/UX (grill-with-docs)

Comparación del 18 de diciembre de 2026: la web de Kza Lounge (repo `kza-disco-lounge`) le gana en UX a las 2 Direcciones del `/lab` y a Hï Ibiza, fabric, DICE y Joinnus en lo principal (sacar la Entrada desde la portada). Lo que falta en todos es la emoción visual del flyer y del Plano.

| # | Decisión | Elegido |
|---|---|---|
| 46 | Base de la Demo insignia | Los flujos probados de Kza: elegir la noche, flyer, cupos en vivo, botón fijo, Plano y compra en 2 pasos. Las Direcciones solo aportan la capa visual |
| 47 | Marca | Órbita sigue ficticia. Kza entra al portafolio como caso real solo con permiso del dueño (reemplaza en parte la 38: no cambia la marca, cambia la base) |
| 48 | Dirección visual | Mezcla: A "Flyer vivo" en flyer y portada (tintas desfasadas, letras que reaccionan, talón que se rompe al pagar); B solo en la sección de la noche (foto que se abre al bajar); estructura de Kza en lo demás (cierra la 32) |
| 49 | Flyers | 4 flyers de Órbita hechos en código, estilo cartel chicha: esta noche y 3 fechas siguientes, con line-up y animación al entrar |
| 50 | Plano | Dibujo isométrico en SVG (Pista, Mezzanine VIP, Terraza con volumen y luz), zoom por zona y paquete al tocar un Box; sin 3D real |
| 51 | Vara para competir | Tabla de puntaje en `docs/negocio/calidad-visual.md` contra Kza, Hï Ibiza, fabric, DICE y Joinnus |
| 52 | Kza | Lo aprendido se lleva a Kza después de terminar Órbita, en una sesión aparte y en su propio repo |
| 53 | Vocabulario frente a Kza | PX Studio mantiene Entrada (lo que se compra) y Pase (el QR de la puerta), aunque en Kza la Entrada es el QR |

## Ronda 7: cierre antes de construir Órbita

| # | Decisión | Elegido |
|---|---|---|
| 54 | Entrada 3D | CSS 3D + Motion; sin React Three Fiber (reemplaza esa parte de la 33 y la 36) |
| 55 | Orden de Órbita | Portada (flyer vivo, noches, cupos) → compra en 2 toques con talón → Plano isométrico → sección de la noche → Vista del dueño + Modo puerta. Vista previa al terminar compra y Plano |
| 56 | Line-up | Artistas ficticios con nombres creíbles de Lima (orquesta de salsa o cumbia y DJ) |
| 57 | `/lab` | Se borra cuando lo bueno ya esté en la discoteca; queda en el historial de Git |

## Ronda 8: responsive real y flyers con foto

Revisión del 18 de diciembre de 2026 en iPhone, Android y 1920×1080: Kza se veía mejor por su flyer con foto, el fondo teñido por el flyer, el diseño ancho en PC y su logo. Órbita tenía letras que se chocaban en el flyer, una columna angosta en escritorio y ninguna marca.

| # | Decisión | Elegido |
|---|---|---|
| 58 | Flyers | Foto a sangre con licencia libre por noche y tipografía limpia en columna, sin sombra de dos tintas (reemplaza el estilo de la 49) |
| 59 | Portada | El fondo es el mismo flyer desenfocado y tiñe la página; al cambiar de noche cambia el color de todo |
| 60 | Logo | Marca propia en SVG: punto con anillo en órbita más "ÓRBITA / Barranco" |
| 61 | Escritorio | Ancho máximo 1440 px, flyer de ~560 px a la izquierda, Plano ancho con panel lateral del Box; barra fija de compra solo en celular |
| 62 | Tipografía | Tanker solo en títulos y precios grandes, General Sans en lo demás, escala fija de 5 tamaños |
| 63 | Pruebas | iPhone 15 (WebKit), Pixel 7 y PC 1920×1080, con una prueba que falla si un texto se sale o se choca |
| 64 | Recorrido completo | Repaso de todo el flujo en los 3 dispositivos antes de enviar el link |

## Ronda 9: publicar Órbita y el color de cada Evento

Producción seguía con la discoteca vieja porque `main` iba 7 commits atrás de `demo-insignia`.

| # | Decisión | Elegido |
|---|---|---|
| 65 | Publicar | Se une la PR #1 a `main` al terminar la ronda, tras borrar `/lab`, `gsap` y `lenis` (cumple la 57) |
| 66 | Alcance | Solo la discoteca hasta que quede perfecta; brostería y barbería se quedan como están |
| 67 | Color | El color de la foto de cada Evento pinta toda la página: botones, cupos, Box elegido, hojas, Pase y talón; el texto encima se elige negro o blanco por contraste (amplía la 59) |
| 68 | Momento wow | Al cambiar de Evento, una ola de color sale del flyer y cubre la página una sola vez (~0,7 s); sin ola con movimiento reducido |
| 69 | Gestos | Deslizar el flyer cambia de Evento en celular; flechas del teclado en PC; los chips de fecha se quedan |
| 70 | Link por Evento | Cada Evento tiene su ruta (`/demos/discoteca/ano-nuevo`) con vista previa del flyer al compartir por WhatsApp |
| 71 | Después | Sección de la noche, Vista del dueño + Modo puerta y lo que quedó a medias van a la spec y los tickets |

## Ronda 10: la portada de PX Studio muestra la Órbita nueva

La portada seguía con capturas fijas de la discoteca anterior a Órbita y con su texto viejo en el catálogo.

| # | Decisión | Elegido |
|---|---|---|
| 72 | Capturas | `pnpm capturas:portada <demo>` saca las capturas de la portada directo de la demo; esta vez solo la discoteca |
| 73 | Celular de la tarjeta | El Plano de Boxes; el celular grande del inicio muestra la portada con el flyer de Noche Neón |
| 74 | Navegador de la tarjeta | La versión PC de Órbita (vuelve la Vista del dueño cuando se rediseñe) |
| 75 | Textos y color | "Órbita", etiquetas Flyer de cada Evento, Compra en 2 toques, Plano de Boxes y Pase con QR; fucsia `#FF2E93` |
| 76 | Que no se repita | Regla en CODING_STANDARDS: si cambia lo que se ve de una demo, se renuevan sus capturas de la portada y su texto del catálogo |
