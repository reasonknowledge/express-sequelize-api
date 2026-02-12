// routes/studentRoutes.js
const express = require('express')
const router = express.Router()
const studentController = require('../controllers/studentController')
const { authentification } = require('../middleware/jwt')

router.use(authentification)
router.get('/', studentController.getallstudents)
router.post('/add', studentController.addstudent)
router.get('/:id', studentController.getstudentbyid)
router.put('/:id', studentController.updatestudent)
router.delete('/:id', studentController.deletestudent)

module.exports = router

