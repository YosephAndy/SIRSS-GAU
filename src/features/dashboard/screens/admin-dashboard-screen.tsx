'use client'

import React, { useState } from 'react'
import { signOut } from 'next-auth/react'
import Link from 'next/link'
import { Leaf, Truck, Trash2, CheckCircle, AlertTriangle, MapPin, Settings, LogOut, FileText, Plus, Edit2, Calendar } from 'lucide-react'
import { CreateAnnouncementModal } from '@/features/announcements/components/create-announcement-modal'

export function AdminDashboardScreen({ initialAnnouncements = [] }: { initialAnnouncements?: any[] }) {
  const [isAnnouncementModalOpen, setIsAnnouncementModalOpen] = useState(false)
  const [editingAnnouncement, setEditingAnnouncement] = useState<any | null>(null)

  const handleEditAnnouncement = (announcement: any) => {
    setEditingAnnouncement(announcement)
    setIsAnnouncementModalOpen(true)
  }

  return (
    <div className="p-8 bg-[#f8fafc] min-h-screen font-sans text-slate-800 relative overflow-hidden">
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
            onClick={() => {
              setEditingAnnouncement(null)
              setIsAnnouncementModalOpen(true)
            }}
            className="flex items-center gap-2 px-4 py-3 rounded-xl bg-blue-600 text-white font-semibold hover:bg-blue-700 transition-all shadow-sm"
          >
            <Plus size={20} />
            Publicar Aviso
          </button>
          <Link
            href="/admin/schedules"
            className="flex items-center gap-2 px-4 py-3 rounded-xl bg-emerald-600 text-white font-semibold hover:bg-emerald-700 transition-all shadow-sm"
          >
            <Calendar size={20} />
            Gestión de Horarios
          </Link>
          <button
            onClick={() => signOut({ callbackUrl: '/' })}
            className="p-3 rounded-xl bg-white border border-slate-100 hover:bg-slate-50 transition-all shadow-sm"
          >
            <LogOut size={20} className="text-slate-600" />
          </button>
            onClick={() => signOut({ callbackUrl: '/' })}
            className="p-3 rounded-xl bg-white border border-slate-100 hover:bg-slate-50 transition-all shadow-sm"
          >
            <LogOut size={20} className="text-slate-600" />
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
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

        <div className="bg-white/60 backdrop-blur-md p-6 rounded-3xl border border-white/80 shadow-sm max-h-[500px] overflow-y-auto">
          <h2 className="text-lg font-bold text-slate-800 mb-6">Avisos Publicados</h2>
          <div className="space-y-4">
            {initialAnnouncements.length === 0 ? (
              <p className="text-sm text-slate-500 text-center py-4">No hay avisos publicados.</p>
            ) : (
              initialAnnouncements.map((aviso: any) => (
                <div key={aviso.id} className="flex gap-4 p-4 rounded-2xl bg-white border border-slate-100 hover:border-blue-100 transition-colors group">
                  <div className={`h-8 w-8 rounded-full flex items-center justify-center shrink-0 ${
                    aviso.priority === 'URGENT' ? 'bg-red-100 text-red-600' :
                    aviso.priority === 'HIGH' ? 'bg-orange-100 text-orange-600' :
                    'bg-blue-100 text-blue-600'
                  }`}>
                    <FileText size={16} />
                  </div>
                  <div className="flex-1">
                    <div className="flex justify-between items-start">
                      <p className="text-sm font-bold text-slate-800 line-clamp-1">{aviso.title}</p>
                      <button
                        onClick={() => handleEditAnnouncement(aviso)}
                        className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                        title="Editar Aviso"
                      >
                        <Edit2 size={14} />
                      </button>
                    </div>
                    <p className="text-xs text-slate-600 mt-1 line-clamp-2">{aviso.content}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <CreateAnnouncementModal
        isOpen={isAnnouncementModalOpen}
        onClose={() => {
          setIsAnnouncementModalOpen(false)
          setEditingAnnouncement(null)
        }}
        editingAnnouncement={editingAnnouncement}
      />
    </div>
  )
}

export default AdminDashboardScreen
