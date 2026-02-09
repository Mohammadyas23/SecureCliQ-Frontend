import React, { createContext, useContext, useMemo, useState } from 'react'

const UICtx = createContext(null)

export function UIProvider({ children }) {
  const [toast, setToast] = useState(null)

  const pushToast = (type, message, ms = 3500) => {
    setToast({ type, message })
    window.clearTimeout(window.__toast_t)
    window.__toast_t = window.setTimeout(() => setToast(null), ms)
  }

  const value = useMemo(() => ({ toast, setToast, pushToast }), [toast])
  return <UICtx.Provider value={value}>{children}</UICtx.Provider>
}

export function useUI() {
  const ctx = useContext(UICtx)
  if (!ctx) throw new Error('useUI must be used within UIProvider')
  return ctx
}
