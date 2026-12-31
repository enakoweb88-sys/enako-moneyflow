import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { staffPath, staffRequest } from '@/staff'
import { useMock } from '@/mock/MockContext'
import { ALL_ROLES } from '@/mock/data'

type Person = {
  id: string
  email: string
  role: string
  suspended: boolean
  last_login: string | null
}
type Invite = { id: string; email: string; role: string; expires_at: string }
type Directory = { people: Person[]; invites: Invite[]; minutes: number }
const field = 'border rounded-xl bg-white p-3 text-sm'
const options = ALL_ROLES.map((label) => (
  <option key={label} value={label.toLowerCase().replace(/ /g, '_')}>
    {label}
  </option>
))

export function AdministrationPage({ initialTab }: { initialTab?: 'users' | 'settings' }) {
  const { currentUser } = useMock()
  const [saving, setSaving] = useState(false)
  const [notice, setNotice] = useState('')
  const admin = currentUser.role === 'Administrator'
  const { data, error, refetch } = useQuery({
    queryKey: ['staff-directory'],
    queryFn: ({ signal }) => staffRequest<Directory>(staffPath, signal),
    enabled: admin,
    retry: false,
  })
  async function change(action: string, fields: Record<string, unknown>, message: string) {
    if (saving || !confirm(message)) return
    setSaving(true)
    setNotice('')
    try {
      const result = await staffRequest<{ emailStatus: string }>(staffPath, undefined, {
        action,
        ...fields,
      })
      const message = action === 'INVITE' ? 'Invitation created.' : 'Change saved.'
      setNotice(
        message +
          (result?.emailStatus === 'ACCEPTED'
            ? ' Email accepted by the mail provider.'
            : result?.emailStatus === 'NONE'
              ? ''
              : action === 'INVITE'
                ? ' Email delivery was not confirmed. Copy and share the private link below.'
                : ' Email delivery was not confirmed.')
      )
      await refetch()
    } catch (e) {
      setNotice(e instanceof Error ? e.message : 'Change failed.')
    } finally {
      setSaving(false)
    }
  }
  if (!admin) return <p>Only administrators can manage staff access.</p>
  if (error)
    return (
      <p role="alert">
        {error.message} <button onClick={() => void refetch()}>Retry</button>
      </p>
    )
  if (!data) return <p>Loading staff directory...</p>
  return (
    <section className="space-y-5">
      <p className="mf-eyebrow">Administration</p>
      {notice && (
        <p role="status" className="mf-panel p-4">
          {notice}
        </p>
      )}
      {initialTab === 'settings' ? (
        <form
          className="mf-panel p-6 space-y-4"
          onSubmit={(e) => {
            e.preventDefault()
            const minutes = Number(new FormData(e.currentTarget).get('minutes'))
            void change('TIMEOUT', { minutes }, 'Apply this timeout to all staff sessions?')
          }}
        >
          <h1 className="text-2xl font-bold">Session security</h1>
          <p>
            Authenticator verification is required. The current inactivity timeout is {data.minutes}{' '}
            minutes.
          </p>
          <label>
            Idle minutes (5 to 30){' '}
            <input
              name="minutes"
              className={field}
              type="number"
              required
              min={5}
              max={30}
              defaultValue={data.minutes}
            />
          </label>
          <button className="mf-primary ml-2" disabled={saving}>
            Save timeout
          </button>
        </form>
      ) : (
        <>
          <div className="mf-panel p-6 space-y-4">
            <h1 className="text-2xl font-bold">Staff directory</h1>
            <p>
              Use a dedicated staff email. New staff can create an account from their invitation.
              Customer accounts cannot accept invitations. Links expire in 24 hours.
            </p>
            <form
              className="flex flex-wrap gap-3"
              onSubmit={(e) => {
                e.preventDefault()
                const form = new FormData(e.currentTarget)
                void change(
                  'INVITE',
                  { email: form.get('email'), role: form.get('role') },
                  'Invite ' +
                    form.get('email') +
                    ' as ' +
                    form.get('role') +
                    '? This replaces any previous link.'
                )
              }}
            >
              <input
                className={field}
                type="email"
                name="email"
                placeholder="Work email"
                required
                aria-label="Work email"
              />
              <select
                className={field}
                name="role"
                defaultValue="operator"
                aria-label="Invitation role"
              >
                {options}
              </select>
              <button className="mf-primary" disabled={saving}>
                Create invitation
              </button>
            </form>
            {data.invites.map((i) => (
              <div key={i.id} className="flex flex-wrap gap-3 border-t pt-3">
                <span>
                  {i.email} / {i.role} / expires {new Date(i.expires_at).toLocaleString()}
                </span>
                <button
                  onClick={() =>
                    void navigator.clipboard.writeText(location.origin + '/#invite=' + i.id).then(
                      () => setNotice('Private link copied.'),
                      () => setNotice('Clipboard access denied.')
                    )
                  }
                >
                  Copy private link
                </button>
                <button
                  disabled={saving}
                  onClick={() => void change('CANCEL', { id: i.id }, 'Cancel this invitation?')}
                >
                  Cancel invite
                </button>
              </div>
            ))}
          </div>
          {data.people.map((p) => (
            <article key={p.id} className="mf-panel p-5 space-y-3">
              <h2 className="font-bold break-all">
                {p.email} {p.id === currentUser.id ? '(you)' : ''}
              </h2>
              <p>
                {p.suspended ? 'Suspended' : 'Active'} / {p.role.replace(/_/g, ' ')} / Last sign-in{' '}
                {p.last_login ? new Date(p.last_login).toLocaleString() : 'unavailable'}
              </p>
              {p.id !== currentUser.id && (
                <form
                  className="flex flex-wrap gap-4"
                  onSubmit={(e) => {
                    e.preventDefault()
                    const role = new FormData(e.currentTarget).get('role')
                    void change(
                      p.suspended ? 'RESTORE' : 'ROLE',
                      { id: p.id, role },
                      'Set ' +
                        p.email +
                        ' to ' +
                        role +
                        '? This replaces all previous roles and ends staff sessions.'
                    )
                  }}
                >
                  <select
                    key={p.role}
                    className={field}
                    name="role"
                    defaultValue={p.role}
                    aria-label={'Role for ' + p.email}
                  >
                    {options}
                  </select>
                  <button disabled={saving} className="mf-primary">
                    {p.suspended ? 'Restore access' : 'Set role'}
                  </button>
                  {!p.suspended && (
                    <>
                      <button
                        disabled={saving}
                        type="button"
                        onClick={() =>
                          void change(
                            'REVOKE',
                            { id: p.id },
                            'End all staff sessions for ' + p.email + '?'
                          )
                        }
                      >
                        End sessions
                      </button>
                      <button
                        className="text-red-700"
                        disabled={saving}
                        type="button"
                        onClick={() =>
                          void change('SUSPEND', { id: p.id }, 'Suspend ' + p.email + '?')
                        }
                      >
                        Suspend
                      </button>
                    </>
                  )}
                </form>
              )}
            </article>
          ))}
        </>
      )}
    </section>
  )
}
