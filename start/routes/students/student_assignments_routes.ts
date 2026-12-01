import { controllers } from '#generated/controllers'
import router from '@adonisjs/core/services/router'

export default function StudentAssignmentsRoutes() {
  return router.group(() => {
    router
      .get('assignments', [controllers.students.StudentAssignments, 'index'])
      .as('assignments.index')
    router
      .post('assignments/:assignmentId/submit', [controllers.students.StudentSubmissions, 'store'])
      .as('assignments.submit')
  })
}
