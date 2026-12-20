import { apiRequest } from './api.js'

export const donorService = {
  getAll(bloodGroup) {
    const query = bloodGroup ? `?bloodGroup=${encodeURIComponent(bloodGroup)}` : ''
    return apiRequest(`/donors${query}`)
  },

  getById(id) {
    return apiRequest(`/donors/${encodeURIComponent(id)}`)
  },

  create(donor) {
    return apiRequest('/donors', { method: 'POST', body: donor })
  },

  update(id, donor) {
    return apiRequest(`/donors/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: donor,
    })
  },

  remove(id) {
    return apiRequest(`/donors/${encodeURIComponent(id)}`, { method: 'DELETE' })
  },
}
