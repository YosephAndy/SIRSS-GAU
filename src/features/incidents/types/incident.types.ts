export type IncidentReportType =
  | 'Basura acumulada'
  | 'Contenedor lleno'
  | 'Camión no pasó'
  | 'Punto crítico'

export type IncidentReportPayload = {
  type: IncidentReportType
  location: string
  description: string
  fileName?: string
  fileType?: string
}
