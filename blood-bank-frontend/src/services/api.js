const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/+$/, '')

async function request(path, options = {}) {
  const { body, ...fetchOptions } = options
  const headers = new Headers(fetchOptions.headers)
  headers.set('Accept', 'application/json')

  if (body !== undefined) {
    headers.set('Content-Type', 'application/json')
  }

  let response
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...fetchOptions,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch {
    throw new Error('Cannot reach the backend. Check that it is running on port 8080.')
  }

  if (response.status === 204) {
    return null
  }

  const responseText = await response.text()
  let data = null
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

export const donorApi = {
  getAll(bloodGroup) {
    const query = bloodGroup ? `?bloodGroup=${encodeURIComponent(bloodGroup)}` : ''
    return request(`/donors${query}`)
  },

  create(donor) {
    return request('/donors', { method: 'POST', body: donor })
  },

  update(id, donor) {
    return request(`/donors/${encodeURIComponent(id)}`, { method: 'PUT', body: donor })
  },

  remove(id) {
    return request(`/donors/${encodeURIComponent(id)}`, { method: 'DELETE' })
  },
}

export const bloodStockApi = {
  getAll() {
    return request('/blood-stock')
  },

  create(stock) {
    return request('/blood-stock', { method: 'POST', body: stock })
  },

  update(bloodGroup, unitsAvailable) {
    return request(`/blood-stock/${encodeURIComponent(bloodGroup)}`, {
      method: 'PUT',
      body: { unitsAvailable },
    })
  },

  remove(bloodGroup) {
    return request(`/blood-stock/${encodeURIComponent(bloodGroup)}`, {
      method: 'DELETE',
    })
  },
}
