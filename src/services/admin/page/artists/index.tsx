'use client'

import { useState } from 'react'
import { ArrowDownIcon, ArrowUpIcon, PlusIcon } from '@comwit/ui/icons'
import { Button } from '@/lib/components/ui/button'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/lib/components/ui/sheet'
import { Skeleton } from '@/lib/components/ui/skeleton'
import { clock, WEEKDAYS } from '@/lib/booking'
import type { ArtistInput } from '@/lib/salon'
import { cn } from '@/lib/utils'
import { AdminPage, AdminPageHeader, adminCard, moved } from '@/services/admin/_components'
import { useAdminArtist } from '@/services/admin/state/artist'
import { useAdminSalon } from '@/services/admin/state/salon'
import { ArtistForm } from './artist-form'

const blank = (): ArtistInput => ({
  name: '', role: '아티스트', line: '', designId: null, serviceIds: [], active: true,
  week: Array.from({ length: 7 }, (_, day) => ({ open: day > 1, opensAt: 660, closesAt: 1200 })),
})

export default function AdminArtists() {
  const artist = useAdminArtist((state) => ({ artists: state.artists.load(), actions: state.actions }))
  const salon = useAdminSalon((state) => ({ content: state.content.load() }))
  const photoOf = (id: string | null) => salon.content.data?.salon.designs.find((design) => design.id === id)?.image
  const [editing, setEditing] = useState<{ id: string | null; artist: ArtistInput } | null>(null)
  const { data, isSuccess, isError, error } = artist.artists
  return (
    <AdminPage>
      <AdminPageHeader title="아티스트와 시간표" action={<Button type="button" className="h-11 px-5" onClick={() => setEditing({ id: null, artist: blank() })}><PlusIcon /> 아티스트 추가</Button>} />
      {isError ? <p role="alert" className="text-body text-destructive">{error}</p> : null}
      <ul className="space-y-4">
        {!isSuccess && !isError ? [0, 1, 2].map((index) => <li key={index}><Skeleton className="h-44 w-full rounded-card" /></li>) : null}
        {data.map(({ id, ...item }, index) => {
          const image = item.portrait ?? photoOf(item.designId)
          const move = (to: number) => artist.actions.reorder(moved(data, index, to).map((other) => other.id))
          return (
            <li key={id} className={cn(adminCard, 'grid gap-5 p-4 sm:grid-cols-[7rem_1fr] sm:p-5', !item.active && 'bg-secondary')}>
              {image ? <img src={image.thumb ?? image.url} alt="" className="aspect-[4/5] w-24 rounded-[50%] object-cover sm:w-full" /> : <span className="hidden sm:block" />}
              <div className="flex min-w-0 flex-col">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-title-lg font-normal">{item.name}{item.active ? null : <span className="ml-2 text-label text-muted-foreground">숨김</span>}</h2>
                    <p className="mt-0.5 text-body-sm text-soft-foreground">{item.role} · {item.line}</p>
                  </div>
                  <span className="flex shrink-0">
                    <Button type="button" variant="ghost" size="icon" disabled={index === 0} onClick={() => move(index - 1)} aria-label={`${item.name} 앞으로`}><ArrowUpIcon /></Button>
                    <Button type="button" variant="ghost" size="icon" disabled={index === data.length - 1} onClick={() => move(index + 1)} aria-label={`${item.name} 뒤로`}><ArrowDownIcon /></Button>
                  </span>
                </div>
                <ul className="mt-4 grid grid-cols-7 gap-1 text-center text-caption tabular-nums" aria-label="일하는 요일">
                  {[1, 2, 3, 4, 5, 6, 0].map((day) => (
                    <li key={day} className={cn('rounded-control py-2', item.week[day].open ? 'bg-primary-surface text-primary-surface-foreground' : 'bg-secondary text-muted-foreground')}>
                      {WEEKDAYS[day]}
                      <span className="mt-0.5 hidden sm:block">{item.week[day].open ? `${clock(item.week[day].opensAt)}–${clock(item.week[day].closesAt)}` : '쉼'}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-4 flex flex-1 items-end justify-end">
                  <Button type="button" variant="outline" className="h-11 bg-card px-5" onClick={() => setEditing({ id, artist: item })} aria-label={`${item.name} 수정`}>수정</Button>
                </div>
              </div>
            </li>
          )
        })}
      </ul>
      <Sheet open={editing !== null} onOpenChange={(open) => !open && setEditing(null)}>
        <SheetContent side="right" glassVariant="frosted" className="flex w-full flex-col gap-0 bg-background p-0 sm:max-w-2xl">
          <SheetHeader className="border-b border-border px-6 py-5">
            <SheetTitle className="text-title-lg">{editing?.id ? `${editing.artist.name} 수정` : '아티스트 추가'}</SheetTitle>
            <SheetDescription className="sr-only">저장하면 사이트에 바로 보여요.</SheetDescription>
          </SheetHeader>
          {editing ? <ArtistForm key={editing.id} id={editing.id} initial={editing.artist} onClose={() => setEditing(null)} /> : null}
        </SheetContent>
      </Sheet>
    </AdminPage>
  )
}
