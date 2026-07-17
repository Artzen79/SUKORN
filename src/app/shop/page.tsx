import type { Metadata } from "next";
import { ShopTabs } from "@/components/shop/ShopTabs";
import { Reveal } from "@/components/shop/Reveal";

export const metadata: Metadata = {
  title: "เลือกเซ็ต · Sukorn Nonma",
  description: "เลือกเซ็ตหมูกระทะ/ชาบู จัดวัตถุดิบเอง ของกินเล่น เครื่องดื่ม ของหวาน — Sukorn Nonma",
};

export default function ShopPage() {
  return (
    <div className="pt-4">
      <Reveal>
        <ShopTabs />
      </Reveal>
    </div>
  );
}
