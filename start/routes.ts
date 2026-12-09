import router from '@adonisjs/core/services/router'
import PublicExtracurricularsRoutes from './routes/extracurriculars/public_extracurriculars_routes.ts'
import AuthRoutes from './routes/auth/auth_routes.ts'
import { middleware } from './kernel.ts'
import AdminExtracurricularsRoutes from './routes/extracurriculars/admin_extracurriculars_routes.ts'
import StudentsGeneralRoutes from './routes/students_general_routes.ts'
import StudentAssignmentsRoutes from './routes/students/student_assignments_routes.ts'
import StudentAttendanceRoutes from './routes/students/student_attendance_routes.ts'
import StudentClassesRoutes from './routes/students/student_classes_routes.ts'
import TeachersGeneralRoutes from './routes/teachers_general_routes.ts'
import TeacherAssignmentsRoutes from './routes/teachers/teacher_assignments_routes.ts'
import TeacherAttendanceRoutes from './routes/teachers/teacher_attendance_routes.ts'
import TeacherClassesRoutes from './routes/teachers/teacher_classes_routes.ts'
import TeacherMaterialsRoutes from './routes/teachers/teacher_materials_routes.ts'
import TeacherSubmissionsRoutes from './routes/teachers/teacher_submissions_routes.ts'
import AdminGeneralRoutes from './routes/admin_general_routes.ts'
import AdminAcademicYearsRoutes from './routes/academic_year/admin_academic_year_routes.ts'
import AdminSubjectsRoutes from './routes/subjects/admin_subjects_routes.ts'
import AdminUsersRoutes from './routes/users/admin_users_routes.ts'
import AdminClassesRoutes from './routes/classes/admin_classes_routes.ts'
import AdminClassStudentsRoutes from './routes/classes/admin_class_students_routes.ts'
import AdminClassSubjectsRoutes from './routes/classes/admin_class_subjects_routes.ts'
import AdminReportsRoutes from './routes/reports/admin_reports_routes.ts'
import AccountRoutes from './routes/account/account_routes.ts'

router.on('/').renderInertia('home', {}).as('home')

// AUTH
AuthRoutes()
AccountRoutes()

// PUBLIC
router
  .group(() => {
    PublicExtracurricularsRoutes()
  })
  .as('public')

// STUDENTS
router
  .group(() => {
    StudentsGeneralRoutes()
    StudentClassesRoutes()
    StudentAssignmentsRoutes()
    StudentAttendanceRoutes()
  })
  .prefix('students')
  .as('students')
  .use(middleware.auth())
  .use(middleware.role(['STUDENT']))

// TEACHER
router
  .group(() => {
    TeachersGeneralRoutes()
    TeacherClassesRoutes()
    TeacherMaterialsRoutes()
    TeacherAssignmentsRoutes()
    TeacherAttendanceRoutes()
    TeacherSubmissionsRoutes()
  })
  .prefix('teachers')
  .as('teachers')
  .use(middleware.auth())
  .use(middleware.role(['TEACHER']))

// ADMIN
router
  .group(() => {
    AdminGeneralRoutes()
    AdminUsersRoutes()
    AdminAcademicYearsRoutes()
    AdminClassesRoutes()
    AdminClassStudentsRoutes()
    AdminClassSubjectsRoutes()
    AdminSubjectsRoutes()
    AdminReportsRoutes()
    AdminExtracurricularsRoutes()
  })
  .prefix('administrators')
  .as('administrators')
  .use(middleware.auth())
  .use(middleware.role(['ADMIN']))
