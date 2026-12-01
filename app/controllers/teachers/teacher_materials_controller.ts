import { FlashEnum } from '#enums/flash_enum'
import ClassSubject from '#models/class_subject'
import Material from '#models/material'
import { createMaterialSchema, updateMaterialSchema } from '#validators/teacher_material_validator'
import type { HttpContext } from '@adonisjs/core/http'

export default class TeacherMaterialsController {
  async store({ auth, params, request, response, session }: HttpContext) {
    const teacherId = auth.user!.id
    const classSubject = await ClassSubject.query()
      .where('id', params.classSubjectId)
      .where('teacher_id', teacherId)
      .firstOrFail()

    const payload = await request.validateUsing(createMaterialSchema)

    await Material.create({
      classSubjectId: classSubject.id,
      title: payload.title,
      description: payload.description || null,
      filePath: payload.filePath || null,
    })

    session.flash(FlashEnum.SUCCESS, 'Material has been successfully created.')

    return response.redirect().back()
  }

  async update({ auth, params, request, response, session }: HttpContext) {
    const teacherId = auth.user!.id
    const classSubject = await ClassSubject.query()
      .where('id', params.classSubjectId)
      .where('teacher_id', teacherId)
      .firstOrFail()

    const material = await Material.query()
      .where('id', params.id)
      .where('class_subject_id', classSubject.id)
      .firstOrFail()

    const payload = await request.validateUsing(updateMaterialSchema)

    material.merge({
      title: payload.title,
      description: payload.description || null,
      filePath: payload.filePath || null,
    })
    await material.save()

    session.flash(FlashEnum.SUCCESS, 'Material has been successfully updated.')

    return response.redirect().back()
  }

  async destroy({ auth, params, response, session }: HttpContext) {
    const teacherId = auth.user!.id
    const classSubject = await ClassSubject.query()
      .where('id', params.classSubjectId)
      .where('teacher_id', teacherId)
      .firstOrFail()

    const material = await Material.query()
      .where('id', params.id)
      .where('class_subject_id', classSubject.id)
      .firstOrFail()

    await material.delete()

    session.flash(FlashEnum.SUCCESS, 'Material has been successfully deleted.')

    return response.redirect().back()
  }
}
