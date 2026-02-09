import React from 'react'
import { X } from 'lucide-react'

export default function Toast({ toast, onClose }) {
  if (!toast) return null
  const { type='info', message='' } = toast
  const styles = type === 'error'
    ? 'bg-red-500/15 border-red-500/25 text-red-100'
    : type === 'success'
      ? 'bg-emerald-500/15 border-emerald-500/25 text-emerald-100'
      : 'bg-white/10 border-white/15 text-white'

  return (
    <div className="fixed top-4 right-4 z-50">
      <div className={`glass ${styles} px-4 py-3 min-w-[280px] max-w-[360px]`}>
        <div className="flex items-start gap-3">
          <div className="text-sm leading-relaxed flex-1">{message}</div>
          <button className="opacity-70 hover:opacity-100" onClick={onClose} aria-label="Close toast">
            <X size={18} />
          </button>
        </div>
      </div>
    </div>
  )
}
