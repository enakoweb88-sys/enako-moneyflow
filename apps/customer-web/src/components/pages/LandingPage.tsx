"use client";

import React, { useEffect, useState } from "react";
import {
  ArrowRight,
  Check,
  ChevronDown,
  Code2,
  Fingerprint,
  Globe2,
  LockKeyhole,
  Menu,
  Play,
  ShieldCheck,
  Webhook,
  X,
} from "lucide-react";
import { useCustomer } from "@/mock/CustomerContext";

const FLOW_STEPS = [
  { label: "Create checkout", detail: "Merchant order", tone: "navy" },
  { label: "Customer approval", detail: "Mobile authorization", tone: "amber" },
  { label: "Provider confirmation", detail: "Check status", tone: "green" },
  { label: "Webhook delivery", detail: "Verify signature", tone: "teal" },
] as const;

const ENVIRONMENTS = [
  {
    id: "sandbox",
    eyebrow: "Build safely",
    title: "Sandbox",
    text: "Create revocable test keys, simulate successful, pending and failed payments, and validate your order logic without moving money.",
    points: [
      "Deterministic outcomes",
      "Idempotency testing",
      "Webhook verification",
    ],
    status: "Available",
  },
  {
    id: "pilot",
    eyebrow: "Prove the checkout",
    title: "Pilot Live",
    text: "Use the same payment contract for controlled, low-value collections. Real funds remain held until the business completes Live activation.",
    points: [
      "Collection-only access",
      "Provider readiness checks",
      "Held-balance controls",
    ],
    status: "Provider activation required",
  },
  {
    id: "live",
    eyebrow: "Operate with control",
    title: "Live",
    text: "Unlock production collections, withdrawals and operational controls after identity, security and compliance checks are approved.",
    points: [
      "Production API keys",
      "Operational approval",
      "Environment isolation",
    ],
    status: "Verification required",
  },
] as const;

const CAPABILITIES = [
  {
    number: "01",
    title: "A checkout contract developers can trust",
    text: "One payment request, stable idempotency semantics and a status endpoint built for retries—not optimistic success screens.",
    accent: "bg-[#ffd9cf]",
  },
  {
    number: "02",
    title: "Money environments that never blur",
    text: "Sandbox, Pilot Live and Live balances, keys, beneficiaries and transactions remain visibly separated.",
    accent: "bg-[#d8eee7]",
  },
  {
    number: "03",
    title: "Evidence for every state change",
    text: "Signed webhooks, delivery attempts and immutable references give finance and engineering one shared trail.",
    accent: "bg-[#dfe6f6]",
  },
] as const;

