import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const drivers = await prisma.user.findMany({
      where: {
        role: { name: 'DRIVER' }
      },
      include: {
        role: true,
        driverProfile: true,
        assignedRoutes: {
          include: { route: true },
          orderBy: { date: 'desc' },
          take: 5,
        },
      },
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json(drivers)
  } catch (error) {
    console.error('[API_DRIVERS_GET]', error)
    return new NextResponse('Internal Error', { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { name, email, password, licensePlate, phone } = body

    if (!name || !email || !password || !licensePlate || !phone) {
      return new NextResponse('Missing fields', { status: 400 })
    }

    const bcrypt = require('bcrypt')
    const hashedPassword = await bcrypt.hash(password, 10)

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email }
    })

    if (existingUser) {
      return new NextResponse('Email already exists', { status: 400 })
    }

    const driverRole = await prisma.role.findUnique({
      where: { name: 'DRIVER' }
    })

    if (!driverRole) {
      return new NextResponse('Driver role not found', { status: 500 })
    }

    const newDriver = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        roleId: driverRole.id,
        driverProfile: {
          create: {
            licensePlate,
            phone,
          }
        }
      },
      include: {
        driverProfile: true,
        role: true,
      }
    })

    return NextResponse.json(newDriver, { status: 201 })
  } catch (error) {
    console.error('[API_DRIVERS_POST]', error)
    return new NextResponse('Internal Error', { status: 500 })
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')

    if (!id) {
      return new NextResponse('Driver ID is required', { status: 400 })
    }

    // Delete in transaction to handle relations
    await prisma.$transaction([
      prisma.gPSReading.deleteMany({ where: { driverId: id } }),
      prisma.assignedRoute.deleteMany({ where: { driverId: id } }),
      prisma.session.deleteMany({ where: { userId: id } }),
      prisma.driverProfile.deleteMany({ where: { userId: id } }),
      prisma.user.delete({ where: { id } })
    ])

    return new NextResponse(null, { status: 204 })
  } catch (error) {
    console.error('[API_DRIVERS_DELETE]', error)
    return new NextResponse('Internal Error', { status: 500 })
  }
}