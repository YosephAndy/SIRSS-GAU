'use client'

import React from 'react'
import useSWR from 'swr'
import { fetcher } from '@/lib/utils/fetcher'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Users, Shield, Truck, User } from 'lucide-react'

type UserData = {
  id: string
  name: string
  email: string
  role: { name: string }
  createdAt: string
  driverProfile?: { licensePlate: string; isActive: boolean }
  citizenProfile?: { address: string | null }
}

export default function AdminUsersPage() {
  const { data: users, isLoading } = useSWR<UserData[]>('/api/users', fetcher)

  const getRoleIcon = (roleName: string) => {
    switch (roleName) {
      case 'ADMIN': return <Shield size={14} />
      case 'DRIVER': return <Truck size={14} />
      default: return <User size={14} />
    }
  }

  const getRoleBadgeClass = (roleName: string) => {
    switch (roleName) {
      case 'ADMIN': return 'bg-purple-100 text-purple-700'
      case 'DRIVER': return 'bg-blue-100 text-blue-700'
      default: return 'bg-slate-100 text-slate-700'
    }
  }

  return (
    <div className="flex-1 flex flex-col">
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200 px-6 py-4">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-xl font-bold text-slate-900">Usuarios</h1>
            <p className="text-xs text-slate-500">Gestión de usuarios del sistema</p>
          </div>
          <Button size="sm" leftIcon={<Users size={14} />}>
            Nuevo Usuario
          </Button>
        </div>
      </header>

      <main className="flex-1 p-6">
        <Card variant="glass">
          <CardContent className="p-0">
<div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-50/50 border-b border-slate-200">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Nombre</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Email</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Rol</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Fecha</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {isLoading ? (
                    <tr>
                      <td colSpan={5} className="px-4 py-8 text-center text-slate-500">Cargando...</td>
                    </tr>
                  ) : users && users.length > 0 ? (
                    users.map((user) => (
                      <tr key={user.id} className="hover:bg-slate-50/50">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <div className="h-8 w-8 rounded-full bg-slate-200 flex items-center justify-center text-slate-600">
                              {user.name.charAt(0).toUpperCase()}
                            </div>
                            <span className="text-sm font-medium text-slate-800">{user.name}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-sm text-slate-600">{user.email}</td>
                        <td className="px-4 py-3">
                          <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${getRoleBadgeClass(user.role.name)}`}>
                            {getRoleIcon(user.role.name)}
                            {user.role.name}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-sm text-slate-500">
                          {new Date(user.createdAt).toLocaleDateString('es-PE')}
                        </td>
                        <td className="px-4 py-3">
                          <Button variant="ghost" size="sm">Editar</Button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={5} className="px-4 py-8 text-center text-slate-500">No hay usuarios registrados</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}