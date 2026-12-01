import { type Data } from '@generated/data'
import { Form } from '@adonisjs/inertia/react'
import { Plus } from 'lucide-react'
import React from 'react'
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
import { Field, FieldError, FieldGroup, FieldLabel } from '~/components/ui/field'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '~/components/ui/select'

interface ClassSubjectFormProps {
  classSubject?: Data.ClassSubject | null
  classes: Data.Class[]
  subjects: Data.Subject[]
  teachers: Data.User[]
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

export default function ClassSubjectForm({
  classSubject,
  classes,
  subjects,
  teachers,
  open: controlledOpen,
  onOpenChange,
  trigger,
}: ClassSubjectFormProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(false)
  const isControlled = controlledOpen !== undefined
  const open = isControlled ? controlledOpen : uncontrolledOpen
  const setOpen = isControlled ? (onOpenChange ?? (() => {})) : setUncontrolledOpen
  const isEdit = Boolean(classSubject)

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {!isControlled &&
        (trigger ?? (
          <DialogTrigger className={buttonVariants()}>
            <Plus />
            Assign Subject
          </DialogTrigger>
        ))}
      <DialogContent className="sm:max-w-md">
        <ClassSubjectFormBody
          classSubject={classSubject}
          classes={classes}
          subjects={subjects}
          teachers={teachers}
          isEdit={isEdit}
          onSuccess={() => setOpen(false)}
        />
      </DialogContent>
    </Dialog>
  )
}

interface ClassSubjectFormBodyProps {
  classSubject?: Data.ClassSubject | null
  classes: Data.Class[]
  subjects: Data.Subject[]
  teachers: Data.User[]
  isEdit: boolean
  onSuccess: () => void
}

function ClassSubjectFormBody({
  classSubject,
  classes,
  subjects,
  teachers,
  isEdit,
  onSuccess,
}: ClassSubjectFormBodyProps) {
  const defaultClassId =
    classSubject?.classId ??
    classes.find((c) => c.academicYear?.isActive)?.id ??
    classes[0]?.id ??
    ''

  const [classId, setClassId] = React.useState(defaultClassId)
  const [subjectId, setSubjectId] = React.useState(classSubject?.subjectId ?? subjects[0]?.id ?? '')
  const [teacherId, setTeacherId] = React.useState(classSubject?.teacherId ?? teachers[0]?.id ?? '')

  return (
    <Form
      {...(isEdit
        ? {
            route: 'administrators.class_subjects.update' as const,
            routeParams: { id: classSubject!.id },
          }
        : {
            route: 'administrators.class_subjects.store' as const,
          })}
      onSuccess={({ flash }) => {
        if (flash.success) {
          onSuccess()
        }
      }}
      noValidate
      options={{ only: ['classSubjects'] }}
    >
      {({ errors, processing, setError }) => (
        <>
          <DialogHeader>
            <DialogTitle>{isEdit ? 'Edit Class Subject' : 'Assign Subject to Class'}</DialogTitle>
            <DialogDescription>
              {isEdit
                ? 'Update the subject or teacher assigned to this class.'
                : 'Select a class, subject, and teacher to assign.'}
            </DialogDescription>
          </DialogHeader>
          <FieldGroup className="my-4">
            <Field data-invalid={!!errors.classId}>
              <FieldLabel htmlFor="classId">Class</FieldLabel>
              <input type="hidden" name="classId" value={classId} />
              <Select
                value={classId}
                onValueChange={(value) => {
                  setClassId(value)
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

            <Field data-invalid={!!errors.subjectId}>
              <FieldLabel htmlFor="subjectId">Subject</FieldLabel>
              <input type="hidden" name="subjectId" value={subjectId} />
              <Select
                value={subjectId}
                onValueChange={(value) => {
                  setSubjectId(value)
                  setError('subjectId', '')
                }}
              >
                <SelectTrigger id="subjectId" aria-invalid={!!errors.subjectId}>
                  <SelectValue placeholder="Select subject" />
                </SelectTrigger>
                <SelectContent>
                  {subjects.map((subject) => (
                    <SelectItem key={subject.id} value={subject.id}>
                      {subject.code} - {subject.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.subjectId && <FieldError>{errors.subjectId}</FieldError>}
            </Field>

            <Field data-invalid={!!errors.teacherId}>
              <FieldLabel htmlFor="teacherId">Teacher</FieldLabel>
              <input type="hidden" name="teacherId" value={teacherId} />
              <Select
                value={teacherId}
                onValueChange={(value) => {
                  setTeacherId(value)
                  setError('teacherId', '')
                }}
              >
                <SelectTrigger id="teacherId" aria-invalid={!!errors.teacherId}>
                  <SelectValue placeholder="Select teacher" />
                </SelectTrigger>
                <SelectContent>
                  {teachers.map((teacher) => (
                    <SelectItem key={teacher.id} value={teacher.id}>
                      {teacher.name} ({teacher.identifier})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.teacherId && <FieldError>{errors.teacherId}</FieldError>}
            </Field>
          </FieldGroup>
          <DialogFooter className="mt-8">
            <DialogClose className={buttonVariants({ variant: 'ghost' })}>Cancel</DialogClose>
            <Button type="submit" disabled={processing}>
              Save changes
            </Button>
          </DialogFooter>
        </>
      )}
    </Form>
  )
}
