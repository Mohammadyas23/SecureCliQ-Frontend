import React, { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { apiLogin } from '../api/authApi.js'
import { setAuthHeader } from '../api/http.js'

const AuthCtx = createContext(null)

function authHeaderFrom(username, password) {
  return `Basic ${btoa(`${username}:${password}`)}`
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null) // { username, fullName, bankName, accountNumber, balance }
  const [authHeader, setAuthHeaderState] = useState(null)

  useEffect(() => {
    const raw = localStorage.getItem('securecliq_auth')
    if (!raw) return
    try {
      const parsed = JSON.parse(raw)
      if (parsed?.authHeader) {
        setAuthHeader(parsed.authHeader)
        setAuthHeaderState(parsed.authHeader)
      }
      if (parsed?.user) setUser(parsed.user)
    } catch {}
  }, [])

  const login = async ({ username, password }) => {
    const header = authHeaderFrom(username, password)
    setAuthHeader(header)
    const profile = await apiLogin({ username, password })
    setUser(profile)
    setAuthHeaderState(header)
    localStorage.setItem('securecliq_auth', JSON.stringify({ authHeader: header, user: profile }))
    return profile
  }

  const logout = () => {
    setUser(null)
    setAuthHeaderState(null)
    setAuthHeader(null)
    localStorage.removeItem('securecliq_auth')
  }

  const value = useMemo(() => ({
    user,
    authHeader,
    isAuthed: !!authHeader,
    login,
    logout,
    setUser,
  }), [user, authHeader])

  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthCtx)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
