'use client'

import React from 'react'
import { Clock, Calendar } from 'lucide-react'

export default function SchedulesPage() {
  return (
    <div className="py-16 px-4 bg-[#f8fafc] min-h-screen">
      <div className="w-full max-w-[1600px] xl:px-12 mx-auto grid lg:grid-cols-2 gap-12">
        {/* Horarios Cards */}
        <div className="flex flex-col gap-6">
          <h3 className="text-2xl font-bold text-slate-800 flex items-center gap-3">
            <Clock className="text-[#3b82f6]" size={28} />
            Horarios por Zona
          </h3>
          <div className="grid sm:grid-cols-2 gap-4">
            {[
              { zone: "Sector Centro", time: "06:00 AM - 08:00 AM", days: "Lun, Mie, Vie", color: "from-[#86efac] to-[#bbf7d0]" },
              { zone: "Sector Sur", time: "08:00 AM - 10:00 AM", days: "Mar, Jue, Sab", color: "from-[#7dd3fc] to-[#dbeafe]" },
              { zone: "Sector Norte", time: "10:00 AM - 12:00 PM", days: "Lun, Mie, Vie", color: "from-[#fef08a] to-[#fef9c3]" },
              { zone: "Sector Este", time: "02:00 PM - 04:00 PM", days: "Mar, Jue, Sab", color: "from-[#fecaca] to-[#fee2e2]" },
            ].map((item, i) => (
              <div key={i} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
                <div className={`w-12 h-1 bg-gradient-to-r ${item.color} rounded-full mb-4`}></div>
                <h4 className="font-bold text-slate-800 mb-1">{item.zone}</h4>
                <div className="flex items-center gap-2 text-slate-500 text-sm mb-2">
                  <Clock size={14} />
                  {item.time}
                </div>
                <div className="flex items-center gap-2 text-slate-500 text-sm">
                  <Calendar size={14} />
                  {item.days}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Calendario Mockup */}
        <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm flex flex-col gap-6">
          <div className="flex justify-between items-center">
            <h3 className="text-xl font-bold text-slate-800">Calendario de Recolección</h3>
            <span className="text-sm font-medium text-[#2563eb]">Mayo 2026</span>
          </div>
          <div className="grid grid-cols-7 gap-2 text-center text-xs font-bold text-slate-400">
            {["D", "L", "M", "M", "J", "V", "S"].map((d, i) => <div key={i}>{d}</div>)}
            {Array.from({ length: 31 }, (_, i) => i + 1).map((d) => (
              <div key={d} className={`p-2 rounded-lg ${d === 17 ? "bg-[#3b82f6] text-white" : d === 15 || d === 19 || d === 22 ? "bg-[#bbf7d0] text-emerald-800" : "text-slate-600 hover:bg-slate-50"}`}>
                {d}
              </div>
            ))}
          </div>
          <div className="flex gap-4 text-xs font-medium text-slate-500 justify-center">
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 bg-[#3b82f6] rounded-full"></div> Hoy
            </div>
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 bg-[#bbf7d0] rounded-full"></div> Recolección
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
