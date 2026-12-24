# PX Studio

Portafolio, tarjeta digital y catálogo de demos por rubro para vender webs y sistemas a negocios.

| Ruta | Qué es |
|---|---|
| `/` | Portafolio: elige tu Rubro, las tres Demos, lo que ve el dueño, precios, Fases y «Ponle tu nombre» |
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

En producción: https://px-studio.vercel.app. Cada unión a `main` se publica sola.

Tus datos (WhatsApp, correo, dominio) están en `src/lib/site.ts`; los precios y las Demos, en `src/lib/catalog.ts`. Cómo encajan las piezas: [docs/diagramas/](docs/diagramas/).

## Stack

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS v4 · Motion · three · Lucide · qrcode. Despliegue en Vercel. Herramientas: todo con Bun 1.5 (paquetes, runtime, lint, tipos, formato y `bun test`; ADR 0006) y Playwright para las e2e.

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
2. Agrégala en `src/lib/catalog.ts` y su letra en `src/components/home/letras.ts` para que aparezca en la portada; luego `bun run capturas:portada <demo>` y `bun run og:paginas`.
3. Para un cliente real: crea un repo **privado** a partir de la demo y conéctalo a Vercel.
