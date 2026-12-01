import { Link } from '@adonisjs/inertia/react'
import { type Data } from '@generated/data'
import { Head, router } from '@inertiajs/react'
import { type ColumnDef } from '@tanstack/react-table'
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  ClipboardList,
  ExternalLink,
  Send,
} from 'lucide-react'
import React from 'react'
import { urlFor } from '~/client'
import { DataTable } from '~/components/shared/data_table'
import SubmitAssignmentDialog from '~/components/student/submit_assignment_dialog'
import { Badge } from '~/components/ui/badge'
import { Button } from '~/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '~/components/ui/tabs'
import StudentLayout from '~/layouts/student_layout'

interface StudentClassShowPageProps {
  classSubject: Data.ClassSubject
  materials: Data.Material[]
  assignments: Data.Assignment[]
  submissions: Data.Submission[]
  attendanceSessions: Data.AttendanceSession[]
  attendanceRecords: Data.AttendanceRecord[]
  initialTab: string
}

function formatDateTime(iso?: string | null) {
  if (!iso) return 'No due date'
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return 'No due date'
  return date.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })
}

function formatDate(iso?: string | null) {
  if (!iso) return '-'
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return iso
  return date.toLocaleDateString(undefined, { dateStyle: 'medium' })
}

function isSessionOpen(session: Data.AttendanceSession) {
  if (!session.openAt) return false
  const now = Date.now()
  const openMs = new Date(session.openAt).getTime()
  const closedMs = session.closedAt ? new Date(session.closedAt).getTime() : null
  if (Number.isNaN(openMs) || now < openMs) return false
  if (closedMs !== null && !Number.isNaN(closedMs) && now > closedMs) return false
  return true
}

function statusBadgeVariant(status: string): 'default' | 'secondary' | 'destructive' | 'outline' {
  if (status === 'PRESENT') return 'default'
  if (status === 'ABSENT') return 'destructive'
  if (status === 'SICK') return 'secondary'
  return 'outline'
}

