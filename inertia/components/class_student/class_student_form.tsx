import { type Data } from '@generated/data'
import { Form } from '@adonisjs/inertia/react'
import { Plus, Search } from 'lucide-react'
import React from 'react'
import { Badge } from '~/components/ui/badge'
import { Button, buttonVariants } from '~/components/ui/button'
import { Checkbox } from '~/components/ui/checkbox'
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
import { Field, FieldError, FieldGroup, FieldLabel } from '~/components/ui/field'
import { Input } from '~/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '~/components/ui/select'

interface ClassStudentFormProps {
  classStudent?: Data.ClassStudent | null
  classStudents: Data.ClassStudent[]
  classes: Data.Class[]
  students: Data.User[]
  open?: boolean
  onOpenChange?: (open: boolean) => void
  trigger?: React.ReactNode
}

function formatClassLabel(schoolClass: {
  name: string
  grade: number
  academicYear?: { year: number; semester: string } | null
}) {
  const yearLabel = schoolClass.academicYear
    ? ` (${schoolClass.academicYear.year} ${schoolClass.academicYear.semester === 'ODD' ? 'Odd' : 'Even'})`
    : ''
  return `Grade ${schoolClass.grade} - ${schoolClass.name}${yearLabel}`
}

export default function ClassStudentForm({
  classStudent,
  classStudents,
  classes,
  students,
  open: controlledOpen,
  onOpenChange,
  trigger,
}: ClassStudentFormProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(false)
  const isControlled = controlledOpen !== undefined
  const open = isControlled ? controlledOpen : uncontrolledOpen
  const setOpen = isControlled ? (onOpenChange ?? (() => {})) : setUncontrolledOpen
  const isEdit = Boolean(classStudent)

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {!isControlled &&
        (trigger ?? (
          <DialogTrigger className={buttonVariants()}>
            <Plus />
            Enroll Students
          </DialogTrigger>
        ))}
      <DialogContent className="sm:max-w-lg">
        <ClassStudentFormBody
          classStudent={classStudent}
          classStudents={classStudents}
          classes={classes}
          students={students}
          isEdit={isEdit}
          onSuccess={() => setOpen(false)}
        />
      </DialogContent>
    </Dialog>
  )
}

interface ClassStudentFormBodyProps {
  classStudent?: Data.ClassStudent | null
  classStudents: Data.ClassStudent[]
  classes: Data.Class[]
  students: Data.User[]
  isEdit: boolean
  onSuccess: () => void
}

