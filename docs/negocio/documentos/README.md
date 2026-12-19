# Documentos para Clientes

Contrato (Premium, con anexos) y Hoja de aceptación (Básico y Pro), en PDF con la identidad de la landing.

## Cómo se genera

1. Completa `estudio.json` una sola vez: nombre completo y DNI o RUC. Sin ellos salen espacios en blanco.
2. Copia `ejemplo-cliente.json` a otro nombre y pon los datos del Cliente. Los montos de los Hitos de pago salen de `precio_numero`.
3. Corre `bun run documentos <tu-archivo>.json`.
4. Abre los PDF de `documentos-generados/` y revísalos página por página. Llevan datos personales: esa carpeta no se sube a Git.

Sin archivo de datos, `bun run documentos` genera las versiones en blanco para completar a mano.

## Qué tocar

- El texto vive en `contrato.html` y `hoja-de-aceptacion.html`; el diseño, en `estilo.css`.
- Cada `<section class="pagina">` es una hoja A4. Si el texto no cabe, el comando falla y dice en qué página.
- Los términos siguen [`GLOSSARY.md`](../../../GLOSSARY.md); `bun run comprobar:docs` vigila las palabras vetadas.
