import { type Data } from '@generated/data'
import { Head } from '@inertiajs/react'
import { type Column, type ColumnDef } from '@tanstack/react-table'
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Award,
  CheckCircle2,
  ClipboardCheck,
  Download,
  GraduationCap,
} from 'lucide-react'
import React from 'react'
import { DataTable } from '~/components/shared/data_table'
import { Badge } from '~/components/ui/badge'
import { Button } from '~/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '~/components/ui/card'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '~/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '~/components/ui/tabs'
import AdminLayout from '~/layouts/admin_layout'

export interface StudentReportRow {
  id: string
  studentId: string
  studentIdentifier: string
  studentName: string
  studentEmail: string
  classId: string
  className: string
  grade: number
  academicYearId: string
  academicYearLabel: string
  submissionsCount: number
  gradedCount: number
  averageScore: number | null
  attendancePresent: number
  attendanceSick: number
  attendancePermit: number
  attendanceAbsent: number
  attendanceTotal: number
  attendanceRate: number | null
}

export interface SubjectReportRow {
  id: string
  classId: string
  className: string
  grade: number
  academicYearId: string
  academicYearLabel: string
  subjectCode: string
  subjectName: string
  teacherName: string
  assignmentsCount: number
  submissionsCount: number
  gradedCount: number
  averageScore: number | null
  sessionsCount: number
  attendanceRate: number | null
}

interface AdminReportsPageProps {
  academicYears: Data.AcademicYear[]
  classes: Data.Class[]
  studentReports: StudentReportRow[]
  subjectReports: SubjectReportRow[]
}

function formatAcademicYear(year: { year: number; semester: string }) {
  return `${year.year} - ${year.semester === 'ODD' ? 'Odd' : 'Even'}`
}

function getLetterGrade(score: number) {
  if (score >= 90) return 'A'
  if (score >= 80) return 'B'
  if (score >= 70) return 'C'
  if (score >= 60) return 'D'
  return 'E'
}

function ScoreBadge({ score }: { score: number | null }) {
  if (score === null) {
    return <span className="text-muted-foreground">-</span>
  }
  const variant = score >= 75 ? 'default' : score >= 60 ? 'secondary' : 'destructive'
  return (
    <Badge variant={variant}>
      {score.toFixed(1)} ({getLetterGrade(score)})
    </Badge>
  )
}

