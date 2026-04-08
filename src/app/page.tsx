"use client";

import { useState } from "react";
import ProductGrid from "@/components/pos/ProductGrid";
import Cart from "@/components/pos/Cart";
import Header from "@/components/pos/Header";
import PaymentModal from "@/components/pos/PaymentModal";
import Receipt from "@/components/pos/Receipt";
import type { Order } from "@/types/pos";

export default function Home() {
  const [showPayment, setShowPayment] = useState(false);
  const [completedOrder, setCompletedOrder] = useState<Order | null>(null);

  return (
    <div className="flex h-dvh flex-col">
      <Header />
      <div className="flex flex-1 overflow-hidden">
        {/* Left: Product Grid */}
        <main className="flex flex-1 flex-col overflow-hidden p-4">
          <ProductGrid />
        </main>

        {/* Right: Cart Panel */}
        <aside className="flex w-[380px] shrink-0 flex-col border-l border-[#334155] bg-[#0f172a]">
          <Cart onCheckout={() => setShowPayment(true)} />
        </aside>
      </div>

      {/* Payment Modal */}
      <PaymentModal
        open={showPayment}
        onClose={() => setShowPayment(false)}
        onComplete={(order) => {
          setShowPayment(false);
          setCompletedOrder(order);
        }}
      />

      {/* Receipt Modal */}
      {completedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <Receipt
            order={completedOrder}
            onNext={() => setCompletedOrder(null)}
          />
        </div>
      )}
    </div>
  );
}
