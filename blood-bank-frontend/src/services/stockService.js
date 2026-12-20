import { apiRequest } from './api.js'

export const stockService = {
  getAll() {
    return apiRequest('/blood-stock')
  },

  getByGroup(bloodGroup) {
    return apiRequest(`/blood-stock/${encodeURIComponent(bloodGroup)}`)
  },

  update(bloodGroup, unitsAvailable) {
    return apiRequest(`/blood-stock/${encodeURIComponent(bloodGroup)}`, {
      method: 'PUT',
      body: { unitsAvailable },
    })
  },
}
