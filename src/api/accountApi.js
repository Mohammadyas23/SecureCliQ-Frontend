import { http, unwrap } from './http.js'
export async function apiMyAccounts() {
  const res = await http.get('/accounts/my')
  return unwrap(res)
}
