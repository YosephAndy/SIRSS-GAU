'use server'

import { revalidatePath } from 'next/cache'
import { createSchedule } from '@/features/schedules/services/schedule.service'
import { scheduleFormSchema } from '@/features/schedules/schemas/schedule-form.schema'
import type { ActionResponse } from '@/types/action-response'
import type { ScheduleRecord } from '@/features/schedules/types/schedule.types'

/**
 * Server Action para registrar un nuevo horario.
 * @param formData - Datos crudos del formulario (untyped objects from react-hook-form)
 */
export async function createScheduleAction(
  formData: unknown
): Promise<ActionResponse<ScheduleRecord>> {
  try {
    // 1. Re-validación estricta de seguridad en el servidor
    const validatedFields = scheduleFormSchema.safeParse(formData)

    if (!validatedFields.success) {
      return {
        success: false,
        error: 'Datos de formulario inválidos',
        details: validatedFields.error.flatten().fieldErrors as Record<string, string>,
      }
    }

    const data = validatedFields.data

    // TODO: Aquí iría la validación de sesión (auth) para verificar que es ADMIN.
    // Omitido temporalmente para facilitar las pruebas locales.

    // 2. Inserción en la base de datos
    const newSchedule = await createSchedule({
      zoneId: data.zoneId,
      streetName: data.streetName,
      startTime: data.startTime,
      endTime: data.endTime,
      daysOfWeek: data.daysOfWeek,
      wasteType: data.wasteType,
      isActive: true, // Siempre activo por defecto al crear
    })

    // 3. Revalidar la caché de la página de administración para reflejar los cambios
    revalidatePath('/admin/schedules')
    // También revalidar la API pública si es consumida en el servidor, aunque usamos SWR
    revalidatePath('/schedules') 

    return {
      success: true,
      data: newSchedule,
    }
  } catch (error) {
    console.error('Error in createScheduleAction:', error)
    return {
      success: false,
      error: 'Error interno al registrar el horario',
    }
  }
}
