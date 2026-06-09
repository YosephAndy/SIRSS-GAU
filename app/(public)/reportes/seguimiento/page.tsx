'use client'

import { useState } from 'react'
import { Search, Loader2, CheckCircle2, Clock, CheckSquare } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Alert } from '@/components/ui/alert'

type IncidentData = {
  id: number
  type: string
  status: 'PENDING' | 'IN_PROGRESS' | 'RESOLVED'
  description: string
  createdAt: string
  resolvedAt: string | null
  trackingCode: string
}

export default function TrackingPage() {
  const [code, setCode] = useState('')
  const [incident, setIncident] = useState<IncidentData | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!code.trim()) return

    setIsLoading(true)
    setError(null)
    setIncident(null)

    try {
      const response = await fetch(`/api/incidents/${encodeURIComponent(code.trim())}`)
      const result = await response.json()

      if (!response.ok || !result.success) {
        setError(result.error || 'No se encontró la incidencia. Verifica el código.')
        return
      }

      setIncident(result.data)
    } catch (err) {
      setError('Error al consultar el estado.')
    } finally {
      setIsLoading(false)
    }
  }

  const getStatusDisplay = (status: string) => {
    switch (status) {
      case 'PENDING':
        return {
          icon: <Clock className="text-yellow-500" size={32} />,
          text: 'Pendiente',
          color: 'text-yellow-700 bg-yellow-50 border-yellow-200'
        }
      case 'IN_PROGRESS':
        return {
          icon: <Loader2 className="text-blue-500 animate-spin" size={32} />,
          text: 'En Progreso',
          color: 'text-blue-700 bg-blue-50 border-blue-200'
        }
      case 'RESOLVED':
        return {
          icon: <CheckCircle2 className="text-emerald-500" size={32} />,
          text: 'Resuelto',
          color: 'text-emerald-700 bg-emerald-50 border-emerald-200'
        }
      default:
        return {
          icon: <CheckSquare className="text-slate-500" size={32} />,
          text: status,
          color: 'text-slate-700 bg-slate-50 border-slate-200'
        }
    }
  }

  return (
    <main className="min-h-screen bg-[#f8fafc] pt-24 pb-20">
      <div className="w-full max-w-[800px] mx-auto px-4 sm:px-6">
        <section className="mb-12 text-center">
          <p className="text-sm uppercase tracking-[0.4em] text-[#2563eb] font-semibold mb-4">Seguimiento</p>
          <h1 className="text-4xl font-extrabold text-slate-900 mb-4">Consulta el estado de tu reporte</h1>
          <p className="text-slate-600 text-lg">
            Ingresa el código que recibiste al crear tu incidencia para ver en qué estado se encuentra.
          </p>
        </section>

        <Card className="p-6 sm:p-10 mb-8 border-slate-200 shadow-xl shadow-slate-200/50">
          <CardContent className="p-0">
            <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-4 items-end">
              <div className="flex-1 w-full">
                <Input
                  label="Código de Seguimiento"
                  placeholder="Ej: INC-ABC1234"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  leftIcon={<Search size={18} />}
                  className="uppercase font-mono tracking-wider"
                />
              </div>
              <Button type="submit" isLoading={isLoading} className="w-full sm:w-auto px-8" size="lg">
                Consultar
              </Button>
            </form>

            {error && <Alert variant="error" className="mt-6">{error}</Alert>}
          </CardContent>
        </Card>

        {incident && (() => {
          const status = getStatusDisplay(incident.status)
          return (
            <Card className="overflow-hidden border-slate-200 shadow-md animate-in fade-in slide-in-from-bottom-4">
              <div className={`p-6 sm:p-8 flex items-center gap-6 border-b ${status.color}`}>
                <div className="bg-white p-3 rounded-full shadow-sm">
                  {status.icon}
                </div>
                <div>
                  <p className="text-sm font-semibold uppercase tracking-wider mb-1 opacity-80">Estado Actual</p>
                  <h2 className="text-2xl font-bold">{status.text}</h2>
                </div>
              </div>
              <CardContent className="p-6 sm:p-8 space-y-6">
                <div>
                  <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-2">Detalles del Reporte</h3>
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                    <p className="text-slate-800 font-medium mb-1">{incident.type}</p>
                    <p className="text-slate-600 text-sm whitespace-pre-wrap">{incident.description}</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Fecha de Creación</h3>
                    <p className="text-slate-800 font-medium">
                      {new Date(incident.createdAt).toLocaleDateString('es-PE', {
                        year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit'
                      })}
                    </p>
                  </div>
                  {incident.resolvedAt && (
                    <div>
                      <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Fecha de Resolución</h3>
                      <p className="text-slate-800 font-medium">
                        {new Date(incident.resolvedAt).toLocaleDateString('es-PE', {
                          year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit'
                        })}
                      </p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          )
        })()}
      </div>
    </main>
  )
}
