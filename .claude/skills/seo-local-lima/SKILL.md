---
name: seo-local-lima
description: SEO local para negocios de Lima y para el sitio de PX Studio (Google Business, datos estructurados, metadatos, Core Web Vitals). Úsalo al preparar o auditar una web para publicar.
---

# SEO local de Lima

Un negocio local compite por "barbería en Miraflores", no por "barbería". Trabaja en este orden:

1. **Google Business Profile** del cliente: categoría correcta, horarios, fotos, enlace a la web y botón de pedido o reserva. Es lo que más pesa en búsquedas locales. Pide reseñas reales.
2. **Datos estructurados JSON-LD** según el rubro (`Restaurant`, `HairSalon`, `NightClub`, `LocalBusiness`) con dirección, horarios, teléfono y `sameAs`. Para eventos usa `Event` con fecha, lugar y entradas.
3. **Metadatos por página:** `title` (< 60 caracteres) con rubro + distrito, `description` con una acción, Open Graph con imagen real (los Eventos comparten por WhatsApp), `canonical`, `lang="es-PE"`.
4. **Páginas por intención:** una por distrito y rubro solo si tienen contenido real propio; nada de páginas duplicadas con la ciudad cambiada.
5. **Rendimiento:** Lighthouse móvil ≥ 90, LCP < 2,5 s, imágenes optimizadas y dimensionadas, fuentes alojadas, 3D y animaciones pesadas cargadas al final.
6. `sitemap.xml`, `robots.txt`, enlaces internos y URL limpias. Verifica con Search Console.
7. **Para PX Studio:** apuntar a búsquedas como "página web para discoteca Lima" o "sistema de reservas para barbería Perú", con casos reales (con permiso) como contenido.

Antes de afirmar una API o un requisito de Next.js o Astro, consulta Context7 para esa versión. Verifica el resultado con una auditoría real (Lighthouse y la prueba de resultados enriquecidos), no solo leyendo el código.
