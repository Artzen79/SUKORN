// Curated combo sets — presentational. To make these truly orderable through
// the DB order flow they'd need seeding as FIXED_SET products; for now they add
// to cart at priceMin as a browse/demo path.

import type { AlaOptionGroupFull } from "./alacarte-data";

export type SetCategory = "mookata" | "shabu";

export type SetGroup = { title: string; items: string[] };

export type ComboSet = {
  id: string;
  category: SetCategory;
  size: "S" | "M" | "L";
  name: string;
  serves: string;
  priceMin: number;
  priceMax: number;
  tagline: string;
  groups: SetGroup[];
  drink: string;
  highlight?: boolean;
  // Drop an AI-generated dish photo at public/dishes/<id>.jpg and set image to
  // "/dishes/<id>.jpg". When absent, the hero renders a gradient poster.
  image?: string;
};

// per-category hero poster look (fallback when a set has no image)
export const SET_VISUAL: Record<SetCategory, { gradient: string; emoji: string }> = {
  mookata: {
    gradient: "linear-gradient(135deg,#1B0E06 0%,#5A2410 38%,#C24A18 68%,#F2B705 100%)",
    emoji: "🔥",
  },
  shabu: {
    gradient: "linear-gradient(135deg,#0E0B09 0%,#3A2A2E 36%,#8A6A2E 70%,#E4CB8E 100%)",
    emoji: "🍲",
  },
};

export const SET_EQUIPMENT: Record<SetCategory, string> = {
  mookata: "กระทะย่างทองเหลือง/เกาหลี · มันหมูทากระทะ · เนยสด · น้ำจิ้มดั้งเดิม/มะขาม · น้ำจิ้มซีฟู้ด",
  shabu: "หม้อชาบูสองช่อง (ใส + ดำ/หม่าล่า) · เตาไฟฟ้า · น้ำจิ้มพอนสึ · น้ำจิ้มงา · น้ำจิ้มสุกี้โบราณ",
};

/* ---------- per-set options (shown in the popup before adding to cart) ---------- */

const DIPS: AlaOptionGroupFull = {
  id: "dips",
  title: "น้ำจิ้มเพิ่ม",
  type: "multi",
  max: 4,
  options: [
    { id: "original", name: "สูตรดั้งเดิม", price: 20 },
    { id: "tamarind", name: "สูตรโคราช (น้ำมะขาม)", price: 20 },
    { id: "seafood", name: "ซีฟู้ดมะนาวแท้", price: 20 },
    { id: "sesame", name: "งาญี่ปุ่น / พอนสึ", price: 25 },
  ],
};

const TABLEWARE: AlaOptionGroupFull = {
  id: "tableware",
  title: "ภาชนะ & ช้อนส้อม",
  type: "single",
  required: true,
  options: [
    { id: "yes", name: "รับ (จานชาม ช้อนส้อม ตะเกียบ)" },
    { id: "no", name: "ไม่รับ (ใช้ของที่บ้าน · ช่วยลดขยะ)" },
  ],
};

/** Equipment + fuel differ by category; dips/tableware are shared. */
export function setOptions(category: SetCategory): AlaOptionGroupFull[] {
  const equipment: AlaOptionGroupFull =
    category === "mookata"
      ? {
          id: "equipment",
          title: "เตาถ่าน & กระทะย่าง",
          type: "single",
          required: true,
          options: [
            { id: "rent", name: "ยืม–คืน · มัดจำ (คืนเงินเมื่อส่งคืนอุปกรณ์)", price: 300 },
            { id: "buy", name: "ซื้อขาด · เตา + กระทะทองเหลือง เก็บไว้ใช้ต่อ", price: 590 },
            { id: "none", name: "ไม่ต้องใช้ (มีเตาเองแล้ว)" },
          ],
        }
      : {
          id: "equipment",
          title: "หม้อชาบู & เตาไฟฟ้า",
          type: "single",
          required: true,
          options: [
            { id: "rent", name: "ยืม–คืน · มัดจำ (คืนเงินเมื่อส่งคืนอุปกรณ์)", price: 500 },
            { id: "buy", name: "ซื้อขาด · หม้อ 2 ช่อง + เตาไฟฟ้า", price: 890 },
            { id: "none", name: "ไม่ต้องใช้ (มีหม้อ/เตาเองแล้ว)" },
          ],
        };

  const fuel: AlaOptionGroupFull =
    category === "mookata"
      ? {
          id: "fuel",
          title: "เชื้อเพลิง",
          type: "single",
          required: true,
          options: [
            { id: "charcoal", name: "ถ่าน 1 ถุง + ชุดจุดไฟ (แถม)" },
            { id: "charcoal-extra", name: "ถ่านเพิ่มอีก 1 ถุง", price: 40 },
            { id: "gas", name: "เตาแก๊สปิคนิค + แก๊ส 1 กระป๋อง", price: 120 },
          ],
        }
      : {
          id: "fuel",
          title: "พลังงาน",
          type: "single",
          required: true,
          options: [
            { id: "electric", name: "ใช้ไฟบ้าน (แถมสายไฟยาว 5 ม.)" },
            { id: "gas", name: "เตาแก๊สกระป๋อง (ไม่ต้องใช้ปลั๊ก)", price: 120 },
          ],
        };

  return [equipment, fuel, DIPS, TABLEWARE];
}

