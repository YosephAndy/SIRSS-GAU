'use client'

import React, { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { announcementSchema } from '../schemas/announcement-schema'
import * as z from 'zod'
import { FileText } from 'lucide-react'
import { createAnnouncementAction } from '../actions/create-announcement'
import { Modal } from '@/components/ui/modal'
import { Button } from '@/components/ui/button'
import { Alert } from '@/components/ui/alert'
import { Input } from '@/components/ui/input'

type AnnouncementFormValues = z.infer<typeof announcementSchema>

interface CreateAnnouncementModalProps {
  isOpen: boolean
  onClose: () => void
}

export function CreateAnnouncementModal({ isOpen, onClose }: CreateAnnouncementModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [serverMessage, setServerMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset
  } = useForm<AnnouncementFormValues>({
    resolver: zodResolver(announcementSchema),
    defaultValues: {
      title: '',
      content: '',
      priority: 'NORMAL',
    }
  })

  const onSubmit = async (data: AnnouncementFormValues) => {
    setIsSubmitting(true)
    setServerMessage(null)
    try {
      const response = await createAnnouncementAction(data)
      if (response.success) {
        setServerMessage({ type: 'success', text: response.message || 'Publicado con éxito' })
        reset()
        setTimeout(() => {
          setServerMessage(null)
          onClose()
        }, 2000)
      } else {
        setServerMessage({ type: 'error', text: response.message || 'Ocurrió un error al publicar el aviso.' })
      }
    } catch (error) {
      console.error(error)
      setServerMessage({ type: 'error', text: 'Ocurrió un error inesperado.' })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Publicar Nuevo Aviso"
      size="lg"
      footer={
        <div className="flex justify-end gap-3">
          <Button variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button
            type="submit"
            form="announcement-form"
            isLoading={isSubmitting}
          >
            Publicar Aviso
          </Button>
        </div>
      }
    >
      <div className="space-y-5">
        {serverMessage && (
          <Alert variant={serverMessage.type === 'success' ? 'success' : 'error'}>
            {serverMessage.text}
          </Alert>
        )}

        <form id="announcement-form" onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <Input
            label="Título del Aviso"
            type="text"
            placeholder="Ej: Campaña de reciclaje en zona norte"
            error={errors.title?.message}
            {...register('title')}
          />

          <div className="flex flex-col gap-2">
            <label className="font-bold text-slate-700 text-sm">
              Contenido Detallado
            </label>
            <textarea
              {...register('content')}
              rows={4}
              className="w-full px-4 py-3 rounded-2xl bg-[#f8fafc]/80 border-none focus:ring-2 focus:ring-[#7dd3fc] text-slate-700 outline-none transition-all font-medium resize-none"
              placeholder="Escribe el mensaje detallado para los ciudadanos..."
            />
            {errors.content && (
              <p className="text-sm text-red-600 flex items-center gap-1">
                {errors.content.message}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-2">
            <label className="font-bold text-slate-700 text-sm">
              Nivel de Prioridad
            </label>
            <select
              {...register('priority')}
              className="w-full px-4 py-3 rounded-2xl bg-[#f8fafc]/80 border-none focus:ring-2 focus:ring-[#7dd3fc] text-slate-700 outline-none transition-all font-medium"
            >
              <option value="LOW">Baja (Solo informativo)</option>
              <option value="NORMAL">Normal (Aviso estándar)</option>
              <option value="HIGH">Alta (Cambios en el servicio)</option>
              <option value="URGENT">Urgente (Emergencias)</option>
            </select>
          </div>
        </form>
      </div>
    </Modal>
  )
}
