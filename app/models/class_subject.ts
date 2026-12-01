import { ClassSubjectSchema } from '#database/schema'
import Assignment from '#models/assignment'
import AttendanceSession from '#models/attendance_session'
import SchoolClass from '#models/class'
import Material from '#models/material'
import Subject from '#models/subject'
import User from '#models/user'
import { compose } from '@adonisjs/core/helpers'
import { beforeCreate, belongsTo, hasMany } from '@adonisjs/lucid/orm'
import type { BelongsTo, HasMany } from '@adonisjs/lucid/types/relations'
import { SoftDeletes } from '@codenameryuu/adonis-lucid-soft-deletes'
import { ulid } from 'ulid'

export default class ClassSubject extends compose(ClassSubjectSchema, SoftDeletes) {
  static table = 'class_subjects'
  static selfAssignPrimaryKey = true

  @belongsTo(() => SchoolClass, { foreignKey: 'classId' })
  declare schoolClass: BelongsTo<typeof SchoolClass>

  @belongsTo(() => Subject, { foreignKey: 'subjectId' })
  declare subject: BelongsTo<typeof Subject>

  @belongsTo(() => User, { foreignKey: 'teacherId' })
  declare teacher: BelongsTo<typeof User>

  @hasMany(() => Material, { foreignKey: 'classSubjectId' })
  declare materials: HasMany<typeof Material>

  @hasMany(() => Assignment, { foreignKey: 'classSubjectId' })
  declare assignments: HasMany<typeof Assignment>

  @hasMany(() => AttendanceSession, { foreignKey: 'classSubjectId' })
  declare attendanceSessions: HasMany<typeof AttendanceSession>

  @beforeCreate()
  static assignUlid(model: ClassSubject) {
    if (!model.id) {
      model.id = ulid()
    }
  }
}
