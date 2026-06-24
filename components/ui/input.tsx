'use client'

import { forwardRef, type InputHTMLAttributes } from 'react'
import { AlertTriangle } from 'lucide-react'

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  leftIcon?: React.ReactNode
  rightIcon?: React.ReactNode
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, leftIcon, rightIcon, className = '', id, ...props }, ref) => {
    const inputId = id || label?.toLowerCase().replace(/\s+/g, '-')

    return (
      <div className="flex flex-col gap-2">
        {label && (
          <label htmlFor={inputId} className="font-bold text-slate-700 text-sm">
            {label}
          </label>
        )}
        <div className="relative">
          {leftIcon && (
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 shrink-0">
              {leftIcon}
            </span>
          )}
          <input
            ref={ref}
            id={inputId}
            className={`
              w-full pl-12 pr-4 py-3 rounded-2xl bg-white border border-slate-200
              focus:ring-2 text-slate-700 outline-none transition-all font-medium
              ${error ? 'border-red-500 ring-2 ring-red-500 focus:ring-red-500' : 'focus:border-[#7dd3fc] focus:ring-[#7dd3fc]'}
              ${leftIcon ? 'pl-12' : 'pl-4'}
              ${rightIcon ? 'pr-12' : 'pr-4'}
              ${className}
            `}
            {...props}
          />
          {rightIcon && (
            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 shrink-0">
              {rightIcon}
            </span>
          )}
        </div>
        {error && (
          <p className="mt-1 text-sm text-red-600 flex items-center gap-1">
            <AlertTriangle size={14} />
            {error}
          </p>
        )}
      </div>
    )
  }
)

Input.displayName = 'Input'
