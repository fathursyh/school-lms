import { FlashEnum } from '#enums/flash_enum'
import User from '#models/user'
import { updatePasswordSchema, updateProfileSchema } from '#validators/account_validator'
import type { HttpContext } from '@adonisjs/core/http'
import hash from '@adonisjs/core/services/hash'
import { errors } from '@vinejs/vine'

export default class AccountController {
  async index({ inertia }: HttpContext) {
    return inertia.render('_protected/account/index', {})
  }

  async updateProfile({ auth, request, response, session }: HttpContext) {
    const user = auth.user!
    const payload = await request.validateUsing(updateProfileSchema)

    const existing = await User.withTrashed()
      .where('email', payload.email)
      .whereNot('id', user.id)
      .first()

    if (existing) {
      throw new errors.E_VALIDATION_ERROR([
        {
          field: 'email',
          message: 'This email address is already in use.',
          rule: 'unique',
        },
      ])
    }

    user.merge({
      name: payload.name,
      email: payload.email,
    })
    await user.save()

    session.flash(FlashEnum.SUCCESS, 'Profile has been successfully updated.')

    return response.redirect().back()
  }

  async updatePassword({ auth, request, response, session }: HttpContext) {
    const user = auth.user!
    const payload = await request.validateUsing(updatePasswordSchema)

    const isValid = await hash.verify(user.password, payload.currentPassword)
    if (!isValid) {
      throw new errors.E_VALIDATION_ERROR([
        {
          field: 'currentPassword',
          message: 'Current password is incorrect.',
          rule: 'invalid',
        },
      ])
    }

    user.password = payload.password
    await user.save()

    session.flash(FlashEnum.SUCCESS, 'Password has been successfully updated.')

    return response.redirect().back()
  }
}
