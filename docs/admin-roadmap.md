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

## Phase 1 release record

Backend 2b61a4d adds version 9 of the schema. The admin client uses Supabase TOTP and Render staff sessions. Administrators can invite verified non-customer accounts, manage roles, suspend and restore staff, terminate sessions, review security events and set a 5 to 30 minute inactivity limit. Existing administrator assignments are unchanged.

- Each administrator should sign in separately. Scan the first QR privately with an authenticator and enter its six-digit code. Keep access to the device. For a lost device use the authorized Supabase account recovery process after identity verification.
- Invitations need an existing confirmed Supabase account. Copy the single-use link and share privately within 24 hours. No email is sent automatically. Role replacement ends active sessions and cancels invitations issued by that staff member. Never share QR images, passwords or OTPs.
- Security alerts appear in Audit & Security Alerts. This history starts at deployment. Pre-authentication password failures remain in Supabase Auth logs. Staff audit history covers MoneyFlow staff endpoints, not provider logs or future financial actions.
- Local checks passed for role enforcement, expiry, session closure, invitations, settings and history against isolated PostgreSQL. Chrome checked enrollment and subsequent MFA using simulated API responses. Production sign-in and recovery must be verified by individual account holders.
- Keep the live transaction pilot blocked until financial controls and reconciliation pass. Unsupported operations elsewhere in the admin app still need review in subsequent phases.
  Production uses Supabase CLI migrations. Applied 20261229154005 through 20261229154009, verified both environment columns, four protected staff tables and two active administrator assignments. Do not switch this database to automatic Flyway migration without reconciling the two histories.
