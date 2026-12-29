"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  CircleDashed,
  Clock3,
  Code2,
  Copy,
  Database,
  Fingerprint,
  KeyRound,
  LockKeyhole,
  Menu,
  Play,
  RefreshCw,
  ServerCog,
  ShieldCheck,
  Smartphone,
  Webhook,
  X,
  Zap,
} from "lucide-react";

export type MarketingPageKind =
  "platform" | "environments" | "developers" | "security";

const NAVIGATION = [
  ["/platform", "Platform"],
  ["/environments", "Environments"],
  ["/developers", "Developers"],
  ["/security", "Security"],
] as const;

const appLink = (destination: "login" | "register") => `/#${destination}`;

function PublicHeader({ active }: { active: MarketingPageKind }) {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-50 border-b border-[#193250]/10 bg-[#fffdf9]/90 backdrop-blur-xl">
      <div className="mx-auto flex h-[76px] max-w-[1440px] items-center justify-between px-5 sm:px-8 lg:px-12">
        <Link href="/" className="flex items-center gap-3">
          <span className="grid size-10 place-items-center rounded-full bg-[#102a43] text-sm font-black text-white">
            E
          </span>
          <span>
            <small className="block text-[10px] font-black uppercase tracking-[.2em] text-[#bd585e]">
              E-NAKO
            </small>
            <strong className="text-lg tracking-[-.03em] text-[#102a43]">
              MoneyFlow
            </strong>
          </span>
        </Link>
        <nav className="hidden items-center gap-8 lg:flex">
          {NAVIGATION.map(([href, label]) => (
            <a
              key={href}
              href={href}
              className={`mf-nav-link ${href === `/${active}` ? "text-[#bd585e] after:scale-x-100" : ""}`}
            >
              {label}
            </a>
          ))}
        </nav>
        <div className="hidden items-center gap-3 sm:flex">
          <a
            href={appLink("login")}
            className="px-5 py-2.5 text-sm font-bold text-[#102a43]"
          >
            Sign in
          </a>
          <a href={appLink("register")} className="mf-button-primary">
            Open an account <ArrowRight size={16} />
          </a>
        </div>
        <button
          onClick={() => setOpen((value) => !value)}
          className="grid size-11 place-items-center rounded-full border border-[#193250]/10 sm:hidden"
          aria-label="Toggle navigation"
        >
          {open ? <X size={19} /> : <Menu size={19} />}
        </button>
      </div>
      {open && (
        <div className="border-t border-[#193250]/10 bg-[#fffdf9] p-5 sm:hidden">
          {NAVIGATION.map(([href, label]) => (
            <a
              key={href}
              href={href}
              className="block rounded-xl px-3 py-3 font-bold hover:bg-[#f7f4ef]"
            >
              {label}
            </a>
          ))}
          <div className="mt-3 grid grid-cols-2 gap-3">
            <a
              href={appLink("login")}
              className="mf-button-secondary justify-center"
            >
              Sign in
            </a>
            <a
              href={appLink("register")}
              className="mf-button-primary justify-center"
            >
              Get started
            </a>
          </div>
        </div>
      )}
    </header>
  );
}

function PublicFooter() {
  return (
    <footer className="px-5 py-12 sm:px-8 lg:px-12">
      <div className="mx-auto flex max-w-[1440px] flex-col gap-8 border-t border-[#193250]/10 pt-10 md:flex-row md:items-end md:justify-between">
        <div>
          <Link href="/" className="text-lg font-black text-[#102a43]">
            E-NAKO MoneyFlow
          </Link>
          <p className="mt-2 max-w-md text-sm leading-6 text-[#6a7786]">
            A controlled path from simulated payment to production settlement.
          </p>
        </div>
        <div className="flex flex-wrap gap-6 text-sm font-bold text-[#516071]">
          {NAVIGATION.map(([href, label]) => (
            <a key={href} href={href}>
              {label}
            </a>
          ))}
        </div>
      </div>
      <div className="mx-auto mt-9 flex max-w-[1440px] flex-col gap-2 border-t border-[#193250]/8 pt-6 text-xs text-[#7a8591] sm:flex-row sm:justify-between">
        <p>© 2026 E-NAKO Company PLC.</p>
        <p>Cameroon · XAF payment infrastructure</p>
      </div>
    </footer>
  );
}

