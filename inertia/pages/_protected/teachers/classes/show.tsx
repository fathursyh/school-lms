import { Form, Link } from '@adonisjs/inertia/react'
import { type Data } from '@generated/data'
import { Head, router } from '@inertiajs/react'
import { type Column, type ColumnDef } from '@tanstack/react-table'
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  ArrowUpDown,
  Award,
  BookOpen,
  ClipboardCheck,
  ClipboardList,
  ExternalLink,
  FileCheck,
  MoreHorizontal,
  Pencil,
  Plus,
  Trash2,
  Users,
} from 'lucide-react'
import React from 'react'
import { urlFor } from '~/client'
import { DataTable } from '~/components/shared/data_table'
import ClassAttendanceTab from '~/components/teacher/class_attendance_tab'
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
  DialogTrigger,
} from '~/components/ui/dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '~/components/ui/dropdown-menu'
import { Field, FieldError, FieldGroup, FieldLabel } from '~/components/ui/field'
import { Input } from '~/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '~/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '~/components/ui/tabs'
import { Textarea } from '~/components/ui/textarea'
import TeacherLayout from '~/layouts/teacher_layout'

interface TeacherClassShowPageProps {
  classSubject: Data.ClassSubject
  students: Data.User[]
  materials: Data.Material[]
  assignments: Data.Assignment[]
  submissions: Data.Submission[]
  attendanceSessions: Data.AttendanceSession[]
  initialTab: string
  initialAssignmentId: string | null
}

type SubmissionStatusFilter = 'ALL' | 'PENDING' | 'GRADED'

