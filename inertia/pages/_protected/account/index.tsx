import { Form } from '@adonisjs/inertia/react'
import { Head, usePage } from '@inertiajs/react'
import { KeyRound, UserCheck } from 'lucide-react'
import React from 'react'
import { Badge } from '~/components/ui/badge'
import { Button } from '~/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '~/components/ui/card'
import { Field, FieldError, FieldGroup, FieldLabel } from '~/components/ui/field'
import { Input } from '~/components/ui/input'
import AdminLayout from '~/layouts/admin_layout'
import MainLayout from '~/layouts/main_layout'
import StudentLayout from '~/layouts/student_layout'
import TeacherLayout from '~/layouts/teacher_layout'

function getIdentifierLabel(role?: string) {
  if (role === 'STUDENT') return 'NISN'
  if (role === 'TEACHER') return 'NIP'
  return 'Identifier'
}

export default function AccountIndexPage() {
  const { user } = usePage().props

  const Layout = React.useMemo(() => {
    switch (user?.role) {
      case 'ADMIN':
        return AdminLayout
      case 'TEACHER':
        return TeacherLayout
      case 'STUDENT':
        return StudentLayout
      default:
        return MainLayout
    }
  }, [user?.role])

  return (
    <Layout>
      <Head title="Account Settings" />
      <div className="max-w-3xl space-y-6">
        <div className="space-y-1">
          <h2 className="text-2xl font-bold tracking-tight">Account Settings</h2>
          <p className="text-sm text-muted-foreground">
            Manage your profile information and account password
          </p>
        </div>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <UserCheck className="size-4 text-muted-foreground" />
                <CardTitle>Profile Information</CardTitle>
              </div>
              {user?.role && <Badge variant="secondary">{user.role}</Badge>}
            </div>
            <CardDescription>
              Update your display name and email address. Your school identifier and role are
              managed by administrators.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Form route="account.update_profile" noValidate>
              {({ errors, processing, setError }) => (
                <FieldGroup>
                  <Field>
                    <FieldLabel htmlFor="identifier">{getIdentifierLabel(user?.role)}</FieldLabel>
                    <Input id="identifier" value={user?.identifier ?? ''} disabled />
                  </Field>

                  <Field data-invalid={!!errors.name}>
                    <FieldLabel htmlFor="name">Name</FieldLabel>
                    <Input
                      id="name"
                      name="name"
                      defaultValue={user?.name ?? ''}
                      aria-invalid={!!errors.name}
                      onChange={() => setError('name', '')}
                    />
                    {errors.name && <FieldError>{errors.name}</FieldError>}
                  </Field>

                  <Field data-invalid={!!errors.email}>
                    <FieldLabel htmlFor="email">Email</FieldLabel>
                    <Input
                      id="email"
                      type="email"
                      name="email"
                      defaultValue={user?.email ?? ''}
                      aria-invalid={!!errors.email}
                      onChange={() => setError('email', '')}
                    />
                    {errors.email && <FieldError>{errors.email}</FieldError>}
                  </Field>

                  <div className="pt-2">
                    <Button type="submit" disabled={processing}>
                      {processing ? 'Saving...' : 'Save profile'}
                    </Button>
                  </div>
                </FieldGroup>
              )}
            </Form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <KeyRound className="size-4 text-muted-foreground" />
              <CardTitle>Change Password</CardTitle>
            </div>
            <CardDescription>
              Use a strong password with at least 6 characters to keep your account secure.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Form route="account.update_password" resetOnSuccess noValidate>
              {({ errors, processing, setError }) => (
                <FieldGroup>
                  <Field data-invalid={!!errors.currentPassword}>
                    <FieldLabel htmlFor="currentPassword">Current Password</FieldLabel>
                    <Input
                      id="currentPassword"
                      type="password"
                      name="currentPassword"
                      aria-invalid={!!errors.currentPassword}
                      onChange={() => setError('currentPassword', '')}
                    />
                    {errors.currentPassword && <FieldError>{errors.currentPassword}</FieldError>}
                  </Field>

                  <Field data-invalid={!!errors.password}>
                    <FieldLabel htmlFor="password">New Password</FieldLabel>
                    <Input
                      id="password"
                      type="password"
                      name="password"
                      aria-invalid={!!errors.password}
                      onChange={() => setError('password', '')}
                    />
                    {errors.password && <FieldError>{errors.password}</FieldError>}
                  </Field>

                  <Field data-invalid={!!errors.password_confirmation}>
                    <FieldLabel htmlFor="password_confirmation">Confirm New Password</FieldLabel>
                    <Input
                      id="password_confirmation"
                      type="password"
                      name="password_confirmation"
                      aria-invalid={!!errors.password_confirmation}
                      onChange={() => setError('password_confirmation', '')}
                    />
                    {errors.password_confirmation && (
                      <FieldError>{errors.password_confirmation}</FieldError>
                    )}
                  </Field>

                  <div className="pt-2">
                    <Button type="submit" disabled={processing}>
                      {processing ? 'Updating...' : 'Update password'}
                    </Button>
                  </div>
                </FieldGroup>
              )}
            </Form>
          </CardContent>
        </Card>
      </div>
    </Layout>
  )
}
