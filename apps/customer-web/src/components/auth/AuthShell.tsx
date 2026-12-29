"use client";

import { motion } from "framer-motion";
import {
  ArrowLeft,
  Check,
  KeyRound,
  LockKeyhole,
  ShieldCheck,
  Smartphone,
  Webhook,
} from "lucide-react";
import { useCustomer } from "@/mock/CustomerContext";

interface AuthShellProps {
  eyebrow: string;
  title: string;
  description: string;
  children: React.ReactNode;
}

const FLOW = [
  { icon: Smartphone, label: "Checkout", meta: "Payment intent" },
  { icon: ShieldCheck, label: "Approval", meta: "Customer confirms" },
  { icon: Webhook, label: "Complete", meta: "Signed response" },
];

export function AuthShell({
  eyebrow,
  title,
  description,
  children,
}: AuthShellProps) {
  const { setActiveNav } = useCustomer();
  const isLogin = title.toLowerCase().includes("welcome");

  return (
    <main className="auth-shell auth-shell-new">
      <section className="auth-story" aria-label="MoneyFlow payment workflow">
        <div className="auth-story-grid" />
        <div className="auth-story-orb auth-story-orb-one" />
        <div className="auth-story-orb auth-story-orb-two" />

        <div className="auth-story-top">
          <button
            type="button"
            onClick={() => setActiveNav("landing")}
            className="auth-back-new"
          >
            <ArrowLeft size={16} /> Back to MoneyFlow
          </button>
          <div className="auth-story-brand">
            <span>E</span>
            <div>
              <small>E-NAKO</small>
              <strong>MoneyFlow</strong>
            </div>
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65 }}
          className="auth-story-copy"
        >
          <p className="auth-story-kicker">
            {isLogin
              ? "Your workspace is ready"
              : "Begin in a safe environment"}
          </p>
          <h2>
            {isLogin
              ? "Continue where your money left off."
              : "Build confidence before you move money."}
          </h2>
          <p>
            {isLogin
              ? "Return to balances, payment events and account readiness from one protected workspace."
              : "Create your identity once, start with Sandbox, and unlock real collections only when your business is ready."}
          </p>
        </motion.div>

        <div className="auth-flow-scene">
          <div className="auth-flow-line" />
          {FLOW.map(({ icon: Icon, label, meta }, index) => (
            <motion.div
              key={label}
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 + index * 0.18 }}
              className="auth-flow-node"
            >
              <span>
                <Icon size={18} />
              </span>
              <div>
                <strong>{label}</strong>
                <small>{meta}</small>
              </div>
              {index < 2 ? (
                <i
                  className="auth-flow-pulse"
                  style={{ animationDelay: `${index * 1.1}s` }}
                />
              ) : (
                <Check size={16} className="auth-flow-check" />
              )}
            </motion.div>
          ))}
        </div>

        <div className="auth-story-bottom">
          <div className="auth-assurance">
            <LockKeyhole size={17} />
            <span>
              <strong>Environment isolated</strong>
              <small>Sandbox and Live stay separate</small>
            </span>
          </div>
          <div className="auth-assurance">
            <KeyRound size={17} />
            <span>
              <strong>Protected access</strong>
              <small>Identity and MFA readiness</small>
            </span>
          </div>
        </div>
      </section>

      <section className="auth-form-side auth-form-side-new">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.08 }}
          className="auth-form-wrap auth-form-wrap-new"
        >
          <button
            type="button"
            onClick={() => setActiveNav("landing")}
            className="auth-mobile-back"
          >
            <ArrowLeft size={16} /> Home
          </button>
          <div className="auth-mobile-brand">
            E-NAKO <span>MoneyFlow</span>
          </div>
          <p className="auth-eyebrow">{eyebrow}</p>
          <h1>{title}</h1>
          <p className="auth-description">{description}</p>
          {children}
          <p className="auth-legal">
            By continuing, you agree to our Terms of Service and Privacy Policy.
          </p>
        </motion.div>
      </section>
    </main>
  );
}