export const CATEGORY_META: Record<SetCategory, { label: string; th: string; note: string }> = {
  mookata: { label: "Grill", th: "หมูกระทะ", note: "เน้นปิ้งย่าง หอมเนย กะหล่ำปลีฝอย" },
  shabu: { label: "Hotpot", th: "ชาบู", note: "เน้นจุ่ม ลวกสไลด์บาง ซุปดำพอนสึ" },
};

export const SETS: ComboSet[] = [
  {
    id: "mookata-s",
    category: "mookata",
    size: "S",
    name: "ชุดเล็กเริ่มต้น",
    serves: "1 – 2 คน",
    priceMin: 199,
    priceMax: 239,
    tagline: "เน้นประหยัด อิ่มกำลังดี",
    drink: "น้ำเปล่า 1 ขวด + น้ำแข็ง 1 ถัง",
    groups: [
      {
        title: "จานเนื้อสัตว์",
        items: [
          "หมูสามชั้นสไลด์ (5 ชิ้น)",
          "หมูหมักนุ่มสูตรอาม่า (ถ้วยเล็ก)",
          "หมูหมักพริกไทยดำ",
          "ตับหมูสด",
          "ไส้กรอกแดงหนังกรอบ",
          "ปูอัด",
        ],
      },
      { title: "ถาดผัก", items: ["กะหล่ำปลีซอย", "ผักบุ้ง", "เห็ดเข็มทอง", "วุ้นเส้นสด"] },
    ],
  },
  {
    id: "mookata-m",
    category: "mookata",
    size: "M",
    name: "ชุดมหาชนคนชอบย่าง",
    serves: "2 – 3 คน",
    priceMin: 399,
    priceMax: 459,
    tagline: "ไซส์ขายดีที่สุดของร้าน",
    highlight: true,
    drink: "น้ำเก๊กฮวย หรือ น้ำกระเจี๊ยบ 1 เหยือก",
    groups: [
      {
        title: "จานเนื้อสัตว์ & ซีฟู้ด",
        items: [
          "หมูสามชั้นสไลด์",
          "สันคอหมูสไลด์",
          "หมูหมักนุ่ม",
          "หมูหมักหม่าล่า",
          "ตับหมู",
          "กุ้งแม่น้ำ (3 ตัว)",
          "หมึกกล้วยบั้ง",
          "หมึกกรอบ",
          "ลูกชิ้นหมู",
        ],
      },
      {
        title: "ถาดผักกลาง",
        items: ["กะหล่ำปลีซอย (เติมฟรี 1 ครั้ง)", "ผักบุ้ง", "ขึ้นฉ่าย", "ข้าวโพดหวาน", "เห็ดเข็มทอง", "วุ้นเส้นสด", "มาม่า 1 ซอง"],
      },
      { title: "ของแถมพิเศษ", items: ["เนยสดเพิ่ม 1 ถ้วย", "มอสซาเรลล่าชีสถ้วยฟอยล์ 1 ถ้วย"] },
    ],
  },
  {
    id: "mookata-l",
    category: "mookata",
    size: "L",
    name: "ชุดโคตรใหญ่สะท้านเตา",
    serves: "4 – 6 คน",
    priceMin: 699,
    priceMax: 759,
    tagline: "สายปาร์ตี้ ล้อมเตาคุยยาวๆ",
    drink: "น้ำอัดลม (โค้ก/เป๊ปซี่) 1 พิชเชอร์ใหญ่ + น้ำเปล่า 2 ขวด",
    groups: [
      { title: "คอนโดเนื้อ ชั้น 1 · สายหมูล้วน", items: ["สามชั้นสไลด์พรีเมียม", "สันคอสไลด์", "หมูหมักนุ่ม", "ไส้อ่อนต้มเปื่อย"] },
      { title: "ชั้น 2 · สายเนื้อ & ซีฟู้ด", items: ["เนื้อเสือร้องไห้สไลด์", "เนื้อนุ่มหมัก", "กุ้งแม่น้ำ (6 ตัว)", "หอยเชลล์ฝา", "แมงกะพรุนน้ำมันงา"] },
      { title: "ชั้น 3 · ของแปรรูป", items: ["เต้าหู้ชีส", "ไส้กรอกรมควัน", "ปูอัดพรีเมียม", "ชีสถ้วยฟอยล์ (2 ถ้วย)"] },
      { title: "ตะกร้าผักยักษ์", items: ["กะหล่ำปลีซอย", "ผักบุ้ง", "เห็ดเข็มทอง", "เห็ดออรินจิ", "ข้าวโพด", "วุ้นเส้นเกาหลี", "บะหมี่หยก 2 ก้อน"] },
      { title: "ของทานเล่น", items: ["เฟรนช์ฟรายส์เขย่าผง 1 จาน", "ยำหมูยอไข่แดงเค็ม 1 จาน"] },
    ],
  },
  {
    id: "shabu-s",
    category: "shabu",
    size: "S",
    name: "ชุดหมูจุ่มสไลด์บาง",
    serves: "1 – 2 คน",
    priceMin: 219,
    priceMax: 249,
    tagline: "สายชาบูเบาๆ เน้นซดน้ำซุปร้อนๆ",
    drink: "ชาเขียวมะลิเย็น (ไม่หวาน) 2 แก้ว",
    groups: [
      { title: "คอนโดหมูสไลด์", items: ["สันคอหมูสไลด์ (2 ถาด)", "หมูสามชั้นสไลด์ (2 ถาด)", "หมูเด้งหลอดไม้ไผ่ 1 หลอด"] },
      { title: "ลูกชิ้นชาบู", items: ["เต้าหู้ชีส (3 ชิ้น)", "ฟองเต้าหู้ซีฟู้ด (3 ชิ้น)", "เต้าหู้ไข่ 1 หลอด"] },
      { title: "ถาดผัก", items: ["ผักกาดขาว", "ผักบุ้ง", "ต้นหอมญี่ปุ่น", "เห็ดเข็มทอง", "วุ้นเส้นสด"] },
    ],
  },
  {
    id: "shabu-m",
    category: "shabu",
    size: "M",
    name: "ชุดเนื้อพรีเมียมซุปดำญี่ปุ่น",
    serves: "2 – 3 คน",
    priceMin: 499,
    priceMax: 559,
    tagline: "เนื้อวัวเกรดดีจุ่มซุปน้ำดำคัดพิเศษ",
    drink: "ชาอู่หลงแช่เย็น 1 เหยือก",
    groups: [
      {
        title: "ถาดเนื้อรวม Premium",
        items: ["เนื้อเสือร้องไห้ออสเตรเลีย (2 ถาด)", "เนื้อริบอายสไลด์ (2 ถาด)", "เนื้อใบพายมีเอ็นแก้ว (2 ถาด)", "เนื้อน่องลายสไลด์ (1 ถาด)"],
      },
      { title: "เครื่องเคียงชาบูแท้", items: ["ไข่ไก่สดทานดิบได้ Pasteurized 3 ฟอง"] },
      { title: "ผัก & เห็ดสไตล์ญี่ปุ่น", items: ["ผักกาดขาว", "ต้นหอมญี่ปุ่น", "เห็ดเข็มทอง", "เห็ดออรินจิ", "เห็ดหอมสด", "เส้นอุด้งญี่ปุ่น 1 ถ้วย"] },
    ],
  },
  {
    id: "shabu-l",
    category: "shabu",
    size: "L",
    name: "ชุดรวมมิตรจักรพรรดิ",
    serves: "4 – 6 คน",
    priceMin: 899,
    priceMax: 959,
    tagline: "จัดเต็มทุกอย่างระดับร้านชาบูท็อป",
    highlight: true,
    drink: "ชานมไข่มุกไต้หวัน หรือ อิตาเลียนโซดา (สูงสุด 4 แก้วใหญ่)",
    groups: [
      {
        title: "คอนโดวัตถุดิบ 8–10 ถาด",
        items: [
          "สันคอหมูสไลด์",
          "สามชั้นสไลด์",
          "เนื้อริบอาย",
          "เนื้อเสือร้องไห้",
          "กุ้งขาวแกะเปลือก",
          "เนื้อปลาดอลลี่",
          "หอยแมลงภู่นิวซีแลนด์",
          "คริสตัลไข่ปลาลาวา",
          "เต้าหู้ชีส",
        ],
      },
      { title: "สเตชัน DIY", items: ["หมูเด้งผสมสาหร่ายทรงเครื่อง 2 กระบอกใหญ่"] },
      {
        title: "ตะกร้าผักยักษ์",
        items: ["ผักกาดขาว", "ผักบุ้ง", "ปวยเล้ง", "ต้นหอมญี่ปุ่น", "ข้าวโพดหวาน", "เห็ดทุกชนิดในร้าน", "วุ้นเส้นเกาหลี", "บะหมี่หยก 2 ก้อน"],
      },
      { title: "ของทานเล่น", items: ["ข้าวผัดกระเทียม 3 ถ้วย", "เกี๊ยวซ่าทอดน้ำ 1 จาน"] },
    ],
  },
];
