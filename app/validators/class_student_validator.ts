import vine from '@vinejs/vine'

export const enrollClassStudentsSchema = vine.create({
  classId: vine.string().trim(),
  studentIds: vine.array(vine.string().trim()).minLength(1),
})

export const transferClassStudentSchema = vine.create({
  classId: vine.string().trim(),
})
