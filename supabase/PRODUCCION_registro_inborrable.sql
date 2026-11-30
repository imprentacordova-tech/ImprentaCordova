-- =============================================================================
-- REGISTRO DE ACTIVIDAD INBORRABLE (activity_log)
-- =============================================================================
-- Hoy cualquiera con la clave pública puede BORRAR o CAMBIAR el registro de
-- actividad (la auditoría). Este script deja que el panel siga escribiendo y
-- leyendo, pero nadie puede borrar ni modificar filas desde el navegador.
--
-- Se puede correr YA (no depende del corte): el panel ya no borra el registro.
-- La limpieza de entradas de más de 90 días se hace con el bloque opcional de abajo.
-- =============================================================================

BEGIN;

ALTER TABLE activity_log ENABLE ROW LEVEL SECURITY;

DO $$
DECLARE pol record;
BEGIN
  FOR pol IN SELECT policyname FROM pg_policies WHERE schemaname = 'public' AND tablename = 'activity_log'
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.activity_log;', pol.policyname);
  END LOOP;
END $$;

CREATE POLICY "activity_log_leer" ON public.activity_log FOR SELECT USING (true);
CREATE POLICY "activity_log_agregar" ON public.activity_log FOR INSERT WITH CHECK (true);

REVOKE UPDATE, DELETE, TRUNCATE ON TABLE public.activity_log FROM anon, authenticated;

COMMIT;

-- Comprobación: deben aparecer solo activity_log_leer y activity_log_agregar.
SELECT policyname, cmd FROM pg_policies WHERE schemaname = 'public' AND tablename = 'activity_log';

-- OPCIONAL: para borrar a mano entradas de más de 90 días (lo hace el dueño, no el panel):
--   DELETE FROM activity_log WHERE "timestamp" < now() - interval '90 days';
