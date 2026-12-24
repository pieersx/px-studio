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

- [ ] Número de WhatsApp y correo en `src/lib/site.ts` (hecho); correo con dominio y Cal.com siguen pendientes; Instagram se quitó hasta que exista la cuenta
- [ ] Comprar dominio (ej. `pxstudio.pe`) y conectarlo en Vercel
- [x] Publicar el repo en GitHub y desplegar en Vercel (`px-studio.vercel.app`, sin dominio propio todavía)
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
| 16 | Imágenes | Fotos de stock reales (Unsplash/Pexels, licencia comercial libre) + Flyers diseñados en código; IA solo como último recurso. Con Clientes reales, sus propias fotos (la 106 ajusta lo de la IA y los Flyers solo en código) |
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
| 28 | IA de respaldo | Máximo 3–4 imágenes con Figma AI, solo si no hay alternativa en stock (la 106 quita ese tope para fondos y ambientes; los créditos de Figma AI son pocos, así que sigue el aviso antes de usarlos) |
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

## Ronda 11: configurar Claude Code y vender como freelance (grill-with-docs)

| # | Decisión | Elegido |
|---|---|---|
| 77 | Permisos de Claude Code | Auto mode con `"$defaults"`: casi sin preguntas, pero frena lo irreversible. Sin deny rules, hooks restrictivos ni sandbox (aplicado el 18-dic-2026 en `~/.claude/settings.json`) |
| 78 | CLAUDE.md global | Corto (~25 líneas) en `~/.claude/CLAUDE.md`: stack, estándares de diseño y verificación; lo específico de cada Cliente va en su repo |
| 79 | Plugins | Instalados: chrome-devtools-mcp, responsive-check, vercel (plugin) y security-guidance; typescript-lsp pendiente. Se mantienen frontend-design, playwright, context7, drawio, mattpocock-skills y la extensión de Chrome. Figma sigue como conector sin autenticar. Supabase descartado: no se verificó un plugin oficial. Se rechazan los que se pisan con mattpocock: Superpowers, feature-dev, code-review, claude-code-setup y ralph-loop |
| 80 | Skills propias | `verify`, `direccion-de-arte`, `seo-local-lima` y `propuesta` en `~/.claude/skills`, hechas a partir de `docs/negocio/` |
| 81 | Orden | Primero lo mínimo para vender: dominio, correo, Cal.com, corte del celular de Órbita en el hero y permiso de Kza. Después brostería y barbería al nivel de Órbita (reordena la 66) |
| 82 | Diferenciación | "Tu sistema funcionando en tu celular antes de pagar": una Demo a la medida por Prospecto, hecha en 1–2 horas, enviada por WhatsApp |
| 83 | SEO | Primero SEO local de Lima (Google Business, JSON-LD, páginas con contenido real por rubro y distrito); blog con Casos cuando haya Clientes |

## Ronda 12: base de datos, infraestructura y la landing (grill-with-docs)

Medición del 18 de diciembre de 2026 en `px-studio.vercel.app`: Lighthouse móvil 95–96, accesibilidad 100, LCP 2,7–2,9 s, ~237 KB de JS (gzip).

