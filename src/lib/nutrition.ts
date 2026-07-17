// Weight + calories per unit sold. Keys are cart productIds:
//  - ingredient ids (Thai names, per "ชุด" as sold in the builder)
//  - à la carte ids (ala-*)
//  - combo set ids (mookata-*, shabu-*)
// Figures are kitchen estimates for the order summary, not lab values.
export type Nutrition = { grams: number; kcal: number };

export const NUTRITION: Record<string, Nutrition> = {
  /* ---------- ผักและเห็ด ---------- */
  กะหล่ำปลี: { grams: 200, kcal: 50 },
  ข้าวโพดหวาน: { grams: 150, kcal: 130 },
  ข้าวโพดอ่อน: { grams: 150, kcal: 40 },
  ต้นหอมผักชี: { grams: 50, kcal: 15 },
  ผักบุ้ง: { grams: 150, kcal: 30 },
  ผักรวม: { grams: 200, kcal: 60 },
  เต้าหู้ขาว: { grams: 150, kcal: 110 },
  เต้าหู้ไข่: { grams: 150, kcal: 130 },
  เห็ดนางฟ้า: { grams: 120, kcal: 30 },
  เห็ดหอมสด: { grams: 100, kcal: 35 },
  เห็ดเข็มทอง: { grams: 150, kcal: 55 },
  แครอท: { grams: 100, kcal: 40 },

  /* ---------- เนื้อสัตว์ ---------- */
  กุนเชียง: { grams: 100, kcal: 380 },
  ตับหมู: { grams: 150, kcal: 200 },
  หมูคอหมัก: { grams: 200, kcal: 480 },
  หมูยอ: { grams: 150, kcal: 300 },
  หมูสามชั้น: { grams: 200, kcal: 600 },
  อกไก่หมัก: { grams: 200, kcal: 250 },
  เนื้อวัวสไลซ์: { grams: 200, kcal: 400 },
  เนื้อสันคอวากิว: { grams: 150, kcal: 500 },
  เบคอนหมู: { grams: 150, kcal: 620 },
  ไส้กรอกอีสาน: { grams: 150, kcal: 400 },

  /* ---------- อาหารทะเล ---------- */
  กุ้งสด: { grams: 150, kcal: 120 },
  ปลาหมึกสด: { grams: 150, kcal: 130 },
  ปลาเก๋าเนื้อ: { grams: 150, kcal: 140 },
  ปูอัด: { grams: 100, kcal: 100 },
  ลูกชิ้นกุ้ง: { grams: 120, kcal: 160 },
  หอยลาย: { grams: 200, kcal: 120 },
  หอยเชลล์: { grams: 120, kcal: 110 },
  หอยแมลงภู่: { grams: 200, kcal: 140 },

  /* ---------- เส้นและลูกชิ้น ---------- */
  บะหมี่เหลือง: { grams: 120, kcal: 250 },
  ลูกชิ้นปลา: { grams: 120, kcal: 160 },
  ลูกชิ้นหมู: { grams: 120, kcal: 220 },
  ลูกชิ้นเนื้อ: { grams: 120, kcal: 210 },
  วุ้นเส้น: { grams: 100, kcal: 180 },
  เกี๊ยวซ่า: { grams: 120, kcal: 260 },
  ไข่นกกระทา: { grams: 100, kcal: 160 },
  ไข่ไก่: { grams: 110, kcal: 150 },

  /* ---------- น้ำซุปชาบู ---------- */
  น้ำซุปกระดูกหมู: { grams: 1000, kcal: 120 },
  น้ำซุปต้มยำ: { grams: 1000, kcal: 150 },
  น้ำซุปมาลา: { grams: 1000, kcal: 250 },
  น้ำซุปสาหร่ายคอมบุ: { grams: 1000, kcal: 60 },
  น้ำซุปเห็ดรวม: { grams: 1000, kcal: 90 },

  /* ---------- น้ำจิ้มและเครื่องปรุง ---------- */
  ซอสเกาหลี: { grams: 100, kcal: 120 },
  น้ำจิ้มซีฟู้ด: { grams: 100, kcal: 80 },
  น้ำจิ้มสุกี้: { grams: 100, kcal: 110 },
  น้ำจิ้มแจ่ว: { grams: 100, kcal: 70 },
  น้ำมันหมูเจียว: { grams: 80, kcal: 700 },

  /* ---------- เครื่องดื่ม (builder) ---------- */
  ชาเย็น: { grams: 350, kcal: 180 },
  น้ำเปล่า: { grams: 600, kcal: 0 },
  น้ำแข็งเปล่า: { grams: 500, kcal: 0 },
  โค้ก: { grams: 325, kcal: 140 },
  โซดา: { grams: 325, kcal: 0 },

  /* ---------- à la carte ---------- */
  "ala-fries": { grams: 150, kcal: 450 },
  "ala-nugget": { grams: 120, kcal: 300 },
  "ala-gyoza": { grams: 120, kcal: 280 },
  "ala-wonton": { grams: 120, kcal: 320 },
  "ala-yum-mama": { grams: 250, kcal: 400 },
  "ala-larb": { grams: 150, kcal: 420 },
  "ala-fried-rice": { grams: 250, kcal: 500 },
  "ala-chrys": { grams: 350, kcal: 120 },
  "ala-roselle": { grams: 350, kcal: 130 },
  "ala-butterfly": { grams: 350, kcal: 110 },
  "ala-greentea": { grams: 350, kcal: 10 },
  "ala-oolong": { grams: 350, kcal: 5 },
  "ala-soda": { grams: 400, kcal: 180 },
  "ala-bubble": { grams: 400, kcal: 350 },
  "ala-soft": { grams: 325, kcal: 140 },
  "ala-water": { grams: 600, kcal: 0 },
  "ala-icecream": { grams: 120, kcal: 200 },
  "ala-bingsu": { grams: 250, kcal: 280 },
  "ala-fruit": { grams: 200, kcal: 90 },

  /* ---------- เซ็ต ---------- */
  "mookata-s": { grams: 1200, kcal: 1800 },
  "mookata-m": { grams: 2200, kcal: 3200 },
  "mookata-l": { grams: 4200, kcal: 6000 },
  "shabu-s": { grams: 1300, kcal: 1500 },
  "shabu-m": { grams: 2000, kcal: 2600 },
  "shabu-l": { grams: 4500, kcal: 5200 },
};

export const DAILY_KCAL = 2000; // reference intake per adult per day

/** Weight + calories for one cart line (already multiplied by its quantity). */
export function lineNutrition(line: {
  kind: "SET" | "CUSTOM";
  quantity: number;
  productId?: string;
  ingredients?: { productId: string; quantity: number }[];
}): Nutrition & { known: boolean } {
  if (line.kind === "SET") {
    const n = line.productId ? NUTRITION[line.productId] : undefined;
    if (!n) return { grams: 0, kcal: 0, known: false };
    return { grams: n.grams * line.quantity, kcal: n.kcal * line.quantity, known: true };
  }

  let grams = 0;
  let kcal = 0;
  let known = false;
  for (const ing of line.ingredients ?? []) {
    const n = NUTRITION[ing.productId];
    if (!n) continue;
    known = true;
    grams += n.grams * ing.quantity;
    kcal += n.kcal * ing.quantity;
  }
  return { grams: grams * line.quantity, kcal: kcal * line.quantity, known };
}
