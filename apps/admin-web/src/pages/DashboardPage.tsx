import { ArrowUpRight, ShieldCheck } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { useMock } from '@/mock/MockContext'
import type { UserRole } from '@/mock/data'
import { idleMinutes, staffPath, staffRequest } from '@/staff'

const workspaces: Record<UserRole, { title: string; tasks: [string, string, string][] }> = {
  Administrator: {
    title: 'Staff and security',
    tasks: [
      [
        'administration',
        'Staff directory',
        'Invite staff, assign roles and review active accounts.',
      ],
      ['audit-logs', 'Security history', 'Review access changes, sign-ins and alerts.'],
      ['settings', 'Session policy', 'Set the inactivity limit for your team.'],
    ],
  },
  CEO: {
    title: 'Executive overview',
    tasks: [
      ['analytics', 'Business activity', 'Review platform activity and trends.'],
      ['reports', 'Financial reports', 'Find management reports.'],
      ['customers', 'Customer base', 'Look up customer accounts.'],
    ],
  },
  'Operations Manager': {
    title: 'Daily operations',
    tasks: [
      ['customers', 'Customer directory', 'Check an account before reviewing a request.'],
      ['approvals', 'Approval queue', 'Review pending operational decisions.'],
      ['exceptions', 'Exceptions', 'Investigate discrepancies.'],
    ],
  },
  'Finance Manager': {
    title: 'Treasury and settlement',
    tasks: [
      ['wallets-ledger', 'Ledger', 'Inspect wallet movements.'],
      ['reconciliation', 'Settlement review', 'Compare statements and postings.'],
      ['fees', 'Pricing', 'Review fee schedules.'],
    ],
  },
  'Compliance Officer': {
    title: 'Compliance review',
    tasks: [
      ['kyc-review', 'Identity checks', 'Review submitted documents.'],
      ['customers', 'Customer profiles', 'Find the customer behind a case.'],
      ['exceptions', 'Cases', 'Review exceptions that require investigation.'],
    ],
  },
  Operator: {
    title: 'Transaction operations',
    tasks: [
      ['transactions', 'Transactions', 'Look up a payment reference.'],
      ['withdrawals', 'Withdrawals', 'Review payout requests.'],
      ['remittances', 'Remittances', 'Check transfer progress.'],
    ],
  },
  'Customer Support': {
    title: 'Customer assistance',
    tasks: [
      ['customers', 'Find a customer', 'Search the directory before answering a request.'],
      ['transactions', 'Payment enquiries', 'Look up a reported transaction.'],
      ['exceptions', 'Disputes', 'Review reported discrepancies.'],
    ],
  },
}
export function DashboardPage({ onNavigate }: { onNavigate: (id: string) => void }) {
  const { currentUser, isNavAllowed } = useMock()
  const workspace = workspaces[currentUser.role]
  const admin = currentUser.role === 'Administrator'
  const { data, error } = useQuery({
    queryKey: ['staff-directory'],
    queryFn: ({ signal }) =>
      staffRequest<{ people: { suspended: boolean }[]; invites: unknown[]; minutes: number }>(
        staffPath,
        signal
      ),
    enabled: admin,
    retry: false,
  })
  return (
    <div className="space-y-6">
      <section className="mf-panel space-y-3 p-6 md:p-8">
        <div className="mf-eyebrow">{currentUser.role}</div>
        <h1 className="text-3xl font-bold tracking-tight text-[#102a43]">{workspace.title}</h1>
        <p className="break-words">Welcome, {currentUser.name}</p>
        <p className="flex gap-2 items-center text-sm text-emerald-800">
          <ShieldCheck size={17} />
          Authenticator verified &middot; {data?.minutes ?? idleMinutes} minute idle limit
        </p>
      </section>
      {admin &&
        (error ? (
          <p role="alert">Staff counts unavailable.</p>
        ) : data ? (
          <div className="grid gap-3 sm:grid-cols-3">
            {[
              [data.people.filter((p) => !p.suspended).length, 'Active staff'],
              [data.people.filter((p) => p.suspended).length, 'Suspended'],
              [data.invites.length, 'Open invitations'],
            ].map(([value, label]) => (
              <button
                key={label}
                onClick={() => onNavigate('administration')}
                className="mf-panel p-5 text-left"
              >
                <span className="text-sm text-slate-600">{label}</span>
                <strong className="block text-3xl mt-2">{value}</strong>
              </button>
            ))}
          </div>
        ) : (
          <p>Loading staff counts...</p>
        ))}
      <h2 className="font-semibold text-lg">Your workspace</h2>
      <div className="grid gap-4 lg:grid-cols-3">
        {workspace.tasks
          .filter(([id]) => isNavAllowed(id))
          .map(([id, title, detail]) => (
            <button
              key={id}
              onClick={() => onNavigate(id)}
              className="mf-panel text-left p-6 hover:border-[#a9484e]"
            >
              <span className="flex items-center justify-between font-semibold text-[#102a43]">
                {title}
                <ArrowUpRight size={17} />
              </span>
              <span className="block text-sm text-slate-600 my-3">{detail}</span>
              {!admin && id !== 'customers' && (
                <span className="text-xs text-amber-800">Preview only</span>
              )}
            </button>
          ))}
      </div>
    </div>
  )
}
