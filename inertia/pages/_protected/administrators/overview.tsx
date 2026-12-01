import { type Data } from '@generated/data'
import { Link } from '@adonisjs/inertia/react'
import { Head } from '@inertiajs/react'
import {
  ArrowRight,
  BookOpen,
  CalendarClock,
  GraduationCap,
  School,
  UserCheck,
  Users,
} from 'lucide-react'
import { Badge } from '~/components/ui/badge'
import { Button } from '~/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '~/components/ui/card'
import AdminLayout from '~/layouts/admin_layout'

interface AdminOverviewPageProps {
  activeAcademicYear: Data.AcademicYear | null
  stats: {
    students: number
    teachers: number
    classes: number
    subjects: number
    classSubjects: number
  }
  recentClasses: Data.Class[]
  recentUsers: Data.User[]
}

export default function AdminOverviewPage({
  activeAcademicYear,
  stats,
  recentClasses,
  recentUsers,
}: AdminOverviewPageProps) {
  return (
    <>
      <Head title="Overview" />
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-2xl font-bold tracking-tight">Admin Overview</h2>
            <p className="text-sm text-muted-foreground">
              Summary of school operations, academic setup, and recent records
            </p>
          </div>

          {activeAcademicYear ? (
            <div className="flex items-center gap-3 rounded-lg border bg-card px-4 py-2.5">
              <CalendarClock className="size-4 text-primary" />
              <div className="text-sm">
                <span className="text-muted-foreground">Active Academic Year: </span>
                <span className="font-semibold">
                  {activeAcademicYear.year} (
                  {activeAcademicYear.semester === 'ODD' ? 'Odd' : 'Even'})
                </span>
              </div>
              <Badge>Active</Badge>
            </div>
          ) : (
            <div className="flex items-center gap-3 rounded-lg border border-destructive/40 bg-destructive/5 px-4 py-2.5">
              <CalendarClock className="size-4 text-destructive" />
              <span className="text-sm text-destructive">No active academic year set</span>
              <Button variant="outline" size="sm" asChild>
                <Link route="administrators.academic_years.index">Configure</Link>
              </Button>
            </div>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Students</CardTitle>
              <GraduationCap className="size-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.students}</div>
              <Link
                route="administrators.students.index"
                className="mt-1 inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
              >
                Manage students <ArrowRight className="size-3" />
              </Link>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Teachers</CardTitle>
              <UserCheck className="size-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.teachers}</div>
              <Link
                route="administrators.teachers.index"
                className="mt-1 inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
              >
                Manage teachers <ArrowRight className="size-3" />
              </Link>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Classes</CardTitle>
              <School className="size-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.classes}</div>
              <Link
                route="administrators.classes.index"
                className="mt-1 inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
              >
                Manage classes <ArrowRight className="size-3" />
              </Link>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Subjects</CardTitle>
              <BookOpen className="size-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.subjects}</div>
              <p className="mt-1 text-xs text-muted-foreground">
                {stats.classSubjects} class assignments
              </p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Quick Actions</CardTitle>
            <CardDescription>Jump straight to core academic and user management</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" asChild>
              <Link route="administrators.academic_years.index">
                <CalendarClock className="mr-1.5 size-4" />
                Academic Years
              </Link>
            </Button>
            <Button variant="outline" size="sm" asChild>
              <Link route="administrators.classes.index">
                <School className="mr-1.5 size-4" />
                Classes
              </Link>
            </Button>
            <Button variant="outline" size="sm" asChild>
              <Link route="administrators.class_students.index">
                <Users className="mr-1.5 size-4" />
                Class Students
              </Link>
            </Button>
            <Button variant="outline" size="sm" asChild>
              <Link route="administrators.class_subjects.index">
                <BookOpen className="mr-1.5 size-4" />
                Class Subjects
              </Link>
            </Button>
            <Button variant="outline" size="sm" asChild>
              <Link route="administrators.subjects.index">
                <BookOpen className="mr-1.5 size-4" />
                Subjects
              </Link>
            </Button>
            <Button variant="outline" size="sm" asChild>
              <Link route="administrators.students.index">
                <GraduationCap className="mr-1.5 size-4" />
                Students
              </Link>
            </Button>
            <Button variant="outline" size="sm" asChild>
              <Link route="administrators.teachers.index">
                <UserCheck className="mr-1.5 size-4" />
                Teachers
              </Link>
            </Button>
          </CardContent>
        </Card>

        <div className="grid gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-base">Recent Classes</CardTitle>
                <CardDescription>Latest created classes</CardDescription>
              </div>
              <Button variant="ghost" size="sm" asChild>
                <Link route="administrators.classes.index">View all</Link>
              </Button>
            </CardHeader>
            <CardContent>
              {recentClasses.length > 0 ? (
                <div className="divide-y">
                  {recentClasses.map((schoolClass) => (
                    <div
                      key={schoolClass.id}
                      className="flex items-center justify-between py-2.5 first:pt-0 last:pb-0"
                    >
                      <div className="space-y-0.5">
                        <p className="text-sm font-medium">
                          Grade {schoolClass.grade} - {schoolClass.name}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Homeroom: {schoolClass.homeroomTeacher?.name ?? 'Unassigned'}
                        </p>
                      </div>
                      {schoolClass.academicYear && (
                        <Badge variant="secondary">
                          {schoolClass.academicYear.year}{' '}
                          {schoolClass.academicYear.semester === 'ODD' ? 'Odd' : 'Even'}
                        </Badge>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">No classes created yet.</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-base">Recent Users</CardTitle>
                <CardDescription>Latest added students, teachers, and admins</CardDescription>
              </div>
              <Button variant="ghost" size="sm" asChild>
                <Link route="administrators.students.index">View all</Link>
              </Button>
            </CardHeader>
            <CardContent>
              {recentUsers.length > 0 ? (
                <div className="divide-y">
                  {recentUsers.map((user) => (
                    <div
                      key={user.id}
                      className="flex items-center justify-between py-2.5 first:pt-0 last:pb-0"
                    >
                      <div className="space-y-0.5">
                        <p className="text-sm font-medium">{user.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {user.identifier} • {user.email}
                        </p>
                      </div>
                      <Badge variant="outline">{user.role}</Badge>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">No users registered yet.</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  )
}

AdminOverviewPage.layout = [AdminLayout]
