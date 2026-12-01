import { Form } from '@adonisjs/inertia/react'
import { type Data } from '@generated/data'
import { ExternalLink } from 'lucide-react'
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
} from '~/components/ui/dialog'
import { Field, FieldError, FieldGroup, FieldLabel } from '~/components/ui/field'
import { Input } from '~/components/ui/input'
import { Textarea } from '~/components/ui/textarea'

interface SubmitAssignmentDialogProps {
  assignment: Data.Assignment | null
  submission?: Data.Submission | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

export default function SubmitAssignmentDialog({
  assignment,
  submission,
  open,
  onOpenChange,
}: SubmitAssignmentDialogProps) {
  const isGraded = Boolean(submission?.gradedAt)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        {assignment && (
          <>
            <DialogHeader>
              <DialogTitle>{assignment.title}</DialogTitle>
              <DialogDescription>
                Passing score: {assignment.passingScore}
                {assignment.dueAt
                  ? ` • Due ${new Date(assignment.dueAt).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}`
                  : ''}
              </DialogDescription>
            </DialogHeader>

            {assignment.instructions && (
              <div className="rounded-md border bg-muted/40 p-3 text-sm text-muted-foreground">
                {assignment.instructions}
              </div>
            )}

            {isGraded && submission ? (
              <div className="space-y-4">
                <div className="space-y-2 rounded-lg border p-3.5">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Grade</span>
                    <Badge
                      variant={
                        Number(submission.score) >= assignment.passingScore
                          ? 'default'
                          : 'destructive'
                      }
                    >
                      {Number(submission.score)} / 100
                    </Badge>
                  </div>
                  {submission.feedback && (
                    <div className="space-y-1">
                      <p className="text-xs font-medium text-muted-foreground">Teacher Feedback</p>
                      <p className="text-sm">{submission.feedback}</p>
                    </div>
                  )}
                  {submission.fileUrl && (
                    <div>
                      <a
                        href={submission.fileUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-sm text-primary hover:underline"
                      >
                        Your submitted file <ExternalLink className="size-3.5" />
                      </a>
                    </div>
                  )}
                  {submission.notes && (
                    <p className="text-xs text-muted-foreground">{submission.notes}</p>
                  )}
                </div>
                <DialogFooter>
                  <DialogClose className={buttonVariants({ variant: 'outline' })}>
                    Close
                  </DialogClose>
                </DialogFooter>
              </div>
            ) : (
              <Form
                key={assignment.id}
                route="students.assignments.submit"
                routeParams={{ assignmentId: assignment.id }}
                onSuccess={({ flash }) => {
                  if (flash.success) onOpenChange(false)
                }}
                noValidate
                options={{ only: ['submissions'] }}
              >
                {({ errors, processing, setError }) => (
                  <>
                    <FieldGroup className="my-2">
                      <Field data-invalid={!!errors.fileUrl}>
                        <FieldLabel htmlFor="submit-fileUrl">File / Link URL (optional)</FieldLabel>
                        <Input
                          id="submit-fileUrl"
                          name="fileUrl"
                          defaultValue={submission?.fileUrl ?? ''}
                          placeholder="https://drive.google.com/..."
                          onChange={() => setError('fileUrl', '')}
                        />
                        {errors.fileUrl && <FieldError>{errors.fileUrl}</FieldError>}
                      </Field>

                      <Field data-invalid={!!errors.notes}>
                        <FieldLabel htmlFor="submit-notes">Answer / Notes</FieldLabel>
                        <Textarea
                          id="submit-notes"
                          name="notes"
                          defaultValue={submission?.notes ?? ''}
                          placeholder="Write your answer or notes for the teacher..."
                          onChange={() => setError('notes', '')}
                        />
                        {errors.notes && <FieldError>{errors.notes}</FieldError>}
                      </Field>
                    </FieldGroup>

                    <DialogFooter className="mt-4">
                      <DialogClose className={buttonVariants({ variant: 'ghost' })}>
                        Cancel
                      </DialogClose>
                      <Button type="submit" disabled={processing}>
                        {submission ? 'Update Submission' : 'Submit Assignment'}
                      </Button>
                    </DialogFooter>
                  </>
                )}
              </Form>
            )}
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}
