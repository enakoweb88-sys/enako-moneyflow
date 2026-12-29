export type UserRole =
  | 'Operator'
  | 'Operations Manager'
  | 'Finance Manager'
  | 'Compliance Officer'
  | 'Customer Support'
  | 'CEO'
  | 'Administrator'

export interface CurrentUser {
  id: string
  name: string
  role: UserRole
  email: string
}

export const ALL_ROLES: UserRole[] = [
  'Administrator',
  'Operations Manager',
  'Finance Manager',
  'Compliance Officer',
  'Operator',
  'Customer Support',
  'CEO',
]

// Navigation Role Mapping
export const ROLE_PERMISSIONS: Record<UserRole, string[]> = {
  Administrator: [
    'dashboard',
    'balances',
    'transactions',
    'customers',
    'product-catalog',
    'connect',
    'exceptions',
    'analytics',
    'developers',
    'kyc-review',
    'remittances',
    'manual-credit',
    'withdrawals',
    'approvals',
    'wallets-ledger',
    'fx-rates',
    'fees',
    'reconciliation',
    'reports',
    'audit-logs',
    'administration',
    'settings',
  ],
  'Operations Manager': [
    'dashboard',
    'balances',
    'transactions',
    'customers',
    'product-catalog',
    'connect',
    'exceptions',
    'analytics',
    'kyc-review',
    'remittances',
    'manual-credit',
    'withdrawals',
    'approvals',
    'reports',
    'audit-logs',
  ],
  'Finance Manager': [
    'dashboard',
    'balances',
    'transactions',
    'product-catalog',
    'exceptions',
    'analytics',
    'remittances',
    'manual-credit',
    'withdrawals',
    'approvals',
    'wallets-ledger',
    'fx-rates',
    'fees',
    'reconciliation',
    'reports',
    'audit-logs',
  ],
  'Compliance Officer': [
    'dashboard',
    'transactions',
    'customers',
    'exceptions',
    'analytics',
    'kyc-review',
    'remittances',
    'reports',
    'audit-logs',
  ],
  Operator: [
    'dashboard',
    'balances',
    'transactions',
    'remittances',
    'manual-credit',
    'withdrawals',
  ],
  'Customer Support': [
    'dashboard',
    'transactions',
    'customers',
    'exceptions',
    'remittances',
    'withdrawals',
  ],
  CEO: [
    'dashboard',
    'balances',
    'transactions',
    'customers',
    'product-catalog',
    'connect',
    'exceptions',
    'analytics',
    'developers',
    'remittances',
    'withdrawals',
    'approvals',
    'wallets-ledger',
    'fx-rates',
    'fees',
    'reconciliation',
    'reports',
    'audit-logs',
    'settings',
  ],
}

export interface DashboardKPIs {
  remittanceVolumeToday: number
  withdrawalVolumeToday: number
  feeIncomeMonth: number
  pendingApprovals: number
  openReconciliationItems: number
}

export interface UrgentAttentionItem {
  id: string
  type: string
  reference: string
  amount: string
  age: string
  linkNav: string
  priority: 'high' | 'medium'
}

export interface Customer {
  id: string
  customerNumber: string
  name: string
  email: string
  phoneMasked: string
  phoneReal: string
  nationalIdMasked: string
  nationalIdReal: string
  status: 'Active' | 'Suspended' | 'Pending verification' | 'Closed'
  kycLevel: 'Tier 1' | 'Tier 2' | 'Tier 3'
  dateJoined: string
  address: string
  wallets: { currency: string; balance: number; held: number }[]
  beneficiariesCount: number
}

export interface KycReviewItem {
  id: string
  customerId: string
  customerName: string
  submittedDate: string
  status: 'Pending' | 'Under Review' | 'More Info Requested' | 'Approved' | 'Rejected'
  assignedReviewer: string
  requestedTier: 'Tier 2' | 'Tier 3'
  nationality: string
  dateOfBirth: string
  residenceCountry: string
  idDocType: string
  idDocNumber: string
  documents: { name: string; type: string; size: string; status: string }[]
  reviewNotes?: string
}

export type RemittanceStatus =
  | 'Awaiting payment'
  | 'Payment reported'
  | 'Under review'
  | 'Verified'
  | 'FX locked'
  | 'Pending approval'
  | 'Approved'
  | 'Completed'
  | 'Rejected'
  | 'Cancelled'
  | 'Expired'
  | 'Reversed'

export interface Remittance {
  id: string
  reference: string
  customerName: string
  customerId: string
  sourceCurrency: string
  sourceAmount: number
  targetCurrency: string
  frozenFxRate: number
  feeAmount: number
  netXafAmount: number
  status: RemittanceStatus
  createdDate: string
  paymentProofDoc?: string
  bankStatementMatched?: boolean
  bankStatementRef?: string
  recipientName: string
  recipientPhone: string
  notes?: string
}

