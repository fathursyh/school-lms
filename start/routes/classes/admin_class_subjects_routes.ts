import { controllers } from '#generated/controllers'
import router from '@adonisjs/core/services/router'

export default function AdminClassSubjectsRoutes() {
  return router.group(() => {
    router
      .resource('class_subjects', controllers.classes.AdminClassSubjects)
      .only(['index', 'store', 'update', 'destroy'])
  })
}
