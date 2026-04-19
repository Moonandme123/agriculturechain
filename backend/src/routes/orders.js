const express = require('express')
const router = express.Router()
const orderController = require('../controllers/orderController')
const { authenticate, authorize } = require('../middleware/auth')

router.get('/', authenticate, orderController.getAllOrders)
router.post('/', authenticate, orderController.createOrder)
router.patch('/:id/status', authenticate, orderController.updateOrderStatus)

module.exports = router
