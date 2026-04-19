const express = require('express')
const router = express.Router()
const analyticsController = require('../controllers/analyticsController')
const { authenticate, authorize } = require('../middleware/auth')

router.get('/stats', analyticsController.getDailyStats)
router.get('/dashboard', analyticsController.getDashboardStats)
router.post('/stats', authenticate, authorize('producer'), analyticsController.saveDailyStats)

module.exports = router