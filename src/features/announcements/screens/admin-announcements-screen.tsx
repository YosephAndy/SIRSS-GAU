'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { announcementSchema } from '../schemas/announcement-schema';
import * as z from 'zod';
import { PlusCircle, FileText, LayoutDashboard } from 'lucide-react';
import Link from 'next/link';

type AnnouncementFormValues = z.infer<typeof announcementSchema>;

export function AdminAnnouncementsScreen() {
  const [isSubmitting, setIsSubmitting] = useState(false);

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
  });

  const onSubmit = async (data: AnnouncementFormValues) => {
    setIsSubmitting(true);
    try {
      // API integration will be done in the next task
      console.log('Valid data ready to submit:', data);
      alert('Aviso creado exitosamente (Simulación)');
      reset();
    } catch (error) {
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-800 flex items-center gap-3">
            <FileText className="text-blue-600" />
            Gestión de Avisos Municipales
          </h1>
          <p className="text-slate-500 mt-2">Crea y publica comunicados para la ciudadanía.</p>
        </div>
        <Link 
          href="/dashboard"
          className="flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-blue-600 bg-white px-4 py-2 rounded-lg border border-slate-200 shadow-sm"
        >
          <LayoutDashboard size={18} />
          Volver al Dashboard
        </Link>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
        <h2 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
          <PlusCircle size={22} className="text-blue-600" />
          Publicar Nuevo Aviso
        </h2>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Título del Aviso
            </label>
            <input
              type="text"
              {...register('title')}
              className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
              placeholder="Ej: Campaña de reciclaje en zona norte"
            />
            {errors.title && (
              <p className="text-red-500 text-sm mt-1">{errors.title.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Contenido Detallado
            </label>
            <textarea
              {...register('content')}
              rows={5}
              className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
              placeholder="Escribe el mensaje detallado para los ciudadanos..."
            />
            {errors.content && (
              <p className="text-red-500 text-sm mt-1">{errors.content.message}</p>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Nivel de Prioridad
              </label>
              <select
                {...register('priority')}
                className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
              >
                <option value="LOW">Baja (Solo informativo)</option>
                <option value="NORMAL">Normal (Aviso estándar)</option>
                <option value="HIGH">Alta (Cambios en el servicio)</option>
                <option value="URGENT">Urgente (Emergencias)</option>
              </select>
            </div>
          </div>

          <div className="pt-6 border-t border-slate-100 flex justify-end">
            <button
              type="submit"
              disabled={isSubmitting}
              className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-8 rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {isSubmitting ? 'Publicando...' : 'Publicar Aviso'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
