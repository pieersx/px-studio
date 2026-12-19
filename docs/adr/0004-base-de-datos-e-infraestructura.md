# Reglas de base de datos e infraestructura para todo Cliente con datos reales

Todo Cliente con datos reales (pedidos, reservas, entradas, pagos) sigue estas cinco reglas. Las Demos no las necesitan (ver decisión 18: no usan base de datos).

1. **Un proyecto de Supabase por Cliente**, a nombre del Cliente (ADR 0002). Nunca se mezclan datos de dos Clientes en un mismo proyecto.
2. **Migraciones SQL versionadas en el repo** del Cliente (`supabase/migrations/`). Ningún cambio de tablas se hace a mano en el panel de Supabase.
3. **RLS activado en todas las tablas** desde la primera migración; una tabla sin políticas no se publica.
4. **Entorno de prueba separado del de producción**: la rama de vista previa de Vercel apunta a un proyecto de Supabase de prueba, nunca al de producción.
5. **Backups diarios** en el plan de Supabase del Cliente, con su costo dentro del Mantenimiento mensual. Un Cliente con datos reales no se queda en el plan gratuito.

Además, cada proyecto publicado tiene **aviso de errores** (Sentry o el de Vercel) y un **chequeo de que la web está arriba** con alerta a Piers por WhatsApp o correo. Enterarse antes que el dueño es lo que justifica cobrar Mantenimiento.

## Consecuencias

- El costo de Supabase con backups y el de monitoreo se trasladan en el Mantenimiento (complementa ADR 0001).
- Subir a Premium o a un Cliente con más carga no cambia estas reglas; solo el plan contratado.
- Un backend en Go o Rust sigue fuera del stack hasta que un Cliente concreto necesite mucha carga (no aporta nada visible en la interfaz).
