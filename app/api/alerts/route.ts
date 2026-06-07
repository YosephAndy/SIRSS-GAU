import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const alerts = await prisma.alert.findMany({
      include: { zone: true },
      orderBy: { sentAt: 'desc' },
      take: 50,
    })

    return NextResponse.json(alerts)
  } catch (error) {
    console.error('[API_ALERTS_GET]', error)
    return new NextResponse('Internal Error', { status: 500 })
  }
}