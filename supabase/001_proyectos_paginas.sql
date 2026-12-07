-- Ejecutar UNA vez en SQL Editor del proyecto Supabase destinado a FotoListo.
-- No elimina ni modifica tablas existentes. Si ya existen estos nombres, revisar antes.
BEGIN;
CREATE TABLE public.proyectos (
  id uuid PRIMARY KEY,
  nombre varchar(120) NOT NULL CHECK (length(trim(nombre)) > 0),
  propietario_hash char(64) NOT NULL CHECK (propietario_hash ~ '^[a-f0-9]{64}$'),
  edicion_hash char(64) NOT NULL CHECK (edicion_hash ~ '^[a-f0-9]{64}$'),
  plantilla_id uuid,
  version integer NOT NULL DEFAULT 0 CHECK (version >= 0),
  creado_en timestamptz NOT NULL DEFAULT now(),
  actualizado_en timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX proyectos_propietario ON public.proyectos(propietario_hash);
CREATE TABLE public.paginas (
  id uuid PRIMARY KEY,
  proyecto_id uuid NOT NULL REFERENCES public.proyectos(id) ON DELETE CASCADE,
  titulo varchar(120) NOT NULL CHECK (length(trim(titulo)) > 0),
  indicaciones varchar(2000) NOT NULL DEFAULT '',
  posicion smallint NOT NULL CHECK (posicion BETWEEN 0 AND 14),
  rotacion smallint NOT NULL DEFAULT 0 CHECK (rotacion IN (0,90,180,270)),
  creado_en timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT paginas_orden UNIQUE (proyecto_id, posicion) DEFERRABLE INITIALLY DEFERRED
);
ALTER TABLE public.proyectos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.paginas ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.proyectos, public.paginas FROM PUBLIC, anon, authenticated;
-- Rol dedicado, sin acceso de navegador ni permiso para alterar el esquema.
CREATE ROLE fotolisto_server NOLOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT;
GRANT USAGE ON SCHEMA public TO fotolisto_server;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.proyectos, public.paginas TO fotolisto_server;
CREATE POLICY servidor_proyectos ON public.proyectos TO fotolisto_server USING (true) WITH CHECK (true);
CREATE POLICY servidor_paginas ON public.paginas TO fotolisto_server USING (true) WITH CHECK (true);
CREATE TABLE public.limpieza_anotaciones (
  id uuid PRIMARY KEY,
  proyecto_id uuid NOT NULL,
  pagina_id uuid,
  solicitante_hash char(64) NOT NULL CHECK (solicitante_hash ~ '^[a-f0-9]{64}$'),
  creado_en timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX limpieza_solicitante ON public.limpieza_anotaciones(solicitante_hash);
ALTER TABLE public.limpieza_anotaciones ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.limpieza_anotaciones FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, DELETE ON public.limpieza_anotaciones TO fotolisto_server;
CREATE POLICY servidor_limpieza ON public.limpieza_anotaciones TO fotolisto_server USING (true) WITH CHECK (true);
COMMIT;
-- El administrador configura LOGIN y una contraseña única mediante su sesión privada.
-- No guardar esa contraseña en esta migración, documentos, chat o historial publicado.
-- La API verifica propietario/enlace en CADA lectura y escritura; no usar este rol en cliente.
