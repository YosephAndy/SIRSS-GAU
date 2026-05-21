'use client'

import React, { useState, useEffect } from 'react'
import { Clock, Calendar, MapPin, Search, X } from 'lucide-react'

type Zone = { id: number; name: string }
type Schedule = {
  id: number
  zoneId: number
  zone: Zone
  day: string
  startTime: string
  endTime: string
}

const DAY_LABELS: Record<string, string> = {
  LUNES: 'Lunes',
  MARTES: 'Martes',
  MIERCOLES: 'Miércoles',
  JUEVES: 'Jueves',
  VIERNES: 'Viernes',
  SABADO: 'Sábado',
  DOMINGO: 'Domingo',
}

const DAY_ORDER = ['LUNES', 'MARTES', 'MIERCOLES', 'JUEVES', 'VIERNES', 'SABADO', 'DOMINGO']

const ZONE_COLORS = [
  'from-[#86efac] to-[#bbf7d0]',
  'from-[#7dd3fc] to-[#dbeafe]',
  'from-[#fef08a] to-[#fef9c3]',
  'from-[#fecaca] to-[#fee2e2]',
  'from-[#c4b5fd] to-[#ede9fe]',
  'from-[#fdba74] to-[#ffedd5]',
]

export default function SchedulesPage() {
  const [schedules, setSchedules] = useState<Schedule[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchSchedules()
  }, [])

  const fetchSchedules = async (query?: string) => {
    setLoading(true)
    setError(null)
    try {
      let url = '/api/schedules'
      if (query && query.trim().length > 0) {
        url += `?zone=${encodeURIComponent(query.trim())}`
      }
      const response = await fetch(url)
      if (!response.ok) throw new Error('Error al cargar los horarios')
      const data = await response.json()
      setSchedules(data)
    } catch (err) {
      console.error(err)
      setError('No se pudieron cargar los horarios. Intenta de nuevo más tarde.')
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = () => {
    fetchSchedules(searchQuery)
  }

  const handleClearSearch = () => {
    setSearchQuery('')
    fetchSchedules()
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSearch()
    }
  }

  // Group schedules by zone
  const schedulesByZone = schedules.reduce<Record<string, Schedule[]>>((acc, s) => {
    const zoneName = s.zone.name
    if (!acc[zoneName]) acc[zoneName] = []
    acc[zoneName].push(s)
    return acc
  }, {})

  // Sort each zone's schedules by day order
  Object.values(schedulesByZone).forEach((zoneSchedules) => {
    zoneSchedules.sort((a, b) => DAY_ORDER.indexOf(a.day) - DAY_ORDER.indexOf(b.day))
  })

  // Get current day name in Spanish
  const today = new Date()
  const todayDayIndex = today.getDay()
  const todayDayMap = [6, 0, 1, 2, 3, 4, 5] // JS Sunday=0 → DOMINGO=6
  const todayDayKey = DAY_ORDER[todayDayMap[todayDayIndex]]

  // Get current month and year
  const monthNames = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre']
  const currentMonth = monthNames[today.getMonth()]
  const currentYear = today.getFullYear()

  // Calendar data
  const daysInMonth = new Date(currentYear, today.getMonth() + 1, 0).getDate()
  const firstDayOfMonth = new Date(currentYear, today.getMonth(), 1).getDay() // 0=Sunday
  const todayDate = today.getDate()

  // Determine which days have collection (from schedules)
  const collectionDayIndices = new Set(
    schedules.map((s) => DAY_ORDER.indexOf(s.day))
  )

  return (
    <div className="py-16 px-4 bg-[#f8fafc] min-h-screen">
      <div className="w-full max-w-[1600px] xl:px-12 mx-auto">

        {/* Search Bar */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 mb-10 flex items-center gap-3">
          <Search size={18} className="text-slate-400 shrink-0" />
          <input
            id="schedule-search-input"
            type="text"
            placeholder="Buscar por nombre de zona o calle..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            className="flex-1 text-sm text-slate-700 outline-none placeholder:text-slate-400"
          />
          {searchQuery && (
            <button onClick={handleClearSearch} className="text-slate-400 hover:text-slate-600 transition-colors">
              <X size={16} />
            </button>
          )}
          <button
            id="schedule-search-btn"
            onClick={handleSearch}
            className="px-4 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-colors"
          >
            Buscar
          </button>
        </div>

        <div className="grid lg:grid-cols-2 gap-12">
          {/* Horarios Cards */}
          <div className="flex flex-col gap-6">
            <h3 className="text-2xl font-bold text-slate-800 flex items-center gap-3">
              <Clock className="text-[#3b82f6]" size={28} />
              Horarios por Zona
            </h3>

            {loading ? (
              <div className="grid sm:grid-cols-2 gap-4">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm animate-pulse">
                    <div className="w-12 h-1 bg-slate-200 rounded-full mb-4"></div>
                    <div className="h-5 bg-slate-200 rounded w-2/3 mb-3"></div>
                    <div className="h-4 bg-slate-100 rounded w-1/2 mb-2"></div>
                    <div className="h-4 bg-slate-100 rounded w-1/3"></div>
                  </div>
                ))}
              </div>
            ) : error ? (
              <div className="bg-red-50 text-red-700 p-4 rounded-2xl border border-red-100 text-sm font-medium">
                {error}
              </div>
            ) : Object.keys(schedulesByZone).length === 0 ? (
              <div className="text-center py-16 text-slate-400 bg-white rounded-2xl border border-dashed border-slate-200">
                <Calendar size={40} className="mx-auto mb-3 opacity-40" />
                <p className="font-medium">No se encontraron horarios</p>
                {searchQuery && (
                  <p className="text-sm mt-1">
                    Intenta con otro término de búsqueda
                  </p>
                )}
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 gap-4">
                {Object.entries(schedulesByZone).map(([zoneName, zoneSchedules], i) => (
                  <div key={zoneName} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
                    <div className={`w-12 h-1 bg-gradient-to-r ${ZONE_COLORS[i % ZONE_COLORS.length]} rounded-full mb-4`}></div>
                    <h4 className="font-bold text-slate-800 mb-3">{zoneName}</h4>
                    {zoneSchedules.map((schedule) => (
                      <div key={schedule.id} className="mb-2 last:mb-0">
                        <div className="flex items-center gap-2 text-slate-500 text-sm mb-0.5">
                          <Calendar size={14} />
                          <span className="font-medium text-slate-600">{DAY_LABELS[schedule.day] ?? schedule.day}</span>
                        </div>
                        <div className="flex items-center gap-2 text-slate-500 text-sm ml-[22px]">
                          <Clock size={13} />
                          {schedule.startTime} – {schedule.endTime}
                        </div>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Calendario Dinámico */}
          <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm flex flex-col gap-6">
            <div className="flex justify-between items-center">
              <h3 className="text-xl font-bold text-slate-800">Calendario de Recolección</h3>
              <span className="text-sm font-medium text-[#2563eb]">{currentMonth} {currentYear}</span>
            </div>
            <div className="grid grid-cols-7 gap-2 text-center text-xs font-bold text-slate-400">
              {['D', 'L', 'M', 'M', 'J', 'V', 'S'].map((d, i) => <div key={i}>{d}</div>)}

              {/* Empty cells before first day */}
              {Array.from({ length: firstDayOfMonth }, (_, i) => (
                <div key={`empty-${i}`}></div>
              ))}

              {/* Day cells */}
              {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((d) => {
                const dateObj = new Date(currentYear, today.getMonth(), d)
                const dayOfWeek = dateObj.getDay() // 0=Sunday
                const dayIndex = todayDayMap[dayOfWeek]
                const isCollectionDay = collectionDayIndices.has(dayIndex)
                const isToday = d === todayDate

                return (
                  <div
                    key={d}
                    className={`p-2 rounded-lg text-sm transition-colors ${
                      isToday
                        ? 'bg-[#3b82f6] text-white font-bold'
                        : isCollectionDay
                          ? 'bg-[#bbf7d0] text-emerald-800 font-medium'
                          : 'text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {d}
                  </div>
                )
              })}
            </div>
            <div className="flex gap-4 text-xs font-medium text-slate-500 justify-center">
              <div className="flex items-center gap-1">
                <div className="w-3 h-3 bg-[#3b82f6] rounded-full"></div> Hoy
              </div>
              <div className="flex items-center gap-1">
                <div className="w-3 h-3 bg-[#bbf7d0] rounded-full"></div> Recolección
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
