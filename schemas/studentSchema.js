// schemas/studentSchema.js
const { DataTypes } = require('sequelize')

const studentSchema = {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  nom: {
    type: DataTypes.STRING,
    allowNull: false,
    trim: true,
  },
  prenom: {
    type: DataTypes.STRING,
    allowNull: false,
    trim: true,
  },
  email: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
    trim: true,
    lowercase: true,
    validate: {
      isEmail: true,
    },
  },
  annee: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
}

const studentOptions = {
  tableName: 'students',
  timestamps: false,
}

module.exports = { studentSchema, studentOptions }

