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
import { Input } from '~/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '~/components/ui/select'

const NO_TEACHER = 'NONE'

interface ClassFormProps {
  schoolClass?: Data.Class | null
  academicYears: Data.AcademicYear[]
  teachers: Data.User[]
  open?: boolean
  onOpenChange?: (open: boolean) => void
  trigger?: React.ReactNode
}

export default function ClassForm({
  schoolClass,
  academicYears,
  teachers,
  open: controlledOpen,
  onOpenChange,
  trigger,
}: ClassFormProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(false)
  const isControlled = controlledOpen !== undefined
  const open = isControlled ? controlledOpen : uncontrolledOpen
  const setOpen = isControlled ? (onOpenChange ?? (() => {})) : setUncontrolledOpen
  const isEdit = Boolean(schoolClass)

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {!isControlled &&
        (trigger ?? (
          <DialogTrigger className={buttonVariants()}>
            <Plus />
            Create New Class
          </DialogTrigger>
        ))}
      <DialogContent className="sm:max-w-md">
        {/* DialogContent unmounts when closed, so the body state resets on every open */}
        <ClassFormBody
          schoolClass={schoolClass}
          academicYears={academicYears}
          teachers={teachers}
          isEdit={isEdit}
          onSuccess={() => setOpen(false)}
        />
      </DialogContent>
    </Dialog>
  )
}

interface ClassFormBodyProps {
  schoolClass?: Data.Class | null
  academicYears: Data.AcademicYear[]
  teachers: Data.User[]
  isEdit: boolean
  onSuccess: () => void
}

function ClassFormBody({
  schoolClass,
  academicYears,
  teachers,
  isEdit,
  onSuccess,
}: ClassFormBodyProps) {
  const [academicYearId, setAcademicYearId] = React.useState(
    () =>
      schoolClass?.academicYearId ??
      academicYears.find((year) => year.isActive)?.id ??
      academicYears[0]?.id ??
      ''
  )
  const [homeroomTeacherId, setHomeroomTeacherId] = React.useState(
    schoolClass?.homeroomTeacherId ?? NO_TEACHER
  )

  return (
    <Form
      {...(isEdit
        ? {
            route: 'administrators.classes.update' as const,
            routeParams: { id: schoolClass!.id },
          }
        : {
            route: 'administrators.classes.store' as const,
          })}
      onSuccess={({ flash }) => {
        if (flash.success) {
          onSuccess()
        }
      }}
      noValidate
      options={{ only: ['classes'] }}
    >
      {({ errors, processing, setError }) => (
        <>
          <DialogHeader>
            <DialogTitle>{isEdit ? 'Edit Class' : 'Create New Class'}</DialogTitle>
            <DialogDescription>
              {isEdit
                ? 'Update the class details below. Click save when you are done.'
                : 'Add a new class here. Click save when you are done.'}
            </DialogDescription>
          </DialogHeader>
          <FieldGroup className="my-4">
            <Field data-invalid={!!errors.academicYearId}>
              <FieldLabel htmlFor="academicYearId">Academic Year</FieldLabel>
              <input type="hidden" name="academicYearId" value={academicYearId} />
              <Select
                value={academicYearId}
                onValueChange={(value) => {
                  setAcademicYearId(value)
                  setError('academicYearId', '')
                }}
              >
                <SelectTrigger id="academicYearId" aria-invalid={!!errors.academicYearId}>
                  <SelectValue placeholder="Select academic year" />
                </SelectTrigger>
                <SelectContent>
                  {academicYears.map((year) => (
                    <SelectItem key={year.id} value={year.id}>
                      {year.year} - {year.semester === 'ODD' ? 'Odd' : 'Even'}
                      {year.isActive ? ' (Active)' : ''}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.academicYearId && <FieldError>{errors.academicYearId}</FieldError>}
            </Field>
            <div className="grid grid-cols-2 gap-4">
              <Field data-invalid={!!errors.name}>
                <FieldLabel htmlFor="name">Name</FieldLabel>
                <Input
                  id="name"
                  name="name"
                  placeholder="e.g. 10-A"
                  defaultValue={schoolClass?.name ?? ''}
                  aria-invalid={!!errors.name}
                  onChange={() => setError('name', '')}
                />
                {errors.name && <FieldError>{errors.name}</FieldError>}
              </Field>
              <Field data-invalid={!!errors.grade}>
                <FieldLabel htmlFor="grade">Grade</FieldLabel>
                <Input
                  id="grade"
                  name="grade"
                  type="number"
                  min={1}
                  max={12}
                  placeholder="e.g. 10"
                  defaultValue={schoolClass?.grade ?? ''}
                  aria-invalid={!!errors.grade}
                  onChange={() => setError('grade', '')}
                />
                {errors.grade && <FieldError>{errors.grade}</FieldError>}
              </Field>
            </div>
            <Field data-invalid={!!errors.homeroomTeacherId}>
              <FieldLabel htmlFor="homeroomTeacherId">Homeroom Teacher</FieldLabel>
              <input
                type="hidden"
                name="homeroomTeacherId"
                value={homeroomTeacherId === NO_TEACHER ? '' : homeroomTeacherId}
              />
              <Select
                value={homeroomTeacherId}
                onValueChange={(value) => {
                  setHomeroomTeacherId(value)
                  setError('homeroomTeacherId', '')
                }}
              >
                <SelectTrigger id="homeroomTeacherId" aria-invalid={!!errors.homeroomTeacherId}>
                  <SelectValue placeholder="Select homeroom teacher" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={NO_TEACHER}>No homeroom teacher</SelectItem>
                  {teachers.map((teacher) => (
                    <SelectItem key={teacher.id} value={teacher.id}>
                      {teacher.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.homeroomTeacherId && <FieldError>{errors.homeroomTeacherId}</FieldError>}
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
