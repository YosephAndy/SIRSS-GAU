import React from 'react'
import type { ScheduleWithZone } from '@/features/schedules/types/schedule.types'
import { Clock, Calendar, Truck } from 'lucide-react'

interface SchedulesTableProps {
  schedules: ScheduleWithZone[]
}

export function SchedulesTable({ schedules }: SchedulesTableProps) {
  if (!schedules || schedules.length === 0) {
    return (
      <div className="bg-white p-12 rounded-3xl border border-slate-100 shadow-sm flex flex-col items-center text-center">
        <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center text-slate-400 mb-4">
          <Truck size={32} />
        </div>
        <h3 className="text-xl font-bold text-slate-800">No hay horarios registrados</h3>
        <p className="text-slate-500">Haz clic en "Nuevo Horario" para crear el primero.</p>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-100">
              <th className="p-4 text-sm font-bold text-slate-600">Zona</th>
              <th className="p-4 text-sm font-bold text-slate-600">Calle / Referencia</th>
              <th className="p-4 text-sm font-bold text-slate-600">Horario</th>
              <th className="p-4 text-sm font-bold text-slate-600">Días</th>
              <th className="p-4 text-sm font-bold text-slate-600">Tipo</th>
              <th className="p-4 text-sm font-bold text-slate-600">Estado</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {schedules.map((schedule) => (
              <tr key={schedule.id} className="hover:bg-slate-50/50 transition-colors">
                <td className="p-4">
                  <div className="flex items-center gap-2">
                    <div 
                      className="w-3 h-3 rounded-full" 
                      style={{ backgroundColor: schedule.zone.color || '#94a3b8' }}
                    ></div>
                    <span className="font-bold text-slate-700">{schedule.zone.name}</span>
                  </div>
                </td>
                <td className="p-4 text-slate-600 font-medium">
                  {schedule.streetName || <span className="text-slate-400 italic">Aplica a toda la zona</span>}
                </td>
                <td className="p-4">
                  <div className="flex items-center gap-2 text-slate-600">
                    <Clock size={16} className="text-blue-500" />
                    <span>{schedule.startTime} - {schedule.endTime}</span>
                  </div>
                </td>
                <td className="p-4">
                  <div className="flex items-center gap-2 text-slate-600">
                    <Calendar size={16} className="text-emerald-500" />
                    <span className="max-w-[150px] truncate" title={schedule.daysOfWeek.join(', ')}>
                      {schedule.daysOfWeek.join(', ')}
                    </span>
                  </div>
                </td>
                <td className="p-4">
                  <span className="px-3 py-1 rounded-full bg-slate-100 text-xs font-bold text-slate-600">
                    {schedule.wasteType}
                  </span>
                </td>
                <td className="p-4">
                  {schedule.isActive ? (
                    <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-700 text-xs font-bold flex w-fit items-center gap-1">
                      <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                      Activo
                    </span>
                  ) : (
                    <span className="px-3 py-1 rounded-full bg-red-100 text-red-700 text-xs font-bold flex w-fit items-center gap-1">
                      <div className="w-1.5 h-1.5 rounded-full bg-red-500"></div>
                      Inactivo
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
