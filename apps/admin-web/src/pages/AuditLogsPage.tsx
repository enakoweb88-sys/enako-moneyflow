import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { staffPath, staffRequest } from '@/staff'
import { useMock } from '@/mock/MockContext'

type Event = {
  id: number
  occurred_at: string
  email: string
  action: string
  detail: string
  alert: boolean
}

export function AuditLogsPage() {
  const { currentUser } = useMock()
  const [filter, setFilter] = useState('')
  const [query, setQuery] = useState('')
  const [before, setBefore] = useState<number>()
  const admin = currentUser.role === 'Administrator'
  const { data, error, refetch } = useQuery({
    queryKey: ['security-events', filter, query, before],
    queryFn: ({ signal }) =>
      staffRequest<Event[]>(
        staffPath +
          '/events?' +
          new URLSearchParams({
            search: query,
            login: String(filter === 'login'),
            alerts: String(filter === 'alerts'),
            ...(before ? { before: String(before) } : {}),
          }),
        signal
      ),
    enabled: admin,
    retry: false,
  })
  if (!admin) return <p>Only administrators can view staff security history.</p>
  return (
    <section className="mf-panel p-6 space-y-5">
      <p className="mf-eyebrow">Security</p>
      <h1 className="font-bold text-2xl">Staff audit history</h1>
      <form
        className="flex gap-3 flex-wrap"
        onSubmit={(e) => {
          e.preventDefault()
          const f = new FormData(e.currentTarget)
          setQuery(String(f.get('search') || ''))
          setFilter(String(f.get('filter')))
          setBefore(undefined)
        }}
      >
        <select className="rounded-lg border p-2" name="filter" aria-label="Event type">
          <option value="">All staff events</option>
          <option value="login">Successful sign-ins</option>
          <option value="alerts">Security alerts</option>
        </select>
        <input
          className="rounded-lg border p-2"
          name="search"
          placeholder="Search email or action"
          aria-label="Search history"
        />
        <button className="mf-primary">Filter</button>
        <button type="button" onClick={() => void refetch()}>
          Refresh
        </button>
      </form>
      {error ? (
        <p role="alert">{error.message}</p>
      ) : !data ? (
        <p>Loading history...</p>
      ) : !data.length ? (
        <p>No matching staff events.</p>
      ) : (
        data.map((e) => (
          <article key={e.id} className="border-t py-3 break-words">
            <p className="text-sm">
              {new Date(e.occurred_at).toLocaleString()} / {e.email}
            </p>
            <strong className={e.alert ? 'text-red-700' : ''}>{e.action.replace(/_/g, ' ')}</strong>
            <p>{e.detail}</p>
          </article>
        ))
      )}
      {before && <button onClick={() => setBefore(undefined)}>Newest</button>}
      {data?.length === 50 && (
        <button className="ml-4" onClick={() => setBefore(data[49].id)}>
          Older events
        </button>
      )}
    </section>
  )
}
