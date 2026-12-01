import Assignment from '#models/assignment'
import SchoolClass from '#models/class'
import ClassSubject from '#models/class_subject'
import Material from '#models/material'
import Submission from '#models/submission'
import AssignmentTransformer from '#transformers/assignment_transformer'
import ClassSubjectTransformer from '#transformers/class_subject_transformer'
import ClassTransformer from '#transformers/class_transformer'
import SubmissionTransformer from '#transformers/submission_transformer'
import type { HttpContext } from '@adonisjs/core/http'

export default class TeachersGeneralController {
  async overview({ auth, inertia }: HttpContext) {
    const teacherId = auth.user!.id

    const [
      homeroomClasses,
      classSubjects,
      materialsCountRow,
      assignmentsCountRow,
      pendingSubmissionsCountRow,
      recentAssignments,
      pendingSubmissions,
    ] = await Promise.all([
      SchoolClass.query()
        .where('homeroom_teacher_id', teacherId)
        .preload('academicYear')
        .withCount('students')
        .orderBy('created_at', 'desc'),
      ClassSubject.query()
        .where('teacher_id', teacherId)
        .preload('subject')
        .preload('schoolClass', (q) => q.preload('academicYear'))
        .orderBy('created_at', 'desc'),
      Material.query()
        .whereHas('classSubject', (q) => q.where('teacher_id', teacherId))
        .count('* as total')
        .first(),
      Assignment.query()
        .whereHas('classSubject', (q) => q.where('teacher_id', teacherId))
        .count('* as total')
        .first(),
      Submission.query()
        .whereNull('graded_at')
        .whereHas('assignment', (aq) =>
          aq.whereHas('classSubject', (csq) => csq.where('teacher_id', teacherId))
        )
        .count('* as total')
        .first(),
      Assignment.query()
        .whereHas('classSubject', (q) => q.where('teacher_id', teacherId))
        .preload('classSubject', (csq) => {
          csq.preload('subject')
          csq.preload('schoolClass', (cq) => cq.preload('academicYear'))
        })
        .withCount('submissions')
        .orderBy('created_at', 'desc')
        .limit(5),
      Submission.query()
        .whereNull('graded_at')
        .whereHas('assignment', (aq) =>
          aq.whereHas('classSubject', (csq) => csq.where('teacher_id', teacherId))
        )
        .preload('student')
        .preload('assignment', (aq) => {
          aq.preload('classSubject', (csq) => {
            csq.preload('subject')
            csq.preload('schoolClass', (cq) => cq.preload('academicYear'))
          })
        })
        .orderBy('created_at', 'desc')
        .limit(5),
    ])

    return inertia.render('_protected/teachers/overview', {
      homeroomClasses: ClassTransformer.transform(homeroomClasses),
      classSubjects: ClassSubjectTransformer.transform(classSubjects),
      stats: {
        classSubjects: classSubjects.length,
        materials: Number(materialsCountRow?.$extras.total ?? 0),
        assignments: Number(assignmentsCountRow?.$extras.total ?? 0),
        pendingSubmissions: Number(pendingSubmissionsCountRow?.$extras.total ?? 0),
      },
      recentAssignments: AssignmentTransformer.transform(recentAssignments),
      pendingSubmissions: SubmissionTransformer.transform(pendingSubmissions),
    })
  }
}
