import { UnavailablePanel } from '@/components/common/UnavailablePanel'

export const AnalyticsOverviewPage = () => (
  <UnavailablePanel
    title="Analytics"
    sections={['Payment volumes', 'Settlement activity', 'Fees and revenue', 'Reconciliation']}
  />
)
