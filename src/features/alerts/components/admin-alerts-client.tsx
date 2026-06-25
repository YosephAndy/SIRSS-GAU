'use client'

import React, { useState, useTransition } from 'react'
import {
  Bell, MessageSquare, Plus, Trash2, ToggleLeft, ToggleRight,
  AlertCircle, CheckCircle2, X, ChevronDown, Megaphone, Clock
} from 'lucide-react'
import {
  createAlertAction, deleteAlertAction,
  createAnnouncementAction, toggleAnnouncementAction, deleteAnnouncementAction
} from '../actions/alert.actions'

type Priority = 'LOW' | 'NORMAL' | 'HIGH' | 'URGENT'

interface Alert { id: number; title: string; message: string; zona: string | null; sentAt: Date }
interface Announcement { id: number; title: string; content: string; priority: Priority; isActive: boolean; createdAt: Date; expiresAt: Date | null; updatedAt: Date }

interface AdminAlertsClientProps {
  alerts: Alert[]
  announcements: Announcement[]
}

const PRIORITY_CONFIG: Record<Priority, { label: string; color: string }> = {
  LOW: { label: 'Baja', color: 'bg-slate-100 text-slate-600 border-slate-200' },
  NORMAL: { label: 'Normal', color: 'bg-blue-100 text-blue-700 border-blue-200' },
  HIGH: { label: 'Alta', color: 'bg-amber-100 text-amber-700 border-amber-200' },
  URGENT: { label: 'Urgente', color: 'bg-red-100 text-red-700 border-red-200' },
}