function PageIntro({
  eyebrow,
  title,
  description,
  side,
}: {
  eyebrow: string;
  title: string;
  description: string;
  side: React.ReactNode;
}) {
  return (
    <section className="relative overflow-hidden px-5 py-20 sm:px-8 lg:px-12 lg:py-28">
      <div className="mf-grid-field" />
      <div className="relative mx-auto grid max-w-[1440px] items-center gap-14 xl:grid-cols-[.92fr_1.08fr]">
        <div>
          <Link
            href="/"
            className="mb-9 inline-flex items-center gap-2 text-sm font-bold text-[#687585] hover:text-[#bd585e]"
          >
            <ArrowLeft size={16} /> Back to home
          </Link>
          <p className="mf-kicker">{eyebrow}</p>
          <h1 className="text-[clamp(3.4rem,7vw,7rem)] font-black leading-[.9] tracking-[-.065em] text-[#102a43]">
            {title}
          </h1>
          <p className="mt-7 max-w-2xl text-lg leading-8 text-[#627183] sm:text-xl">
            {description}
          </p>
        </div>
        {side}
      </div>
    </section>
  );
}

function PlatformPage() {
  const stages = [
    [
      Smartphone,
      "Customer intent",
      "Your checkout creates a payment linked to the merchant order.",
    ],
    [
      Zap,
      "Provider action",
      "The payer approves through the flow available for the chosen provider.",
    ],
    [
      Database,
      "Authoritative state",
      "MoneyFlow verifies provider status before recording financial movement.",
    ],
    [
      Webhook,
      "Merchant evidence",
      "A signed event lets the merchant fulfil only a confirmed order.",
    ],
  ] as const;
  const [active, setActive] = useState(0);
  useEffect(() => {
    const timer = window.setInterval(
      () => setActive((value) => (value + 1) % stages.length),
      3200,
    );
    return () => clearInterval(timer);
  }, [stages.length]);
  const ActiveIcon = stages[active][0];
  return (
    <>
      <PageIntro
        eyebrow="Payment orchestration"
        title="One payment. Every state visible."
        description="Follow a collection from checkout intent to provider confirmation, ledger movement and merchant fulfilment without guessing what happened between systems."
        side={
          <div className="mf-motion-stage">
            <div className="mf-orbit mf-orbit-one" />
            <div className="mf-orbit mf-orbit-two" />
            <div className="relative z-10 grid size-32 place-items-center rounded-full bg-[#102a43] text-white shadow-2xl">
              <ActiveIcon size={42} />
            </div>
            <span className="absolute bottom-8 rounded-full bg-white px-4 py-2 text-xs font-black text-[#102a43] shadow-lg">
              {stages[active][1]}
            </span>
          </div>
        }
      />
      <section className="bg-[#102a43] px-5 py-24 text-white sm:px-8 lg:px-12">
        <div className="mx-auto max-w-[1440px]">
          <p className="mf-kicker !text-[#8bdcc5]">
            Interactive transaction map
          </p>
          <div className="mt-10 grid gap-4 lg:grid-cols-4">
            {stages.map(([Icon, title, text], index) => (
              <button
                key={title}
                onClick={() => setActive(index)}
                className={`relative overflow-hidden rounded-[1.5rem] border p-6 text-left transition duration-500 ${active === index ? "border-[#8bdcc5]/45 bg-white/10 -translate-y-2" : "border-white/10 bg-white/[.035]"}`}
              >
                <span className="text-xs font-black text-white/35">
                  0{index + 1}
                </span>
                <Icon
                  className={`mt-12 ${active === index ? "text-[#8bdcc5]" : "text-white/35"}`}
                />
                <h2 className="mt-6 text-xl font-black">{title}</h2>
                <p className="mt-3 text-sm leading-6 text-white/52">{text}</p>
                {active === index && (
                  <span className="absolute inset-x-0 bottom-0 h-1 bg-[#8bdcc5]" />
                )}
              </button>
            ))}
          </div>
        </div>
      </section>
      <section className="px-5 py-24 sm:px-8 lg:px-12">
        <div className="mx-auto grid max-w-[1440px] gap-12 lg:grid-cols-2">
          <div>
            <p className="mf-kicker">Operational clarity</p>
            <h2 className="mf-section-title">
              A shared truth for product, finance and support.
            </h2>
          </div>
          <div className="grid gap-4">
            {[
              "Merchant references remain attached to every payment.",
              "Idempotency prevents network retries from duplicating intent.",
              "Provider callbacks trigger authoritative status checks.",
              "Ledger and webhook records preserve the final result.",
            ].map((item, index) => (
              <div
                key={item}
                className="flex items-center gap-4 border-b border-[#193250]/10 py-5"
              >
                <span className="grid size-9 place-items-center rounded-full bg-[#d8eee7] text-xs font-black text-[#24735f]">
                  {index + 1}
                </span>
                <p className="font-bold text-[#263d54]">{item}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

function EnvironmentsPage() {
  const rows = [
    ["Money movement", "Simulated", "Real, held", "Real"],
    ["Collections", "Test outcomes", "Low-value pilot", "Production"],
    ["Withdrawals", "Simulated", "Locked", "After approval"],
    ["API keys", "mf_sbx_", "mf_plt_", "Live credential"],
    ["Activation", "Immediate", "Provider ready", "KYC + security + review"],
  ];
  return (
    <>
      <PageIntro
        eyebrow="Environment architecture"
        title="Move forward without mixing worlds."
        description="Sandbox, Pilot Live and Live use one integration contract while keeping credentials, balances, beneficiaries and transaction state deliberately separate."
        side={
          <div className="relative mx-auto flex h-[390px] w-full max-w-[600px] items-center justify-center">
            {["SANDBOX", "PILOT LIVE", "LIVE"].map((label, index) => (
              <div
                key={label}
                className="mf-env-plane"
                style={{
                  transform: `translate(${index * 38 - 38}px, ${index * 44 - 44}px)`,
                  zIndex: 3 - index,
                }}
              >
                <small>0{index + 1}</small>
                <strong>{label}</strong>
                <span>
                  {index === 0
                    ? "SIMULATE"
                    : index === 1
                      ? "CONTROL"
                      : "OPERATE"}
                </span>
              </div>
            ))}
          </div>
        }
      />
      <section className="px-5 pb-24 sm:px-8 lg:px-12">
        <div className="mx-auto max-w-[1440px] overflow-hidden rounded-[2rem] border border-[#193250]/10 bg-[#fffdf9]">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left">
              <thead>
                <tr className="bg-[#102a43] text-white">
                  <th className="p-6">Capability</th>
                  <th className="p-6">Sandbox</th>
                  <th className="p-6">Pilot Live</th>
                  <th className="p-6">Live</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr
                    key={row[0]}
                    className="border-b border-[#193250]/8 last:border-0"
                  >
                    {row.map((cell, index) => (
                      <td
                        key={cell}
                        className={`p-6 ${index === 0 ? "font-black text-[#102a43]" : "text-[#657385]"}`}
                      >
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
      <section className="bg-[#efe8df] px-5 py-24 sm:px-8 lg:px-12">
        <div className="mx-auto max-w-[1440px]">
          <p className="mf-kicker">Graduation, not a toggle</p>
          <h2 className="mf-section-title">
            Live access is earned through readiness.
          </h2>
          <div className="mt-14 grid gap-5 md:grid-cols-5">
            {[
              "Email & phone",
              "Identity",
              "Two-step security",
              "Intended use",
              "Operational review",
            ].map((item, index) => (
              <div key={item} className="rounded-2xl bg-[#fffdf9]/80 p-5">
                <span className="text-xs font-black text-[#bd585e]">
                  0{index + 1}
                </span>
                <p className="mt-14 font-black text-[#102a43]">{item}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

function DevelopersPage() {
  const [provider, setProvider] = useState("MTN_MOMO");
  const [amount, setAmount] = useState(10);
  const [outcome, setOutcome] = useState("SUCCESS");
  const [running, setRunning] = useState(false);
  const [response, setResponse] = useState<string>("");
  const code = `curl -X POST https://api.moneyflow.enako.cm/api/v1/payments \\\n  -H "Authorization: Bearer $MONEYFLOW_API_KEY" \\\n  -H "Idempotency-Key: order-2048" \\\n  -H "Content-Type: application/json" \\\n  -d '{"amount":${amount},"currency":"XAF","provider":"${provider}"}'`;
  const run = () => {
    setRunning(true);
    setResponse("");
    window.setTimeout(() => {
      const status =
        outcome === "SUCCESS" ? "completed" : outcome.toLowerCase();
      setResponse(
        JSON.stringify(
          {
            id: "pay_demo_2048",
            status,
            amount,
            currency: "XAF",
            provider,
            merchantReference: "ORDER-2048",
            mode: "interactive_demo",
          },
          null,
          2,
        ),
      );
      setRunning(false);
    }, 950);
  };
  return (
    <>
      <PageIntro
        eyebrow="Developer platform"
        title="See the contract. Run the flow."
        description="Explore the full request lifecycle in the browser, then replace the demonstration credential with a revocable Sandbox key inside your own application."
        side={
          <div className="rounded-[2rem] bg-[#0d2035] p-7 text-white shadow-2xl">
            <div className="flex items-center gap-3">
              <Code2 className="text-[#8bdcc5]" />
              <strong>MoneyFlow API</strong>
            </div>
            <div className="mt-8 grid grid-cols-2 gap-3">
              {[
                ["POST", "/payments"],
                ["GET", "/payments/{id}"],
                ["POST", "/webhooks"],
                ["GET", "/deliveries"],
              ].map(([method, path]) => (
                <div
                  key={path}
                  className="rounded-xl border border-white/10 bg-white/5 p-3"
                >
                  <small className="font-black text-[#8bdcc5]">{method}</small>
                  <p className="mt-2 truncate font-mono text-xs text-white/55">
                    {path}
                  </p>
                </div>
              ))}
            </div>
          </div>
        }
      />
      <section className="px-5 pb-24 sm:px-8 lg:px-12">
        <div className="mx-auto grid max-w-[1440px] overflow-hidden rounded-[2rem] bg-[#102a43] shadow-2xl xl:grid-cols-[.8fr_1.2fr]">
          <div className="border-b border-white/10 p-6 text-white xl:border-b-0 xl:border-r sm:p-9">
            <p className="text-xs font-black uppercase tracking-[.16em] text-[#8bdcc5]">
              Interactive workflow lab
            </p>
            <h2 className="mt-4 text-3xl font-black">Shape a request</h2>
            <div className="mt-8 grid gap-5">
              <label className="mf-demo-field">
                <span>Provider</span>
                <select
                  value={provider}
                  onChange={(e) => setProvider(e.target.value)}
                >
                  <option>MTN_MOMO</option>
                  <option>ORANGE_MONEY</option>
                </select>
              </label>
              <label className="mf-demo-field">
                <span>Amount (XAF)</span>
                <input
                  type="number"
                  min="1"
                  value={amount}
                  onChange={(e) => setAmount(Number(e.target.value))}
                />
              </label>
              <label className="mf-demo-field">
                <span>Demonstration outcome</span>
                <select
                  value={outcome}
                  onChange={(e) => setOutcome(e.target.value)}
                >
                  <option>SUCCESS</option>
                  <option>PENDING</option>
                  <option>FAILED</option>
                </select>
              </label>
              <button
                onClick={run}
                disabled={running}
                className="mt-2 inline-flex items-center justify-center gap-2 rounded-full bg-[#bd585e] px-6 py-4 font-black transition hover:bg-[#ca696e] disabled:opacity-60"
              >
                {running ? (
                  <RefreshCw className="animate-spin" size={18} />
                ) : (
                  <Play size={18} fill="currentColor" />
                )}
                {running ? "Running request…" : "Run demonstration"}
              </button>
            </div>
          </div>
          <div className="min-w-0 p-6 sm:p-9">
            <div className="flex items-center justify-between text-white">
              <strong>Request</strong>
              <button
                onClick={() => navigator.clipboard?.writeText(code)}
                className="flex items-center gap-2 text-xs text-white/45 hover:text-white"
              >
                <Copy size={14} /> Copy
              </button>
            </div>
            <pre className="mt-5 overflow-x-auto rounded-2xl bg-[#091a2b] p-5 text-xs leading-6 text-[#d9e4ee]">
              <code>{code}</code>
            </pre>
            <div className="mt-5 flex items-center gap-3 text-xs font-bold text-white/45">
              {running ? (
                <CircleDashed
                  className="animate-spin text-[#f3c96b]"
                  size={16}
                />
              ) : response ? (
                <CheckCircle2 className="text-[#8bdcc5]" size={16} />
              ) : (
                <Clock3 size={16} />
              )}{" "}
              {running
                ? "Creating and reconciling payment…"
                : response
                  ? "Demonstration response received"
                  : "Response will appear here"}
            </div>
            <pre className="mt-3 min-h-44 overflow-x-auto rounded-2xl border border-white/10 bg-white/[.035] p-5 text-xs leading-6 text-[#8bdcc5]">
              <code>
                {response ||
                  "// Run the demonstration to inspect the response."}
              </code>
            </pre>
          </div>
        </div>
        <p className="mx-auto mt-5 max-w-[1440px] text-xs leading-5 text-[#768291]">
          This browser lab demonstrates the request contract and state handling;
          it does not contact a payment provider or move money. Use a Sandbox
          key from your portal for API integration tests.
        </p>
      </section>
    </>
  );
}

function SecurityPage() {
  const controls = [
    [
      Fingerprint,
      "Identity assurance",
      "Structured profile and document verification with persistent progress.",
    ],
    [
      KeyRound,
      "Credential boundaries",
      "Revocable keys are scoped by merchant and environment.",
    ],
    [
      LockKeyhole,
      "Encrypted references",
      "Sensitive beneficiary and webhook material is encrypted at rest.",
    ],
    [
      Webhook,
      "Signed events",
      "HMAC signatures let merchants authenticate webhook deliveries.",
    ],
    [
      ServerCog,
      "Provider verification",
      "Callbacks are reconciled against authoritative provider status.",
    ],
    [
      Database,
      "Ledger evidence",
      "Financial movement is recorded separately from presentation state.",
    ],
  ];
  return (
    <>
      <PageIntro
        eyebrow="Security architecture"
        title="Trust is built into every transition."
        description="MoneyFlow places verification, environment isolation and evidence before financial access—not behind an invisible compliance process."
        side={
          <div className="mf-security-visual">
            <div className="mf-security-ring ring-one" />
            <div className="mf-security-ring ring-two" />
            <div className="mf-security-ring ring-three" />
            <div className="relative z-10 grid size-28 place-items-center rounded-full bg-[#bd585e] text-white shadow-2xl">
              <ShieldCheck size={44} />
            </div>
            <span className="absolute bottom-7 rounded-full bg-white px-4 py-2 text-xs font-black text-[#102a43] shadow-lg">
              DEFENCE IN DEPTH
            </span>
          </div>
        }
      />
      <section className="px-5 pb-24 sm:px-8 lg:px-12">
        <div className="mx-auto grid max-w-[1440px] gap-5 md:grid-cols-2 xl:grid-cols-3">
          {controls.map(([Icon, title, text], index) => (
            <article
              key={String(title)}
              className="group rounded-[1.6rem] border border-[#193250]/10 bg-[#fffdf9] p-7 transition hover:-translate-y-1 hover:shadow-xl"
            >
              <div className="flex items-center justify-between">
                <span className="grid size-12 place-items-center rounded-2xl bg-[#efe8df] text-[#bd585e]">
                  <Icon size={22} />
                </span>
                <small className="font-black text-[#102a43]/25">
                  0{index + 1}
                </small>
              </div>
              <h2 className="mt-12 text-xl font-black text-[#102a43]">
                {String(title)}
              </h2>
              <p className="mt-3 leading-7 text-[#687687]">{String(text)}</p>
            </article>
          ))}
        </div>
      </section>
      <section className="bg-[#102a43] px-5 py-24 text-white sm:px-8 lg:px-12">
        <div className="mx-auto grid max-w-[1440px] gap-14 lg:grid-cols-2">
          <div>
            <p className="mf-kicker !text-[#8bdcc5]">Account readiness</p>
            <h2 className="mf-section-title !text-white">
              Users can see what protects their account.
            </h2>
          </div>
          <div className="grid gap-3">
            {[
              "Confirmed contact routes",
              "Identity review status",
              "Authenticator-based MFA",
              "Intended account use",
              "Operational approval",
            ].map((item, index) => (
              <div
                key={item}
                className="flex items-center gap-4 rounded-xl border border-white/10 bg-white/[.04] p-4"
              >
                <span className="grid size-8 place-items-center rounded-full bg-[#8bdcc5]/12 text-xs font-black text-[#8bdcc5]">
                  {index + 1}
                </span>
                <strong>{item}</strong>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

export function MarketingPage({ kind }: { kind: MarketingPageKind }) {
  return (
    <div className="mf-home min-h-screen bg-[#f7f4ef] text-[#101828]">
      <PublicHeader active={kind} />
      <main>
        {kind === "platform" ? (
          <PlatformPage />
        ) : kind === "environments" ? (
          <EnvironmentsPage />
        ) : kind === "developers" ? (
          <DevelopersPage />
        ) : (
          <SecurityPage />
        )}
      </main>
      <section className="px-5 py-10 sm:px-8 lg:px-12">
        <div className="mx-auto flex max-w-[1440px] flex-col items-start justify-between gap-8 rounded-[2rem] bg-[#bd585e] p-8 text-white sm:p-12 lg:flex-row lg:items-end">
          <div>
            <p className="text-xs font-black uppercase tracking-[.18em] text-white/65">
              Build before you move money
            </p>
            <h2 className="mt-4 max-w-3xl text-4xl font-black tracking-[-.045em] sm:text-5xl">
              Your Sandbox workspace is the next step.
            </h2>
          </div>
          <a
            href={appLink("register")}
            className="inline-flex shrink-0 items-center gap-2 rounded-full bg-white px-7 py-4 font-black text-[#a3474d]"
          >
            Open an account <ArrowRight size={18} />
          </a>
        </div>
      </section>
      <PublicFooter />
    </div>
  );
}
