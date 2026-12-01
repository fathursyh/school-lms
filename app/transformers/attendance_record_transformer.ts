import type AttendanceRecord from '#models/attendance_record'
import { BaseTransformer } from '@adonisjs/core/transformers'

export default class AttendanceRecordTransformer extends BaseTransformer<AttendanceRecord> {
  toObject() {
    const student = this.resource.student
    const session = this.resource.session
    const classSubject = session?.classSubject
    const schoolClass = classSubject?.schoolClass
    const subject = classSubject?.subject

    return {
      ...this.pick(this.resource, [
        'id',
        'attendanceSessionId',
        'studentId',
        'status',
        'notes',
        'createdAt',
        'updatedAt',
      ]),
      student: student
        ? {
            id: student.id,
            identifier: student.identifier,
            name: student.name,
          }
        : null,
      session: session
        ? {
            id: session.id,
            classSubjectId: session.classSubjectId,
            meetingNumber: session.meetingNumber,
            title: session.title,
            date: session.date,
            openAt: session.openAt,
            closedAt: session.closedAt,
            classSubject: classSubject
              ? {
                  id: classSubject.id,
                  schoolClass: schoolClass
                    ? {
                        id: schoolClass.id,
                        name: schoolClass.name,
                        grade: schoolClass.grade,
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
              : null,
          }
        : null,
    }
  }
}
