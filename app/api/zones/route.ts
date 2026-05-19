import { NextRequest, NextResponse } from 'next/server'
import { getAllZones } from '@/features/zones/services/zone.service'
import type { ApiResponse } from '@/types/api-response'
import type { ZoneRecord } from '@/features/zones/types/zone.types'

/**
 * GET /api/zones
 * Endpoint público para obtener todas las zonas geográficas activas.
 * Se utiliza principalmente para popular los `<select>` de filtrado en el frontend.
 */
export async function GET(
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  request: NextRequest
): Promise<NextResponse<ApiResponse<ZoneRecord[]>>> {
  try {
    const zones = await getAllZones()

    return NextResponse.json({
      success: true,
      data: zones,
    })
  } catch (error) {
    console.error('Error in /api/zones:', error)
    
    return NextResponse.json(
      {
        success: false,
        error: 'Error al obtener las zonas',
        statusCode: 500,
      },
      { status: 500 }
    )
  }
}
