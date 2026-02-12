// models/adminModel.js
const { sequelize } = require('../config/database')
const bcrypt = require('bcrypt')
const { adminSchema, adminOptions } = require('../schemas/adminSchema')

const Admin = sequelize.define('Admin', adminSchema, adminOptions)

Admin.beforeCreate(async (admin) => {
  if (admin.pass) {
    admin.pass = await bcrypt.hash(admin.pass, 10)
  }
})

Admin.beforeUpdate(async (admin) => {
  if (admin.changed('pass')) {
    admin.pass = await bcrypt.hash(admin.pass, 10)
  }
})

Admin.signinadmin = async function (email, password) {
  const admin = await this.findOne({ where: { email } })
  if (!admin) {
    throw new Error('Admin non trouvé')
  }
  const isPasswordValid = await bcrypt.compare(password, admin.pass)
  if (!isPasswordValid) {
    throw new Error('Mot de passe invalide')
  }
  return { id: admin.id, nom: admin.nom, email: admin.email, role: admin.role }
}

Admin.createadmin = async function (adminData) {
  if (!adminData.pass) {
    throw new Error('Le mot de passe est requis pour créer un admin')
  }
  try {
    const newAdmin = await this.create({
      nom: adminData.nom,
      email: adminData.email,
      pass: adminData.pass,
      role: 'admin',
    })
    return newAdmin.id
  } catch (error) {
    if (error.name === 'SequelizeUniqueConstraintError') {
      throw new Error('Cet email est déjà utilisé.')
    }
    throw error
  }
}

Admin.getalladmins = async function () {
  return await this.findAll({ attributes: ['id', 'nom', 'email', 'role'] })
}

Admin.getadminbyid = async function (id) {
  const admin = await this.findByPk(id, { attributes: ['id', 'nom', 'email', 'role'] })
  if (!admin) {
    throw new Error('Admin non trouvé')
  }
  return admin
}

Admin.updateadmin = async function (id, data) {
  const admin = await this.findByPk(id)
  if (!admin) {
    throw new Error('Admin non trouvé.')
  }
  const result = await admin.update(data)
  return result
}

Admin.deleteadmin = async function (id) {
  const result = await this.destroy({ where: { id } })
  if (result === 0) {
    throw new Error('Admin non trouvé')
  }
  return true
}

Admin.countAdmins = async function () {
  return await this.count()
}

module.exports = Admin

