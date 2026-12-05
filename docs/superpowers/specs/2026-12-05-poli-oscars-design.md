# Poli Oscars — Documento de diseño

Fecha: 2026-12-05

## Intención

Premios de fin de año, en broma, entre los jugadores de balonmano del Politécnico Colombiano Jaime Isaza Cadavid ("el Poli"), equipos femenino y masculino. Una página web para votar por categoría, con estética de gala de los Oscar pero con humor ("Los Poli Oscars"). Se usa una sola vez. La mayoría entra desde el celular, así que **tiene que verse perfecta en celular**.

## Objetivos

- Votantes: registrarse, iniciar sesión y votar una vez por categoría, en las categorías de ambos equipos.
- Admin: crear categorías, crear deportistas, nominarlos a categorías, ver resultados (ganador y votos por nominado), ver quién votó por quién y borrar votos o cuentas sospechosas.
- Diseño único, colores del Poli (verde y blanco) con acento dorado de "premio".

## No-objetivos

- Verificación de identidad fuerte (confirmar correo, aprobar cuentas). Se confía en el grupo y el admin modera a mano.
- Que los votantes vean resultados. Se revelan en la gala.
- Cambiar un voto ya confirmado.
- Abrir y cerrar las votaciones con fechas automáticas (sí hay un interruptor manual, ver abajo), recuperación de contraseña por correo, notificaciones, varios admins con permisos distintos, multi-idioma.

## Anti-objetivos (sería un fracaso aunque funcione)

- Que en celular se vea apretado, con zoom raro o botones pequeños.
- Que se pueda votar dos veces en la misma categoría, o que un votante pueda crear categorías o ver resultados manipulando la página. La seguridad tiene que estar en la base de datos, no solo en la interfaz.
- Que se vea como una plantilla genérica.

## Restricciones

- Backend: Supabase (Auth + Postgres + Row Level Security), plan gratis.
- Hosting gratis (Vercel).
- Unos 30 a 60 usuarios. Volumen trivial.
- Interfaz en español colombiano, con tono chistoso.

## Enfoques considerados

1. **React + Vite + Tailwind, SPA estática en Vercel, que habla directo con Supabase.** Elegido. Toda la seguridad la ponen las políticas RLS y las restricciones de Postgres. Es liviana, rápida en celular y tiene pocas piezas.
2. Next.js + Supabase. Descartado: la parte de servidor no aporta nada para algo de un solo uso.
3. HTML y JS puros. Descartado: el login, los dos roles y el panel de admin se vuelven difíciles de mantener.

## Lo que decidió el usuario

