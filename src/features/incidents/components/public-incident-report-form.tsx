'use client'

import { useState, useRef, useEffect } from 'react'
import type maplibregl from 'maplibre-gl'
import { MapPin, Send, Camera, X, AlertTriangle, CheckCircle2 } from 'lucide-react'
import type { IncidentReportType } from '../types/incident.types'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Alert } from '@/components/ui/alert'
import { Card, CardContent } from '@/components/ui/card'
import { createMap, createMarker, createNavigationControl, formatCoordinate } from '@/lib/maps/maplibre-utils'

const incidentTypes: IncidentReportType[] = [
  'Basura acumulada',
  'Contenedor lleno',
  'Camión no pasó',
  'Punto crítico',
]

type FieldErrors = {
  location?: string
  description?: string
}

export function PublicIncidentReportForm() {
  const [type, setType] = useState<IncidentReportType>('Basura acumulada')
  const [location, setLocation] = useState('')
  const [description, setDescription] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [trackingCode, setTrackingCode] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [isLocating, setIsLocating] = useState(false)
  const [selectedCoords, setSelectedCoords] = useState<{ lat: number; lng: number } | null>(null)
  const mapContainerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<maplibregl.Map | null>(null)
  const markerRef = useRef<maplibregl.Marker | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const resetForm = () => {
    setType('Basura acumulada')
    setLocation('')
    setDescription('')
    setImagePreview(null)
    setSelectedFile(null)
    if (fileInputRef.current) fileInputRef.current.value = ''
    setError(null)
    setSuccess(null)
    setFieldErrors({})
    setTrackingCode(null)
  }

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      setError('Solo se permiten imágenes (png, jpg, jpeg, gif, webp).')
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('La imagen es muy pesada (max 5MB)')
      return
    }

    const reader = new FileReader()
    reader.onloadend = () => {
      setImagePreview(reader.result as string)
      setSelectedFile(file)
    }
    reader.readAsDataURL(file)
  }

  const updateMarker = (lat: number, lng: number) => {
    if (!mapRef.current) return

    if (markerRef.current) {
      markerRef.current.remove()
    }

    const marker = createMarker({ color: '#16a34a' })
      .setLngLat([lng, lat])
      .addTo(mapRef.current)

    markerRef.current = marker
    mapRef.current.flyTo({ center: [lng, lat], zoom: 15, essential: true })
  }

  const reverseGeocode = async (lat: number, lng: number) => {
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}`
      )

      if (!response.ok) {
        throw new Error('No se pudo obtener la dirección desde la ubicación.')
      }

      const data = await response.json()
      return (data.display_name as string) || formatCoordinate(lat, lng, 5)
    } catch (geoError) {
      console.error(geoError)
      return formatCoordinate(lat, lng, 5)
    }
  }

  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return

    const map = createMap(mapContainerRef.current, {
      center: [-71.97, -13.525],
      zoom: 12,
      minZoom: 10,
      maxZoom: 18,
    })

    map.addControl(createNavigationControl(), 'top-right')

    map.on('load', () => {
      map.resize()
      if (mapContainerRef.current) {
        mapContainerRef.current.style.visibility = 'visible'
      }
    })

    map.on('click', async (event: maplibregl.MapMouseEvent) => {
      const { lat, lng } = event.lngLat
      setSelectedCoords({ lat, lng })
      updateMarker(lat, lng)
      const address = await reverseGeocode(lat, lng)
      setLocation(address)
      setFieldErrors({})
      setError(null)
    })

    mapRef.current = map

    return () => {
      map.remove()
      mapRef.current = null
    }
  }, [])

  const handleUseLocation = () => {
    if (!navigator.geolocation) {
      setError('Tu navegador no soporta geolocalización.')
      return
    }

    setError(null)
    setFieldErrors({})
    setIsLocating(true)

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}`
          )

          if (!response.ok) {
            throw new Error('No se pudo obtener la dirección desde la ubicación.')
          }

          const data = await response.json()
          const address = data.display_name as string
          setLocation(address || `Lat: ${latitude.toFixed(5)}, Lng: ${longitude.toFixed(5)}`)
        } catch (geoError) {
          console.error(geoError)
          setError('No se pudo completar la ubicación automáticamente. Ingresa la dirección manualmente.')
        } finally {
          setIsLocating(false)
        }
      },
      (geoError) => {
        console.error(geoError)
        setError('No se pudo acceder a tu ubicación. Revisa los permisos del navegador.')
        setIsLocating(false)
      },
      {
        enableHighAccuracy: false,
        timeout: 10000,
        maximumAge: 60000,
      }
    )
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError(null)
    setSuccess(null)
    setFieldErrors({})

    const errors: FieldErrors = {}
    if (!location.trim()) {
      errors.location = 'La ubicación es obligatoria.'
    }
    if (!description.trim()) {
      errors.description = 'La descripción es obligatoria.'
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors)
      setError('Completa los campos obligatorios antes de enviar el reporte.')
      return
    }

    setIsSubmitting(true)

    try {
      const formData = new FormData()
      formData.append('type', type)
      formData.append('location', location)
      formData.append('description', description)
      if (selectedCoords) {
        formData.append('latitude', String(selectedCoords.lat))
        formData.append('longitude', String(selectedCoords.lng))
      }
      if (selectedFile) {
        formData.append('photo', selectedFile)
      }

      const response = await fetch('/api/incidents', {
        method: 'POST',
        body: formData,
      })

      const result = await response.json()

      if (!response.ok || !result.success) {
        setError(result.error || 'No se pudo enviar el reporte. Intenta de nuevo más tarde.')
        return
      }

      setSuccess('Tu reporte fue registrado con éxito.')
      setTrackingCode(result.data?.trackingCode || null)
      setLocation('')
      setDescription('')
      setImagePreview(null)
      if (fileInputRef.current) fileInputRef.current.value = ''
    } catch (err) {
      console.error(err)
      setError('Ocurrió un error al enviar el reporte. Intenta de nuevo.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Card variant="glass" className="p-6 sm:p-10">
      <CardContent className="p-0">
        {success && trackingCode ? (
          <div className="flex flex-col gap-6 p-6 sm:p-8">
            <div className="text-center">
              <div className="mx-auto mb-4 h-16 w-16 rounded-full bg-emerald-100 text-emerald-700 grid place-items-center">
                <CheckCircle2 size={32} />
              </div>
              <h2 className="text-3xl font-bold text-slate-900 mb-3">Reporte enviado</h2>
              <p className="text-slate-600 leading-relaxed max-w-2xl mx-auto">
                Gracias por tu reporte. Tu incidencia ha sido registrada y se está procesando sin pedirte datos personales.
              </p>
            </div>

            <div className="rounded-3xl border border-emerald-200 bg-emerald-50 p-6 text-center">
              <p className="text-sm uppercase tracking-[0.24em] text-emerald-600 font-semibold mb-3">Código de seguimiento</p>
              <div className="bg-white px-5 py-4 rounded-3xl border border-emerald-300 inline-block font-mono text-2xl font-bold tracking-[0.16em] text-slate-800 shadow-sm">
                {trackingCode}
              </div>
              <p className="text-xs text-emerald-600 mt-3">Usa este código para consultar el estado de tu reporte.</p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
              <Button type="button" variant="secondary" onClick={resetForm} className="w-full sm:w-auto">
                Enviar otro reporte
              </Button>
            </div>
          </div>
        ) : (
          <form className="flex flex-col gap-6" onSubmit={handleSubmit}>
            <div className="grid gap-6">
              <div className="flex flex-col gap-6">
                <div className="flex flex-col gap-2">
                  <label htmlFor="type" className="font-bold text-slate-700 text-sm">Tipo de Incidencia</label>
                  <select
                    id="type"
                    name="type"
                    value={type}
                    onChange={(event) => setType(event.target.value as IncidentReportType)}
                    className="w-full px-4 py-3 rounded-2xl bg-white border border-slate-200 focus:ring-2 focus:ring-[#7dd3fc] text-slate-700 outline-none transition-all font-medium"
                  >
                    {incidentTypes.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-3">
                    <label htmlFor="location" className="font-bold text-slate-700 text-sm">Ubicación</label>
                    <button
                      type="button"
                      onClick={handleUseLocation}
                      disabled={isLocating}
                      className="text-slate-600 text-xs font-semibold hover:text-slate-900 transition-colors"
                    >
                      {isLocating ? 'Obteniendo ubicación...' : 'Usar mi ubicación'}
                    </button>
                  </div>
                  <Input
                    id="location"
                    label=""
                    type="text"
                    placeholder="Ej. Plaza de Cusco"
                    leftIcon={<MapPin size={18} />}
                    value={location}
                    onChange={(event) => setLocation(event.target.value)}
                    error={fieldErrors.location}
                  />
                </div>
              </div>

              <div className="rounded-3xl overflow-hidden border border-slate-200">
                <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 text-sm text-slate-700 flex items-center justify-between">
                  <span>Selecciona en el mapa</span>
                  <span className="text-xs text-slate-500">
                    {selectedCoords ? `${selectedCoords.lat.toFixed(5)}, ${selectedCoords.lng.toFixed(5)}` : 'Haz clic para ubicar'}
                  </span>
                </div>
                <div ref={mapContainerRef} className="h-80 sm:h-90 lg:h-105 w-full invisible" />
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="description" className="font-bold text-slate-700 text-sm">Descripción</label>
              <textarea
                id="description"
                name="description"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                rows={5}
                placeholder="Describe brevemente la situación..."
                className={`w-full px-4 py-3 rounded-2xl bg-white border border-slate-200 text-slate-700 outline-none transition-all font-medium resize-none ${fieldErrors.description ? 'border-red-500 ring-2 ring-red-500 focus:ring-red-500' : 'focus:border-[#7dd3fc] focus:ring-[#7dd3fc]'}`}
              />
              {fieldErrors.description && (
                <p className="mt-1 text-sm text-red-600 flex items-center gap-1">
                  <AlertTriangle size={14} />
                  {fieldErrors.description}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-2">
              <label className="font-bold text-slate-700 text-sm">Evidencia (Foto)</label>
              {!imagePreview ? (
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full h-32 border-2 border-dashed border-slate-300 rounded-2xl flex flex-col items-center justify-center text-slate-500 cursor-pointer hover:border-cyan-400 hover:bg-cyan-50/50 transition-all"
                >
                  <Camera size={32} className="mb-2 text-slate-400" />
                  <span className="text-sm font-medium">Click para subir una foto</span>
                </div>
              ) : (
                <div className="relative w-full h-48 rounded-2xl overflow-hidden border border-slate-200">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={imagePreview} alt="Evidencia" className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => {
                      setImagePreview(null)
                      if (fileInputRef.current) fileInputRef.current.value = ''
                    }}
                    className="absolute top-2 right-2 bg-black/50 text-white p-1.5 rounded-full hover:bg-red-500 transition-colors"
                  >
                    <X size={16} />
                  </button>
                </div>
              )}
              <input
                type="file"
                accept="image/*"
                ref={fileInputRef}
                className="hidden"
                onChange={handleImageChange}
              />
            </div>

            <Button type="submit" isLoading={isSubmitting} className="w-full" leftIcon={<Send size={18} />}>
              {isSubmitting ? 'Enviando...' : 'Enviar Reporte'}
            </Button>

            {error && (
              <Alert variant="error" className="mt-4">{error}</Alert>
            )}
          </form>
        )}
      </CardContent>
    </Card>
  )
}
