'use client'

import React, { useState } from 'react'
import useSWR from 'swr'
import { fetcher } from '@/lib/utils/fetcher'
import { Search, Map, Clock, Calendar, Truck, AlertCircle } from 'lucide-react'
import type { ZoneRecord } from '@/features/zones/types/zone.types'
import type { ScheduleWithZone } from '@/features/schedules/types/schedule.types'

export function PublicSchedulesView() {
  // Estado local para los filtros
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedZone, setSelectedZone] = useState('')

  // 1. Fetch de zonas para el select
  const { data: zones, error: zonesError } = useSWR<ZoneRecord[]>('/api/zones', fetcher)

  // 2. Fetch de horarios con filtros aplicados (debouncing manual no incluido por simplicidad)
  // Construimos la URL con query params solo si tienen valor
  const params = new URLSearchParams()
  if (selectedZone) params.append('zoneId', selectedZone)
  if (searchQuery.trim().length > 0) params.append('streetName', searchQuery.trim())
  
  const endpoint = `/api/schedules${params.toString() ? `?${params.toString()}` : ''}`
  const { data: schedules, error: schedulesError, isLoading } = useSWR<ScheduleWithZone[]>(endpoint, fetcher)

  // Mostrar mensaje de error general si fallan las peticiones
  if (zonesError || schedulesError) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-red-500 bg-red-50 rounded-3xl border border-red-100">
        <AlertCircle size={48} className="mb-4" />
        <h2 className="text-xl font-bold">Error de conexión</h2>
        <p>No se pudieron cargar los horarios en este momento.</p>
      </div>
    )
  }

  return (
    <div className="w-full max-w-[1400px] mx-auto px-4 py-8 flex flex-col gap-8 min-h-[60vh]">
      
      {/* Cabecera y Filtros */}
      <div className="bg-white p-6 sm:p-8 rounded-[2.5rem] border border-slate-100 shadow-sm flex flex-col gap-6">
        <div className="flex flex-col gap-2 mb-2">
          <h1 className="text-3xl font-extrabold text-slate-800">Horarios de Recolección</h1>
          <p className="text-slate-500">Encuentra los horarios de paso del camión recolector por tu calle o zona.</p>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          {/* Búsqueda por calle */}
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
            <input 
              type="text" 
              placeholder="Ej. Avenida Cultura, Calle Loreto..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-4 rounded-2xl bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-[#7dd3fc] text-slate-800 outline-none transition-all font-medium"
            />
          </div>

          {/* Filtro por Zona */}
          <div className="relative">
            <Map className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
            <select
              value={selectedZone}
              onChange={(e) => setSelectedZone(e.target.value)}
              className="w-full pl-12 pr-10 py-4 rounded-2xl bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-[#7dd3fc] text-slate-800 outline-none transition-all font-medium appearance-none"
            >
              <option value="">Todas las zonas</option>
              {zones?.map(zone => (
                <option key={zone.id} value={zone.id}>{zone.name}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Grid de Resultados */}
      {isLoading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
            <div key={i} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm animate-pulse flex flex-col gap-4">
              <div className="w-16 h-2 bg-slate-200 rounded-full mb-2"></div>
              <div className="w-3/4 h-5 bg-slate-200 rounded"></div>
              <div className="w-1/2 h-4 bg-slate-100 rounded mt-2"></div>
              <div className="w-full h-4 bg-slate-100 rounded"></div>
            </div>
          ))}
        </div>
      ) : schedules && schedules.length > 0 ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {schedules.map((schedule) => (
            <div 
              key={schedule.id} 
              className="bg-white p-6 rounded-3xl border shadow-sm hover:shadow-md transition-all flex flex-col gap-4 relative overflow-hidden group"
              style={{ borderColor: `${schedule.zone.color}40` }} // 40 is opacity in hex
            >
              {/* Línea de color superior (accent) */}
              <div 
                className="absolute top-0 left-0 w-full h-1.5" 
                style={{ backgroundColor: schedule.zone.color || '#e2e8f0' }}
              ></div>

              <div className="flex justify-between items-start pt-2">
                <span 
                  className="text-xs font-bold px-3 py-1 rounded-full bg-slate-100 text-slate-700"
                >
                  {schedule.zone.name}
                </span>
                <div 
                  className="w-10 h-10 rounded-full flex items-center justify-center bg-slate-50 group-hover:scale-110 transition-transform"
                  style={{ color: schedule.zone.color || '#64748b' }}
                >
                  <Truck size={18} />
                </div>
              </div>

              <div>
                <h3 className="font-extrabold text-lg text-slate-800 line-clamp-2 min-h-[3rem]">
                  {schedule.streetName || 'Toda la zona'}
                </h3>
                <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">
                  Tipo: {schedule.wasteType}
                </span>
              </div>

              <div className="flex flex-col gap-3 mt-2 pt-4 border-t border-slate-50">
                <div className="flex items-center gap-3 text-sm font-medium text-slate-700">
                  <div className="p-2 bg-blue-50 text-blue-500 rounded-xl"><Clock size={16} /></div>
                  {schedule.startTime} - {schedule.endTime}
                </div>
                <div className="flex items-center gap-3 text-sm font-medium text-slate-700">
                  <div className="p-2 bg-emerald-50 text-emerald-500 rounded-xl"><Calendar size={16} /></div>
                  {schedule.daysOfWeek.join(', ')}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white p-12 rounded-[3rem] border border-slate-100 shadow-sm flex flex-col items-center justify-center text-center gap-4 py-20">
          <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center text-slate-300 mb-2">
            <Search size={32} />
          </div>
          <h3 className="text-2xl font-bold text-slate-800">No hay horarios programados</h3>
          <p className="text-slate-500 max-w-md">No hemos encontrado rutas de recolección para esta búsqueda. Intenta probar con el nombre de una avenida principal cercana.</p>
        </div>
      )}
    </div>
  )
}