export const LandingPage: React.FC = () => {
  const { setActiveNav } = useCustomer();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [flowIndex, setFlowIndex] = useState(0);
  const [environment, setEnvironment] = useState(0);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const timer = window.setInterval(
      () => setFlowIndex((current) => (current + 1) % FLOW_STEPS.length),
      2400,
    );
    return () => window.clearInterval(timer);
  }, []);

  const goTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    setMobileOpen(false);
  };

  const activeEnvironment = ENVIRONMENTS[environment];

  return (
    <div className="mf-home min-h-screen overflow-x-hidden bg-[#f7f4ef] text-[#101828]">
      <nav
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
          scrolled
            ? "border-b border-[#193250]/10 bg-[#fffdf9]/90 shadow-[0_12px_35px_rgba(20,33,51,0.06)] backdrop-blur-xl"
            : "bg-transparent"
        }`}
      >
        <div className="mx-auto flex h-[76px] max-w-[1440px] items-center justify-between px-5 sm:px-8 lg:px-12">
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="group flex items-center gap-3"
            aria-label="MoneyFlow home"
          >
            <span className="grid size-10 place-items-center rounded-full bg-[#102a43] text-sm font-black text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,.12)]">
              E
            </span>
            <span className="text-left">
              <span className="block text-[11px] font-bold uppercase tracking-[0.2em] text-[#bf5b60]">
                E-NAKO
              </span>
              <span className="block text-lg font-extrabold tracking-[-0.03em] text-[#102a43]">
                MoneyFlow
              </span>
            </span>
          </button>

          <div className="hidden items-center gap-8 lg:flex">
            <a href="/platform" className="mf-nav-link">
              Platform
            </a>
            <a href="/environments" className="mf-nav-link">
              Environments
            </a>
            <a href="/developers" className="mf-nav-link">
              Developers
            </a>
            <a href="/security" className="mf-nav-link">
              Security
            </a>
          </div>

          <div className="hidden items-center gap-3 sm:flex">
            <button
              type="button"
              onClick={() => setActiveNav("login")}
              className="rounded-full px-5 py-2.5 text-sm font-bold text-[#102a43] transition hover:bg-white/70"
            >
              Sign in
            </button>
            <button
              type="button"
              onClick={() => setActiveNav("register")}
              className="mf-button-primary"
            >
              Open an account <ArrowRight size={16} />
            </button>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((open) => !open)}
            className="grid size-11 place-items-center rounded-full border border-[#193250]/10 bg-white/70 sm:hidden"
            aria-label="Toggle navigation"
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        {mobileOpen && (
          <div className="border-t border-[#193250]/10 bg-[#fffdf9] px-5 py-5 sm:hidden">
            <div className="grid gap-2">
              {[
                ["platform", "Platform"],
                ["environments", "Environments"],
                ["developers", "Developers"],
                ["security", "Security"],
              ].map(([id, label]) => (
                <a
                  key={id}
                  href={`/${id}`}
                  className="rounded-xl px-3 py-3 text-left font-bold hover:bg-[#f7f4ef]"
                >
                  {label}
                </a>
              ))}
              <div className="mt-3 grid grid-cols-2 gap-3">
                <button
                  onClick={() => setActiveNav("login")}
                  className="mf-button-secondary"
                >
                  Sign in
                </button>
                <button
                  onClick={() => setActiveNav("register")}
                  className="mf-button-primary justify-center"
                >
                  Get started
                </button>
              </div>
            </div>
          </div>
        )}
      </nav>

      <main>
        <section className="relative min-h-[820px] overflow-hidden px-5 pb-20 pt-36 sm:px-8 lg:px-12 lg:pb-28 lg:pt-44">
          <div className="mf-hero-orb mf-hero-orb-one" />
          <div className="mf-hero-orb mf-hero-orb-two" />
          <div className="mf-grid-field" />

          <div className="relative z-10 mx-auto grid max-w-[1440px] items-center gap-16 xl:grid-cols-[1.02fr_.98fr]">
            <div className="max-w-[760px]">
              <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-[#bf5b60]/20 bg-[#fff8f3]/90 px-4 py-2 text-xs font-extrabold uppercase tracking-[0.14em] text-[#a9484e] shadow-sm">
                <span className="relative flex size-2">
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-[#bf5b60] opacity-40" />
                  <span className="relative inline-flex size-2 rounded-full bg-[#bf5b60]" />
                </span>
                Payment infrastructure for Cameroon
              </div>

              <h1 className="max-w-[780px] text-[clamp(3.6rem,7vw,7.4rem)] font-black leading-[0.89] tracking-[-0.065em] text-[#102a43]">
                Money moves.
                <span className="block text-[#bd585e]">
                  Your business keeps pace.
                </span>
              </h1>
              <p className="mt-8 max-w-2xl text-lg leading-8 text-[#526273] sm:text-xl">
                Accept mobile-money payments, test every outcome, reconcile
                every event and graduate to Live from one controlled workspace.
              </p>

              <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                <button
                  onClick={() => setActiveNav("register")}
                  className="mf-button-primary mf-button-large"
                >
                  Start in Sandbox <ArrowRight size={18} />
                </button>
                <button
                  onClick={() => goTo("platform")}
                  className="mf-button-secondary mf-button-large"
                >
                  <Play size={17} fill="currentColor" /> See how it works
                </button>
              </div>

              <div className="mt-10 flex flex-wrap gap-x-7 gap-y-3 text-sm font-semibold text-[#536273]">
                {[
                  "No card required",
                  "Revocable test keys",
                  "Signed webhook events",
                ].map((item) => (
                  <span key={item} className="flex items-center gap-2">
                    <Check
                      size={15}
                      strokeWidth={3}
                      className="text-[#319179]"
                    />{" "}
                    {item}
                  </span>
                ))}
              </div>
            </div>

            <div className="relative mx-auto w-full max-w-[650px]">
              <div className="mf-console-shell">
                <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
                  <div className="flex items-center gap-2">
                    <span className="size-2.5 rounded-full bg-[#ff8d86]" />
                    <span className="size-2.5 rounded-full bg-[#f3c96b]" />
                    <span className="size-2.5 rounded-full bg-[#78d0b5]" />
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/45">
                    Live orchestration
                  </span>
                </div>

                <div className="p-5 sm:p-7">
                  <div className="mb-7 flex items-start justify-between gap-5">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#7ed6c0]">
                        Payment session
                      </p>
                      <p className="mt-2 text-2xl font-black tracking-tight text-white">
                        How checkout works
                      </p>
                    </div>
                    <span className="rounded-full bg-[#f3c96b]/15 px-3 py-1.5 text-xs font-bold text-[#f6d887]">
                      Payment flow
                    </span>
                  </div>

                  <div className="relative grid gap-3">
                    <div className="absolute bottom-6 left-[19px] top-6 w-px bg-white/10" />
                    {FLOW_STEPS.map((step, index) => {
                      const active = index === flowIndex;
                      const complete =
                        index < flowIndex ||
                        (flowIndex === FLOW_STEPS.length - 1 &&
                          index < flowIndex);
                      return (
                        <div
                          key={step.label}
                          className={`mf-flow-step ${active ? "is-active" : ""}`}
                        >
                          <span
                            className={`relative z-10 grid size-10 place-items-center rounded-full border ${active || complete ? "border-[#75d0b7] bg-[#173f46] text-[#91e1ca]" : "border-white/15 bg-[#122a46] text-white/35"}`}
                          >
                            {complete ? (
                              <Check size={16} />
                            ) : (
                              <span className="size-1.5 rounded-full bg-current" />
                            )}
                          </span>
                          <div className="min-w-0 flex-1">
                            <p
                              className={`font-bold ${active ? "text-white" : "text-white/65"}`}
                            >
                              {step.label}
                            </p>
                            <p className="mt-0.5 text-xs text-white/38">
                              {step.detail}
                            </p>
                          </div>
                          {active && (
                            <span className="mf-live-wave">
                              <i />
                              <i />
                              <i />
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  <div className="mt-7 grid grid-cols-3 gap-2 rounded-2xl border border-white/10 bg-white/[0.045] p-3 text-center">
                    <div>
                      <p className="text-[10px] uppercase tracking-wider text-white/35">
                        Currency
                      </p>
                      <p className="mt-1 font-extrabold text-white">XAF</p>
                    </div>
                    <div className="border-x border-white/10">
                      <p className="text-[10px] uppercase tracking-wider text-white/35">
                        Channel
                      </p>
                      <p className="mt-1 font-extrabold text-white">MoMo</p>
                    </div>
                    <div>
                      <p className="text-[10px] uppercase tracking-wider text-white/35">
                        Mode
                      </p>
                      <p className="mt-1 font-extrabold text-[#f4d58c]">
                        Pilot
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mf-floating-note mf-floating-note-left">
                <Webhook size={17} className="text-[#319179]" />
                <div>
                  <p className="font-extrabold">Webhook signed</p>
                  <p className="text-xs text-[#718092]">HMAC-SHA256</p>
                </div>
              </div>
              <div className="mf-floating-note mf-floating-note-right">
                <ShieldCheck size={18} className="text-[#bd585e]" />
                <div>
                  <p className="font-extrabold">Funds controlled</p>
                  <p className="text-xs text-[#718092]">Environment isolated</p>
                </div>
              </div>
            </div>
          </div>

          <button
            onClick={() => goTo("platform")}
            className="absolute bottom-7 left-1/2 z-10 hidden -translate-x-1/2 items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#647284] lg:flex"
          >
            Explore the platform{" "}
            <ChevronDown size={15} className="animate-bounce" />
          </button>
        </section>

        <section className="border-y border-[#193250]/10 bg-[#fffdf9] px-5 py-5 sm:px-8 lg:px-12">
          <div className="mx-auto flex max-w-[1440px] flex-col gap-4 text-sm text-[#617082] lg:flex-row lg:items-center lg:justify-between">
            <p className="font-bold text-[#102a43]">
              Designed for the full payment lifecycle
            </p>
            <div className="flex flex-wrap gap-x-8 gap-y-3 font-semibold">
              <span>MTN MoMo readiness</span>
              <span>Orange Money readiness</span>
              <span>PostgreSQL ledger</span>
              <span>Supabase identity</span>
            </div>
          </div>
        </section>

        <section id="platform" className="px-5 py-24 sm:px-8 lg:px-12 lg:py-32">
          <div className="mx-auto max-w-[1440px]">
            <div className="grid gap-8 lg:grid-cols-[.75fr_1.25fr] lg:items-end">
              <div>
                <p className="mf-kicker">One operating layer</p>
                <h2 className="mf-section-title">
                  Built around what happens after “Pay”.
                </h2>
              </div>
              <p className="max-w-2xl text-lg leading-8 text-[#647284] lg:justify-self-end">
                A payment product is more than a button. MoneyFlow brings the
                customer prompt, provider state, merchant reference, ledger
                movement and webhook evidence into one understandable sequence.
              </p>
            </div>

            <div className="mt-16 grid gap-5 lg:grid-cols-3">
              {CAPABILITIES.map((item) => (
                <article key={item.number} className="mf-capability group">
                  <div
                    className={`mb-12 grid size-14 place-items-center rounded-2xl ${item.accent} text-sm font-black text-[#102a43] transition-transform duration-500 group-hover:-rotate-3 group-hover:scale-105`}
                  >
                    {item.number}
                  </div>
                  <h3 className="max-w-sm text-2xl font-black leading-tight tracking-[-0.035em] text-[#102a43]">
                    {item.title}
                  </h3>
                  <p className="mt-4 leading-7 text-[#667587]">{item.text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section
          id="environments"
          className="bg-[#102a43] px-5 py-24 text-white sm:px-8 lg:px-12 lg:py-32"
        >
          <div className="mx-auto grid max-w-[1440px] gap-14 xl:grid-cols-[.82fr_1.18fr] xl:items-center">
            <div>
              <p className="mf-kicker !text-[#8bdcc5]">
                Progress without guesswork
              </p>
              <h2 className="mf-section-title !text-white">
                Three environments. One integration contract.
              </h2>
              <p className="mt-6 max-w-xl text-lg leading-8 text-white/58">
                Start with simulation, prove a controlled collection when
                providers are enabled, then unlock production access after your
                account is ready.
              </p>
              <div className="mt-10 grid gap-3">
                {ENVIRONMENTS.map((item, index) => (
                  <button
                    key={item.id}
                    onClick={() => setEnvironment(index)}
                    className={`mf-environment-tab ${environment === index ? "is-active" : ""}`}
                  >
                    <span className="text-xs font-black text-white/35">
                      0{index + 1}
                    </span>
                    <span className="flex-1 text-left">
                      <strong className="block text-base">{item.title}</strong>
                      <small className="text-white/42">{item.eyebrow}</small>
                    </span>
                    <ArrowRight size={17} />
                  </button>
                ))}
              </div>
            </div>

            <div className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-[#173652] p-7 shadow-[0_35px_80px_rgba(0,0,0,.28)] sm:p-10 lg:p-12">
              <div className="absolute -right-20 -top-24 size-72 rounded-full bg-[#bd585e]/20 blur-3xl" />
              <div className="relative">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <span className="rounded-full bg-white/8 px-3 py-1.5 text-xs font-bold text-white/65">
                    {activeEnvironment.status}
                  </span>
                  <span className="font-mono text-xs text-[#8bdcc5]">
                    ENV / {activeEnvironment.id.toUpperCase()}
                  </span>
                </div>
                <h3 className="mt-14 text-5xl font-black tracking-[-0.05em]">
                  {activeEnvironment.title}
                </h3>
                <p className="mt-5 max-w-xl text-lg leading-8 text-white/62">
                  {activeEnvironment.text}
                </p>
                <div className="mt-10 grid gap-3 sm:grid-cols-3">
                  {activeEnvironment.points.map((point) => (
                    <div
                      key={point}
                      className="rounded-2xl border border-white/10 bg-white/[0.045] p-4"
                    >
                      <Check size={17} className="mb-5 text-[#8bdcc5]" />
                      <p className="text-sm font-bold leading-5">{point}</p>
                    </div>
                  ))}
                </div>
                <button
                  onClick={() => setActiveNav("register")}
                  className="mt-9 inline-flex items-center gap-2 text-sm font-extrabold text-[#8bdcc5] hover:text-white"
                >
                  Create your workspace <ArrowRight size={16} />
                </button>
              </div>
            </div>
          </div>
        </section>

        <section
          id="developers"
          className="px-5 py-24 sm:px-8 lg:px-12 lg:py-32"
        >
          <div className="mx-auto grid max-w-[1440px] gap-14 xl:grid-cols-[.9fr_1.1fr] xl:items-center">
            <div>
              <p className="mf-kicker">Developer experience</p>
              <h2 className="mf-section-title">
                A payment API that explains itself.
              </h2>
              <p className="mt-6 max-w-xl text-lg leading-8 text-[#647284]">
                Create a payment with your own order reference. Poll when you
                need to. Trust completion only after a verified provider result
                and signed webhook.
              </p>
              <div className="mt-9 grid gap-5 sm:grid-cols-2">
                <div className="flex gap-4">
                  <Code2 className="mt-1 shrink-0 text-[#bd585e]" />
                  <div>
                    <p className="font-black text-[#102a43]">Stable contract</p>
                    <p className="mt-1 text-sm leading-6 text-[#6d7988]">
                      Keep the same request shape as you move between
                      environments.
                    </p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <Webhook className="mt-1 shrink-0 text-[#319179]" />
                  <div>
                    <p className="font-black text-[#102a43]">Signed delivery</p>
                    <p className="mt-1 text-sm leading-6 text-[#6d7988]">
                      Verify event identity and inspect retry history from the
                      portal.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="overflow-hidden rounded-[1.75rem] bg-[#0d2035] shadow-[0_35px_70px_rgba(15,36,57,.25)]">
              <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
                <div className="flex items-center gap-2">
                  <span className="size-2 rounded-full bg-[#ff8d86]" />
                  <span className="size-2 rounded-full bg-[#f3c96b]" />
                  <span className="size-2 rounded-full bg-[#78d0b5]" />
                </div>
                <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/35">
                  Create payment
                </span>
              </div>
              <pre className="overflow-x-auto p-6 text-[12px] leading-7 text-[#d9e4ee] sm:p-8 sm:text-sm">
                <code>{`POST /api/v1/payments
Authorization: Bearer $MONEYFLOW_API_KEY
Idempotency-Key: <unique-key>

{
  "amount": <amount>,
  "currency": "XAF",
  "provider": "MTN_MOMO",
  "payer": { "phone": "<payer-phone>" },
  "merchantReference": "<order-reference>"
}`}</code>
              </pre>
              <div className="flex items-center gap-3 border-t border-white/10 bg-[#102a43] px-6 py-4 text-xs font-bold text-[#8bdcc5]">
                <span className="size-2 animate-pulse rounded-full bg-[#8bdcc5]" />{" "}
                Request is idempotent and environment-scoped
              </div>
            </div>
          </div>
        </section>

        <section id="security" className="px-5 pb-24 sm:px-8 lg:px-12 lg:pb-32">
          <div className="mx-auto max-w-[1440px] overflow-hidden rounded-[2.25rem] bg-[#efe8df] p-7 sm:p-10 lg:p-16">
            <div className="grid gap-14 lg:grid-cols-[.9fr_1.1fr] lg:items-center">
              <div>
                <p className="mf-kicker">Controls before velocity</p>
                <h2 className="mf-section-title">
                  Security is a visible part of the product.
                </h2>
                <p className="mt-6 max-w-xl text-lg leading-8 text-[#647284]">
                  Account readiness is clear to the user: verified identity and
                  contact routes, MFA, operational review, isolated credentials
                  and encrypted sensitive references.
                </p>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                {[
                  [
                    Fingerprint,
                    "Identity & verification",
                    "A guided, persistent submission journey.",
                  ],
                  [
                    LockKeyhole,
                    "Two-step security",
                    "Authenticator-based MFA and recovery readiness.",
                  ],
                  [
                    Globe2,
                    "Environment boundaries",
                    "Keys and financial state remain isolated.",
                  ],
                  [
                    ShieldCheck,
                    "Provider authority",
                    "Completion follows verified provider status.",
                  ],
                ].map(([Icon, title, text]) => {
                  const FeatureIcon = Icon as React.ComponentType<{
                    size?: number;
                    className?: string;
                  }>;
                  return (
                    <div
                      key={String(title)}
                      className="rounded-2xl border border-[#102a43]/8 bg-[#fffdf9]/80 p-5"
                    >
                      <FeatureIcon size={21} className="text-[#bd585e]" />
                      <h3 className="mt-7 font-black text-[#102a43]">
                        {String(title)}
                      </h3>
                      <p className="mt-2 text-sm leading-6 text-[#6c7885]">
                        {String(text)}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        <section className="px-5 pb-10 sm:px-8 lg:px-12">
          <div className="relative mx-auto max-w-[1440px] overflow-hidden rounded-[2.25rem] bg-[#bd585e] px-7 py-16 text-white sm:px-12 lg:px-20 lg:py-20">
            <div className="absolute -right-16 -top-28 size-96 rounded-full border-[70px] border-white/8" />
            <div className="relative z-10 grid gap-10 lg:grid-cols-[1fr_auto] lg:items-end">
              <div>
                <p className="text-xs font-black uppercase tracking-[0.18em] text-white/65">
                  Your first request can be a safe one
                </p>
                <h2 className="mt-5 max-w-4xl text-[clamp(2.8rem,6vw,5.4rem)] font-black leading-[.95] tracking-[-0.055em]">
                  Build the payment flow before real money enters it.
                </h2>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
                <button
                  onClick={() => setActiveNav("register")}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-7 py-4 font-black text-[#9f444a] transition hover:-translate-y-0.5 hover:shadow-xl"
                >
                  Create account <ArrowRight size={18} />
                </button>
                <button
                  onClick={() => setActiveNav("login")}
                  className="inline-flex items-center justify-center rounded-full border border-white/25 px-7 py-4 font-bold transition hover:bg-white/10"
                >
                  Sign in
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="px-5 py-12 sm:px-8 lg:px-12">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-8 border-t border-[#193250]/10 pt-10 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-lg font-black text-[#102a43]">
              E-NAKO MoneyFlow
            </p>
            <p className="mt-2 max-w-md text-sm leading-6 text-[#6a7786]">
              Payment orchestration and account infrastructure designed for
              controlled movement between Sandbox, Pilot Live and Live.
            </p>
          </div>
          <div className="flex flex-wrap gap-x-7 gap-y-3 text-sm font-bold text-[#516071]">
            <a href="/platform">Platform</a>
            <a href="/developers">Developers</a>
            <a href="/security">Security</a>
            <button onClick={() => setActiveNav("login")}>Sign in</button>
          </div>
        </div>
        <div className="mx-auto mt-10 flex max-w-[1440px] flex-col gap-2 border-t border-[#193250]/8 pt-6 text-xs text-[#7a8591] sm:flex-row sm:justify-between">
          <p>© 2026 E-NAKO Company PLC. All rights reserved.</p>
          <p>Cameroon · XAF payment infrastructure</p>
        </div>
      </footer>
    </div>
  );
};
