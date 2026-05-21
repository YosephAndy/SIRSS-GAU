'use client'

import React, { useState, useMemo } from 'react'
import useSWR from 'swr'
import { fetcher } from '@/lib/utils/fetcher'
import { Map, Search, Loader2, AlertCircle } from 'lucide-react'
import type { ZoneRecord } from '@/features/zones/types/zone.types'
import type { ScheduleWithZone } from '@/features/schedules/types/schedule.types'

export default function MonitoringMap() {
  const [zoneId, setZoneId] = useState<string>('')
  const [streetQuery, setStreetQuery] = useState<string>('')

  const { data: zones, isLoading: zonesLoading, error: zonesError } = useSWR<ZoneRecord[]>('/api/zones', fetcher)

  const params = useMemo(() => {
    const p = new URLSearchParams()
    if (zoneId) p.append('zoneId', zoneId)
    if (streetQuery.trim()) p.append('streetName', streetQuery.trim())
    return p.toString() ? `?${p.toString()}` : ''
  }, [zoneId, streetQuery])

  const { data: schedules, isLoading: schedulesLoading, error: schedulesError } = useSWR<ScheduleWithZone[]>(
    `/api/schedules${params}`,
    fetcher
  )

  const selectedZone = zones?.find((z: ZoneRecord) => String(z.id) === zoneId)
  const hasSelection = !!zoneId || !!streetQuery.trim()
  const noData = hasSelection && !schedulesLoading && (!schedules || schedules.length === 0)
  const showStreetResults = !!streetQuery.trim() && !zoneId

  if (zonesError || schedulesError) {
    return (
      <div className="bg-red-50 text-red-700 p-6 rounded-2xl flex items-center gap-3">
        <AlertCircle size={20} />
        Error cargando datos del mapa. Intenta recargar la página.
      </div>
    )
  }

  return (
    <div className="w-full max-w-[1200px] mx-auto px-4 py-8 flex flex-col gap-6">

      {/* Buscadores */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex flex-col md:flex-row gap-4 items-center">
          <div className="flex-1 relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input
              placeholder="Buscar por calle (ej. Av. Principal)"
              className="w-full pl-12 pr-4 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-sky-300 outline-none transition"
              value={streetQuery}
              onChange={(e) => setStreetQuery(e.target.value)}
            />
          </div>

          <div className="w-full md:w-72 relative">
            <Map className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            {zonesLoading ? (
              <div className="w-full pl-12 pr-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-400 text-sm flex items-center gap-2">
                <Loader2 size={16} className="animate-spin" /> Cargando zonas...
              </div>
            ) : (
              <select
                value={zoneId}
                onChange={(e) => setZoneId(e.target.value)}
                className="w-full pl-12 pr-4 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-sky-300 outline-none appearance-none transition"
              >
                <option value="">Todas las zonas</option>
                {zones?.map((z: ZoneRecord) => (
                  <option key={z.id} value={z.id}>{z.name}</option>
                ))}
              </select>
            )}
          </div>
        </div>
      </div>

      {/* Loading */}
      {schedulesLoading && hasSelection && (
        <div className="flex items-center gap-2 text-slate-400 text-sm">
          <Loader2 size={16} className="animate-spin" /> Buscando...
        </div>
      )}

      {/* Resultados de búsqueda por calle — SIRSS-32 */}
      {showStreetResults && !schedulesLoading && schedules && schedules.length > 0 && (
        <div className="flex flex-col gap-3">
          <p className="text-sm text-slate-500">
            {schedules.length} resultado{schedules.length !== 1 ? 's' : ''} para{' '}
            <strong>&quot;{streetQuery}&quot;</strong>
          </p>
          {schedules.map((s) => (
            <div
              key={s.id}
              className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="font-semibold text-slate-800">
                  {s.referenceStreet ?? 'Sin calle'}
                </span>
                <span className="text-xs px-3 py-1 rounded-full bg-sky-50 text-sky-700 border border-sky-100">
                  {s.zone?.name ?? 'Sin zona'}
                </span>
              </div>
              <div className="flex flex-wrap gap-3 text-xs text-slate-500 mt-2">
                <span>{s.day}</span>
                <span>{s.startTime} - {s.endTime}</span>
                <span>{s.shift}</span>
              </div>
              {s.referencePoint && (
                <p className="mt-2 text-xs text-slate-400 italic">{s.referencePoint}</p>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Aviso sin datos */}
      {noData && !showStreetResults && (
        <div className="flex items-center gap-3 px-5 py-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-700 text-sm">
          <AlertCircle size={18} className="shrink-0" />
          <span>
            No hay datos disponibles para <strong>{selectedZone?.name}</strong>.
            Intenta con otra zona.
          </span>
        </div>
      )}

      {/* Criterio 3 — sin resultados de calle */}
      {showStreetResults && !schedulesLoading && (!schedules || schedules.length === 0) && (
        <div className="flex items-center gap-3 px-5 py-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-700 text-sm">
          <AlertCircle size={18} className="shrink-0" />
          <span>
            No se encontraron resultados para <strong>&quot;{streetQuery}&quot;</strong>.
            Intenta con otro nombre de calle.
          </span>
        </div>
      )}

      {/* Área del mapa */}
      {!showStreetResults && (
        <div className="bg-white rounded-[2rem] p-6 border border-slate-200 shadow-sm h-[520px] relative overflow-hidden">
          {schedulesLoading && hasSelection && (
            <div className="absolute inset-0 flex items-center justify-center bg-white/80 z-10 rounded-[2rem]">
              <Loader2 size={32} className="animate-spin text-sky-400" />
            </div>
          )}

          <div className="absolute inset-0 flex items-center justify-center text-slate-400">
            <div className="text-center">
              <Map size={48} className="mx-auto mb-4 text-slate-300" />
              {selectedZone ? (
                <>
                  <h3 className="text-2xl font-bold text-slate-800">{selectedZone.name}</h3>
                  <p className="text-slate-500 max-w-xl mt-1">Zona seleccionada</p>
                </>
              ) : (
                <p className="text-lg text-slate-400">
                  Selecciona una zona o busca una calle para ver información en el mapa.
                </p>
              )}
            </div>
          </div>

          <div className="absolute top-6 right-6 bg-white p-4 rounded-2xl shadow-md border border-slate-100 w-80">
            <h4 className="font-bold text-slate-800">Información de la zona</h4>
            {selectedZone ? (
              <div className="mt-2 text-sm text-slate-700 space-y-2">
                <div>Nombre: <strong>{selectedZone.name}</strong></div>
                <div>
                  Horarios encontrados:{' '}
                  <strong>{schedulesLoading ? '...' : (schedules?.length ?? 0)}</strong>
                </div>
              </div>
            ) : (
              <p className="mt-2 text-sm text-slate-500">
                Sin zona seleccionada. Puedes explorar buscando una calle o eligiendo una zona.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
