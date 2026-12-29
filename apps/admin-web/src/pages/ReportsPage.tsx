import { UnavailablePanel } from '@/components/common/UnavailablePanel'
import { REPORT_TEMPLATES } from '@/mock/data'

export const ReportsPage = () => (
  <UnavailablePanel
    title="Financial & compliance reports"
    sections={REPORT_TEMPLATES.map((report) => report.title)}
  />
)
