'use client'

import { useEffect, useRef, type ReactNode } from 'react'
import { X } from 'lucide-react'
import { Button } from './button'

interface ModalProps {
  isOpen: boolean
  onClose: () => void
  title?: string
  children: ReactNode
  footer?: ReactNode
  size?: 'sm' | 'md' | 'lg' | 'xl' | '2xl'
  className?: string
}

const sizeStyles = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-lg',
  xl: 'max-w-[980px]',
  '2xl': 'max-w-[98vw] sm:max-w-[92vw] lg:max-w-[86vw] xl:max-w-[80vw] 2xl:max-w-[76vw]',
}

export function Modal({ isOpen, onClose, title, children, footer, size = 'md', className = '' }: ModalProps) {
  const overlayRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }

    if (isOpen) {
      document.addEventListener('keydown', handleEscape)
      document.body.style.overflow = 'hidden'
    }

    return () => {
      document.removeEventListener('keydown', handleEscape)
      document.body.style.overflow = ''
    }
  }, [isOpen, onClose])

  if (!isOpen) return null

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/25 backdrop-blur-sm"
      onClick={(e) => e.target === overlayRef.current && onClose()}
    >
      <div
        className={`relative rounded-[3rem] bg-white/40 backdrop-blur-md border border-white/50 shadow-2xl shadow-black/5 w-full ${sizeStyles[size]} max-h-[calc(100vh-4rem)] overflow-hidden animate-in fade-in zoom-in-95 duration-200 ${className}`}
      >
        <Button
          variant="ghost"
          size="sm"
          onClick={onClose}
          className="absolute right-4 top-4 z-20 p-2 text-slate-700 hover:bg-white/25"
        >
          <X size={18} />
        </Button>
        {title && (
          <div className="flex items-center justify-between px-6 py-5 border-b border-white/20 bg-white/10">
            <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
          </div>
        )}
        <div className="px-6 py-4 overflow-y-auto max-h-[calc(100vh-6rem)]">{children}</div>
        {footer && <div className="px-6 py-4 border-t border-slate-100 bg-slate-50/50 rounded-b-2xl">{footer}</div>}
      </div>
    </div>
  )
}
