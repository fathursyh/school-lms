import { FlashEnum } from '#enums/flash_enum'
import Assignment from '#models/assignment'
import ClassStudent from '#models/class_student'
import Submission from '#models/submission'
import { submitAssignmentSchema } from '#validators/student_submission_validator'
import type { HttpContext } from '@adonisjs/core/http'
import { errors } from '@vinejs/vine'

export default class StudentSubmissionsController {
  async store({ auth, params, request, response, session }: HttpContext) {
    const studentId = auth.user!.id
    const enrollments = await ClassStudent.query().where('student_id', studentId).select('class_id')
    const classIds = enrollments.map((e) => e.classId)

    const assignment = await Assignment.query()
      .where('id', params.assignmentId)
      .whereHas('classSubject', (q) => q.whereIn('class_id', classIds.length > 0 ? classIds : ['']))
      .firstOrFail()

    const payload = await request.validateUsing(submitAssignmentSchema)

    if (!payload.fileUrl && !payload.notes) {
      throw new errors.E_VALIDATION_ERROR([
        {
          field: 'notes',
          message: 'Please provide either a file link or submission notes.',
          rule: 'required',
        },
      ])
    }

    const existing = await Submission.query()
      .where('assignment_id', assignment.id)
      .where('student_id', studentId)
      .first()

    if (existing) {
      if (existing.gradedAt) {
        session.flash(
          FlashEnum.ERROR,
          'This submission has already been graded and cannot be edited.'
        )
        return response.redirect().back()
      }

      existing.merge({
        fileUrl: payload.fileUrl || null,
        notes: payload.notes || null,
      })
      await existing.save()
      session.flash(FlashEnum.SUCCESS, 'Submission has been updated.')
      return response.redirect().back()
    }

    await Submission.create({
      assignmentId: assignment.id,
      studentId,
      fileUrl: payload.fileUrl || null,
      notes: payload.notes || null,
    })

    session.flash(FlashEnum.SUCCESS, 'Assignment has been submitted.')

    return response.redirect().back()
  }
}
