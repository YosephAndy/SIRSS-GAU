import { NextRequest, NextResponse } from 'next/server'
import { getSchedulesByZoneOrStreet } from '@/features/schedules/services/schedule.service'
import { scheduleSearchSchema } from '@/features/schedules/schemas/schedule-api.schema'
import type { ApiResponse } from '@/types/api-response'
import type { ScheduleWithZone } from '@/features/schedules/types/schedule.types'

/**
 * GET /api/schedules
 * Endpoint público para obtener los horarios de recolección.
 * Permite filtrar por zona, nombre de calle o tipo de residuo.
 */
export async function GET(
  request: NextRequest
): Promise<NextResponse<ApiResponse<ScheduleWithZone[]>>> {
  try {
    const searchParams = request.nextUrl.searchParams
    
    // Parseamos los parámetros validados por Zod
    const filters = scheduleSearchSchema.parse({
      zoneId: searchParams.get('zoneId') || undefined,
      streetName: searchParams.get('streetName') || undefined,
      wasteType: searchParams.get('wasteType') || undefined,
      includeInactive: searchParams.get('includeInactive') || undefined,
    })

    // Llamamos a la lógica de negocio (Feature)
    const schedules = await getSchedulesByZoneOrStreet(filters)

    return NextResponse.json({
      success: true,
      data: schedules,
    })
  } catch (error) {
    console.error('Error in /api/schedules:', error)
    
    return NextResponse.json(
      {
        success: false,
        error: 'Error al obtener los horarios de recolección',
        statusCode: 500,
      },
      { status: 500 }
    )
  }
}
