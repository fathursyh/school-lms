import AcademicYear from '#models/academic_year'
import Assignment from '#models/assignment'
import AttendanceRecord from '#models/attendance_record'
import AttendanceSession from '#models/attendance_session'
import ClassStudent from '#models/class_student'
import ClassSubject from '#models/class_subject'
import Material from '#models/material'
import Submission from '#models/submission'
import AcademicYearTransformer from '#transformers/academic_year_transformer'
import AssignmentTransformer from '#transformers/assignment_transformer'
import AttendanceRecordTransformer from '#transformers/attendance_record_transformer'
import AttendanceSessionTransformer from '#transformers/attendance_session_transformer'
import ClassSubjectTransformer from '#transformers/class_subject_transformer'
import MaterialTransformer from '#transformers/material_transformer'
import SubmissionTransformer from '#transformers/submission_transformer'
import type { HttpContext } from '@adonisjs/core/http'

export default class StudentClassesController {
  async index({ auth, inertia }: HttpContext) {
    const studentId = auth.user!.id
    const enrollments = await ClassStudent.query().where('student_id', studentId).select('class_id')
    const classIds = enrollments.map((e) => e.classId)

    const [classSubjects, academicYears] = await Promise.all([
      classIds.length > 0
        ? ClassSubject.query()
            .whereIn('class_id', classIds)
            .preload('subject')
            .preload('teacher')
            .preload('schoolClass', (cq) => cq.preload('academicYear'))
            .withCount('materials')
            .withCount('assignments')
            .orderBy('created_at', 'desc')
        : Promise.resolve([]),
      AcademicYear.query().orderBy('year', 'desc').orderBy('semester', 'asc'),
    ])

    return inertia.render('_protected/students/classes/index', {
      classSubjects: ClassSubjectTransformer.transform(classSubjects),
      academicYears: AcademicYearTransformer.transform(academicYears),
    })
  }

  async show({ auth, inertia, params, request }: HttpContext) {
    const studentId = auth.user!.id
    const qs = request.qs()
    const initialTab = typeof qs.tab === 'string' ? qs.tab : 'materials'

    const enrollments = await ClassStudent.query().where('student_id', studentId).select('class_id')
    const classIds = enrollments.map((e) => e.classId)

    const classSubject = await ClassSubject.query()
      .where('id', params.id)
      .whereIn('class_id', classIds.length > 0 ? classIds : [''])
      .preload('subject')
      .preload('teacher')
      .preload('schoolClass', (cq) => cq.preload('academicYear'))
      .firstOrFail()

    const [materials, assignments, submissions, attendanceSessions, attendanceRecords] =
      await Promise.all([
        Material.query().where('class_subject_id', classSubject.id).orderBy('created_at', 'desc'),
        Assignment.query().where('class_subject_id', classSubject.id).orderBy('created_at', 'desc'),
        Submission.query()
          .where('student_id', studentId)
          .whereHas('assignment', (aq) => aq.where('class_subject_id', classSubject.id)),
        AttendanceSession.query()
          .where('class_subject_id', classSubject.id)
          .orderBy('meeting_number', 'asc'),
        AttendanceRecord.query()
          .where('student_id', studentId)
          .whereHas('session', (sq) => sq.where('class_subject_id', classSubject.id)),
      ])

    return inertia.render('_protected/students/classes/show', {
      classSubject: ClassSubjectTransformer.transform(classSubject),
      materials: MaterialTransformer.transform(materials),
      assignments: AssignmentTransformer.transform(assignments),
      submissions: SubmissionTransformer.transform(submissions),
      attendanceSessions: AttendanceSessionTransformer.transform(attendanceSessions),
      attendanceRecords: AttendanceRecordTransformer.transform(attendanceRecords),
      initialTab,
    })
  }
}