export interface ManualCredit {
  id: string
  reference: string
  customerId: string
  customerName: string
  currency: string
  amount: number
  exchangeRate: number
  evidenceFileName: string
  notes: string
  status: 'Draft' | 'Submitted' | 'Returned' | 'Approved' | 'Rejected' | 'Executed'
  createdBy: string // Maker
  createdAt: string
  decidedBy?: string // Checker
  decidedAt?: string
  decisionReason?: string
}

export type WithdrawalStatus =
  | 'Requested'
  | 'Funds held'
  | 'Pending approval'
  | 'Submitted'
  | 'Processing'
  | 'Completed'
  | 'Failed'
  | 'Unknown'
  | 'Rejected'

export interface WithdrawalTimelineEvent {
  timestamp: string
  status: string
  note: string
}

export interface Withdrawal {
  id: string
  reference: string
  customerName: string
  customerId: string
  beneficiaryProvider: string
  beneficiaryMaskedNumber: string
  beneficiaryRealNumber: string
  amount: number
  fee: number
  status: WithdrawalStatus
  createdDate: string
  timeline: WithdrawalTimelineEvent[]
  providerRef?: string
}

export type ApprovalType =
  'Manual Credit' | 'Withdrawal' | 'FX Rate Change' | 'Fee Rule Change' | 'Reversal'

export interface ApprovalItem {
  id: string
  type: ApprovalType
  reference: string
  amountFormatted: string
  currency: string
  makerName: string
  makerId: string
  timeWaiting: string
  isPastThreshold: boolean
  underlyingContext: {
    description: string
    reason: string
    details: Record<string, string>
  }
  status: 'Pending' | 'Approved' | 'Rejected' | 'Returned'
  decidedBy?: string
  decidedAt?: string
  decisionReason?: string
}

export interface CustomerWalletRecord {
  id: string
  customerNumber: string
  customerName: string
  currency: string
  ledgerBalance: number
  heldAmount: number
  availableBalance: number
  status: 'Active' | 'Frozen' | 'Closed'
}

export interface ChartOfAccount {
  code: string
  name: string
  type: 'Asset' | 'Liability' | 'Equity' | 'Revenue' | 'Expense'
  currency: string
  balance: number
  description: string
}

export interface LedgerEntry {
  id: string
  date: string
  journalRef: string
  debitAmount: number
  creditAmount: number
  counterAccount: string
  description: string
}

export interface FxRate {
  id: string
  currencyPair: string
  baseRate: number
  customerRate: number
  effectiveDate: string
  status: 'Proposed' | 'Approved' | 'Active' | 'Superseded'
  createdBy: string
}

export interface FeeRule {
  id: string
  transactionType: string
  currency: string
  structureType: 'Percentage' | 'Fixed' | 'Percentage with min/max' | 'Tiered'
  structureSummary: string
  effectiveDate: string
  status: 'Active' | 'Inactive' | 'Pending Approval'
  tiers?: { from: number; to: number; rate: string }[]
}

export interface ReconciliationItem {
  id: string
  side: 'Internal' | 'External'
  reference: string
  amount: number
  currency: string
  age: string
  assignedStaff: string
  internalDetails: { ref: string; date: string; amount: string; note: string }
  externalDetails: { ref: string; date: string; amount: string; note: string }
  status: 'Open' | 'Assigned' | 'Resolved'
}

export interface ReconciliationRun {
  id: string
  businessDate: string
  provider: string
  status: 'Running' | 'Partial' | 'Complete'
  matchedCount: number
  openCount: number
  matchPercentage: number
  items: ReconciliationItem[]
}

export interface ReportCategory {
  id: string
  title: string
  description: string
  frequency: string
}

export const REPORT_TEMPLATES: ReportCategory[] = [
  {
    id: 'rep_1',
    title: 'Transaction Volume & Flow Report',
    description:
      'Complete breakdown of remittances and disbursements across all corridors and payment rails.',
    frequency: 'Daily / Monthly',
  },
  {
    id: 'rep_2',
    title: 'Fee Income & Revenue Report',
    description:
      'Detailed analysis of gross fee income, aggregator commissions, and net earnings per currency.',
    frequency: 'Monthly',
  },
  {
    id: 'rep_3',
    title: 'FX Spread & Margin Report',
    description:
      'Interbank settlement cost vs. customer quoted rate margin across EUR, USD, GBP, CAD.',
    frequency: 'Weekly / Monthly',
  },
  {
    id: 'rep_4',
    title: 'Regulatory & Compliance (COBAC) Report',
    description: 'AML/KYC threshold summary, high-value transactions, and PEP customer exposure.',
    frequency: 'Quarterly',
  },
]

export interface AuditLogRecord {
  id: string
  timestamp: string
  actorName: string
  actorRole: string
  action: string
  entityType: string
  entityReference: string
  oldValue?: string
  newValue?: string
  reason?: string
}

export interface StaffUser {
  id: string
  name: string
  email: string
  role: UserRole
  status: 'Active' | 'Locked' | 'Disabled'
  lastLogin: string
}

export interface SystemSetting {
  id: string
  key: string
  label: string
  value: string
  description: string
  category: 'Approvals' | 'Limits' | 'Compliance'
}
