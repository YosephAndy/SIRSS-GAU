'use client'

import React, { useEffect, useState } from 'react'
import { FileText, ArrowRight, Loader2 } from 'lucide-react'

// Define the type matching our DB
type Announcement = {
  id: number;
  title: string;
  content: string;
  priority: string;
  createdAt: string;
  type?: string;
}

export default function AnnouncementsPage() {
  const [newsList, setNewsList] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/announcements?active=true')
      .then((res) => res.json())
      .then((data) => {
        setNewsList(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching announcements:", err);
        setLoading(false);
      });
  }, []);

  return (
    <div className="py-16 px-4 bg-slate-50 min-h-screen">
      <div className="w-full max-w-[1600px] xl:px-12 mx-auto">
        <h3 className="text-2xl font-bold text-slate-800 flex items-center gap-3 mb-6">
          <FileText className="text-[#3b82f6]" size={28} />
          Comunicados Municipales
        </h3>
        
        {loading ? (
          <div className="flex justify-center items-center py-20">
            <Loader2 className="animate-spin text-[#3b82f6]" size={40} />
          </div>
        ) : newsList.length === 0 ? (
          <div className="bg-white p-8 rounded-2xl border border-slate-100 shadow-sm text-center">
            <p className="text-slate-500">No hay comunicados activos en este momento.</p>
          </div>
        ) : (
          <div className="flex flex-col gap-4 max-w-4xl">
            {newsList.map((news) => (
              <div key={news.id} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex flex-col gap-3">
                <div className="flex justify-between items-center">
                  <span className={`text-xs font-bold px-3 py-1 rounded-full ${news.priority === "URGENT" || news.priority === "HIGH" ? "bg-red-100 text-red-700" : "bg-[#dbeafe] text-[#2563eb]"}`}>
                    {news.priority === "HIGH" || news.priority === "URGENT" ? "Importante" : "Aviso"}
                  </span>
                  <span className="text-xs text-slate-400 font-medium">
                    {new Date(news.createdAt).toLocaleDateString('es-PE', { day: 'numeric', month: 'long', year: 'numeric' })}
                  </span>
                </div>
                <h4 className="font-bold text-slate-800">{news.title}</h4>
                <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">{news.content}</p>
                <a href="#" className="text-sm font-bold text-[#2563eb] flex items-center gap-1 hover:underline mt-2">
                  Leer más <ArrowRight size={14} />
                </a>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
