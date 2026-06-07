'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useRouter } from 'next/navigation'
import { registerSchema, type RegisterSchema } from '@/features/auth/schemas/auth-schemas'

import Link from 'next/link'
import { Mail, Lock, User } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Alert } from '@/components/ui/alert'

export function RegisterForm() {
  const router = useRouter()
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterSchema>({
    resolver: zodResolver(registerSchema),
  })

  async function onSubmit(data: RegisterSchema) {
    try {
      setError(null)
      setIsLoading(true)

      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: data.email,
          password: data.password,
          name: data.name,
        }),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.message)
      }

      router.push('/login?registered=true')
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Error al registrarse'
      )
      console.error(err)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {error && (
        <Alert variant="error">{error}</Alert>
      )}

      <div className="space-y-4">
        <Input
          label="Nombre (Opcional)"
          type="text"
          placeholder="Tu nombre"
          leftIcon={<User size={20} />}
          error={errors.name?.message}
          {...register('name')}
        />

        <Input
          label="Email"
          type="email"
          placeholder="tu@email.com"
          leftIcon={<Mail size={20} />}
          error={errors.email?.message}
          {...register('email')}
        />

        <Input
          label="Contraseña"
          type="password"
          placeholder="Mín 6 caracteres"
          leftIcon={<Lock size={20} />}
          error={errors.password?.message}
          {...register('password')}
        />

        <Input
          label="Confirmar Contraseña"
          type="password"
          placeholder="Confirma tu contraseña"
          leftIcon={<Lock size={20} />}
          error={errors.confirmPassword?.message}
          {...register('confirmPassword')}
        />
      </div>

      <Button type="submit" isLoading={isLoading} className="w-full">
        Registrarse
      </Button>

      <div className="mt-6 text-center text-sm">
        <span className="text-slate-600">¿Ya tienes cuenta? </span>
        <Link href="/login" replace className="font-bold text-[#2563eb] hover:text-[#1d4ed8]">
          Inicia sesión aquí
        </Link>
      </div>
    </form>
  )
}
