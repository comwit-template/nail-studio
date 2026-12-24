'use client'

import { Skeleton } from '@/lib/components/ui/skeleton'
import { AdminPage, AdminPageHeader } from '@/services/admin/_components'
import { useAdminSalon } from '@/services/admin/state/salon'
import { SalonForm } from './salon-form'

export default function AdminSalon() {
  const salon = useAdminSalon((state) => ({ content: state.content.load(), busy: state.busy, actions: state.actions }))
  const { data, isError, error } = salon.content
  return (
    <AdminPage width="4xl">
      <AdminPageHeader title="매장 정보" />
      {isError ? <p role="alert" className="text-body text-destructive">{error}</p> : null}
      {data ? <SalonForm key={JSON.stringify(data.questions.map(({ id }) => id))} initial={data} busy={salon.busy} onSave={salon.actions.save} /> : isError ? null : <Skeleton className="h-96 w-full rounded-card" />}
    </AdminPage>
  )
}
