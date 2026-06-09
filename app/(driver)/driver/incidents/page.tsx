'use client'

import React, { useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { AlertTriangle, Send } from 'lucide-react'
import { useSession } from 'next-auth/react'
import { Button } from '@/components/ui/button'

const INCIDENT_TYPES = [
  { value: 'VEHICLE_BREAKDOWN', label: 'Avería del vehículo' },
  { value: 'BLOCKED_ROAD', label: 'Calle bloqueada' },
  { value: 'SPILL', label: 'Derrame de residuos' },
  { value: 'OTHER', label: 'Otro' },
]

export default function DriverIncidentsPage() {
  const { data: session } = useSession()
  const driverId = session?.user?.id

  const [type, setType] = useState('VEHICLE_BREAKDOWN')
  const [description, setDescription] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!driverId) return

    setIsSubmitting(true)
    setMessage(null)

    try {
      const res = await fetch('/api/incidents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          driverId,
          type,
          description,
        }),
      })
      const data = await res.json()
      
      if (res.ok && data.success) {
        setMessage({ type: 'success', text: 'Incidencia reportada correctamente.' })
        setDescription('')
        setType('VEHICLE_BREAKDOWN')
      } else {
        setMessage({ type: 'error', text: data.error || 'Ocurrió un error.' })
      }
    } catch (error) {
      console.error(error)
      setMessage({ type: 'error', text: 'Error interno del servidor.' })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="flex-1 flex flex-col overflow-y-auto">
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200 px-6 py-4 flex-shrink-0">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-xl font-bold text-slate-900">Incidencias</h1>
            <p className="text-xs text-slate-500">Reportes operativos</p>
          </div>
        </div>
      </header>
      <main className="flex-1 p-6">
        <div className="max-w-xl mx-auto space-y-6">
          <Card variant="glass">
            <CardContent className="p-6">
              <div className="text-center mb-6">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-orange-100 mb-4">
                  <AlertTriangle size={32} className="text-orange-600" />
                </div>
                <h2 className="text-lg font-bold text-slate-800">Reportar Problema</h2>
                <p className="text-sm text-slate-500">
                  Notifica rápidamente cualquier inconveniente durante tu ruta.
                </p>
              </div>

              {message && (
                <div className={`p-4 rounded-xl mb-6 text-sm font-medium ${message.type === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
                  {message.text}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">
                    Tipo de Incidencia
                  </label>
                  <select
                    className="w-full rounded-xl border-slate-200 bg-white px-4 py-3 text-sm focus:border-emerald-500 focus:ring-emerald-500"
                    value={type}
                    onChange={(e) => setType(e.target.value)}
                    required
                  >
                    {INCIDENT_TYPES.map(t => (
                      <option key={t.value} value={t.value}>{t.label}</option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">
                    Descripción
                  </label>
                  <textarea
                    className="w-full rounded-xl border-slate-200 bg-white px-4 py-3 text-sm focus:border-emerald-500 focus:ring-emerald-500 min-h-[120px]"
                    placeholder="Describe los detalles de la incidencia..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    required
                  />
                </div>

                <div className="pt-2">
                  <Button
                    type="submit"
                    className="w-full bg-orange-500 hover:bg-orange-600 text-white border-0 shadow-lg shadow-orange-500/30"
                    disabled={isSubmitting}
                    isLoading={isSubmitting}
                    leftIcon={!isSubmitting && <Send size={18} />}
                  >
                    Enviar Reporte
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}