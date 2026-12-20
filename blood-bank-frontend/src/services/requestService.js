import { apiRequest } from './api.js'

export const requestService = {
  getAll() {
    return apiRequest('/blood-requests')
  },

  create(request) {
    return apiRequest('/blood-requests', {
      method: 'POST',
      body: request,
      auth: false,
    })
  },

  updateStatus(id, status, rejectionReason) {
    const query = new URLSearchParams({ status })
    if (rejectionReason) query.set('rejectionReason', rejectionReason)
    return apiRequest(`/blood-requests/${encodeURIComponent(id)}/status?${query}`)
  },
}
