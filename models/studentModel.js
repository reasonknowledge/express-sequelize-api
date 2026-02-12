// models/studentModel.js
const { sequelize } = require('../config/database')
const { studentSchema, studentOptions } = require('../schemas/studentSchema')

const Student = sequelize.define('Student', studentSchema, studentOptions)

Student.getallstudents = async function () {
  return await this.findAll()
}

Student.getstudentbyid = async function (id) {
  const student = await this.findByPk(id)
  if (!student) {
    throw new Error('Étudiant non trouvé')
  }
  return student
}

Student.createstudent = async function (studentData) {
  try {
    const newStudent = await this.create(studentData)
    return newStudent.id
  } catch (error) {
    if (error.name === 'SequelizeUniqueConstraintError') {
      throw new Error('Cet email est déjà utilisé pour un autre étudiant.')
    }
    throw error
  }
}

Student.updatestudent = async function (id, studentData) {
  const student = await this.findByPk(id)
  if (!student) {
    throw new Error('Étudiant non trouvé.')
  }
  const result = await student.update(studentData)
  return result
}

Student.deletestudent = async function (id) {
  const result = await this.destroy({ where: { id } })
  if (result === 0) {
    throw new Error('Étudiant non trouvé')
  }
  return true
}

module.exports = Student

