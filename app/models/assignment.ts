import { AssignmentSchema } from '#database/schema'
import ClassSubject from '#models/class_subject'
import Submission from '#models/submission'
import { compose } from '@adonisjs/core/helpers'
import { beforeCreate, belongsTo, hasMany } from '@adonisjs/lucid/orm'
import type { BelongsTo, HasMany } from '@adonisjs/lucid/types/relations'
import { SoftDeletes } from '@codenameryuu/adonis-lucid-soft-deletes'
import { ulid } from 'ulid'

export default class Assignment extends compose(AssignmentSchema, SoftDeletes) {
  static selfAssignPrimaryKey = true

  @belongsTo(() => ClassSubject, { foreignKey: 'classSubjectId' })
  declare classSubject: BelongsTo<typeof ClassSubject>

  @hasMany(() => Submission, { foreignKey: 'assignmentId' })
  declare submissions: HasMany<typeof Submission>

  @beforeCreate()
  static assignUlid(model: Assignment) {
    if (!model.id) {
      model.id = ulid()
    }
  }
}
