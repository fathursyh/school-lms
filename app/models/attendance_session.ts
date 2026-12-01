import { AttendanceSessionSchema } from '#database/schema'
import AttendanceRecord from '#models/attendance_record'
import ClassSubject from '#models/class_subject'
import { compose } from '@adonisjs/core/helpers'
import { beforeCreate, belongsTo, hasMany } from '@adonisjs/lucid/orm'
import type { BelongsTo, HasMany } from '@adonisjs/lucid/types/relations'
import { SoftDeletes } from '@codenameryuu/adonis-lucid-soft-deletes'
import { ulid } from 'ulid'

export default class AttendanceSession extends compose(AttendanceSessionSchema, SoftDeletes) {
  static table = 'attendance_sessions'
  static selfAssignPrimaryKey = true

  @belongsTo(() => ClassSubject, { foreignKey: 'classSubjectId' })
  declare classSubject: BelongsTo<typeof ClassSubject>

  @hasMany(() => AttendanceRecord, { foreignKey: 'attendanceSessionId' })
  declare records: HasMany<typeof AttendanceRecord>

  @beforeCreate()
  static assignUlid(model: AttendanceSession) {
    if (!model.id) {
      model.id = ulid()
    }
  }
}
