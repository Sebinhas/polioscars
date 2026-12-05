# Los Poli Oscars 🏆

Premios de fin de año del balonmano del Poli (femenino y masculino). Votación por categoría, una vez por persona, con panel de admin.

**Stack:** React + Vite + Tailwind (en Vercel) y Supabase (login, base de datos y seguridad).

---

## Ponerla en línea (una sola vez)

### 1. Crear el proyecto en Supabase
1. Entra a [supabase.com](https://supabase.com), crea un proyecto gratis y guarda la contraseña de la base de datos.
2. Ve a **Authentication → Sign In / Providers → Email** y **apaga "Confirm email"**. Así el registro es inmediato.
3. En **Project Settings → API** copia la **Project URL** y la **anon public key**.

### 2. Subir las tablas y la seguridad
Desde esta carpeta:
```bash
npx supabase login
npx supabase link --project-ref TU_PROJECT_REF   # el código que sale en la URL del proyecto
npx supabase db push                               # aplica supabase/migrations/*
```
> `supabase/seed.sql` trae datos de ejemplo **solo para desarrollo local** y `db push` no lo sube.

### 3. Crear la cuenta del admin
El admin es una cuenta aparte, solo para administrar, y **no vota**.
1. Cuando la página esté publicada (paso 4), regístrate con el correo del admin (ej. `admin.polioscars@…`).
2. En Supabase → **SQL Editor**, ejecuta:
   ```sql
   update public.profiles set role = 'admin' where email = 'CORREO_DEL_ADMIN';
   ```
3. Cierra sesión y vuelve a entrar con esa cuenta: te lleva directo al **Panel de la Academia**.

Tu cuenta de jugador la creas aparte, registrándote como cualquier votante.

### 4. Publicar en Vercel
1. Sube este repo a GitHub.
2. En [vercel.com](https://vercel.com) → **Add New → Project** → importa el repo (Vercel detecta Vite solo).
3. En **Environment Variables** agrega:
   - `VITE_SUPABASE_URL` = la Project URL
   - `VITE_SUPABASE_ANON_KEY` = la anon public key
4. **Deploy**. Comparte el link por el grupo de WhatsApp 🎉

---

## Durante los premios

- **Crear categorías y nominados:** Panel → *Jugadores* (agrega a todos por nombre) → *Categorías* → *Nueva categoría* → *Nominados*.
- **Cerrar votaciones:** Panel → *Resultados* → interruptor. Con las votaciones cerradas la base de datos rechaza votos nuevos.
- **Voto sospechoso:** Panel → *Votos* → *Borrar voto* (esa persona puede volver a votar en esa categoría) o *Borrar cuenta* (se va con todos sus votos).
- **Alguien olvidó su contraseña:** Supabase → **Authentication → Users** → busca el correo → *Send password recovery* o bórralo para que se registre de nuevo. (No hay pantalla de recuperación en la página.)

> Ojo: si borras una categoría, un jugador o quitas un nominado, también se borran los votos asociados.

---

## Desarrollo local

Requiere Node 22 y Docker Desktop abierto.

```bash
npm install
npx supabase start          # levanta Supabase local (copia la API URL y anon key en .env)
cp .env.example .env
npm run dev
```

Pruebas:
```bash
npm test                    # lógica y pantallas (Vitest)
npx supabase test db        # seguridad de la base de datos (pgTAP)
npx playwright test         # revisión en celular de 360px (necesita Supabase local + seed)
```

> En Windows con WSL, si `127.0.0.1:5432x` no responde, usa `[::1]`: `VITE_SUPABASE_URL=http://[::1]:54321` y
> `npx supabase test db --db-url postgresql://postgres:postgres@[::1]:54322/postgres`.
