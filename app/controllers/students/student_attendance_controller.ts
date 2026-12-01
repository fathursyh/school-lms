import { FlashEnum } from '#enums/flash_enum'
import AttendanceRecord from '#models/attendance_record'
import AttendanceSession from '#models/attendance_session'
import ClassStudent from '#models/class_student'
import ClassSubject from '#models/class_subject'
import AttendanceRecordTransformer from '#transformers/attendance_record_transformer'
import AttendanceSessionTransformer from '#transformers/attendance_session_transformer'
import ClassSubjectTransformer from '#transformers/class_subject_transformer'
import type { HttpContext } from '@adonisjs/core/http'
import { DateTime } from 'luxon'

export default class StudentAttendanceController {
  async index({ auth, inertia }: HttpContext) {
    const studentId = auth.user!.id
    const enrollments = await ClassStudent.query().where('student_id', studentId).select('class_id')
    const classIds = enrollments.map((e) => e.classId)

    if (classIds.length === 0) {
      return inertia.render('_protected/students/attendance/index', {
        sessions: [],
        records: [],
        classSubjects: [],
      })
    }

    const [sessions, records, classSubjects] = await Promise.all([
      AttendanceSession.query()
        .whereHas('classSubject', (q) => q.whereIn('class_id', classIds))
        .preload('classSubject', (csq) => {
          csq.preload('subject')
          csq.preload('schoolClass', (cq) => cq.preload('academicYear'))
        })
        .orderBy('date', 'desc')
        .orderBy('meeting_number', 'desc'),
      AttendanceRecord.query().where('student_id', studentId),
      ClassSubject.query()
        .whereIn('class_id', classIds)
        .preload('subject')
        .preload('schoolClass', (cq) => cq.preload('academicYear'))
        .orderBy('created_at', 'desc'),
    ])

    return inertia.render('_protected/students/attendance/index', {
      sessions: AttendanceSessionTransformer.transform(sessions),
      records: AttendanceRecordTransformer.transform(records),
      classSubjects: ClassSubjectTransformer.transform(classSubjects),
    })
  }

  async checkIn({ auth, params, response, session }: HttpContext) {
    const studentId = auth.user!.id
    const enrollments = await ClassStudent.query().where('student_id', studentId).select('class_id')
    const classIds = enrollments.map((e) => e.classId)

    const attendanceSession = await AttendanceSession.query()
      .where('id', params.sessionId)
      .whereHas('classSubject', (q) => q.whereIn('class_id', classIds.length > 0 ? classIds : ['']))
      .firstOrFail()

    const now = DateTime.now()
    if (
      !attendanceSession.openAt ||
      now < attendanceSession.openAt ||
      (attendanceSession.closedAt && now > attendanceSession.closedAt)
    ) {
      session.flash(FlashEnum.ERROR, 'Self check-in is not currently open for this session.')
      return response.redirect().back()
    }

    const existing = await AttendanceRecord.query()
      .where('attendance_session_id', attendanceSession.id)
      .where('student_id', studentId)
      .first()

    if (existing) {
      session.flash(FlashEnum.ERROR, 'Your attendance has already been recorded for this session.')
      return response.redirect().back()
    }

    await AttendanceRecord.create({
      attendanceSessionId: attendanceSession.id,
      studentId,
      status: 'PRESENT',
      notes: 'Self check-in',
    })

    session.flash(FlashEnum.SUCCESS, 'Checked in successfully.')

    return response.redirect().back()
  }
}
