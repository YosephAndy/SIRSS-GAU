'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard,
  Users,
  Truck,
  Route,
  MapPin,
  Clock,
  AlertTriangle,
  BarChart3,
  Bell,
  FileText,
  Settings,
  LogOut,
  Leaf,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'
import { signOut } from 'next-auth/react'
import { useState } from 'react'

const navItems = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/users', label: 'Usuarios', icon: Users },
  { href: '/admin/drivers', label: 'Conductores', icon: Truck },
  { href: '/admin/routes', label: 'Rutas', icon: Route },
  { href: '/admin/zones', label: 'Zonas', icon: MapPin },
  { href: '/admin/schedules', label: 'Horarios', icon: Clock },
  { href: '/admin/incidents', label: 'Incidencias', icon: AlertTriangle },
  { href: '/admin/reports', label: 'Reportes', icon: FileText },
  { href: '/admin/analytics', label: 'Analíticas', icon: BarChart3 },
  { href: '/admin/alerts', label: 'Alertas', icon: Bell },
]

const bottomNavItems = [
  { href: '/admin/settings', label: 'Configuración', icon: Settings },
]

export function AdminSidebar() {
  const pathname = usePathname()
  const [collapsed, setCollapsed] = useState(false)

  const isActive = (href: string) => {
    if (href === '/admin') {
      return pathname === '/admin'
    }
    return pathname.startsWith(href)
  }

  return (
    <aside
      className={`fixed left-0 top-0 h-screen bg-slate-900 text-white flex flex-col transition-all duration-300 z-40 ${
        collapsed ? 'w-20' : 'w-64'
      }`}
    >
      <div className="p-4 flex items-center justify-between border-b border-slate-700">
        {!collapsed && (
          <div className="flex items-center gap-2">
            <div className="bg-gradient-to-tr from-[#86efac] to-[#7dd3fc] p-2 rounded-lg">
              <Leaf size={20} className="text-slate-900" />
            </div>
            <span className="font-bold text-lg">CleanCity</span>
          </div>
        )}
        {collapsed && (
          <div className="bg-gradient-to-tr from-[#86efac] to-[#7dd3fc] p-2 rounded-lg mx-auto">
            <Leaf size={20} className="text-slate-900" />
          </div>
        )}
      </div>

      <nav className="flex-1 py-4 overflow-y-auto">
        <ul className="space-y-1 px-3">
          {navItems.map((item) => {
            const Icon = item.icon
            const active = isActive(item.href)
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all ${
                    active
                      ? 'bg-gradient-to-r from-[#86efac] to-[#34d399] text-slate-900 font-semibold shadow-lg shadow-[#86efac]/20'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  } ${collapsed ? 'justify-center' : ''}`}
                >
                  <Icon size={20} className={active ? 'text-slate-900' : ''} />
                  {!collapsed && <span>{item.label}</span>}
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>

      <div className="border-t border-slate-700 py-4 px-3">
        <ul className="space-y-1">
          {bottomNavItems.map((item) => {
            const Icon = item.icon
            const active = isActive(item.href)
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all ${
                    active
                      ? 'bg-slate-700 text-white'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  } ${collapsed ? 'justify-center' : ''}`}
                >
                  <Icon size={20} />
                  {!collapsed && <span>{item.label}</span>}
                </Link>
              </li>
            )
          })}
          <li>
            <button
              onClick={() => signOut({ callbackUrl: '/' })}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-slate-300 hover:bg-red-500/20 hover:text-red-400 transition-all ${
                collapsed ? 'justify-center' : ''
              }`}
            >
              <LogOut size={20} />
              {!collapsed && <span>Cerrar Sesión</span>}
            </button>
          </li>
        </ul>
      </div>

      <button
        onClick={() => setCollapsed(!collapsed)}
        className="absolute -right-3 top-20 w-6 h-6 bg-slate-700 rounded-full flex items-center justify-center text-slate-300 hover:bg-slate-600 hover:text-white transition-all shadow-lg"
      >
        {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
      </button>
    </aside>
  )
}