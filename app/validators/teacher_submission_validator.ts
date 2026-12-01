import vine from '@vinejs/vine'

export const gradeSubmissionSchema = vine.create({
  score: vine.number().min(0).max(100),
  feedback: vine.string().trim().maxLength(2000).optional().nullable(),
})
