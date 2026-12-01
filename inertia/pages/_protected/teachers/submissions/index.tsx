import { Form } from '@adonisjs/inertia/react'
import { type Data } from '@generated/data'
import { Head } from '@inertiajs/react'
import { type Column, type ColumnDef } from '@tanstack/react-table'
import { ArrowDown, ArrowUp, ArrowUpDown, Award, ExternalLink } from 'lucide-react'
import React from 'react'
import { DataTable } from '~/components/shared/data_table'
import { Badge } from '~/components/ui/badge'
import { Button, buttonVariants } from '~/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '~/components/ui/dialog'
import { Field, FieldError, FieldGroup, FieldLabel } from '~/components/ui/field'
import { Input } from '~/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '~/components/ui/select'
import { Textarea } from '~/components/ui/textarea'
import TeacherLayout from '~/layouts/teacher_layout'

interface TeacherSubmissionsPageProps {
  submissions: Data.Submission[]
  assignments: Data.Assignment[]
  classSubjects: Data.ClassSubject[]
  initialAssignmentId: string | null
}

type StatusFilter = 'ALL' | 'PENDING' | 'GRADED'

function formatClassSubjectOption(cs: {
  schoolClass?: {
    name: string
    grade: number
    academicYear?: { year: number; semester: string } | null
  } | null
  subject?: { code: string; name: string } | null
}) {
  const cls = cs.schoolClass ? `Grade ${cs.schoolClass.grade} - ${cs.schoolClass.name}` : ''
  const sub = cs.subject ? `${cs.subject.code} (${cs.subject.name})` : ''
  return `${cls} — ${sub}`
}