| # | Decisión | Elegido |
|---|---|---|
| 84 | Alcance | Negocios locales pequeños y medianos de Lima; empresas grandes quedan fuera por ahora |
| 85 | Landing | Se queda en Next.js, no Astro: es la demo del propio stack, comparte componentes con las Demos y ya saca 96. Astro solo si un Cliente baja de 90 con Next. El CLAUDE.md global se corrigió para coincidir con el ADR 0001 |
| 86 | 3D | React Three Fiber solo para un momento "wow" de la landing si se justifica, con `dynamic`, tope de ~300 KB de JS y imagen estática en celulares lentos o con movimiento reducido. La Entrada de Órbita sigue en CSS 3D (54). No se instala hasta tener un uso concreto |
| 87 | Base de datos e infraestructura | Reglas en el ADR 0004: un Supabase por Cliente, migraciones en el repo, RLS en todo, entorno de prueba aparte, backups diarios y monitoreo con alerta |
| 88 | `#trabajo` | Rediseño con Demo tocable, QR y una cifra por trabajo, después de `direccion-de-arte` y capturas en 3 dispositivos |
| 89 | LCP | Sin cambios: el 2,8 s de `pnpm lh` es el LCP simulado de Lighthouse; el observado en tu sitio en vivo es 0,9 s y 1,8–2,0 s con CPU 4x y red 4G lenta. Dos experimentos (grano de papel sin filtro SVG, sin animación de entrada) no movieron la métrica y se revirtieron. Pendiente opcional: CSS que bloquea el pintado (~330 ms simulados) y 10 archivos de fuentes en la portada |
| 90 | Documentos formales | Contrato, requisitos, capacitación y guía de tecnología en `docs/negocio/`; la Propuesta aceptada es el Anexo A del contrato. Un abogado revisa el contrato antes del primer cobro mayor a S/ 3,000 (la 96 lo adelanta: antes del primer Cliente Pro) |
| 91 | Precios | Se mantienen los paquetes: el contraste con el mercado (fuentes comerciales) los confirma. Sube el precio tras 3–5 clientes sin negociar; piso de S/ 1,000 |
| 92 | MCP y plugins | Solo lo que falta de verdad; no instalar lo que se pisa con lo que ya hay (ver 79) |
| 93 | Design System | Por Cliente, dentro de `direccion-de-arte`: tokens como variables y entrega como Design System de Claude más PDF; se crea cuando haya un Cliente o la Demo insignia lo pida |
| 94 | Congelar documentos | Sin documentos nuevos hasta cerrar lo que bloquea la venta: comprar `pxstudio.pe`, correo con dominio y Cal.com (Instagram se quitó y WhatsApp ya está en `src/lib/site.ts`). Las decisiones 95-100 son la excepción: el contrato y la hoja se hicieron porque sin ellos no se puede firmar al primer Cliente (pasos de Piers) |
| 95 | Contrato | Hoja de aceptación de 1 página (`hoja-de-aceptacion.md`) para Básico y Pro; el contrato largo solo para Premium (ajusta la 90) |
| 96 | Revisión legal | Una hora de abogado o contador en Lima antes del primer Cliente Pro, enfocada en datos personales y límite de responsabilidad |
| 97 | Meta del primer mes | 2 Clientes cerrados; con eso se decide si subir precios (ajusta la 91) |
| 98 | Design System | Artefacto solo para Órbita ahora; después, solo Clientes Pro y Premium (ajusta la 93). `requerimientos-del-cliente` pasó a `materiales-del-cliente` porque el glosario evita "Requerimientos" |
| 99 | Documentos para Clientes | Los documentos que ve el Cliente son PDF con diseño propio (la identidad de la landing: papel crema, Instrument Serif y Geist, un acento naranja): contrato Premium con anexos y hoja de aceptación de 1 página, hechos con `pnpm documentos`. Primera página con lo esencial en una mirada. Los PDF con datos de Clientes no se suben a Git |
| 100 | Propuesta en celular | Una página web por Cliente (`/p/<cliente>`) con el resumen en una pantalla y botón "Acepto" por WhatsApp, con el PDF como descarga formal. Se construye después de cerrar el primer Cliente real; antes, prueba el PDF actual enviándolo por WhatsApp a un conocido y mira si lo lee sin zoom (una A4 en 390 px reduce el texto a ~7 px) |

## Ronda 13: reglas de calidad (grill-with-docs)

Las reglas de 90 son un piso: evitan que una Demo sea lenta o inaccesible, pero no la hacen impresionar. Lo que se puede medir lo revisa una prueba; lo que depende del ojo se compara contra la competencia. Medición de la CI del 18 de diciembre de 2026: SEO y buenas prácticas en 100 en las 4 páginas; rendimiento de la portada 91–92.

