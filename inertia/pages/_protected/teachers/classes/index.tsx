import { type Data } from '@generated/data'
import { Link } from '@adonisjs/inertia/react'
import { Head } from '@inertiajs/react'
import { ArrowRight, BookOpen, ClipboardList, FileCheck, Search, Users } from 'lucide-react'
import React from 'react'
import { Badge } from '~/components/ui/badge'
import { Button } from '~/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '~/components/ui/card'
import { Input } from '~/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '~/components/ui/select'
import TeacherLayout from '~/layouts/teacher_layout'

interface TeacherClassesIndexPageProps {
  classSubjects: Data.ClassSubject[]
  academicYears: Data.AcademicYear[]
  pendingCountsByClassSubject: Record<string, number>
  studentsCountByClassSubject: Record<string, number>
}

export default function TeacherClassesIndexPage({
  classSubjects,
  academicYears,
  pendingCountsByClassSubject,
  studentsCountByClassSubject,
}: TeacherClassesIndexPageProps) {
  const activeAcademicYearId = academicYears.find((y) => y.isActive)?.id
  const [academicYearFilter, setAcademicYearFilter] = React.useState<string>(
    activeAcademicYearId ?? 'ALL'
  )
  const [searchQuery, setSearchQuery] = React.useState('')

  const filteredClassSubjects = React.useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    return classSubjects.filter((cs) => {
      if (academicYearFilter !== 'ALL' && cs.schoolClass?.academicYearId !== academicYearFilter) {
        return false
      }
      if (!query) return true
      const hay = [
        cs.subject?.name,
        cs.subject?.code,
        cs.schoolClass?.name,
        cs.schoolClass ? `grade ${cs.schoolClass.grade}` : '',
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
      return hay.includes(query)
    })
  }, [classSubjects, academicYearFilter, searchQuery])

  return (
    <>
      <Head title="My Classes" />
      <div className="space-y-6">
        <div className="space-y-1">
          <h2 className="text-2xl font-bold tracking-tight">My Classes</h2>
          <p className="text-sm text-muted-foreground">
            Select a class to manage learning materials, assignments, and student submissions
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="relative w-full max-w-sm">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search class or subject..."
              className="pl-9"
            />
          </div>

          <Select value={academicYearFilter} onValueChange={setAcademicYearFilter}>
            <SelectTrigger className="w-[210px]">
              <SelectValue placeholder="Academic Year" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Academic Years</SelectItem>
              {academicYears.map((ay) => (
                <SelectItem key={ay.id} value={ay.id}>
                  {ay.year} - {ay.semester === 'ODD' ? 'Odd' : 'Even'}
                  {ay.isActive ? ' (Active)' : ''}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {filteredClassSubjects.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredClassSubjects.map((cs) => {
              const pending = pendingCountsByClassSubject[cs.id] ?? 0
              const studentCount = studentsCountByClassSubject[cs.id] ?? 0
              return (
                <Card key={cs.id} className="flex flex-col justify-between">
                  <CardHeader className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <Badge variant="secondary">{cs.subject?.code ?? '-'}</Badge>
                      {cs.schoolClass?.academicYear && (
                        <Badge
                          variant={cs.schoolClass.academicYear.isActive ? 'default' : 'outline'}
                        >
                          {cs.schoolClass.academicYear.year}{' '}
                          {cs.schoolClass.academicYear.semester === 'ODD' ? 'Odd' : 'Even'}
                        </Badge>
                      )}
                    </div>
                    <div>
                      <CardTitle className="text-lg">{cs.subject?.name ?? '-'}</CardTitle>
                      <CardDescription>
                        {cs.schoolClass
                          ? `Grade ${cs.schoolClass.grade} - ${cs.schoolClass.name}`
                          : '-'}
                      </CardDescription>
                    </div>
                  </CardHeader>

                  <CardContent>
                    <div className="grid grid-cols-3 gap-2 rounded-lg border bg-muted/30 p-3 text-center">
                      <div>
                        <div className="flex items-center justify-center gap-1 text-xs text-muted-foreground">
                          <Users className="size-3.5" />
                          Students
                        </div>
                        <p className="mt-0.5 text-sm font-semibold">{studentCount}</p>
                      </div>
                      <div>
                        <div className="flex items-center justify-center gap-1 text-xs text-muted-foreground">
                          <BookOpen className="size-3.5" />
                          Materials
                        </div>
                        <p className="mt-0.5 text-sm font-semibold">{cs.materialsCount}</p>
                      </div>
                      <div>
                        <div className="flex items-center justify-center gap-1 text-xs text-muted-foreground">
                          <ClipboardList className="size-3.5" />
                          Tasks
                        </div>
                        <p className="mt-0.5 text-sm font-semibold">{cs.assignmentsCount}</p>
                      </div>
                    </div>
                  </CardContent>

                  <CardFooter className="flex items-center justify-between gap-2">
                    {pending > 0 ? (
                      <Badge variant="destructive" className="gap-1">
                        <FileCheck className="size-3" />
                        {pending} to grade
                      </Badge>
                    ) : (
                      <span className="text-xs text-muted-foreground">All graded</span>
                    )}
                    <Button size="sm" asChild>
                      <Link route="teachers.classes.show" routeParams={{ id: cs.id }}>
                        Open Class
                        <ArrowRight className="ml-1.5 size-4" />
                      </Link>
                    </Button>
                  </CardFooter>
                </Card>
              )
            })}
          </div>
        ) : (
          <Card>
            <CardContent className="py-12 text-center text-sm text-muted-foreground">
              No classes match your current filter.
            </CardContent>
          </Card>
        )}
      </div>
    </>
  )
}

TeacherClassesIndexPage.layout = [TeacherLayout]