function toLocalDateTimeInput(iso?: string | null) {
  if (!iso) return ''
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

function formatDueAt(iso?: string | null) {
  if (!iso) return 'No due date'
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return 'No due date'
  return date.toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
}

export default function TeacherClassShowPage({
  classSubject,
  students,
  materials,
  assignments,
  submissions,
  attendanceSessions,
  initialTab,
  initialAssignmentId,
}: TeacherClassShowPageProps) {
  const validTabs = ['materials', 'assignments', 'submissions', 'attendance', 'students']
  const [activeTab, setActiveTab] = React.useState(
    validTabs.includes(initialTab) ? initialTab : 'materials'
  )

  const [editingMaterial, setEditingMaterial] = React.useState<Data.Material | null>(null)
  const [deletingMaterial, setDeletingMaterial] = React.useState<Data.Material | null>(null)
  const [isDeletingMaterial, setIsDeletingMaterial] = React.useState(false)

  const [editingAssignment, setEditingAssignment] = React.useState<Data.Assignment | null>(null)
  const [deletingAssignment, setDeletingAssignment] = React.useState<Data.Assignment | null>(null)
  const [isDeletingAssignment, setIsDeletingAssignment] = React.useState(false)

  const [assignmentFilter, setAssignmentFilter] = React.useState<string>(
    initialAssignmentId ?? 'ALL'
  )
  const [statusFilter, setStatusFilter] = React.useState<SubmissionStatusFilter>('ALL')
  const [gradingSubmission, setGradingSubmission] = React.useState<Data.Submission | null>(null)

  const pendingCount = React.useMemo(
    () => submissions.filter((s) => s.gradedAt === null).length,
    [submissions]
  )

  const filteredSubmissions = React.useMemo(() => {
    return submissions.filter((item) => {
      if (assignmentFilter !== 'ALL' && item.assignmentId !== assignmentFilter) return false
      if (statusFilter === 'PENDING' && item.gradedAt !== null) return false
      if (statusFilter === 'GRADED' && item.gradedAt === null) return false
      return true
    })
  }, [submissions, assignmentFilter, statusFilter])

  const materialColumns = React.useMemo<ColumnDef<Data.Material>[]>(
    () => [
      {
        id: 'rowNumber',
        header: 'No',
        cell: ({ row }) => row.index + 1,
      },
      {
        accessorKey: 'title',
        header: ({ column }) => <SortableHeader column={column} label="Title" />,
        cell: ({ row }) => (
          <div className="space-y-0.5">
            <p className="font-medium">{row.original.title}</p>
            {row.original.description && (
              <p className="line-clamp-1 max-w-lg text-xs text-muted-foreground">
                {row.original.description}
              </p>
            )}
          </div>
        ),
      },
      {
        accessorKey: 'filePath',
        header: 'Resource / File',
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
              Open link <ExternalLink className="size-3.5" />
            </a>
          ) : (
            <span className="font-mono text-xs text-muted-foreground">{path}</span>
          )
        },
      },
      {
        id: 'actions',
        header: () => <div className="text-right">Actions</div>,
        cell: ({ row }) => (
          <div className="flex justify-end">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="size-8">
                  <span className="sr-only">Open menu</span>
                  <MoreHorizontal className="size-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => setEditingMaterial(row.original)}>
                  <Pencil className="mr-2 size-4" />
                  Edit
                </DropdownMenuItem>
                <DropdownMenuItem
                  className="text-destructive focus:text-destructive"
                  onClick={() => setDeletingMaterial(row.original)}
                >
                  <Trash2 className="mr-2 size-4" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        ),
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
        header: ({ column }) => <SortableHeader column={column} label="Title" />,
        cell: ({ row }) => (
          <div className="space-y-0.5">
            <p className="font-medium">{row.original.title}</p>
            {row.original.instructions && (
              <p className="line-clamp-1 max-w-lg text-xs text-muted-foreground">
                {row.original.instructions}
              </p>
            )}
          </div>
        ),
      },
      {
        accessorKey: 'passingScore',
        header: ({ column }) => <SortableHeader column={column} label="Passing Score" />,
        cell: ({ row }) => <Badge variant="outline">{row.original.passingScore}</Badge>,
      },
      {
        accessorKey: 'dueAt',
        header: ({ column }) => <SortableHeader column={column} label="Due Date" />,
        cell: ({ row }) => (
          <span className="text-sm text-muted-foreground">{formatDueAt(row.original.dueAt)}</span>
        ),
      },
      {
        accessorKey: 'submissionsCount',
        header: 'Submissions',
        cell: ({ row }) => (
          <Button
            type="button"
            variant="link"
            size="sm"
            className="h-auto p-0 font-medium"
            onClick={() => {
              setAssignmentFilter(row.original.id)
              setActiveTab('submissions')
            }}
          >
            <FileCheck className="mr-1 size-3.5" />
            {row.original.submissionsCount}
          </Button>
        ),
      },
      {
        id: 'actions',
        header: () => <div className="text-right">Actions</div>,
        cell: ({ row }) => (
          <div className="flex justify-end">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="size-8">
                  <span className="sr-only">Open menu</span>
                  <MoreHorizontal className="size-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => setEditingAssignment(row.original)}>
                  <Pencil className="mr-2 size-4" />
                  Edit
                </DropdownMenuItem>
                <DropdownMenuItem
                  className="text-destructive focus:text-destructive"
                  onClick={() => setDeletingAssignment(row.original)}
                >
                  <Trash2 className="mr-2 size-4" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        ),
      },
    ],
    []
  )

  const submissionColumns = React.useMemo<ColumnDef<Data.Submission>[]>(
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
          <span className="font-medium">{row.original.assignment?.title ?? '-'}</span>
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

  const studentColumns = React.useMemo<ColumnDef<Data.User>[]>(
    () => [
      {
        id: 'rowNumber',
        header: 'No',
        cell: ({ row }) => row.index + 1,
      },
      {
        accessorKey: 'identifier',
        header: ({ column }) => <SortableHeader column={column} label="Identifier" />,
      },
      {
        accessorKey: 'name',
        header: ({ column }) => <SortableHeader column={column} label="Name" />,
      },
      {
        accessorKey: 'email',
        header: 'Email',
      },
    ],
    []
  )

  const handleDeleteMaterial = () => {
    if (!deletingMaterial) return
    setIsDeletingMaterial(true)
    router.delete(
      urlFor('teachers.materials.destroy', {
        classSubjectId: classSubject.id,
        id: deletingMaterial.id,
      }),
      {
        only: ['materials'],
        onFinish: () => {
          setIsDeletingMaterial(false)
          setDeletingMaterial(null)
        },
      }
    )
  }

  const handleDeleteAssignment = () => {
    if (!deletingAssignment) return
    setIsDeletingAssignment(true)
    router.delete(
      urlFor('teachers.assignments.destroy', {
        classSubjectId: classSubject.id,
        id: deletingAssignment.id,
      }),
      {
        only: ['assignments', 'submissions'],
        onFinish: () => {
          setIsDeletingAssignment(false)
          setDeletingAssignment(null)
        },
      }
    )
  }

  const classLabel = classSubject.schoolClass
    ? `Grade ${classSubject.schoolClass.grade} - ${classSubject.schoolClass.name}`
    : 'Class'
  const subjectLabel = classSubject.subject
    ? `${classSubject.subject.code} • ${classSubject.subject.name}`
    : 'Subject'

  return (
    <>
      <Head title={`${classSubject.subject?.name ?? 'Class'} - ${classLabel}`} />
      <div className="space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2">
            <Button variant="ghost" size="sm" className="-ml-2 h-7 px-2" asChild>
              <Link route="teachers.classes.index">
                <ArrowLeft className="mr-1.5 size-4" />
                Back to My Classes
              </Link>
            </Button>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-2xl font-bold tracking-tight">
                {classSubject.subject?.name ?? 'Class Detail'}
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
            <p className="text-sm text-muted-foreground">{subjectLabel}</p>
          </div>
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
            <TabsTrigger value="submissions" className="gap-1.5">
              <FileCheck className="size-4" />
              Submissions ({submissions.length})
              {pendingCount > 0 && (
                <Badge variant="destructive" className="ml-1 px-1.5 py-0 text-[10px]">
                  {pendingCount}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="attendance" className="gap-1.5">
              <ClipboardCheck className="size-4" />
              Attendance ({attendanceSessions.length})
            </TabsTrigger>
            <TabsTrigger value="students" className="gap-1.5">
              <Users className="size-4" />
              Students ({students.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="materials">
            <DataTable
              search={{ placeholder: 'Search materials...' }}
              columns={materialColumns}
              data={materials}
              actions={<MaterialFormDialog classSubjectId={classSubject.id} />}
            />
          </TabsContent>

          <TabsContent value="assignments">
            <DataTable
              search={{ placeholder: 'Search assignments...' }}
              columns={assignmentColumns}
              data={assignments}
              actions={<AssignmentFormDialog classSubjectId={classSubject.id} />}
            />
          </TabsContent>

          <TabsContent value="submissions">
            <DataTable
              search={{ placeholder: 'Search student or assignment...' }}
              columns={submissionColumns}
              data={filteredSubmissions}
              actions={
                <div className="flex flex-wrap items-center gap-2">
                  <Select value={assignmentFilter} onValueChange={setAssignmentFilter}>
                    <SelectTrigger className="w-[200px]">
                      <SelectValue placeholder="Assignment" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ALL">All Assignments</SelectItem>
                      {assignments.map((a) => (
                        <SelectItem key={a.id} value={a.id}>
                          {a.title}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <Select
                    value={statusFilter}
                    onValueChange={(value) => setStatusFilter(value as SubmissionStatusFilter)}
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
          </TabsContent>

          <TabsContent value="attendance">
            <ClassAttendanceTab
              classSubjectId={classSubject.id}
              students={students}
              sessions={attendanceSessions}
            />
          </TabsContent>

          <TabsContent value="students">
            <DataTable
              search={{ placeholder: 'Search students...' }}
              columns={studentColumns}
              data={students}
            />
          </TabsContent>
        </Tabs>
      </div>

      {/* Edit Material Dialog */}
      <MaterialFormDialog
        classSubjectId={classSubject.id}
        material={editingMaterial}
        open={Boolean(editingMaterial)}
        onOpenChange={(open) => {
          if (!open) setEditingMaterial(null)
        }}
      />

      {/* Delete Material Dialog */}
      <Dialog
        open={Boolean(deletingMaterial)}
        onOpenChange={(open) => {
          if (!open && !isDeletingMaterial) setDeletingMaterial(null)
        }}
      >
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Delete Material</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete{' '}
              <span className="font-semibold text-foreground">{deletingMaterial?.title}</span>?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-4">
            <DialogClose
              className={buttonVariants({ variant: 'ghost' })}
              disabled={isDeletingMaterial}
            >
              Cancel
            </DialogClose>
            <Button
              variant="destructive"
              onClick={handleDeleteMaterial}
              disabled={isDeletingMaterial}
            >
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Assignment Dialog */}
      <AssignmentFormDialog
        classSubjectId={classSubject.id}
        assignment={editingAssignment}
        open={Boolean(editingAssignment)}
        onOpenChange={(open) => {
          if (!open) setEditingAssignment(null)
        }}
      />

      {/* Delete Assignment Dialog */}
      <Dialog
        open={Boolean(deletingAssignment)}
        onOpenChange={(open) => {
          if (!open && !isDeletingAssignment) setDeletingAssignment(null)
        }}
      >
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Delete Assignment</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete{' '}
              <span className="font-semibold text-foreground">{deletingAssignment?.title}</span>?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-4">
            <DialogClose
              className={buttonVariants({ variant: 'ghost' })}
              disabled={isDeletingAssignment}
            >
              Cancel
            </DialogClose>
            <Button
              variant="destructive"
              onClick={handleDeleteAssignment}
              disabled={isDeletingAssignment}
            >
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Grade Submission Dialog */}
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

TeacherClassShowPage.layout = [TeacherLayout]

function SortableHeader<T>({ column, label }: { column: Column<T>; label: string }) {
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

function MaterialFormDialog({
  classSubjectId,
  material,
  open: controlledOpen,
  onOpenChange,
}: {
  classSubjectId: string
  material?: Data.Material | null
  open?: boolean
  onOpenChange?: (open: boolean) => void
}) {
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(false)
  const isControlled = controlledOpen !== undefined
  const open = isControlled ? controlledOpen : uncontrolledOpen
  const setOpen = isControlled ? (onOpenChange ?? (() => {})) : setUncontrolledOpen
  const isEdit = Boolean(material)

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {!isControlled && (
        <DialogTrigger className={buttonVariants()}>
          <Plus />
          Add Material
        </DialogTrigger>
      )}
      <DialogContent className="sm:max-w-md">
        <Form
          key={material?.id ?? 'new-material'}
          {...(isEdit
            ? {
                route: 'teachers.materials.update' as const,
                routeParams: { classSubjectId, id: material!.id },
              }
            : {
                route: 'teachers.materials.store' as const,
                routeParams: { classSubjectId },
              })}
          onSuccess={({ flash }) => {
            if (flash.success) setOpen(false)
          }}
          noValidate
          options={{ only: ['materials'] }}
        >
          {({ errors, processing, setError }) => (
            <>
              <DialogHeader>
                <DialogTitle>{isEdit ? 'Edit Material' : 'Add Material'}</DialogTitle>
                <DialogDescription>
                  {isEdit
                    ? 'Update the learning material details.'
                    : 'Share a new learning material with students in this class.'}
                </DialogDescription>
              </DialogHeader>
              <FieldGroup className="my-4">
                <Field data-invalid={!!errors.title}>
                  <FieldLabel htmlFor="material-title">Title</FieldLabel>
                  <Input
                    id="material-title"
                    name="title"
                    defaultValue={material?.title ?? ''}
                    placeholder="e.g. Chapter 1: Introduction to Algebra"
                    onChange={() => setError('title', '')}
                  />
                  {errors.title && <FieldError>{errors.title}</FieldError>}
                </Field>

                <Field data-invalid={!!errors.filePath}>
                  <FieldLabel htmlFor="material-filePath">
                    Resource Link or File Path (optional)
                  </FieldLabel>
                  <Input
                    id="material-filePath"
                    name="filePath"
                    defaultValue={material?.filePath ?? ''}
                    placeholder="https://... or /uploads/chapter-1.pdf"
                    onChange={() => setError('filePath', '')}
                  />
                  {errors.filePath && <FieldError>{errors.filePath}</FieldError>}
                </Field>

                <Field data-invalid={!!errors.description}>
                  <FieldLabel htmlFor="material-description">Description (optional)</FieldLabel>
                  <Textarea
                    id="material-description"
                    name="description"
                    defaultValue={material?.description ?? ''}
                    placeholder="Summary or study notes for students..."
                    onChange={() => setError('description', '')}
                  />
                  {errors.description && <FieldError>{errors.description}</FieldError>}
                </Field>
              </FieldGroup>
              <DialogFooter className="mt-6">
                <DialogClose className={buttonVariants({ variant: 'ghost' })}>Cancel</DialogClose>
                <Button type="submit" disabled={processing}>
                  {isEdit ? 'Save changes' : 'Create'}
                </Button>
              </DialogFooter>
            </>
          )}
        </Form>
      </DialogContent>
    </Dialog>
  )
}

function AssignmentFormDialog({
  classSubjectId,
  assignment,
  open: controlledOpen,
  onOpenChange,
}: {
  classSubjectId: string
  assignment?: Data.Assignment | null
  open?: boolean
  onOpenChange?: (open: boolean) => void
}) {
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(false)
  const isControlled = controlledOpen !== undefined
  const open = isControlled ? controlledOpen : uncontrolledOpen
  const setOpen = isControlled ? (onOpenChange ?? (() => {})) : setUncontrolledOpen
  const isEdit = Boolean(assignment)

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {!isControlled && (
        <DialogTrigger className={buttonVariants()}>
          <Plus />
          Add Assignment
        </DialogTrigger>
      )}
      <DialogContent className="sm:max-w-md">
        <Form
          key={assignment?.id ?? 'new-assignment'}
          {...(isEdit
            ? {
                route: 'teachers.assignments.update' as const,
                routeParams: { classSubjectId, id: assignment!.id },
              }
            : {
                route: 'teachers.assignments.store' as const,
                routeParams: { classSubjectId },
              })}
          onSuccess={({ flash }) => {
            if (flash.success) setOpen(false)
          }}
          noValidate
          options={{ only: ['assignments'] }}
        >
          {({ errors, processing, setError }) => (
            <>
              <DialogHeader>
                <DialogTitle>{isEdit ? 'Edit Assignment' : 'Create Assignment'}</DialogTitle>
                <DialogDescription>
                  {isEdit
                    ? 'Update the assignment details and deadline.'
                    : 'Create a new assignment for students in this class.'}
                </DialogDescription>
              </DialogHeader>
              <FieldGroup className="my-4">
                <Field data-invalid={!!errors.title}>
                  <FieldLabel htmlFor="assignment-title">Title</FieldLabel>
                  <Input
                    id="assignment-title"
                    name="title"
                    defaultValue={assignment?.title ?? ''}
                    placeholder="e.g. Week 3 Practice Quiz"
                    onChange={() => setError('title', '')}
                  />
                  {errors.title && <FieldError>{errors.title}</FieldError>}
                </Field>

                <div className="grid grid-cols-2 gap-3">
                  <Field data-invalid={!!errors.passingScore}>
                    <FieldLabel htmlFor="assignment-passingScore">Passing Score</FieldLabel>
                    <Input
                      id="assignment-passingScore"
                      name="passingScore"
                      type="number"
                      min={0}
                      max={100}
                      defaultValue={assignment?.passingScore ?? 65}
                      onChange={() => setError('passingScore', '')}
                    />
                    {errors.passingScore && <FieldError>{errors.passingScore}</FieldError>}
                  </Field>

                  <Field data-invalid={!!errors.dueAt}>
                    <FieldLabel htmlFor="assignment-dueAt">Due Date (optional)</FieldLabel>
                    <Input
                      id="assignment-dueAt"
                      name="dueAt"
                      type="datetime-local"
                      defaultValue={toLocalDateTimeInput(assignment?.dueAt)}
                      onChange={() => setError('dueAt', '')}
                    />
                    {errors.dueAt && <FieldError>{errors.dueAt}</FieldError>}
                  </Field>
                </div>

                <Field data-invalid={!!errors.instructions}>
                  <FieldLabel htmlFor="assignment-instructions">Instructions (optional)</FieldLabel>
                  <Textarea
                    id="assignment-instructions"
                    name="instructions"
                    defaultValue={assignment?.instructions ?? ''}
                    placeholder="Write instructions for students..."
                    onChange={() => setError('instructions', '')}
                  />
                  {errors.instructions && <FieldError>{errors.instructions}</FieldError>}
                </Field>
              </FieldGroup>
              <DialogFooter className="mt-6">
                <DialogClose className={buttonVariants({ variant: 'ghost' })}>Cancel</DialogClose>
                <Button type="submit" disabled={processing}>
                  {isEdit ? 'Save changes' : 'Create'}
                </Button>
              </DialogFooter>
            </>
          )}
        </Form>
      </DialogContent>
    </Dialog>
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
              <FieldLabel htmlFor="grade-score">
                Score (0–100, passing: {submission.assignment?.passingScore ?? 65})
              </FieldLabel>
              <Input
                id="grade-score"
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
              <FieldLabel htmlFor="grade-feedback">Feedback (optional)</FieldLabel>
              <Textarea
                id="grade-feedback"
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
