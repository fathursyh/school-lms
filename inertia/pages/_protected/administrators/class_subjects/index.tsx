import { type Data } from '@generated/data'
import { Head, router } from '@inertiajs/react'
import { type Column, type ColumnDef } from '@tanstack/react-table'
import { ArrowDown, ArrowUp, ArrowUpDown, MoreHorizontal, Pencil, Trash2 } from 'lucide-react'
import React from 'react'
import { urlFor } from '~/client'
import ClassSubjectForm from '~/components/class_subject/class_subject_form'
import { DataTable } from '~/components/shared/data_table'
import { Badge } from '~/components/ui/badge'
import { Button } from '~/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '~/components/ui/dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '~/components/ui/dropdown-menu'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '~/components/ui/select'
import AdminLayout from '~/layouts/admin_layout'

interface AdminClassSubjectsPageProps {
  classSubjects: Data.ClassSubject[]
  classes: Data.Class[]
  academicYears: Data.AcademicYear[]
  subjects: Data.Subject[]
  teachers: Data.User[]
}

function formatAcademicYear(year: { year: number; semester: string }) {
  return `${year.year} - ${year.semester === 'ODD' ? 'Odd' : 'Even'}`
}

export default function AdminClassSubjectsIndexPage({
  classSubjects,
  classes,
  academicYears,
  subjects,
  teachers,
}: AdminClassSubjectsPageProps) {
  const activeAcademicYearId = academicYears.find((year) => year.isActive)?.id
  const [academicYearFilter, setAcademicYearFilter] = React.useState<string>(
    activeAcademicYearId ?? 'ALL'
  )
  const [classFilter, setClassFilter] = React.useState<string>('ALL')
  const [subjectFilter, setSubjectFilter] = React.useState<string>('ALL')
  const [editingClassSubject, setEditingClassSubject] = React.useState<Data.ClassSubject | null>(
    null
  )
  const [deletingClassSubject, setDeletingClassSubject] = React.useState<Data.ClassSubject | null>(
    null
  )
  const [isDeleting, setIsDeleting] = React.useState(false)

  const availableClasses = React.useMemo(() => {
    if (academicYearFilter === 'ALL') return classes
    return classes.filter((c) => c.academicYearId === academicYearFilter)
  }, [classes, academicYearFilter])

  const filteredClassSubjects = React.useMemo(() => {
    return classSubjects.filter((item) => {
      if (academicYearFilter !== 'ALL' && item.schoolClass?.academicYearId !== academicYearFilter) {
        return false
      }
      if (classFilter !== 'ALL' && item.classId !== classFilter) {
        return false
      }
      if (subjectFilter !== 'ALL' && item.subjectId !== subjectFilter) {
        return false
      }
      return true
    })
  }, [classSubjects, academicYearFilter, classFilter, subjectFilter])

  const columns = React.useMemo<ColumnDef<Data.ClassSubject>[]>(
    () => [
      {
        id: 'rowNumber',
        header: 'No',
        cell: ({ row }) => row.index + 1,
      },
      {
        id: 'className',
        accessorFn: (row) => row.schoolClass?.name ?? '',
        header: ({ column }) => <SortableHeader column={column} label="Class" />,
        cell: ({ row }) =>
          row.original.schoolClass ? (
            <Badge variant="outline">
              Grade {row.original.schoolClass.grade} - {row.original.schoolClass.name}
            </Badge>
          ) : (
            <span className="text-muted-foreground">-</span>
          ),
      },
      {
        id: 'subject',
        accessorFn: (row) => row.subject?.name ?? '',
        header: ({ column }) => <SortableHeader column={column} label="Subject" />,
        cell: ({ row }) =>
          row.original.subject ? (
            <div className="flex items-center gap-2">
              <Badge variant="secondary">{row.original.subject.code}</Badge>
              <span>{row.original.subject.name}</span>
            </div>
          ) : (
            <span className="text-muted-foreground">-</span>
          ),
      },
      {
        id: 'teacher',
        accessorFn: (row) => row.teacher?.name ?? '',
        header: ({ column }) => <SortableHeader column={column} label="Teacher" />,
        cell: ({ row }) => row.original.teacher?.name ?? '-',
      },
      {
        id: 'academicYear',
        accessorFn: (row) =>
          row.schoolClass?.academicYear ? formatAcademicYear(row.schoolClass.academicYear) : '',
        header: 'Academic Year',
        cell: ({ row }) =>
          row.original.schoolClass?.academicYear ? (
            <div className="flex items-center gap-2">
              {formatAcademicYear(row.original.schoolClass.academicYear)}
              {row.original.schoolClass.academicYear.isActive && <Badge>Active</Badge>}
            </div>
          ) : (
            <span className="text-muted-foreground">-</span>
          ),
      },
      {
        id: 'actions',
        header: 'Actions',
        cell: ({ row }) => (
          <ActionMenu
            onEdit={() => setEditingClassSubject(row.original)}
            onDelete={() => setDeletingClassSubject(row.original)}
          />
        ),
      },
    ],
    []
  )

  function handleDeleteConfirm() {
    if (!deletingClassSubject) return

    setIsDeleting(true)
    router.delete(
      urlFor('administrators.class_subjects.destroy', { id: deletingClassSubject.id }),
      {
        only: ['classSubjects'],
        onSuccess: () => setDeletingClassSubject(null),
        onFinish: () => setIsDeleting(false),
      }
    )
  }

  return (
    <>
      <Head title="Class Subjects" />
      <div className="space-y-6">
        <div className="space-y-1">
          <h2 className="text-2xl font-bold tracking-tight">Class Subjects</h2>
          <p className="text-sm text-muted-foreground">
            Assign subjects and teachers to each class
          </p>
        </div>
        <DataTable
          search={{ placeholder: 'Search classes, subjects, or teachers...' }}
          columns={columns}
          data={filteredClassSubjects}
          actions={
            <div className="flex flex-wrap items-center gap-2">
              <Select
                value={academicYearFilter}
                onValueChange={(value) => {
                  setAcademicYearFilter(value)
                  setClassFilter('ALL')
                }}
              >
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="Academic Year" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Academic Years</SelectItem>
                  {academicYears.map((year) => (
                    <SelectItem key={year.id} value={year.id}>
                      {formatAcademicYear(year)}
                      {year.isActive ? ' (Active)' : ''}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={classFilter} onValueChange={setClassFilter}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Class" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Classes</SelectItem>
                  {availableClasses.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      Grade {c.grade} - {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={subjectFilter} onValueChange={setSubjectFilter}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Subject" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Subjects</SelectItem>
                  {subjects.map((subject) => (
                    <SelectItem key={subject.id} value={subject.id}>
                      {subject.code} - {subject.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <ClassSubjectForm classes={classes} subjects={subjects} teachers={teachers} />
            </div>
          }
        />
      </div>

      <ClassSubjectForm
        classSubject={editingClassSubject}
        classes={classes}
        subjects={subjects}
        teachers={teachers}
        open={!!editingClassSubject}
        onOpenChange={(open) => {
          if (!open) setEditingClassSubject(null)
        }}
      />

      <Dialog
        open={!!deletingClassSubject}
        onOpenChange={(open) => {
          if (!open && !isDeleting) setDeletingClassSubject(null)
        }}
      >
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Delete Class Subject</DialogTitle>
            <DialogDescription>
              Are you sure you want to remove{' '}
              <span className="font-medium text-foreground">
                {deletingClassSubject?.subject?.name}
              </span>{' '}
              from class{' '}
              <span className="font-medium text-foreground">
                {deletingClassSubject?.schoolClass?.name}
              </span>
              ? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-4">
            <DialogClose asChild>
              <Button variant="ghost" disabled={isDeleting}>
                Cancel
              </Button>
            </DialogClose>
            <Button variant="destructive" disabled={isDeleting} onClick={handleDeleteConfirm}>
              {isDeleting ? 'Deleting...' : 'Delete'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}

AdminClassSubjectsIndexPage.layout = [AdminLayout]

function SortableHeader({ column, label }: { column: Column<Data.ClassSubject>; label: string }) {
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

function ActionMenu({ onEdit, onDelete }: { onEdit: () => void; onDelete: () => void }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button type="button" variant="ghost" size="icon" className="size-8">
          <span className="sr-only">Open menu</span>
          <MoreHorizontal className="size-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={onEdit}>
          <Pencil className="mr-2 size-4" />
          Edit
        </DropdownMenuItem>
        <DropdownMenuItem onClick={onDelete} className="text-destructive focus:text-destructive">
          <Trash2 className="mr-2 size-4" />
          Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
