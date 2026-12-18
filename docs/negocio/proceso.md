# Proceso con el cliente: de la primera conversación al soporte

## Las 6 fases

| Fase | Duración | Qué haces | Qué recibe el cliente | Herramienta |
|---|---|---|---|---|
| 0. Contacto | 1–3 días | Llamada de 30 min con el formulario de descubrimiento | Resumen de lo que entendiste | Cal.com + Notion |
| 1. Propuesta | 2 días | Alcance, precio, cronograma, forma de pago | Propuesta (link de Notion o PDF) | Notion |
| 2. Diseño | 1–2 semanas | Mapa del flujo + pantallas en Figma, probadas en su celular | Prototipo navegable para aprobar | FigJam / draw.io + Figma |
| 3. Desarrollo | 2–6 semanas | Programas por entregas semanales | Cada viernes: link de prueba + video de 2 min | GitHub + Vercel + Loom |
| 4. Pruebas y lanzamiento | 1 semana | Pruebas con datos reales, dominio, capacitación | Sistema en línea + video guía | Vercel + Notion |
| 5. Soporte | 30 días + mensual | Ajustes incluidos 30 días; luego mantenimiento | Reporte mensual | Notion |

## Formulario de descubrimiento (primera llamada)

1. ¿Cómo vendes hoy? (local, WhatsApp, apps de delivery, Instagram)
2. ¿Qué te quita más tiempo o dinero cada semana?
3. ¿Cuántos pedidos / reservas / clientes tienes por día?
4. ¿Quién va a usar el sistema? (dueño, cajero, mozo, barbero, promotor)
5. ¿Cómo cobras? (Yape, Plin, efectivo, POS)
6. ¿Tienes logo, fotos, carta, colores?
7. ¿Qué web o app te gusta y por qué?
8. ¿Para cuándo lo necesitas? ¿Hay una fecha clave (aniversario, temporada)?
9. ¿Qué presupuesto tienes en mente? (pregúntalo al final, siempre)

## Cómo explicarle al cliente (sin tecnicismos)

El dueño de un negocio no compra "Next.js con Supabase": compra **menos llamadas, más pedidos y menos errores**. Usa estos 4 recursos visuales, en este orden:

1. **Antes / después** (1 diapositiva): dos columnas. "Hoy: el cliente llama, anotas en papel, te equivocas de dirección." → "Con el sistema: el cliente elige, paga con Yape y el pedido llega ordenado."
2. **Mapa del recorrido del cliente** (FigJam o draw.io): cajas grandes de izquierda a derecha, una por paso (ve la carta → elige → paga → recibe). Máximo 6 cajas.
3. **Prototipo en su celular**: mándale el link de Figma o de la demo. Que lo toque. Esto cierra más ventas que cualquier explicación.
4. **Cronograma de barras** (una fila por fase, columnas por semana) con los hitos de pago marcados.

> 💡 Nunca muestres el diagrama de base de datos ni la arquitectura al dueño. Eso va en `docs/` del repositorio para ti o para otro desarrollador.

## Avances semanales (la clave de la confianza)

Cada viernes, el mismo formato, por WhatsApp y en la página del cliente en Notion:

```
Avance semana 2 · Don Lucho Broaster
✅ Hecho: carta con combos, carrito y zonas de delivery
🟡 En curso: envío del pedido a WhatsApp
➡️ Próxima semana: panel para ver pedidos del día
🔗 Pruébalo aquí: https://don-lucho-git-dev.vercel.app
🎥 Video de 2 min: (Loom)
❓ Necesito de ti: fotos de los 3 combos principales
```

## Reglas que te protegen

- **Nada empieza sin el 50% y la propuesta aceptada por escrito** (aunque sea un "Acepto" en WhatsApp).
- **Máximo 2 rondas de cambios** en diseño. La tercera se cotiza.
- **Todo cambio de alcance se escribe**: "Esto no estaba en la propuesta; cuesta S/ X y suma Y días."
- Entrega accesos (dominio, hosting, código) **al recibir el último pago**.
