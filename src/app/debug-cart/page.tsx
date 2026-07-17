"use client";

// TEMPORARY debug page — seeds the cart and force-opens the drawer, for
// testing the cart/summary UI with a persistent --user-data-dir profile.
import { useEffect } from "react";
import { useCartStore } from "@/store/cart-store";
import { CartDrawer } from "@/components/shop/CartDrawer";

export default function DebugCart() {
  const addLine = useCartStore((s) => s.addLine);
  const clear = useCartStore((s) => s.clear);
  const lines = useCartStore((s) => s.lines);

  useEffect(() => {
    clear();
    addLine({
      kind: "SET",
      productId: "ala-bubble",
      name: "ชานมไข่มุกไต้หวัน",
      price: 75,
      quantity: 2,
      options: ["แก้วใหญ่", "หวาน 50%", "ไข่มุก"],
      note: "ไม่ใส่หลอด",
    });
    addLine({ kind: "SET", productId: "mookata-m", name: "ชุดมหาชนคนชอบย่าง", price: 399, quantity: 1 });
  }, [addLine, clear]);

  return (
    <div className="p-8">
      <p className="font-mono text-lg">lines in store: {lines.length}</p>
      <CartDrawer open onClose={() => {}} />
    </div>
  );
}
