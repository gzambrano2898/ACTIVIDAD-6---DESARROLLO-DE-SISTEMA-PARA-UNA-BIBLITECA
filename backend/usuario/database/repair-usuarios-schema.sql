-- Alinea la tabla existente con la entidad Usuario de TypeORM.
-- Es seguro ejecutarlo más de una vez.
ALTER TABLE IF EXISTS public.usuarios
  ADD COLUMN IF NOT EXISTS fecha_registro TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP;
