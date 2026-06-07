'use client'

import React from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Settings as SettingsIcon, Bell, Shield, Database, Key } from 'lucide-react'

export default function AdminSettingsPage() {
  return (
    <div className="flex-1 flex flex-col">
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200 px-6 py-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Configuración</h1>
          <p className="text-xs text-slate-500">Ajustes del sistema</p>
        </div>
      </header>

      <main className="flex-1 p-6">
        <div className="max-w-2xl space-y-6">
<Card variant="glass">
            <CardContent className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="h-10 w-10 rounded-lg bg-slate-100 flex items-center justify-center text-slate-600">
                  <Bell size={20} />
                </div>
                <div>
                  <h2 className="text-sm font-semibold text-slate-800">Notificaciones</h2>
                  <p className="text-xs text-slate-500">Configurar alertas del sistema</p>
                </div>
              </div>
              <div className="space-y-3">
                <label className="flex items-center justify-between">
                  <span className="text-sm text-slate-600">Notificaciones por email</span>
                  <input type="checkbox" className="w-5 h-5 rounded" defaultChecked />
                </label>
                <label className="flex items-center justify-between">
                  <span className="text-sm text-slate-600">Alertas de incidencias</span>
                  <input type="checkbox" className="w-5 h-5 rounded" defaultChecked />
                </label>
              </div>
            </CardContent>
          </Card>

          <Card variant="glass">
            <CardContent className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="h-10 w-10 rounded-lg bg-slate-100 flex items-center justify-center text-slate-600">
                  <Shield size={20} />
                </div>
                <div>
                  <h2 className="text-sm font-semibold text-slate-800">Seguridad</h2>
                  <p className="text-xs text-slate-500">Ajustes de seguridad</p>
                </div>
              </div>
              <Button size="sm" variant="outline" leftIcon={<Key size={14} />}>
                Cambiar Contraseña
              </Button>
            </CardContent>
          </Card>

          <Card variant="glass">
            <CardContent className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="h-10 w-10 rounded-lg bg-slate-100 flex items-center justify-center text-slate-600">
                  <Database size={20} />
                </div>
                <div>
                  <h2 className="text-sm font-semibold text-slate-800">Base de Datos</h2>
                  <p className="text-xs text-slate-500">Gestión de datos</p>
                </div>
              </div>
              <div className="space-y-3">
                <Button size="sm" variant="outline">Exportar Datos</Button>
                <Button size="sm" variant="outline">Respaldar BD</Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}