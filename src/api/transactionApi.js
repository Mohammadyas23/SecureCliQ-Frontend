import { http, unwrap } from './http.js'

export async function apiHistory() {
  const res = await http.get('/transactions/history')
  return unwrap(res)
}

export async function apiStatement() {
  const res = await http.get('/transactions/statement')
  return unwrap(res)
}

export async function apiDeposit(amount) {
  const res = await http.post('/transactions/deposit', { amount })
  return unwrap(res)
}

export async function apiWithdraw(amount) {
  const res = await http.post('/transactions/withdraw', { amount })
  return unwrap(res)
}

export async function apiTransfer({ toAccount, amount }) {
  const res = await http.post('/transactions/transfer', { toAccount, amount })
  return unwrap(res)
}
