'use client'

import React from 'react'
import { FileText, ArrowRight } from 'lucide-react'

export default function AnnouncementsPage() {
  return (
    <div className="py-16 px-4 bg-slate-50 min-h-screen">
      <div className="w-full max-w-[1600px] xl:px-12 mx-auto">
        <h3 className="text-2xl font-bold text-slate-800 flex items-center gap-3 mb-6">
          <FileText className="text-[#3b82f6]" size={28} />
          Comunicados Municipales
        </h3>
        <div className="flex flex-col gap-4 max-w-4xl">
          {[
            { title: "Gran Campaña de Reciclaje de Residuos Eléctricos", date: "15 Mayo, 2026", desc: "Este sábado 20 de mayo se llevará a cabo la gran campaña de recolección de aparatos electrónicos en la Plaza de Cusco. ¡Trae tus baterías, cables y celulares viejos!", type: "Campaña" },
            { title: "Modificación de horarios por feriado regional", date: "12 Mayo, 2026", desc: "Se comunica a toda la ciudadanía que debido al feriado regional del próximo jueves, los horarios de recolección en el Sector Norte se adelantarán 2 horas.", type: "Aviso" },
          ].map((news, i) => (
            <div key={i} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex flex-col gap-3">
              <div className="flex justify-between items-center">
                <span className={`text-xs font-bold px-3 py-1 rounded-full ${news.type === "Campaña" ? "bg-[#dbeafe] text-[#2563eb]" : "bg-[#fef08a] text-amber-800"}`}>{news.type}</span>
                <span className="text-xs text-slate-400 font-medium">{news.date}</span>
              </div>
              <h4 className="font-bold text-slate-800">{news.title}</h4>
              <p className="text-sm text-slate-600 leading-relaxed">{news.desc}</p>
              <a href="#" className="text-sm font-bold text-[#2563eb] flex items-center gap-1 hover:underline mt-2">
                Leer más <ArrowRight size={14} />
              </a>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
