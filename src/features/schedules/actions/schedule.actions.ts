'use server'

import { prisma } from '@/lib/prisma'
import { createScheduleSchema, updateScheduleSchema } from '../schemas/schedule.schema'
import { revalidatePath } from 'next/cache'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'
import * as z from 'zod'

export async function createScheduleAction(data: z.infer<typeof createScheduleSchema>) {
  try {
    const session = await getServerSession(authOptions)
    if (!session || session.user?.role?.toUpperCase() !== 'ADMIN') {
      return { success: false, message: 'No tienes permisos para realizar esta accion' }
    }

    const validated = createScheduleSchema.parse(data)

    const schedule = await prisma.schedule.create({
      data: {
        zoneId: validated.zoneId,
        day: validated.day,
        startTime: validated.startTime,
        endTime: validated.endTime,
        referenceStreet: validated.referenceStreet,
        referencePoint: validated.referencePoint,
        serviceLabel: validated.serviceLabel,
        mapLat: validated.mapLat,
        mapLng: validated.mapLng,
      },
    })

    revalidatePath('/api/schedules')
    revalidatePath('/dashboard/schedules')

    return { success: true, message: 'Horario creado exitosamente', data: schedule }
  } catch (error) {
    console.error('[CREATE_SCHEDULE_ACTION]', error)
    if (error instanceof z.ZodError) {
      return { success: false, message: 'Datos de formulario invalidos', fieldErrors: error.issues }
    }
    return { success: false, message: 'Error interno del servidor' }
  }
}

export async function updateScheduleAction(id: number, data: z.infer<typeof updateScheduleSchema>) {
  try {
    const session = await getServerSession(authOptions)
    if (!session || session.user?.role?.toUpperCase() !== 'ADMIN') {
      return { success: false, message: 'No tienes permisos para realizar esta accion' }
    }

    const validated = updateScheduleSchema.parse(data)

    const schedule = await prisma.schedule.update({
      where: { id },
      data: {
        day: validated.day,
        startTime: validated.startTime,
        endTime: validated.endTime,
        referenceStreet: validated.referenceStreet,
        referencePoint: validated.referencePoint,
        serviceLabel: validated.serviceLabel,
        mapLat: validated.mapLat,
        mapLng: validated.mapLng,
      },
    })

    revalidatePath('/api/schedules')
    revalidatePath('/dashboard/schedules')

    return { success: true, message: 'Horario actualizado exitosamente', data: schedule }
  } catch (error) {
    console.error('[UPDATE_SCHEDULE_ACTION]', error)
    if (error instanceof z.ZodError) {
      return { success: false, message: 'Datos de formulario invalidos', fieldErrors: error.issues }
    }
    return { success: false, message: 'Error interno del servidor' }
  }
}

export async function deleteScheduleAction(id: number) {
  try {
    const session = await getServerSession(authOptions)
    if (!session || session.user?.role?.toUpperCase() !== 'ADMIN') {
      return { success: false, message: 'No tienes permisos para realizar esta accion' }
    }

    await prisma.schedule.delete({ where: { id } })

    revalidatePath('/api/schedules')
    revalidatePath('/dashboard/schedules')

    return { success: true, message: 'Horario eliminado exitosamente' }
  } catch (error) {
    console.error('[DELETE_SCHEDULE_ACTION]', error)
    return { success: false, message: 'Error interno del servidor' }
  }
}