import { UnavailablePanel } from '@/components/common/UnavailablePanel'

export const ReconciliationExceptionsPage = () => (
  <UnavailablePanel
    title="Reconciliation exceptions"
    sections={['Needs review', 'Resolved exceptions']}
  />
)
