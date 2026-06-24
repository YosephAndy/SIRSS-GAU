import React from 'react'
import { Clock, MapPin, Calendar, Truck, AlertCircle } from 'lucide-react'
import type { FlatSchedule } from '@/features/schedules/services/schedule.service'

const DAY_LABELS: Record<string, string> = {
  LUNES: 'Lun',
  MARTES: 'Mar',
  MIERCOLES: 'Mié',
  JUEVES: 'Jue',
  VIERNES: 'Vie',
  SABADO: 'Sáb',
  DOMINGO: 'Dom',
}

const SHIFT_LABELS: Record<string, string> = {
  MANANA: 'Mañana',
  TARDE: 'Tarde',
  NOCHE: 'Noche',
  DOMINGO: 'Domingo',
}

const ROUTE_LABELS: Record<string, string> = {
  NORMAL: 'Normal',
  REPECHAJE: 'Repechaje',
  FURGON: 'Furgón',
  TURNO_DOMINICAL: 'Turno Dominical',
  TURNO_NOCHE: 'Turno Noche',
}

interface Props {
  results: FlatSchedule[]
  query: string
  isLoading: boolean
}

export function StreetSearchResults({ results, query, isLoading }: Props) {
  if (!query.trim()) return null
  if (isLoading) return null

  // Criterio 3 — sin resultados
  if (results.length === 0) {
    return (
      <div className="flex items-center gap-3 px-5 py-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-700 text-sm">
        <AlertCircle size={18} className="shrink-0" />
        <span>
          No se encontraron resultados para <strong>&quot;{query}&quot;</strong>.
          Intenta con otro nombre de calle o referencia.
        </span>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-slate-500">
        {results.length} resultado{results.length !== 1 ? 's' : ''} para{' '}
        <strong>&quot;{query}&quot;</strong>
      </p>

      {results.map((s) => (
        <div
          key={s.id}
          className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow"
        >
          {/* Zona y tipo */}
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <MapPin size={16} className="text-sky-500" />
              <span className="font-semibold text-slate-800">{s.zoneName ?? 'Sin zona'}</span>
            </div>
            <span className="text-xs px-3 py-1 rounded-full bg-sky-50 text-sky-700 border border-sky-100 font-medium">
              {ROUTE_LABELS[s.routeType] ?? s.routeType}
            </span>
          </div>

          {/* Origen → Destino */}
          <div className="text-sm text-slate-600 mb-3">
            <span className="font-medium text-slate-700">{s.originPoint}</span>
            <span className="mx-2 text-slate-400">→</span>
            <span className="font-medium text-slate-700">{s.destinationPoint}</span>
          </div>

          {/* Días, horario y turno */}
          <div className="flex flex-wrap gap-3 text-xs text-slate-500">
            <div className="flex items-center gap-1">
              <Calendar size={13} />
              <span>{s.days.map(d => DAY_LABELS[d] ?? d).join(' · ')}</span>
            </div>
            <div className="flex items-center gap-1">
              <Clock size={13} />
              <span>
                {s.waypointDepartureTime ?? s.departureTime ?? '—'} -{' '}
                {s.waypointArrivalTime ?? s.arrivalTime ?? '—'}
              </span>
            </div>
            <div className="flex items-center gap-1">
              <Truck size={13} />
              <span>{SHIFT_LABELS[s.shift] ?? s.shift}</span>
            </div>
          </div>

          {/* Observaciones */}
          {s.observations && (
            <p className="mt-3 text-xs text-slate-400 italic">{s.observations}</p>
          )}
        </div>
      ))}
    </div>
  )
}