'use client'

import { AlertTriangle, CheckCircle, Info, XCircle, X } from 'lucide-react'
import { type ReactNode } from 'react'

export type AlertVariant = 'success' | 'error' | 'warning' | 'info'

interface AlertProps {
  variant?: AlertVariant
  title?: string
  children?: ReactNode
  className?: string
  onClose?: () => void
}

const variantConfig: Record<AlertVariant, { bg: string; border: string; text: string; icon: typeof CheckCircle }> = {
  success: {
    bg: 'bg-green-50',
    border: 'border-green-200',
    text: 'text-green-800',
    icon: CheckCircle,
  },
  error: {
    bg: 'bg-red-50',
    border: 'border-red-200',
    text: 'text-red-800',
    icon: XCircle,
  },
  warning: {
    bg: 'bg-yellow-50',
    border: 'border-yellow-200',
    text: 'text-yellow-800',
    icon: AlertTriangle,
  },
  info: {
    bg: 'bg-blue-50',
    border: 'border-blue-200',
    text: 'text-blue-800',
    icon: Info,
  },
}

export function Alert({ variant = 'info', title, children, className = '', onClose }: AlertProps) {
  const config = variantConfig[variant]
  const Icon = config.icon

  return (
    <div className={`${config.bg} p-4 border ${config.border} rounded-xl flex gap-3 items-start ${className}`}>
      <Icon className={`${config.text} shrink-0 mt-0.5`} size={20} />
      <div className="flex-1 min-w-0">
        {title && <p className={`font-semibold ${config.text}`}>{title}</p>}
        {children && <p className={`text-sm ${config.text} mt-1`}>{children}</p>}
      </div>
      {onClose && (
        <button
          onClick={onClose}
          className={`shrink-0 p-1 rounded-lg hover:bg-black/5 transition-colors ${config.text}`}
        >
          <X size={16} />
        </button>
      )}
    </div>
  )
}
