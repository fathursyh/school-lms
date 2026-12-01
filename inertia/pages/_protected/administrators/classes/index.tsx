import { type Data } from '@generated/data'
import { Head, router } from '@inertiajs/react'
import { type Column, type ColumnDef } from '@tanstack/react-table'
import { ArrowDown, ArrowUp, ArrowUpDown, MoreHorizontal, Pencil, Trash2 } from 'lucide-react'
import React from 'react'
import { urlFor } from '~/client'
import ClassForm from '~/components/class/class_form'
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

interface AdminClassesPageProps {
  classes: Data.Class[]
  academicYears: Data.AcademicYear[]
  teachers: Data.User[]
}

function formatAcademicYear(year: { year: number; semester: string }) {
  return `${year.year} - ${year.semester === 'ODD' ? 'Odd' : 'Even'}`
}

export default function AdminClassesIndexPage({
  classes,
  academicYears,
  teachers,
}: AdminClassesPageProps) {
  const activeAcademicYearId = academicYears.find((year) => year.isActive)?.id
  const [academicYearFilter, setAcademicYearFilter] = React.useState<string>(
    activeAcademicYearId ?? 'ALL'
  )
  const [gradeFilter, setGradeFilter] = React.useState<string>('ALL')
  const [editingClass, setEditingClass] = React.useState<Data.Class | null>(null)
  const [deletingClass, setDeletingClass] = React.useState<Data.Class | null>(null)
  const [isDeleting, setIsDeleting] = React.useState(false)

  const grades = React.useMemo(() => {
    return Array.from(new Set(classes.map((item) => item.grade))).sort((a, b) => a - b)
  }, [classes])

  const filteredClasses = React.useMemo(() => {
    return classes.filter((item) => {
      if (academicYearFilter !== 'ALL' && item.academicYearId !== academicYearFilter) {
        return false
      }
      if (gradeFilter !== 'ALL' && String(item.grade) !== gradeFilter) {
        return false
      }
      return true
    })
  }, [classes, academicYearFilter, gradeFilter])

  const columns = React.useMemo<ColumnDef<Data.Class>[]>(
    () => [
      {
        id: 'rowNumber',
        header: 'No',
        cell: ({ row }) => row.index + 1,
      },
      {
        accessorKey: 'name',
        header: ({ column }) => <SortableHeader column={column} label="Name" />,
        cell: ({ row }) => <Badge variant="outline">{row.original.name}</Badge>,
      },
      {
        accessorKey: 'grade',
        header: ({ column }) => <SortableHeader column={column} label="Grade" />,
        cell: ({ row }) => `Grade ${row.original.grade}`,
      },
      {
        id: 'academicYear',
        accessorFn: (row) => (row.academicYear ? formatAcademicYear(row.academicYear) : ''),
        header: 'Academic Year',
        cell: ({ row }) =>
          row.original.academicYear ? (
            <div className="flex items-center gap-2">
              {formatAcademicYear(row.original.academicYear)}
              {row.original.academicYear.isActive && <Badge>Active</Badge>}
            </div>
          ) : (
            <span className="text-muted-foreground">-</span>
          ),
      },
      {
        id: 'homeroomTeacher',
        accessorFn: (row) => row.homeroomTeacher?.name ?? '',
        header: 'Homeroom Teacher',
        cell: ({ row }) =>
          row.original.homeroomTeacher?.name ?? (
            <span className="text-muted-foreground">Not assigned</span>
          ),
      },
      {
        accessorKey: 'studentsCount',
        header: ({ column }) => <SortableHeader column={column} label="Students" />,
        cell: ({ row }) => <Badge variant="secondary">{row.original.studentsCount}</Badge>,
      },
      {
        id: 'actions',
        header: 'Actions',
        cell: ({ row }) => (
          <ActionMenu
            onEdit={() => setEditingClass(row.original)}
            onDelete={() => setDeletingClass(row.original)}
          />
        ),
      },
    ],
    []
  )

  function handleDeleteConfirm() {
    if (!deletingClass) return

    setIsDeleting(true)
    router.delete(urlFor('administrators.classes.destroy', { id: deletingClass.id }), {
      only: ['classes'],
      onSuccess: () => setDeletingClass(null),
      onFinish: () => setIsDeleting(false),
    })
  }

  return (
    <>
      <Head title="Classes" />
      <div className="space-y-6">
        <div className="space-y-1">
          <h2 className="text-2xl font-bold tracking-tight">Classes</h2>
          <p className="text-sm text-muted-foreground">Manage school&apos;s classes</p>
        </div>
        <DataTable
          search={{ placeholder: 'Search classes...' }}
          columns={columns}
          data={filteredClasses}
          actions={
            <div className="flex flex-wrap items-center gap-2">
              <Select value={academicYearFilter} onValueChange={setAcademicYearFilter}>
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
              <Select value={gradeFilter} onValueChange={setGradeFilter}>
                <SelectTrigger className="w-32">
                  <SelectValue placeholder="Grade" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Grades</SelectItem>
                  {grades.map((grade) => (
                    <SelectItem key={grade} value={String(grade)}>
                      Grade {grade}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <ClassForm academicYears={academicYears} teachers={teachers} />
            </div>
          }
        />
      </div>

      <ClassForm
        schoolClass={editingClass}
        academicYears={academicYears}
        teachers={teachers}
        open={!!editingClass}
        onOpenChange={(open) => {
          if (!open) setEditingClass(null)
        }}
      />

      <Dialog
        open={!!deletingClass}
        onOpenChange={(open) => {
          if (!open && !isDeleting) setDeletingClass(null)
        }}
      >
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Delete Class</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete class{' '}
              <span className="font-medium text-foreground">{deletingClass?.name}</span>
              {deletingClass?.academicYear && (
                <> ({formatAcademicYear(deletingClass.academicYear)})</>
              )}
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

AdminClassesIndexPage.layout = [AdminLayout]

function SortableHeader({ column, label }: { column: Column<Data.Class>; label: string }) {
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
