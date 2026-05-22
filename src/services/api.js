import axios from 'axios'
import { ROUTE_NAMES } from '@/router/routeNames'

export const TOKEN_KEY = 'instaclone.token'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:8000/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY)
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem(TOKEN_KEY)
      import('@/router').then(({ default: router }) => {
        if (router.currentRoute.value.name !== ROUTE_NAMES.LOGIN) {
          router.push({ name: ROUTE_NAMES.LOGIN })
        }
      })
    }
    return Promise.reject(error)
  },
)

export function extractErrorMessage(err, fallback = 'Ocorreu um erro. Tente novamente.') {
  if (!err) return fallback
  const data = err.response?.data
  if (!data) return err.message ?? fallback
  if (typeof data.message === 'string') return data.message
  if (data.errors) {
    const first = Object.values(data.errors).flat()[0]
    if (first) return first
  }
  return fallback
}

export default api
