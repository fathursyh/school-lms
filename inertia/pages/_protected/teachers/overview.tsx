import { type Data } from '@generated/data'
import { Link } from '@adonisjs/inertia/react'
import { Head } from '@inertiajs/react'
import { ArrowRight, BookOpen, ClipboardList, FileCheck, School, Users } from 'lucide-react'
import { Badge } from '~/components/ui/badge'
import { Button } from '~/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '~/components/ui/card'
import TeacherLayout from '~/layouts/teacher_layout'

interface TeachersOverviewPageProps {
  homeroomClasses: Data.Class[]
  classSubjects: Data.ClassSubject[]
  stats: {
    classSubjects: number
    materials: number
    assignments: number
    pendingSubmissions: number
  }
  recentAssignments: Data.Assignment[]
  pendingSubmissions: Data.Submission[]
}

function formatClassSubjectLabel(
  cs?: {
    schoolClass?: { name: string; grade: number } | null
    subject?: { code: string; name: string } | null
  } | null
) {
  if (!cs) return '-'
  const className = cs.schoolClass ? `Grade ${cs.schoolClass.grade} - ${cs.schoolClass.name}` : ''
  const subjectName = cs.subject ? `${cs.subject.code} (${cs.subject.name})` : ''
  return [className, subjectName].filter(Boolean).join(' • ')
}

export default function TeachersOverviewPage({
  homeroomClasses,
  classSubjects,
  stats,
  recentAssignments,
  pendingSubmissions,
}: TeachersOverviewPageProps) {
  return (
    <>
      <Head title="Teacher Overview" />
      <div className="space-y-6">
        <div className="space-y-1">
          <h2 className="text-2xl font-bold tracking-tight">Teacher Overview</h2>
          <p className="text-sm text-muted-foreground">
            Manage learning materials, assignments, and student submissions for your classes
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Assigned Classes</CardTitle>
              <School className="size-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.classSubjects}</div>
              <Link
                route="teachers.classes.index"
                className="mt-1 inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
              >
                Browse classes <ArrowRight className="size-3" />
              </Link>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Materials</CardTitle>
              <BookOpen className="size-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.materials}</div>
              <Link
                route="teachers.classes.index"
                className="mt-1 inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
              >
                Manage via classes <ArrowRight className="size-3" />
              </Link>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Assignments</CardTitle>
              <ClipboardList className="size-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.assignments}</div>
              <Link
                route="teachers.classes.index"
                className="mt-1 inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
              >
                Manage via classes <ArrowRight className="size-3" />
              </Link>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pending Grading</CardTitle>
              <FileCheck className="size-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.pendingSubmissions}</div>
              <Link
                route="teachers.submissions.index"
                className="mt-1 inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
              >
                Open grading queue <ArrowRight className="size-3" />
              </Link>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Homeroom Classes</CardTitle>
            <CardDescription>Classes where you are assigned as homeroom teacher</CardDescription>
          </CardHeader>
          <CardContent>
            {homeroomClasses.length > 0 ? (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {homeroomClasses.map((hc) => (
                  <div
                    key={hc.id}
                    className="flex flex-col justify-between gap-2 rounded-lg border p-3.5"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <Badge variant="outline">Homeroom</Badge>
                        {hc.academicYear && (
                          <Badge variant={hc.academicYear.isActive ? 'default' : 'secondary'}>
                            {hc.academicYear.year}{' '}
                            {hc.academicYear.semester === 'ODD' ? 'Odd' : 'Even'}
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm font-semibold">
                        Grade {hc.grade} - {hc.name}
                      </p>
                      <p className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                        <Users className="size-3.5" />
                        {hc.studentsCount} student(s)
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">
                You are not assigned as a homeroom teacher for any class.
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base">Your Assigned Class Subjects</CardTitle>
              <CardDescription>
                Click a class to manage materials, assignments, and submissions
              </CardDescription>
            </div>
            <Button variant="ghost" size="sm" asChild>
              <Link route="teachers.classes.index">View all</Link>
            </Button>
          </CardHeader>
          <CardContent>
            {classSubjects.length > 0 ? (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {classSubjects.map((cs) => (
                  <Link
                    key={cs.id}
                    route="teachers.classes.show"
                    routeParams={{ id: cs.id }}
                    className="flex flex-col justify-between gap-2 rounded-lg border p-3.5 transition-colors hover:bg-muted/50"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <Badge variant="secondary">{cs.subject?.code ?? '-'}</Badge>
                        {cs.schoolClass?.academicYear && (
                          <span className="text-xs text-muted-foreground">
                            {cs.schoolClass.academicYear.year}{' '}
                            {cs.schoolClass.academicYear.semester === 'ODD' ? 'Odd' : 'Even'}
                          </span>
                        )}
                      </div>
                      <p className="text-sm font-semibold">{cs.subject?.name ?? '-'}</p>
                      <p className="text-xs text-muted-foreground">
                        {cs.schoolClass
                          ? `Grade ${cs.schoolClass.grade} - ${cs.schoolClass.name}`
                          : '-'}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">
                No classes have been assigned to you yet.
              </p>
            )}
          </CardContent>
        </Card>

        <div className="grid gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-base">Recent Assignments</CardTitle>
                <CardDescription>Latest assignments created for your classes</CardDescription>
              </div>
              <Button variant="ghost" size="sm" asChild>
                <Link route="teachers.classes.index">My classes</Link>
              </Button>
            </CardHeader>
            <CardContent>
              {recentAssignments.length > 0 ? (
                <div className="divide-y">
                  {recentAssignments.map((assignment) => (
                    <div
                      key={assignment.id}
                      className="flex items-center justify-between py-2.5 first:pt-0 last:pb-0"
                    >
                      <div className="space-y-0.5">
                        <Link
                          route="teachers.classes.show"
                          routeParams={{ id: assignment.classSubjectId }}
                          qs={{ tab: 'assignments' }}
                          className="text-sm font-medium hover:underline"
                        >
                          {assignment.title}
                        </Link>
                        <p className="text-xs text-muted-foreground">
                          {formatClassSubjectLabel(assignment.classSubject)}
                        </p>
                      </div>
                      <Badge variant="outline">{assignment.submissionsCount} submissions</Badge>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">No assignments created yet.</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-base">Needs Grading</CardTitle>
                <CardDescription>Recent student submissions awaiting review</CardDescription>
              </div>
              <Button variant="ghost" size="sm" asChild>
                <Link route="teachers.submissions.index">Grade all</Link>
              </Button>
            </CardHeader>
            <CardContent>
              {pendingSubmissions.length > 0 ? (
                <div className="divide-y">
                  {pendingSubmissions.map((submission) => (
                    <div
                      key={submission.id}
                      className="flex items-center justify-between py-2.5 first:pt-0 last:pb-0"
                    >
                      <div className="space-y-0.5">
                        <p className="text-sm font-medium">
                          {submission.student?.name ?? 'Unknown Student'}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {submission.assignment?.title ?? '-'}
                        </p>
                      </div>
                      <Badge variant="secondary">Pending</Badge>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">All submissions have been graded.</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  )
}

TeachersOverviewPage.layout = [TeacherLayout]
