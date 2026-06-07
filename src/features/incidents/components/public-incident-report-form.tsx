'use client'

import { useState } from 'react'
import { MapPin, Send } from 'lucide-react'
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
  const [isSubmitting, setIsSubmitting] = useState(false)

  const resetForm = () => {
    setType('Basura acumulada')
    setLocation('')
    setDescription('')
    setError(null)
    setSuccess(null)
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
        }),
      })

      const result = await response.json()

      if (!response.ok || !result.success) {
        setError(result.error || 'No se pudo enviar el reporte. Intenta de nuevo más tarde.')
        return
      }

      setSuccess('Reporte enviado con éxito. Gracias por ayudar a mejorar la ciudad.')
      resetForm()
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

<Button type="submit" isLoading={isSubmitting} className="w-full" leftIcon={<Send size={18} />}>
            {isSubmitting ? 'Enviando...' : 'Enviar Reporte'}
          </Button>
        </form>

        {error && (
          <Alert variant="error" className="mt-4">{error}</Alert>
        )}
        {success && (
          <Alert variant="success" className="mt-4">{success}</Alert>
        )}
      </CardContent>
    </Card>
  )
}
