import AcademicYear from '#models/academic_year'
import SchoolClass from '#models/class'
import ClassSubject from '#models/class_subject'
import Subject from '#models/subject'
import User from '#models/user'
import AcademicYearTransformer from '#transformers/academic_year_transformer'
import ClassTransformer from '#transformers/class_transformer'
import UserTransformer from '#transformers/user_transformer'
import type { HttpContext } from '@adonisjs/core/http'

export default class AdminGeneralController {
  async overview({ inertia }: HttpContext) {
    const [
      activeAcademicYear,
      studentsCountRow,
      teachersCountRow,
      classesCountRow,
      subjectsCountRow,
      classSubjectsCountRow,
      recentClasses,
      recentUsers,
    ] = await Promise.all([
      AcademicYear.query().where('is_active', true).first(),
      User.query().where('role', 'STUDENT').count('* as total').first(),
      User.query().where('role', 'TEACHER').count('* as total').first(),
      SchoolClass.query().count('* as total').first(),
      Subject.query().count('* as total').first(),
      ClassSubject.query().count('* as total').first(),
      SchoolClass.query()
        .preload('academicYear')
        .preload('homeroomTeacher')
        .orderBy('created_at', 'desc')
        .limit(5),
      User.query().orderBy('created_at', 'desc').limit(5),
    ])

    return inertia.render('_protected/administrators/overview', {
      activeAcademicYear: activeAcademicYear
        ? AcademicYearTransformer.transform(activeAcademicYear)
        : null,
      stats: {
        students: Number(studentsCountRow?.$extras.total ?? 0),
        teachers: Number(teachersCountRow?.$extras.total ?? 0),
        classes: Number(classesCountRow?.$extras.total ?? 0),
        subjects: Number(subjectsCountRow?.$extras.total ?? 0),
        classSubjects: Number(classSubjectsCountRow?.$extras.total ?? 0),
      },
      recentClasses: ClassTransformer.transform(recentClasses),
      recentUsers: UserTransformer.transform(recentUsers),
    })
  }
}
