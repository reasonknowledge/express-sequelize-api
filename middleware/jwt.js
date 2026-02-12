// middleware/jwt.js
const jwt = require('jsonwebtoken')

const authentification = (req, res, next) => {
  try {
    // Priorité au cookie
    let token = req.cookies && req.cookies.token

    // Sinon, tente Authorization
    if (!token) {
      const authHeader = req.headers.authorization
      if (authHeader && authHeader.startsWith('Bearer ')) {
        token = authHeader.substring(7)
      }
    }

    if (!token) {
      return res.status(401).json({ message: 'Non autorisé : Token JWT manquant' })
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    req.adminId = decoded.id
    req.adminRole = decoded.role
    next()
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ message: 'Token JWT expiré' })
    }
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ message: 'Token JWT invalide' })
    }
    return res.status(401).json({ message: 'Erreur d\'authentification' })
  }
}

const protectadminsignup = async (req, res, next) => {
  try {
    const Admin = require('../models/adminModel')
    const count = await Admin.countAdmins()
    
    if (count === 0) {
      // Permet la création du premier admin sans authentification
      return next()
    }
    
    authentification(req, res, next)
  } catch (error) {
    console.error('Erreur dans protectadminsignup:', error)
    res.status(500).json({ message: 'Erreur serveur' })
  }
}

module.exports = {
  authentification,
  protectadminsignup
}

