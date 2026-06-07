'use client'

import React from 'react'
import useSWR from 'swr'
import { fetcher } from '@/lib/utils/fetcher'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Bell, MapPin, Clock, Send } from 'lucide-react'

type AlertData = {
  id: number
  title: string
  message: string
  zone: { id: number; name: string } | null
  sentAt: string
}

export default function AdminAlertsPage() {
  const { data: alerts, isLoading } = useSWR<AlertData[]>('/api/alerts', fetcher)

  return (
    <div className="flex-1 flex flex-col">
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200 px-6 py-4">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-xl font-bold text-slate-900">Alertas</h1>
            <p className="text-xs text-slate-500">Envío de notificaciones a ciudadanos</p>
          </div>
          <Button size="sm" leftIcon={<Send size={14} />}>
            Nueva Alerta
          </Button>
        </div>
      </header>

      <main className="flex-1 p-6">
        <div className="space-y-3">
          {isLoading ? (
            <div className="text-center py-8 text-slate-500">Cargando...</div>
          ) : alerts && alerts.length > 0 ? (
            alerts.map((alert) => (
              <Card key={alert.id} variant="glass">
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <div className="h-10 w-10 rounded-lg bg-red-100 flex items-center justify-center text-red-600 shrink-0">
                      <Bell size={20} />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-slate-800">{alert.title}</p>
                      <p className="text-sm text-slate-600 mt-1">{alert.message}</p>
                      <div className="flex items-center gap-4 mt-2 text-xs text-slate-500">
                        <span className="inline-flex items-center gap-1">
                          <Clock size={12} />
                          {new Date(alert.sentAt).toLocaleString('es-PE')}
                        </span>
                        {alert.zone && (
                          <span className="inline-flex items-center gap-1">
                            <MapPin size={12} />
                            {alert.zone.name}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            <div className="text-center py-8 text-slate-500">No hay alertas enviadas</div>
          )}
        </div>
      </main>
    </div>
  )
}