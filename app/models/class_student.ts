import { ClassStudentSchema } from '#database/schema'
import SchoolClass from '#models/class'
import User from '#models/user'
import { beforeCreate, belongsTo } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import { ulid } from 'ulid'

export default class ClassStudent extends ClassStudentSchema {
  static table = 'class_students'
  static selfAssignPrimaryKey = true

  @belongsTo(() => SchoolClass, { foreignKey: 'classId' })
  declare schoolClass: BelongsTo<typeof SchoolClass>

  @belongsTo(() => User, { foreignKey: 'studentId' })
  declare student: BelongsTo<typeof User>

  @beforeCreate()
  static assignUlid(model: ClassStudent) {
    if (!model.id) {
      model.id = ulid()
    }
  }
}
