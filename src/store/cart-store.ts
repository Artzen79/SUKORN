import { create } from "zustand";
import { persist } from "zustand/middleware";

export type CartLine =
  | {
      id: string;
      kind: "SET";
      productId: string;
      name: string;
      price: number; // unit price incl. selected option extras
      quantity: number;
      options?: string[]; // human-readable chosen options, for display only
      // {groupId, optionId} pairs so the server can re-derive the real price
      // from its own catalog at order time instead of trusting `price` above.
      selectedOptions?: { groupId: string; optionId: string }[];
      note?: string;
    }
  | {
      id: string;
      kind: "CUSTOM";
      quantity: number;
      unitPrice: number;
      mode?: "MOOKATA" | "SHABU";
      broths?: string[];
      options?: string[];
      ingredients: { productId: string; name: string; price: number; quantity: number }[];
    };

type DistributiveOmit<T, K extends keyof T> = T extends unknown ? Omit<T, K> : never;

type CartState = {
  lines: CartLine[];
  addLine: (line: DistributiveOmit<CartLine, "id">) => void;
  removeLine: (id: string) => void;
  setQuantity: (id: string, quantity: number) => void;
  clear: () => void;
  subtotal: () => number;
};

const lineTotal = (line: CartLine) =>
  line.kind === "SET" ? line.price * line.quantity : line.unitPrice * line.quantity;

// Not signed in yet — its own bucket so a guest cart never leaks between two
// different signed-in accounts sharing this browser.
const GUEST_KEY = "moo-kratha-cart:guest";

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      lines: [],
      addLine: (line) =>
        set((state) => ({
          lines: [...state.lines, { ...line, id: crypto.randomUUID() } as CartLine],
        })),
      removeLine: (id) => set((state) => ({ lines: state.lines.filter((l) => l.id !== id) })),
      setQuantity: (id, quantity) =>
        set((state) => ({
          lines: state.lines.map((l) => (l.id === id ? { ...l, quantity: Math.max(1, quantity) } : l)),
        })),
      clear: () => set({ lines: [] }),
      subtotal: () => get().lines.reduce((sum, l) => sum + lineTotal(l), 0),
    }),
    { name: GUEST_KEY }
  )
);

/**
 * Point the persisted cart at this user's own storage bucket (or back to the
 * shared guest bucket when userId is null). Called from CartAccountSync
 * whenever the session's user id changes, so each account keeps its own cart
 * on a shared browser instead of inheriting whoever was signed in last.
 *
 * Guest-cart lines added before signing in are merged into the account's cart
 * once, then the guest bucket is cleared so they can't be merged twice.
 */
function readStoredLines(key: string): CartLine[] {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw)?.state?.lines ?? [] : [];
  } catch {
    return [];
  }
}

export function scopeCartToUser(userId: string | null) {
  if (typeof window === "undefined") return;
  const nextName = userId ? `moo-kratha-cart:${userId}` : GUEST_KEY;
  const api = useCartStore.persist;
  if (api.getOptions().name === nextName) return;

  // Resolve the target bucket's contents ourselves (reading storage directly)
  // instead of leaning on rehydrate(): it only overwrites state when the new
  // key already has saved data, so a first-time switch would otherwise leave
  // the previous user's cart sitting in memory.
  let nextLines = readStoredLines(nextName);
  if (userId) {
    const guestLines = readStoredLines(GUEST_KEY);
    if (guestLines.length > 0) {
      nextLines = [...nextLines, ...guestLines];
      window.localStorage.removeItem(GUEST_KEY);
    }
  }

  // Switch the write target first, then set state — so this resolved array
  // is what lands in the new bucket, and the old bucket is never touched again.
  api.setOptions({ name: nextName });
  useCartStore.setState({ lines: nextLines });
}
