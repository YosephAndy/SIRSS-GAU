'use client'

import type { ScheduleWithZone } from '@/features/schedules/types/schedule.types'
import type { ZoneRecord } from '@/features/zones/types/zone.types'

type AdminSchedulesClientProps = {
  initialSchedules: ScheduleWithZone[]
  zones: ZoneRecord[]
}

export function AdminSchedulesClient({
  initialSchedules,
  zones,
}: AdminSchedulesClientProps) {
  return (
    <section className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-bold text-slate-900">GestiÃ³n de Horarios</h1>
        <p className="mt-2 text-sm text-slate-600">
          Vista inicial para revisar los horarios registrados por zona.
        </p>
        <div className="mt-4 flex gap-3 text-sm text-slate-500">
          <span>{zones.length} zonas</span>
          <span>{initialSchedules.length} horarios</span>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table className="min-w-full divide-y divide-slate-200">
          <thead className="bg-slate-50">
            <tr className="text-left text-sm text-slate-600">
              <th className="px-4 py-3 font-semibold">Zona</th>
              <th className="px-4 py-3 font-semibold">DÃ­a</th>
              <th className="px-4 py-3 font-semibold">Inicio</th>
              <th className="px-4 py-3 font-semibold">Fin</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {initialSchedules.length > 0 ? (
              initialSchedules.map((schedule) => (
                <tr key={schedule.id} className="text-sm text-slate-700">
                  <td className="px-4 py-3">{schedule.zone.name}</td>
                  <td className="px-4 py-3">{schedule.day}</td>
                  <td className="px-4 py-3">{schedule.startTime}</td>
                  <td className="px-4 py-3">{schedule.endTime}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td className="px-4 py-6 text-sm text-slate-500" colSpan={4}>
                  No hay horarios registrados todavÃ­a.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  )
}
