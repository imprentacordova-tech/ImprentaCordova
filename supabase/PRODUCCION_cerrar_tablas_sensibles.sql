-- =============================================================================
-- CERRAR `users` Y `sri_credentials` A LA CLAVE PÚBLICA
-- =============================================================================
-- Hoy cualquiera que abra el sitio puede leer `users` (incluidas las contraseñas)
-- con la clave pública de Supabase que viaja en la página. Este script lo cierra.
--
-- CORRER SOLO DESPUÉS DEL CORTE, es decir cuando ya se cumplió TODO esto:
--   1. En Render están SESSION_SECRET, SUPABASE_URL y SUPABASE_SERVICE_ROLE_KEY.
--   2. Todos los operadores entran con el login del servidor (Gestión de Usuarios
--      no muestra ningún aviso rojo).
--   3. En Vercel está VITE_LOGIN_LEGACY=false y se volvió a publicar el sitio.
-- Si se corre antes, el login de respaldo deja de funcionar.
--
-- Después de esto `users` solo se lee y escribe desde el servidor (service role,
-- que ignora RLS). Gestión de Usuarios ya usa el servidor cuando hay sesión.
-- Para volver atrás: ver el bloque "DESHACER" al final.
-- =============================================================================

BEGIN;

ALTER TABLE users ENABLE ROW LEVEL SECURITY;

-- Quita TODAS las políticas existentes de `users` (la abierta "Allow all app
-- operations", "Allow everything for now" o cualquier otra).
DO $$
DECLARE pol record;
BEGIN
  FOR pol IN SELECT policyname FROM pg_policies WHERE schemaname = 'public' AND tablename = 'users'
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.users;', pol.policyname);
  END LOOP;
END $$;

-- Sin políticas + RLS activo = anon y authenticated no ven ni tocan nada.
REVOKE ALL ON TABLE public.users FROM anon, authenticated;

-- Lo mismo para las claves del SRI de los clientes (sri_credentials): desde ahora
-- solo las lee y guarda el servidor, con la sesión del operador.
DO $$
DECLARE pol record;
BEGIN
  FOR pol IN SELECT policyname FROM pg_policies WHERE schemaname = 'public' AND tablename = 'sri_credentials'
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.sri_credentials;', pol.policyname);
  END LOOP;
END $$;
ALTER TABLE sri_credentials ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.sri_credentials FROM anon, authenticated;

COMMIT;

-- Comprobación: tiene que devolver 0 filas.
SELECT tablename, policyname FROM pg_policies WHERE schemaname = 'public' AND tablename IN ('users', 'sri_credentials');

-- =============================================================================
-- DESHACER (solo si algo salió mal y hay que volver al login de respaldo):
--   GRANT ALL ON TABLE public.users TO anon, authenticated;
--   CREATE POLICY "Allow all app operations" ON public.users FOR ALL USING (true) WITH CHECK (true);
--   GRANT ALL ON TABLE public.sri_credentials TO anon, authenticated;
--   CREATE POLICY "Allow all app operations" ON public.sri_credentials FOR ALL USING (true) WITH CHECK (true);
-- =============================================================================
