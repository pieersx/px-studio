# Arquitectura de referencia para un sistema de Cliente (Pro / Premium)

Lo que tendrá el kit base cuando se extraiga del primer Cliente. Sirve para explicar en una Propuesta Premium cómo funciona el sistema por dentro (no se muestra al dueño; ver `docs/negocio/proceso.md`).

## Piezas

| Pieza | Tecnología | Responsabilidad |
|---|---|---|
| Web y Vista del dueño | Next.js en Vercel | Pantallas del Usuario final y del Cliente |
| Datos y login | Supabase (PostgreSQL, Auth, Realtime, Storage) | Pedidos, reservas, entradas, usuarios con roles |
| Pagos | Mercado Pago o Culqi (ADR 0003) | Cobro con tarjeta y Yape |
| Avisos | WhatsApp Cloud API (Premium) o `wa.me` (Pro), Resend para correo | Confirmaciones y recordatorios |
| Calidad | GitHub Actions: lint, tipos, Playwright, axe, Lighthouse | Nada llega a producción sin pasar las pruebas |

## Flujo de un pago

```
Usuario final ──(1) elige y paga──▶ Pasarela (Mercado Pago / Culqi)
      │                                   │
      │ (2) vuelve a la web               │ (3) webhook firmado
      ▼                                   ▼
 "Estamos confirmando tu pago"     Route Handler /api/webhooks/pago
                                          │ (4) verifica firma y monto
                                          ▼
                                   Supabase: pedido = pagado
                                          │ (5) Realtime
                                          ▼
                                   Vista del dueño + aviso WhatsApp
```

El paso (2) nunca marca el pedido como pagado: solo el (4).

## Tablas base (ejemplo brostería)

| Tabla | Campos clave |
|---|---|
| `productos` | nombre, categoría, precio, foto, disponible |
| `pedidos` | código, estado (nuevo, pagado, en cocina, en camino, entregado, cancelado), zona, total, método de pago |
| `pedido_items` | pedido, producto, cantidad, precio al momento |
| `pagos` | pedido, pasarela, id externo, monto, estado, payload del webhook |
| `zonas` | nombre, costo de delivery, activa |
| `usuarios` | rol (dueño, cajero, repartidor) |

Seguridad: Row Level Security en todas las tablas; el webhook usa la clave de servicio solo en el servidor; los montos se recalculan en el servidor, nunca se confían al navegador.
