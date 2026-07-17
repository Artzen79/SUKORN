"use client";

import { useState } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { useCartStore } from "@/store/cart-store";
import { formatBaht } from "@/lib/utils";

export type FixedSetProduct = {
  id: string;
  name: string;
  description: string | null;
  price: number;
  imageUrl: string | null;
  stock: number;
  category: { slug: string; name: string };
};

export function ProductCard({ product }: { product: FixedSetProduct }) {
  const addLine = useCartStore((s) => s.addLine);
  const outOfStock = product.stock <= 0;
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const onMove = (e: React.MouseEvent) => {
    const r = e.currentTarget.getBoundingClientRect();
    setTilt({
      x: ((e.clientY - r.top) / r.height - 0.5) * -9,
      y: ((e.clientX - r.left) / r.width - 0.5) * 11,
    });
  };

  return (
    <div
      onMouseMove={onMove}
      onMouseLeave={() => setTilt({ x: 0, y: 0 })}
      style={{ transform: `perspective(900px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)` }}
      className="group flex flex-col overflow-hidden rounded-xl border border-gold-500/20 bg-cream-50 shadow-[0_1px_3px_rgba(20,16,25,0.06)] transition-[transform,box-shadow,border-color] duration-300 ease-out [transform-style:preserve-3d] hover:border-gold-500/60 hover:shadow-[0_28px_50px_-18px_rgba(180,84,46,0.45)]"
    >
      <div className="relative aspect-square overflow-hidden bg-cream-200">
        {product.imageUrl && (
          <Image
            src={product.imageUrl}
            alt={product.name}
            fill
            sizes="(min-width: 1024px) 25vw, 50vw"
            className="object-cover transition-transform duration-[900ms] ease-out group-hover:scale-110"
          />
        )}
        <div
          aria-hidden
          className="absolute inset-0 bg-gradient-to-t from-espresso-950/45 via-transparent to-transparent opacity-70"
        />
        <span className="absolute left-3 top-3 rounded-full bg-espresso-950/80 px-2.5 py-0.5 font-body text-[10px] font-medium uppercase tracking-widest text-gold-300 backdrop-blur-sm">
          {product.category.name}
        </span>
        {outOfStock && (
          <span className="absolute right-3 top-3 rounded-full bg-wine-700 px-2.5 py-0.5 font-body text-[10px] font-medium text-cream-100">
            หมด
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1.5 p-4">
        <h3 className="font-display text-lg font-medium leading-tight text-espresso-950">{product.name}</h3>
        {product.description && <p className="text-xs font-light leading-relaxed text-ink-500 line-clamp-2">{product.description}</p>}
        <div className="mt-auto flex items-center justify-between pt-3">
          <span className="font-mono text-base font-medium tracking-tight text-gold-600">{formatBaht(product.price)}</span>
          <Button
            disabled={outOfStock}
            className="px-4 py-1.5"
            onClick={() =>
              addLine({ kind: "SET", productId: product.id, name: product.name, price: product.price, quantity: 1 })
            }
          >
            {outOfStock ? "หมด" : "ใส่ตะกร้า"}
          </Button>
        </div>
      </div>
    </div>
  );
}
