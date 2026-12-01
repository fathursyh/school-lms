import vine from '@vinejs/vine'

export const submitAssignmentSchema = vine.create({
  fileUrl: vine.string().trim().maxLength(500).optional().nullable(),
  notes: vine.string().trim().maxLength(5000).optional().nullable(),
})
