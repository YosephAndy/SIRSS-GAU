import { NextRequest, NextResponse } from 'next/server'
import { incidentReportSchema } from '@/features/incidents/schemas/incident-report.schema'
import { createIncidentReport } from '@/features/incidents/services/incident.service'
import type { ApiResponse } from '@/types/api-response'

type IncidentResponse = ApiResponse<{
  id: number
  type: string
  location: string
  description: string
  photoName?: string
  photoType?: string
  createdAt: string | null
  updatedAt: string | null
}>

export async function POST(request: NextRequest): Promise<NextResponse<IncidentResponse>> {
  try {
    const formData = await request.formData()
    const photoEntry = formData.get('photo')
    const isFile = photoEntry instanceof File

    const payload = {
      type: formData.get('type'),
      location: formData.get('location'),
      description: formData.get('description'),
      photoName: isFile ? photoEntry.name : undefined,
      photoType: isFile ? photoEntry.type : undefined,
    }

    const validation = incidentReportSchema.safeParse(payload)
    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          error: 'Datos de formulario invÃ¡lidos',
          statusCode: 400,
        },
        { status: 400 }
      )
    }

    const incident = await createIncidentReport(validation.data)

    return NextResponse.json({
      success: true,
      data: {
        id: incident.id,
        type: String(incident.type),
        location: validation.data.location,
        description: incident.description ?? '',
        photoName: undefined,
        photoType: undefined,
        createdAt: incident.createdAt
          ? incident.createdAt instanceof Date
            ? incident.createdAt.toISOString()
            : String(incident.createdAt)
          : null,
        updatedAt: incident.resolvedAt
          ? incident.resolvedAt instanceof Date
            ? incident.resolvedAt.toISOString()
            : String(incident.resolvedAt)
          : null,
      },
    })
  } catch (error) {
    console.error('Error en /api/incidents:', error)
    if (process.env.NODE_ENV !== 'production') {
      const message = (error as Error)?.message || String(error)
      return NextResponse.json(
        {
          success: false,
          error: `Error interno al guardar el incidente: ${message}`,
          statusCode: 500,
        },
        { status: 500 }
      )
    }

    return NextResponse.json(
      {
        success: false,
        error: 'Error interno al guardar el incidente',
        statusCode: 500,
      },
      { status: 500 }
    )
  }
}
