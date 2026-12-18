# Que no parezca hecho por IA: checklist de calidad visual

Lo que delata a una web generada en serie: degradados morados, tarjetas de vidrio en todas partes, emojis como iconos, textos genéricos ("Soluciones innovadoras para tu negocio"), todas las secciones iguales y animaciones que rebotan sin motivo.

## Reglas de este estudio

### Identidad
- [ ] **Un color de acento**, no cinco. El resto: un fondo y un color de texto con 2–3 tonos.
- [ ] **Tipografía con carácter**: una para títulos (serif, grotesca o display) y una neutra para texto. Cada cliente tiene la suya.
- [ ] Textura o detalle propio (grano, líneas, formas del rubro) en lugar de degradados genéricos.

### Contenido
- [ ] **Textos reales del negocio**: precios en soles, dirección, horarios, nombres de platos y barberos. Nada de "Lorem ipsum" ni "Servicio 1".
- [ ] Titulares que hablan del resultado del cliente final ("Tu silla, sin esperar"), no de la tecnología.
- [ ] Fotos reales del local y los productos. Si no hay, contrata una sesión o usa ilustración; evita fotos de stock obvias.

### Composición
- [ ] Ritmo variado: alterna secciones claras/oscuras, columnas asimétricas y tamaños de texto muy contrastados.
- [ ] Mucho espacio en blanco. Si dudas, quita un elemento.
- [ ] Grid consistente (contenedor de 1280 px, márgenes de 20/40 px).

### Movimiento
- [ ] Animaciones **cortas (200–700 ms)** con curva suave (`cubic-bezier(0.16, 1, 0.3, 1)`).
- [ ] Animar solo lo que comunica algo: aparece un pedido, avanza un paso, cambia una categoría.
- [ ] Respeta "reducir movimiento" del sistema (`MotionConfig reducedMotion="user"`).

### Uso
- [ ] Primero celular: botones de 44 px mínimo, acción principal al alcance del pulgar.
- [ ] Contraste AA como mínimo. Navegable con teclado.
- [ ] Lighthouse móvil ≥ 90 en rendimiento y accesibilidad.
- [ ] Estados vacíos, de carga y de error diseñados (no solo el caso feliz).

## Librerías de UI y animación (diciembre 2026)

| Uso | Librería | Cuándo |
|---|---|---|
| Base de estilos | **Tailwind CSS v4** | Siempre |
| Componentes accesibles | **shadcn/ui** (Radix / Base UI) | Paneles, formularios, diálogos, tablas |
| Animación de interfaz | **Motion** (`motion/react`) | Transiciones, gestos, layout, scroll |
| Animación de escena | **GSAP** + ScrollTrigger | Landings muy narrativas, líneas de tiempo complejas |
| Scroll suave | **Lenis** | Landings editoriales (no en paneles) |
| Iconos | **Lucide** | Siempre, en lugar de emojis |
| Gráficos del panel | **Recharts** o **Tremor** | Reportes de ventas |
| 3D (opcional) | **React Three Fiber** | Solo si el cliente lo justifica (discoteca, producto) |

> ⚠️ Más librerías no es más calidad. La calidad viene de la tipografía, el espacio y los textos reales.
