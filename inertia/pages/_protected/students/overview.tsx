import { type Data } from '@generated/data'
import { Link } from '@adonisjs/inertia/react'
import { Head } from '@inertiajs/react'
import { ArrowRight, Award, BookOpen, ClipboardCheck, ClipboardList } from 'lucide-react'
import { Badge } from '~/components/ui/badge'
import { Button } from '~/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '~/components/ui/card'
import StudentLayout from '~/layouts/student_layout'

interface StudentsOverviewPageProps {
  classSubjects: Data.ClassSubject[]
  stats: {
    subjects: number
    pendingAssignments: number
    gradedSubmissions: number
    attendancePresent: number
    attendanceTotal: number
  }
  upcomingAssignments: Data.Assignment[]
  recentGrades: Data.Submission[]
}

export default function StudentsOverviewPage({
  classSubjects,
  stats,
  upcomingAssignments,
  recentGrades,
}: StudentsOverviewPageProps) {
  const attendanceRate =
    stats.attendanceTotal > 0
      ? Math.round((stats.attendancePresent / stats.attendanceTotal) * 100)
      : null

  return (
    <>
      <Head title="Student Overview" />
      <div className="space-y-6">
        <div className="space-y-1">
          <h2 className="text-2xl font-bold tracking-tight">Student Overview</h2>
          <p className="text-sm text-muted-foreground">
            Track your enrolled subjects, upcoming assignments, grades, and attendance
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">My Subjects</CardTitle>
              <BookOpen className="size-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.subjects}</div>
              <Link
                route="students.classes.index"
                className="mt-1 inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
              >
                Browse classes <ArrowRight className="size-3" />
              </Link>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pending Tasks</CardTitle>
              <ClipboardList className="size-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.pendingAssignments}</div>
              <Link
                route="students.assignments.index"
                className="mt-1 inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
              >
                View assignments <ArrowRight className="size-3" />
              </Link>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Graded Work</CardTitle>
              <Award className="size-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.gradedSubmissions}</div>
              <Link
                route="students.assignments.index"
                className="mt-1 inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
              >
                View grades <ArrowRight className="size-3" />
              </Link>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Attendance</CardTitle>
              <ClipboardCheck className="size-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {attendanceRate !== null ? `${attendanceRate}%` : '-'}
              </div>
              <Link
                route="students.attendance.index"
                className="mt-1 inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
              >
                {stats.attendancePresent}/{stats.attendanceTotal} present{' '}
                <ArrowRight className="size-3" />
              </Link>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base">My Enrolled Subjects</CardTitle>
              <CardDescription>
                Click a subject to view materials, tasks, and attendance
              </CardDescription>
            </div>
            <Button variant="ghost" size="sm" asChild>
              <Link route="students.classes.index">View all</Link>
            </Button>
          </CardHeader>
          <CardContent>
            {classSubjects.length > 0 ? (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {classSubjects.map((cs) => (
                  <Link
                    key={cs.id}
                    route="students.classes.show"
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
                        {cs.teacher?.name ? `Teacher: ${cs.teacher.name}` : '-'}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">
                You are not enrolled in any classes yet.
              </p>
            )}
          </CardContent>
        </Card>

        <div className="grid gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-base">Pending Assignments</CardTitle>
                <CardDescription>Assignments you have not submitted yet</CardDescription>
              </div>
              <Button variant="ghost" size="sm" asChild>
                <Link route="students.assignments.index">View all</Link>
              </Button>
            </CardHeader>
            <CardContent>
              {upcomingAssignments.length > 0 ? (
                <div className="divide-y">
                  {upcomingAssignments.map((assignment) => (
                    <div
                      key={assignment.id}
                      className="flex items-center justify-between py-2.5 first:pt-0 last:pb-0"
                    >
                      <div className="space-y-0.5">
                        <Link
                          route="students.classes.show"
                          routeParams={{ id: assignment.classSubjectId }}
                          qs={{ tab: 'assignments' }}
                          className="text-sm font-medium hover:underline"
                        >
                          {assignment.title}
                        </Link>
                        <p className="text-xs text-muted-foreground">
                          {assignment.classSubject?.subject?.name ?? '-'}
                        </p>
                      </div>
                      <Badge variant="outline">
                        {assignment.dueAt
                          ? new Date(assignment.dueAt).toLocaleDateString()
                          : 'No deadline'}
                      </Badge>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">You are all caught up!</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-base">Recent Grades</CardTitle>
                <CardDescription>Latest graded submissions</CardDescription>
              </div>
              <Button variant="ghost" size="sm" asChild>
                <Link route="students.assignments.index">View all</Link>
              </Button>
            </CardHeader>
            <CardContent>
              {recentGrades.length > 0 ? (
                <div className="divide-y">
                  {recentGrades.map((sub) => {
                    const score = sub.score !== null ? Number(sub.score) : 0
                    const passing = sub.assignment?.passingScore ?? 65
                    return (
                      <div
                        key={sub.id}
                        className="flex items-center justify-between py-2.5 first:pt-0 last:pb-0"
                      >
                        <div className="space-y-0.5">
                          <p className="text-sm font-medium">{sub.assignment?.title ?? '-'}</p>
                          <p className="text-xs text-muted-foreground">
                            {sub.assignment?.classSubject?.subject?.name ?? '-'}
                          </p>
                        </div>
                        <Badge variant={score >= passing ? 'default' : 'destructive'}>
                          {score} / 100
                        </Badge>
                      </div>
                    )
                  })}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">No graded submissions yet.</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  )
}

StudentsOverviewPage.layout = [StudentLayout]
