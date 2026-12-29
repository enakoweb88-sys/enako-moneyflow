"use client";

import { useCustomer } from "@/mock/CustomerContext";

export function TransferAvailability({ title }: { title: string }) {
  const { setActiveNav, environment } = useCustomer();
  return (
    <section className="mx-auto max-w-3xl rounded-[28px] border border-[#eadfd8] bg-[#fffaf5] p-8">
      <h1 className="text-3xl font-bold text-[#102a43]">{title}</h1>
      <p className="my-5 text-sm leading-6 text-slate-600">
        This service is not available for your account. No transfer has been
        initiated.
      </p>
      <div className="flex flex-wrap gap-4">
        <button
          className="rounded-xl bg-[#102a43] px-5 py-3 text-sm font-semibold text-white"
          onClick={() => setActiveNav("wallet")}
        >
          View wallet
        </button>
        {environment === "sandbox" && (
          <button onClick={() => setActiveNav("sandbox-lab")}>
            Open sandbox lab
          </button>
        )}
      </div>
    </section>
  );
}
