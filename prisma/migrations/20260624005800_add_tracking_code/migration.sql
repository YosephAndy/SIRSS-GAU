-- Agregar columna trackingCode a Incident
ALTER TABLE "Incident" ADD COLUMN "trackingCode" TEXT;

-- Crear indice unico (solo si no existen duplicados)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'Incident_trackingCode_key'
  ) THEN
    ALTER TABLE "Incident" ADD CONSTRAINT "Incident_trackingCode_key" UNIQUE ("trackingCode");
  END IF;
END $$;