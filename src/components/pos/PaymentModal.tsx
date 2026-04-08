"use client";

import { useState, useCallback } from "react";
import { usePosStore } from "@/store/pos-store";
import type { PaymentMethod, Order } from "@/types/pos";

const paymentMethods: { method: PaymentMethod; label: string; icon: string }[] =
  [
    { method: "cash", label: "現金", icon: "💴" },
    { method: "card", label: "クレジット", icon: "💳" },
    { method: "qr", label: "QRコード", icon: "📱" },
    { method: "ic", label: "電子マネー", icon: "💎" },
  ];

const numKeys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0", "00", "C"];

const quickAmounts = [
  { label: "¥1,000", value: 1000 },
  { label: "¥5,000", value: 5000 },
  { label: "¥10,000", value: 10000 },
];

interface PaymentModalProps {
  open: boolean;
  onClose: () => void;
  onComplete: (order: Order) => void;
}

export default function PaymentModal({
  open,
  onClose,
  onComplete,
}: PaymentModalProps) {
  const getTotal = usePosStore((s) => s.getTotal);
  const checkout = usePosStore((s) => s.checkout);

  const total = getTotal();

  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod | null>(
    null,
  );
  const [receivedInput, setReceivedInput] = useState("0");

  const receivedAmount = Number(receivedInput);
  const change = receivedAmount - total;

  const handleNumKey = useCallback(
    (key: string) => {
      if (key === "C") {
        setReceivedInput("0");
        return;
      }
      setReceivedInput((prev) => {
        const next = prev === "0" ? key : prev + key;
        // Cap at 10 digits
        if (next.length > 10) return prev;
        return next;
      });
    },
    [],
  );

  const handleQuickAmount = useCallback((value: number) => {
    setReceivedInput(String(value));
  }, []);

  const handleExact = useCallback(() => {
    setReceivedInput(String(total));
  }, [total]);

  const handleConfirm = useCallback(() => {
    if (!selectedMethod) return;
    const received = selectedMethod === "cash" ? receivedAmount : total;
    if (selectedMethod === "cash" && received < total) return;
    const order = checkout(selectedMethod, received);
    // Reset local state
    setSelectedMethod(null);
    setReceivedInput("0");
    onComplete(order);
  }, [selectedMethod, receivedAmount, total, checkout, onComplete]);

  const handleCancel = useCallback(() => {
    setSelectedMethod(null);
    setReceivedInput("0");
    onClose();
  }, [onClose]);

  if (!open) return null;

  const canConfirm =
    selectedMethod !== null &&
    (selectedMethod !== "cash" || receivedAmount >= total);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="決済画面"
    >
      <div className="w-full max-w-lg mx-4 rounded-2xl bg-[#1e293b] p-6 shadow-2xl max-h-[95vh] overflow-y-auto">
        {/* Total */}
        <div className="text-center mb-6">
          <p className="text-sm text-slate-400">合計金額</p>
          <p className="text-4xl font-bold text-white mt-1">
            ¥{total.toLocaleString()}
          </p>
        </div>

        {/* Payment method selection */}
        <div className="grid grid-cols-2 gap-3 mb-6">
          {paymentMethods.map(({ method, label, icon }) => (
            <button
              key={method}
              type="button"
              onClick={() => {
                setSelectedMethod(method);
                setReceivedInput("0");
              }}
              className={`flex flex-col items-center justify-center gap-1 rounded-xl p-4 text-lg font-semibold transition-all active:scale-95 ${
                selectedMethod === method
                  ? "bg-[#22c55e] text-white ring-2 ring-[#22c55e]/50"
                  : "bg-[#0f172a] text-slate-300 hover:bg-[#0f172a]/80"
              }`}
            >
              <span className="text-3xl">{icon}</span>
              <span>{label}</span>
            </button>
          ))}
        </div>

        {/* Cash-specific: numpad + quick amounts */}
        {selectedMethod === "cash" && (
          <div className="mb-6 space-y-4">
            {/* Received amount display */}
            <div className="rounded-xl bg-[#0f172a] p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-400">受取金額</span>
                <span className="text-2xl font-bold text-white">
                  ¥{receivedAmount.toLocaleString()}
                </span>
              </div>
              <div className="mt-2 flex items-center justify-between border-t border-slate-700 pt-2">
                <span className="text-sm text-slate-400">お釣り</span>
                <span
                  className={`text-2xl font-bold ${change >= 0 ? "text-[#22c55e]" : "text-red-400"}`}
                >
                  ¥{change >= 0 ? change.toLocaleString() : "---"}
                </span>
              </div>
            </div>

            {/* Quick amount buttons */}
            <div className="grid grid-cols-4 gap-2">
              {quickAmounts.map(({ label, value }) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => handleQuickAmount(value)}
                  className="rounded-lg bg-[#0f172a] px-2 py-3 text-sm font-semibold text-slate-300 transition-colors hover:bg-slate-700 active:scale-95"
                >
                  {label}
                </button>
              ))}
              <button
                type="button"
                onClick={handleExact}
                className="rounded-lg bg-[#0f172a] px-2 py-3 text-sm font-semibold text-[#22c55e] transition-colors hover:bg-slate-700 active:scale-95"
              >
                ぴったり
              </button>
            </div>

            {/* Numpad */}
            <div className="grid grid-cols-3 gap-2">
              {numKeys.map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => handleNumKey(key)}
                  className={`rounded-xl py-4 text-xl font-bold transition-colors active:scale-95 ${
                    key === "C"
                      ? "bg-red-500/20 text-red-400 hover:bg-red-500/30"
                      : "bg-[#0f172a] text-white hover:bg-slate-700"
                  }`}
                >
                  {key}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Non-cash confirmation hint */}
        {selectedMethod && selectedMethod !== "cash" && (
          <div className="mb-6 rounded-xl bg-[#0f172a] p-6 text-center">
            <p className="text-slate-400">
              {selectedMethod === "card" && "カードリーダーで読み取り後"}
              {selectedMethod === "qr" && "QRコードを読み取り後"}
              {selectedMethod === "ic" && "端末にタッチ後"}
            </p>
            <p className="mt-2 text-lg font-semibold text-white">
              「お会計確定」を押してください
            </p>
          </div>
        )}

        {/* Action buttons */}
        <div className="flex gap-3">
          <button
            type="button"
            onClick={handleCancel}
            className="flex-1 rounded-xl bg-slate-600 py-4 text-lg font-semibold text-white transition-colors hover:bg-slate-500 active:scale-95"
          >
            キャンセル
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={!canConfirm}
            className={`flex-1 rounded-xl py-4 text-lg font-semibold text-white transition-colors active:scale-95 ${
              canConfirm
                ? "bg-[#22c55e] hover:bg-[#16a34a]"
                : "cursor-not-allowed bg-[#22c55e]/30 text-white/50"
            }`}
          >
            お会計確定
          </button>
        </div>
      </div>
    </div>
  );
}
