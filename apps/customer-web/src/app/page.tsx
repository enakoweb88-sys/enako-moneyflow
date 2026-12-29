"use client";

import React from "react";
import { CustomerHeader } from "@/components/layout/CustomerHeader";
import { CustomerSidebar } from "@/components/layout/CustomerSidebar";
import { CustomerOnboarding } from "@/components/common/CustomerOnboarding";
import { useCustomer } from "@/mock/CustomerContext";

// Page Components
import { LandingPage } from "@/components/pages/LandingPage";
import { RegisterPage } from "@/components/pages/RegisterPage";
import { LoginPage } from "@/components/pages/LoginPage";
import { ConfirmEmailPage } from "@/components/pages/ConfirmEmailPage";
import { DashboardPage } from "@/components/pages/DashboardPage";
import { TransferAvailability } from "@/components/pages/TransferAvailability";
import { WalletPage } from "@/components/pages/WalletPage";
import { BeneficiariesPage } from "@/components/pages/BeneficiariesPage";
import { ProfileKycPage } from "@/components/pages/ProfileKycPage";
import { SecurityPage } from "@/components/pages/SecurityPage";
import { NotificationsPage } from "@/components/pages/NotificationsPage";
import { SupportPage } from "@/components/pages/SupportPage";
import { CustomerDevelopersPage } from "@/components/pages/CustomerDevelopersPage";
import { CustomerAnalyticsPage } from "@/components/pages/CustomerAnalyticsPage";
import { DisputesPage } from "@/components/pages/DisputesPage";
import { PaymentActivationPage } from "@/components/pages/PaymentActivationPage";
import { LiveActivationPage } from "@/components/pages/LiveActivationPage";
import { OperationalApprovalPage } from "@/components/pages/OperationalApprovalPage";
import { ResetPasswordPage } from "@/components/pages/ResetPasswordPage";
import { SandboxLabPage } from "@/components/pages/SandboxLabPage";
import { SandboxDashboardPage } from "@/components/pages/SandboxDashboardPage";
import { SandboxDeveloperPage } from "@/components/pages/SandboxDeveloperPage";
import { PilotLivePage } from "@/components/pages/PilotLivePage";

