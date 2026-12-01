import vine from '@vinejs/vine'

const classSubjectFields = {
  classId: vine.string().trim(),
  subjectId: vine.string().trim(),
  teacherId: vine.string().trim(),
}

export const createClassSubjectSchema = vine.create(classSubjectFields)

export const updateClassSubjectSchema = vine.create(classSubjectFields)
