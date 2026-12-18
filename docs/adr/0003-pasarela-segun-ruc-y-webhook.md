# Pasarela de pago según el RUC del Cliente, confirmada siempre por webhook

Para un Cliente sin RUC se integra Mercado Pago (tarjetas y Yape, sandbox público, SDK oficial de Node); para un Cliente con RUC, Culqi (comisiones oficiales publicadas, botón Yape), o Izipay si además pide Plin. Yape no ofrece una API pública para comercios y su QR manual no confirma pagos solo, por eso no se usa como pasarela. En todos los casos un pago se da por bueno únicamente cuando llega el webhook de la pasarela y el servidor lo verifica; el regreso del navegador a la web nunca confirma un pago.

## Consecuencias

- Cambiar de pasarela con un Cliente en producción obliga a rehacer el checkout y los webhooks: se elige en la Propuesta.
- Antes del primer Cliente hay que confirmar con cada pasarela los requisitos de afiliación de una persona natural (solo verificado en fuentes no oficiales).
- Detalle y fuentes en `docs/negocio/pagos.md`.
