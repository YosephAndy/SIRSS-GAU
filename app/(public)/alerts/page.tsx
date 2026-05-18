'use client'

import React from 'react'
import { AlertTriangle, Clock, AlertOctagon } from 'lucide-react'

export default function AlertsPage() {
  return (
    <div className="py-16 px-4 bg-slate-50 min-h-screen">
      <div className="w-full max-w-[1600px] xl:px-12 mx-auto">
        <h3 className="text-2xl font-bold text-slate-800 flex items-center gap-3 mb-6">
          <AlertTriangle className="text-amber-500" size={28} />
          Alertas Activas
        </h3>
        <div className="flex flex-col gap-4 max-w-2xl">
          {[
            { title: "Retraso en Sector Sur", desc: "El camión N° 3 presenta un retraso de 30 mins por tráfico.", type: "warning" },
            { title: "Mantenimiento Preventivo", desc: "Mañana no habrá servicio en el Sector Este.", type: "danger" },
          ].map((alert, i) => (
            <div key={i} className={`p-5 rounded-2xl border ${alert.type === "warning" ? "bg-amber-50 border-amber-100 text-amber-800" : "bg-red-50 border-red-100 text-red-800"}`}>
              <div className="flex items-center gap-2 mb-2">
                {alert.type === "warning" ? <Clock size={16} /> : <AlertOctagon size={16} />}
                <h4 className="font-bold text-sm">{alert.title}</h4>
              </div>
              <p className="text-xs opacity-90">{alert.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
