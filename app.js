// app.js
const express = require('express')
const path = require('path')
const cors = require('cors')
const cookieParser = require('cookie-parser')

const adminRoutes = require('./routes/adminRoutes')
const studentRoutes = require('./routes/studentRoutes')
const Admin = require('./models/adminModel')
const Student = require('./models/studentModel')

const { sequelize, connectDB } = require('./config/database')
require('dotenv').config()

const app = express()
const PORT = process.env.PORT || 3001

connectDB().then(async () => {
  // Synchroniser les modèles: crée les tables si elles n'existent pas
  await Admin.sync()
  await Student.sync()
  app.listen(PORT, () => {
    console.log(`Serveur API démarré sur le port http://localhost:${PORT}`)
  })
})

app.use(cookieParser())
app.use(
  cors({
    origin: process.env.FRONTEND_URL, // prendra bien la variable .env
    credentials: true,
  })
)

app.use(express.json())
app.use(express.urlencoded({ extended: true }))
app.use(express.static(path.join(__dirname, 'public')))

app.get('/', (req, res) => {
  res.status(200).json({
    message: 'Bienvenue sur l\'API de gestion des admins et étudiants (JWT + MySQL via Sequelize)!',
  })
})

app.use('/api/admins', adminRoutes)

app.use('/api/students', studentRoutes)

app.use((err, req, res, next) => {
  console.error(err.stack)
  res.status(500).json({ message: 'Quelque chose s\'est mal passé !', error: err.message })
})

