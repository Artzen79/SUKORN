import { cn } from "@/lib/utils";

const STEPS = [
  { status: "PENDING", label: "รอรับออเดอร์", icon: "◷" },
  { status: "CONFIRMED", label: "ยืนยันแล้ว", icon: "✓" },
  { status: "PREPARING", label: "กำลังเตรียม", icon: "🔥" },
  { status: "DELIVERING", label: "กำลังจัดส่ง", icon: "🛵" },
  { status: "COMPLETED", label: "สำเร็จ", icon: "★" },
] as const;

export function StatusTimeline({ status }: { status: (typeof STEPS)[number]["status"] | "CANCELLED" }) {
  if (status === "CANCELLED") {
    return (
      <div className="rounded-2xl border border-copper-500/40 bg-copper-500/10 p-4 text-center">
        <p className="font-display text-lg font-medium text-copper-500">ออเดอร์ถูกยกเลิก</p>
      </div>
    );
  }

  const currentIndex = STEPS.findIndex((s) => s.status === status);

  return (
    <ol className="flex items-start">
      {STEPS.map((step, i) => {
        const done = i <= currentIndex;
        const active = i === currentIndex;
        return (
          <li key={step.status} className="flex flex-1 items-start last:flex-none">
            <div className="flex flex-col items-center gap-2">
              <div
                className={cn(
                  "flex h-10 w-10 items-center justify-center rounded-full text-sm transition-all duration-500",
                  done ? "bg-gold-500 text-espresso-950" : "border-2 border-gold-500/25 bg-cream-50 text-ink-300",
                  active && "animate-pulse ring-4 ring-gold-500/20"
                )}
              >
                {step.icon}
              </div>
              <span className={cn("max-w-[4.5rem] text-center text-[11px] leading-tight", done ? "font-medium text-espresso-950" : "text-ink-500")}>
                {step.label}
              </span>
            </div>
            {i < STEPS.length - 1 && (
              <div className={cn("mx-1.5 mt-5 h-0.5 flex-1 transition-colors duration-500", i < currentIndex ? "bg-gold-500" : "bg-gold-500/15")} />
            )}
          </li>
        );
      })}
    </ol>
  );
}
