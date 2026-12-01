import { type Data } from '@generated/data'
import { Head } from '@inertiajs/react'
import { type ColumnDef } from '@tanstack/react-table'
import { Send } from 'lucide-react'
import React from 'react'
import { DataTable } from '~/components/shared/data_table'
import SubmitAssignmentDialog from '~/components/student/submit_assignment_dialog'
import { Badge } from '~/components/ui/badge'
import { Button } from '~/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '~/components/ui/select'
import StudentLayout from '~/layouts/student_layout'

interface StudentAssignmentsIndexPageProps {
  assignments: Data.Assignment[]
  submissions: Data.Submission[]
  classSubjects: Data.ClassSubject[]
}

type StatusFilter = 'ALL' | 'PENDING' | 'SUBMITTED' | 'GRADED'

function formatDueAt(iso?: string | null) {
  if (!iso) return 'No due date'
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return 'No due date'
  return date.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })
}

export default function StudentAssignmentsIndexPage({
  assignments,
  submissions,
  classSubjects,
}: StudentAssignmentsIndexPageProps) {
  const [classSubjectFilter, setClassSubjectFilter] = React.useState<string>('ALL')
  const [statusFilter, setStatusFilter] = React.useState<StatusFilter>('ALL')
  const [selectedAssignment, setSelectedAssignment] = React.useState<Data.Assignment | null>(null)

  const submissionByAssignment = React.useMemo(
    () => new Map(submissions.map((s) => [s.assignmentId, s])),
    [submissions]
  )

  const filteredAssignments = React.useMemo(() => {
    return assignments.filter((a) => {
      if (classSubjectFilter !== 'ALL' && a.classSubjectId !== classSubjectFilter) return false
      const sub = submissionByAssignment.get(a.id)
      if (statusFilter === 'PENDING' && sub) return false
      if (statusFilter === 'SUBMITTED' && (!sub || sub.gradedAt !== null)) return false
      if (statusFilter === 'GRADED' && (!sub || sub.gradedAt === null)) return false
      return true
    })
  }, [assignments, classSubjectFilter, statusFilter, submissionByAssignment])

  const columns = React.useMemo<ColumnDef<Data.Assignment>[]>(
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
            <p className="text-xs text-muted-foreground">
              {row.original.classSubject?.subject?.name ?? '-'}
            </p>
          </div>
        ),
      },
      {
        accessorKey: 'dueAt',
        header: 'Due Date',
        cell: ({ row }) => (
          <span className="text-sm text-muted-foreground">{formatDueAt(row.original.dueAt)}</span>
        ),
      },
      {
        id: 'status',
        header: 'Status / Score',
        cell: ({ row }) => {
          const sub = submissionByAssignment.get(row.original.id)
          if (!sub) return <Badge variant="outline">Pending</Badge>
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

  return (
    <>
      <Head title="My Assignments" />
      <div className="space-y-6">
        <div className="space-y-1">
          <h2 className="text-2xl font-bold tracking-tight">My Assignments</h2>
          <p className="text-sm text-muted-foreground">
            Submit your work and track grades across all your subjects
          </p>
        </div>

        <DataTable
          search={{ placeholder: 'Search assignments...' }}
          columns={columns}
          data={filteredAssignments}
          actions={
            <div className="flex flex-wrap items-center gap-2">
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

              <Select
                value={statusFilter}
                onValueChange={(value) => setStatusFilter(value as StatusFilter)}
              >
                <SelectTrigger className="w-[140px]">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Status</SelectItem>
                  <SelectItem value="PENDING">Pending</SelectItem>
                  <SelectItem value="SUBMITTED">Submitted</SelectItem>
                  <SelectItem value="GRADED">Graded</SelectItem>
                </SelectContent>
              </Select>
            </div>
          }
        />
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

StudentAssignmentsIndexPage.layout = [StudentLayout]
