"use client";

import React, { useState } from "react";
import Image from "next/image";
import {
  Map,
  Calendar,
  Clock,
  AlertTriangle,
  FileText,
  Search,
  MapPin,
  Trash2,
  Recycle,
  Battery,
  AlertOctagon,
  ChevronDown,
  Camera,
  Send,
  Users,
  CheckCircle,
  Truck,
  Leaf,
  Mail,
  ArrowRight
} from "lucide-react";

export default function CleanCityLanding() {
  const [faqOpen, setFaqOpen] = useState<number | null>(null);

  const toggleFaq = (index: number) => {
    setFaqOpen(faqOpen === index ? null : index);
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-800 font-sans selection:bg-[#bbf7d0]">
      {/* Navbar */}
      <nav className="fixed top-0 w-full bg-white/80 backdrop-blur-md z-50 shadow-sm">
        <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 xl:px-12">
          <div className="flex justify-between items-center h-20">
            <div className="flex items-center gap-2">
              <div className="bg-gradient-to-tr from-[#86efac] to-[#7dd3fc] p-2 rounded-xl text-white">
                <Leaf size={24} />
              </div>
              <span className="font-bold text-2xl tracking-tight text-slate-900">CleanCity</span>
            </div>
            <div className="hidden md:flex gap-8">
              <a href="#horarios" className="text-slate-600 hover:text-[#86efac] transition-colors font-medium">Horarios</a>
              <a href="#rutas" className="text-slate-600 hover:text-[#7dd3fc] transition-colors font-medium">Rutas</a>
              <a href="#residuos" className="text-slate-600 hover:text-[#86efac] transition-colors font-medium">Clasificación</a>
              <a href="#reportes" className="text-slate-600 hover:text-[#7dd3fc] transition-colors font-medium">Reportes</a>
            </div>
            <div className="flex gap-4">
              <button className="hidden md:block px-5 py-2.5 rounded-full text-slate-700 font-medium hover:bg-[#dbeafe] transition-all">
                Iniciar Sesión
              </button>
              <button className="px-5 py-2.5 rounded-full bg-gradient-to-r from-[#86efac] to-[#7dd3fc] text-slate-900 font-medium hover:scale-105 transition-all shadow-sm">
                Registrarse
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 lg:pt-48 lg:pb-32 px-4 relative z-0 overflow-hidden group">
        {/* Capa de la imagen de fondo al 100% */}
        <div className="absolute inset-0 -z-20">
          <Image 
            src="/images/Plaza.jpg" 
            alt="Fondo de Plaza de Cusco"
            fill
            className="object-cover object-center group-hover:scale-105 transition-transform duration-[2000ms]"
            priority
          />
        </div>
        
        <div className="w-full max-w-[1600px] xl:px-12 mx-auto grid lg:grid-cols-2 gap-10 lg:gap-24 items-center relative z-10">
          <div className="flex flex-col gap-6 lg:gap-8 bg-white/40 backdrop-blur-md p-6 sm:p-10 rounded-[3rem] border border-white/50 shadow-2xl shadow-black/5 items-center text-center lg:items-start lg:text-left">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#dbeafe] text-[#2563eb] w-fit font-medium text-sm">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#3b82f6] opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#2563eb]"></span>
              </span>
              Plataforma Smart City Activa
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-7xl font-extrabold leading-[1.1] text-slate-900">
              Gestiona la recolección de residuos de tu ciudad de <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#34d399] to-[#38bdf8]">forma inteligente</span>
            </h1>
            <p className="text-base sm:text-lg lg:text-xl text-slate-600 leading-relaxed max-w-xl">
              Consulta horarios, rutas, alertas y reporta incidencias fácilmente desde una sola plataforma.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 pt-4 w-full sm:w-auto justify-center lg:justify-start">
              <button className="flex items-center justify-center gap-2 px-8 py-4 bg-gradient-to-r from-[#86efac] to-[#34d399] text-emerald-950 font-bold rounded-2xl shadow-lg shadow-[#86efac]/30 hover:scale-105 transition-all">
                <MapPin size={20} />
                Consultar mi zona
              </button>
              <a href="/reportes" className="flex items-center justify-center gap-2 px-8 py-4 bg-white text-slate-700 font-bold rounded-2xl shadow-lg shadow-slate-200 hover:bg-[#f8fafc] hover:scale-105 transition-all border border-slate-100">
                <AlertTriangle size={20} />
                Reportar incidencia
              </a>
            </div>
          </div>
          
          <div className="relative h-[400px] lg:h-[600px] w-full bg-white/20 backdrop-blur-md rounded-[3rem] border border-white/40 shadow-2xl shadow-[#7dd3fc]/20 p-6 overflow-hidden flex flex-col justify-center items-center">
            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-5"></div>
            {/* Mockup Elements */}
            <div className="relative z-10 flex flex-col gap-6 w-full max-w-sm">
              {/* Card 1 */}
              <div className="bg-white p-5 rounded-2xl shadow-xl shadow-slate-200/50 flex items-center gap-4 border border-slate-50 animate-bounce-slow">
                <div className="h-12 w-12 rounded-full bg-[#dbeafe] flex items-center justify-center text-[#3b82f6]">
                  <Truck size={24} />
                </div>
                <div>
                  <h4 className="font-bold text-slate-800">Camión en ruta</h4>
                  <p className="text-sm text-slate-500">Llegada aprox. 15 mins</p>
                </div>
              </div>

              {/* Card 2 */}
              <div className="bg-white p-5 rounded-2xl shadow-xl shadow-slate-200/50 flex flex-col gap-3 border border-slate-50 ml-12 animate-pulse">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2 text-[#10b981]">
                    <CheckCircle size={18} />
                    <span className="font-bold text-sm">Zona Limpia</span>
                  </div>
                  <span className="text-xs bg-[#bbf7d0] text-emerald-800 px-2 py-1 rounded-full font-medium">Hoy</span>
                </div>
                <p className="text-sm text-slate-600">Recolección completada en Sector Centro.</p>
              </div>
            </div>
            {/* Background elements */}
            <div className="absolute -bottom-20 -right-20 w-64 h-64 bg-gradient-to-tr from-[#7dd3fc] to-[#38bdf8] rounded-full blur-2xl opacity-40"></div>
            <div className="absolute -top-10 -left-10 w-48 h-48 bg-gradient-to-br from-[#86efac] to-[#34d399] rounded-full blur-2xl opacity-40"></div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-12 bg-white/60 backdrop-blur-md border-y border-slate-100">
        <div className="w-full max-w-[1600px] xl:px-12 mx-auto px-4 grid grid-cols-2 md:grid-cols-4 gap-8">
          {[
            { label: "Ton. Recolectadas", value: "12.5k", icon: Trash2, color: "text-emerald-500" },
            { label: "Zonas Cubiertas", value: "100%", icon: Map, color: "text-blue-500" },
            { label: "Incidencias Resueltas", value: "2.4k", icon: CheckCircle, color: "text-teal-500" },
            { label: "Ciudadanos Activos", value: "45k+", icon: Users, color: "text-sky-500" },
          ].map((stat, i) => (
            <div key={i} className="flex flex-col items-center text-center gap-2">
              <stat.icon size={32} className={`${stat.color} mb-2`} />
              <h3 className="text-3xl font-extrabold text-slate-800">{stat.value}</h3>
              <p className="text-sm text-slate-500 font-medium">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Horarios y Días */}
      <section className="py-16 px-4" id="horarios">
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
      </section>

      {/* Visualización de rutas */}
      <section className="py-20 bg-white" id="rutas">
        <div className="w-full max-w-[1600px] xl:px-12 mx-auto px-4 flex flex-col gap-12">
          <div className="text-center max-w-2xl mx-auto">
            <h2 className="text-3xl lg:text-4xl font-bold text-slate-800 mb-4">Monitoreo en tiempo real</h2>
            <p className="text-slate-600 text-lg">Sigue la ruta de los camiones recolectores y encuentra los puntos autorizados más cercanos.</p>
          </div>

          <div className="bg-slate-50 rounded-[3rem] p-4 border border-slate-100 shadow-inner h-[500px] relative overflow-hidden">
            {/* Map Mockup */}
            <div className="absolute inset-0 bg-[#e5e7eb] flex items-center justify-center">
              <div className="text-slate-400 font-medium flex flex-col items-center gap-2">
                <Map size={48} />
                Integra aquí tu mapa (Leaflet o Mapbox)
              </div>
            </div>
            
            {/* Float Card on Map */}
            <div className="absolute top-8 left-8 bg-white p-4 rounded-2xl shadow-xl border border-slate-50 flex items-center gap-4 max-w-xs">
              <div className="h-10 w-10 rounded-full bg-[#bbf7d0] flex items-center justify-center text-emerald-600">
                <Truck size={20} />
              </div>
              <div>
                <h4 className="font-bold text-slate-800 text-sm">Camión N° 4</h4>
                <p className="text-xs text-slate-500">En tránsito - Sector Centro</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Clasificación de residuos */}
      <section className="py-20 px-4" id="residuos">
        <div className="w-full max-w-[1600px] xl:px-12 mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold text-slate-800 mb-4">Aprende a clasificar</h2>
            <p className="text-slate-600 text-lg">Una ciudad limpia empieza desde casa. Conoce cómo separar tus residuos correctamente.</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              { type: "Orgánicos", color: "bg-emerald-50 text-emerald-700 border-emerald-100", dot: "bg-emerald-500", desc: "Restos de comida, frutas, verduras, café." },
              { type: "Inorgánicos", color: "bg-blue-50 text-blue-700 border-blue-100", dot: "bg-blue-500", desc: "Plásticos, vidrios, metales, latas." },
              { type: "Papel y Cartón", color: "bg-amber-50 text-amber-700 border-amber-100", dot: "bg-amber-500", desc: "Cajas, periódicos, revistas, hojas." },
              { type: "No Aprovechables", color: "bg-slate-50 text-slate-700 border-slate-100", dot: "bg-slate-500", desc: "Pañales, colillas, restos de barrido." },
            ].map((item, i) => (
              <div key={i} className={`p-6 rounded-2xl border ${item.color} flex flex-col gap-4 hover:scale-105 transition-all cursor-pointer`}>
                <div className="flex items-center gap-3">
                  <div className={`w-3 h-3 ${item.dot} rounded-full`}></div>
                  <h4 className="font-bold">{item.type}</h4>
                </div>
                <p className="text-sm leading-relaxed opacity-90">{item.desc}</p>
                <div className="mt-auto pt-4 flex justify-between items-center text-xs font-bold">
                  <span>Días: Lun, Mie</span>
                  <ArrowRight size={16} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Comunicados y Alertas */}
      <section className="py-16 px-4 bg-slate-50" id="reportes">
        <div className="w-full max-w-[1600px] xl:px-12 mx-auto grid lg:grid-cols-3 gap-8">
          
          {/* Alertas */}
          <div className="lg:col-span-1 flex flex-col gap-6">
            <h3 className="text-2xl font-bold text-slate-800 flex items-center gap-3">
              <AlertTriangle className="text-amber-500" size={28} />
              Alertas Activas
            </h3>
            <div className="flex flex-col gap-4">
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

          {/* Comunicados */}
          <div className="lg:col-span-2 flex flex-col gap-6">
            <h3 className="text-2xl font-bold text-slate-800 flex items-center gap-3">
              <FileText className="text-[#3b82f6]" size={28} />
              Comunicados Municipales
            </h3>
            <div className="flex flex-col gap-4">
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
      </section>

      {/* Reporte de incidencias */}
      <section className="py-20 px-4 bg-white">
        <div className="max-w-4xl mx-auto flex flex-col gap-12">
          <div className="text-center max-w-2xl mx-auto">
            <h2 className="text-3xl lg:text-4xl font-bold text-slate-800 mb-4">Reporte Ciudadano</h2>
            <p className="text-slate-600 text-lg">¿Viste un problema de limpieza? Reportalo de forma anónima y ayúdanos a mejorar.</p>
          </div>

          <form className="bg-slate-50 p-6 sm:p-10 rounded-[2.5rem] border border-slate-100 shadow-sm flex flex-col gap-6">
            <div className="grid sm:grid-cols-2 gap-6">
              <div className="flex flex-col gap-2">
                <label className="font-bold text-slate-700 text-sm">Tipo de Incidencia</label>
                <select className="p-3.5 rounded-xl bg-white border border-slate-200 focus:ring-2 focus:ring-[#7dd3fc] text-slate-700 outline-none transition-all">
                  <option>Basura acumulada</option>
                  <option>Contenedor lleno</option>
                  <option>Camión no pasó</option>
                  <option>Punto crítico</option>
                </select>
              </div>
              <div className="flex flex-col gap-2">
                <label className="font-bold text-slate-700 text-sm">Ubicación</label>
                <div className="relative">
                  <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                  <input type="text" placeholder="Ej. Plaza de Cusco" className="w-full pl-12 pr-4 py-3.5 rounded-xl bg-white border border-slate-200 focus:ring-2 focus:ring-[#7dd3fc] text-slate-700 outline-none transition-all" />
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label className="font-bold text-slate-700 text-sm">Descripción</label>
              <textarea rows={4} placeholder="Describe brevemente la situación..." className="p-4 rounded-xl bg-white border border-slate-200 focus:ring-2 focus:ring-[#7dd3fc] text-slate-700 outline-none transition-all resize-none"></textarea>
            </div>

            <div className="grid sm:grid-cols-2 gap-6">
              <div className="flex flex-col gap-2">
                <label className="font-bold text-slate-700 text-sm">Evidencia (Opcional)</label>
                <button type="button" className="flex items-center justify-center gap-2 border-2 border-dashed border-slate-200 p-4 rounded-xl text-slate-500 hover:bg-slate-100 hover:border-[#7dd3fc] transition-all">
                  <Camera size={20} />
                  Subir Foto
                </button>
              </div>
              <div className="flex flex-col justify-end">
                <button type="submit" className="w-full flex justify-center items-center gap-2 py-4 px-4 bg-gradient-to-r from-[#86efac] to-[#34d399] text-emerald-950 font-bold rounded-xl shadow-lg shadow-[#86efac]/30 hover:scale-[1.02] transition-all cursor-pointer">
                  <Send size={18} />
                  Enviar Reporte
                </button>
              </div>
            </div>
          </form>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-20 px-4 bg-slate-50">
        <div className="max-w-4xl mx-auto flex flex-col gap-12">
          <div className="text-center max-w-2xl mx-auto">
            <h2 className="text-3xl lg:text-4xl font-bold text-slate-800 mb-4">Preguntas Frecuentes</h2>
            <p className="text-slate-600 text-lg">Resuelve tus dudas sobre el servicio de recolección en la ciudad.</p>
          </div>

          <div className="flex flex-col gap-4">
            {[
              { q: "¿Qué pasa si saco mi basura fuera del horario establecido?", a: "Sacar los residuos fuera del horario de recolección afecta la limpieza pública y puede conllevar a multas administrativas por parte de la municipalidad." },
              { q: "¿Cómo sé a qué sector pertenece mi calle?", a: "Puedes ingresar tu dirección exacta en la sección de 'Consultar mi zona' del mapa interactivo o revisar la lista detallada de calles en la sección de horarios." },
              { q: "¿El servicio de recojo tiene algún costo adicional?", a: "No, el servicio está cubierto por el pago de los arbitrios municipales correspondientes. No debes pagar nada a los operarios." },
            ].map((faq, i) => (
              <div key={i} className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                <button onClick={() => toggleFaq(i)} className="w-full p-6 text-left flex justify-between items-center gap-4 hover:bg-slate-50 transition-colors">
                  <span className="font-bold text-slate-800 text-sm sm:text-base">{faq.q}</span>
                  <ChevronDown size={20} className={`text-slate-500 transform transition-transform ${faqOpen === i ? "rotate-180" : ""}`} />
                </button>
                {faqOpen === i && (
                  <div className="p-6 pt-0 text-sm text-slate-600 border-t border-slate-50">
                    <p className="leading-relaxed">{faq.a}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 pt-20 pb-10 px-4 rounded-t-[3rem]">
        <div className="w-full max-w-[1600px] xl:px-12 mx-auto grid grid-cols-1 md:grid-cols-4 gap-12 border-b border-slate-800 pb-12 mb-8">
          <div className="col-span-1 md:col-span-1 flex flex-col gap-6">
            <div className="flex items-center gap-2 text-white">
              <div className="bg-gradient-to-tr from-[#86efac] to-[#7dd3fc] p-2 rounded-xl text-slate-900">
                <Leaf size={24} />
              </div>
              <span className="font-bold text-2xl tracking-tight">CleanCity</span>
            </div>
            <p className="text-slate-400 text-sm leading-relaxed">
              Plataforma de gestión inteligente de residuos urbanos para una ciudad más limpia y sostenible.
            </p>
          </div>
          
          <div>
            <h4 className="font-bold text-white mb-6 text-sm uppercase tracking-wider">Enlaces</h4>
            <ul className="flex flex-col gap-4 text-slate-400 text-sm font-medium">
              <li className="hover:text-white cursor-pointer transition-colors">Horarios de Recojo</li>
              <li className="hover:text-white cursor-pointer transition-colors">Puntos Limpios</li>
              <li className="hover:text-white cursor-pointer transition-colors">Sobre el Proyecto</li>
              <li className="hover:text-white cursor-pointer transition-colors">Contacto</li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-white mb-6 text-sm uppercase tracking-wider">Servicios</h4>
            <ul className="flex flex-col gap-4 text-slate-400 text-sm font-medium">
              <li className="hover:text-white cursor-pointer transition-colors">Reporte Ciudadano</li>
              <li className="hover:text-white cursor-pointer transition-colors">Rutas de Camiones</li>
              <li className="hover:text-white cursor-pointer transition-colors">Calendario Mensual</li>
              <li className="hover:text-white cursor-pointer transition-colors">Guía de Reciclaje</li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-white mb-6 text-sm uppercase tracking-wider">Contacto</h4>
            <ul className="flex flex-col gap-4 text-slate-400 text-sm font-medium">
              <li className="flex items-center gap-2">
                <Mail size={16} className="text-[#3b82f6]" /> info@cleancity.gob
              </li>
              <li className="flex items-center gap-2">
                <Clock size={16} className="text-[#3b82f6]" /> Lun - Vie 8:00 - 17:00
              </li>
              <li className="flex items-center gap-2">
                <MapPin size={16} className="text-[#3b82f6]" /> Palacio Municipal, Plaza de Armas
              </li>
            </ul>
          </div>
        </div>
        <div className="w-full max-w-[1600px] xl:px-12 mx-auto flex flex-col md:flex-row justify-between items-center gap-4 text-slate-500 text-xs font-medium text-center md:text-left">
          <p>© 2026 CleanCity Platform. Todos los derechos reservados.</p>
          <div className="flex gap-6">
            <span className="hover:text-white cursor-pointer transition-colors">Política de Privacidad</span>
            <span className="hover:text-white cursor-pointer transition-colors">Términos de Servicio</span>
            <span className="hover:text-white cursor-pointer transition-colors">Accesibilidad</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
