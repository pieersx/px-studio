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
