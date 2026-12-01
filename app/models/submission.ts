import { SubmissionSchema } from '#database/schema'
import Assignment from '#models/assignment'
import User from '#models/user'
import { beforeCreate, belongsTo } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import { ulid } from 'ulid'

export default class Submission extends SubmissionSchema {
  static selfAssignPrimaryKey = true

  @belongsTo(() => Assignment, { foreignKey: 'assignmentId' })
  declare assignment: BelongsTo<typeof Assignment>

  @belongsTo(() => User, { foreignKey: 'studentId' })
  declare student: BelongsTo<typeof User>

  @beforeCreate()
  static assignUlid(model: Submission) {
    if (!model.id) {
      model.id = ulid()
    }
  }
}
