import { usePage } from '@inertiajs/react'
import { NavMenu, type NavMenuItem } from 'inertia/components/nav-menu'
import { NavUser } from 'inertia/components/nav_user'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from 'inertia/components/ui/sidebar'
import { GraduationCap } from 'lucide-react'
import * as React from 'react'

export type { NavMenuItem }

export interface NavMenuGroup {
  label?: string
  items: NavMenuItem[]
}

export interface AppSidebarProps extends React.ComponentProps<typeof Sidebar> {
  menus?: NavMenuGroup[]
  navMenu?: NavMenuItem[]
  menuLabel?: string
}

const schoolName = import.meta.env.VITE_SCHOOL || 'School LMS'

function getPortalLabel(role?: string) {
  if (role === 'ADMIN') return 'Admin Portal'
  if (role === 'TEACHER') return 'Teacher Portal'
  if (role === 'STUDENT') return 'Student Portal'
  return 'School Portal'
}

export function AppSidebar({ menus, navMenu, menuLabel, ...props }: AppSidebarProps) {
  const { user } = usePage().props

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" className="pointer-events-none">
              <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
                <GraduationCap className="size-4" />
              </div>
              <div className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-semibold">{schoolName}</span>
                <span className="truncate text-xs text-muted-foreground">
                  {getPortalLabel(user?.role)}
                </span>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        {menus
          ? menus.map((group, index) => (
              <NavMenu key={group.label ?? index} label={group.label} items={group.items} />
            ))
          : navMenu && <NavMenu label={menuLabel} items={navMenu} />}
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={user} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
