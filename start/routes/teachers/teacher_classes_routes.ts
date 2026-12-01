import { controllers } from '#generated/controllers'
import router from '@adonisjs/core/services/router'

export default function TeacherClassesRoutes() {
  return router.group(() => {
    router.get('classes', [controllers.teachers.TeacherClasses, 'index']).as('classes.index')
    router.get('classes/:id', [controllers.teachers.TeacherClasses, 'show']).as('classes.show')
  })
}
