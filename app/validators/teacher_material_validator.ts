import vine from '@vinejs/vine'

const materialFields = {
  title: vine.string().trim().minLength(2).maxLength(255),
  description: vine.string().trim().maxLength(5000).optional().nullable(),
  filePath: vine.string().trim().maxLength(500).optional().nullable(),
}

export const createMaterialSchema = vine.create(materialFields)

export const updateMaterialSchema = vine.create(materialFields)