function ClassStudentFormBody({
  classStudent,
  classStudents,
  classes,
  students,
  isEdit,
  onSuccess,
}: ClassStudentFormBodyProps) {
  const defaultClassId =
    classStudent?.classId ??
    classes.find((c) => c.academicYear?.isActive)?.id ??
    classes[0]?.id ??
    ''

  const [classId, setClassId] = React.useState(defaultClassId)
  const [selectedStudentIds, setSelectedStudentIds] = React.useState<string[]>([])
  const [studentSearch, setStudentSearch] = React.useState('')

  const selectedClass = React.useMemo(
    () => classes.find((c) => c.id === classId) ?? null,
    [classes, classId]
  )

  // Map studentId -> enrolled class name for the selected class's academic year
  const enrolledInSelectedYear = React.useMemo(() => {
    const map = new Map<string, string>()
    if (!selectedClass) return map

    for (const cs of classStudents) {
      if (cs.schoolClass?.academicYearId === selectedClass.academicYearId) {
        map.set(cs.studentId, cs.schoolClass.name)
      }
    }
    return map
  }, [classStudents, selectedClass])

  const filteredStudents = React.useMemo(() => {
    const q = studentSearch.trim().toLowerCase()
    if (!q) return students
    return students.filter(
      (s) => s.name.toLowerCase().includes(q) || s.identifier.toLowerCase().includes(q)
    )
  }, [students, studentSearch])

  const availableFilteredStudents = React.useMemo(
    () => filteredStudents.filter((s) => !enrolledInSelectedYear.has(s.id)),
    [filteredStudents, enrolledInSelectedYear]
  )

  function toggleStudent(studentId: string) {
    setSelectedStudentIds((prev) =>
      prev.includes(studentId) ? prev.filter((id) => id !== studentId) : [...prev, studentId]
    )
  }

  function handleSelectAllAvailable() {
    const availableIds = availableFilteredStudents.map((s) => s.id)
    const allSelected =
      availableIds.length > 0 && availableIds.every((id) => selectedStudentIds.includes(id))

    if (allSelected) {
      setSelectedStudentIds((prev) => prev.filter((id) => !availableIds.includes(id)))
    } else {
      setSelectedStudentIds((prev) => Array.from(new Set([...prev, ...availableIds])))
    }
  }

  return (
    <Form
      {...(isEdit
        ? {
            route: 'administrators.class_students.update' as const,
            routeParams: { id: classStudent!.id },
          }
        : {
            route: 'administrators.class_students.store' as const,
          })}
      onSuccess={({ flash }) => {
        if (flash.success) {
          onSuccess()
        }
      }}
      noValidate
      options={{ only: ['classStudents'] }}
    >
      {({ errors, processing, setError }) => (
        <>
          <DialogHeader>
            <DialogTitle>{isEdit ? 'Transfer Student Class' : 'Enroll Students'}</DialogTitle>
            <DialogDescription>
              {isEdit
                ? `Move ${classStudent?.student?.name ?? 'this student'} to another class.`
                : 'Select a target class and pick one or more students to enroll.'}
            </DialogDescription>
          </DialogHeader>
          <FieldGroup className="my-4">
            {isEdit && classStudent?.student && (
              <div className="rounded-md border bg-muted/40 px-3 py-2 text-sm">
                <span className="font-medium">{classStudent.student.name}</span>{' '}
                <span className="text-muted-foreground">({classStudent.student.identifier})</span>
              </div>
            )}

            <Field data-invalid={!!errors.classId}>
              <FieldLabel htmlFor="classId">Class</FieldLabel>
              <input type="hidden" name="classId" value={classId} />
              <Select
                value={classId}
                onValueChange={(value) => {
                  setClassId(value)
                  setSelectedStudentIds([])
                  setError('classId', '')
                }}
              >
                <SelectTrigger id="classId" aria-invalid={!!errors.classId}>
                  <SelectValue placeholder="Select class" />
                </SelectTrigger>
                <SelectContent>
                  {classes.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {formatClassLabel(c)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.classId && <FieldError>{errors.classId}</FieldError>}
            </Field>

            {!isEdit && (
              <Field data-invalid={!!errors.studentIds}>
                <div className="flex items-center justify-between">
                  <FieldLabel>Students ({selectedStudentIds.length} selected)</FieldLabel>
                  {availableFilteredStudents.length > 0 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="h-7 px-2 text-xs"
                      onClick={handleSelectAllAvailable}
                    >
                      {availableFilteredStudents.every((s) => selectedStudentIds.includes(s.id))
                        ? 'Deselect all'
                        : 'Select all available'}
                    </Button>
                  )}
                </div>

                {selectedStudentIds.map((id) => (
                  <input key={id} type="hidden" name="studentIds[]" value={id} />
                ))}

                <div className="relative">
                  <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    type="search"
                    value={studentSearch}
                    onChange={(e) => setStudentSearch(e.target.value)}
                    placeholder="Search students by name or NISN..."
                    className="pl-9"
                  />
                </div>

                <div className="max-h-56 divide-y overflow-y-auto rounded-md border">
                  {filteredStudents.length === 0 ? (
                    <div className="p-4 text-center text-sm text-muted-foreground">
                      No students found.
                    </div>
                  ) : (
                    filteredStudents.map((student) => {
                      const enrolledClassName = enrolledInSelectedYear.get(student.id)
                      const isChecked = selectedStudentIds.includes(student.id)
                      const isDisabled = Boolean(enrolledClassName)

                      return (
                        <label
                          key={student.id}
                          className={`flex items-center justify-between gap-3 px-3 py-2 text-sm ${
                            isDisabled
                              ? 'cursor-not-allowed opacity-60'
                              : 'cursor-pointer hover:bg-muted/50'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <Checkbox
                              checked={isChecked}
                              disabled={isDisabled}
                              onCheckedChange={() => {
                                toggleStudent(student.id)
                                setError('studentIds', '')
                              }}
                            />
                            <div>
                              <div className="font-medium">{student.name}</div>
                              <div className="text-xs text-muted-foreground">
                                {student.identifier}
                              </div>
                            </div>
                          </div>
                          {enrolledClassName && (
                            <Badge variant="secondary">In {enrolledClassName}</Badge>
                          )}
                        </label>
                      )
                    })
                  )}
                </div>
                {errors.studentIds && <FieldError>{errors.studentIds}</FieldError>}
              </Field>
            )}
          </FieldGroup>
          <DialogFooter className="mt-6">
            <DialogClose className={buttonVariants({ variant: 'ghost' })}>Cancel</DialogClose>
            <Button type="submit" disabled={processing}>
              {isEdit ? 'Save changes' : 'Enroll'}
            </Button>
          </DialogFooter>
        </>
      )}
    </Form>
  )
}
