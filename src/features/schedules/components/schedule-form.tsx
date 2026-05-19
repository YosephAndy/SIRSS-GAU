'use client'

import React from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Save, X, Loader2 } from 'lucide-react'
import { scheduleFormSchema, type ScheduleFormValues } from '../schemas/schedule-form.schema'
import { WasteType } from '@/generated/prisma'
import { createScheduleAction } from '../actions/schedule.actions'
import type { ZoneRecord } from '@/features/zones/types/zone.types'

interface ScheduleFormProps {
  zones: ZoneRecord[]
  onCancel: () => void
  onSubmitSuccess?: () => void
}

const DAYS_OF_WEEK = [
  { id: 'LUN', label: 'Lunes' },
  { id: 'MAR', label: 'Martes' },
  { id: 'MIE', label: 'Miércoles' },
  { id: 'JUE', label: 'Jueves' },
  { id: 'VIE', label: 'Viernes' },
  { id: 'SAB', label: 'Sábado' },
  { id: 'DOM', label: 'Domingo' },
]

export function ScheduleForm({ zones, onCancel, onSubmitSuccess }: ScheduleFormProps) {
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<ScheduleFormValues>({
    resolver: zodResolver(scheduleFormSchema),
    defaultValues: {
      daysOfWeek: [],
      wasteType: WasteType.ORGANIC,
    },
  })

  const selectedDays = watch('daysOfWeek')

  const toggleDay = (dayId: string) => {
    const current = selectedDays || []
    if (current.includes(dayId)) {
      setValue('daysOfWeek', current.filter(d => d !== dayId), { shouldValidate: true })
    } else {
      setValue('daysOfWeek', [...current, dayId], { shouldValidate: true })
    }
  }

  const onSubmit = async (data: ScheduleFormValues) => {
    try {
      const response = await createScheduleAction(data)
      
      if (response.success) {
        if (onSubmitSuccess) onSubmitSuccess()
      } else {
        alert('Error: ' + response.error)
      }
    } catch (error) {
      alert('Ocurrió un error inesperado de conexión.')
      console.error(error)
    }
  }

  return (
    <div className="bg-white p-6 sm:p-8 rounded-[2rem] border border-slate-100 shadow-xl max-w-2xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-slate-800">Registrar Horario</h2>
        <button 
          onClick={onCancel}
          className="p-2 text-slate-400 hover:bg-slate-100 rounded-full transition-colors"
        >
          <X size={20} />
        </button>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-6">
        
        {/* Zona y Calle */}
        <div className="grid sm:grid-cols-2 gap-6">
          <div className="flex flex-col gap-2">
            <label className="text-sm font-bold text-slate-700">Zona Asignada *</label>
            <select 
              {...register('zoneId')}
              className={`p-3.5 rounded-xl bg-slate-50 border focus:ring-2 focus:ring-[#7dd3fc] outline-none transition-all ${errors.zoneId ? 'border-red-400' : 'border-slate-200'}`}
            >
              <option value="">Seleccione una zona</option>
              {zones.map(z => (
                <option key={z.id} value={z.id}>{z.name}</option>
              ))}
            </select>
            {errors.zoneId && <span className="text-xs text-red-500 font-medium">{errors.zoneId.message}</span>}
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-sm font-bold text-slate-700">Calle Específica (Opcional)</label>
            <input 
              type="text" 
              placeholder="Ej. Av. El Sol"
              {...register('streetName')}
              className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-[#7dd3fc] outline-none transition-all"
            />
          </div>
        </div>

        {/* Tipo de residuo */}
        <div className="flex flex-col gap-2">
          <label className="text-sm font-bold text-slate-700">Tipo de Residuo *</label>
          <select 
            {...register('wasteType')}
            className={`p-3.5 rounded-xl bg-slate-50 border focus:ring-2 focus:ring-[#7dd3fc] outline-none transition-all ${errors.wasteType ? 'border-red-400' : 'border-slate-200'}`}
          >
            <option value={WasteType.ORGANIC}>Orgánico</option>
            <option value={WasteType.INORGANIC}>Inorgánico</option>
            <option value={WasteType.PAPER}>Papel y Cartón</option>
            <option value={WasteType.HAZARDOUS}>Peligroso (Baterías, Electrónicos)</option>
          </select>
          {errors.wasteType && <span className="text-xs text-red-500 font-medium">{errors.wasteType.message}</span>}
        </div>

        {/* Horas */}
        <div className="grid grid-cols-2 gap-6">
          <div className="flex flex-col gap-2">
            <label className="text-sm font-bold text-slate-700">Hora de Inicio *</label>
            <input 
              type="time" 
              {...register('startTime')}
              className={`p-3.5 rounded-xl bg-slate-50 border focus:ring-2 focus:ring-[#7dd3fc] outline-none transition-all ${errors.startTime ? 'border-red-400' : 'border-slate-200'}`}
            />
            {errors.startTime && <span className="text-xs text-red-500 font-medium">{errors.startTime.message}</span>}
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-sm font-bold text-slate-700">Hora de Fin *</label>
            <input 
              type="time" 
              {...register('endTime')}
              className={`p-3.5 rounded-xl bg-slate-50 border focus:ring-2 focus:ring-[#7dd3fc] outline-none transition-all ${errors.endTime ? 'border-red-400' : 'border-slate-200'}`}
            />
            {errors.endTime && <span className="text-xs text-red-500 font-medium">{errors.endTime.message}</span>}
          </div>
        </div>

        {/* Días de la semana */}
        <div className="flex flex-col gap-3">
          <label className="text-sm font-bold text-slate-700">Días de Recolección *</label>
          <div className="flex flex-wrap gap-2">
            {DAYS_OF_WEEK.map((day) => {
              const isSelected = selectedDays?.includes(day.id)
              return (
                <button
                  key={day.id}
                  type="button"
                  onClick={() => toggleDay(day.id)}
                  className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${
                    isSelected 
                      ? 'bg-blue-500 text-white shadow-md shadow-blue-200' 
                      : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                  }`}
                >
                  {day.label}
                </button>
              )
            })}
          </div>
          {errors.daysOfWeek && <span className="text-xs text-red-500 font-medium">{errors.daysOfWeek.message}</span>}
        </div>

        {/* Botones de acción */}
        <div className="flex justify-end gap-3 mt-4 pt-6 border-t border-slate-100">
          <button
            type="button"
            onClick={onCancel}
            className="px-6 py-3 rounded-xl font-bold text-slate-600 hover:bg-slate-100 transition-colors"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="flex items-center gap-2 px-8 py-3 rounded-xl font-bold bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-lg shadow-blue-200 hover:scale-105 transition-transform disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
          >
            {isSubmitting ? (
              <Loader2 size={18} className="animate-spin" />
            ) : (
              <Save size={18} />
            )}
            {isSubmitting ? 'Guardando...' : 'Guardar Horario'}
          </button>
        </div>
      </form>
    </div>
  )
}
