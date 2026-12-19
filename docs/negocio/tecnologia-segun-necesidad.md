# Qué tecnología usar y cuándo (UI/UX en 2026)

> Regla del estudio (ADR 0001): **Next.js para todo** mientras el resultado medido cumpla (Lighthouse móvil ≥ 90). El cliente compra resultados visibles, no lenguajes. Esta guía dice **cuándo salirse** de esa regla y qué usar para cada efecto visual.

## 1. Framework: Astro, Next.js o Svelte

La regla general que circula ("Astro para contenido, Next para apps React, Svelte para bundles ligeros") es cierta como orientación, pero **no es una razón para tener tres stacks**. Cada stack extra duplica pruebas, despliegues y componentes. Para PX Studio:

| Situación | Usa | Por qué |
|---|---|---|
| Web de un Cliente local con pedidos, reservas, entradas, Vista del dueño o login | **Next.js** | Una sola base de código para web y panel; reutilizas Demos |
| Landing de marketing o portafolio (como la de PX Studio) | **Next.js** | Medido el 18-dic-2026: Lighthouse móvil 95–96, accesibilidad 100 |
| Sitio casi sin interacción, de miles de páginas de contenido (blog, catálogo, documentación) y un Cliente que lo pide | **Astro**, solo si Next saca < 90 en Lighthouse móvil | Menos JavaScript por defecto |
| Producto propio de equipo pequeño donde el Cliente no exige React | **Svelte (SvelteKit)** | Solo si tú lo decides para un producto tuyo; no para proyectos de Clientes |
| Backend con mucha carga o cómputo pesado | **Go o Rust**, detrás de la API | Nada visible en la interfaz; solo cuando un Cliente lo necesite |

📌 Cómo decidir sin discutir: **mide**. `bun run lh <url>` y mira el LCP observado, no solo el simulado (ver `CODING_STANDARDS.md`).

## 2. Qué usar para cada efecto de interfaz

| Quieres lograr | Herramienta | Cuándo sí | Cuándo no |
|---|---|---|---|
| Entradas suaves, hover, listas que se reordenan, gestos | **Motion** (ya instalada) | Casi siempre: 200–700 ms y con propósito | Animar todo lo que se mueve |
| Transición entre páginas o pantallas | **View Transitions** (CSS/navegador) | Cambio de pantalla que debe sentirse continuo | Navegadores viejos sin soporte; deja que degrade a sin animación |
| Efectos ligados al scroll complejos (líneas de tiempo, textos que se arman) | **GSAP + ScrollTrigger** | Una sola sección protagonista por página | En todas las secciones; pesa y distrae |
| Scroll suave | **Lenis** | Portadas narrativas largas | Paneles y apps de trabajo: ahí estorba |
| Ilustraciones animadas ligeras, íconos con vida | **Lottie / Rive** | Detalles pequeños y repetibles | Reemplazar fotos reales del negocio |
| Objeto o escena 3D interactiva | **React Three Fiber (+ drei)**, cargado con `dynamic` | **Un** momento "wow" por proyecto, con tope de peso (~300 KB de JS) e imagen estática en celulares lentos o con movimiento reducido | Si baja Lighthouse de 90, o si CSS 3D + Motion alcanza (como la Entrada de Órbita) |
| Componentes accesibles (modales, menús, formularios) | **shadcn/ui + Radix** | Paneles y formularios | Cuando la marca exige una forma muy particular |
| Estilos y tokens | **Tailwind 4** con variables CSS | Siempre; los tokens del Cliente viven ahí | — |
| Iconos | **lucide-react** (ya instalada) | Interfaz funcional | Emojis como íconos (están prohibidos en la dirección de arte) |

## 3. Reglas de movimiento (resumen)

- Máximo **3 interacciones "wow"** por proyecto, y que expliquen algo.
- Respeta siempre `prefers-reduced-motion`.
- Nada de filtros caros (`blur`, `backdrop-blur`, `mix-blend-*`) en lo que se pinta primero.
- Prueba en un celular real de gama media, no solo en tu computadora.

## 4. Base de datos y servicios (según el Cliente)

| Necesidad | Usa |
|---|---|
| Pedidos, reservas, usuarios, roles | **Supabase (PostgreSQL)**, un proyecto por Cliente (ADR 0004) |
| Hosting y despliegue | **Vercel** |
| Pagos en Perú | **Mercado Pago** (sin RUC) o **Culqi** (con RUC); confirmar siempre por webhook (ADR 0003) |
| Avisos | WhatsApp (`wa.me` en Pro, Cloud API en Premium) y **Resend** para correo |
| Errores y monitoreo | Sentry o el de Vercel, con alerta a tu WhatsApp |
| Imágenes | Formato WebP o AVIF del tamaño exacto, con `next/image` |

## 5. Antes de usar una librería nueva

1. ¿El efecto lo resuelve CSS o Motion? Si sí, no instales nada.
2. ¿Cuántos KB de JavaScript suma, y en qué pantalla?
3. ¿Tiene licencia comercial libre? Agrégala a `CREDITOS.md`.
4. Mídela con `bun run lh` antes y después.
5. Verifica su documentación actual (cambia rápido): no confíes en la memoria de una guía como esta.
