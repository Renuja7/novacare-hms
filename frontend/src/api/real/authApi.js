import http from './http'

export async function login(email, password) {
  const { data } = await http.post('/auth/login', { email, password })
  return data
}

export async function register(payload) {
  const { data } = await http.post('/auth/register', payload)
  return data
}

export async function me() {
  const { data } = await http.get('/auth/me')
  return data
}
