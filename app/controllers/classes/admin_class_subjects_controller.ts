import { FlashEnum } from '#enums/flash_enum'
import AcademicYear from '#models/academic_year'
import SchoolClass from '#models/class'
import ClassSubject from '#models/class_subject'
import Subject from '#models/subject'
import User from '#models/user'
import AcademicYearTransformer from '#transformers/academic_year_transformer'
import ClassSubjectTransformer from '#transformers/class_subject_transformer'
import ClassTransformer from '#transformers/class_transformer'
import SubjectTransformer from '#transformers/subject_transformer'
import UserTransformer from '#transformers/user_transformer'
import {
  createClassSubjectSchema,
  updateClassSubjectSchema,
} from '#validators/class_subject_validator'
import type { HttpContext } from '@adonisjs/core/http'
import { errors } from '@vinejs/vine'

type ClassSubjectPayload = {
  classId: string
  subjectId: string
  teacherId: string
}

export default class AdminClassSubjectsController {
  /**
   * Display a list of class subject assignments
   */
  async index({ inertia }: HttpContext) {
    const [classSubjects, classes, academicYears, subjects, teachers] = await Promise.all([
      ClassSubject.query()
        .preload('subject')
        .preload('teacher')
        .preload('schoolClass', (classQuery) => {
          classQuery.preload('academicYear')
        })
        .orderBy('created_at', 'desc'),
      SchoolClass.query().preload('academicYear').orderBy('grade', 'asc').orderBy('name', 'asc'),
      AcademicYear.query().orderBy('year', 'desc').orderBy('semester', 'asc'),
      Subject.query().orderBy('code', 'asc'),
      User.query().where('role', 'TEACHER').orderBy('name', 'asc'),
    ])

    return inertia.render('_protected/administrators/class_subjects/index', {
      classSubjects: ClassSubjectTransformer.transform(classSubjects),
      classes: ClassTransformer.transform(classes),
      academicYears: AcademicYearTransformer.transform(academicYears),
      subjects: SubjectTransformer.transform(subjects),
      teachers: UserTransformer.transform(teachers),
    })
  }

  /**
   * Assign a subject and teacher to a class
   */
  async store({ request, response, session }: HttpContext) {
    const payload = await request.validateUsing(createClassSubjectSchema)
    await this.assertValidPayload(payload)

    const trashed = await ClassSubject.onlyTrashed()
      .where('class_id', payload.classId)
      .where('subject_id', payload.subjectId)
      .first()

    if (trashed) {
      trashed.teacherId = payload.teacherId
      await trashed.restore()
      session.flash(FlashEnum.SUCCESS, 'Class subject has been restored.')
      return response.redirect().back()
    }

    await ClassSubject.create(payload)

    session.flash(FlashEnum.SUCCESS, 'Class subject has been successfully assigned.')

    return response.redirect().back()
  }

  /**
   * Update an existing class subject assignment
   */
  async update({ params, request, response, session }: HttpContext) {
    const classSubject = await ClassSubject.findOrFail(params.id)
    const payload = await request.validateUsing(updateClassSubjectSchema)
    await this.assertValidPayload(payload, classSubject.id)

    classSubject.merge(payload)
    await classSubject.save()

    session.flash(FlashEnum.SUCCESS, 'Class subject has been successfully updated.')

    return response.redirect().back()
  }

  /**
   * Soft delete a class subject assignment
   */
  async destroy({ params, response, session }: HttpContext) {
    const classSubject = await ClassSubject.findOrFail(params.id)
    await classSubject.delete()

    session.flash(FlashEnum.SUCCESS, 'Class subject has been successfully deleted.')

    return response.redirect().back()
  }

  private async assertValidPayload(payload: ClassSubjectPayload, ignoreId?: string) {
    const fieldErrors: { field: string; message: string; rule: string }[] = []

    const [schoolClass, subject, teacher] = await Promise.all([
      SchoolClass.find(payload.classId),
      Subject.find(payload.subjectId),
      User.query().where('id', payload.teacherId).where('role', 'TEACHER').first(),
    ])

    if (!schoolClass) {
      fieldErrors.push({
        field: 'classId',
        message: 'The selected class does not exist.',
        rule: 'exists',
      })
    }

    if (!subject) {
      fieldErrors.push({
        field: 'subjectId',
        message: 'The selected subject does not exist.',
        rule: 'exists',
      })
    }

    if (!teacher) {
      fieldErrors.push({
        field: 'teacherId',
        message: 'The selected teacher does not exist.',
        rule: 'exists',
      })
    }

    if (schoolClass && subject) {
      const duplicateQuery = ClassSubject.query()
        .where('class_id', payload.classId)
        .where('subject_id', payload.subjectId)
      if (ignoreId) duplicateQuery.whereNot('id', ignoreId)

      if (await duplicateQuery.first()) {
        fieldErrors.push({
          field: 'subjectId',
          message: 'This subject is already assigned to the selected class.',
          rule: 'unique',
        })
      }
    }

    if (fieldErrors.length) {
      throw new errors.E_VALIDATION_ERROR(fieldErrors)
    }
  }
}
