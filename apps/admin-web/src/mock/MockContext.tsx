import React, { createContext, useContext } from 'react'
import {
  type UserRole,
  type CurrentUser,
  ROLE_PERMISSIONS,
  type UrgentAttentionItem,
  type Customer,
  type KycReviewItem,
  type Remittance,
  type ManualCredit,
  type Withdrawal,
  type ApprovalItem,
  type CustomerWalletRecord,
  type ChartOfAccount,
  type FxRate,
  type FeeRule,
  type ReconciliationRun,
  type AuditLogRecord,
  type LedgerEntry,
  type StaffUser,
  type SystemSetting,
} from './data'
import { toast } from 'sonner'

interface MockContextType {
  currentUser: CurrentUser
  signOut: () => Promise<void>
  isNavAllowed: (navId: string) => boolean

  // Data collections
  urgentItems: UrgentAttentionItem[]
  customers: Customer[]
  kycQueue: KycReviewItem[]
  remittances: Remittance[]
  manualCredits: ManualCredit[]
  withdrawals: Withdrawal[]
  approvals: ApprovalItem[]
  approvalsHistory: ApprovalItem[]
  wallets: CustomerWalletRecord[]
  accounts: ChartOfAccount[]
  ledgerEntries: Record<string, LedgerEntry[]>
  fxRates: FxRate[]
  feeRules: FeeRule[]
  reconRuns: ReconciliationRun[]
  auditLogs: AuditLogRecord[]
  staffUsers: StaffUser[]
  systemSettings: SystemSetting[]

  // Work queue counts
  kycCount: number
  approvalsCount: number
  withdrawalsAttentionCount: number
  reconciliationOpenCount: number

  // Actions
  suspendCustomer: (customerId: string, reason: string) => void
  restoreCustomer: (customerId: string) => void
  unmaskCustomerField: (customerId: string, fieldName: string) => void
  decideKyc: (
    kycId: string,
    decision: 'Approve' | 'Request more info' | 'Reject',
    reason: string
  ) => void
  verifyRemittancePayment: (remittanceId: string) => void
  rejectRemittancePayment: (remittanceId: string, reason: string) => void
  createManualCredit: (params: {
    customerId: string
    currency: string
    amount: number
    exchangeRate: number
    evidenceFileName: string
    notes: string
  }) => void
  decideApproval: (
    approvalId: string,
    decision: 'Approve' | 'Reject' | 'Return',
    reason: string
  ) => void
  proposeFxRate: (params: {
    currencyPair: string
    baseRate: number
    customerRate: number
    reason: string
  }) => void
  createFeeRule: (params: {
    transactionType: string
    currency: string
    structureType: FeeRule['structureType']
    structureSummary: string
    tiers?: { from: number; to: number; rate: string }[]
  }) => void
  freezeWallet: (walletId: string, reason: string) => void
  unfreezeWallet: (walletId: string) => void
  resolveReconItem: (runId: string, itemId: string, explanation: string) => void
  inviteStaffUser: (params: { name: string; email: string; role: UserRole }) => void
  updateSystemSetting: (settingId: string, newValue: string) => void
  addAuditLog: (entry: Omit<AuditLogRecord, 'id' | 'timestamp'>) => void
}

const MockContext = createContext<MockContextType | undefined>(undefined)

export const MockProvider: React.FC<{
  children: React.ReactNode
  currentUser: CurrentUser
  signOut: () => Promise<void>
}> = ({ children, currentUser, signOut }) => {
  const unavailable = () =>
    toast.info('This action is unavailable until the corresponding service is connected.')
  return (
    <MockContext.Provider
      value={{
        currentUser,
        signOut,
        isNavAllowed: (navId) => ROLE_PERMISSIONS[currentUser.role].includes(navId),
        urgentItems: [],
        customers: [],
        kycQueue: [],
        remittances: [],
        manualCredits: [],
        withdrawals: [],
        approvals: [],
        approvalsHistory: [],
        wallets: [],
        accounts: [],
        ledgerEntries: {},
        fxRates: [],
        feeRules: [],
        reconRuns: [],
        auditLogs: [],
        staffUsers: [],
        systemSettings: [],
        kycCount: 0,
        approvalsCount: 0,
        withdrawalsAttentionCount: 0,
        reconciliationOpenCount: 0,
        suspendCustomer: unavailable,
        restoreCustomer: unavailable,
        unmaskCustomerField: unavailable,
        decideKyc: unavailable,
        verifyRemittancePayment: unavailable,
        rejectRemittancePayment: unavailable,
        createManualCredit: unavailable,
        decideApproval: unavailable,
        proposeFxRate: unavailable,
        createFeeRule: unavailable,
        freezeWallet: unavailable,
        unfreezeWallet: unavailable,
        resolveReconItem: unavailable,
        inviteStaffUser: unavailable,
        updateSystemSetting: unavailable,
        addAuditLog: unavailable,
      }}
    >
      {children}
    </MockContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export const useMock = () => {
  const context = useContext(MockContext)
  if (!context) {
    throw new Error('useMock must be used within a MockProvider')
  }
  return context
}
