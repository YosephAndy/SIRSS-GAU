import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const users = await prisma.user.findMany({
      include: {
        role: true,
        driverProfile: true,
        citizenProfile: true,
      },
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json(users)
  } catch (error) {
    console.error('[API_USERS_GET]', error)
    return new NextResponse('Internal Error', { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { email, name, password, roleName } = body

    if (!email || !name || !password || !roleName) {
      return new NextResponse('Missing fields', { status: 400 })
    }

    const role = await prisma.role.findUnique({
      where: { name: roleName }
    })

    if (!role) {
      return new NextResponse('Invalid role', { status: 400 })
    }

    const existingUser = await prisma.user.findUnique({
      where: { email }
    })

    if (existingUser) {
      return new NextResponse('Email already exists', { status: 400 })
    }

    // require bcrypt
    const bcrypt = await import('bcrypt')
    const hashedPassword = await bcrypt.hash(password, 10)

    const user = await prisma.user.create({
      data: {
        email,
        name,
        password: hashedPassword,
        roleId: role.id,
        ...(roleName === 'DRIVER' ? {
          driverProfile: {
            create: {
              licensePlate: 'TBD',
              phone: 'TBD',
            }
          }
        } : {})
      },
      include: {
        role: true,
      }
    })

    return NextResponse.json(user)
  } catch (error) {
    console.error('[API_USERS_POST]', error)
    return new NextResponse('Internal Error', { status: 500 })
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const id = searchParams.get('id')

    if (!id) {
      return new NextResponse('Missing User ID', { status: 400 })
    }

    const user = await prisma.user.findUnique({
      where: { id },
      include: { driverProfile: true, citizenProfile: true }
    })

    if (!user) {
      return new NextResponse('User not found', { status: 404 })
    }

    if (user.driverProfile) {
      await prisma.driverProfile.delete({ where: { userId: id } })
    }
    if (user.citizenProfile) {
      await prisma.citizenProfile.delete({ where: { userId: id } })
    }

    await prisma.user.delete({
      where: { id }
    })

    return new NextResponse('User deleted', { status: 200 })
  } catch (error) {
    console.error('[API_USERS_DELETE]', error)
    return new NextResponse('Internal Error', { status: 500 })
  }
}