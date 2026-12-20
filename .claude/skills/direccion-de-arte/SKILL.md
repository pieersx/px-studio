---
name: direccion-de-arte
description: Define la dirección de arte de un cliente antes de programar su web o sistema (colores, tipografía, ritmo, movimiento). Úsalo al empezar el diseño de un proyecto nuevo o una demo nueva.
---

# Dirección de arte por cliente

Objetivo: que cada cliente se vea como él mismo y que nada parezca hecho en serie por IA.

1. **Brief corto.** Rubro, a quién le vende, qué emoción debe sentir quien lo abre, 2 o 3 referentes que le gustan (y por qué). Si el repo tiene `docs/negocio/calidad-visual.md`, léelo antes.
2. **Una idea visual central** en una frase ("el flyer cobra vida", "tu silla, sin esperar"). Todo responde a ella.
3. **Dos direcciones** distintas como prototipos rápidos (no mockups genéricos). Cada una con: un color de acento, fondo y texto en 2 o 3 tonos, una tipografía con carácter para títulos y una neutra para texto (gratuitas con licencia comercial: Google Fonts, Fontshare), tratamiento de la tipografía como imagen, y textura o detalle propio del rubro.
4. **Pausa:** el cliente o Piers elige una. No construyas las dos.
5. **Tokens** de la elegida (color, tipografía, espaciado, curva de animación) como variables en el proyecto.
6. **Movimiento con propósito:** máximo 3 interacciones "wow", cortas (200–700 ms), y que expliquen algo. Respeta "reducir movimiento".
7. Textos reales del negocio, con voz local y cortos. Fotos reales del local; si no hay, ilustración o sesión, no stock obvio.

8. **Design System del cliente** (cuando hay un cliente que paga o una demo insignia): con la dirección elegida, crea un artefacto de tipo *Design System* (`create_from_type`) con los tokens (color en el tema oscuro y claro si aplica, escala tipográfica, espaciado, radios, curvas de animación), 6–8 componentes con vista previa y las reglas de uso en una línea cada una. Los mismos tokens viven como variables CSS en el proyecto. Para el cliente, exporta una versión corta (marca, colores, tipografías, 3 reglas) a PDF desde un doc o un deck; no le muestres tokens ni código.
9. **Vara de comparación:** puntúa la pantalla contra 3 portafolios de freelancers de Lima y 2 internacionales (elige y anota cuáles en `calidad-visual.md`; no inventes puntajes sin abrirlos).

Prohibido: degradados morado-azul, tarjetas de vidrio con icono arriba, grilla de "3 beneficios", hero genérico centrado, emojis como iconos, textos que podrían ser de cualquier negocio.

Revisa cada pantalla con la lista de `calidad-visual.md` y compárala en celular contra otra web del rubro.
