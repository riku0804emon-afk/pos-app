import ProductGrid from "@/components/pos/ProductGrid";
import Cart from "@/components/pos/Cart";

export default function Home() {
  return (
    <div className="flex h-full">
      {/* Left: Product Grid */}
      <main className="flex flex-1 flex-col gap-4 overflow-hidden p-4">
        <ProductGrid />
      </main>

      {/* Right: Cart Panel */}
      <aside className="flex w-[380px] shrink-0 flex-col border-l border-[#334155] bg-[#0f172a]">
        <Cart />
      </aside>
    </div>
  );
}
