import { http, unwrap } from './http.js'

export async function apiLogin({ username, password }) {
  // login endpoint returns LoginResponse in data, but security uses Basic Auth for protected endpoints.
  const res = await http.post('/users/login', { username, password }, {
    headers: { Authorization: `Basic ${btoa(`${username}:${password}`)}` }
  })
  return unwrap(res)
}

export async function apiSignup(payload) {
  const res = await http.post('/users/signup', payload)
  return unwrap(res)
}

export async function apiVerify({ username, code }) {
  const res = await http.post('/users/verify', { username, code })
  return unwrap(res)
}

export async function apiResetRequest({ email }) {
  const res = await http.post('/users/reset/request', { email })
  return unwrap(res)
}

export async function apiResetConfirm({ username, code, newPassword }) {
  const res = await http.post('/users/reset/confirm', { username, code, newPassword })
  return unwrap(res)
}
