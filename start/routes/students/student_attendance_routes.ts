import { controllers } from '#generated/controllers'
import router from '@adonisjs/core/services/router'

export default function StudentAttendanceRoutes() {
  return router.group(() => {
    router
      .get('attendance', [controllers.students.StudentAttendance, 'index'])
      .as('attendance.index')
    router
      .post('attendance/:sessionId/check-in', [controllers.students.StudentAttendance, 'checkIn'])
      .as('attendance.check_in')
  })
}
