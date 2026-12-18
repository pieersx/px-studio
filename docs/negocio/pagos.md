# Pagos y avisos en Perú (investigado el 17-dic-2026)

> Lo marcado **[NV]** no se pudo verificar en una fuente oficial. Confírmalo con cada proveedor antes de ofrecerlo a un Cliente.

| | Culqi (BCP) | Izipay | Niubiz | Mercado Pago |
|---|---|---|---|---|
| Yape | Sí (botón con celular + código) | Sí [NV] | Anunciado en 2022 [NV] | Sí, documentado (Checkout Pro y API) |
| Plin | [NV] | Sí, QR [NV] | QR presencial [NV] | No encontrado |
| Requisitos | RUC activo [NV si basta DNI] | RUC [NV] | RUC, cuenta bancaria [NV] | Persona natural con DNI [NV] |
| Comisión | Tarifario oficial 2026: máx. 4.20% tarjetas nacionales, 4.99% extranjeras (sin aclarar IGV) | 2.99–3.99% + IGV [NV] | No publicada | 3.0–3.99% [NV] |
| Pruebas | Tarjetas de prueba públicas y Yape de prueba | Entorno de pruebas [NV] | [NV] | Credenciales y datos de prueba públicos |
| Web | Checkout JS | Formulario incrustado (Lyra) | [NV] | SDK JS + SDK Node + Bricks (React) |
| Webhooks | Sí | IPN con firma | [NV] | Sí |

## Yape
- No hay API pública de Yape para comercios: se cobra a través de una pasarela.
- El QR personal o de negocio no avisa automáticamente: alguien valida cada pago a mano. Sirve para empezar, no para un sistema automático.

## WhatsApp Cloud API (Meta)
- Se paga por mensaje entregado según categoría (marketing, utility, authentication, service).
- Fuera de la ventana de 24 h solo se envían plantillas aprobadas.
- Perú tiene tarifas propias en soles desde 2026; montos exactos en las tablas de Meta. Referencia de terceros [NV]: utility ≈ S/ 0.10, marketing ≈ S/ 0.23.
- Requisitos: Meta Business, número dedicado, método de pago y plantillas aprobadas.

## Fuentes
- https://www.culqi.com/static/files/tarifario_abril_26.pdf
- https://docs.culqi.com/es/documentacion/pagos-online/tarjetas-de-prueba/
- https://www.mercadopago.com.pe/developers/es/docs/checkout-api/integration-configuration/yape
- https://mercadopago.com.pe/developers/en/docs/checkout-pro/landing
- https://github.com/izipay-pe
- https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing
