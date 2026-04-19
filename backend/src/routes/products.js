const express = require('express')
const router = express.Router()
const productController = require('../controllers/productController')
const { authenticate, authorize } = require('../middleware/auth')

router.get('/', productController.getAllProducts)
router.get('/:id', productController.getProductById)
router.post('/', authenticate, authorize('producer'), productController.createProduct)
router.put('/:id', authenticate, productController.updateProduct)
router.delete('/:id', authenticate, authorize('producer'), productController.deleteProduct)
router.patch('/:id/stock', authenticate, productController.updateStock)

module.exports = router
