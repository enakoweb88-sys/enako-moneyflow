import { UnavailablePanel } from '@/components/common/UnavailablePanel'

export const BalancesPage = () => (
  <UnavailablePanel
    title="Balances"
    sections={['Currency balances', 'Liquidity and reserves', 'Payout activity', 'Ledger activity']}
  />
)
