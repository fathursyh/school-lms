import { FlashEnum } from '#enums/flash_enum'
import Assignment from '#models/assignment'
import ClassSubject from '#models/class_subject'
import {
  createAssignmentSchema,
  updateAssignmentSchema,
} from '#validators/teacher_assignment_validator'
import type { HttpContext } from '@adonisjs/core/http'
import { errors } from '@vinejs/vine'
import { DateTime } from 'luxon'

export default class TeacherAssignmentsController {
  async store({ auth, params, request, response, session }: HttpContext) {
    const teacherId = auth.user!.id
    const classSubject = await ClassSubject.query()
      .where('id', params.classSubjectId)
      .where('teacher_id', teacherId)
      .firstOrFail()

    const payload = await request.validateUsing(createAssignmentSchema)
    const dueAt = this.parseDueAt(payload.dueAt)

    await Assignment.create({
      classSubjectId: classSubject.id,
      title: payload.title,
      instructions: payload.instructions || null,
      passingScore: payload.passingScore,
      dueAt,
    })

    session.flash(FlashEnum.SUCCESS, 'Assignment has been successfully created.')

    return response.redirect().back()
  }

  async update({ auth, params, request, response, session }: HttpContext) {
    const teacherId = auth.user!.id
    const classSubject = await ClassSubject.query()
      .where('id', params.classSubjectId)
      .where('teacher_id', teacherId)
      .firstOrFail()

    const assignment = await Assignment.query()
      .where('id', params.id)
      .where('class_subject_id', classSubject.id)
      .firstOrFail()

    const payload = await request.validateUsing(updateAssignmentSchema)
    const dueAt = this.parseDueAt(payload.dueAt)

    assignment.merge({
      title: payload.title,
      instructions: payload.instructions || null,
      passingScore: payload.passingScore,
      dueAt,
    })
    await assignment.save()

    session.flash(FlashEnum.SUCCESS, 'Assignment has been successfully updated.')

    return response.redirect().back()
  }

  async destroy({ auth, params, response, session }: HttpContext) {
    const teacherId = auth.user!.id
    const classSubject = await ClassSubject.query()
      .where('id', params.classSubjectId)
      .where('teacher_id', teacherId)
      .firstOrFail()

    const assignment = await Assignment.query()
      .where('id', params.id)
      .where('class_subject_id', classSubject.id)
      .firstOrFail()

    await assignment.delete()

    session.flash(FlashEnum.SUCCESS, 'Assignment has been successfully deleted.')

    return response.redirect().back()
  }

  private parseDueAt(raw?: string | null): DateTime | null {
    if (!raw) return null
    const parsed = DateTime.fromISO(raw)
    if (!parsed.isValid) {
      throw new errors.E_VALIDATION_ERROR([
        {
          field: 'dueAt',
          message: 'Please provide a valid due date and time.',
          rule: 'date',
        },
      ])
    }
    return parsed
  }
}
