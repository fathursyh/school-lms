import { type Data } from '@generated/data'
import { Head, router } from '@inertiajs/react'
import { type Column, type ColumnDef } from '@tanstack/react-table'
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ArrowLeftRight,
  MoreHorizontal,
  Trash2,
} from 'lucide-react'
import React from 'react'
import { urlFor } from '~/client'
import ClassStudentForm from '~/components/class_student/class_student_form'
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

interface AdminClassStudentsPageProps {
  classStudents: Data.ClassStudent[]
  classes: Data.Class[]
  academicYears: Data.AcademicYear[]
  students: Data.User[]
}

function formatAcademicYear(year: { year: number; semester: string }) {
  return `${year.year} - ${year.semester === 'ODD' ? 'Odd' : 'Even'}`
}

export default function AdminClassStudentsIndexPage({
  classStudents,
  classes,
  academicYears,
  students,
}: AdminClassStudentsPageProps) {
  const activeAcademicYearId = academicYears.find((year) => year.isActive)?.id
  const [academicYearFilter, setAcademicYearFilter] = React.useState<string>(
    activeAcademicYearId ?? 'ALL'
  )
  const [classFilter, setClassFilter] = React.useState<string>('ALL')
  const [editingEnrollment, setEditingEnrollment] = React.useState<Data.ClassStudent | null>(null)
  const [deletingEnrollment, setDeletingEnrollment] = React.useState<Data.ClassStudent | null>(null)
  const [isDeleting, setIsDeleting] = React.useState(false)

  const availableClasses = React.useMemo(() => {
    if (academicYearFilter === 'ALL') return classes
    return classes.filter((c) => c.academicYearId === academicYearFilter)
  }, [classes, academicYearFilter])

  const filteredClassStudents = React.useMemo(() => {
    return classStudents.filter((item) => {
      if (academicYearFilter !== 'ALL' && item.schoolClass?.academicYearId !== academicYearFilter) {
        return false
      }
      if (classFilter !== 'ALL' && item.classId !== classFilter) {
        return false
      }
      return true
    })
  }, [classStudents, academicYearFilter, classFilter])

  const columns = React.useMemo<ColumnDef<Data.ClassStudent>[]>(
    () => [
      {
        id: 'rowNumber',
        header: 'No',
        cell: ({ row }) => row.index + 1,
      },
      {
        id: 'identifier',
        accessorFn: (row) => row.student?.identifier ?? '',
        header: ({ column }) => <SortableHeader column={column} label="NISN" />,
        cell: ({ row }) =>
          row.original.student ? (
            <Badge variant="secondary">{row.original.student.identifier}</Badge>
          ) : (
            <span className="text-muted-foreground">-</span>
          ),
      },
      {
        id: 'studentName',
        accessorFn: (row) => row.student?.name ?? '',
        header: ({ column }) => <SortableHeader column={column} label="Student" />,
        cell: ({ row }) => row.original.student?.name ?? '-',
      },
      {
        id: 'grade',
        accessorFn: (row) => row.schoolClass?.grade ?? -1,
        header: ({ column }) => <SortableHeader column={column} label="Grade" />,
        cell: ({ row }) =>
          row.original.schoolClass ? (
            `Grade ${row.original.schoolClass.grade}`
          ) : (
            <span className="text-muted-foreground">-</span>
          ),
      },
      {
        id: 'className',
        accessorFn: (row) => row.schoolClass?.name ?? '',
        header: ({ column }) => <SortableHeader column={column} label="Class" />,
        cell: ({ row }) =>
          row.original.schoolClass ? (
            <Badge variant="outline">{row.original.schoolClass.name}</Badge>
          ) : (
            <span className="text-muted-foreground">-</span>
          ),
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
            onTransfer={() => setEditingEnrollment(row.original)}
            onDelete={() => setDeletingEnrollment(row.original)}
          />
        ),
      },
    ],
    []
  )

  function handleDeleteConfirm() {
    if (!deletingEnrollment) return

    setIsDeleting(true)
    router.delete(urlFor('administrators.class_students.destroy', { id: deletingEnrollment.id }), {
      only: ['classStudents'],
      onSuccess: () => setDeletingEnrollment(null),
      onFinish: () => setIsDeleting(false),
    })
  }

  return (
    <>
      <Head title="Class Students" />
      <div className="space-y-6">
        <div className="space-y-1">
          <h2 className="text-2xl font-bold tracking-tight">Class Students</h2>
          <p className="text-sm text-muted-foreground">Manage student enrollments across classes</p>
        </div>
        <DataTable
          search={{ placeholder: 'Search students or classes...' }}
          columns={columns}
          data={filteredClassStudents}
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
              <ClassStudentForm
                classStudents={classStudents}
                classes={classes}
                students={students}
              />
            </div>
          }
        />
      </div>

      <ClassStudentForm
        classStudent={editingEnrollment}
        classStudents={classStudents}
        classes={classes}
        students={students}
        open={!!editingEnrollment}
        onOpenChange={(open) => {
          if (!open) setEditingEnrollment(null)
        }}
      />

      <Dialog
        open={!!deletingEnrollment}
        onOpenChange={(open) => {
          if (!open && !isDeleting) setDeletingEnrollment(null)
        }}
      >
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Remove Student</DialogTitle>
            <DialogDescription>
              Are you sure you want to remove{' '}
              <span className="font-medium text-foreground">
                {deletingEnrollment?.student?.name}
              </span>{' '}
              from class{' '}
              <span className="font-medium text-foreground">
                {deletingEnrollment?.schoolClass?.name}
              </span>
              ?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-4">
            <DialogClose asChild>
              <Button variant="ghost" disabled={isDeleting}>
                Cancel
              </Button>
            </DialogClose>
            <Button variant="destructive" disabled={isDeleting} onClick={handleDeleteConfirm}>
              {isDeleting ? 'Removing...' : 'Remove'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}

AdminClassStudentsIndexPage.layout = [AdminLayout]

function SortableHeader({ column, label }: { column: Column<Data.ClassStudent>; label: string }) {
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

function ActionMenu({ onTransfer, onDelete }: { onTransfer: () => void; onDelete: () => void }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button type="button" variant="ghost" size="icon" className="size-8">
          <span className="sr-only">Open menu</span>
          <MoreHorizontal className="size-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={onTransfer}>
          <ArrowLeftRight className="mr-2 size-4" />
          Transfer Class
        </DropdownMenuItem>
        <DropdownMenuItem onClick={onDelete} className="text-destructive focus:text-destructive">
          <Trash2 className="mr-2 size-4" />
          Remove
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
