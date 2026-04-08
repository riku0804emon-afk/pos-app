"use client";

import { usePosStore } from "@/store/pos-store";

function CartItem({
  item,
}: {
  item: { product: { id: string; name: string; price: number }; quantity: number };
}) {
  const updateQuantity = usePosStore((s) => s.updateQuantity);
  const removeFromCart = usePosStore((s) => s.removeFromCart);

  return (
    <div className="flex items-center gap-3 rounded-xl border border-[#334155] bg-[#1e293b] p-3">
      <div className="flex flex-1 flex-col gap-1 min-w-0">
        <span className="truncate text-sm font-medium text-slate-200">
          {item.product.name}
        </span>
        <span className="text-xs text-slate-400">
          {"\u00A5"}{item.product.price.toLocaleString()} x {item.quantity}
        </span>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#334155] bg-[#0f172a] text-xl font-bold text-slate-300 transition-colors active:bg-[#334155]"
          aria-label={`${item.product.name}の数量を減らす`}
        >
          -
        </button>
        <span
          className="w-8 text-center text-base font-bold text-slate-200"
          aria-label={`数量: ${item.quantity}`}
        >
          {item.quantity}
        </span>
        <button
          type="button"
          onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#334155] bg-[#0f172a] text-xl font-bold text-slate-300 transition-colors active:bg-[#334155]"
          aria-label={`${item.product.name}の数量を増やす`}
        >
          +
        </button>
      </div>

      <div className="flex flex-col items-end gap-1">
        <span className="text-sm font-bold text-slate-200">
          {"\u00A5"}{(item.product.price * item.quantity).toLocaleString()}
        </span>
        <button
          type="button"
          onClick={() => removeFromCart(item.product.id)}
          className="flex h-8 items-center rounded-lg px-2 text-xs text-red-400 transition-colors hover:bg-red-400/10 active:bg-red-400/20"
          aria-label={`${item.product.name}を削除`}
        >
          削除
        </button>
      </div>
    </div>
  );
}

export default function Cart({ onCheckout }: { onCheckout: () => void }) {
  const cart = usePosStore((s) => s.cart);
  const clearCart = usePosStore((s) => s.clearCart);
  const getSubtotal = usePosStore((s) => s.getSubtotal);
  const getTax8 = usePosStore((s) => s.getTax8);
  const getTax10 = usePosStore((s) => s.getTax10);
  const getTotalTax = usePosStore((s) => s.getTotalTax);
  const getTotal = usePosStore((s) => s.getTotal);
  const getCartCount = usePosStore((s) => s.getCartCount);

  const subtotal = getSubtotal();
  const tax8 = getTax8();
  const tax10 = getTax10();
  const totalTax = getTotalTax();
  const total = getTotal();
  const cartCount = getCartCount();
  const isEmpty = cart.length === 0;

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[#334155] px-4 py-3">
        <div className="flex items-center gap-3">
          <h2 className="text-lg font-bold text-slate-100">カート</h2>
          {cartCount > 0 && (
            <span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-[#22c55e] px-2 text-xs font-bold text-white">
              {cartCount}
            </span>
          )}
        </div>
        {!isEmpty && (
          <button
            type="button"
            onClick={clearCart}
            className="rounded-lg px-3 py-2 text-sm text-red-400 transition-colors hover:bg-red-400/10 active:bg-red-400/20"
            aria-label="カートをクリア"
          >
            クリア
          </button>
        )}
      </div>

      {/* Items */}
      <div className="flex-1 overflow-y-auto px-4 py-3">
        {isEmpty ? (
          <div className="flex h-full flex-col items-center justify-center gap-2 text-slate-500">
            <svg
              className="h-16 w-16 opacity-30"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 100 4 2 2 0 000-4z"
              />
            </svg>
            <p className="text-sm">カートは空です</p>
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {cart.map((item) => (
              <CartItem key={item.product.id} item={item} />
            ))}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="border-t border-[#334155] px-4 py-4">
        <div className="mb-3 flex flex-col gap-1">
          <div className="flex justify-between text-sm text-slate-400">
            <span>小計</span>
            <span>{"\u00A5"}{subtotal.toLocaleString()}</span>
          </div>
          {tax8 > 0 && (
            <div className="flex justify-between text-sm text-slate-400">
              <span>消費税 (8%)</span>
              <span>{"\u00A5"}{tax8.toLocaleString()}</span>
            </div>
          )}
          {tax10 > 0 && (
            <div className="flex justify-between text-sm text-slate-400">
              <span>消費税 (10%)</span>
              <span>{"\u00A5"}{tax10.toLocaleString()}</span>
            </div>
          )}
          {tax8 > 0 && tax10 > 0 && (
            <div className="flex justify-between text-sm text-slate-400">
              <span>税額合計</span>
              <span>{"\u00A5"}{totalTax.toLocaleString()}</span>
            </div>
          )}
          <div className="mt-2 flex justify-between border-t border-[#334155] pt-2">
            <span className="text-lg font-bold text-slate-100">合計</span>
            <span className="text-2xl font-bold text-[#22c55e]">
              {"\u00A5"}{total.toLocaleString()}
            </span>
          </div>
        </div>

        <button
          type="button"
          disabled={isEmpty}
          onClick={onCheckout}
          className="flex h-14 w-full items-center justify-center rounded-2xl bg-[#22c55e] text-lg font-bold text-white transition-colors active:bg-[#16a34a] disabled:cursor-not-allowed disabled:opacity-40"
          aria-label="お会計に進む"
        >
          お会計
        </button>
      </div>
    </div>
  );
}
