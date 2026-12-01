import { FlashEnum } from '#enums/flash_enum'
import AcademicYear from '#models/academic_year'
import SchoolClass from '#models/class'
import User from '#models/user'
import AcademicYearTransformer from '#transformers/academic_year_transformer'
import ClassTransformer from '#transformers/class_transformer'
import UserTransformer from '#transformers/user_transformer'
import { createClassSchema, updateClassSchema } from '#validators/class_validator'
import type { HttpContext } from '@adonisjs/core/http'
import { errors } from '@vinejs/vine'

type ClassPayload = {
  name: string
  grade: number
  academicYearId: string
  homeroomTeacherId?: string | null
}

export default class AdminClassesController {
  /**
   * Display a list of classes
   */
  async index({ inertia }: HttpContext) {
    const [classes, academicYears, teachers] = await Promise.all([
      SchoolClass.query()
        .preload('academicYear')
        .preload('homeroomTeacher')
        .withCount('students')
        .orderBy('grade', 'asc')
        .orderBy('name', 'asc'),
      AcademicYear.query().orderBy('year', 'desc').orderBy('semester', 'asc'),
      User.query().where('role', 'TEACHER').orderBy('name', 'asc'),
    ])

    return inertia.render('_protected/administrators/classes/index', {
      classes: ClassTransformer.transform(classes),
      academicYears: AcademicYearTransformer.transform(academicYears),
      teachers: UserTransformer.transform(teachers),
    })
  }

  /**
   * Handle form submission for the create action
   */
  async store({ request, response, session }: HttpContext) {
    const payload = await request.validateUsing(createClassSchema)
    await this.assertValidPayload(payload)

    await SchoolClass.create({
      name: payload.name,
      grade: payload.grade,
      academicYearId: payload.academicYearId,
      homeroomTeacherId: payload.homeroomTeacherId || null,
    })

    session.flash(FlashEnum.SUCCESS, 'Class has been successfully created.')

    return response.redirect().back()
  }

  /**
   * Handle form submission for the edit action
   */
  async update({ params, request, response, session }: HttpContext) {
    const schoolClass = await SchoolClass.findOrFail(params.id)
    const payload = await request.validateUsing(updateClassSchema)
    await this.assertValidPayload(payload, schoolClass.id)

    schoolClass.merge({
      name: payload.name,
      grade: payload.grade,
      academicYearId: payload.academicYearId,
      homeroomTeacherId: payload.homeroomTeacherId || null,
    })
    await schoolClass.save()

    session.flash(FlashEnum.SUCCESS, 'Class has been successfully updated.')

    return response.redirect().back()
  }

  /**
   * Delete record
   */
  async destroy({ params, response, session }: HttpContext) {
    const schoolClass = await SchoolClass.findOrFail(params.id)
    await schoolClass.delete()

    session.flash(FlashEnum.SUCCESS, 'Class has been successfully deleted.')

    return response.redirect().back()
  }

  /**
   * Validates relations and uniqueness rules that depend on the database.
   * Throws a validation error so Inertia shows it next to the field.
   */
  private async assertValidPayload(payload: ClassPayload, ignoreId?: string) {
    const fieldErrors: { field: string; message: string; rule: string }[] = []

    const academicYear = await AcademicYear.find(payload.academicYearId)
    if (!academicYear) {
      fieldErrors.push({
        field: 'academicYearId',
        message: 'The selected academic year does not exist.',
        rule: 'exists',
      })
    }

    if (payload.homeroomTeacherId) {
      const teacher = await User.query()
        .where('id', payload.homeroomTeacherId)
        .where('role', 'TEACHER')
        .first()

      if (!teacher) {
        fieldErrors.push({
          field: 'homeroomTeacherId',
          message: 'The selected homeroom teacher does not exist.',
          rule: 'exists',
        })
      } else {
        const homeroomQuery = SchoolClass.query()
          .where('academic_year_id', payload.academicYearId)
          .where('homeroom_teacher_id', payload.homeroomTeacherId)
        if (ignoreId) homeroomQuery.whereNot('id', ignoreId)

        if (await homeroomQuery.first()) {
          fieldErrors.push({
            field: 'homeroomTeacherId',
            message: 'This teacher is already a homeroom teacher in this academic year.',
            rule: 'unique',
          })
        }
      }
    }

    if (academicYear) {
      const duplicateQuery = SchoolClass.query()
        .where('academic_year_id', payload.academicYearId)
        .where('name', payload.name)
      if (ignoreId) duplicateQuery.whereNot('id', ignoreId)

      if (await duplicateQuery.first()) {
        fieldErrors.push({
          field: 'name',
          message: 'A class with this name already exists in the selected academic year.',
          rule: 'unique',
        })
      }
    }

    if (fieldErrors.length) {
      throw new errors.E_VALIDATION_ERROR(fieldErrors)
    }
  }
}