- **Registro**: nombre, correo, contraseña y confirmación de contraseña. Nada más.
- **Roles**: `votante` y `admin`.
- **Admin**: crea categorías y deportistas (solo nombre) y los nomina a categorías. Ve el ganador y el conteo por categoría. Ve quién votó por quién (nombre y correo del votante) y puede borrar votos.
- **Un voto por persona por categoría.**
- **Anti-trampa**: registro abierto, con moderación manual del admin.
- **Stack**: enfoque 1.
- **Interruptor "Abrir / Cerrar votaciones"** en el panel del admin. Con las votaciones cerradas, el votante ve "Las votaciones cerraron, nos vemos en la gala 🏆" y la base de datos rechaza votos nuevos.
- **El admin NO vota.** Es una cuenta aparte, solo para administrar. El usuario se registra como votante normal con su propia cuenta. Con rol admin solo se ve el panel, y la RLS impide que el admin inserte votos.
- **Fecha límite**: la gala es en una semana, alrededor del 2026-12-12. Orden de construcción: primero la base de datos con su seguridad y el recorrido del votante, después el panel de admin y al final el pulido.
- **Dirección visual "A · Gala de alfombra verde"**: fondo verde profundo en degradado radial, dorado (#e8c46a) como acento, serif de cine para títulos (Playfair Display, cursiva dorada en palabras clave), Inter para el texto, estatuilla dorada propia hecha en CSS/SVG (no la del Oscar real), confeti dorado al confirmar un voto. Las maquetas aprobadas están en `.superpowers/brainstorm/*/content/flujo-gala.html`.

## Propuestas de Claude aceptadas por el usuario ("Dale, avanza")

- Todos votan en las categorías de **ambos** equipos.
- El voto es **definitivo** una vez confirmado.
- Los votantes **no ven resultados**.
- Cada categoría pertenece a un equipo (`femenino` | `masculino`) y tiene sus propios nominados.
- El admin no se crea desde la página: se registra normal y se le cambia el rol a mano en Supabase.
- El admin también puede borrar la cuenta completa de un votante, y se borran sus votos en cascada.

## Pantallas (móvil primero)

**Votante**
1. **Registro / Login**: título "Los Poli *Oscars*", estatuilla, 4 campos y botón "Entrar a la gala". Se alterna entre registro e inicio de sesión.
2. **Tus nominaciones** (inicio): saludo con el nombre, pestañas Masculino / Femenino con progreso (`3/8`), lista de categorías con estado "✓ Votado" o "Votar" y botón "Seguir votando" que lleva a la siguiente categoría pendiente.
3. **Votar categoría**: una por pantalla, con barra de progreso, el texto "Y la nominación es para…", el nombre de la categoría y la lista de nominados (selección única). Botón "Confirmar mi voto" con aviso de que no se puede cambiar.
4. **Voto registrado**: estatuilla, confeti, texto chistoso ("La Academia del Poli agradece…") y botón "Siguiente categoría". Cuando ya votó todo, una pantalla de "¡Votaste en todo!".

**Admin** (misma estética, pestañas)
5. **Resultados**: por equipo y categoría, nominados ordenados por votos, con barras y 🏆 para el ganador. Los empates se muestran como empate.
6. **Categorías**: crear, editar (nombre, equipo, orden), borrar y gestionar sus nominados (elegir deportistas de la lista).
7. **Deportistas**: crear, editar y borrar (solo nombre).
8. **Votos**: tabla de votante (nombre y correo), categoría, nominado y fecha, filtrable por categoría o votante. Botones para borrar un voto y para borrar una cuenta.

## Modelo de datos (Postgres en Supabase)

- `profiles`: `id` (uuid, PK, FK a `auth.users` on delete cascade), `name`, `email`, `role` (`'voter'|'admin'`, default `'voter'`), `created_at`. Se crea con un trigger al registrarse (el nombre viene de `raw_user_meta_data`).
- `categories`: `id`, `name`, `team` (`'femenino'|'masculino'`), `sort_order` (int), `created_at`.
- `athletes`: `id`, `name`, `created_at`.
- `nominations`: `category_id` (FK on delete cascade), `athlete_id` (FK on delete cascade), PK (`category_id`, `athlete_id`).
- `votes`: `id`, `voter_id` (FK a `profiles` on delete cascade), `category_id`, `athlete_id`, `created_at`. **UNIQUE (`voter_id`, `category_id`)**. FK compuesta (`category_id`, `athlete_id`) a `nominations` on delete cascade, para que solo se pueda votar por un nominado de esa categoría.

**Seguridad (RLS)**, con una función `is_admin()` security definer:
- `profiles`: cada usuario lee el suyo y el admin lee todos. Nadie cambia `role` desde el cliente.
- `categories`, `athletes`, `nominations`: lectura para usuarios autenticados, escritura solo admin.
- `settings`: una sola fila (`id = 1`, `voting_open boolean default true`). Lectura para autenticados, update solo admin.
- `votes`: el votante inserta solo con `voter_id = auth.uid()`, si no es admin y si `settings.voting_open = true`. Lee solo los suyos. No hay update. El admin lee todos y borra.
- Los resultados salen de una vista o RPC que solo el admin puede ejecutar.
- Borrar una cuenta: RPC `admin_delete_user(uuid)` security definer que verifica `is_admin()` y borra de `auth.users`. La cascada se lleva el perfil y los votos.

## Decisiones de Claude (menores, el builder puede ajustarlas)

- Si el admin borra un voto, esa persona puede volver a votar en esa categoría (borrar = reiniciar). Para un tramposo se borra la cuenta completa.
- Sin recuperación de contraseña: el admin la cambia a mano en el dashboard de Supabase, y el README lo explica.
- Navegación por rol: un admin va directo al panel y un votante a "Tus nominaciones".
- La confirmación de correo de Supabase Auth se **desactiva**, para que el registro sea inmediato.
- Los deportistas no tienen equipo: el equipo lo define la categoría.
- Borrar un deportista o una categoría pide confirmación y se lleva en cascada nominaciones y votos.
- Las categorías sin nominados no se le muestran al votante.
- Tokens de color: `--verde-900 #03200f`, `--verde-700 #063d22`, `--verde-500 #0f7a43`, `--dorado #e8c46a`, blanco. Si el usuario da el verde exacto del Poli, se ajustan.
- Botones de al menos 44px de alto, respeto de las zonas seguras del celular (`env(safe-area-inset-*)`), sin zoom al enfocar campos (inputs de 16px o más).
- La sesión persiste con el cliente de Supabase (localStorage).
- Las credenciales públicas de Supabase (URL y anon key) van en `.env`, y Vercel las inyecta.

## Lo que queda al builder

- Estructura de componentes, router (react-router), manejo de estado.
- Textos chistosos concretos (microcopy).
- Animación del confeti y transiciones suaves.
- Migraciones SQL versionadas en `supabase/migrations/`.
- Pasos para que el usuario cree el proyecto en Supabase, aplique el SQL, se ponga como admin y despliegue en Vercel (README).
