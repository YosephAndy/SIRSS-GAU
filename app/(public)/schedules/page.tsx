'use client'

import React, { useState } from 'react'
import useSWR from 'swr'
import { Clock, Calendar, Search, X, MapPin, Map, Navigation } from 'lucide-react'
import type { StreetSearchResult } from '@/app/api/schedules/route'

const fetcher = (url: string) =>
  fetch(url).then((res) => {
    if (!res.ok) throw new Error('Error al cargar los horarios')
    return res.json()
  })

const DAY_ORDER = ['LUNES', 'MARTES', 'MIERCOLES', 'JUEVES', 'VIERNES', 'SABADO', 'DOMINGO']

const SHIFT_STYLES: Record<string, { bg: string; text: string; label: string }> = {
  MANANA:  { bg: 'bg-sky-100',    text: 'text-sky-700',    label: 'TURNO MAÑANA'   },
  TARDE:   { bg: 'bg-orange-100', text: 'text-orange-700', label: 'TURNO TARDE'    },
  NOCHE:   { bg: 'bg-indigo-100', text: 'text-indigo-700', label: 'TURNO NOCHE'    },
  FURGON:  { bg: 'bg-violet-100', text: 'text-violet-700', label: 'FURGÓN'         },
  DOMINGO: { bg: 'bg-rose-100',   text: 'text-rose-700',   label: 'TURNO DOMINICAL'},
}

const DAY_SHORT: Record<string, string> = {
  LUNES: 'Lun', MARTES: 'Mar', MIERCOLES: 'Mié',
  JUEVES: 'Jue', VIERNES: 'Vie', SABADO: 'Sáb', DOMINGO: 'Dom',
}

const ZONE_COLORS = [
  'from-emerald-400 to-emerald-600',
  'from-teal-400 to-teal-600',
  'from-green-400 to-green-600',
  'from-lime-400 to-lime-600',
  'from-emerald-500 to-teal-500',
  'from-cyan-400 to-cyan-600',
  'from-blue-400 to-blue-600',
]

const formatTime = (t: string | null | undefined) => {
  if (!t) return '--:--'
  try {
    const [h, m] = t.split(':')
    const hour = parseInt(h, 10)
    const ampm = hour >= 12 ? 'PM' : 'AM'
    return `${(hour % 12 || 12).toString().padStart(2, '0')}:${m} ${ampm}`
  } catch {
    return t
  }
}

