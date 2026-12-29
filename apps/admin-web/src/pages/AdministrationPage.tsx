import { useMock } from '@/mock/MockContext'
import { ROLE_PERMISSIONS } from '@/mock/data'

export function AdministrationPage({
  initialTab,
}: {
  initialTab?: 'users' | 'roles' | 'settings'
}) {
  const { currentUser } = useMock()
  return (
    <section className="mf-panel space-y-5 p-6">
      <p className="mf-eyebrow">Administration</p>
      <h1 className="text-2xl font-bold">
        {initialTab === 'settings' ? 'Session settings' : 'Your staff access'}
      </h1>
      <p>
        {currentUser.name} &middot; {currentUser.email}
      </p>
      <p className="font-semibold">{currentUser.role}</p>
      <p>
        Access is checked every minute. After 15 minutes of inactivity you will need to sign in
        again.
      </p>
      <h2 className="font-semibold">Available sections</h2>
      <ul className="flex flex-wrap gap-2">
        {ROLE_PERMISSIONS[currentUser.role].map((section) => (
          <li className="rounded-lg bg-slate-100 px-3 py-2 capitalize" key={section}>
            {section.replace(/-/g, ' ')}
          </li>
        ))}
      </ul>
      <p>Staff invitations, role changes and platform settings are unavailable in this console.</p>
    </section>
  )
}
