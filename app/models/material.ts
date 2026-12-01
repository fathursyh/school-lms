import { MaterialSchema } from '#database/schema'
import ClassSubject from '#models/class_subject'
import { beforeCreate, belongsTo } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import { ulid } from 'ulid'

export default class Material extends MaterialSchema {
  static selfAssignPrimaryKey = true

  @belongsTo(() => ClassSubject, { foreignKey: 'classSubjectId' })
  declare classSubject: BelongsTo<typeof ClassSubject>

  @beforeCreate()
  static assignUlid(model: Material) {
    if (!model.id) {
      model.id = ulid()
    }
  }
}
