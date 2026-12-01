import vine from '@vinejs/vine'

const classFields = {
  name: vine.string().trim().minLength(1).maxLength(50),
  grade: vine.number().min(1).max(12),
  academicYearId: vine.string().trim(),
  homeroomTeacherId: vine.string().trim().nullable().optional(),
}

export const createClassSchema = vine.create(classFields)

export const updateClassSchema = vine.create(classFields)
