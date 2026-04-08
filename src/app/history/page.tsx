"use client";

import { useState } from "react";
import Link from "next/link";
import { usePosStore } from "@/store/pos-store";
import type { Order } from "@/types/pos";

const paymentLabels: Record<string, string> = {
  cash: "現金",
  card: "クレジット",
  qr: "QR",
  ic: "電子マネー",
};

const paymentIcons: Record<string, string> = {
  cash: "💴",
  card: "💳",
  qr: "📱",
  ic: "💎",
};

function formatTime(date: Date): string {
  const d = new Date(date);
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  return `${hh}:${mm}`;
}

function isToday(date: Date): boolean {
  const now = new Date();
  const d = new Date(date);
  return (
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate()
  );
}

function OrderDetail({ order }: { order: Order }) {
  return (
    <div className="mt-3 space-y-2 border-t border-slate-700 pt-3">
      {order.items.map((item) => (
        <div
          key={item.product.id}
          className="flex justify-between text-sm text-slate-400"
        >
          <span>
            {item.product.name} x{item.quantity}
          </span>
          <span>
            ¥{(item.product.price * item.quantity).toLocaleString()}
          </span>
        </div>
      ))}
      <div className="flex justify-between border-t border-slate-700 pt-2 text-sm">
        <span className="text-slate-400">小計</span>
        <span className="text-slate-300">
          ¥{order.subtotal.toLocaleString()}
        </span>
      </div>
      <div className="flex justify-between text-sm">
        <span className="text-slate-400">税</span>
        <span className="text-slate-300">¥{order.tax.toLocaleString()}</span>
      </div>
      {order.payment === "cash" && (
        <>
          <div className="flex justify-between text-sm">
            <span className="text-slate-400">お預かり</span>
            <span className="text-slate-300">
              ¥{order.receivedAmount.toLocaleString()}
            </span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-slate-400">お釣り</span>
            <span className="text-[#22c55e]">
              ¥{order.change.toLocaleString()}
            </span>
          </div>
        </>
      )}
    </div>
  );
}

export default function HistoryPage() {
  const orders = usePosStore((s) => s.orders);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  // Today's orders
  const todayOrders = orders.filter((o) => isToday(o.createdAt));
  const totalSales = todayOrders.reduce((sum, o) => sum + o.total, 0);
  const transactionCount = todayOrders.length;
  const averagePrice =
    transactionCount > 0 ? Math.round(totalSales / transactionCount) : 0;

  return (
    <div className="min-h-screen bg-[#0f172a] text-white">
      {/* Header bar */}
      <header className="flex h-14 items-center justify-between bg-[#1e293b] px-4 shadow-lg">
        <Link
          href="/"
          className="rounded-lg bg-[#0f172a] px-4 py-2 text-sm font-semibold text-slate-300 transition-colors hover:bg-slate-700 active:scale-95"
        >
          レジに戻る
        </Link>
        <h1 className="text-lg font-bold">売上履歴</h1>
        <div className="w-20" />
      </header>

      <div className="mx-auto max-w-2xl p-4 space-y-6">
        {/* Today's summary */}
        <section>
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-slate-400">
            本日の売上サマリー
          </h2>
          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-xl bg-[#1e293b] p-4 text-center">
              <p className="text-xs text-slate-400">売上合計</p>
              <p className="mt-1 text-2xl font-bold text-[#22c55e]">
                ¥{totalSales.toLocaleString()}
              </p>
            </div>
            <div className="rounded-xl bg-[#1e293b] p-4 text-center">
              <p className="text-xs text-slate-400">取引件数</p>
              <p className="mt-1 text-2xl font-bold text-white">
                {transactionCount}
              </p>
            </div>
            <div className="rounded-xl bg-[#1e293b] p-4 text-center">
              <p className="text-xs text-slate-400">平均単価</p>
              <p className="mt-1 text-2xl font-bold text-white">
                ¥{averagePrice.toLocaleString()}
              </p>
            </div>
          </div>
        </section>

        {/* Transaction list */}
        <section>
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-slate-400">
            取引一覧
          </h2>

          {orders.length === 0 ? (
            <div className="rounded-xl bg-[#1e293b] p-8 text-center text-slate-500">
              取引履歴はまだありません
            </div>
          ) : (
            <div className="space-y-2">
              {orders.map((order) => {
                const isExpanded = expandedId === order.id;
                const itemCount = order.items.reduce(
                  (sum, i) => sum + i.quantity,
                  0,
                );

                return (
                  <button
                    key={order.id}
                    type="button"
                    onClick={() =>
                      setExpandedId(isExpanded ? null : order.id)
                    }
                    className="w-full rounded-xl bg-[#1e293b] p-4 text-left transition-colors hover:bg-[#263548] active:scale-[0.99]"
                    aria-expanded={isExpanded}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">
                          {paymentIcons[order.payment]}
                        </span>
                        <div>
                          <p className="font-semibold">
                            ¥{order.total.toLocaleString()}
                          </p>
                          <p className="text-xs text-slate-400">
                            {formatTime(order.createdAt)} /{" "}
                            {paymentLabels[order.payment]} / {itemCount}点
                          </p>
                        </div>
                      </div>
                      <span
                        className={`text-slate-400 transition-transform ${isExpanded ? "rotate-180" : ""}`}
                      >
                        ▼
                      </span>
                    </div>

                    {isExpanded && <OrderDetail order={order} />}
                  </button>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
