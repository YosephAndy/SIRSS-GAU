'use server'

import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { getSession, isAdmin } from '@/lib/auth'
import { createSchedule, deleteSchedule, updateSchedule } from '../services/schedule.service'
import { scheduleFormSchema } from '../schemas/schedule.schema'
import { prisma } from '@/lib/prisma'

export async function createScheduleAction(data: z.infer<typeof scheduleFormSchema>) {
  try {
    const session = await getSession()
    if (!session || !isAdmin(session)) {
      return { success: false, message: 'No autorizado. Se requieren permisos de administrador.' }
    }

    // Validate request data
    const validatedData = scheduleFormSchema.parse(data)

    // Check if a schedule for the same zone and day already exists
    const existingSchedule = await prisma.schedule.findUnique({
      where: {
        zoneId_day: {
          zoneId: validatedData.zoneId,
          day: validatedData.day,
        },
      },
    })

    if (existingSchedule) {
      return {
        success: false,
        message: 'Ya existe un horario de recolección para esta zona el día seleccionado.',
      }
    }

    const schedule = await createSchedule(validatedData)

    revalidatePath('/admin/schedules')
    revalidatePath('/schedules')

    return {
      success: true,
      message: 'Horario registrado exitosamente.',
      data: schedule,
    }
  } catch (error) {
    console.error('[CREATE_SCHEDULE_ACTION_ERROR]:', error)
    if (error instanceof z.ZodError) {
      return {
        success: false,
        message: 'Datos de formulario inválidos.',
        fieldErrors: error.issues,
      }
    }
    return {
      success: false,
      message: 'Ocurrió un error inesperado al registrar el horario.',
    }
  }
}

export async function deleteScheduleAction(id: number) {
  try {
    const session = await getSession()
    if (!session || !isAdmin(session)) {
      return { success: false, message: 'No autorizado. Se requieren permisos de administrador.' }
    }

    if (typeof id !== 'number' || isNaN(id)) {
      return { success: false, message: 'ID de horario inválido.' }
    }

    await deleteSchedule(id)

    revalidatePath('/admin/schedules')
    revalidatePath('/schedules')

    return {
      success: true,
      message: 'Horario eliminado correctamente.',
    }
  } catch (error) {
    console.error('[DELETE_SCHEDULE_ACTION_ERROR]:', error)
    return {
      success: false,
      message: 'Ocurrió un error inesperado al eliminar el horario.',
    }
  }
}

export async function updateScheduleAction(id: number, data: z.infer<typeof scheduleFormSchema>) {
  try {
    const session = await getSession()
    if (!session || !isAdmin(session)) {
      return { success: false, message: 'No autorizado. Se requieren permisos de administrador.' }
    }

    if (typeof id !== 'number' || isNaN(id)) {
      return { success: false, message: 'ID de horario inválido.' }
    }

    const validatedData = scheduleFormSchema.parse(data)

    const existingSchedule = await prisma.schedule.findUnique({
      where: {
        zoneId_day: {
          zoneId: validatedData.zoneId,
          day: validatedData.day,
        },
      },
    })

    if (existingSchedule && existingSchedule.id !== id) {
      return {
        success: false,
        message: 'Ya existe un horario de recolección para esta zona el día seleccionado.',
      }
    }

    const schedule = await updateSchedule(id, validatedData)

    revalidatePath('/admin/schedules')
    revalidatePath('/schedules')

    return {
      success: true,
      message: 'Horario actualizado exitosamente.',
      data: schedule,
    }
  } catch (error) {
    console.error('[UPDATE_SCHEDULE_ACTION_ERROR]:', error)
    if (error instanceof z.ZodError) {
      return {
        success: false,
        message: 'Datos de formulario inválidos.',
        fieldErrors: error.issues,
      }
    }
    return {
      success: false,
      message: 'Ocurrió un error inesperado al actualizar el horario.',
    }
  }
}
