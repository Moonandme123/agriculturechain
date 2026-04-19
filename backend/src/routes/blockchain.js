const express = require('express')
const router = express.Router()
const blockchainController = require('../controllers/blockchainController')

router.get('/', blockchainController.getAllBlockchainRecords)
router.post('/', blockchainController.addBlockchainRecord)
router.get('/stats', blockchainController.getBlockchainStats)
router.get('/verify/:id', blockchainController.verifyBlockchainRecord)

module.exports = router
