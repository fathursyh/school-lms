import type ClassSubject from '#models/class_subject'
import type Submission from '#models/submission'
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
    schoolClass: schoolClass
      ? {
          id: schoolClass.id,
          name: schoolClass.name,
          grade: schoolClass.grade,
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

export default class SubmissionTransformer extends BaseTransformer<Submission> {
  toObject() {
    const student = this.resource.student
    const assignment = this.resource.assignment

    return {
      ...this.pick(this.resource, [
        'id',
        'assignmentId',
        'studentId',
        'fileUrl',
        'notes',
        'score',
        'feedback',
        'gradedAt',
        'createdAt',
        'updatedAt',
      ]),
      student: student
        ? {
            id: student.id,
            identifier: student.identifier,
            name: student.name,
            email: student.email,
          }
        : null,
      assignment: assignment
        ? {
            id: assignment.id,
            title: assignment.title,
            passingScore: assignment.passingScore,
            dueAt: assignment.dueAt,
            classSubjectId: assignment.classSubjectId,
            classSubject: serializeClassSubject(assignment.classSubject),
          }
        : null,
    }
  }
}
