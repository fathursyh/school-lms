import type SchoolClass from '#models/class'
import { BaseTransformer } from '@adonisjs/core/transformers'

export default class ClassTransformer extends BaseTransformer<SchoolClass> {
  toObject() {
    const academicYear = this.resource.academicYear
    const homeroomTeacher = this.resource.homeroomTeacher

    return {
      ...this.pick(this.resource, [
        'id',
        'name',
        'grade',
        'academicYearId',
        'homeroomTeacherId',
        'createdAt',
        'updatedAt',
      ]),
      studentsCount: Number(this.resource.$extras.students_count ?? 0),
      academicYear: academicYear
        ? {
            id: academicYear.id,
            year: academicYear.year,
            semester: academicYear.semester,
            isActive: academicYear.isActive,
          }
        : null,
      homeroomTeacher: homeroomTeacher
        ? {
            id: homeroomTeacher.id,
            name: homeroomTeacher.name,
          }
        : null,
    }
  }
}
