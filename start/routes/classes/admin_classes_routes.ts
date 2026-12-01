import { controllers } from '#generated/controllers'
import router from '@adonisjs/core/services/router'

export default function AdminClassesRoutes() {
  return router.group(() => {
    router
      .resource('classes', controllers.classes.AdminClasses)
      .only(['index', 'store', 'update', 'destroy'])
  })
}
