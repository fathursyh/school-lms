import { controllers } from '#generated/controllers'
import router from '@adonisjs/core/services/router'

export default function AdminReportsRoutes() {
  return router.group(() => {
    router.get('reports', [controllers.reports.AdminReports, 'index']).as('reports.index')
  })
}
