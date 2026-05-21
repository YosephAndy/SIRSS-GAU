'use client'

import React, { useMemo, useState } from 'react'
import useSWR from 'swr'
import { Clock, Map, MapPin, Search } from 'lucide-react'
import { fetcher } from '@/lib/utils/fetcher'
import type { ScheduleWithZone } from '@/features/schedules/types/schedule.types'
import type { ZoneRecord } from '@/features/zones/types/zone.types'

const osmZoom = 15
const osmCenter = { lat: -13.5258, lng: -71.9668 }

const mainWanchaqStreets = [
  'Av. de la Cultura',
  'Av. Garcilaso',
  'Av. Huayruropata',
  'Jr. Tullumayo',
  'Av. Los Incas',
]

function latLngToWorldPixel(lat: number, lng: number, zoom: number) {
  const sinLat = Math.sin((lat * Math.PI) / 180)
  const scale = 256 * 2 ** zoom

  return {
    x: ((lng + 180) / 360) * scale,
    y: (0.5 - Math.log((1 + sinLat) / (1 - sinLat)) / (4 * Math.PI)) * scale,
  }
}

function markerOffset(point: { lat: number; lng: number }) {
  const center = latLngToWorldPixel(osmCenter.lat, osmCenter.lng, osmZoom)
  const marker = latLngToWorldPixel(point.lat, point.lng, osmZoom)

  return {
    x: marker.x - center.x,
    y: marker.y - center.y,
  }
}

function tileUrl(tileX: number, tileY: number) {
  return `https://tile.openstreetmap.org/${osmZoom}/${tileX}/${tileY}.png`
}

