import { controllers } from '#generated/controllers'
import router from '@adonisjs/core/services/router'

export default function AdminClassStudentsRoutes() {
  return router.group(() => {
    router
      .resource('class_students', controllers.classes.AdminClassStudents)
      .only(['index', 'store', 'update', 'destroy'])
  })
}
