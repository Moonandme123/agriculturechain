import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    name: 'IdentitySelection',
    component: () => import('../views/auth/IdentitySelection.vue'),
    meta: { requiresAuth: false }
  },

  {
    path: '/dashboard',
    name: 'Dashboard',
    component: () => import('../views/farmer/Dashboard.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/iot-monitor',
    name: 'IotMonitor',
    component: () => import('../views/farmer/IotMonitor.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/inventory',
    name: 'Inventory',
    component: () => import('../views/farmer/Inventory.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/orders',
    name: 'Orders',
    component: () => import('../views/farmer/Orders.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/rules',
    name: 'Rules',
    component: () => import('../views/farmer/Rules.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/agricultural-supply',
    name: 'AgriculturalSupply',
    component: () => import('../views/farmer/AgriculturalSupply.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/consumer/dashboard',
    name: 'ConsumerDashboard',
    component: () => import('../views/consumer/Dashboard.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/consumer/group-buy',
    name: 'GroupBuy',
    component: () => import('../views/consumer/GroupBuy.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/consumer/traceability',
    name: 'Traceability',
    component: () => import('../views/consumer/Traceability.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/consumer/points',
    name: 'Points',
    component: () => import('../views/consumer/Points.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/logistics/dashboard',
    name: 'LogisticsDashboard',
    component: () => import('../views/logistics/Dashboard.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/retailer/dashboard',
    name: 'RetailerDashboard',
    component: () => import('../views/retailer/Dashboard.vue'),
    meta: { requiresAuth: false }
  },

]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.onError((error) => {
  if (error.message.includes('hybridaction') || error.message.includes('zybTracker')) {
    return
  }
  console.error('Router error:', error)
})

const originalPush = router.push
router.push = function push(location) {
  return originalPush.call(this, location).catch(err => {
    if (err.message.includes('hybridaction') || err.message.includes('zybTracker')) {
      return
    }
    throw err
  })
}

export default router