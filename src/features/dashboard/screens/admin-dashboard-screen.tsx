'use client'

import React, { useState } from 'react'
import { signOut } from 'next-auth/react'
import { Leaf, Truck, Trash2, CheckCircle, AlertTriangle, MapPin, Settings, LogOut, FileText, Plus } from 'lucide-react'
import { CreateAnnouncementModal } from '@/features/announcements/components/create-announcement-modal'

export function AdminDashboardScreen() {
  const [isAnnouncementModalOpen, setIsAnnouncementModalOpen] = useState(false);

  return (
    <div className="p-8 bg-[#f8fafc] min-h-screen font-sans text-slate-800 relative overflow-hidden">
      {/* Background blobs for premium feel */}
      <div className="absolute -top-20 -right-20 w-96 h-96 bg-gradient-to-tr from-[#7dd3fc] to-[#38bdf8] rounded-full blur-3xl opacity-20 -z-10"></div>
      <div className="absolute -bottom-20 -left-20 w-96 h-96 bg-gradient-to-br from-[#86efac] to-[#34d399] rounded-full blur-3xl opacity-20 -z-10"></div>

      <header className="mb-12 flex justify-between items-center bg-white/60 backdrop-blur-md p-6 rounded-3xl border border-white/80 shadow-sm">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <div className="bg-gradient-to-tr from-[#86efac] to-[#7dd3fc] p-1.5 rounded-lg text-white">
              <Leaf size={16} />
            </div>
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">CleanCity Admin</span>
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900">Panel Administrativo</h1>
          <p className="text-slate-500 mt-1 text-sm">Gestión Inteligente de Residuos Sólidos - Cusco</p>
        </div>
        <div className="flex gap-4">
          <button 
            onClick={() => setIsAnnouncementModalOpen(true)}
            className="flex items-center gap-2 px-4 py-3 rounded-xl bg-blue-600 text-white font-semibold hover:bg-blue-700 transition-all shadow-sm"
          >
            <Plus size={20} />
            Publicar Aviso
          </button>
          <button className="p-3 rounded-xl bg-white border border-slate-100 hover:bg-slate-50 transition-all shadow-sm">
            <Settings size={20} className="text-slate-600" />
          </button>
          <button 
            onClick={() => signOut({ callbackUrl: '/' })}
            className="p-3 rounded-xl bg-white border border-slate-100 hover:bg-slate-50 transition-all shadow-sm"
          >
            <LogOut size={20} className="text-slate-600" />
          </button>
        </div>
      </header>

      {/* Grid of Key Smart City Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
        {/* Card 1 */}
        <div className="bg-white/60 backdrop-blur-md p-6 rounded-3xl border border-white/80 shadow-sm hover:shadow-md transition-all hover:scale-[1.02] cursor-pointer">
          <div className="flex justify-between items-center mb-4">
            <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">Unidades Activas</div>
            <div className="h-10 w-10 rounded-xl bg-[#dbeafe] flex items-center justify-center text-[#3b82f6]">
              <Truck size={20} />
            </div>
          </div>
          <div className="text-3xl font-extrabold text-slate-900 flex items-center gap-2">
            <span>12 / 15</span>
            <span className="inline-block w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
          </div>
          <p className="text-xs text-emerald-600 font-medium mt-2">↑ 92% de la flota operativa</p>
        </div>

        {/* Card 2 */}
        <div className="bg-white/60 backdrop-blur-md p-6 rounded-3xl border border-white/80 shadow-sm hover:shadow-md transition-all hover:scale-[1.02] cursor-pointer">
          <div className="flex justify-between items-center mb-4">
            <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">Residuos Hoy</div>
            <div className="h-10 w-10 rounded-xl bg-[#bbf7d0] flex items-center justify-center text-emerald-600">
              <Trash2 size={20} />
            </div>
          </div>
          <div className="text-3xl font-extrabold text-slate-900">24.8 <span className="text-lg font-bold text-slate-500">Ton</span></div>
          <p className="text-xs text-slate-500 mt-2">Meta diaria: 30 Ton</p>
        </div>

        {/* Card 3 */}
        <div className="bg-white/60 backdrop-blur-md p-6 rounded-3xl border border-white/80 shadow-sm hover:shadow-md transition-all hover:scale-[1.02] cursor-pointer">
          <div className="flex justify-between items-center mb-4">
            <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">Eficiencia</div>
            <div className="h-10 w-10 rounded-xl bg-[#fed7aa] flex items-center justify-center text-orange-600">
              <CheckCircle size={20} />
            </div>
          </div>
          <div className="text-3xl font-extrabold text-slate-900">85.4%</div>
          <p className="text-xs text-emerald-600 font-medium mt-2">↑ +2.1% eficiencia hoy</p>
        </div>

        {/* Card 4 */}
        <div className="bg-white/60 backdrop-blur-md p-6 rounded-3xl border border-white/80 shadow-sm hover:shadow-md transition-all hover:scale-[1.02] cursor-pointer">
          <div className="flex justify-between items-center mb-4">
            <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">Incidencias</div>
            <div className="h-10 w-10 rounded-xl bg-[#fecaca] flex items-center justify-center text-red-600">
              <AlertTriangle size={20} />
            </div>
          </div>
          <div className="text-3xl font-extrabold text-red-600">1</div>
          <p className="text-xs text-slate-500 mt-2">1 alerta en zona histórica</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Map Section */}
        <div className="lg:col-span-2 bg-white/60 backdrop-blur-md p-6 rounded-3xl border border-white/80 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-lg font-bold text-slate-800">Monitoreo en Tiempo Real</h2>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#dbeafe] text-[#2563eb] font-medium text-xs">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#3b82f6] opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[#2563eb]"></span>
              </span>
              En Vivo
            </div>
          </div>
          <div className="aspect-[16/9] bg-slate-100 rounded-2xl flex flex-col items-center justify-center border border-dashed border-slate-200 relative overflow-hidden">
             <div className="absolute inset-0 bg-[#e5e7eb] flex items-center justify-center">
              <div className="text-slate-400 font-medium flex flex-col items-center gap-2">
                <MapPin size={48} />
                <span>Mapa de Monitoreo Activo</span>
              </div>
            </div>
          </div>
        </div>

        {/* Alerts Section */}
        <div className="bg-white/60 backdrop-blur-md p-6 rounded-3xl border border-white/80 shadow-sm">
          <h2 className="text-lg font-bold text-slate-800 mb-6">Últimas Alertas</h2>
          <div className="space-y-4">
            <div className="flex gap-4 p-4 rounded-2xl bg-red-50 border border-red-100">
              <div className="h-8 w-8 rounded-full bg-red-100 flex items-center justify-center text-red-600 shrink-0">
                <AlertTriangle size={16} />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-800">Obstrucción de ruta - Wanchaq</p>
                <p className="text-xs text-slate-600 mt-1">Conductor reporta bloqueo temporal en Av. de la Cultura.</p>
                <span className="text-xs text-slate-400 mt-2 block">Hace 10 mins</span>
              </div>
            </div>
            <div className="flex gap-4 p-4 rounded-2xl bg-orange-50 border border-orange-100">
              <div className="h-8 w-8 rounded-full bg-orange-100 flex items-center justify-center text-orange-600 shrink-0">
                <AlertTriangle size={16} />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-800">Retraso en ruta 04</p>
                <p className="text-xs text-slate-600 mt-1">Presenta retraso estimado de 15 minutos por tráfico.</p>
                <span className="text-xs text-slate-400 mt-2 block">Hace 25 mins</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <CreateAnnouncementModal 
        isOpen={isAnnouncementModalOpen} 
        onClose={() => setIsAnnouncementModalOpen(false)} 
      />
    </div>
  )
}
