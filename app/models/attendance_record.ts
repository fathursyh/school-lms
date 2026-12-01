import { AttendanceRecordSchema } from '#database/schema'
import AttendanceSession from '#models/attendance_session'
import User from '#models/user'
import { beforeCreate, belongsTo } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import { ulid } from 'ulid'

export type AttendanceStatus = 'PRESENT' | 'SICK' | 'PERMIT' | 'ABSENT'

export default class AttendanceRecord extends AttendanceRecordSchema {
  static table = 'attendance_records'
  static selfAssignPrimaryKey = true

  @belongsTo(() => AttendanceSession, { foreignKey: 'attendanceSessionId' })
  declare session: BelongsTo<typeof AttendanceSession>

  @belongsTo(() => User, { foreignKey: 'studentId' })
  declare student: BelongsTo<typeof User>

  @beforeCreate()
  static assignUlid(model: AttendanceRecord) {
    if (!model.id) {
      model.id = ulid()
    }
  }
}
