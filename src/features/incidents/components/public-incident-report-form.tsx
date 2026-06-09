'use client'

import { useState, useRef } from 'react'
import { MapPin, Send, Camera, X } from 'lucide-react'
import type { IncidentReportType } from '../types/incident.types'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Alert } from '@/components/ui/alert'
import { Card, CardContent } from '@/components/ui/card'

const incidentTypes: IncidentReportType[] = [
  'Basura acumulada',
  'Contenedor lleno',
  'Camión no pasó',
  'Punto crítico',
]

export function PublicIncidentReportForm() {
  const [type, setType] = useState<IncidentReportType>('Basura acumulada')
  const [location, setLocation] = useState('')
  const [description, setDescription] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [trackingCode, setTrackingCode] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const resetForm = () => {
    setType('Basura acumulada')
    setLocation('')
    setDescription('')
    setImagePreview(null)
    if (fileInputRef.current) fileInputRef.current.value = ''
    setError(null)
    setSuccess(null)
  }

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (file.size > 5 * 1024 * 1024) {
      setError('La imagen es muy pesada (max 5MB)')
      return
    }

    const reader = new FileReader()
    reader.onloadend = () => {
      setImagePreview(reader.result as string)
    }
    reader.readAsDataURL(file)
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError(null)
    setSuccess(null)

    if (!location.trim() || !description.trim()) {
      setError('Por favor completa todos los campos obligatorios.')
      return
    }

    setIsSubmitting(true)

    try {
      const response = await fetch('/api/incidents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type,
          location,
          description,
          imageUrl: imagePreview || undefined,
        }),
      })

      const result = await response.json()

      if (!response.ok || !result.success) {
        setError(result.error || 'No se pudo enviar el reporte. Intenta de nuevo más tarde.')
        return
      }

      setSuccess('Reporte enviado con éxito. Gracias por ayudar a mejorar la ciudad.')
      setTrackingCode(result.data?.trackingCode || null)
      
      // No reseteamos inmediatamente para que el usuario pueda ver su código
      setType('Basura acumulada')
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
    <Card className="p-6 sm:p-10">
      <CardContent className="p-0">
        <form className="flex flex-col gap-6" onSubmit={handleSubmit}>
          <div className="grid sm:grid-cols-2 gap-6">
            <div className="flex flex-col gap-2">
              <label htmlFor="type" className="font-bold text-slate-700 text-sm">Tipo de Incidencia</label>
              <select
                id="type"
                name="type"
                value={type}
                onChange={(event) => setType(event.target.value as IncidentReportType)}
                className="w-full px-4 py-3 rounded-2xl bg-[#f8fafc]/80 border-none focus:ring-2 focus:ring-[#7dd3fc] text-slate-700 outline-none transition-all font-medium"
              >
                {incidentTypes.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>

            <Input
              label="Ubicación"
              type="text"
              placeholder="Ej. Plaza de Cusco"
              leftIcon={<MapPin size={18} />}
              value={location}
              onChange={(event) => setLocation(event.target.value)}
            />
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
              className="w-full px-4 py-3 rounded-2xl bg-[#f8fafc]/80 border-none focus:ring-2 focus:ring-[#7dd3fc] text-slate-700 outline-none transition-all font-medium resize-none"
            />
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
        </form>

        {error && (
          <Alert variant="error" className="mt-4">{error}</Alert>
        )}
        {success && trackingCode && (
          <div className="mt-6 p-6 bg-emerald-50 border border-emerald-200 rounded-2xl text-center">
            <p className="text-emerald-700 font-medium mb-3">{success}</p>
            <p className="text-sm text-emerald-600 mb-2">Tu código de seguimiento es:</p>
            <div className="bg-white px-4 py-2 rounded-lg border border-emerald-300 inline-block font-mono text-xl font-bold tracking-wider text-slate-800 shadow-sm">
              {trackingCode}
            </div>
            <p className="text-xs text-emerald-600 mt-3">Guarda este código para consultar el estado de tu reporte.</p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
