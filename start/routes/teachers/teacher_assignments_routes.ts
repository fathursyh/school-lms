import { controllers } from '#generated/controllers'
import router from '@adonisjs/core/services/router'

export default function TeacherAssignmentsRoutes() {
  return router.group(() => {
    router
      .post('classes/:classSubjectId/assignments', [
        controllers.teachers.TeacherAssignments,
        'store',
      ])
      .as('assignments.store')
    router
      .put('classes/:classSubjectId/assignments/:id', [
        controllers.teachers.TeacherAssignments,
        'update',
      ])
      .as('assignments.update')
    router.patch('classes/:classSubjectId/assignments/:id', [
      controllers.teachers.TeacherAssignments,
      'update',
    ])
    router
      .delete('classes/:classSubjectId/assignments/:id', [
        controllers.teachers.TeacherAssignments,
        'destroy',
      ])
      .as('assignments.destroy')
  })
}
