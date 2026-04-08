"use client";

import { useCallback, useMemo, useState } from "react";
import { usePosStore } from "@/store/pos-store";
import { categories } from "@/data/categories";
import { products } from "@/data/products";
import type { Product } from "@/types/pos";

const categoryIconMap: Record<string, string> = {
  drink: "\uD83E\uDD64",
  food: "\uD83C\uDF59",
  snack: "\uD83C\uDF6B",
  daily: "\uD83E\uDDF4",
};

function ProductCard({
  product,
  quantity,
  onAdd,
}: {
  product: Product;
  quantity: number;
  onAdd: () => void;
}) {
  const [tapped, setTapped] = useState(false);

  const handleTap = useCallback(() => {
    onAdd();
    setTapped(true);
    setTimeout(() => setTapped(false), 150);
  }, [onAdd]);

  return (
    <button
      type="button"
      onClick={handleTap}
      className={`relative flex flex-col items-center justify-center gap-2 rounded-2xl border border-[#334155] bg-[#1e293b] p-4 transition-transform duration-150 select-none ${tapped ? "scale-95" : "scale-100"} active:scale-95 hover:border-[#22c55e]/50`}
      aria-label={`${product.name} ${product.price}円をカートに追加`}
    >
      {quantity > 0 && (
        <span
          className="absolute -top-2 -right-2 flex h-7 w-7 items-center justify-center rounded-full bg-[#22c55e] text-xs font-bold text-white"
          aria-label={`カート内: ${quantity}個`}
        >
          {quantity}
        </span>
      )}
      <span className="text-3xl" role="img" aria-hidden="true">
        {categoryIconMap[product.category] ?? "\uD83D\uDCE6"}
      </span>
      <span className="text-center text-sm font-medium text-slate-200 leading-tight">
        {product.name}
      </span>
      <span className="text-lg font-bold text-[#22c55e]">
        {"\u00A5"}{product.price.toLocaleString()}
      </span>
    </button>
  );
}

export default function ProductGrid() {
  const selectedCategory = usePosStore((s) => s.selectedCategory);
  const searchQuery = usePosStore((s) => s.searchQuery);
  const setSelectedCategory = usePosStore((s) => s.setSelectedCategory);
  const setSearchQuery = usePosStore((s) => s.setSearchQuery);
  const addToCart = usePosStore((s) => s.addToCart);
  const getCartItemQuantity = usePosStore((s) => s.getCartItemQuantity);

  const filteredProducts = useMemo(() => {
    let filtered = products;
    if (selectedCategory !== "all") {
      filtered = filtered.filter((p) => p.category === selectedCategory);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      filtered = filtered.filter((p) => p.name.toLowerCase().includes(q));
    }
    return filtered;
  }, [selectedCategory, searchQuery]);

  const handleAdd = useCallback(
    (product: Product) => {
      addToCart(product);
    },
    [addToCart],
  );

  return (
    <div className="flex flex-1 flex-col gap-4 overflow-hidden">
      {/* Category Tabs */}
      <nav
        className="flex gap-2 overflow-x-auto pb-1 scrollbar-none"
        role="tablist"
        aria-label="商品カテゴリ"
      >
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            role="tab"
            aria-selected={selectedCategory === cat.id}
            onClick={() => setSelectedCategory(cat.id)}
            className={`flex shrink-0 items-center gap-2 rounded-xl px-5 py-3 text-sm font-medium transition-colors ${
              selectedCategory === cat.id
                ? "bg-[#22c55e]/15 text-[#22c55e] border-b-2 border-[#22c55e]"
                : "bg-[#1e293b] text-slate-400 border-b-2 border-transparent hover:text-slate-200"
            }`}
          >
            <span role="img" aria-hidden="true">
              {cat.icon}
            </span>
            {cat.name}
          </button>
        ))}
      </nav>

      {/* Search Bar */}
      <div className="relative">
        <svg
          className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
          />
        </svg>
        <input
          type="search"
          placeholder="商品を検索..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full rounded-xl border border-[#334155] bg-[#1e293b] py-3 pl-12 pr-4 text-sm text-slate-200 placeholder-slate-500 outline-none transition-colors focus:border-[#22c55e]"
          aria-label="商品を検索"
        />
      </div>

      {/* Product Grid */}
      <div
        className="grid flex-1 auto-rows-min grid-cols-2 gap-3 overflow-y-auto pb-4 md:grid-cols-3 lg:grid-cols-4"
        role="list"
        aria-label="商品一覧"
      >
        {filteredProducts.map((product) => (
          <div key={product.id} role="listitem">
            <ProductCard
              product={product}
              quantity={getCartItemQuantity(product.id)}
              onAdd={() => handleAdd(product)}
            />
          </div>
        ))}
        {filteredProducts.length === 0 && (
          <p className="col-span-full py-12 text-center text-slate-500">
            商品が見つかりません
          </p>
        )}
      </div>
    </div>
  );
}
