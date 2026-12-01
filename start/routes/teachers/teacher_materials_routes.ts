import { controllers } from '#generated/controllers'
import router from '@adonisjs/core/services/router'

export default function TeacherMaterialsRoutes() {
  return router.group(() => {
    router
      .post('classes/:classSubjectId/materials', [controllers.teachers.TeacherMaterials, 'store'])
      .as('materials.store')
    router
      .put('classes/:classSubjectId/materials/:id', [
        controllers.teachers.TeacherMaterials,
        'update',
      ])
      .as('materials.update')
    router.patch('classes/:classSubjectId/materials/:id', [
      controllers.teachers.TeacherMaterials,
      'update',
    ])
    router
      .delete('classes/:classSubjectId/materials/:id', [
        controllers.teachers.TeacherMaterials,
        'destroy',
      ])
      .as('materials.destroy')
  })
}
