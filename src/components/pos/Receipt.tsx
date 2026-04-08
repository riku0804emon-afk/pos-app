"use client";

import { useCallback } from "react";
import type { Order } from "@/types/pos";

const paymentLabels: Record<string, string> = {
  cash: "現金",
  card: "クレジットカード",
  qr: "QRコード決済",
  ic: "電子マネー",
};

function formatDateTime(date: Date): string {
  const d = new Date(date);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  const hh = String(d.getHours()).padStart(2, "0");
  const mi = String(d.getMinutes()).padStart(2, "0");
  const ss = String(d.getSeconds()).padStart(2, "0");
  return `${yyyy}/${mm}/${dd} ${hh}:${mi}:${ss}`;
}

interface ReceiptProps {
  order: Order;
  onNext: () => void;
}

export default function Receipt({ order, onNext }: ReceiptProps) {
  const handlePrint = useCallback(() => {
    window.print();
  }, []);

  // Calculate tax breakdown by rate
  const tax8Items = order.items.filter((i) => i.product.taxRate === 0.08);
  const tax10Items = order.items.filter((i) => i.product.taxRate === 0.1);

  const tax8 = Math.floor(
    tax8Items.reduce(
      (sum, i) => sum + i.product.price * i.quantity * i.product.taxRate,
      0,
    ),
  );
  const tax10 = Math.floor(
    tax10Items.reduce(
      (sum, i) => sum + i.product.price * i.quantity * i.product.taxRate,
      0,
    ),
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="レシート"
    >
      <div className="mx-4 w-full max-w-sm">
        {/* Receipt paper */}
        <div className="rounded-t-2xl bg-white px-6 py-8 font-mono text-sm text-gray-800 shadow-2xl print:shadow-none">
          {/* Store name */}
          <div className="text-center">
            <p className="text-xl font-bold tracking-widest">コンビニPOS</p>
            <p className="mt-1 text-xs text-gray-500">領収書</p>
          </div>

          <div className="my-3 border-t border-dashed border-gray-300" />

          {/* Date + order ID */}
          <div className="flex justify-between text-xs text-gray-500">
            <span>{formatDateTime(order.createdAt)}</span>
            <span>{order.id}</span>
          </div>

          <div className="my-3 border-t border-dashed border-gray-300" />

          {/* Items */}
          <div className="space-y-1">
            {order.items.map((item) => (
              <div
                key={item.product.id}
                className="flex items-baseline justify-between gap-2"
              >
                <span className="truncate">
                  {item.product.name}
                  {item.product.taxRate === 0.08 ? " *" : ""}
                </span>
                <span className="shrink-0 text-right">
                  x{item.quantity}{" "}
                  ¥{(item.product.price * item.quantity).toLocaleString()}
                </span>
              </div>
            ))}
          </div>

          <div className="my-3 border-t border-dashed border-gray-300" />

          {/* Subtotal + tax */}
          <div className="space-y-1">
            <div className="flex justify-between">
              <span>小計</span>
              <span>¥{order.subtotal.toLocaleString()}</span>
            </div>
            {tax8 > 0 && (
              <div className="flex justify-between text-xs text-gray-500">
                <span>(内 税8% 対象)</span>
                <span>¥{tax8.toLocaleString()}</span>
              </div>
            )}
            {tax10 > 0 && (
              <div className="flex justify-between text-xs text-gray-500">
                <span>(内 税10% 対象)</span>
                <span>¥{tax10.toLocaleString()}</span>
              </div>
            )}
          </div>

          <div className="my-3 border-t border-dashed border-gray-300" />

          {/* Grand total */}
          <div className="flex justify-between text-lg font-bold">
            <span>合計</span>
            <span>¥{order.total.toLocaleString()}</span>
          </div>

          <div className="my-3 border-t border-dashed border-gray-300" />

          {/* Payment info */}
          <div className="space-y-1 text-xs">
            <div className="flex justify-between">
              <span>お支払い方法</span>
              <span>{paymentLabels[order.payment]}</span>
            </div>
            {order.payment === "cash" && (
              <>
                <div className="flex justify-between">
                  <span>お預かり</span>
                  <span>¥{order.receivedAmount.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span>お釣り</span>
                  <span>¥{order.change.toLocaleString()}</span>
                </div>
              </>
            )}
          </div>

          <div className="my-3 border-t border-dashed border-gray-300" />

          <p className="text-center text-xs text-gray-400">
            * 軽減税率(8%)対象
          </p>
          <p className="mt-2 text-center text-xs text-gray-400">
            ありがとうございました
          </p>
        </div>

        {/* Action buttons (not printed) */}
        <div className="flex gap-3 rounded-b-2xl bg-[#1e293b] p-4 print:hidden">
          <button
            type="button"
            onClick={handlePrint}
            className="flex-1 rounded-xl bg-slate-600 py-4 text-lg font-semibold text-white transition-colors hover:bg-slate-500 active:scale-95"
          >
            印刷
          </button>
          <button
            type="button"
            onClick={onNext}
            className="flex-1 rounded-xl bg-[#22c55e] py-4 text-lg font-semibold text-white transition-colors hover:bg-[#16a34a] active:scale-95"
          >
            次のお客様
          </button>
        </div>
      </div>
    </div>
  );
}
