import React from 'react'
import {
  ArrowRight,
  ArrowUpRight,
  ClipboardCheck,
  Inbox,
  Landmark,
  ShieldCheck,
} from 'lucide-react'
import { useMock } from '@/mock/MockContext'

interface DashboardPageProps {
  onNavigate: (navId: string) => void
  showSetupGuide?: boolean
  onToggleSetupGuide?: () => void
}

export const DashboardPage: React.FC<DashboardPageProps> = ({ onNavigate, onToggleSetupGuide }) => {
  const { kpis, urgentItems, currentUser, isNavAllowed } = useMock()
  const metrics = [
    {
      label: 'Remittance volume today',
      value: `${kpis.remittanceVolumeToday.toLocaleString()} XAF`,
      icon: Landmark,
      tone: 'bg-[#d8eee7] text-[#246854]',
    },
    {
      label: 'Withdrawal volume today',
      value: `${kpis.withdrawalVolumeToday.toLocaleString()} XAF`,
      icon: ArrowUpRight,
      tone: 'bg-[#ffd9cf] text-[#a9484e]',
    },
    {
      label: 'Pending approvals',
      value: String(kpis.pendingApprovals),
      icon: ClipboardCheck,
      tone: 'bg-[#fff0ce] text-[#845518]',
    },
    {
      label: 'Open reconciliation items',
      value: String(kpis.openReconciliationItems),
      icon: ShieldCheck,
      tone: 'bg-[#dfe6f6] text-[#385788]',
    },
  ]

  const firstName = currentUser.name.trim().split(/\s+/)[0]

  return (
    <div className="mx-auto max-w-7xl space-y-6 pb-10 text-[#102a43]">
      <section className="mf-panel grid overflow-hidden md:grid-cols-[1.6fr_1fr]">
        <div className="self-center p-6 sm:p-9 lg:p-11">
          <p className="mf-eyebrow">Operations dashboard</p>
          <h1 className="mt-4 text-4xl font-bold leading-[1.08] tracking-[-.045em] [overflow-wrap:anywhere] lg:text-5xl">
            Welcome back{firstName && ', ' + firstName}.
          </h1>
          <p className="mt-4 max-w-md text-sm leading-6 text-[#6f625d]">
            Review today’s transfers, check outstanding approvals and follow up on reconciliation.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            {isNavAllowed('customers') && (
              <button className="mf-primary" onClick={() => onNavigate('customers')}>
                View customers <ArrowRight size={16} />
              </button>
            )}
            <button className="mf-secondary" onClick={onToggleSetupGuide}>
              Open setup guide
            </button>
          </div>
        </div>
        <div className="mf-illustration">
          <img
            src="/moneyflow-robot.png"
            alt=""
            className="absolute inset-0 h-full w-full object-contain p-4"
          />
        </div>
      </section>

      <section aria-labelledby="today">
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="today" className="text-xl font-bold tracking-tight">
            Today’s overview
          </h2>
          <p className="text-xs text-[#74635c]">Live reporting is not connected yet.</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {metrics.map(({ label, value, icon: Icon, tone }) => (
            <article key={label} className="mf-card flex flex-col items-start p-5">
              <span className={'grid size-11 place-items-center rounded-2xl ' + tone}>
                <Icon size={21} strokeWidth={1.8} />
              </span>
              <p className="mt-5 mb-2 text-sm font-medium text-[#58677a]">{label}</p>
              <p className="mt-auto text-3xl font-bold tracking-[-.04em] tabular-nums [overflow-wrap:anywhere]">
                {value}
              </p>
            </article>
          ))}
        </div>
      </section>

      <section className="mf-card p-5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-bold tracking-tight">Needs attention</h2>
          {isNavAllowed('approvals') && (
            <button className="mf-secondary" onClick={() => onNavigate('approvals')}>
              Open approvals <ArrowRight size={15} />
            </button>
          )}
        </div>
        {urgentItems.length === 0 ? (
          <div className="mt-5 flex items-center gap-4 rounded-2xl bg-[#faf6f1] p-5 text-sm text-[#6f625d]">
            <Inbox className="shrink-0 text-[#a9484e]" /> No live operational items are available
            yet.
          </div>
        ) : (
          urgentItems.map((item) => (
            <button
              key={item.id}
              disabled={!isNavAllowed(item.linkNav)}
              onClick={() => onNavigate(item.linkNav)}
              className="mt-3 flex w-full flex-wrap justify-between gap-3 rounded-xl bg-[#faf6f1] p-4 text-sm"
            >
              <span>
                {item.type} · {item.reference}
              </span>
              <span>
                {item.amount} · {item.age}
              </span>
            </button>
          ))
        )}
      </section>
    </div>
  )
}
