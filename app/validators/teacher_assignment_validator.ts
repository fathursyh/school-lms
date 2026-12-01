import vine from '@vinejs/vine'

const assignmentFields = {
  title: vine.string().trim().minLength(2).maxLength(255),
  instructions: vine.string().trim().maxLength(5000).optional().nullable(),
  passingScore: vine.number().min(0).max(100),
  dueAt: vine.string().trim().optional().nullable(),
}

export const createAssignmentSchema = vine.create(assignmentFields)

export const updateAssignmentSchema = vine.create(assignmentFields)
