import AcademicYear from '#models/academic_year'
import Assignment from '#models/assignment'
import AttendanceRecord from '#models/attendance_record'
import AttendanceSession from '#models/attendance_session'
import SchoolClass from '#models/class'
import ClassStudent from '#models/class_student'
import ClassSubject from '#models/class_subject'
import Submission from '#models/submission'
import AcademicYearTransformer from '#transformers/academic_year_transformer'
import ClassTransformer from '#transformers/class_transformer'
import type { HttpContext } from '@adonisjs/core/http'

function formatAcademicYearLabel(year: AcademicYear) {
  return `${year.year} - ${year.semester === 'ODD' ? 'Odd' : 'Even'}`
}

export default class AdminReportsController {
  async index({ inertia }: HttpContext) {
    const [
      academicYears,
      classes,
      enrollments,
      classSubjects,
      assignments,
      submissions,
      attendanceSessions,
      attendanceRecords,
    ] = await Promise.all([
      AcademicYear.query().orderBy('year', 'desc').orderBy('semester', 'asc'),
      SchoolClass.query()
        .preload('academicYear')
        .preload('homeroomTeacher')
        .orderBy('grade', 'asc')
        .orderBy('name', 'asc'),
      ClassStudent.query()
        .preload('student')
        .preload('schoolClass', (q) => q.preload('academicYear')),
      ClassSubject.query()
        .preload('subject')
        .preload('teacher')
        .preload('schoolClass', (q) => q.preload('academicYear')),
      Assignment.query().select('id', 'class_subject_id'),
      Submission.query().select('id', 'assignment_id', 'student_id', 'score', 'graded_at'),
      AttendanceSession.query().select('id', 'class_subject_id'),
      AttendanceRecord.query().select('id', 'attendance_session_id', 'student_id', 'status'),
    ])

    // Lookup maps
    const classSubjectById = new Map(classSubjects.map((cs) => [cs.id, cs]))
    const assignmentToClassSubjectId = new Map(assignments.map((a) => [a.id, a.classSubjectId]))
    const sessionToClassSubjectId = new Map(attendanceSessions.map((s) => [s.id, s.classSubjectId]))

    // Aggregate per (studentId, classId)
    type StudentAgg = {
      submissionsCount: number
      gradedCount: number
      scoreSum: number
      present: number
      sick: number
      permit: number
      absent: number
    }
    const studentAggMap = new Map<string, StudentAgg>()
    const getStudentAgg = (studentId: string, classId: string) => {
      const key = `${studentId}:${classId}`
      let agg = studentAggMap.get(key)
      if (!agg) {
        agg = {
          submissionsCount: 0,
          gradedCount: 0,
          scoreSum: 0,
          present: 0,
          sick: 0,
          permit: 0,
          absent: 0,
        }
        studentAggMap.set(key, agg)
      }
      return agg
    }

    // Aggregate per classSubjectId
    type SubjectAgg = {
      assignmentsCount: number
      submissionsCount: number
      gradedCount: number
      scoreSum: number
      sessionsCount: number
      present: number
      attendanceTotal: number
    }
    const subjectAggMap = new Map<string, SubjectAgg>()
    const getSubjectAgg = (classSubjectId: string) => {
      let agg = subjectAggMap.get(classSubjectId)
      if (!agg) {
        agg = {
          assignmentsCount: 0,
          submissionsCount: 0,
          gradedCount: 0,
          scoreSum: 0,
          sessionsCount: 0,
          present: 0,
          attendanceTotal: 0,
        }
        subjectAggMap.set(classSubjectId, agg)
      }
      return agg
    }

    for (const assignment of assignments) {
      getSubjectAgg(assignment.classSubjectId).assignmentsCount += 1
    }

    for (const session of attendanceSessions) {
      getSubjectAgg(session.classSubjectId).sessionsCount += 1
    }

    for (const submission of submissions) {
      const csId = assignmentToClassSubjectId.get(submission.assignmentId)
      if (!csId) continue
      const cs = classSubjectById.get(csId)
      if (!cs) continue

      const sAgg = getStudentAgg(submission.studentId, cs.classId)
      sAgg.submissionsCount += 1
      const subAgg = getSubjectAgg(csId)
      subAgg.submissionsCount += 1

      if (submission.gradedAt !== null && submission.score !== null) {
        const numericScore = Number(submission.score)
        sAgg.gradedCount += 1
        sAgg.scoreSum += numericScore
        subAgg.gradedCount += 1
        subAgg.scoreSum += numericScore
      }
    }

    for (const record of attendanceRecords) {
      const csId = sessionToClassSubjectId.get(record.attendanceSessionId)
      if (!csId) continue
      const cs = classSubjectById.get(csId)
      if (!cs) continue

      const sAgg = getStudentAgg(record.studentId, cs.classId)
      const subAgg = getSubjectAgg(csId)
      subAgg.attendanceTotal += 1

      if (record.status === 'PRESENT') {
        sAgg.present += 1
        subAgg.present += 1
      } else if (record.status === 'SICK') {
        sAgg.sick += 1
      } else if (record.status === 'PERMIT') {
        sAgg.permit += 1
      } else if (record.status === 'ABSENT') {
        sAgg.absent += 1
      }
    }

    const studentReports = enrollments
      .filter((e) => e.student && e.schoolClass)
      .map((e) => {
        const agg = studentAggMap.get(`${e.studentId}:${e.classId}`)
        const attendanceTotal = agg ? agg.present + agg.sick + agg.permit + agg.absent : 0
        const averageScore =
          agg && agg.gradedCount > 0 ? Math.round((agg.scoreSum / agg.gradedCount) * 10) / 10 : null
        const attendanceRate =
          agg && attendanceTotal > 0 ? Math.round((agg.present / attendanceTotal) * 100) : null

        return {
          id: e.id,
          studentId: e.studentId,
          studentIdentifier: e.student.identifier,
          studentName: e.student.name,
          studentEmail: e.student.email,
          classId: e.classId,
          className: e.schoolClass.name,
          grade: e.schoolClass.grade,
          academicYearId: e.schoolClass.academicYearId,
          academicYearLabel: e.schoolClass.academicYear
            ? formatAcademicYearLabel(e.schoolClass.academicYear)
            : '-',
          submissionsCount: agg?.submissionsCount ?? 0,
          gradedCount: agg?.gradedCount ?? 0,
          averageScore,
          attendancePresent: agg?.present ?? 0,
          attendanceSick: agg?.sick ?? 0,
          attendancePermit: agg?.permit ?? 0,
          attendanceAbsent: agg?.absent ?? 0,
          attendanceTotal,
          attendanceRate,
        }
      })

    const subjectReports = classSubjects
      .filter((cs) => cs.schoolClass && cs.subject)
      .map((cs) => {
        const agg = subjectAggMap.get(cs.id)
        const averageScore =
          agg && agg.gradedCount > 0 ? Math.round((agg.scoreSum / agg.gradedCount) * 10) / 10 : null
        const attendanceRate =
          agg && agg.attendanceTotal > 0
            ? Math.round((agg.present / agg.attendanceTotal) * 100)
            : null

        return {
          id: cs.id,
          classId: cs.classId,
          className: cs.schoolClass.name,
          grade: cs.schoolClass.grade,
          academicYearId: cs.schoolClass.academicYearId,
          academicYearLabel: cs.schoolClass.academicYear
            ? formatAcademicYearLabel(cs.schoolClass.academicYear)
            : '-',
          subjectCode: cs.subject.code,
          subjectName: cs.subject.name,
          teacherName: cs.teacher?.name ?? '-',
          assignmentsCount: agg?.assignmentsCount ?? 0,
          submissionsCount: agg?.submissionsCount ?? 0,
          gradedCount: agg?.gradedCount ?? 0,
          averageScore,
          sessionsCount: agg?.sessionsCount ?? 0,
          attendanceRate,
        }
      })

    return inertia.render('_protected/administrators/reports/index', {
      academicYears: AcademicYearTransformer.transform(academicYears),
      classes: ClassTransformer.transform(classes),
      studentReports,
      subjectReports,
    })
  }
}
