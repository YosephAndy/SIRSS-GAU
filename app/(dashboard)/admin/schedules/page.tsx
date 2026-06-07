'use client'

import React from 'react'
import useSWR from 'swr'
import { fetcher } from '@/lib/utils/fetcher'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Clock, Map, Plus, Sun, Moon, SunMoon } from 'lucide-react'

type ScheduleData = {
  id: number
  day: string
  shift: string
  startTime: string
  endTime: string
  referenceStreet: string | null
  zone: { id: number; name: string }
}

const SHIFT_ICONS: Record<string, React.ReactNode> = {
  MANANA: <Sun size={14} className="text-yellow-500" />,
  TARDE: <Moon size={14} className="text-orange-500" />,
  FURGON: <SunMoon size={14} className="text-blue-500" />,
}

const SHIFT_COLORS: Record<string, string> = {
  MANANA: 'bg-yellow-100 text-yellow-700',
  TARDE: 'bg-orange-100 text-orange-700',
  FURGON: 'bg-blue-100 text-blue-700',
}

const DAY_ORDER = ['LUNES', 'MARTES', 'MIERCOLES', 'JUEVES', 'VIERNES', 'SABADO', 'DOMINGO']

export default function AdminSchedulesPage() {
  const { data: schedules, isLoading } = useSWR<ScheduleData[]>('/api/schedules', fetcher)

  const groupedByZone = React.useMemo(() => {
    if (!schedules) return {}
    return schedules.reduce((acc, schedule) => {
      const zoneName = schedule.zone.name
      if (!acc[zoneName]) acc[zoneName] = []
      acc[zoneName].push(schedule)
      return acc
    }, {} as Record<string, ScheduleData[]>)
  }, [schedules])

  return (
    <div className="flex-1 flex flex-col">
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200 px-6 py-4">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-xl font-bold text-slate-900">Horarios</h1>
            <p className="text-xs text-slate-500">Cronograma de recolección por zona</p>
          </div>
          <Button size="sm" leftIcon={<Plus size={14} />}>
            Nuevo Horario
          </Button>
        </div>
      </header>

      <main className="flex-1 p-6">
        {isLoading ? (
          <div className="text-center py-8 text-slate-500">Cargando...</div>
        ) : Object.keys(groupedByZone).length > 0 ? (
<div className="space-y-6">
            {Object.entries(groupedByZone).map(([zoneName, zoneSchedules]) => (
              <Card key={zoneName} variant="glass">
                <CardContent className="p-4">
                  <div className="flex items-center gap-2 mb-4">
                    <Map size={16} className="text-cyan-600" />
                    <h2 className="text-sm font-semibold text-slate-800">{zoneName}</h2>
                  </div>
                  <div className="grid grid-cols-7 gap-2">
                    {DAY_ORDER.map((day) => {
                      const daySchedules = zoneSchedules.filter(s => s.day === day)
                      return (
                        <div key={day} className="text-center">
                          <p className="text-xs font-medium text-slate-500 mb-2">{day.substring(0, 3)}</p>
                          <div className="space-y-1">
                            {daySchedules.length > 0 ? (
                              daySchedules.map((schedule) => (
                                <div
                                  key={schedule.id}
                                  className={`px-2 py-1.5 rounded-lg text-xs font-medium ${SHIFT_COLORS[schedule.shift] || 'bg-slate-100 text-slate-700'}`}
                                >
                                  <div className="flex items-center justify-center gap-1">
                                    {SHIFT_ICONS[schedule.shift]}
 </div>
                                  <p>{schedule.startTime}</p>
                                </div>
                              ))
                            ) : (
                              <div className="px-2 py-1.5 rounded-lg bg-slate-50 text-xs text-slate-400">
                                -
 </div>
                            )}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-slate-500">No hay horarios registrados</div>
        )}
      </main>
    </div>
  )
}