| # | Decisión | Elegido |
|---|---|---|
| 101 | Piso de Lighthouse | Rendimiento, accesibilidad, buenas prácticas y SEO ≥ 90 en celular bloquean la CI (SEO y buenas prácticas antes solo avisaban). El piso se queda en 90, no 95: la portada está en 91–92 y la variación normal de Lighthouse tumbaría la CI |
| 102 | Revisión visual | Ninguna Demo se le enseña a un Prospecto sin su tabla de puntaje llena y sin perder ninguna fila contra la competencia de su rubro. Por ahora solo Órbita (ver 66); cada Demo tiene su tabla cuando le toque |
| 103 | Reglas medibles | Cada regla medible de `calidad-visual.md` tiene su prueba: textos encimados (ya existe), escala de 5 tamaños (#11), exactamente 3 momentos de animación (#12) y botones de 44 px en celular (ticket nuevo). En la checklist queda lo que depende del ojo |
| 104 | Checklist | `calidad-visual.md` sigue a las decisiones vigentes: un color de acento por Evento o por Cliente (67) y exactamente 3 momentos de animación por Demo (tabla de puntaje) |
| 105 | Dónde va | Estas decisiones y la Ronda 13 las une Piers con sus cambios pendientes; Lighthouse, la checklist y los tickets van en una rama y un PR aparte desde `main`, después de unir la #14 |

## Ronda 14: herramientas de diseño, Ficha de producto y kit visual (grill-with-docs)

El 18 de diciembre de 2026 Piers preguntó qué usar para logos, flyers, imágenes y fichas de producto como freelance, con Claude Code. Se probó el conector de Figma: crea y edita diseños aunque el asiento diga «View» (archivo de prueba «Demo PX Studio»). Lo visual entra por los ojos y es lo que vende; lo que no se puede medir se compara, y lo que sí, tiene prueba (103).

| # | Decisión | Elegido |
|---|---|---|
| 106 | Herramientas de diseño | **Figma** es la herramienta principal para logos, flyers únicos y prototipos que el Cliente aprueba. El **código** (HTML a PNG con Playwright, SVG) se usa para piezas que se repiten (Flyers de Eventos, vistas previas). Se entrega siempre un archivo estándar: SVG, PNG o PDF. **Canva** solo como regalo al Cliente (3 plantillas editables en su cuenta). No se usan Midjourney ni Adobe: Claude Code no los controla. La IA de imágenes sirve para fondos y ambientes, con aviso de créditos y su licencia anotada en `CREDITOS.md`; las fotos de producto son siempre reales. Ajusta la 16 y la 28 |
| 107 | Ficha de producto | Piso obligatorio de toda Ficha de producto (término nuevo del glosario, no «tarjeta de producto»): título `h3`, foto con `alt` del producto, nombre de 2 o más palabras, precio en soles con números tabulares, botón de agregar de 44 px con nombre accesible. Nada de estrellas, descuentos ni tiempos inventados: solo datos que el Cliente real pueda llenar («El más pedido», «Combo», «Listo en 20 min»), como la 19 con los Cupos. Un revisor automático lo vigila (ticket nuevo) |
| 108 | Qué vende | Se vende con la Demo a la medida en su celular, cifras que se comprueban (Lighthouse ≥ 90, ≤ 3 toques para comprar) y la Vista del dueño con pedidos en vivo. La teoría de UX se aplica sin nombrarla |
| 109 | Kit visual | Sección nueva en `calidad-visual.md`: tipografía como imagen con una display por Rubro, un acento por Cliente sacado de su producto, gradientes de material del Rubro preparados como imagen (los genéricos siguen prohibidos), exactamente 3 momentos de animación, un solo 3D por proyecto (CSS 3D primero; React Three Fiber solo para un producto girable, con tope de ~300 KB e imagen fija de respaldo, como la 86) y foto real a sangre |
| 110 | Brostería | Idea visual candidata: **«Brasa»** (fondo oscuro con calor de parrilla, titulares enormes en crema, combo girable como único 3D) con los precios como sticker. Se decide en la sesión de la brostería con prototipo en el celular (como la 32). Esta sesión solo deja reglas y tickets, no toca su código (respeta la 66 y el orden de las Demos) |
| 111 | Botones de 44 px en el Plano | El revisor de 44 px (`e2e/botones.spec.ts`, #15) mide todo lo que se toca en celular. Los Boxes del Plano tienen un área de toque invisible de 44 px en cada zona (Pista, Mezzanine, Terraza). En «Todo el local» miden ~36 × 24 px y se tocan entre sí: ahí quedan fuera del revisor (`data-fuera-44px`), porque agrandarlos haría que un Box tape al vecino; para tocar con precisión se acerca una zona. Con la barra de demo y los links dentro de un párrafo, es la lista completa de excepciones (además de lo oculto o `inert`, que nadie toca). Una guarda en la prueba falla si la marca `data-fuera-44px` aparece fuera de «Todo el local». «Todo el local» sigue siendo la vista inicial (es el momento «se ve como un lugar» de la 50); para no dejar al Usuario final sin pista, una línea bajo las zonas dice «Acerca una zona para elegir tu Box con precisión». Si más adelante se prefiere que el Plano arranque en una zona, esta excepción desaparece |

## Ronda 15: cerrar Órbita para vender (grill-with-docs)

El 18 de diciembre de 2026 Piers comparó Órbita con ValeTodo (Lima, web informativa con la compra en un tercero) y pidió números que corren, una Demo que haga comprar sin ser extensa y más sorpresa. Dio permiso para inventar cualquier dato en una Demo: todo es de ejemplo.

| # | Decisión | Elegido |
|---|---|---|
| 112 | Números que corren | Solo en la Vista del dueño (su propia pantalla, no cuenta contra los 3 momentos de la 103): dígitos tabulares que ruedan al entrar. La portada se queda en 3 momentos; sus Cupos bajan en vivo solo al comprar (19) |
| 113 | Ventas en vivo | Los datos son inventados, así que además de reflejar la compra hecha en el celular (18) la Vista del dueño suma ventas simuladas cada pocos segundos, marcadas «ejemplo». Con Clientes reales, los Cupos y las ventas son siempre verdaderos (ajusta la 19 y la 18) |
| 114 | Un solo golpe | Comprar en el celular → el talón se rompe → la otra pantalla (el «celular del dueño») recibe la venta y sube el ingreso. El Pase con QR que cambia de brillo cada segundo es un detalle del Modo puerta, sin sumar nada más |
| 115 | Tipografía | Sin comprar nada ahora. Se resuelve el #18 (licencia de Fontshare para sitios de Clientes); si no alcanza, se compra una sola display con licencia web cuando el primer Cliente la cubra (la 41 sigue para las Demos) |
| 116 | Orden de cierre | #6 cifras por Evento + contadores → #7 y #8 Modo puerta (código, luego cámara) → #9 Vista del dueño → #10 sección de la noche solo si queda tiempo → #12, #11, #13. Fuera: reseñas, galería, cartas, reservas por zonas, noticias |
| 117 | Competencia local | ValeTodo entra como 7.ª columna de la tabla de puntaje (51) con lo observado en su portada; sin nombrarlo en la Demo pública |

## Ronda 16: idioma, Panel del negocio y la landing (grill-with-docs)

El 18 de diciembre de 2026 se comprobó que los números que corren (112) y las ventas de ejemplo en vivo (113) no estaban hechos: el #6 solo corrigió las cifras por Evento y la cifra de la Vista del dueño solo cambia de color.

| # | Decisión | Elegido |
|---|---|---|
| 118 | Idioma | Lo que ve el Usuario final, en español de Perú (sigue la 42). En el código, el negocio en español según el glosario y lo técnico en inglés (ADR 0005). Los nombres del código no tocan el SEO. Inglés solo como `/en` del portafolio cuando se busquen Clientes en USD |
| 119 | Contadores | Ticket nuevo #23 (números que corren y ventas de ejemplo en vivo), primero en la fila antes del #7 (corrige la 116) |
| 120 | Sistemas | Se vende "tu web y el Panel del negocio" por Rubro (término nuevo del glosario), sin siglas. Nada de ERP genérico; la caja y el inventario por Rubro de Premium (`precios.md`) son parte del Panel del negocio, y el cobro con tarjeta en el local lo hace el POS de Izipay o Niubiz. Modo cocina y Agenda del barbero se nombran al hacer cada Demo |
| 121 | CRM mínimo | Solo en Premium: clientes frecuentes, historial y aviso por WhatsApp. Se describe en `precios.md` y se construye con el primer Cliente que lo pague |
| 122 | Mapas | Enlaces directos «Cómo llegar» (Google Maps, Waze) y «Pide tu taxi»; ninguna API de mapas incrustada (peso, costo y Lighthouse). Lo que atrae es el perfil de Google Business (83) |
| 123 | Ideas nuevas | Ninguna hasta cerrar Órbita: #23 → #7 → #9 → #12, #11, #13 → pendientes de la 94 → prospectar con un video vertical de 20 s del golpe (114) |
| 124 | Landing | Se queda la de la 17 y la 88, más: el golpe en vivo en el hero (dos celulares: compra en uno, sube la venta en el otro), un QR «Ábrelo en tu celular», cifras comprobables y un solo botón «Quiero mi demo gratis» a WhatsApp. Se hace después de Órbita y del dominio |


## Ronda 17: todo con Bun

El 18 de diciembre de 2026 se midió el ciclo de pruebas con pnpm, ESLint y `tsc` y se probó Bun 1.5 en su lugar.

| # | Decisión | Elegido |
|---|---|---|
| 125 | Herramientas | Todo con Bun 1.5, nada con Node ni pnpm: instalar, lint (`bun lint` con la config de ESLint), tipos (`bun check`), formato (`bun fmt`), pruebas unitarias (`bun test`), scripts, Next (`bun --bun`), Playwright, Lighthouse (CLI de Lighthouse CI, versión 13) y el runtime de producción en Vercel (`bunVersion`). Lint y tipos bajan de ~13 s a ~2 s. CI en dos trabajos en paralelo con cachés. Sin Rust ni Go (ADR 0004). Ver ADR 0006 |

## Ronda 18: fondo de cada Evento e Insight de `[evento]` (grill-with-docs)

El 19 de diciembre de 2026 Piers notó que el fondo de Vie 18 y Mié 31 casi no se tiñe. Se midió el color promedio de cada `fondo-*.webp`: naranja 26,6,1 y amarillo 12,11,1 (casi negro) contra verde 1,41,14. El tinte en *multiply* desaparece sobre fotos oscuras y el degradado negro encima termina de apagarlo. En la misma sesión se decidió qué hacer con la Insight `instant-shell-url-data` que quedó aparte en el #25.

| # | Decisión | Elegido |
|---|---|---|
| 126 | Fondo | La foto desenfocada se queda como textura y detrás del flyer va un resplandor quieto del color del Evento, con intensidad calculada a partir del color (OKLCH), no a mano. Centrado en el flyer, sin pasar detrás del texto; cambia de color solo con la ola, sin sumar un momento de animación (104). CSS puro, sin versión aparte para celulares lentos. Una prueba mide la saturación junto al flyer en los 4 Eventos. Solo la portada: la Vista del dueño la decide el #9. El script de fotos no se toca (amplía la 59) |
| 127 | Link por Evento | `export const instant = false` en `[evento]/page.tsx`: entre Eventos se cambia sin navegar (`replaceState`) y nadie llega a esas rutas con un link interno, así que un `<Suspense>` con carga parecida al flyer no lo vería ningún usuario. Cierra la Insight del #25 |
| 128 | Orden | El fondo (#31) va antes del #7 por ser un defecto de la 59, no una idea nueva; la Insight (#32) va junto al #13 (ajusta la 123) |

## Ronda 19: fotografías reales en las tres Demos (grill-with-docs)

El 22 de diciembre de 2026 Piers vio una portada 3D («La cuadra») y una Demo de tienda de parlantes, y pidió volver a lo anterior: quiere mejorar las páginas de los tres negocios con fotografías reales en HD, sin dibujos y sin números que suben o bajan.

| # | Decisión | Elegido |
|---|---|---|
| 129 | Portada 3D y tienda | Descartadas de la web. Quedan guardadas en la etiqueta local `archivo/la-cuadra` (`git switch -c <rama> archivo/la-cuadra`) |
| 130 | Fotos | Solo fotografías reales, de Unsplash y Pexels, sin marcas ajenas a la vista. Claude las busca y descarga (cambia la regla de `CREDITOS.md`). Broaster: pollo de cerca con luz cálida y fondo oscuro. Barbería: cortes y barberos reales. Discoteca: gente bailando, DJ y luces, a todo color |
| 131 | Alcance | Se rediseña lo visual (portada, carta o cortes, fotos, textos). La compra, la reserva, el Pase y el Modo puerta no se tocan |
| 132 | Números | Ninguna cifra se anima, ni en la portada ni en la Vista del dueño: cambian al instante (reemplaza a la 112). Las ventas de ejemplo siguen llegando solas (113) |
| 133 | Orden | Barbería → broaster → discoteca. Cada una se le muestra a Piers en local antes de seguir con la otra (reemplaza el orden de la 81) |
| 134 | Navaja & Co. | «Pide el corte por su foto»: verde de botella, porcelana y mostaza; Sofia Sans Extra Condensed en títulos. Se puede empezar por el corte o por el barbero. Atiende de lunes a sábado, como ya decía la reserva |
| 135 | Don Lucho Broaster | «Cruje hasta el hueso»: fondo de aceite tostado, ají amarillo para lo que se toca y Bagel Fat One en títulos (reemplaza a la idea «Brasa» y al combo girable de la 110). Fotos de pollo de cerca con luz cálida |
| 136 | Carta de la brostería | Toda la carta en un solo recorrido, con el tamaño de cada plato según su peso en la venta; la barra lleva a cada categoría en vez de filtrar. El pedido, el pago y el seguimiento no cambian. Los 3 momentos de animación: la foto vuela al pedido, el pedido se abre y el estado avanza |
| 137 | Datos de la brostería | Fuera «4.8 · 1,240 reseñas», que era inventado. El Salchibroaster pasa a ser «Salchipapa a lo pobre» para que el plato coincida con su foto |
| 138 | Flyers de Órbita | Cada Evento tiene un Flyer como los que publican las discotecas de Lima: persona recortada, foto a todo color y el nombre con su propia letra (reemplaza a las fotos teñidas de la 58). El arte se genera con código (106); la fecha, el lineup y el precio salen de los datos. No se copian flyers, logos ni artistas de discotecas reales |
| 139 | Cartelera | Debajo de la portada, los 4 Flyers entre fotos reales de la pista, como el muro de Instagram de una discoteca. Tocar un Flyer abre ese Evento arriba. La captura de la tarjeta de Órbita en la portada de PX Studio pasa del Plano a la cartelera (reemplaza a la 73 en eso) |
| 140 | Fecha de Año Nuevo | Jueves 31, no miércoles: el 31 de diciembre de 2026 cae jueves |

## Ronda 20: Órbita como la página completa de una discoteca

El 22 de diciembre de 2026 Piers preguntó si la Demo de la discoteca ya era lo máximo. La mitad de arriba lo era; el Plano, la cabecera, el pie y la Vista del dueño, no. Aprobó cinco mejoras. Queda fuera lo que no ayuda a vender una Demo: cuentas de usuario, reportes, inventario y más páginas.

| # | Decisión | Elegido |
|---|---|---|
| 141 | Plano en 3D | El Plano es una maqueta 3D del local que se gira y se acerca por zona (reemplaza a la 50). Es el único 3D de la página (86, 104). Con `three` directo y no React Three Fiber: es una sola escena. Se descarga al acercarse al Plano. El dibujo en SVG queda como respaldo mientras carga y en equipos sin gráficos, lentos, con ahorro de datos o con movimiento reducido. Los Boxes se eligen con botones de verdad encima del lienzo, para el teclado y el lector de pantalla |
| 142 | Cabecera y pie | Cabecera fija con Eventos, Boxes, Cómo llegar y Comprar Entrada; en celular, un menú. El pie dice dónde queda, el horario y qué piden en la puerta. La dirección y el Instagram son inventados y el pie lo aclara; WhatsApp abre el chat de PX Studio |
| 143 | Vista del dueño | Cuánto vendió cada Flyer, los Ingresos en grande con el color del Evento y el mismo Plano: al tocar un Box separado se ve quién viene y cuánto falta cobrarle |
| 144 | Fechas | Vie 25, Sáb 26 y Jue 31 de diciembre de 2026, y Sáb 9 de enero de 2027. Se cambian en `data.ts` cuando pasen y luego se corre `bun run og` y `bun run capturas:portada discoteca` |

## Ronda 21: la portada de PX Studio al nivel de las Demos

El 23 de diciembre de 2026 Pieers pidió dejar todo listo para enseñarlo a Clientes: menos texto, más impacto, celular primero y que nada parezca hecho por IA. Las tres Demos ya estaban a ese nivel; la portada no. Papel crema, serif cursiva, etiquetas «01 · 02» y tres tarjetas de precios son la plantilla que `calidad-visual.md` pide evitar.

| # | Decisión | Elegido |
|---|---|---|
| 145 | Idea de la portada | «El estudio se calla y habla tu negocio»: el dueño toca pollería, barbería o discoteca y la portada toma el color, la letra y la Demo de su Rubro. El estudio queda en blanco, tinta y naranja, con Archivo ancha en títulos (reemplaza el papel crema y la Instrument Serif de la 99, también en la Tarjeta y los PDF). Marca nueva: PX dibujado con píxeles |
| 146 | 3D de la portada | Dos celulares en 3D que se giran con el dedo: en uno compra el Usuario final y al otro le cae la venta al dueño (cumple el golpe de la 124). Con `three` directo, como el Plano (141), modelados en código. Se arman en un worker (un hilo aparte) con la página ya cargada: en el hilo de la página la trababan unos 3,5 s en un celular simulado y Lighthouse daba 71; así da entre 91 y 100. Solo si hay tarjeta gráfica; si no, se quedan en imagen |
| 147 | Cierre | «Ponle tu nombre»: el dueño escribe el nombre de su negocio y lo ve puesto en una app del Rubro que tocó arriba; quien tiene otro negocio toca «Otro» y el mensaje lo dice. El botón «Quiero mi demo gratis» abre WhatsApp con ese nombre (82 y 124) |
| 148 | Qué se quitó | La cinta de rubros, la lista de tecnologías (al dueño no le dice nada), la etiqueta «El más pedido» del Paquete Pro (aún no hay ventas que lo respalden, como en la 137) y el Caso de la discoteca, que vuelve con nombre y fotos cuando haya permiso (13). También salieron de la portada «Agendar 30 min» (sigue en la Tarjeta) y los avisos de agenda y tiempo de respuesta |
| 149 | Momentos de animación | Tres, como en las Demos (104): la ola de color al cambiar de Rubro, los celulares que giran con el aviso de venta, y las Demos que se cubren una a otra al bajar, con la tableta que se endereza al final. En celular las Demos no se cubren: pasan una tras otra. Las dos últimas son CSS, sin JavaScript |
| 150 | Para que lo encuentren | Vista previa propia al compartir la portada, la pollería y la barbería; descripción en cada una, `sitemap.xml`, `robots.txt`, datos del estudio para Google y página 404 |
| 151 | Librerías | Todo en su última versión estable, salvo TypeScript: se queda en la 6 porque `typescript-eslint` aún no admite la 7 |
| 152 | Tarjetas de las Demos en la portada | La de Órbita muestra los 4 Flyers en abanico (reemplaza a la 139 en eso). Las capturas de la Vista del dueño llevan una venta recién llegada por la web, la misma que anuncia el aviso. Contenedor de 1440 px, como Órbita (61) |
| 153 | Pie de Don Lucho y Navaja & Co. | Cada una cierra con un pie propio y WhatsApp, como Órbita (142). La cabecera no cambia |
