# PX Studio

Portafolio, tarjeta digital y catálogo de demos por rubro para vender webs y sistemas a negocios.

| Ruta | Qué es |
|---|---|
| `/` | Portafolio: catálogo, caso real, paquetes con precios, proceso y contacto |
| `/card` | Tarjeta digital con QR, WhatsApp y "Guardar contacto" (vCard) |
| `/demos/brosteria` | Carta, carrito, zonas de delivery y pedido a WhatsApp |
| `/demos/barberia` | Reserva en 4 pasos: servicio, barbero, fecha y hora |
| `/demos/discoteca` | Órbita: flyer y link de cada Evento, Entradas con cupos en vivo, Plano de Boxes y Pase con QR |

## Empezar

```bash
bun install
bun run dev        # http://localhost:3000
bun run build      # compila para producción
```

**Antes de publicar:** completa tus datos (WhatsApp, correo, dominio, Cal.com) en `src/lib/site.ts`. Precios y demos en `src/lib/catalog.ts`.

## Stack

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS v4 · Motion · Lucide · qrcode. Despliegue en Vercel. Herramientas: todo con Bun 1.5 (paquetes, runtime, lint, tipos, formato y `bun test`; ADR 0006) y Playwright para las e2e.

## Documentos del negocio

| Documento | Para qué |
|---|---|
| [GLOSSARY.md](GLOSSARY.md) | Vocabulario del estudio (Cliente, Usuario final, Demo, Paquete, Fase…) |
| [docs/adr/](docs/adr/) | Decisiones difíciles de revertir (stack, propiedad del Cliente) |
| [docs/decisiones.md](docs/decisiones.md) | Decisiones tomadas al crear el estudio |
| [docs/negocio/precios.md](docs/negocio/precios.md) | Paquetes, cálculo de precios, forma de pago, formalidad |
| [docs/negocio/proceso.md](docs/negocio/proceso.md) | Fases con el cliente, descubrimiento, cómo explicarle, avances semanales |
| [docs/negocio/propuesta-plantilla.md](docs/negocio/propuesta-plantilla.md) | Plantilla de propuesta para copiar en Notion |
| [docs/negocio/herramientas.md](docs/negocio/herramientas.md) | Notion, GitHub, Vercel, Figma, correo: todo en la nube |
| [docs/negocio/prospeccion.md](docs/negocio/prospeccion.md) | Cómo conseguir Clientes: Google Maps, mensaje y visita |
| [docs/negocio/calidad-visual.md](docs/negocio/calidad-visual.md) | Checklist para que el trabajo no parezca hecho por IA |

## Nueva demo o nuevo cliente

1. Copia una carpeta de `src/app/demos/` y cambia colores (`const C`), fuente y datos.
2. Agrégala en `src/lib/catalog.ts` para que aparezca en el portafolio.
3. Para un cliente real: crea un repo **privado** a partir de la demo y conéctalo a Vercel.