export default function Home() {
  const {
    isLoggedIn,
    authLoading,
    activeNav,
    setActiveNav,
    environment,
    showOnboarding,
  } = useCustomer();

  React.useEffect(() => {
    if (isLoggedIn) return;
    const destination = window.location.hash.replace(/^#/, "");
    if (destination === "login" || destination === "register") {
      setActiveNav(destination);
      window.history.replaceState(null, "", "/");
    }
  }, [isLoggedIn, setActiveNav]);

  if (authLoading)
    return (
      <div className="grid min-h-dvh place-items-center bg-slate-50 text-sm font-medium text-slate-500">
        Restoring your secure session…
      </div>
    );

  // Unauthenticated pages (Landing, Register, Login, MFA)
  const isAuthPage =
    !isLoggedIn ||
    ["landing", "register", "login", "confirm-email"].includes(activeNav);

  const renderContent = () => {
    // If not logged in or on an auth page
    if (isAuthPage && !isLoggedIn) {
      switch (activeNav) {
        case "register":
          return <RegisterPage />;
        case "login":
          return <LoginPage />;
        case "confirm-email":
          return <ConfirmEmailPage />;
        case "landing":
        default:
          return <LandingPage />;
      }
    }

    if (activeNav.startsWith("dev-") || activeNav === "developers") {
      return environment === "sandbox" ? (
        <SandboxDeveloperPage />
      ) : (
        <CustomerDevelopersPage key={activeNav} initialSubPage={activeNav} />
      );
    }

    // Authenticated application pages
    switch (activeNav) {
      case "buy-xaf":
        return environment === "sandbox" ? (
          <SandboxLabPage />
        ) : (
          <TransferAvailability title="Buy XAF" />
        );
      case "sandbox-lab":
        return <SandboxLabPage />;
      case "pilot-live":
        return <PilotLivePage />;
      case "wallet":
        return <WalletPage />;
      case "analytics":
        return <CustomerAnalyticsPage />;
      case "send-withdraw":
        return <TransferAvailability title="Send or withdraw" />;
      case "activate-payments":
        return <PaymentActivationPage />;
      case "live-activation":
        return <LiveActivationPage />;
      case "beneficiaries":
        return <BeneficiariesPage />;
      case "profile-kyc":
        return <ProfileKycPage />;
      case "profile-verification":
        return <ProfileKycPage initialTab="verification" />;
      case "security":
        return <SecurityPage />;
      case "security-mfa":
        return <SecurityPage focusMfa />;
      case "security-phone":
        return <SecurityPage focusRecovery />;
      case "operational-approval":
        return <OperationalApprovalPage />;
      case "reset-password":
        return <ResetPasswordPage />;
      case "notifications":
        return <NotificationsPage />;
      case "support":
        return <SupportPage />;
      case "disputes":
        return <DisputesPage />;
      case "dashboard":
      default:
        return environment === "sandbox" ? (
          <SandboxDashboardPage />
        ) : (
          <DashboardPage />
        );
    }
  };

  // Dedicated Public Marketing Homepage (Stripe-caliber design with custom sticky nav & mega-footer)
  if (!isLoggedIn && activeNav === "landing") {
    return <LandingPage />;
  }

  // Login and registration own the full viewport so the split visual remains immersive.
  if (!isLoggedIn && ["register", "login"].includes(activeNav)) {
    return renderContent();
  }

  // Other logged-out flows retain the public header.
  if (!isLoggedIn || activeNav === "confirm-email") {
    return (
      <div className="min-h-screen flex flex-col bg-slate-50 font-sans">
        <CustomerHeader />
        <div className="flex-1 flex flex-col justify-start">
          {renderContent()}
        </div>
      </div>
    );
  }

  // Logged-in customer portal layout: Top bar + Sidebar + Main content
  const mobileNavTabs = [
    { id: "dashboard", label: "Dashboard" },
    { id: "sandbox-lab", label: "Sandbox lab" },
    { id: "pilot-live", label: "Pilot Live" },
    { id: "wallet", label: "Wallet" },
    { id: "analytics", label: "Analytics" },
    ...(environment === "live"
      ? [{ id: "send-withdraw", label: "Send & Withdraw" }]
      : []),
    ...(environment === "live"
      ? [{ id: "activate-payments", label: "Activate payments" }]
      : []),
    {
      id: "beneficiaries",
      label: environment === "sandbox" ? "Test beneficiaries" : "Beneficiaries",
    },
    { id: "profile-kyc", label: "KYC" },
    { id: "security", label: "Security" },
    { id: "notifications", label: "Notices" },
    { id: "support", label: "Support" },
    {
      id: "disputes",
      label: environment === "sandbox" ? "Test disputes" : "Disputes",
    },
    { id: "developers", label: "API" },
  ];

  return (
    <div className="h-dvh overflow-hidden flex flex-col bg-slate-50 font-sans">
      <CustomerHeader />

      {/* Mobile-only navigation bar (visible below md breakpoint) */}
      <div className="md:hidden bg-white border-b border-slate-200 px-4 py-2 overflow-x-auto flex space-x-2 shrink-0">
        {mobileNavTabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveNav(tab.id)}
            className={`px-3 py-1.5 rounded text-xs whitespace-nowrap font-medium transition-colors ${
              activeNav === tab.id
                ? "bg-[#001f5b] text-white font-semibold"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="flex-1 flex overflow-hidden">
        <CustomerSidebar />
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <div className="max-w-7xl mx-auto">{renderContent()}</div>
        </main>
      </div>
      {isLoggedIn && showOnboarding && <CustomerOnboarding />}
    </div>
  );
}
