import type AttendanceSession from '#models/attendance_session'
import type ClassSubject from '#models/class_subject'
import { BaseTransformer } from '@adonisjs/core/transformers'

function serializeClassSubject(classSubject?: ClassSubject | null) {
  if (!classSubject) return null

  const schoolClass = classSubject.schoolClass
  const academicYear = schoolClass?.academicYear
  const subject = classSubject.subject

  return {
    id: classSubject.id,
    classId: classSubject.classId,
    subjectId: classSubject.subjectId,
    schoolClass: schoolClass
      ? {
          id: schoolClass.id,
          name: schoolClass.name,
          grade: schoolClass.grade,
          academicYear: academicYear
            ? {
                id: academicYear.id,
                year: academicYear.year,
                semester: academicYear.semester,
                isActive: academicYear.isActive,
              }
            : null,
        }
      : null,
    subject: subject
      ? {
          id: subject.id,
          code: subject.code,
          name: subject.name,
        }
      : null,
  }
}

export default class AttendanceSessionTransformer extends BaseTransformer<AttendanceSession> {
  toObject() {
    const records = this.resource.records
    return {
      ...this.pick(this.resource, [
        'id',
        'classSubjectId',
        'meetingNumber',
        'title',
        'date',
        'openAt',
        'closedAt',
        'createdAt',
        'updatedAt',
      ]),
      recordsCount: Number(this.resource.$extras.records_count ?? records?.length ?? 0),
      classSubject: serializeClassSubject(this.resource.classSubject),
      records: records
        ? records.map((record) => ({
            id: record.id,
            attendanceSessionId: record.attendanceSessionId,
            studentId: record.studentId,
            status: record.status,
            notes: record.notes,
          }))
        : [],
    }
  }
}
