import type ClassStudent from '#models/class_student'
import { BaseTransformer } from '@adonisjs/core/transformers'

export default class ClassStudentTransformer extends BaseTransformer<ClassStudent> {
  toObject() {
    const student = this.resource.student
    const schoolClass = this.resource.schoolClass
    const academicYear = schoolClass?.academicYear

    return {
      ...this.pick(this.resource, ['id', 'classId', 'studentId', 'createdAt', 'updatedAt']),
      student: student
        ? {
            id: student.id,
            identifier: student.identifier,
            name: student.name,
            email: student.email,
          }
        : null,
      schoolClass: schoolClass
        ? {
            id: schoolClass.id,
            name: schoolClass.name,
            grade: schoolClass.grade,
            academicYearId: schoolClass.academicYearId,
            academicYear: academicYear
              ? {
                  id: academicYear.id,
                  year: academicYear.year,
                  semester: academicYear.semester,
                  isActive: academicYear.isActive,
                }
              : null,
          }
        : null,
    }
  }
}
