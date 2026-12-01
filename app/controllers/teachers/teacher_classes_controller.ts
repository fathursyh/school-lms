import AcademicYear from '#models/academic_year'
import Assignment from '#models/assignment'
import AttendanceSession from '#models/attendance_session'
import ClassSubject from '#models/class_subject'
import Material from '#models/material'
import Submission from '#models/submission'
import AcademicYearTransformer from '#transformers/academic_year_transformer'
import AssignmentTransformer from '#transformers/assignment_transformer'
import AttendanceSessionTransformer from '#transformers/attendance_session_transformer'
import ClassSubjectTransformer from '#transformers/class_subject_transformer'
import MaterialTransformer from '#transformers/material_transformer'
import SubmissionTransformer from '#transformers/submission_transformer'
import UserTransformer from '#transformers/user_transformer'
import type { HttpContext } from '@adonisjs/core/http'

export default class TeacherClassesController {
  async index({ auth, inertia }: HttpContext) {
    const teacherId = auth.user!.id

    const [classSubjects, academicYears, pendingRows] = await Promise.all([
      ClassSubject.query()
        .where('teacher_id', teacherId)
        .preload('subject')
        .preload('schoolClass', (cq) => {
          cq.preload('academicYear')
          cq.withCount('students')
        })
        .withCount('materials')
        .withCount('assignments')
        .orderBy('created_at', 'desc'),
      AcademicYear.query().orderBy('year', 'desc').orderBy('semester', 'asc'),
      Submission.query()
        .whereNull('graded_at')
        .whereHas('assignment', (aq) =>
          aq.whereHas('classSubject', (csq) => csq.where('teacher_id', teacherId))
        )
        .preload('assignment', (aq) => aq.select('id', 'class_subject_id')),
    ])

    const pendingCountsByClassSubject: Record<string, number> = {}
    for (const row of pendingRows) {
      const csId = row.assignment?.classSubjectId
      if (csId) {
        pendingCountsByClassSubject[csId] = (pendingCountsByClassSubject[csId] ?? 0) + 1
      }
    }

    const studentsCountByClassSubject: Record<string, number> = {}
    for (const cs of classSubjects) {
      studentsCountByClassSubject[cs.id] = Number(cs.schoolClass?.$extras.students_count ?? 0)
    }

    return inertia.render('_protected/teachers/classes/index', {
      classSubjects: ClassSubjectTransformer.transform(classSubjects),
      academicYears: AcademicYearTransformer.transform(academicYears),
      pendingCountsByClassSubject,
      studentsCountByClassSubject,
    })
  }

  async show({ auth, inertia, params, request }: HttpContext) {
    const teacherId = auth.user!.id
    const qs = request.qs()
    const initialTab = typeof qs.tab === 'string' ? qs.tab : 'materials'
    const initialAssignmentId = typeof qs.assignmentId === 'string' ? qs.assignmentId : null

    const classSubject = await ClassSubject.query()
      .where('id', params.id)
      .where('teacher_id', teacherId)
      .preload('subject')
      .preload('schoolClass', (cq) => {
        cq.preload('academicYear')
        cq.preload('students', (sq) => sq.orderBy('name', 'asc'))
      })
      .firstOrFail()

    const [materials, assignments, submissions, attendanceSessions] = await Promise.all([
      Material.query().where('class_subject_id', classSubject.id).orderBy('created_at', 'desc'),
      Assignment.query()
        .where('class_subject_id', classSubject.id)
        .withCount('submissions')
        .orderBy('created_at', 'desc'),
      Submission.query()
        .whereHas('assignment', (aq) => aq.where('class_subject_id', classSubject.id))
        .preload('student')
        .preload('assignment')
        .orderBy('created_at', 'desc'),
      AttendanceSession.query()
        .where('class_subject_id', classSubject.id)
        .preload('records')
        .orderBy('meeting_number', 'asc'),
    ])

    return inertia.render('_protected/teachers/classes/show', {
      classSubject: ClassSubjectTransformer.transform(classSubject),
      students: UserTransformer.transform(classSubject.schoolClass?.students ?? []),
      materials: MaterialTransformer.transform(materials),
      assignments: AssignmentTransformer.transform(assignments),
      submissions: SubmissionTransformer.transform(submissions),
      attendanceSessions: AttendanceSessionTransformer.transform(attendanceSessions),
      initialTab,
      initialAssignmentId,
    })
  }
}