export default function SchedulesPage() {
  const [searchQuery, setSearchQuery] = useState('')
  const [activeSearch, setActiveSearch] = useState('')
  const [showSuggestions, setShowSuggestions] = useState(false)

  // Sugerencias desde la BD real (waypoints)
  const { data: suggestions = [] } = useSWR<string[]>(
    searchQuery.trim().length >= 2
      ? `/api/schedules/suggestions?q=${encodeURIComponent(searchQuery.trim())}`
      : null,
    fetcher,
    { revalidateOnFocus: false }
  )

  // Resultados de búsqueda: solo rutas que pasan por la calle buscada
  const {
    data: results = [],
    error,
    isLoading,
  } = useSWR<StreetSearchResult[]>(
    activeSearch.trim().length > 0
      ? `/api/schedules?search=${encodeURIComponent(activeSearch.trim())}`
      : null,
    fetcher,
    { revalidateOnFocus: true }
  )

  const handleSearch = () => {
    if (searchQuery.trim()) {
      setActiveSearch(searchQuery.trim())
      setShowSuggestions(false)
    }
  }

  const handleClear = () => {
    setSearchQuery('')
    setActiveSearch('')
    setShowSuggestions(false)
  }

  // Días de recolección para el calendario (basados en resultados actuales)
  const collectionDayIndices = new Set<number>()
  results.forEach((r) => {
    r.days?.forEach((d) => {
      const idx = DAY_ORDER.indexOf(d)
      if (idx !== -1) collectionDayIndices.add(idx)
    })
  })

  // Calendario
  const today = new Date()
  const todayDayMap = [6, 0, 1, 2, 3, 4, 5]
  const monthNames = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre']
  const currentMonth = monthNames[today.getMonth()]
  const currentYear = today.getFullYear()
  const daysInMonth = new Date(currentYear, today.getMonth() + 1, 0).getDate()
  const firstDayOfMonth = new Date(currentYear, today.getMonth(), 1).getDay()
  const todayDate = today.getDate()

  return (
    <div className="min-h-screen bg-[#f8fafc] font-sans pb-20">
      {/* ── Header + Buscador ── */}
      <div className="bg-white border-b border-slate-200 pt-12 pb-16 px-4 shadow-sm z-30 relative">
        <div className="max-w-[1200px] mx-auto text-center relative z-30">
          <h1 className="text-3xl md:text-4xl font-extrabold text-slate-800 mb-4 tracking-tight">
            Horarios de{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-teal-500">
              Recolección
            </span>
          </h1>
          <p className="text-slate-500 text-base max-w-2xl mx-auto mb-8 font-medium">
            Ingresa el nombre de tu calle o avenida para ver en qué días y horarios pasa el camión recolector.
          </p>

          {/* Buscador con autocomplete */}
          <div className="max-w-2xl mx-auto relative">
            <div className="bg-white p-2 rounded-2xl shadow-md border border-slate-200 flex items-center transition-all focus-within:border-emerald-500 focus-within:ring-4 focus-within:ring-emerald-500/20 hover:shadow-lg">
              <div className="pl-4 pr-2 text-emerald-500">
                <Search size={22} />
              </div>
              <input
                type="text"
                placeholder="Ej: AV. TUPAC AMARU, JR. ESPINAR, URB. KENNEDY..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value)
                  setShowSuggestions(true)
                }}
                onFocus={() => setShowSuggestions(true)}
                onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                className="flex-1 bg-transparent text-slate-800 placeholder:text-slate-400 outline-none text-base px-2"
              />
              {searchQuery && (
                <button onClick={handleClear} className="p-2 text-slate-400 hover:text-emerald-600 transition-colors">
                  <X size={20} />
                </button>
              )}
              <button
                onClick={handleSearch}
                disabled={!searchQuery.trim()}
                className="px-6 py-2.5 bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold rounded-xl transition-all shadow-md active:scale-95"
              >
                Buscar
              </button>
            </div>

            {/* Dropdown de sugerencias */}
            {showSuggestions && suggestions.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-3 bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden z-50 text-left">
                <ul className="py-2">
                  {suggestions.map((s, i) => (
                    <li key={i}>
                      <button
                        className="w-full text-left px-5 py-3 hover:bg-emerald-50 text-slate-600 hover:text-emerald-700 font-medium transition-colors flex items-center gap-3"
                        onClick={() => {
                          setSearchQuery(s)
                          setActiveSearch(s)
                          setShowSuggestions(false)
                        }}
                      >
                        <MapPin size={16} className="text-emerald-400 shrink-0" />
                        <span className="truncate">{s}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── Contenido principal ── */}
      <div className="max-w-[1600px] mx-auto px-4 xl:px-12 mt-8 relative z-20">
        <div className="grid lg:grid-cols-12 gap-8 items-start">

          {/* ── Panel izquierdo: resultados ── */}
          <div className="lg:col-span-8 flex flex-col gap-6">

            {/* Estado inicial */}
            {!activeSearch && (
              <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden flex flex-col items-center justify-center text-center">
                <div className="w-full h-64 relative overflow-hidden flex items-center justify-center bg-emerald-50">
                  <img
                    src="https://images.unsplash.com/photo-1517783999520-f068d7431a60?q=80&w=2070&auto=format&fit=crop"
                    alt="Ciudad Limpia"
                    className="absolute inset-0 w-full h-full object-cover opacity-60 mix-blend-multiply filter contrast-125"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-white via-white/40 to-transparent" />
                  <div className="relative z-10 w-20 h-20 bg-white rounded-full flex items-center justify-center shadow-lg mb-8">
                    <Map className="text-emerald-500" size={36} />
                  </div>
                </div>
                <div className="p-10 pt-4 max-w-lg">
                  <h3 className="text-2xl font-bold text-slate-800 mb-3">Encuentra tu Horario</h3>
                  <p className="text-slate-500 leading-relaxed">
                    Ingresa el nombre exacto de tu calle o avenida. Por ejemplo:{' '}
                    <span className="font-semibold text-emerald-600">AV. TUPAC AMARU</span>,{' '}
                    <span className="font-semibold text-emerald-600">JR. ESPINAR</span> o{' '}
                    <span className="font-semibold text-emerald-600">URB. KENNEDY</span>.
                  </p>
                </div>
              </div>
            )}

            {/* Cargando */}
            {activeSearch && isLoading && (
              <div className="space-y-5">
                {[1, 2].map((i) => (
                  <div key={i} className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm animate-pulse flex flex-col gap-4">
                    <div className="h-5 bg-slate-200 rounded w-1/3" />
                    <div className="h-16 bg-slate-100 rounded-xl" />
                    <div className="h-16 bg-slate-100 rounded-xl" />
                  </div>
                ))}
              </div>
            )}

            {/* Error */}
            {error && (
              <div className="bg-red-50 text-red-700 p-6 rounded-2xl border border-red-200 flex items-center gap-4">
                <div className="p-3 bg-red-100 rounded-full"><X size={24} /></div>
                <div>
                  <h4 className="font-bold text-lg">Hubo un problema</h4>
                  <p className="text-red-600/80 mt-1">No se pudo cargar la información. Intenta de nuevo.</p>
                </div>
              </div>
            )}

            {/* Sin resultados */}
            {activeSearch && !isLoading && !error && results.length === 0 && (
              <div className="bg-white p-16 rounded-3xl border border-slate-200 shadow-sm text-center">
                <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
                  <MapPin size={48} className="text-slate-300" />
                </div>
                <h3 className="text-2xl font-bold text-slate-800 mb-2">Sin resultados</h3>
                <p className="text-slate-500 max-w-md mx-auto">
                  No encontramos rutas de recolección que pasen por{' '}
                  <span className="font-semibold text-slate-700">&ldquo;{activeSearch}&rdquo;</span>.
                </p>
                <p className="text-slate-400 text-sm mt-2">
                  Prueba con una variante del nombre, por ejemplo escribe solo parte de la calle.
                </p>
                <button
                  onClick={handleClear}
                  className="mt-6 px-5 py-2.5 bg-slate-100 text-slate-600 rounded-xl font-semibold hover:bg-slate-200 transition-colors"
                >
                  Nueva búsqueda
                </button>
              </div>
            )}

            {/* ── Resultados ── */}
            {activeSearch && !isLoading && !error && results.length > 0 && (
              <div className="flex flex-col gap-4">
                {/* Cabecera de resultados */}
                <div className="flex items-center gap-3 px-1">
                  <Navigation size={18} className="text-emerald-500" />
                  <p className="text-slate-600 font-medium text-sm">
                    <span className="font-bold text-slate-800">{results.length}</span>{' '}
                    ruta{results.length !== 1 ? 's' : ''} pasan por{' '}
                    <span className="text-emerald-600 font-bold">&ldquo;{activeSearch}&rdquo;</span>
                  </p>
                </div>

                {results.map((r, i) => {
                  const shift = SHIFT_STYLES[r.shift] ?? {
                    bg: 'bg-slate-100', text: 'text-slate-700', label: r.shift,
                  }
                  return (
                    <div
                      key={r.waypointId}
                      className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md hover:border-emerald-200 transition-all duration-300 overflow-hidden"
                    >
                      {/* Cabecera de la tarjeta */}
                      <div className="flex items-center gap-4 p-5 border-b border-slate-100 bg-gradient-to-r from-slate-50 to-white">
                        <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${ZONE_COLORS[i % ZONE_COLORS.length]} flex items-center justify-center text-white shadow-md shrink-0`}>
                          <MapPin size={20} className="stroke-[2.5]" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h2 className="font-extrabold text-slate-800 text-base leading-tight truncate">
                            {r.zoneName}
                          </h2>
                          <p className="text-xs text-slate-400 mt-0.5 truncate">{r.routeName}</p>
                        </div>
                        <span className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-bold ${shift.bg} ${shift.text}`}>
                          {shift.label}
                        </span>
                      </div>

                      {/* Cuerpo */}
                      <div className="p-5 flex flex-col sm:flex-row gap-5 sm:items-start">
                        {/* Segmento de calle */}
                        <div className="flex-1 min-w-0">
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">
                            Segmento de ruta
                          </p>
                          <div className="flex items-start gap-2.5 bg-emerald-50/60 rounded-xl p-3 border border-emerald-100">
                            <Navigation size={15} className="text-emerald-500 mt-0.5 shrink-0" />
                            <span className="text-sm font-semibold text-slate-700 leading-relaxed break-words">
                              {r.matchedAddress}
                            </span>
                          </div>

                          {/* Días de operación */}
                          <div className="mt-4">
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">
                              Días de recolección
                            </p>
                            <div className="flex flex-wrap gap-2">
                              {DAY_ORDER.map((d) => {
                                const active = r.days?.includes(d)
                                return (
                                  <span
                                    key={d}
                                    className={`px-3 py-1 rounded-lg text-xs font-bold border transition-colors ${
                                      active
                                        ? 'bg-emerald-500 text-white border-emerald-500 shadow-sm shadow-emerald-500/30'
                                        : 'bg-slate-50 text-slate-300 border-slate-100'
                                    }`}
                                  >
                                    {DAY_SHORT[d]}
                                  </span>
                                )
                              })}
                            </div>
                          </div>
                        </div>

                        {/* Horarios */}
                        <div className="sm:border-l sm:pl-5 border-slate-100 flex sm:flex-col gap-4 sm:gap-3 sm:min-w-[120px]">
                          <div>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">
                              Inicio turno
                            </p>
                            <div className="flex items-center gap-1.5 text-slate-600">
                              <Clock size={14} className="text-slate-400" />
                              <span className="font-mono font-semibold text-sm">
                                {formatTime(r.startTime)}
                              </span>
                            </div>
                          </div>
                          <div>
                            <p className="text-[10px] font-bold text-emerald-600/80 uppercase tracking-widest mb-1">
                              Fin turno
                            </p>
                            <div className="flex items-center gap-1.5 text-emerald-700 font-bold bg-emerald-50 px-2 py-1 rounded-lg">
                              <Clock size={14} className="text-emerald-500" />
                              <span className="font-mono text-sm">{formatTime(r.endTime)}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>

          {/* ── Panel derecho: Calendario ── */}
          <div className="lg:col-span-4 lg:sticky lg:top-8">
            <div className="bg-gradient-to-b from-white to-slate-50 rounded-3xl border border-slate-200 shadow-sm p-6 md:p-8">
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h3 className="text-lg font-bold text-slate-800">Calendario</h3>
                  <p className="text-sm font-medium text-emerald-600 mt-1 capitalize">
                    {currentMonth} {currentYear}
                  </p>
                </div>
                <div className="w-10 h-10 bg-emerald-50 rounded-xl flex items-center justify-center text-emerald-600 shadow-sm">
                  <Calendar size={20} />
                </div>
              </div>
              <div className="grid grid-cols-7 gap-y-4 gap-x-2 text-center mb-6">
                {['D','L','M','M','J','V','S'].map((d, i) => (
                  <div key={i} className="text-xs font-bold text-slate-400">{d}</div>
                ))}
                {Array.from({ length: firstDayOfMonth }, (_, i) => (
                  <div key={`e-${i}`} />
                ))}
                {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((d) => {
                  const dow = new Date(currentYear, today.getMonth(), d).getDay()
                  const idx = todayDayMap[dow]
                  const isCollection = collectionDayIndices.has(idx)
                  const isToday = d === todayDate
                  return (
                    <div key={d} className="relative flex justify-center items-center">
                      <div className={`w-9 h-9 flex items-center justify-center rounded-xl text-sm transition-all duration-300 ${
                        isToday
                          ? 'bg-gradient-to-br from-emerald-500 to-emerald-600 text-white font-bold shadow-md scale-110 z-10'
                          : isCollection
                          ? 'bg-emerald-50 text-emerald-800 font-bold hover:bg-emerald-100 border border-emerald-100/50 cursor-pointer'
                          : 'text-slate-600 hover:bg-white hover:shadow-sm font-medium'
                      }`}>
                        {d}
                      </div>
                      {isCollection && !isToday && (
                        <div className="absolute bottom-0 w-1 h-1 rounded-full bg-emerald-500" />
                      )}
                    </div>
                  )
                })}
              </div>
              <div className="mt-6 pt-5 border-t border-slate-200/60 flex flex-col gap-3">
                <div className="flex items-center gap-3 text-sm">
                  <div className="w-3 h-3 rounded-md bg-emerald-500 shadow-sm" />
                  <span className="font-medium text-slate-600">Día Actual</span>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <div className="w-3 h-3 rounded-md bg-emerald-50 border border-emerald-100" />
                  <span className="font-medium text-slate-600">Día de Recolección</span>
                </div>
              </div>

              {/* Tip contextual */}
              {activeSearch && results.length > 0 && (
                <div className="mt-6 p-4 bg-emerald-50 rounded-2xl border border-emerald-100">
                  <p className="text-xs font-bold text-emerald-700 uppercase tracking-wide mb-1">
                    Tu calle
                  </p>
                  <p className="text-sm font-semibold text-emerald-800">{activeSearch}</p>
                  <p className="text-xs text-emerald-600 mt-1">
                    {results.length} ruta{results.length !== 1 ? 's' : ''} detectada{results.length !== 1 ? 's' : ''}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
