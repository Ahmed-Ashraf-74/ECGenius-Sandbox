import { useState } from "react";
import { createPortal } from "react-dom";
import {
  CheckCircle2,
  CreditCard,
  ShieldCheck,
  Smartphone,
  X,
} from "lucide-react";
import Button from "../common/Button";
import type { ConsultationThreadDto } from "../../types/ecg.types";

interface ConsultationPaymentModalProps {
  thread: ConsultationThreadDto | null;
  isPending: boolean;
  onClose: () => void;
  onConfirmPayment: (params: {
    thread: ConsultationThreadDto;
    paymentMethod: "card" | "wallet";
    referenceLast4: string;
  }) => void;
}

export default function ConsultationPaymentModal({
  thread,
  isPending,
  onClose,
  onConfirmPayment,
}: ConsultationPaymentModalProps) {
  const [paymentMethod, setPaymentMethod] = useState<"card" | "wallet">("card");
  const [cardNumber, setCardNumber] = useState("4532 • • 8841");
  const [cardExpiry, setCardExpiry] = useState("09/29");
  const [cardCvv, setCardCvv] = useState("842");
  const [walletPhone, setWalletPhone] = useState("0100 412 8890");

  if (!thread) return null;

  const handleConfirm = () => {
    const referenceLast4 =
      paymentMethod === "card"
        ? cardNumber.replace(/\D/g, "").slice(-4) || "8841"
        : walletPhone.replace(/\D/g, "").slice(-4) || "8890";
    onConfirmPayment({ thread, paymentMethod, referenceLast4 });
  };

  return createPortal(
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-[var(--color-brand-navy)]/20 backdrop-blur-[3px]"
        onClick={onClose}
      />
      <div className="relative z-10 w-full max-w-md rounded-3xl bg-white border border-sky-200 p-6 shadow-2xl space-y-5 animate-dash-card">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-[var(--color-brand-tint)] text-[var(--color-brand-blue)] flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-[var(--color-brand-navy)]">
                ECGenius Secure Checkout
              </h3>
              <p className="text-[11px] text-slate-500">
                {thread.doctorName} • Specialist Consultation
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="rounded-2xl bg-[var(--color-brand-tint)] p-4 flex items-center justify-between">
          <span className="text-xs font-bold text-[var(--color-brand-navy)]">
            Total Amount Due
          </span>
          <span className="text-2xl font-black text-[var(--color-brand-navy)]">
            {thread.feeEgp} EGP
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setPaymentMethod("card")}
            className={`py-2.5 px-3 rounded-2xl border text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer ${
              paymentMethod === "card"
                ? "border-[var(--color-brand-blue)] bg-sky-50 text-[var(--color-brand-navy)]"
                : "border-slate-200 text-slate-500"
            }`}
          >
            <CreditCard className="w-4 h-4 text-[var(--color-brand-blue)]" />
            Bank Card
          </button>
          <button
            type="button"
            onClick={() => setPaymentMethod("wallet")}
            className={`py-2.5 px-3 rounded-2xl border text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer ${
              paymentMethod === "wallet"
                ? "border-[var(--color-brand-blue)] bg-sky-50 text-[var(--color-brand-navy)]"
                : "border-slate-200 text-slate-500"
            }`}
          >
            <Smartphone className="w-4 h-4 text-[var(--color-brand-blue)]" />
            Mobile Wallet
          </button>
        </div>

        {paymentMethod === "card" ? (
          <div className="space-y-3 text-xs">
            <div>
              <label className="font-bold text-[var(--color-brand-navy)] block mb-1">
                Card Number
              </label>
              <input
                type="text"
                value={cardNumber}
                onChange={(e) => setCardNumber(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 font-bold text-slate-800"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="font-bold text-[var(--color-brand-navy)] block mb-1">
                  Expiry
                </label>
                <input
                  type="text"
                  value={cardExpiry}
                  onChange={(e) => setCardExpiry(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 font-bold text-slate-800"
                />
              </div>
              <div>
                <label className="font-bold text-[var(--color-brand-navy)] block mb-1">
                  CVV
                </label>
                <input
                  type="password"
                  value={cardCvv}
                  onChange={(e) => setCardCvv(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 font-bold text-slate-800"
                />
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-1.5 text-xs">
            <label className="font-bold text-[var(--color-brand-navy)] block">
              Vodafone Cash / InstaPay Mobile Number
            </label>
            <input
              type="text"
              value={walletPhone}
              onChange={(e) => setWalletPhone(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 font-bold text-slate-800"
            />
          </div>
        )}

        <Button
          type="button"
          variant="primary"
          size="md"
          className="w-full"
          disabled={isPending}
          onClick={handleConfirm}
        >
          <CheckCircle2 className="w-4 h-4 text-sky-200" />
          {isPending
            ? "Processing Secure Payment..."
            : `Confirm & Pay ${thread.feeEgp} EGP`}
        </Button>
      </div>
    </div>,
    document.body,
  );
}
