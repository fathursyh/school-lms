import { controllers } from '#generated/controllers'
import router from '@adonisjs/core/services/router'

export default function TeacherSubmissionsRoutes() {
  return router.group(() => {
    router
      .get('submissions', [controllers.teachers.TeacherSubmissions, 'index'])
      .as('submissions.index')
    router
      .patch('submissions/:id/grade', [controllers.teachers.TeacherSubmissions, 'grade'])
      .as('submissions.grade')
  })
}
