import React from 'react'

export default function AdminDashboardPage() {
  return (
    <div className="p-8 bg-zinc-50 min-h-screen font-sans dark:bg-zinc-950 text-zinc-900 dark:text-zinc-50">
      <header className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Panel Administrativo Municipal</h1>
        <p className="text-zinc-500 dark:text-zinc-400 mt-1">SIRSS-GAU: Gestión Inteligente de Residuos Sólidos Cusco</p>
      </header>

      {/* Grid of Key Smart City Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 shadow-sm transition-all hover:shadow-md">
          <div className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Unidades Activas (GPS)</div>
          <div className="text-3xl font-bold mt-2 flex items-center gap-2">
            <span>12 / 15</span>
            <span className="inline-block w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
          </div>
          <p className="text-xs text-emerald-500 font-medium mt-2">↑ 92% de la flota operativa</p>
        </div>

        <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 shadow-sm transition-all hover:shadow-md">
          <div className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Residuos Colectados (Hoy)</div>
          <div className="text-3xl font-bold mt-2">24.8 Ton</div>
          <p className="text-xs text-zinc-500 mt-2">Meta diaria: 30 Ton</p>
        </div>

        <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 shadow-sm transition-all hover:shadow-md">
          <div className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Rutas Completadas</div>
          <div className="text-3xl font-bold mt-2">85.4%</div>
          <p className="text-xs text-emerald-500 font-medium mt-2">↑ +2.1% eficiencia hoy</p>
        </div>

        <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 shadow-sm transition-all hover:shadow-md">
          <div className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Incidencias Críticas</div>
          <div className="text-3xl font-bold mt-2 text-rose-500">1</div>
          <p className="text-xs text-zinc-500 mt-2">1 alerta en zona histórica de Cusco</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 shadow-sm">
          <h2 className="text-lg font-bold mb-4">Estado del Monitoreo en Tiempo Real</h2>
          <div className="aspect-[16/9] bg-zinc-100 dark:bg-zinc-800 rounded-xl flex items-center justify-center border border-dashed border-zinc-300 dark:border-zinc-700">
            <p className="text-sm text-zinc-500 dark:text-zinc-400">Cargando Mapa del Cusco Inteligente (IoT Simulators Enabled)...</p>
          </div>
        </div>

        <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 shadow-sm">
          <h2 className="text-lg font-bold mb-4">Últimas Alertas</h2>
          <div className="space-y-4">
            <div className="flex gap-4 p-3 rounded-lg bg-zinc-50 dark:bg-zinc-950">
              <span className="flex h-2.5 w-2.5 translate-y-1.5 rounded-full bg-rose-500 shrink-0"></span>
              <div>
                <p className="text-sm font-semibold">Obstrucción de ruta - Wanchaq</p>
                <p className="text-xs text-zinc-500 mt-1">Conductor reporta bloqueo temporal en Av. de la Cultura.</p>
              </div>
            </div>
            <div className="flex gap-4 p-3 rounded-lg bg-zinc-50 dark:bg-zinc-950">
              <span className="flex h-2.5 w-2.5 translate-y-1.5 rounded-full bg-amber-500 shrink-0"></span>
              <div>
                <p className="text-sm font-semibold">Retraso en horario de recolección</p>
                <p className="text-xs text-zinc-500 mt-1">Ruta 04 presenta retraso estimado de 15 minutos.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
