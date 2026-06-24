import { NextRequest, NextResponse } from 'next/server'
import { getAllSchedules } from '@/features/schedules/services/schedule.service'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const zonaParam = searchParams.get('zona') || searchParams.get('zoneId')
    const search = searchParams.get('search')
    const streetName = searchParams.get('streetName')

    const allSchedules = await getAllSchedules()

    if (zonaParam) {
      const filtered = allSchedules.filter(s => String(s.zoneId) === zonaParam)
      return NextResponse.json(filtered)
    }

    if (streetName) {
      const term = streetName.toLowerCase().trim()
      const filtered = allSchedules.filter(s =>
        s.referenceStreet?.toLowerCase().includes(term) ||
        s.referencePoint?.toLowerCase().includes(term)
      )
      return NextResponse.json(filtered)
    }

    if (search) {
      const term = search.toLowerCase()
      const filtered = allSchedules.filter(s =>
        s.zone?.name.toLowerCase().includes(term) ||
        s.referenceStreet?.toLowerCase().includes(term) ||
        s.referencePoint?.toLowerCase().includes(term)
      )
      return NextResponse.json(filtered)
    }

    return NextResponse.json(allSchedules)
  } catch (error) {
    console.error('Error en GET /api/schedules:', error)
    return new NextResponse('Internal Error', { status: 500 })
  }
}