export function AdminAlertsClient({ alerts: initialAlerts, announcements: initialAnnouncements }: AdminAlertsClientProps) {
  const [tab, setTab] = useState<'alerts' | 'announcements'>('alerts')
  const [isPending, startTransition] = useTransition()
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  // Alert form state
  const [alertTitle, setAlertTitle] = useState('')
  const [alertMessage, setAlertMessage] = useState('')
  const [alertZona, setAlertZona] = useState('')
  const [showAlertForm, setShowAlertForm] = useState(false)

  // Announcement form state
  const [annTitle, setAnnTitle] = useState('')
  const [annContent, setAnnContent] = useState('')
  const [annPriority, setAnnPriority] = useState<Priority>('NORMAL')
  const [showAnnForm, setShowAnnForm] = useState(false)

  const showMsg = (msg: { success: boolean; message: string }) => {
    setFeedback({ type: msg.success ? 'success' : 'error', text: msg.message })
    setTimeout(() => setFeedback(null), 3500)
  }

  const handleCreateAlert = () => {
    if (!alertTitle.trim() || !alertMessage.trim()) return
    startTransition(async () => {
      const res = await createAlertAction({ title: alertTitle, message: alertMessage, zona: alertZona || undefined })
      showMsg(res)
      if (res.success) { setAlertTitle(''); setAlertMessage(''); setAlertZona(''); setShowAlertForm(false) }
    })
  }

  const handleDeleteAlert = (id: number) => {
    startTransition(async () => {
      showMsg(await deleteAlertAction(id))
    })
  }

  const handleCreateAnnouncement = () => {
    if (!annTitle.trim() || !annContent.trim()) return
    startTransition(async () => {
      const res = await createAnnouncementAction({ title: annTitle, content: annContent, priority: annPriority })
      showMsg(res)
      if (res.success) { setAnnTitle(''); setAnnContent(''); setAnnPriority('NORMAL'); setShowAnnForm(false) }
    })
  }

  const handleToggleAnnouncement = (id: number, current: boolean) => {
    startTransition(async () => showMsg(await toggleAnnouncementAction(id, !current)))
  }

  const handleDeleteAnnouncement = (id: number) => {
    startTransition(async () => showMsg(await deleteAnnouncementAction(id)))
  }

  return (
    <div className="min-h-screen bg-[#f8fafc]">
      {/* Header */}
      <div className="bg-white border-b border-slate-200 px-6 py-5">
        <div className="max-w-5xl mx-auto">
          <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <Bell size={22} className="text-blue-500" />
            Gestión de Alertas y Comunicados
          </h1>
          <p className="text-slate-500 text-sm mt-0.5">
            Publica alertas de emergencia y comunicados generales para los ciudadanos.
          </p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 py-8 space-y-6">
        {/* Feedback */}
        {feedback && (
          <div className={`flex items-center gap-3 p-4 rounded-xl border text-sm font-semibold ${
            feedback.type === 'success' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-red-50 text-red-700 border-red-200'
          }`}>
            {feedback.type === 'success' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
            {feedback.text}
          </div>
        )}

        {/* Tabs */}
        <div className="flex gap-1 bg-white border border-slate-200 rounded-2xl p-1.5 w-fit shadow-sm">
          {([['alerts', Bell, 'Alertas'], ['announcements', MessageSquare, 'Comunicados']] as const).map(([key, Icon, label]) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-all ${
                tab === key ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              <Icon size={16} /> {label}
            </button>
          ))}
        </div>

        {/* ── ALERTS TAB ── */}
        {tab === 'alerts' && (
          <div className="space-y-4">
            {/* Botón nuevo */}
            <div className="flex justify-end">
              <button
                onClick={() => setShowAlertForm(!showAlertForm)}
                className="flex items-center gap-2 bg-red-500 hover:bg-red-600 text-white font-bold px-5 py-2.5 rounded-xl transition-colors text-sm shadow-sm"
              >
                <Plus size={16} /> Nueva Alerta
              </button>
            </div>

            {/* Formulario nueva alerta */}
            {showAlertForm && (
              <div className="bg-white rounded-2xl border border-red-200 shadow-sm p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-slate-800 flex items-center gap-2"><Bell size={16} className="text-red-500" /> Crear nueva alerta</h3>
                  <button onClick={() => setShowAlertForm(false)}><X size={18} className="text-slate-400 hover:text-slate-600" /></button>
                </div>
                <input value={alertTitle} onChange={(e) => setAlertTitle(e.target.value)} placeholder="Título de la alerta*" className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm outline-none focus:border-red-400 focus:ring-2 focus:ring-red-100 bg-slate-50" />
                <textarea value={alertMessage} onChange={(e) => setAlertMessage(e.target.value)} placeholder="Mensaje de la alerta*" rows={3} className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm outline-none focus:border-red-400 focus:ring-2 focus:ring-red-100 bg-slate-50 resize-none" />
                <input value={alertZona} onChange={(e) => setAlertZona(e.target.value)} placeholder="Zona afectada (opcional)" className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm outline-none focus:border-red-400 focus:ring-2 focus:ring-red-100 bg-slate-50" />
                <div className="flex justify-end gap-2">
                  <button onClick={() => setShowAlertForm(false)} className="px-4 py-2 rounded-xl border border-slate-200 text-sm text-slate-600 hover:bg-slate-50">Cancelar</button>
                  <button onClick={handleCreateAlert} disabled={isPending || !alertTitle.trim() || !alertMessage.trim()} className="flex items-center gap-1.5 px-5 py-2 rounded-xl bg-red-500 hover:bg-red-600 text-white text-sm font-bold transition-colors disabled:opacity-60">
                    <Bell size={14} /> {isPending ? 'Publicando...' : 'Publicar Alerta'}
                  </button>
                </div>
              </div>
            )}

            {/* Lista de alertas */}
            {initialAlerts.length === 0 && !showAlertForm && (
              <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
                <Bell size={40} className="text-slate-300 mx-auto mb-3" />
                <p className="text-slate-500 font-medium">No hay alertas publicadas.</p>
              </div>
            )}
            {initialAlerts.map((alert) => (
              <div key={alert.id} className="bg-white rounded-2xl border-l-4 border-l-red-400 border border-slate-200 shadow-sm px-6 py-4 flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-red-50 border border-red-100 flex items-center justify-center shrink-0">
                  <Bell size={18} className="text-red-500" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-bold text-slate-800 text-sm">{alert.title}</p>
                    {alert.zona && <span className="text-[10px] font-bold bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full">{alert.zona}</span>}
                  </div>
                  <p className="text-sm text-slate-600 mt-1">{alert.message}</p>
                  <p className="text-xs text-slate-400 mt-1.5 flex items-center gap-1"><Clock size={11} /> {new Date(alert.sentAt).toLocaleDateString('es-PE', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</p>
                </div>
                <button onClick={() => handleDeleteAlert(alert.id)} disabled={isPending} className="p-2 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors disabled:opacity-60">
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* ── ANNOUNCEMENTS TAB ── */}
        {tab === 'announcements' && (
          <div className="space-y-4">
            <div className="flex justify-end">
              <button
                onClick={() => setShowAnnForm(!showAnnForm)}
                className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold px-5 py-2.5 rounded-xl transition-colors text-sm shadow-sm"
              >
                <Plus size={16} /> Nuevo Comunicado
              </button>
            </div>

            {showAnnForm && (
              <div className="bg-white rounded-2xl border border-blue-200 shadow-sm p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-slate-800 flex items-center gap-2"><Megaphone size={16} className="text-blue-500" /> Crear comunicado</h3>
                  <button onClick={() => setShowAnnForm(false)}><X size={18} className="text-slate-400 hover:text-slate-600" /></button>
                </div>
                <input value={annTitle} onChange={(e) => setAnnTitle(e.target.value)} placeholder="Título del comunicado*" className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 bg-slate-50" />
                <textarea value={annContent} onChange={(e) => setAnnContent(e.target.value)} placeholder="Contenido del comunicado*" rows={4} className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 bg-slate-50 resize-none" />
                <div className="flex items-center gap-3">
                  <label className="text-sm font-semibold text-slate-600">Prioridad:</label>
                  <select value={annPriority} onChange={(e) => setAnnPriority(e.target.value as Priority)} className="px-3 py-2 text-sm rounded-xl border border-slate-200 outline-none focus:border-blue-400 bg-slate-50">
                    {Object.entries(PRIORITY_CONFIG).map(([k, v]) => (
                      <option key={k} value={k}>{v.label}</option>
                    ))}
                  </select>
                </div>
                <div className="flex justify-end gap-2">
                  <button onClick={() => setShowAnnForm(false)} className="px-4 py-2 rounded-xl border border-slate-200 text-sm text-slate-600 hover:bg-slate-50">Cancelar</button>
                  <button onClick={handleCreateAnnouncement} disabled={isPending || !annTitle.trim() || !annContent.trim()} className="flex items-center gap-1.5 px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold transition-colors disabled:opacity-60">
                    <Megaphone size={14} /> {isPending ? 'Publicando...' : 'Publicar Comunicado'}
                  </button>
                </div>
              </div>
            )}

            {initialAnnouncements.length === 0 && !showAnnForm && (
              <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
                <MessageSquare size={40} className="text-slate-300 mx-auto mb-3" />
                <p className="text-slate-500 font-medium">No hay comunicados publicados.</p>
              </div>
            )}
            {initialAnnouncements.map((ann) => {
              const pcfg = PRIORITY_CONFIG[ann.priority]
              return (
                <div key={ann.id} className={`bg-white rounded-2xl border border-slate-200 shadow-sm px-6 py-4 flex items-start gap-4 ${!ann.isActive ? 'opacity-60' : ''}`}>
                  <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center shrink-0">
                    <Megaphone size={18} className="text-blue-500" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-bold text-slate-800 text-sm">{ann.title}</p>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${pcfg.color}`}>{pcfg.label}</span>
                      {!ann.isActive && <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-400 border border-slate-200">Inactivo</span>}
                    </div>
                    <p className="text-sm text-slate-600 mt-1 line-clamp-2">{ann.content}</p>
                    <p className="text-xs text-slate-400 mt-1.5 flex items-center gap-1"><Clock size={11} /> {new Date(ann.createdAt).toLocaleDateString('es-PE', { day: '2-digit', month: 'short', year: 'numeric' })}</p>
                  </div>
                  <div className="flex gap-1 shrink-0">
                    <button onClick={() => handleToggleAnnouncement(ann.id, ann.isActive)} disabled={isPending} title={ann.isActive ? 'Desactivar' : 'Activar'} className="p-2 rounded-lg text-slate-400 hover:text-blue-500 hover:bg-blue-50 transition-colors disabled:opacity-60">
                      {ann.isActive ? <ToggleRight size={18} /> : <ToggleLeft size={18} />}
                    </button>
                    <button onClick={() => handleDeleteAnnouncement(ann.id)} disabled={isPending} className="p-2 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors disabled:opacity-60">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
