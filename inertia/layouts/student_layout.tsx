import React, { type ReactNode } from 'react'
import { usePage } from '@inertiajs/react'
import { BookOpen, ClipboardCheck, ClipboardList, LayoutDashboard } from 'lucide-react'
import { AppSidebar, type NavMenuGroup } from '~/components/app_sidebar'
import FlashToasts from '~/components/shared/flash_toasts'
import PageBreadcrumbs from '~/components/shared/page_breadcrumbs'
import { Separator } from '~/components/ui/separator'
import { SidebarInset, SidebarProvider, SidebarTrigger } from '~/components/ui/sidebar'
import { getActiveState } from '~/lib/utils'

export default function StudentLayout({ children }: { children: ReactNode }) {
  const { url } = usePage()

  const menus = React.useMemo<NavMenuGroup[]>(
    () => [
      {
        label: 'General',
        items: [
          {
            title: 'Overview',
            url: 'students.overview',
            icon: LayoutDashboard,
            isActive: getActiveState('students.overview', url),
          },
        ],
      },
      {
        label: 'Learning',
        items: [
          {
            title: 'My Classes',
            url: 'students.classes.index',
            icon: BookOpen,
            isActive: getActiveState('students.classes.index', url),
          },
          {
            title: 'Assignments',
            url: 'students.assignments.index',
            icon: ClipboardList,
            isActive: getActiveState('students.assignments.index', url),
          },
          {
            title: 'Attendance',
            url: 'students.attendance.index',
            icon: ClipboardCheck,
            isActive: getActiveState('students.attendance.index', url),
          },
        ],
      },
    ],
    [url]
  )

  return (
    <>
      <SidebarProvider>
        <AppSidebar menus={menus} />
        <SidebarInset>
          <header className="flex h-16 shrink-0 items-center gap-2 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12">
            <div className="flex items-center gap-2 px-4">
              <SidebarTrigger className="-ml-1" />
              <Separator orientation="vertical" className="mr-2 data-[orientation=vertical]:h-4" />
              <PageBreadcrumbs url={url} menus={menus} />
            </div>
          </header>
          <div className="flex flex-1 flex-col gap-4 p-4 pt-0">{children}</div>
        </SidebarInset>
      </SidebarProvider>
      <FlashToasts />
    </>
  )
}
