import type ClassSubject from '#models/class_subject'
import { BaseTransformer } from '@adonisjs/core/transformers'

export default class ClassSubjectTransformer extends BaseTransformer<ClassSubject> {
  toObject() {
    const schoolClass = this.resource.schoolClass
    const academicYear = schoolClass?.academicYear
    const subject = this.resource.subject
    const teacher = this.resource.teacher

    return {
      ...this.pick(this.resource, [
        'id',
        'classId',
        'subjectId',
        'teacherId',
        'createdAt',
        'updatedAt',
      ]),
      materialsCount: Number(this.resource.$extras.materials_count ?? 0),
      assignmentsCount: Number(this.resource.$extras.assignments_count ?? 0),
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
      subject: subject
        ? {
            id: subject.id,
            code: subject.code,
            name: subject.name,
          }
        : null,
      teacher: teacher
        ? {
            id: teacher.id,
            identifier: teacher.identifier,
            name: teacher.name,
          }
        : null,
    }
  }
}
