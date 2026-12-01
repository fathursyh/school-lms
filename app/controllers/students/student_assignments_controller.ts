import Assignment from '#models/assignment'
import ClassStudent from '#models/class_student'
import ClassSubject from '#models/class_subject'
import Submission from '#models/submission'
import AssignmentTransformer from '#transformers/assignment_transformer'
import ClassSubjectTransformer from '#transformers/class_subject_transformer'
import SubmissionTransformer from '#transformers/submission_transformer'
import type { HttpContext } from '@adonisjs/core/http'

export default class StudentAssignmentsController {
  async index({ auth, inertia }: HttpContext) {
    const studentId = auth.user!.id
    const enrollments = await ClassStudent.query().where('student_id', studentId).select('class_id')
    const classIds = enrollments.map((e) => e.classId)

    if (classIds.length === 0) {
      return inertia.render('_protected/students/assignments/index', {
        assignments: [],
        submissions: [],
        classSubjects: [],
      })
    }

    const [assignments, submissions, classSubjects] = await Promise.all([
      Assignment.query()
        .whereHas('classSubject', (q) => q.whereIn('class_id', classIds))
        .preload('classSubject', (csq) => {
          csq.preload('subject')
          csq.preload('schoolClass', (cq) => cq.preload('academicYear'))
        })
        .orderBy('created_at', 'desc'),
      Submission.query().where('student_id', studentId),
      ClassSubject.query()
        .whereIn('class_id', classIds)
        .preload('subject')
        .preload('schoolClass', (cq) => cq.preload('academicYear'))
        .orderBy('created_at', 'desc'),
    ])

    return inertia.render('_protected/students/assignments/index', {
      assignments: AssignmentTransformer.transform(assignments),
      submissions: SubmissionTransformer.transform(submissions),
      classSubjects: ClassSubjectTransformer.transform(classSubjects),
    })
  }
}
