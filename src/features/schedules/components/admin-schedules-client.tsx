'use client'

import React, { useState } from 'react'
import { Plus } from 'lucide-react'
import type { ScheduleWithZone } from '@/features/schedules/types/schedule.types'
import type { ZoneRecord } from '@/features/zones/types/zone.types'
import { SchedulesTable } from './schedules-table'
import { ScheduleForm } from './schedule-form'

interface AdminSchedulesClientProps {
  initialSchedules: ScheduleWithZone[]
  zones: ZoneRecord[]
}

export function AdminSchedulesClient({ initialSchedules, zones }: AdminSchedulesClientProps) {
  const [isFormOpen, setIsFormOpen] = useState(false)

  return (
    <div className="flex flex-col gap-8 w-full max-w-[1400px] mx-auto p-4 sm:p-8">
      {/* Cabecera */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Gestión de Horarios</h1>
          <p className="text-slate-500 text-sm mt-1">
            Administra las rutas y horarios de recolección de basura por zona.
          </p>
        </div>
        
        {!isFormOpen && (
          <button
            onClick={() => setIsFormOpen(true)}
            className="flex items-center gap-2 px-6 py-3 bg-slate-900 text-white rounded-xl font-bold hover:bg-slate-800 transition-colors shadow-md"
          >
            <Plus size={18} />
            Nuevo Horario
          </button>
        )}
      </div>

      {/* Contenido Principal */}
      <div className="relative">
        {isFormOpen ? (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-300">
            <ScheduleForm 
              zones={zones} 
              onCancel={() => setIsFormOpen(false)} 
              onSubmitSuccess={() => {
                // En Tarea 5 esto recargará la página o optimizará SWR
                setIsFormOpen(false)
              }}
            />
          </div>
        ) : (
          <div className="animate-in fade-in duration-300">
            <SchedulesTable schedules={initialSchedules} />
          </div>
        )}
      </div>
    </div>
  )
}
