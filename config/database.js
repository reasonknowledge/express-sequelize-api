// config/database.js
const { Sequelize } = require('sequelize')
require('dotenv').config()

const options = {
  host: process.env.MYSQL_HOST ,
  dialect: 'mysql',
  logging: false, 
}

const sequelize = new Sequelize(
  process.env.MYSQL_DATABASE,
  process.env.MYSQL_USER,
  process.env.MYSQL_PASSWORD,
  options
)

const connectDB = async () => {
  try {
    await sequelize.authenticate()
    console.log('Connecté à MySQL via Sequelize avec succès!')
  } catch (error) {
    console.error('Erreur de connexion à MySQL via Sequelize:', error)
    process.exit(1)
  }
}

module.exports = {
  sequelize,
  connectDB
}

