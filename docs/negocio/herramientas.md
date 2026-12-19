# Herramientas: todo en la nube, en pocos lugares

Regla: **un lugar para el negocio, un lugar para el código, un lugar para el diseño.** Nada importante vive solo en tu PC.

## El stack de trabajo recomendado

| Necesidad | Herramienta | Por qué | Costo para empezar |
|---|---|---|---|
| ⭐ Centro del negocio: clientes, propuestas, avances, notas | **Notion** | Un solo espacio para CRM, propuestas y una página compartida por cliente | Gratis |
| Tareas de desarrollo | **GitHub Projects + Issues** | Vive junto al código; cada tarea se cierra con un commit o PR | Gratis |
| Código y portafolio | **GitHub** (`pieersx`) | Tu vitrina técnica | Gratis |
| Publicar webs y avances | **Vercel** | Cada rama genera un link de prueba para el cliente | Gratis (Hobby) |
| Base de datos, login, archivos | **Supabase** | PostgreSQL gestionado, autenticación y tiempo real | Gratis |
| Diseño: pantallas, logos y flyers | **Figma** | Prototipos que el cliente prueba en su celular; Claude Code lo lee y lo edita con su conector | Gratis / Pro |
| Diagramas para el cliente | **FigJam** o **draw.io** | Mapas de recorrido y cronogramas | Gratis |
| Reuniones | **Cal.com** + Google Meet | El cliente agenda solo | Gratis |
| Videos de avance | **Loom** | Videos de 2 min en lugar de reuniones | Gratis (límite de minutos) |
| Correo profesional | **Google Workspace** o **Zoho Mail** con tu dominio | `hola@tudominio` da confianza | Pago (Zoho tiene plan gratis) |
| Contraseñas y accesos de clientes | **Bitwarden** | Nunca guardes accesos en notas | Gratis |
| Archivos del cliente (logos, fotos) | **Google Drive**, una carpeta por cliente, enlazada desde Notion | | Gratis |

### ¿Linear o Notion?

| | Notion | Linear |
|---|---|---|
| Fuerte en | Documentos, CRM, páginas para el cliente | Tareas de desarrollo, ciclos, velocidad |
| El cliente puede verlo | ✅ Página pública o compartida | ❌ Pensado para el equipo |
| Integración con GitHub | Básica | Excelente |

**⭐ Recomendación:** empieza con **Notion + GitHub Projects**. Agrega Linear solo si llegas a 3 o más proyectos a la vez o trabajas con otra persona. Dos gestores de tareas desde el día uno es duplicar trabajo.

## Diseño gráfico: qué va en Figma y qué en código (decisión 106)

Regla: **si es único y el Cliente lo tiene que aprobar, Figma; si cambia seguido o se repite, código.** Siempre se entrega un archivo estándar.

| Pieza | Dónde se hace | Qué entregas |
|---|---|---|
| Logo | Figma | SVG, PNG y favicon |
| Flyer de un Evento con datos que cambian | Código (HTML a PNG con Playwright, `bun run og`) | PNG en cada medida |
| Flyer o post único | Figma | PNG |
| Tarjeta de presentación | Figma o HTML a PDF | PDF con sangrado |
| Foto de producto | La del Cliente, con el fondo quitado (`sharp`, `rembg`) | WebP para la web |
| Fondos y ambientes | IA de imágenes, con aviso de créditos y licencia en `CREDITOS.md` | WebP |
| Piezas que el Cliente edita solo | Canva, en la cuenta del Cliente | 3 plantillas |

- **No se usan** Midjourney, Illustrator ni Photoshop: Claude Code no los controla. Si un Cliente exige `.ai` o `.psd`, se abre el SVG en Illustrator o Affinity y se guarda ahí.
- **Impresión seria** (CMYK, gigantografías): se exporta SVG o PDF y la imprenta lo convierte.
- **Figma:** el conector crea y edita archivos aunque el asiento diga «View». Un equipo o proyecto por Cliente antes de trabajar con uno real.

## Estructura en Notion (créala una vez)

```
PX Studio (espacio)
├── 📇 Clientes (base de datos: CRM)
│     Estado: Prospecto → Propuesta enviada → En curso → Soporte → Cerrado
│     Campos: rubro, paquete, monto, % pagado, próxima acción, fecha
├── 📄 Propuestas (base de datos, usa docs/negocio/propuesta-plantilla.md)
├── 🧑‍💼 Portal por cliente (una página compartida con cada cliente)
│     ├── Cronograma
│     ├── Avances semanales
│     ├── Lo que necesito de ti (pendientes del cliente)
│     └── Accesos y entregables
├── 📚 Plantillas (descubrimiento, avance semanal, acta de entrega)
└── 💰 Finanzas (cobros, gastos, recibos por honorarios)
```

## Estructura en GitHub

| Repositorio | Visibilidad | Contenido |
|---|---|---|
| `pieersx/px-studio` | **Público** | Este proyecto: portafolio, tarjeta y demos |
| `pieersx/pieersx` | Público | README de perfil con link al portafolio y a las demos |
| `pieersx/cliente-<negocio>` | **Privado** | Código de cada cliente (nunca público sin permiso) |

- Cuando tengas 2 o más clientes, crea una **organización de GitHub** gratis (`px-studio`) para separar clientes de tus proyectos personales.
- Marca este repo como **template** para empezar cada cliente con "Use this template".
- Fija (pin) en tu perfil: `px-studio` y 2 proyectos técnicos fuertes.

## Tu rutina semanal

| Día | Qué hacer |
|---|---|
| Lunes | Revisar el CRM en Notion: próximas acciones y cobros pendientes |
| Martes a jueves | Desarrollo (bloques de 3–4 h sin redes) |
| Viernes | Avance a cada cliente (link + video) y actualizar su portal |
| Sábado (1 h) | Prospección: 10 mensajes a negocios de un rubro, con el link de la demo |
