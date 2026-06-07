'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { signIn, getSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { loginSchema, type LoginSchema } from '@/features/auth/schemas/auth-schemas'

import Link from 'next/link'
import { Mail, Lock } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Alert } from '@/components/ui/alert'

export function LoginForm() {
  const router = useRouter()
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginSchema>({
    resolver: zodResolver(loginSchema),
  })

  async function onSubmit(data: LoginSchema) {
    try {
      setError(null)
      setIsLoading(true)

      const result = await signIn('credentials', {
        email: data.email,
        password: data.password,
        redirect: false,
      })

      if (!result?.ok) {
        if (result?.error === 'CredentialsSignin') {
          setError('Correo o contraseña incorrectos')
        } else {
          setError(result?.error || 'Error al iniciar sesión')
        }
        return
      }

      const session = await getSession()
      const role = session?.user?.role?.toUpperCase()

      router.push('/dashboard')

    } catch (err) {
      setError('Error inesperado. Intenta de nuevo.')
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
          placeholder="••••••••"
          leftIcon={<Lock size={20} />}
          error={errors.password?.message}
          {...register('password')}
        />
      </div>

      <div className="flex items-center justify-between text-sm">
        <Link href="/forgot-password" className="font-medium text-[#2563eb] hover:text-[#1d4ed8]">
          ¿Olvidaste tu contraseña?
        </Link>
      </div>

      <Button type="submit" isLoading={isLoading} className="w-full">
        Iniciar Sesión
      </Button>

      <div className="mt-6 text-center text-sm">
        <span className="text-slate-600">¿No tienes cuenta? </span>
        <Link href="/register" replace className="font-bold text-[#2563eb] hover:text-[#1d4ed8]">
          Regístrate aquí
        </Link>
      </div>
    </form>
  )
}
