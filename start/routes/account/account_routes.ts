import { controllers } from '#generated/controllers'
import { middleware } from '#start/kernel'
import router from '@adonisjs/core/services/router'

export default function AccountRoutes() {
  return router
    .group(() => {
      router.get('account', [controllers.account.Account, 'index']).as('account.index')
      router
        .put('account/profile', [controllers.account.Account, 'updateProfile'])
        .as('account.update_profile')
      router
        .put('account/password', [controllers.account.Account, 'updatePassword'])
        .as('account.update_password')
    })
    .use(middleware.auth())
}
