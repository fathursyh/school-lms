import vine from '@vinejs/vine'

const attendanceSessionFields = {
  meetingNumber: vine.number().min(1).max(100),
  title: vine.string().trim().maxLength(255).optional().nullable(),
  date: vine.string().trim().minLength(1),
  openAt: vine.string().trim().optional().nullable(),
  closedAt: vine.string().trim().optional().nullable(),
}

export const createAttendanceSessionSchema = vine.create(attendanceSessionFields)

export const updateAttendanceSessionSchema = vine.create(attendanceSessionFields)

export const saveAttendanceRecordsSchema = vine.create({
  records: vine.array(
    vine.object({
      studentId: vine.string().trim().minLength(1),
      status: vine.enum(['PRESENT', 'SICK', 'PERMIT', 'ABSENT']),
      notes: vine.string().trim().maxLength(500).optional().nullable(),
    })
  ),
})
