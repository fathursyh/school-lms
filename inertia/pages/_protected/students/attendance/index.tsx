import { type Data } from '@generated/data'
import { Head, router } from '@inertiajs/react'
import { type ColumnDef } from '@tanstack/react-table'
import { CheckCircle2 } from 'lucide-react'
import React from 'react'
import { urlFor } from '~/client'
import { DataTable } from '~/components/shared/data_table'
import { Badge } from '~/components/ui/badge'
import { Button } from '~/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '~/components/ui/card'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '~/components/ui/select'
import StudentLayout from '~/layouts/student_layout'

interface StudentAttendanceIndexPageProps {
  sessions: Data.AttendanceSession[]
  records: Data.AttendanceRecord[]
  classSubjects: Data.ClassSubject[]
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

export default function StudentAttendanceIndexPage({
  sessions,
  records,
  classSubjects,
}: StudentAttendanceIndexPageProps) {
  const [classSubjectFilter, setClassSubjectFilter] = React.useState<string>('ALL')
  const [checkingInId, setCheckingInId] = React.useState<string | null>(null)

  const recordBySession = React.useMemo(
    () => new Map(records.map((r) => [r.attendanceSessionId, r])),
    [records]
  )

  const filteredSessions = React.useMemo(() => {
    if (classSubjectFilter === 'ALL') return sessions
    return sessions.filter((s) => s.classSubjectId === classSubjectFilter)
  }, [sessions, classSubjectFilter])

  const summary = React.useMemo(() => {
    let present = 0
    let sick = 0
    let permit = 0
    let absent = 0
    for (const r of records) {
      if (r.status === 'PRESENT') present++
      else if (r.status === 'SICK') sick++
      else if (r.status === 'PERMIT') permit++
      else if (r.status === 'ABSENT') absent++
    }
    return { present, sick, permit, absent }
  }, [records])

  const handleCheckIn = (sessionId: string) => {
    setCheckingInId(sessionId)
    router.post(
      urlFor('students.attendance.check_in', { sessionId }),
      {},
      {
        only: ['records'],
        onFinish: () => setCheckingInId(null),
      }
    )
  }

  const columns = React.useMemo<ColumnDef<Data.AttendanceSession>[]>(
    () => [
      {
        accessorKey: 'meetingNumber',
        header: 'Meeting',
        cell: ({ row }) => <Badge variant="secondary">#{row.original.meetingNumber}</Badge>,
      },
      {
        id: 'subject',
        accessorFn: (row) => row.classSubject?.subject?.name ?? '',
        header: 'Subject',
        cell: ({ row }) => (
          <div className="space-y-0.5">
            <p className="font-medium">{row.original.classSubject?.subject?.name ?? '-'}</p>
            <p className="text-xs text-muted-foreground">
              {row.original.title || `Meeting ${row.original.meetingNumber}`}
            </p>
          </div>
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
        header: 'Status',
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
      {
        id: 'notes',
        header: 'Notes',
        cell: ({ row }) => {
          const rec = recordBySession.get(row.original.id)
          return <span className="text-xs text-muted-foreground">{rec?.notes || '-'}</span>
        },
      },
    ],
    [recordBySession, checkingInId]
  )

  return (
    <>
      <Head title="Attendance" />
      <div className="space-y-6">
        <div className="space-y-1">
          <h2 className="text-2xl font-bold tracking-tight">My Attendance</h2>
          <p className="text-sm text-muted-foreground">
            Track your attendance records and check in to open sessions
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Present</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{summary.present}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Sick</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{summary.sick}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Permit</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{summary.permit}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Absent</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{summary.absent}</div>
            </CardContent>
          </Card>
        </div>

        <DataTable
          search={{ placeholder: 'Search subject or topic...' }}
          columns={columns}
          data={filteredSessions}
          actions={
            <Select value={classSubjectFilter} onValueChange={setClassSubjectFilter}>
              <SelectTrigger className="w-[200px]">
                <SelectValue placeholder="Subject" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Subjects</SelectItem>
                {classSubjects.map((cs) => (
                  <SelectItem key={cs.id} value={cs.id}>
                    {cs.subject?.name ?? '-'}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          }
        />
      </div>
    </>
  )
}

StudentAttendanceIndexPage.layout = [StudentLayout]
