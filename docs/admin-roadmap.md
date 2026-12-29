# MoneyFlow delivery roadmap

[Detailed admin plan](https://chatgpt.com/space/page_4185fd0e4db08191842d446f7b7cc2b9)

For every phase, test permissions, failure paths, persistence and the affected workflows in isolation. Build, push to main, verify the deployed commit and smoke-test the live site. Record evidence and remaining gaps here. Never use live money for tests. Keep Hostinger manual only. Use Vercel for both portals, Render for the API and Supabase for identity and storage.

1. Staff security (in progress). First increment covers session expiry, role revalidation and disabling simulated administration and credit controls. Remaining work includes server-enforced MFA, staff lifecycle, revocation, audit history, alerts, real settings and review of every remaining mock action. Preserve both existing administrator accounts. Require independent approval for sensitive operations.
2. Customer directory, KYC, secure documents, corrections and activation decisions visible in both portals.
3. Dashboard with real counts, provider health, alerts and drill-downs. Distinguish unavailable data from zero.
4. Ledger, wallets, collections, withdrawals, transfers, remittances and reversals. Balance postings per currency. Test concurrency and retries.
5. Provider integrations, callback verification, duplicate handling and environment isolation.
6. Fees, limits, FX, product catalog, versioned prices and revenue.
7. Independent approvals, evidence and anti-self-approval checks. Build these before enabling any sensitive writes.
8. Reconciliation, settlement, exceptions, exports and daily closing. Verify before live payout pilot.
9. Merchant API access, credentials, webhook delivery, retries and quotas.
10. Notifications, support cases and incident communication.

Sequence is by work area. Keep live financial actions off until their controls, provider verification and reconciliation pass. Never simulate successful operations.
