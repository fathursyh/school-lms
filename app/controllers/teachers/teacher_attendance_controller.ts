import { FlashEnum } from '#enums/flash_enum'
import AttendanceRecord from '#models/attendance_record'
import AttendanceSession from '#models/attendance_session'
import ClassSubject from '#models/class_subject'
import {
  createAttendanceSessionSchema,
  saveAttendanceRecordsSchema,
  updateAttendanceSessionSchema,
} from '#validators/teacher_attendance_validator'
import type { HttpContext } from '@adonisjs/core/http'
import db from '@adonisjs/lucid/services/db'
import { errors } from '@vinejs/vine'
import { DateTime } from 'luxon'

export default class TeacherAttendanceController {
  async store({ auth, params, request, response, session }: HttpContext) {
    const teacherId = auth.user!.id
    const classSubject = await ClassSubject.query()
      .where('id', params.classSubjectId)
      .where('teacher_id', teacherId)
      .firstOrFail()

    const payload = await request.validateUsing(createAttendanceSessionSchema)
    const date = this.parseDate(payload.date)
    const openAt = this.parseOptionalDateTime(payload.openAt, 'openAt')
    const closedAt = this.parseOptionalDateTime(payload.closedAt, 'closedAt')

    const existingActive = await AttendanceSession.query()
      .where('class_subject_id', classSubject.id)
      .where('meeting_number', payload.meetingNumber)
      .first()

    if (existingActive) {
      throw new errors.E_VALIDATION_ERROR([
        {
          field: 'meetingNumber',
          message: `Meeting #${payload.meetingNumber} already exists for this class.`,
          rule: 'unique',
        },
      ])
    }

    const trashed = await AttendanceSession.onlyTrashed()
      .where('class_subject_id', classSubject.id)
      .where('meeting_number', payload.meetingNumber)
      .first()

    if (trashed) {
      trashed.merge({
        title: payload.title || null,
        date,
        openAt,
        closedAt,
      })
      await trashed.restore()
      session.flash(FlashEnum.SUCCESS, 'Attendance session has been restored.')
      return response.redirect().back()
    }

    await AttendanceSession.create({
      classSubjectId: classSubject.id,
      meetingNumber: payload.meetingNumber,
      title: payload.title || null,
      date,
      openAt,
      closedAt,
    })

    session.flash(FlashEnum.SUCCESS, 'Attendance session has been created.')

    return response.redirect().back()
  }

  async update({ auth, params, request, response, session }: HttpContext) {
    const teacherId = auth.user!.id
    const classSubject = await ClassSubject.query()
      .where('id', params.classSubjectId)
      .where('teacher_id', teacherId)
      .firstOrFail()

    const attendanceSession = await AttendanceSession.query()
      .where('id', params.id)
      .where('class_subject_id', classSubject.id)
      .firstOrFail()

    const payload = await request.validateUsing(updateAttendanceSessionSchema)
    const date = this.parseDate(payload.date)
    const openAt = this.parseOptionalDateTime(payload.openAt, 'openAt')
    const closedAt = this.parseOptionalDateTime(payload.closedAt, 'closedAt')

    const duplicate = await AttendanceSession.query()
      .where('class_subject_id', classSubject.id)
      .where('meeting_number', payload.meetingNumber)
      .whereNot('id', attendanceSession.id)
      .first()

    if (duplicate) {
      throw new errors.E_VALIDATION_ERROR([
        {
          field: 'meetingNumber',
          message: `Meeting #${payload.meetingNumber} already exists for this class.`,
          rule: 'unique',
        },
      ])
    }

    attendanceSession.merge({
      meetingNumber: payload.meetingNumber,
      title: payload.title || null,
      date,
      openAt,
      closedAt,
    })
    await attendanceSession.save()

    session.flash(FlashEnum.SUCCESS, 'Attendance session has been updated.')

    return response.redirect().back()
  }

  async destroy({ auth, params, response, session }: HttpContext) {
    const teacherId = auth.user!.id
    const classSubject = await ClassSubject.query()
      .where('id', params.classSubjectId)
      .where('teacher_id', teacherId)
      .firstOrFail()

    const attendanceSession = await AttendanceSession.query()
      .where('id', params.id)
      .where('class_subject_id', classSubject.id)
      .firstOrFail()

    await attendanceSession.delete()

    session.flash(FlashEnum.SUCCESS, 'Attendance session has been deleted.')

    return response.redirect().back()
  }

  async saveRecords({ auth, params, request, response, session }: HttpContext) {
    const teacherId = auth.user!.id
    const classSubject = await ClassSubject.query()
      .where('id', params.classSubjectId)
      .where('teacher_id', teacherId)
      .preload('schoolClass', (cq) => cq.preload('students'))
      .firstOrFail()

    const attendanceSession = await AttendanceSession.query()
      .where('id', params.id)
      .where('class_subject_id', classSubject.id)
      .firstOrFail()

    const payload = await request.validateUsing(saveAttendanceRecordsSchema)
    const enrolledStudentIds = new Set(
      (classSubject.schoolClass?.students ?? []).map((student) => student.id)
    )

    const validRecords = payload.records.filter((r) => enrolledStudentIds.has(r.studentId))

    await db.transaction(async (trx) => {
      for (const item of validRecords) {
        const existing = await AttendanceRecord.query({ client: trx })
          .where('attendance_session_id', attendanceSession.id)
          .where('student_id', item.studentId)
          .first()

        if (existing) {
          existing.useTransaction(trx)
          existing.merge({
            status: item.status,
            notes: item.notes || null,
          })
          await existing.save()
        } else {
          await AttendanceRecord.create(
            {
              attendanceSessionId: attendanceSession.id,
              studentId: item.studentId,
              status: item.status,
              notes: item.notes || null,
            },
            { client: trx }
          )
        }
      }
    })

    session.flash(FlashEnum.SUCCESS, 'Attendance records have been saved.')

    return response.redirect().back()
  }

  private parseDate(raw: string): DateTime {
    const parsed = DateTime.fromISO(raw)
    if (!parsed.isValid) {
      throw new errors.E_VALIDATION_ERROR([
        {
          field: 'date',
          message: 'Please provide a valid date.',
          rule: 'date',
        },
      ])
    }
    return parsed
  }

  private parseOptionalDateTime(raw: string | null | undefined, field: string): DateTime | null {
    if (!raw) return null
    const parsed = DateTime.fromISO(raw)
    if (!parsed.isValid) {
      throw new errors.E_VALIDATION_ERROR([
        {
          field,
          message: 'Please provide a valid date and time.',
          rule: 'date',
        },
      ])
    }
    return parsed
  }
}
