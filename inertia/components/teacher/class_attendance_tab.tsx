import { Form } from '@adonisjs/inertia/react'
import { type Data } from '@generated/data'
import { router } from '@inertiajs/react'
import { type ColumnDef } from '@tanstack/react-table'
import { CheckCheck, ClipboardCheck, MoreHorizontal, Pencil, Plus, Trash2 } from 'lucide-react'
import React from 'react'
import { urlFor } from '~/client'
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

type AttendanceStatus = 'PRESENT' | 'SICK' | 'PERMIT' | 'ABSENT'

interface ClassAttendanceTabProps {
  classSubjectId: string
  students: Data.User[]
  sessions: Data.AttendanceSession[]
}

function toDateInput(iso?: string | null) {
  if (!iso) return new Date().toISOString().slice(0, 10)
  return iso.slice(0, 10)
}

function toLocalDateTimeInput(iso?: string | null) {
  if (!iso) return ''
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

function formatDate(iso?: string | null) {
  if (!iso) return '-'
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return iso
  return date.toLocaleDateString(undefined, { dateStyle: 'medium' })
}

export default function ClassAttendanceTab({
  classSubjectId,
  students,
  sessions,
}: ClassAttendanceTabProps) {
  const [editingSession, setEditingSession] = React.useState<Data.AttendanceSession | null>(null)
  const [deletingSession, setDeletingSession] = React.useState<Data.AttendanceSession | null>(null)
  const [isDeleting, setIsDeleting] = React.useState(false)
  const [recordingSession, setRecordingSession] = React.useState<Data.AttendanceSession | null>(
    null
  )

  const nextMeetingNumber = React.useMemo(() => {
    if (sessions.length === 0) return 1
    return Math.max(...sessions.map((s) => s.meetingNumber)) + 1
  }, [sessions])

  const columns = React.useMemo<ColumnDef<Data.AttendanceSession>[]>(
    () => [
      {
        accessorKey: 'meetingNumber',
        header: 'Meeting',
        cell: ({ row }) => <Badge variant="secondary">#{row.original.meetingNumber}</Badge>,
      },
      {
        accessorKey: 'title',
        header: 'Topic / Title',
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
        id: 'summary',
        header: 'Attendance Summary',
        cell: ({ row }) => {
          const recs = row.original.records ?? []
          const present = recs.filter((r) => r.status === 'PRESENT').length
          const sick = recs.filter((r) => r.status === 'SICK').length
          const permit = recs.filter((r) => r.status === 'PERMIT').length
          const absent = recs.filter((r) => r.status === 'ABSENT').length
          if (recs.length === 0) {
            return <span className="text-xs text-muted-foreground">Not recorded yet</span>
          }
          return (
            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <Badge variant="default">{present} Present</Badge>
              {sick > 0 && <Badge variant="secondary">{sick} Sick</Badge>}
              {permit > 0 && <Badge variant="outline">{permit} Permit</Badge>}
              {absent > 0 && <Badge variant="destructive">{absent} Absent</Badge>}
            </div>
          )
        },
      },
      {
        id: 'actions',
        header: () => <div className="text-right">Actions</div>,
        cell: ({ row }) => (
          <div className="flex items-center justify-end gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setRecordingSession(row.original)}
              disabled={students.length === 0}
            >
              <ClipboardCheck className="mr-1.5 size-4" />
              Take Attendance
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="size-8">
                  <span className="sr-only">Open menu</span>
                  <MoreHorizontal className="size-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => setEditingSession(row.original)}>
                  <Pencil className="mr-2 size-4" />
                  Edit Session
                </DropdownMenuItem>
                <DropdownMenuItem
                  className="text-destructive focus:text-destructive"
                  onClick={() => setDeletingSession(row.original)}
                >
                  <Trash2 className="mr-2 size-4" />
                  Delete Session
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        ),
      },
    ],
    [students.length]
  )

  const handleDelete = () => {
    if (!deletingSession) return
    setIsDeleting(true)
    router.delete(
      urlFor('teachers.attendance.destroy', {
        classSubjectId,
        id: deletingSession.id,
      }),
      {
        only: ['attendanceSessions'],
        onFinish: () => {
          setIsDeleting(false)
          setDeletingSession(null)
        },
      }
    )
  }

  return (
    <>
      <DataTable
        search={{ placeholder: 'Search attendance sessions...' }}
        columns={columns}
        data={sessions}
        actions={
          <AttendanceSessionFormDialog
            classSubjectId={classSubjectId}
            defaultMeetingNumber={nextMeetingNumber}
          />
        }
      />

      <AttendanceSessionFormDialog
        classSubjectId={classSubjectId}
        session={editingSession}
        defaultMeetingNumber={nextMeetingNumber}
        open={Boolean(editingSession)}
        onOpenChange={(open) => {
          if (!open) setEditingSession(null)
        }}
      />

      <Dialog
        open={Boolean(deletingSession)}
        onOpenChange={(open) => {
          if (!open && !isDeleting) setDeletingSession(null)
        }}
      >
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Delete Attendance Session</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete Meeting #{deletingSession?.meetingNumber}?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-4">
            <DialogClose className={buttonVariants({ variant: 'ghost' })} disabled={isDeleting}>
              Cancel
            </DialogClose>
            <Button variant="destructive" onClick={handleDelete} disabled={isDeleting}>
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={Boolean(recordingSession)}
        onOpenChange={(open) => {
          if (!open) setRecordingSession(null)
        }}
      >
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-2xl">
          {recordingSession && (
            <TakeAttendanceBody
              key={recordingSession.id}
              classSubjectId={classSubjectId}
              session={recordingSession}
              students={students}
              onClose={() => setRecordingSession(null)}
            />
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}

function AttendanceSessionFormDialog({
  classSubjectId,
  session,
  defaultMeetingNumber,
  open: controlledOpen,
  onOpenChange,
}: {
  classSubjectId: string
  session?: Data.AttendanceSession | null
  defaultMeetingNumber: number
  open?: boolean
  onOpenChange?: (open: boolean) => void
}) {
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(false)
  const isControlled = controlledOpen !== undefined
  const open = isControlled ? controlledOpen : uncontrolledOpen
  const setOpen = isControlled ? (onOpenChange ?? (() => {})) : setUncontrolledOpen
  const isEdit = Boolean(session)

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {!isControlled && (
        <DialogTrigger className={buttonVariants()}>
          <Plus />
          New Session
        </DialogTrigger>
      )}
      <DialogContent className="sm:max-w-md">
        <Form
          key={session?.id ?? `new-session-${defaultMeetingNumber}`}
          {...(isEdit
            ? {
                route: 'teachers.attendance.update' as const,
                routeParams: { classSubjectId, id: session!.id },
              }
            : {
                route: 'teachers.attendance.store' as const,
                routeParams: { classSubjectId },
              })}
          onSuccess={({ flash }) => {
            if (flash.success) setOpen(false)
          }}
          noValidate
          options={{ only: ['attendanceSessions'] }}
        >
          {({ errors, processing, setError }) => (
            <>
              <DialogHeader>
                <DialogTitle>
                  {isEdit ? 'Edit Attendance Session' : 'Create Attendance Session'}
                </DialogTitle>
                <DialogDescription>
                  Set the meeting number, date, and optional self check-in window.
                </DialogDescription>
              </DialogHeader>
              <FieldGroup className="my-4">
                <div className="grid grid-cols-2 gap-3">
                  <Field data-invalid={!!errors.meetingNumber}>
                    <FieldLabel htmlFor="attendance-meetingNumber">Meeting #</FieldLabel>
                    <Input
                      id="attendance-meetingNumber"
                      name="meetingNumber"
                      type="number"
                      min={1}
                      max={100}
                      defaultValue={session?.meetingNumber ?? defaultMeetingNumber}
                      onChange={() => setError('meetingNumber', '')}
                    />
                    {errors.meetingNumber && <FieldError>{errors.meetingNumber}</FieldError>}
                  </Field>

                  <Field data-invalid={!!errors.date}>
                    <FieldLabel htmlFor="attendance-date">Date</FieldLabel>
                    <Input
                      id="attendance-date"
                      name="date"
                      type="date"
                      defaultValue={toDateInput(session?.date)}
                      onChange={() => setError('date', '')}
                    />
                    {errors.date && <FieldError>{errors.date}</FieldError>}
                  </Field>
                </div>

                <Field data-invalid={!!errors.title}>
                  <FieldLabel htmlFor="attendance-title">Topic / Title (optional)</FieldLabel>
                  <Input
                    id="attendance-title"
                    name="title"
                    defaultValue={session?.title ?? ''}
                    placeholder="e.g. Chapter 2 Discussion"
                    onChange={() => setError('title', '')}
                  />
                  {errors.title && <FieldError>{errors.title}</FieldError>}
                </Field>

                <div className="grid grid-cols-2 gap-3">
                  <Field data-invalid={!!errors.openAt}>
                    <FieldLabel htmlFor="attendance-openAt">Open At (optional)</FieldLabel>
                    <Input
                      id="attendance-openAt"
                      name="openAt"
                      type="datetime-local"
                      defaultValue={toLocalDateTimeInput(session?.openAt)}
                      onChange={() => setError('openAt', '')}
                    />
                    {errors.openAt && <FieldError>{errors.openAt}</FieldError>}
                  </Field>

                  <Field data-invalid={!!errors.closedAt}>
                    <FieldLabel htmlFor="attendance-closedAt">Closed At (optional)</FieldLabel>
                    <Input
                      id="attendance-closedAt"
                      name="closedAt"
                      type="datetime-local"
                      defaultValue={toLocalDateTimeInput(session?.closedAt)}
                      onChange={() => setError('closedAt', '')}
                    />
                    {errors.closedAt && <FieldError>{errors.closedAt}</FieldError>}
                  </Field>
                </div>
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

function TakeAttendanceBody({
  classSubjectId,
  session,
  students,
  onClose,
}: {
  classSubjectId: string
  session: Data.AttendanceSession
  students: Data.User[]
  onClose: () => void
}) {
  const [rows, setRows] = React.useState<
    Record<string, { status: AttendanceStatus; notes: string }>
  >(() => {
    const initial: Record<string, { status: AttendanceStatus; notes: string }> = {}
    const existingByStudent = new Map((session.records ?? []).map((r) => [r.studentId, r]))
    for (const student of students) {
      const existing = existingByStudent.get(student.id)
      initial[student.id] = {
        status: (existing?.status as AttendanceStatus) ?? 'PRESENT',
        notes: existing?.notes ?? '',
      }
    }
    return initial
  })
  const [saving, setSaving] = React.useState(false)

  const markAllPresent = () => {
    setRows((prev) => {
      const next = { ...prev }
      for (const student of students) {
        next[student.id] = { ...next[student.id], status: 'PRESENT' }
      }
      return next
    })
  }

  const handleSave = () => {
    setSaving(true)
    const records = students.map((student) => ({
      studentId: student.id,
      status: rows[student.id]?.status ?? 'PRESENT',
      notes: rows[student.id]?.notes || null,
    }))

    router.put(
      urlFor('teachers.attendance.save_records', {
        classSubjectId,
        id: session.id,
      }),
      { records },
      {
        only: ['attendanceSessions'],
        onSuccess: () => onClose(),
        onFinish: () => setSaving(false),
      }
    )
  }

  return (
    <>
      <DialogHeader>
        <DialogTitle>
          Take Attendance — Meeting #{session.meetingNumber}
          {session.title ? ` (${session.title})` : ''}
        </DialogTitle>
        <DialogDescription>{formatDate(session.date)}</DialogDescription>
      </DialogHeader>

      <div className="my-4 space-y-3">
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">{students.length} enrolled student(s)</p>
          <Button type="button" variant="outline" size="sm" onClick={markAllPresent}>
            <CheckCheck className="mr-1.5 size-4" />
            Mark All Present
          </Button>
        </div>

        <div className="divide-y rounded-lg border">
          {students.map((student) => {
            const current = rows[student.id] ?? { status: 'PRESENT' as AttendanceStatus, notes: '' }
            return (
              <div
                key={student.id}
                className="grid grid-cols-1 items-center gap-2 p-3 sm:grid-cols-[1fr_130px_1fr]"
              >
                <div className="space-y-0.5">
                  <p className="text-sm font-medium">{student.name}</p>
                  <p className="text-xs text-muted-foreground">{student.identifier}</p>
                </div>

                <Select
                  value={current.status}
                  onValueChange={(value) =>
                    setRows((prev) => ({
                      ...prev,
                      [student.id]: { ...current, status: value as AttendanceStatus },
                    }))
                  }
                >
                  <SelectTrigger className="h-8">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="PRESENT">Present</SelectItem>
                    <SelectItem value="SICK">Sick</SelectItem>
                    <SelectItem value="PERMIT">Permit</SelectItem>
                    <SelectItem value="ABSENT">Absent</SelectItem>
                  </SelectContent>
                </Select>

                <Input
                  className="h-8 text-xs"
                  placeholder="Optional notes..."
                  value={current.notes}
                  onChange={(e) =>
                    setRows((prev) => ({
                      ...prev,
                      [student.id]: { ...current, notes: e.target.value },
                    }))
                  }
                />
              </div>
            )
          })}
        </div>
      </div>

      <DialogFooter>
        <DialogClose className={buttonVariants({ variant: 'ghost' })} disabled={saving}>
          Cancel
        </DialogClose>
        <Button type="button" onClick={handleSave} disabled={saving}>
          Save Attendance
        </Button>
      </DialogFooter>
    </>
  )
}