export default function StudentClassShowPage({
  classSubject,
  materials,
  assignments,
  submissions,
  attendanceSessions,
  attendanceRecords,
  initialTab,
}: StudentClassShowPageProps) {
  const validTabs = ['materials', 'assignments', 'attendance']
  const [activeTab, setActiveTab] = React.useState(
    validTabs.includes(initialTab) ? initialTab : 'materials'
  )
  const [selectedAssignment, setSelectedAssignment] = React.useState<Data.Assignment | null>(null)
  const [checkingInId, setCheckingInId] = React.useState<string | null>(null)

  const submissionByAssignment = React.useMemo(
    () => new Map(submissions.map((s) => [s.assignmentId, s])),
    [submissions]
  )

  const recordBySession = React.useMemo(
    () => new Map(attendanceRecords.map((r) => [r.attendanceSessionId, r])),
    [attendanceRecords]
  )

  const handleCheckIn = (sessionId: string) => {
    setCheckingInId(sessionId)
    router.post(
      urlFor('students.attendance.check_in', { sessionId }),
      {},
      {
        only: ['attendanceRecords'],
        onFinish: () => setCheckingInId(null),
      }
    )
  }

  const materialColumns = React.useMemo<ColumnDef<Data.Material>[]>(
    () => [
      {
        id: 'rowNumber',
        header: 'No',
        cell: ({ row }) => row.index + 1,
      },
      {
        accessorKey: 'title',
        header: 'Title',
        cell: ({ row }) => (
          <div className="space-y-0.5">
            <p className="font-medium">{row.original.title}</p>
            {row.original.description && (
              <p className="line-clamp-2 max-w-xl text-xs text-muted-foreground">
                {row.original.description}
              </p>
            )}
          </div>
        ),
      },
      {
        accessorKey: 'filePath',
        header: 'Resource',
        cell: ({ row }) => {
          const path = row.original.filePath
          if (!path) return <span className="text-muted-foreground">-</span>
          const isUrl = /^https?:\/\//i.test(path)
          return isUrl ? (
            <a
              href={path}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-sm text-primary hover:underline"
            >
              Open resource <ExternalLink className="size-3.5" />
            </a>
          ) : (
            <span className="font-mono text-xs text-muted-foreground">{path}</span>
          )
        },
      },
    ],
    []
  )

  const assignmentColumns = React.useMemo<ColumnDef<Data.Assignment>[]>(
    () => [
      {
        id: 'rowNumber',
        header: 'No',
        cell: ({ row }) => row.index + 1,
      },
      {
        accessorKey: 'title',
        header: 'Assignment',
        cell: ({ row }) => (
          <div className="space-y-0.5">
            <p className="font-medium">{row.original.title}</p>
            {row.original.instructions && (
              <p className="line-clamp-1 max-w-md text-xs text-muted-foreground">
                {row.original.instructions}
              </p>
            )}
          </div>
        ),
      },
      {
        accessorKey: 'dueAt',
        header: 'Due Date',
        cell: ({ row }) => (
          <span className="text-sm text-muted-foreground">
            {formatDateTime(row.original.dueAt)}
          </span>
        ),
      },
      {
        id: 'status',
        header: 'Status / Score',
        cell: ({ row }) => {
          const sub = submissionByAssignment.get(row.original.id)
          if (!sub) return <Badge variant="outline">Not Submitted</Badge>
          if (sub.gradedAt && sub.score !== null) {
            const score = Number(sub.score)
            const passed = score >= row.original.passingScore
            return (
              <Badge variant={passed ? 'default' : 'destructive'}>
                Graded: {score} / {row.original.passingScore}
              </Badge>
            )
          }
          return <Badge variant="secondary">Submitted</Badge>
        },
      },
      {
        id: 'actions',
        header: () => <div className="text-right">Action</div>,
        cell: ({ row }) => {
          const sub = submissionByAssignment.get(row.original.id)
          return (
            <div className="flex justify-end">
              <Button
                variant={sub?.gradedAt ? 'outline' : 'default'}
                size="sm"
                onClick={() => setSelectedAssignment(row.original)}
              >
                <Send className="mr-1.5 size-3.5" />
                {sub?.gradedAt ? 'View Grade' : sub ? 'Edit Submission' : 'Submit'}
              </Button>
            </div>
          )
        },
      },
    ],
    [submissionByAssignment]
  )

  const attendanceColumns = React.useMemo<ColumnDef<Data.AttendanceSession>[]>(
    () => [
      {
        accessorKey: 'meetingNumber',
        header: 'Meeting',
        cell: ({ row }) => <Badge variant="secondary">#{row.original.meetingNumber}</Badge>,
      },
      {
        accessorKey: 'title',
        header: 'Topic',
        cell: ({ row }) => (
          <span className="font-medium">
            {row.original.title || `Meeting ${row.original.meetingNumber}`}
          </span>
        ),
      },
      {
        accessorKey: 'date',
        header: 'Date',
        cell: ({ row }) => (
          <span className="text-sm text-muted-foreground">{formatDate(row.original.date)}</span>
        ),
      },
      {
        id: 'status',
        header: 'My Status',
        cell: ({ row }) => {
          const rec = recordBySession.get(row.original.id)
          if (rec) {
            return <Badge variant={statusBadgeVariant(rec.status)}>{rec.status}</Badge>
          }
          if (isSessionOpen(row.original)) {
            return (
              <Button
                size="sm"
                onClick={() => handleCheckIn(row.original.id)}
                disabled={checkingInId === row.original.id}
              >
                <CheckCircle2 className="mr-1.5 size-3.5" />
                Check In
              </Button>
            )
          }
          return <span className="text-xs text-muted-foreground">Not recorded</span>
        },
      },
    ],
    [recordBySession, checkingInId]
  )

  const classLabel = classSubject.schoolClass
    ? `Grade ${classSubject.schoolClass.grade} - ${classSubject.schoolClass.name}`
    : 'Class'

  return (
    <>
      <Head title={classSubject.subject?.name ?? 'Class Detail'} />
      <div className="space-y-6">
        <div className="space-y-2">
          <Button variant="ghost" size="sm" className="-ml-2 h-7 px-2" asChild>
            <Link route="students.classes.index">
              <ArrowLeft className="mr-1.5 size-4" />
              Back to My Classes
            </Link>
          </Button>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-2xl font-bold tracking-tight">
              {classSubject.subject?.name ?? 'Subject'}
            </h2>
            <Badge variant="secondary">{classLabel}</Badge>
            {classSubject.schoolClass?.academicYear && (
              <Badge
                variant={classSubject.schoolClass.academicYear.isActive ? 'default' : 'outline'}
              >
                {classSubject.schoolClass.academicYear.year}{' '}
                {classSubject.schoolClass.academicYear.semester === 'ODD' ? 'Odd' : 'Even'}
              </Badge>
            )}
          </div>
          <p className="text-sm text-muted-foreground">
            Teacher: {classSubject.teacher?.name ?? 'Unassigned'}
          </p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
          <TabsList>
            <TabsTrigger value="materials" className="gap-1.5">
              <BookOpen className="size-4" />
              Materials ({materials.length})
            </TabsTrigger>
            <TabsTrigger value="assignments" className="gap-1.5">
              <ClipboardList className="size-4" />
              Assignments ({assignments.length})
            </TabsTrigger>
            <TabsTrigger value="attendance" className="gap-1.5">
              <ClipboardCheck className="size-4" />
              Attendance ({attendanceSessions.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="materials">
            <DataTable
              search={{ placeholder: 'Search materials...' }}
              columns={materialColumns}
              data={materials}
            />
          </TabsContent>

          <TabsContent value="assignments">
            <DataTable
              search={{ placeholder: 'Search assignments...' }}
              columns={assignmentColumns}
              data={assignments}
            />
          </TabsContent>

          <TabsContent value="attendance">
            <DataTable
              search={{ placeholder: 'Search meetings...' }}
              columns={attendanceColumns}
              data={attendanceSessions}
            />
          </TabsContent>
        </Tabs>
      </div>

      <SubmitAssignmentDialog
        assignment={selectedAssignment}
        submission={
          selectedAssignment ? (submissionByAssignment.get(selectedAssignment.id) ?? null) : null
        }
        open={Boolean(selectedAssignment)}
        onOpenChange={(open) => {
          if (!open) setSelectedAssignment(null)
        }}
      />
    </>
  )
}

StudentClassShowPage.layout = [StudentLayout]
