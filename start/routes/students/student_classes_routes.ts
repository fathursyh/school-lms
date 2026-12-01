import { controllers } from '#generated/controllers'
import router from '@adonisjs/core/services/router'

export default function StudentClassesRoutes() {
  return router.group(() => {
    router.get('classes', [controllers.students.StudentClasses, 'index']).as('classes.index')
    router.get('classes/:id', [controllers.students.StudentClasses, 'show']).as('classes.show')
  })
}
