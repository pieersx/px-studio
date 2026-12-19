# Las palabras del negocio van en español en el código; lo técnico, en inglés

Todo lo que ve el Usuario final (textos, URLs y metadatos) va en español de Perú. En el código, las palabras del negocio se escriben en español tal como están en `GLOSSARY.md` (`Pase`, `Cupo`, `Box`, `adelanto`, `soles`), y lo técnico genérico queda en inglés como lo dejan el framework y las librerías (`useState`, `props`, `page.tsx`). Los nombres del código no influyen en el SEO, que solo lee lo que se muestra. Traducir el negocio al inglés obligaría a elegir entre sinónimos que el glosario prohíbe (¿Cupo es `quota`, `stock` o `capacity`?), y Claude Code se equivoca menos cuando el código usa las mismas palabras que el glosario.

## Considered Options

- **Todo en inglés:** es lo habitual y facilita contratar programadores de fuera, pero pierde la correspondencia uno a uno con el glosario y obliga a días de cambios sin nada visible. Se replantea solo si el estudio contrata programadores que no hablan español o vende el kit como SaaS fuera del Perú.
