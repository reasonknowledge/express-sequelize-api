// routes/adminRoutes.js
const express = require('express')
const router = express.Router()
const adminController = require('../controllers/adminController')
const { authentification, protectadminsignup } = require('../middleware/jwt')

router.post('/signin', adminController.signin)
router.post('/signup', protectadminsignup, adminController.signup)
router.post('/logout', authentification, adminController.logout)
router.use(authentification)
router.get('/', adminController.getadmins)
router.get('/:id', adminController.getadminbyid)
router.put('/:id', adminController.updateadmin)
router.delete('/:id', adminController.deleteadmin)

module.exports = router