export default function MonitoringMap() {
  const [zoneId, setZoneId] = useState<string>('')
  const [streetQuery, setStreetQuery] = useState<string>('')

  const { data: zones, error: zonesError } = useSWR<ZoneRecord[]>('/api/zones', fetcher)

  const params = useMemo(() => {
    const p = new URLSearchParams()
    if (zoneId) p.append('zoneId', zoneId)
    if (streetQuery.trim()) p.append('streetName', streetQuery.trim())
    return p.toString() ? `?${p.toString()}` : ''
  }, [zoneId, streetQuery])

  const { data: schedules, error: schedulesError } = useSWR<ScheduleWithZone[]>(`/api/schedules${params}`, fetcher)
  const allSchedules = schedules ?? []
  const selectedSchedules = streetQuery
    ? allSchedules.filter((schedule) => schedule.referenceStreet === streetQuery)
    : []
  const selectedStreetSchedule = selectedSchedules[0]

  const toggleStreetSelection = (street?: string) => {
    if (!street) return
    setStreetQuery((currentStreet) => currentStreet === street ? '' : street)
  }
  const centerTile = latLngToWorldPixel(osmCenter.lat, osmCenter.lng, osmZoom)
  const centerTileX = Math.floor(centerTile.x / 256)
  const centerTileY = Math.floor(centerTile.y / 256)
  const tileOffsetX = centerTile.x % 256
  const tileOffsetY = centerTile.y % 256
  const tiles = [-1, 0, 1].flatMap((x) =>
    [-1, 0, 1].map((y) => ({
      x,
      y,
      tileX: centerTileX + x,
      tileY: centerTileY + y,
    }))
  )

  if (zonesError || schedulesError) {
    return (
      <div className="rounded-lg border border-red-100 bg-red-50 p-6 text-red-700">
        Error cargando datos del mapa.
      </div>
    )
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8">
      <div className="mb-6 rounded-lg border border-slate-200 bg-white p-4 shadow-sm md:p-5">
        <div className="grid gap-3 md:grid-cols-[1fr_280px]">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
            <input
              placeholder="Buscar calle principal de Wanchaq"
              className="w-full rounded-lg border border-slate-200 bg-white py-3 pl-12 pr-4 text-slate-800 shadow-sm outline-none transition focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100"
              value={streetQuery}
              onChange={(e) => setStreetQuery(e.target.value)}
            />
          </div>

          <div className="relative">
            <Map className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
            <select
              value={zoneId}
              onChange={(e) => setZoneId(e.target.value)}
              className="w-full appearance-none rounded-lg border border-slate-200 bg-white py-3 pl-12 pr-4 text-slate-800 shadow-sm outline-none transition focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100"
            >
              <option value="">Todas las zonas</option>
              {zones?.map(z => (
                <option key={z.id} value={z.id}>{z.name}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {mainWanchaqStreets.map((street) => {
            const isActive = streetQuery === street
            return (
              <button
                key={street}
                type="button"
                onClick={() => toggleStreetSelection(street)}
                className={`rounded-full border px-3 py-1.5 text-sm transition ${
                  isActive
                    ? 'border-cyan-600 bg-cyan-600 text-white'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-cyan-300 hover:bg-cyan-50'
                }`}
              >
                {street}
              </button>
            )
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
        <aside className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm md:col-span-5">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h4 className="text-lg font-bold text-slate-950">
              {streetQuery ? 'Horario seleccionado' : 'Horarios por calle'}
            </h4>
            {streetQuery ? (
              <button
                type="button"
                onClick={() => setStreetQuery('')}
                className="text-sm font-medium text-cyan-700 hover:text-cyan-900"
              >
                Ver todas
              </button>
            ) : null}
          </div>

          {selectedSchedules.length > 0 ? (
            <ul className="space-y-3">
              {selectedSchedules.map((schedule) => (
                <li
                  key={schedule.id}
                  className="rounded-lg border border-slate-200 bg-white p-4 transition hover:border-cyan-200 hover:bg-cyan-50/40"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <div className="font-semibold text-slate-950">
                        {schedule.referenceStreet ?? schedule.zone?.name ?? 'Zona'}
                      </div>
                      <div className="mt-1 flex items-center gap-1.5 text-sm text-slate-600">
                        <MapPin size={14} />
                        <span>{schedule.referencePoint ?? schedule.zone?.name}</span>
                      </div>
                      <div className="mt-2 text-xs font-semibold uppercase tracking-wide text-cyan-700">
                        {schedule.day} · {schedule.serviceLabel ?? 'Recojo programado'}
                      </div>
                    </div>

                    <div className="shrink-0 rounded-lg bg-slate-950 px-3 py-2 text-right text-white">
                      <div className="flex items-center gap-1.5 font-mono text-sm">
                        <Clock size={14} />
                        {schedule.startTime}
                      </div>
                      <div className="mt-0.5 text-xs text-slate-300">hasta {schedule.endTime}</div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <div className="rounded-lg border border-dashed border-slate-200 p-4 text-sm text-slate-500">
              Selecciona un punto del mapa para ver la hora estimada de paso del recolector.
            </div>
          )}
        </aside>

        <main className="flex min-h-[520px] flex-col rounded-lg border border-slate-200 bg-slate-50 p-4 shadow-inner md:col-span-7">
          <div className="relative flex-1 overflow-hidden rounded-lg border border-slate-300 bg-slate-100">
            <div
              className="absolute left-1/2 top-1/2 h-[768px] w-[768px]"
              style={{
                transform: `translate(calc(-50% - ${tileOffsetX}px), calc(-50% - ${tileOffsetY}px))`,
              }}
            >
              {tiles.map((tile) => (
                <img
                  key={`${tile.tileX}-${tile.tileY}`}
                  alt=""
                  className="absolute h-64 w-64 select-none"
                  draggable={false}
                  src={tileUrl(tile.tileX, tile.tileY)}
                  style={{
                    left: `${(tile.x + 1) * 256}px`,
                    top: `${(tile.y + 1) * 256}px`,
                  }}
                />
              ))}
            </div>

            <div className="absolute left-4 top-4 rounded-lg bg-white/95 px-3 py-2 text-sm shadow-sm">
              <div className="font-semibold text-slate-900">Mapa real de Wanchaq</div>
              <div className="text-xs text-slate-500">Doble click en un punto para ver horario</div>
            </div>

            {allSchedules.map((schedule) => {
              if (!schedule.referenceStreet || !schedule.mapPoint) return null

              const isSelected = streetQuery === schedule.referenceStreet
              const offset = markerOffset(schedule.mapPoint)

              return (
                <button
                  key={`map-${schedule.id}`}
                  type="button"
                  onDoubleClick={() => toggleStreetSelection(schedule.referenceStreet)}
                  onClick={() => toggleStreetSelection(schedule.referenceStreet)}
                  className="absolute z-20 -translate-x-1/2 -translate-y-full text-left"
                  style={{
                    left: `calc(50% + ${offset.x}px)`,
                    top: `calc(50% + ${offset.y}px)`,
                  }}
                  title={`Seleccionar ${schedule.referenceStreet}`}
                >
                  <span
                    className={`relative block h-9 w-9 rounded-full border-4 shadow-lg transition ${
                      isSelected
                        ? 'border-white bg-cyan-600 ring-4 ring-cyan-300'
                        : 'border-white bg-red-600 hover:bg-cyan-600'
                    }`}
                  >
                    <MapPin className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-white" size={20} />
                  </span>
                  <span
                    className={`absolute left-1/2 top-10 hidden -translate-x-1/2 whitespace-nowrap rounded-md px-2 py-1 text-xs font-semibold shadow-md md:block ${
                      isSelected ? 'bg-cyan-700 text-white' : 'bg-white text-slate-800'
                    }`}
                  >
                    {schedule.referenceStreet}
                  </span>
                </button>
              )
            })}
          </div>

          <div className="mt-4 rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
            <h5 className="font-semibold text-slate-950">Informacion rapida</h5>
            <p className="mt-2 text-sm text-slate-600">
              {selectedStreetSchedule
                ? `${selectedStreetSchedule.referenceStreet}: ${selectedStreetSchedule.day}, ${selectedStreetSchedule.startTime} - ${selectedStreetSchedule.endTime}.`
                : 'Haz doble click sobre una calle del mapa para ver su horario al costado.'}
            </p>
          </div>
        </main>
      </div>
    </div>
  )
}
