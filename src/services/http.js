import axios from 'axios'

// Single Axios instance for the whole app. In production the API URL comes
// from the VITE_API_URL environment variable; in development it defaults to
// the same host as the page on port 3001 (where `npm run api` listens).
export const API_URL = import.meta.env.VITE_API_URL || `${window.location.protocol}//${window.location.hostname}:3001`

export const http = axios.create({
  baseURL: API_URL,
  timeout: 60000, // the free Render plan can take ~30-50 s to wake the API up
  headers: { 'Content-Type': 'application/json' },
})

/**
 * Turns any Axios error into { message, fieldErrors } for the UI.
 * fieldErrors comes from the API's 400 validation response.
 */
export function describeError(error, t) {
  if (error.response) {
    const { status, data } = error.response
    if (status === 400) return { message: data?.message || t.status.invalid, fieldErrors: data?.errors || {} }
    if (status === 404) return { message: t.status.notFound, fieldErrors: {} }
    return { message: `${t.status.server} (${status})`, fieldErrors: {} }
  }
  if (error.code === 'ECONNABORTED') return { message: t.status.timeout, fieldErrors: {} }
  return { message: t.status.network, fieldErrors: {} }
}
