import type { CartLine } from "@/store/cart-store";

export function toOrderItems(lines: CartLine[]) {
  return lines.map((line) =>
    line.kind === "SET"
      ? {
          kind: "SET" as const,
          productId: line.productId,
          quantity: line.quantity,
          selectedOptions: line.selectedOptions,
        }
      : {
          kind: "CUSTOM" as const,
          quantity: line.quantity,
          ingredients: line.ingredients.map((i) => ({ productId: i.productId, quantity: i.quantity })),
        }
  );
}
