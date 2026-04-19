const express = require('express')
const router = express.Router()
const authController = require('../controllers/authController')
const { authenticate } = require('../middleware/auth')

router.post('/register', authController.register)
router.post('/login', authController.login)
router.get('/userinfo', authenticate, authController.getUserInfo)
router.put('/profile', authenticate, authController.updateProfile)

module.exports = router
