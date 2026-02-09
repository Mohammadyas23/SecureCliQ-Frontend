import { http, unwrap } from './http.js'

export async function apiAliasCheck() {
  const res = await http.get('/cliq/alias/check')
  return unwrap(res)
}

export async function apiAliasCreate({ alias, phoneNumber }) {
  const res = await http.post('/cliq/alias/create', { alias, phoneNumber })
  return unwrap(res)
}

export async function apiLookup({ aliasOrPhone }) {
  const res = await http.post('/cliq/lookup', { aliasOrPhone })
  return unwrap(res)
}

export async function apiSecureCreate({ aliasOrPhone, fromAccountNumber, amount, pin }) {
  const res = await http.post('/secure/create', { aliasOrPhone, fromAccountNumber, amount, pin })
  return unwrap(res)
}

export async function apiSecureInfo(token) {
  const res = await http.get('/secure/info', { params: { token } })
  return unwrap(res)
}

export async function apiSecureConfirm({ token, pin }) {
  const res = await http.post('/secure/confirm', { token, pin })
  return unwrap(res)
}

export async function apiSecureCancel(token) {
  const res = await http.post(`/secure/cancel/${token}`)
  return unwrap(res)
}