export default function TeacherSubmissionsIndexPage({
  submissions,
  assignments,
  classSubjects,
  initialAssignmentId,
}: TeacherSubmissionsPageProps) {
  const [classSubjectFilter, setClassSubjectFilter] = React.useState<string>('ALL')
  const [assignmentFilter, setAssignmentFilter] = React.useState<string>(
    initialAssignmentId ?? 'ALL'
  )
  const [statusFilter, setStatusFilter] = React.useState<StatusFilter>('ALL')
  const [gradingSubmission, setGradingSubmission] = React.useState<Data.Submission | null>(null)

  const availableAssignments = React.useMemo(() => {
    if (classSubjectFilter === 'ALL') return assignments
    return assignments.filter((a) => a.classSubjectId === classSubjectFilter)
  }, [assignments, classSubjectFilter])

  const filteredSubmissions = React.useMemo(() => {
    return submissions.filter((item) => {
      if (classSubjectFilter !== 'ALL' && item.assignment?.classSubjectId !== classSubjectFilter) {
        return false
      }
      if (assignmentFilter !== 'ALL' && item.assignmentId !== assignmentFilter) {
        return false
      }
      if (statusFilter === 'PENDING' && item.gradedAt !== null) {
        return false
      }
      if (statusFilter === 'GRADED' && item.gradedAt === null) {
        return false
      }
      return true
    })
  }, [submissions, classSubjectFilter, assignmentFilter, statusFilter])

  const columns = React.useMemo<ColumnDef<Data.Submission>[]>(
    () => [
      {
        id: 'rowNumber',
        header: 'No',
        cell: ({ row }) => row.index + 1,
      },
      {
        id: 'student',
        accessorFn: (row) => row.student?.name ?? '',
        header: ({ column }) => <SortableHeader column={column} label="Student" />,
        cell: ({ row }) =>
          row.original.student ? (
            <div className="space-y-0.5">
              <p className="font-medium">{row.original.student.name}</p>
              <p className="text-xs text-muted-foreground">{row.original.student.identifier}</p>
            </div>
          ) : (
            <span className="text-muted-foreground">-</span>
          ),
      },
      {
        id: 'assignment',
        accessorFn: (row) => row.assignment?.title ?? '',
        header: ({ column }) => <SortableHeader column={column} label="Assignment" />,
        cell: ({ row }) => (
          <div className="space-y-0.5">
            <p className="font-medium">{row.original.assignment?.title ?? '-'}</p>
            {row.original.assignment?.classSubject && (
              <p className="text-xs text-muted-foreground">
                {formatClassSubjectOption(row.original.assignment.classSubject)}
              </p>
            )}
          </div>
        ),
      },
      {
        id: 'submission',
        header: 'Submission',
        cell: ({ row }) => {
          const { fileUrl, notes } = row.original
          return (
            <div className="space-y-1">
              {fileUrl && (
                <a
                  href={fileUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-sm text-primary hover:underline"
                >
                  View file <ExternalLink className="size-3.5" />
                </a>
              )}
              {notes && (
                <p className="line-clamp-1 max-w-xs text-xs text-muted-foreground">{notes}</p>
              )}
              {!fileUrl && !notes && <span className="text-muted-foreground">-</span>}
            </div>
          )
        },
      },
      {
        id: 'score',
        accessorFn: (row) => (row.score !== null ? Number(row.score) : -1),
        header: ({ column }) => <SortableHeader column={column} label="Score" />,
        cell: ({ row }) => {
          if (row.original.score === null) {
            return <Badge variant="secondary">Pending</Badge>
          }
          const numericScore = Number(row.original.score)
          const passingScore = row.original.assignment?.passingScore ?? 65
          const passed = numericScore >= passingScore
          return (
            <div className="flex items-center gap-1.5">
              <Badge variant={passed ? 'default' : 'destructive'}>{numericScore}</Badge>
              <span className="text-xs text-muted-foreground">/ {passingScore} min</span>
            </div>
          )
        },
      },
      {
        id: 'actions',
        header: () => <div className="text-right">Actions</div>,
        cell: ({ row }) => (
          <div className="flex justify-end">
            <Button variant="outline" size="sm" onClick={() => setGradingSubmission(row.original)}>
              <Award className="mr-1.5 size-4" />
              {row.original.gradedAt ? 'Edit Grade' : 'Grade'}
            </Button>
          </div>
        ),
      },
    ],
    []
  )

  return (
    <>
      <Head title="Grading Queue" />
      <div className="space-y-6">
        <div className="space-y-1">
          <h2 className="text-2xl font-bold tracking-tight">Grading Queue</h2>
          <p className="text-sm text-muted-foreground">
            Review student submissions across all your classes and assign scores and feedback
          </p>
        </div>

        <DataTable
          search={{ placeholder: 'Search student or assignment...' }}
          columns={columns}
          data={filteredSubmissions}
          actions={
            <div className="flex flex-wrap items-center gap-2">
              <Select
                value={classSubjectFilter}
                onValueChange={(value) => {
                  setClassSubjectFilter(value)
                  setAssignmentFilter('ALL')
                }}
              >
                <SelectTrigger className="w-[210px]">
                  <SelectValue placeholder="Class Subject" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Class Subjects</SelectItem>
                  {classSubjects.map((cs) => (
                    <SelectItem key={cs.id} value={cs.id}>
                      {formatClassSubjectOption(cs)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={assignmentFilter} onValueChange={setAssignmentFilter}>
                <SelectTrigger className="w-[190px]">
                  <SelectValue placeholder="Assignment" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Assignments</SelectItem>
                  {availableAssignments.map((a) => (
                    <SelectItem key={a.id} value={a.id}>
                      {a.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select
                value={statusFilter}
                onValueChange={(value) => setStatusFilter(value as StatusFilter)}
              >
                <SelectTrigger className="w-[130px]">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Status</SelectItem>
                  <SelectItem value="PENDING">Pending</SelectItem>
                  <SelectItem value="GRADED">Graded</SelectItem>
                </SelectContent>
              </Select>
            </div>
          }
        />
      </div>

      <Dialog
        open={Boolean(gradingSubmission)}
        onOpenChange={(open) => {
          if (!open) setGradingSubmission(null)
        }}
      >
        <DialogContent className="sm:max-w-md">
          {gradingSubmission && (
            <GradeSubmissionFormBody
              key={gradingSubmission.id}
              submission={gradingSubmission}
              onSuccess={() => setGradingSubmission(null)}
            />
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}

TeacherSubmissionsIndexPage.layout = [TeacherLayout]

function SortableHeader({ column, label }: { column: Column<Data.Submission>; label: string }) {
  const sorted = column.getIsSorted()
  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      className="-ml-3 h-8"
      onClick={() => column.toggleSorting(sorted === 'asc')}
    >
      {label}
      {sorted === 'asc' ? (
        <ArrowUp className="ml-1 size-4" />
      ) : sorted === 'desc' ? (
        <ArrowDown className="ml-1 size-4" />
      ) : (
        <ArrowUpDown className="ml-1 size-4 text-muted-foreground" />
      )}
    </Button>
  )
}

function GradeSubmissionFormBody({
  submission,
  onSuccess,
}: {
  submission: Data.Submission
  onSuccess: () => void
}) {
  return (
    <Form
      route="teachers.submissions.grade"
      routeParams={{ id: submission.id }}
      onSuccess={({ flash }) => {
        if (flash.success) onSuccess()
      }}
      noValidate
      options={{ only: ['submissions'] }}
    >
      {({ errors, processing, setError }) => (
        <>
          <DialogHeader>
            <DialogTitle>Grade Submission</DialogTitle>
            <DialogDescription>
              {submission.student?.name ?? 'Student'} —{' '}
              {submission.assignment?.title ?? 'Assignment'}
            </DialogDescription>
          </DialogHeader>
          <FieldGroup className="my-4">
            {(submission.fileUrl || submission.notes) && (
              <div className="space-y-1.5 rounded-md border bg-muted/40 p-3 text-sm">
                {submission.fileUrl && (
                  <div>
                    <a
                      href={submission.fileUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
                    >
                      Open submitted file <ExternalLink className="size-3.5" />
                    </a>
                  </div>
                )}
                {submission.notes && (
                  <p className="text-xs text-muted-foreground">{submission.notes}</p>
                )}
              </div>
            )}

            <Field data-invalid={!!errors.score}>
              <FieldLabel htmlFor="score">
                Score (0–100, passing: {submission.assignment?.passingScore ?? 65})
              </FieldLabel>
              <Input
                id="score"
                name="score"
                type="number"
                step="0.01"
                min={0}
                max={100}
                defaultValue={submission.score !== null ? Number(submission.score) : ''}
                placeholder="e.g. 85"
                onChange={() => setError('score', '')}
              />
              {errors.score && <FieldError>{errors.score}</FieldError>}
            </Field>

            <Field data-invalid={!!errors.feedback}>
              <FieldLabel htmlFor="feedback">Feedback (optional)</FieldLabel>
              <Textarea
                id="feedback"
                name="feedback"
                defaultValue={submission.feedback ?? ''}
                placeholder="Provide constructive feedback for the student..."
                onChange={() => setError('feedback', '')}
              />
              {errors.feedback && <FieldError>{errors.feedback}</FieldError>}
            </Field>
          </FieldGroup>
          <DialogFooter className="mt-6">
            <DialogClose className={buttonVariants({ variant: 'ghost' })}>Cancel</DialogClose>
            <Button type="submit" disabled={processing}>
              Save Grade
            </Button>
          </DialogFooter>
        </>
      )}
    </Form>
  )
}
