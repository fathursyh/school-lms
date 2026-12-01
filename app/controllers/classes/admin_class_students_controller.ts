import { FlashEnum } from '#enums/flash_enum'
import AcademicYear from '#models/academic_year'
import SchoolClass from '#models/class'
import ClassStudent from '#models/class_student'
import User from '#models/user'
import AcademicYearTransformer from '#transformers/academic_year_transformer'
import ClassStudentTransformer from '#transformers/class_student_transformer'
import ClassTransformer from '#transformers/class_transformer'
import UserTransformer from '#transformers/user_transformer'
import {
  enrollClassStudentsSchema,
  transferClassStudentSchema,
} from '#validators/class_student_validator'
import type { HttpContext } from '@adonisjs/core/http'
import db from '@adonisjs/lucid/services/db'
import { errors } from '@vinejs/vine'

export default class AdminClassStudentsController {
  /**
   * Display a list of enrolled class students
   */
  async index({ inertia }: HttpContext) {
    const [classStudents, classes, academicYears, students] = await Promise.all([
      ClassStudent.query()
        .preload('student')
        .preload('schoolClass', (classQuery) => {
          classQuery.preload('academicYear')
        })
        .orderBy('created_at', 'desc'),
      SchoolClass.query().preload('academicYear').orderBy('grade', 'asc').orderBy('name', 'asc'),
      AcademicYear.query().orderBy('year', 'desc').orderBy('semester', 'asc'),
      User.query().where('role', 'STUDENT').orderBy('name', 'asc'),
    ])

    return inertia.render('_protected/administrators/class_students/index', {
      classStudents: ClassStudentTransformer.transform(classStudents),
      classes: ClassTransformer.transform(classes),
      academicYears: AcademicYearTransformer.transform(academicYears),
      students: UserTransformer.transform(students),
    })
  }

  /**
   * Enroll one or more students into a class
   */
  async store({ request, response, session }: HttpContext) {
    const payload = await request.validateUsing(enrollClassStudentsSchema)
    const uniqueStudentIds = Array.from(new Set(payload.studentIds))

    const schoolClass = await SchoolClass.find(payload.classId)
    if (!schoolClass) {
      throw new errors.E_VALIDATION_ERROR([
        {
          field: 'classId',
          message: 'The selected class does not exist.',
          rule: 'exists',
        },
      ])
    }

    const validStudents = await User.query()
      .whereIn('id', uniqueStudentIds)
      .where('role', 'STUDENT')

    if (validStudents.length !== uniqueStudentIds.length) {
      throw new errors.E_VALIDATION_ERROR([
        {
          field: 'studentIds',
          message: 'One or more selected students are invalid.',
          rule: 'exists',
        },
      ])
    }

    // Ensure none of the selected students are already enrolled in a class for the same academic year
    const existingEnrollments = await ClassStudent.query()
      .whereIn('student_id', uniqueStudentIds)
      .whereHas('schoolClass', (classQuery) => {
        classQuery.where('academic_year_id', schoolClass.academicYearId)
      })
      .preload('student')
      .preload('schoolClass')

    if (existingEnrollments.length > 0) {
      const names = existingEnrollments
        .map((e) => `${e.student?.name ?? e.studentId} (${e.schoolClass?.name ?? 'assigned'})`)
        .join(', ')
      throw new errors.E_VALIDATION_ERROR([
        {
          field: 'studentIds',
          message: `Already enrolled in this academic year: ${names}.`,
          rule: 'unique',
        },
      ])
    }

    await db.transaction(async (trx) => {
      await ClassStudent.createMany(
        uniqueStudentIds.map((studentId) => ({
          classId: schoolClass.id,
          studentId,
        })),
        { client: trx }
      )
    })

    session.flash(
      FlashEnum.SUCCESS,
      `${uniqueStudentIds.length} ${uniqueStudentIds.length === 1 ? 'student has' : 'students have'} been enrolled.`
    )

    return response.redirect().back()
  }

  /**
   * Transfer a student enrollment to another class
   */
  async update({ params, request, response, session }: HttpContext) {
    const classStudent = await ClassStudent.findOrFail(params.id)
    const payload = await request.validateUsing(transferClassStudentSchema)

    const targetClass = await SchoolClass.find(payload.classId)
    if (!targetClass) {
      throw new errors.E_VALIDATION_ERROR([
        {
          field: 'classId',
          message: 'The selected class does not exist.',
          rule: 'exists',
        },
      ])
    }

    const conflict = await ClassStudent.query()
      .where('student_id', classStudent.studentId)
      .whereNot('id', classStudent.id)
      .whereHas('schoolClass', (classQuery) => {
        classQuery.where('academic_year_id', targetClass.academicYearId)
      })
      .first()

    if (conflict) {
      throw new errors.E_VALIDATION_ERROR([
        {
          field: 'classId',
          message:
            'This student is already enrolled in another class for the target academic year.',
          rule: 'unique',
        },
      ])
    }

    classStudent.classId = targetClass.id
    await classStudent.save()

    session.flash(FlashEnum.SUCCESS, 'Student class has been successfully updated.')

    return response.redirect().back()
  }

  /**
   * Remove a student from a class
   */
  async destroy({ params, response, session }: HttpContext) {
    const classStudent = await ClassStudent.findOrFail(params.id)
    await classStudent.delete()

    session.flash(FlashEnum.SUCCESS, 'Student has been removed from the class.')

    return response.redirect().back()
  }
}
