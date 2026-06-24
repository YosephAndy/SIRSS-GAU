-- Crear tabla IncidentImage para almacenar fotos binarias (bytea) en BD
CREATE TABLE "IncidentImage" (
  "id" SERIAL NOT NULL,
  "incidentId" INTEGER NOT NULL,
  "data" BYTEA NOT NULL,
  "mimeType" TEXT NOT NULL,
  "size" INTEGER NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "IncidentImage_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "IncidentImage_incidentId_idx" ON "IncidentImage"("incidentId");

ALTER TABLE "IncidentImage"
  ADD CONSTRAINT "IncidentImage_incidentId_fkey"
  FOREIGN KEY ("incidentId") REFERENCES "Incident"("id") ON DELETE CASCADE ON UPDATE CASCADE;