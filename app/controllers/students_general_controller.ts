import Assignment from '#models/assignment'
import AttendanceRecord from '#models/attendance_record'
import ClassStudent from '#models/class_student'
import ClassSubject from '#models/class_subject'
import Submission from '#models/submission'
import AssignmentTransformer from '#transformers/assignment_transformer'
import ClassSubjectTransformer from '#transformers/class_subject_transformer'
import SubmissionTransformer from '#transformers/submission_transformer'
import type { HttpContext } from '@adonisjs/core/http'

export default class StudentsGeneralController {
  async overview({ auth, inertia }: HttpContext) {
    const studentId = auth.user!.id

    const enrollments = await ClassStudent.query().where('student_id', studentId).select('class_id')
    const classIds = enrollments.map((e) => e.classId)

    if (classIds.length === 0) {
      return inertia.render('_protected/students/overview', {
        classSubjects: [],
        stats: {
          subjects: 0,
          pendingAssignments: 0,
          gradedSubmissions: 0,
          attendancePresent: 0,
          attendanceTotal: 0,
        },
        upcomingAssignments: [],
        recentGrades: [],
      })
    }

    const [classSubjects, assignments, submissions, attendanceRecords] = await Promise.all([
      ClassSubject.query()
        .whereIn('class_id', classIds)
        .preload('subject')
        .preload('teacher')
        .preload('schoolClass', (cq) => cq.preload('academicYear'))
        .withCount('materials')
        .withCount('assignments')
        .orderBy('created_at', 'desc'),
      Assignment.query()
        .whereHas('classSubject', (q) => q.whereIn('class_id', classIds))
        .preload('classSubject', (csq) => {
          csq.preload('subject')
          csq.preload('schoolClass', (cq) => cq.preload('academicYear'))
        })
        .orderBy('due_at', 'asc'),
      Submission.query()
        .where('student_id', studentId)
        .preload('assignment', (aq) => {
          aq.preload('classSubject', (csq) => {
            csq.preload('subject')
            csq.preload('schoolClass')
          })
        })
        .orderBy('graded_at', 'desc'),
      AttendanceRecord.query().where('student_id', studentId),
    ])

    const submittedAssignmentIds = new Set(submissions.map((s) => s.assignmentId))
    const pendingAssignments = assignments.filter((a) => !submittedAssignmentIds.has(a.id))
    const gradedSubmissions = submissions.filter((s) => s.gradedAt !== null)
    const attendancePresent = attendanceRecords.filter((r) => r.status === 'PRESENT').length

    return inertia.render('_protected/students/overview', {
      classSubjects: ClassSubjectTransformer.transform(classSubjects),
      stats: {
        subjects: classSubjects.length,
        pendingAssignments: pendingAssignments.length,
        gradedSubmissions: gradedSubmissions.length,
        attendancePresent,
        attendanceTotal: attendanceRecords.length,
      },
      upcomingAssignments: AssignmentTransformer.transform(pendingAssignments.slice(0, 5)),
      recentGrades: SubmissionTransformer.transform(gradedSubmissions.slice(0, 5)),
    })
  }
}
