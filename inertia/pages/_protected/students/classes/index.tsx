import { type Data } from '@generated/data'
import { Link } from '@adonisjs/inertia/react'
import { Head } from '@inertiajs/react'
import { ArrowRight, BookOpen, ClipboardList, Search, UserCheck } from 'lucide-react'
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
import StudentLayout from '~/layouts/student_layout'

interface StudentClassesIndexPageProps {
  classSubjects: Data.ClassSubject[]
  academicYears: Data.AcademicYear[]
}

export default function StudentClassesIndexPage({
  classSubjects,
  academicYears,
}: StudentClassesIndexPageProps) {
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
      const hay = [cs.subject?.name, cs.subject?.code, cs.teacher?.name, cs.schoolClass?.name]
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
            Open any subject to access learning materials, submit assignments, and check attendance
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="relative w-full max-w-sm">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search subject or teacher..."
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
            {filteredClassSubjects.map((cs) => (
              <Card key={cs.id} className="flex flex-col justify-between">
                <CardHeader className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="secondary">{cs.subject?.code ?? '-'}</Badge>
                    {cs.schoolClass?.academicYear && (
                      <Badge variant={cs.schoolClass.academicYear.isActive ? 'default' : 'outline'}>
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

                <CardContent className="space-y-3">
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <UserCheck className="size-3.5" />
                    <span>{cs.teacher?.name ?? 'Unassigned teacher'}</span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 rounded-lg border bg-muted/30 p-3 text-center">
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
                        Assignments
                      </div>
                      <p className="mt-0.5 text-sm font-semibold">{cs.assignmentsCount}</p>
                    </div>
                  </div>
                </CardContent>

                <CardFooter className="justify-end">
                  <Button size="sm" asChild>
                    <Link route="students.classes.show" routeParams={{ id: cs.id }}>
                      Open Subject
                      <ArrowRight className="ml-1.5 size-4" />
                    </Link>
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="py-12 text-center text-sm text-muted-foreground">
              No subjects found for the selected filter.
            </CardContent>
          </Card>
        )}
      </div>
    </>
  )
}

StudentClassesIndexPage.layout = [StudentLayout]
