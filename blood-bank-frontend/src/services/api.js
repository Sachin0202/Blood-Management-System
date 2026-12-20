const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/$/, '')
const TOKEN_KEY = 'bloodcare.accessToken'

export function getToken() {
  return localStorage.getItem(TOKEN_KEY)
}

export function saveToken(token) {
  localStorage.setItem(TOKEN_KEY, token)
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY)
}

export async function apiRequest(path, options = {}) {
  const { auth = true, body, headers: requestHeaders, ...fetchOptions } = options
  const headers = new Headers(requestHeaders)

  if (body !== undefined) {
    headers.set('Content-Type', 'application/json')
  }
  headers.set('Accept', 'application/json')

  const token = auth ? getToken() : null
  if (token) {
    headers.set('Authorization', `Bearer ${token}`)
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...fetchOptions,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  })

  const responseText = await response.text()
  let data
  if (responseText) {
    try {
      data = JSON.parse(responseText)
    } catch {
      data = responseText
    }
  }

  if (!response.ok) {
    const message =
      data?.detail ||
      data?.message ||
      data?.title ||
      data?.error ||
      (typeof data === 'string' ? data : '') ||
      `Request failed with status ${response.status}`
    throw new Error(message)
  }

  return data
}
