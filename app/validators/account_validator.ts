import vine from '@vinejs/vine'

export const updateProfileSchema = vine.create({
  name: vine.string().trim().minLength(2).maxLength(100),
  email: vine.string().trim().email().maxLength(254),
})

export const updatePasswordSchema = vine.create({
  currentPassword: vine.string().minLength(1),
  password: vine.string().minLength(6).maxLength(100).confirmed(),
})
