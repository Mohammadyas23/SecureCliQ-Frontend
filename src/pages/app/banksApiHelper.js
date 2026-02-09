import { http, unwrap } from '../../api/http.js'

// This helper is used in Signup suggestions too.
// NOTE: In your backend security, /banks is protected, so this may fail without auth.
export async function apiGetBanks() {
  const res = await http.get('/banks')
  return unwrap(res)
}
