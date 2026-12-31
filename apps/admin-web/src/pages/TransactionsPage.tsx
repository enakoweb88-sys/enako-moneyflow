import { useMock } from '@/mock/MockContext'
import React, { useState } from 'react'
import { ListPageTemplate } from '@/components/common/ListPageTemplate'
import { Badge } from '@/components/ui/badge'
import { Eye } from 'lucide-react'

interface TransactionsPageProps {
  onNavigate: (navId: string) => void
}

export const TransactionsPage: React.FC<TransactionsPageProps> = ({ onNavigate }) => {
  const { isNavAllowed } = useMock()
  const [activeTab, setActiveTab] = useState('all')
  const [activeStatus, setActiveStatus] = useState('all')
  const [searchVal, setSearchVal] = useState('')
  const [currentPage, setCurrentPage] = useState(1)

  const TABS = [
    { id: 'remittances', label: 'Remittances' },
    { id: 'withdrawals', label: 'Withdrawals' },
    { id: 'manual-credits', label: 'Manual credits' },
    { id: 'fees', label: 'Fees collected' },
    { id: 'transfers', label: 'Internal transfers' },
    { id: 'all', label: 'All activity' },
  ]

  const STATUS_CHIPS = [
    { id: 'all', label: 'All' },
    { id: 'completed', label: 'Completed' },
    { id: 'pending', label: 'Pending' },
    { id: 'flagged', label: 'Flagged / Review' },
    { id: 'failed', label: 'Failed' },
    { id: 'reversed', label: 'Reversed' },
    { id: 'blocked', label: 'Blocked' },
  ]

  const TRANSACTIONS: Array<{
    id: string
    sender: string
    source: string
    netXaf: string
    channel: string
    account: string
    status: string
    date: string
    type: string
  }> = []

  const filtered = TRANSACTIONS.filter((t) => {
    if (activeTab !== 'all' && t.type !== activeTab) return false
    if (activeStatus !== 'all' && t.status.toLowerCase() !== activeStatus.toLowerCase())
      return false
    if (searchVal) {
      const q = searchVal.toLowerCase()
      return (
        t.id.toLowerCase().includes(q) ||
        t.sender.toLowerCase().includes(q) ||
        t.account.toLowerCase().includes(q)
      )
    }
    return true
  })

  return (
    <ListPageTemplate
      title="Transactions"
      subtitle="The transaction feed is not connected."
      tabs={TABS}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      infoBanner={
        isNavAllowed('reconciliation')
          ? {
              message:
                "Use Reconciliation's automated matching engine to resolve partner statement differences faster.",
              linkText: 'Explore reconciliation runs',
              onLinkClick: () => onNavigate('reconciliation'),
            }
          : undefined
      }
      statusChips={STATUS_CHIPS}
      activeStatusChip={activeStatus}
      onStatusChipChange={setActiveStatus}
      searchPlaceholder="Search by ID, sender, phone..."
      searchValue={searchVal}
      onSearchChange={setSearchVal}
      totalCount={filtered.length}
      currentPage={currentPage}
      pageSize={10}
      onPageChange={setCurrentPage}
      isEmpty={filtered.length === 0}
      emptyStateTitle="Transactions unavailable"
      emptyStateDescription="A connected transaction feed is required."
      emptyStateLinkText="View transaction documentation"
      onEmptyStateLinkClick={
        isNavAllowed('developers') ? () => onNavigate('developers') : undefined
      }
    >
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-mono font-semibold uppercase tracking-wider">
            <tr>
              <th className="py-3 px-4">Transaction ID</th>
              <th className="py-3 px-4">Sender / Entity</th>
              <th className="py-3 px-4">Source Amount</th>
              <th className="py-3 px-4">Net XAF Settled</th>
              <th className="py-3 px-4">Destination Channel</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4">Date</th>
              <th className="py-3 px-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 font-sans">
            {filtered.map((row) => (
              <tr key={row.id} className="hover:bg-slate-50/70 transition-colors">
                <td className="py-3.5 px-4 font-mono font-bold text-slate-900">{row.id}</td>
                <td className="py-3.5 px-4 font-medium text-slate-800">{row.sender}</td>
                <td className="py-3.5 px-4 font-mono font-semibold text-slate-700">{row.source}</td>
                <td className="py-3.5 px-4 font-mono font-bold text-slate-900">{row.netXaf}</td>
                <td className="py-3.5 px-4">
                  <div className="font-semibold text-slate-800">{row.channel}</div>
                  <div className="text-[10px] text-slate-500 font-mono">{row.account}</div>
                </td>
                <td className="py-3.5 px-4">
                  <Badge
                    variant={
                      row.status === 'Completed'
                        ? 'success'
                        : row.status === 'Pending'
                          ? 'warning'
                          : 'danger'
                    }
                  >
                    {row.status}
                  </Badge>
                </td>
                <td className="py-3.5 px-4 font-mono text-slate-500">{row.date}</td>
                <td className="py-3.5 px-4 text-right">
                  <button
                    type="button"
                    onClick={() => onNavigate('remittances')}
                    className="p-1 rounded text-slate-400 hover:text-slate-800 hover:bg-slate-100"
                    title="Inspect details"
                  >
                    <Eye className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </ListPageTemplate>
  )
}
