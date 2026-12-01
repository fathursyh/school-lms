import type Assignment from '#models/assignment'
import type ClassSubject from '#models/class_subject'
import { BaseTransformer } from '@adonisjs/core/transformers'

function serializeClassSubject(classSubject?: ClassSubject | null) {
  if (!classSubject) return null

  const schoolClass = classSubject.schoolClass
  const academicYear = schoolClass?.academicYear
  const subject = classSubject.subject

  return {
    id: classSubject.id,
    classId: classSubject.classId,
    subjectId: classSubject.subjectId,
    teacherId: classSubject.teacherId,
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
  }
}

export default class AssignmentTransformer extends BaseTransformer<Assignment> {
  toObject() {
    return {
      ...this.pick(this.resource, [
        'id',
        'classSubjectId',
        'title',
        'instructions',
        'passingScore',
        'dueAt',
        'createdAt',
        'updatedAt',
      ]),
      submissionsCount: Number(this.resource.$extras.submissions_count ?? 0),
      classSubject: serializeClassSubject(this.resource.classSubject),
    }
  }
}
