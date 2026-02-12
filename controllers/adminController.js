const jwt = require('jsonwebtoken')
const Admin = require('../models/adminModel')
const { z } = require('zod')

const signupSchema = z.object({
  nom: z.string().min(6, 'Le nom doit contenir au moins 6 caractères'),
  email: z.email('Email invalide'),
  pass: z.string().min(6, 'Le mot de passe doit contenir au moins 6 caractères'),
})

const signup = async (req, res) => {
  const parsed = signupSchema.safeParse(req.body)
  if (!parsed.success) {
    const firstError = parsed.error.issues[0]?.message || 'Erreur de validation';
    return res.status(400).json({ error: firstError })
  }
  try {
    const adminId = await Admin.createadmin(parsed.data)
    console.log(`[AdminController] Admin ${adminId} créé avec succès.`)
    res.status(201).json({ message: 'Admin créé avec succès', adminId })
  } catch (error) {
    console.error(`[AdminController] Erreur lors de l'inscription : ${error.message}`)
    res.status(400).json({ error: error.message })
  }
}

const signin = async (req, res) => {
  try {
    const { email, pass } = req.body
    console.log(`[AdminController] Tentative de connexion pour : ${email}`)
    const adminData = await Admin.signinadmin(email, pass)
    const token = jwt.sign(
      { id: adminData.id, email: adminData.email, role: adminData.role,},
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '24h',}
    )
    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 24 * 60 * 60 * 1000
    })
    console.log(`[AdminController] Connexion réussie pour ${email}.`)
    res.status(200).json({
      message: 'Connexion réussie !',
      admin: {
        id: adminData.id,
        nom: adminData.nom,
        email: adminData.email,
        role: adminData.role,
      },
    })
  } catch (error) {
    console.error(`[AdminController] Erreur de connexion pour ${req.body.email}: ${error.message}`)
    res.status(401).json({ error: error.message })
  }
}

const getadmins = async (req, res) => {
  try {
    console.log(`[AdminController] Requête pour récupérer tous les admins par adminId: ${req.adminId}`)
    const admins = await Admin.getalladmins()
    res.status(200).json(admins)
  } catch (error) {
    console.error(`[AdminController] Erreur lors de la récupération des admins : ${error.message}`)
    res.status(500).json({ error: error.message })
  }
}

const getadminbyid = async (req, res) => {
  try {
    console.log(`[AdminController] Requête pour récupérer admin par ID: ${req.params.id}`)
    const adminData = await Admin.getadminbyid(req.params.id)
    if (!adminData) {
      console.warn(`[AdminController] Admin non trouvé pour ID: ${req.params.id}`)
      return res.status(404).json({ error: 'Admin non trouvé' })
    }
    res.status(200).json(adminData)
  } catch (error) {
    console.error(`[AdminController] Erreur lors de la récupération de l'admin par ID ${req.params.id} : ${error.message}`)
    res.status(404).json({ error: error.message })
  }
}

const updateadmin = async (req, res) => {
  try {
    console.log(`[AdminController] Requête pour mettre à jour admin ID: ${req.params.id}`)
    await Admin.updateadmin(req.params.id, req.body)
    res.status(200).json({ message: 'Admin mis à jour avec succès' })
  } catch (error) {
    console.error(`[AdminController] Erreur lors de la mise à jour de l'admin ID ${req.params.id} : ${error.message}`)
    res.status(400).json({ error: error.message })
  }
}

const deleteadmin = async (req, res) => {
  try {
    console.log(`[AdminController] Requête pour supprimer admin ID: ${req.params.id}`)
    await Admin.deleteadmin(req.params.id)
    res.status(200).json({ message: 'Admin supprimé avec succès' })
  } catch (error) {
    console.error(`[AdminController] Erreur lors de la suppression de l'admin ID ${req.params.id} : ${error.message}`)
    res.status(404).json({ error: error.message })
  }
}

// Avec JWT, la déconnexion se fait côté client en supprimant le token
// Cette route est optionnelle et peut juste retourner un message de confirmation
const logout = (req, res) => {
  res.clearCookie('token')
  res.status(200).json({ message: 'Déconnexion réussie. Cookie supprimé.' })
}

module.exports = {
  signup,
  signin,
  getadmins,
  getadminbyid,
  updateadmin,
  deleteadmin,
  logout,
}

