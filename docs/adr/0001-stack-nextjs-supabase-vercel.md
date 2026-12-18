# Stack fijo para todos los Clientes: Next.js, Supabase y Vercel

Todas las Demos y todos los proyectos de Clientes usan Next.js (TypeScript, Tailwind, shadcn/ui, Motion) con Supabase para datos y autenticación y Vercel para publicar. Un solo stack permite reutilizar las Demos como punto de partida, mantener a varios Clientes a la vez y dar enlaces de prueba por rama en cada Avance. Se descartaron WordPress (rápido, pero difícil de lograr la calidad visual y las Funciones clave a medida) y Laravel con hosting propio (más mantenimiento de servidores por Cliente).

## Consecuencias

- Cambiar de base de datos o de hosting en un Cliente ya publicado cuesta una migración; por eso el stack no se negocia por proyecto.
- Los costos de Vercel y Supabase crecen con el uso del Cliente y se trasladan en el Mantenimiento.
