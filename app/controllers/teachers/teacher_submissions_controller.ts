import { FlashEnum } from '#enums/flash_enum'
import Assignment from '#models/assignment'
import ClassSubject from '#models/class_subject'
import Submission from '#models/submission'
import AssignmentTransformer from '#transformers/assignment_transformer'
import ClassSubjectTransformer from '#transformers/class_subject_transformer'
import SubmissionTransformer from '#transformers/submission_transformer'
import { gradeSubmissionSchema } from '#validators/teacher_submission_validator'
import type { HttpContext } from '@adonisjs/core/http'
import { DateTime } from 'luxon'

export default class TeacherSubmissionsController {
  async index({ auth, inertia, request }: HttpContext) {
    const teacherId = auth.user!.id
    const initialAssignmentId = request.qs().assignmentId ?? null

    const [submissions, assignments, classSubjects] = await Promise.all([
      Submission.query()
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
        .orderBy('created_at', 'desc'),
      Assignment.query()
        .whereHas('classSubject', (q) => q.where('teacher_id', teacherId))
        .preload('classSubject', (csq) => {
          csq.preload('subject')
          csq.preload('schoolClass', (cq) => cq.preload('academicYear'))
        })
        .orderBy('created_at', 'desc'),
      ClassSubject.query()
        .where('teacher_id', teacherId)
        .preload('subject')
        .preload('schoolClass', (cq) => cq.preload('academicYear'))
        .orderBy('created_at', 'desc'),
    ])

    return inertia.render('_protected/teachers/submissions/index', {
      submissions: SubmissionTransformer.transform(submissions),
      assignments: AssignmentTransformer.transform(assignments),
      classSubjects: ClassSubjectTransformer.transform(classSubjects),
      initialAssignmentId,
    })
  }

  async grade({ auth, params, request, response, session }: HttpContext) {
    const teacherId = auth.user!.id
    const submission = await Submission.query()
      .where('id', params.id)
      .whereHas('assignment', (aq) =>
        aq.whereHas('classSubject', (csq) => csq.where('teacher_id', teacherId))
      )
      .firstOrFail()

    const payload = await request.validateUsing(gradeSubmissionSchema)

    submission.merge({
      score: payload.score.toFixed(2),
      feedback: payload.feedback || null,
      gradedAt: DateTime.now(),
    })
    await submission.save()

    session.flash(FlashEnum.SUCCESS, 'Submission has been graded.')

    return response.redirect().back()
  }
}
