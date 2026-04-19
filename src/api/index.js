import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
})

api.interceptors.request.use(
  config => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  error => Promise.reject(error)
)

api.interceptors.response.use(
  response => response,
  error => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('userRole')
      window.location.href = '/'
    }
    return Promise.reject(error)
  }
)

export const authApi = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getUserInfo: () => api.get('/auth/userinfo'),
  updateProfile: (data) => api.put('/auth/profile', data)
}

export const productApi = {
  getAllProducts: (params) => api.get('/products', { params }),
  getProductById: (id) => api.get(`/products/${id}`),
  createProduct: (data) => api.post('/products', data),
  updateProduct: (id, data) => api.put(`/products/${id}`, data),
  deleteProduct: (id) => api.delete(`/products/${id}`),
  updateStock: (id, data) => api.patch(`/products/${id}/stock`, data)
}

export const orderApi = {
  getAllOrders: (params) => api.get('/orders', { params }),
  createOrder: (data) => api.post('/orders', data),
  updateOrderStatus: (id, data) => api.patch(`/orders/${id}/status`, data)
}

export const blockchainApi = {
  getAllBlockchainRecords: (params) => api.get('/blockchain', { params }),
  addBlockchainRecord: (data) => api.post('/blockchain', data),
  getBlockchainStats: () => api.get('/blockchain/stats'),
  verifyBlockchainRecord: (id) => api.get(`/blockchain/verify/${id}`)
}

export const analyticsApi = {
  getDailyStats: (params) => api.get('/analytics/stats', { params }),
  getDashboardStats: () => api.get('/analytics/dashboard'),
  saveDailyStats: (data) => api.post('/analytics/stats', data)
}

export default api