function downloadCsv(filename: string, headers: string[], rows: (string | number)[][]) {
  const escape = (val: string | number) => {
    const str = String(val)
    return /[",\n]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str
  }
  const csv = [headers.map(escape).join(','), ...rows.map((r) => r.map(escape).join(','))].join(
    '\n'
  )
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}

export default function AdminReportsIndexPage({
  academicYears,
  classes,
  studentReports,
  subjectReports,
}: AdminReportsPageProps) {
  const activeAcademicYearId = academicYears.find((y) => y.isActive)?.id
  const [academicYearFilter, setAcademicYearFilter] = React.useState<string>(
    activeAcademicYearId ?? 'ALL'
  )
  const [classFilter, setClassFilter] = React.useState<string>('ALL')
  const [activeTab, setActiveTab] = React.useState<'students' | 'subjects'>('students')

  const availableClasses = React.useMemo(() => {
    if (academicYearFilter === 'ALL') return classes
    return classes.filter((c) => c.academicYearId === academicYearFilter)
  }, [classes, academicYearFilter])

  const filteredStudentReports = React.useMemo(() => {
    return studentReports.filter((row) => {
      if (academicYearFilter !== 'ALL' && row.academicYearId !== academicYearFilter) return false
      if (classFilter !== 'ALL' && row.classId !== classFilter) return false
      return true
    })
  }, [studentReports, academicYearFilter, classFilter])

  const filteredSubjectReports = React.useMemo(() => {
    return subjectReports.filter((row) => {
      if (academicYearFilter !== 'ALL' && row.academicYearId !== academicYearFilter) return false
      if (classFilter !== 'ALL' && row.classId !== classFilter) return false
      return true
    })
  }, [subjectReports, academicYearFilter, classFilter])

  const summary = React.useMemo(() => {
    let gradedStudents = 0
    let scoreSum = 0
    let totalPresent = 0
    let totalAttendance = 0
    let totalSubmissions = 0
    let totalGraded = 0

    for (const row of filteredStudentReports) {
      if (row.averageScore !== null) {
        gradedStudents += 1
        scoreSum += row.averageScore
      }
      totalPresent += row.attendancePresent
      totalAttendance += row.attendanceTotal
      totalSubmissions += row.submissionsCount
      totalGraded += row.gradedCount
    }

    return {
      students: filteredStudentReports.length,
      averageScore: gradedStudents > 0 ? Math.round((scoreSum / gradedStudents) * 10) / 10 : null,
      attendanceRate:
        totalAttendance > 0 ? Math.round((totalPresent / totalAttendance) * 100) : null,
      totalSubmissions,
      totalGraded,
    }
  }, [filteredStudentReports])

  const studentColumns = React.useMemo<ColumnDef<StudentReportRow>[]>(
    () => [
      {
        id: 'rowNumber',
        header: 'No',
        cell: ({ row }) => row.index + 1,
      },
      {
        accessorKey: 'studentIdentifier',
        header: ({ column }) => <SortableHeader column={column} label="NISN" />,
        cell: ({ row }) => <Badge variant="secondary">{row.original.studentIdentifier}</Badge>,
      },
      {
        accessorKey: 'studentName',
        header: ({ column }) => <SortableHeader column={column} label="Student" />,
      },
      {
        accessorKey: 'className',
        header: ({ column }) => <SortableHeader column={column} label="Class" />,
        cell: ({ row }) => (
          <Badge variant="outline">
            Grade {row.original.grade} - {row.original.className}
          </Badge>
        ),
      },
      {
        accessorKey: 'gradedCount',
        header: ({ column }) => <SortableHeader column={column} label="Graded" />,
        cell: ({ row }) => `${row.original.gradedCount} / ${row.original.submissionsCount}`,
      },
      {
        accessorKey: 'averageScore',
        header: ({ column }) => <SortableHeader column={column} label="Avg Score" />,
        cell: ({ row }) => <ScoreBadge score={row.original.averageScore} />,
      },
      {
        accessorKey: 'attendanceRate',
        header: ({ column }) => <SortableHeader column={column} label="Attendance" />,
        cell: ({ row }) => {
          const r = row.original
          if (r.attendanceTotal === 0) {
            return <span className="text-muted-foreground">-</span>
          }
          return (
            <div className="flex items-center gap-2">
              <Badge variant={(r.attendanceRate ?? 0) >= 75 ? 'default' : 'destructive'}>
                {r.attendanceRate}%
              </Badge>
              <span className="text-xs text-muted-foreground">
                ({r.attendancePresent}P / {r.attendanceSick}S / {r.attendancePermit}I /{' '}
                {r.attendanceAbsent}A)
              </span>
            </div>
          )
        },
      },
    ],
    []
  )

  const subjectColumns = React.useMemo<ColumnDef<SubjectReportRow>[]>(
    () => [
      {
        id: 'rowNumber',
        header: 'No',
        cell: ({ row }) => row.index + 1,
      },
      {
        accessorKey: 'className',
        header: ({ column }) => <SortableHeader column={column} label="Class" />,
        cell: ({ row }) => (
          <Badge variant="outline">
            Grade {row.original.grade} - {row.original.className}
          </Badge>
        ),
      },
      {
        accessorKey: 'subjectName',
        header: ({ column }) => <SortableHeader column={column} label="Subject" />,
        cell: ({ row }) => (
          <div className="flex items-center gap-2">
            <Badge variant="secondary">{row.original.subjectCode}</Badge>
            <span>{row.original.subjectName}</span>
          </div>
        ),
      },
      {
        accessorKey: 'teacherName',
        header: ({ column }) => <SortableHeader column={column} label="Teacher" />,
      },
      {
        accessorKey: 'assignmentsCount',
        header: ({ column }) => <SortableHeader column={column} label="Assignments" />,
      },
      {
        accessorKey: 'averageScore',
        header: ({ column }) => <SortableHeader column={column} label="Avg Score" />,
        cell: ({ row }) => <ScoreBadge score={row.original.averageScore} />,
      },
      {
        accessorKey: 'attendanceRate',
        header: ({ column }) => <SortableHeader column={column} label="Attendance" />,
        cell: ({ row }) =>
          row.original.attendanceRate !== null ? (
            <Badge variant={row.original.attendanceRate >= 75 ? 'default' : 'destructive'}>
              {row.original.attendanceRate}% ({row.original.sessionsCount} sessions)
            </Badge>
          ) : (
            <span className="text-muted-foreground">-</span>
          ),
      },
    ],
    []
  )

  function handleExportCsv() {
    if (activeTab === 'students') {
      downloadCsv(
        'student-grades-attendance-report.csv',
        [
          'NISN',
          'Student',
          'Grade',
          'Class',
          'Academic Year',
          'Graded Submissions',
          'Total Submissions',
          'Average Score',
          'Present',
          'Sick',
          'Permit',
          'Absent',
          'Attendance Rate (%)',
        ],
        filteredStudentReports.map((r) => [
          r.studentIdentifier,
          r.studentName,
          r.grade,
          r.className,
          r.academicYearLabel,
          r.gradedCount,
          r.submissionsCount,
          r.averageScore ?? '',
          r.attendancePresent,
          r.attendanceSick,
          r.attendancePermit,
          r.attendanceAbsent,
          r.attendanceRate ?? '',
        ])
      )
    } else {
      downloadCsv(
        'subject-performance-report.csv',
        [
          'Grade',
          'Class',
          'Academic Year',
          'Subject Code',
          'Subject Name',
          'Teacher',
          'Assignments',
          'Graded Submissions',
          'Total Submissions',
          'Average Score',
          'Attendance Sessions',
          'Attendance Rate (%)',
        ],
        filteredSubjectReports.map((r) => [
          r.grade,
          r.className,
          r.academicYearLabel,
          r.subjectCode,
          r.subjectName,
          r.teacherName,
          r.assignmentsCount,
          r.gradedCount,
          r.submissionsCount,
          r.averageScore ?? '',
          r.sessionsCount,
          r.attendanceRate ?? '',
        ])
      )
    }
  }

  return (
    <>
      <Head title="Reports & Grades" />
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-2xl font-bold tracking-tight">Reports & Grades</h2>
            <p className="text-sm text-muted-foreground">
              Academic performance, assignment grades, and attendance summaries
            </p>
          </div>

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

            <Button variant="outline" onClick={handleExportCsv}>
              <Download className="mr-2 size-4" />
              Export CSV
            </Button>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Enrolled Students</CardTitle>
              <GraduationCap className="size-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{summary.students}</div>
              <p className="mt-1 text-xs text-muted-foreground">In selected filter</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Average Grade</CardTitle>
              <Award className="size-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {summary.averageScore !== null ? summary.averageScore.toFixed(1) : '-'}
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                {summary.averageScore !== null
                  ? `Grade ${getLetterGrade(summary.averageScore)}`
                  : 'No graded submissions yet'}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Attendance Rate</CardTitle>
              <ClipboardCheck className="size-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {summary.attendanceRate !== null ? `${summary.attendanceRate}%` : '-'}
              </div>
              <p className="mt-1 text-xs text-muted-foreground">Present out of recorded sessions</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Graded Submissions</CardTitle>
              <CheckCircle2 className="size-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {summary.totalGraded} / {summary.totalSubmissions}
              </div>
              <p className="mt-1 text-xs text-muted-foreground">Submissions reviewed by teachers</p>
            </CardContent>
          </Card>
        </div>

        <Tabs
          value={activeTab}
          onValueChange={(value) => setActiveTab(value as 'students' | 'subjects')}
        >
          <TabsList>
            <TabsTrigger value="students">Student Grades & Attendance</TabsTrigger>
            <TabsTrigger value="subjects">Subject Performance</TabsTrigger>
          </TabsList>

          <TabsContent value="students" className="mt-4">
            <DataTable
              search={{ placeholder: 'Search students or classes...' }}
              columns={studentColumns}
              data={filteredStudentReports}
              emptyMessage="No student report records found."
            />
          </TabsContent>

          <TabsContent value="subjects" className="mt-4">
            <DataTable
              search={{ placeholder: 'Search classes, subjects, or teachers...' }}
              columns={subjectColumns}
              data={filteredSubjectReports}
              emptyMessage="No subject performance records found."
            />
          </TabsContent>
        </Tabs>
      </div>
    </>
  )
}

AdminReportsIndexPage.layout = [AdminLayout]

function SortableHeader<TData>({ column, label }: { column: Column<TData>; label: string }) {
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
