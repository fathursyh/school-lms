import { controllers } from '#generated/controllers'
import router from '@adonisjs/core/services/router'

export default function TeacherAttendanceRoutes() {
  return router.group(() => {
    router
      .post('classes/:classSubjectId/attendance', [controllers.teachers.TeacherAttendance, 'store'])
      .as('attendance.store')
    router
      .put('classes/:classSubjectId/attendance/:id', [
        controllers.teachers.TeacherAttendance,
        'update',
      ])
      .as('attendance.update')
    router.patch('classes/:classSubjectId/attendance/:id', [
      controllers.teachers.TeacherAttendance,
      'update',
    ])
    router
      .delete('classes/:classSubjectId/attendance/:id', [
        controllers.teachers.TeacherAttendance,
        'destroy',
      ])
      .as('attendance.destroy')
    router
      .put('classes/:classSubjectId/attendance/:id/records', [
        controllers.teachers.TeacherAttendance,
        'saveRecords',
      ])
      .as('attendance.save_records')
  })
}
