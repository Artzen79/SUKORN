import { cn } from "@/lib/utils";

export type IconVariant = "meat" | "seafood" | "vegetable" | "noodle" | "sauce" | "drink" | "grill";

const KEYWORD_OVERRIDE: [RegExp, IconVariant][] = [
  [/ทะเล|ต้มยำ|ซีฟู้ด/, "seafood"],
  [/มังสวิรัติ|เต้าหู้/, "vegetable"],
];

const CATEGORY_ICON: Record<string, IconVariant> = {
  meat: "meat",
  seafood: "seafood",
  vegetable: "vegetable",
  "noodle-ball": "noodle",
  sauce: "sauce",
  drink: "drink",
  "fixed-set": "grill",
};

export function pickIcon(name: string, categorySlug: string): IconVariant {
  for (const [pattern, variant] of KEYWORD_OVERRIDE) {
    if (pattern.test(name)) return variant;
  }
  return CATEGORY_ICON[categorySlug] ?? "grill";
}

const TINT: Record<IconVariant, string> = {
  meat: "text-ember-600",
  seafood: "text-ember-500",
  vegetable: "text-herb-500",
  noodle: "text-gold-400",
  sauce: "text-ember-600",
  drink: "text-herb-500",
  grill: "text-ember-500",
};

const PATHS: Record<IconVariant, React.ReactNode> = {
  grill: (
    <>
      <ellipse cx="50" cy="66" rx="32" ry="9" />
      <path d="M20 62 Q20 24 50 24 Q80 24 80 62" />
      <path d="M38 82 q4 -8 0 -14" />
      <path d="M50 84 q4 -10 0 -16" />
      <path d="M62 82 q4 -8 0 -14" />
    </>
  ),
  meat: (
    <>
      <path d="M27 68 Q18 42 44 30 Q70 18 79 42 Q84 64 60 76 Q38 86 27 68 Z" />
      <path d="M38 44 Q46 50 42 60" strokeWidth="3" />
      <path d="M52 36 Q60 44 56 56" strokeWidth="3" />
    </>
  ),
  seafood: (
    <>
      <path d="M28 72 Q14 42 38 26 Q62 12 76 32 Q84 46 70 54" />
      <path d="M70 54 L82 50 M70 54 L80 60 M70 54 L74 64" strokeWidth="3" />
      <circle cx="34" cy="34" r="2.5" fill="currentColor" stroke="none" />
    </>
  ),
  vegetable: (
    <>
      <path d="M50 18 C28 24 22 52 40 76 C58 52 72 24 50 18 Z" />
      <path d="M50 24 L50 68" strokeWidth="3" />
      <path d="M32 58 C22 62 22 76 36 80 C46 74 44 62 32 58 Z" />
    </>
  ),
  noodle: (
    <>
      <path d="M18 52 Q50 88 82 52" />
      <line x1="18" y1="52" x2="82" y2="52" />
      <path d="M28 44 Q34 32 28 22" strokeWidth="3" />
      <path d="M46 44 Q52 30 46 18" strokeWidth="3" />
      <path d="M64 44 Q70 32 64 22" strokeWidth="3" />
    </>
  ),
  sauce: (
    <>
      <path d="M22 54 Q50 78 78 54" />
      <line x1="22" y1="54" x2="78" y2="54" />
      <path d="M52 20 Q64 26 62 40 Q60 50 50 46 Q42 42 46 30 Q48 22 52 20 Z" strokeWidth="3" />
    </>
  ),
  drink: (
    <>
      <path d="M34 28 L66 28 L60 82 L40 82 Z" />
      <line x1="37" y1="44" x2="63" y2="44" strokeWidth="3" />
      <path d="M56 12 L46 30" strokeWidth="3" />
    </>
  ),
};

export function ProductArt({ variant, className }: { variant: IconVariant; className?: string }) {
  return (
    <div className={cn("flex h-full w-full items-center justify-center", TINT[variant], className)}>
      <svg
        viewBox="0 0 100 100"
        className="h-2/3 w-2/3"
        fill="none"
        stroke="currentColor"
        strokeWidth={4}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {PATHS[variant]}
      </svg>
    </div>
  );
}
