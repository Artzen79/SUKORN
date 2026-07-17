// Standalone à la carte items (not part of any set), each with delivery-app style
// option groups shown in a popup before adding to cart.

export type AlaOption = { id: string; name: string; price?: number };
export type AlaOptionGroup = {
  id: string;
  title: string;
  type: "single" | "multi";
  required?: boolean;
  max?: number; // multi only
};
export type AlaOptionGroupFull = AlaOptionGroup & { options: AlaOption[] };

export type AlaItem = {
  id: string;
  name: string;
  price: number;
  note?: string;
  options?: AlaOptionGroupFull[];
  image?: string; // overrides ALA_IMAGES lookup
};
export type AlaGroup = { id: string; title: string; label: string; items: AlaItem[] };

/** Fallback card art per category, used until an item has a photo. */
export const ALA_VISUAL: Record<string, { gradient: string; emoji: string }> = {
  snacks: { gradient: "linear-gradient(135deg,#1B0E06 0%,#5A2410 45%,#C24A18 100%)", emoji: "🍟" },
  drinks: { gradient: "linear-gradient(135deg,#0E0B09 0%,#2E3A2A 45%,#8A6A2E 100%)", emoji: "🥤" },
  dessert: { gradient: "linear-gradient(135deg,#1A1512 0%,#4A2A3A 45%,#C48AA0 100%)", emoji: "🍧" },
};

/* ---------- reusable option groups ---------- */

const SWEETNESS: AlaOptionGroupFull = {
  id: "sweet",
  title: "ระดับความหวาน",
  type: "single",
  required: true,
  options: [
    { id: "100", name: "หวานปกติ" },
    { id: "75", name: "หวาน 75%" },
    { id: "50", name: "หวาน 50%" },
    { id: "25", name: "หวาน 25%" },
    { id: "0", name: "ไม่หวาน" },
  ],
};

const ICE: AlaOptionGroupFull = {
  id: "ice",
  title: "น้ำแข็ง",
  type: "single",
  required: true,
  options: [
    { id: "normal", name: "ปกติ" },
    { id: "less", name: "น้อย" },
    { id: "more", name: "เยอะ" },
    { id: "none", name: "ไม่ใส่น้ำแข็ง" },
  ],
};

const STRAW: AlaOptionGroupFull = {
  id: "straw",
  title: "หลอด",
  type: "single",
  required: true,
  options: [
    { id: "yes", name: "รับหลอด" },
    { id: "no", name: "ไม่รับหลอด (ช่วยลดขยะ)" },
  ],
};

const SIZE: AlaOptionGroupFull = {
  id: "size",
  title: "ขนาด",
  type: "single",
  required: true,
  options: [
    { id: "regular", name: "ปกติ" },
    { id: "large", name: "แก้วใหญ่", price: 15 },
  ],
};

const DRINK_TOPPING: AlaOptionGroupFull = {
  id: "topping",
  title: "ท็อปปิ้งเพิ่ม",
  type: "multi",
  max: 3,
  options: [
    { id: "pearl", name: "ไข่มุก", price: 10 },
    { id: "jelly", name: "เยลลี่", price: 10 },
    { id: "coconut", name: "วุ้นมะพร้าว", price: 10 },
  ],
};

const CUTLERY: AlaOptionGroupFull = {
  id: "cutlery",
  title: "ช้อนส้อม",
  type: "single",
  required: true,
  options: [
    { id: "yes", name: "รับช้อนส้อม" },
    { id: "no", name: "ไม่รับ (ช่วยลดขยะ)" },
  ],
};

const SPICY: AlaOptionGroupFull = {
  id: "spicy",
  title: "ระดับความเผ็ด",
  type: "single",
  required: true,
  options: [
    { id: "none", name: "ไม่เผ็ด" },
    { id: "mild", name: "เผ็ดน้อย" },
    { id: "medium", name: "เผ็ดกลาง" },
    { id: "hot", name: "เผ็ดมาก" },
  ],
};

const DIP: AlaOptionGroupFull = {
  id: "dip",
  title: "ซอสจิ้ม",
  type: "multi",
  max: 3,
  options: [
    { id: "ketchup", name: "ซอสมะเขือเทศ" },
    { id: "chili", name: "ซอสพริก" },
    { id: "mayo", name: "มายองเนส", price: 10 },
    { id: "cheese", name: "ชีสซอส", price: 20 },
  ],
};

const DRINK_BASE = [SIZE, SWEETNESS, ICE, STRAW];

/* ---------- menu ---------- */

export const ALA_CARTE: AlaGroup[] = [
  {
    id: "snacks",
    title: "ของกินเล่น",
    label: "Appetizers",
    items: [
      {
        id: "ala-fries",
        name: "เฟรนช์ฟรายส์เขย่าผง",
        price: 59,
        note: "ชีส / ปาปริก้า",
        options: [
          {
            id: "powder",
            title: "ผงปรุงรส",
            type: "single",
            required: true,
            options: [
              { id: "cheese", name: "ผงชีส" },
              { id: "paprika", name: "ผงปาปริก้า" },
              { id: "seaweed", name: "ผงสาหร่าย" },
              { id: "bbq", name: "ผงบาร์บีคิว" },
              { id: "plain", name: "ไม่ใส่ผง (ออริจินัล)" },
            ],
          },
          DIP,
          CUTLERY,
        ],
      },
      { id: "ala-nugget", name: "นักเก็ตไก่", price: 59, options: [DIP, CUTLERY] },
      {
        id: "ala-gyoza",
        name: "เกี๊ยวซ่าทอด",
        price: 69,
        options: [
          {
            id: "gyoza-sauce",
            title: "น้ำจิ้ม",
            type: "single",
            required: true,
            options: [
              { id: "gyoza", name: "ซอสเกี๊ยวซ่า" },
              { id: "vinegar", name: "พริกน้ำส้ม" },
              { id: "seafood", name: "น้ำจิ้มซีฟู้ด" },
            ],
          },
          CUTLERY,
        ],
      },
      { id: "ala-wonton", name: "เกี๊ยวทอดไส้หมูเด้ง", price: 69, options: [DIP, CUTLERY] },
      {
        id: "ala-yum-mama",
        name: "ยำมาม่าซีฟู้ด",
        price: 99,
        options: [
          SPICY,
          {
            id: "extra",
            title: "เพิ่มพิเศษ",
            type: "multi",
            max: 3,
            options: [
              { id: "seafood", name: "ซีฟู้ดเพิ่ม", price: 40 },
              { id: "noodle", name: "เส้นมาม่าเพิ่ม", price: 15 },
              { id: "yolk", name: "ไข่แดงเค็ม", price: 20 },
            ],
          },
          CUTLERY,
        ],
      },
      {
        id: "ala-larb",
        name: "ลาบหมูทอด",
        price: 89,
        options: [
          SPICY,
          {
            id: "veg",
            title: "ผักแนม",
            type: "single",
            required: true,
            options: [
              { id: "yes", name: "รับผักแนม" },
              { id: "no", name: "ไม่รับผักแนม" },
            ],
          },
          CUTLERY,
        ],
      },
      {
        id: "ala-fried-rice",
        name: "ข้าวผัดกระเทียม",
        price: 59,
        options: [
          {
            id: "addon",
            title: "เพิ่มพิเศษ",
            type: "multi",
            max: 3,
            options: [
              { id: "egg", name: "ไข่ดาว", price: 15 },
              { id: "special", name: "พิเศษ (เพิ่มปริมาณ)", price: 20 },
              { id: "chili-fish", name: "พริกน้ำปลา" },
            ],
          },
          CUTLERY,
        ],
      },
    ],
  },
  {
    id: "drinks",
    title: "เครื่องดื่ม",
    label: "Beverages",
    items: [
      { id: "ala-chrys", name: "น้ำเก๊กฮวยเยาวราช", price: 39, options: DRINK_BASE },
      { id: "ala-roselle", name: "น้ำกระเจี๊ยบพุทราจีน", price: 39, options: DRINK_BASE },
      { id: "ala-butterfly", name: "น้ำอัญชันมะนาว", price: 39, options: DRINK_BASE },
      { id: "ala-greentea", name: "ชาเขียวมะลิ (ไม่หวาน)", price: 39, options: [SIZE, ICE, STRAW] },
      { id: "ala-oolong", name: "ชาอู่หลงแช่เย็น", price: 45, options: [SIZE, SWEETNESS, ICE, STRAW] },
      {
        id: "ala-soda",
        name: "อิตาเลียนโซดา",
        price: 55,
        note: "บลูฮาวาย / สตรอว์เบอร์รี่ / ลิ้นจี่",
        options: [
          {
            id: "flavor",
            title: "รสชาติ",
            type: "single",
            required: true,
            options: [
              { id: "blue", name: "บลูฮาวาย" },
              { id: "strawberry", name: "สตรอว์เบอร์รี่" },
              { id: "lychee", name: "ลิ้นจี่" },
              { id: "green-apple", name: "กรีนแอปเปิล" },
            ],
          },
          ...DRINK_BASE,
        ],
      },
      { id: "ala-bubble", name: "ชานมไข่มุกไต้หวัน", price: 65, options: [SIZE, SWEETNESS, ICE, STRAW, DRINK_TOPPING] },
      {
        id: "ala-soft",
        name: "น้ำอัดลม",
        price: 30,
        options: [
          {
            id: "kind",
            title: "เลือกชนิด",
            type: "single",
            required: true,
            options: [
              { id: "coke", name: "โค้ก" },
              { id: "pepsi", name: "เป๊ปซี่" },
              { id: "sprite", name: "สไปรท์" },
              { id: "orange", name: "น้ำส้ม" },
              { id: "red", name: "น้ำแดง" },
            ],
          },
          ICE,
          STRAW,
        ],
      },
      { id: "ala-water", name: "น้ำเปล่าแช่เย็น", price: 15, options: [STRAW] },
    ],
  },
  {
    id: "dessert",
    title: "ของหวาน",
    label: "Desserts",
    items: [
      {
        id: "ala-icecream",
        name: "ไอศกรีม",
        price: 39,
        note: "ช็อกโกแลต / วานิลลา / สตรอว์เบอร์รี่ / มะนาวเชอร์เบท",
        options: [
          {
            id: "flavor",
            title: "รสชาติ",
            type: "single",
            required: true,
            options: [
              { id: "choco", name: "ช็อกโกแลต" },
              { id: "vanilla", name: "วานิลลา" },
              { id: "strawberry", name: "สตรอว์เบอร์รี่" },
              { id: "lime", name: "มะนาวเชอร์เบท" },
            ],
          },
          {
            id: "topping",
            title: "ท็อปปิ้ง",
            type: "multi",
            max: 3,
            options: [
              { id: "nuts", name: "ถั่วอบ", price: 10 },
              { id: "choco-sauce", name: "ช็อกโกแลตซอส", price: 10 },
              { id: "whip", name: "วิปครีม", price: 15 },
            ],
          },
          CUTLERY,
        ],
      },
      {
        id: "ala-bingsu",
        name: "น้ำแข็งใสรวมมิตร",
        price: 49,
        options: [
          {
            id: "topping",
            title: "เลือกท็อปปิ้ง (สูงสุด 4)",
            type: "multi",
            required: true,
            max: 4,
            options: [
              { id: "grass-jelly", name: "เฉาก๊วย" },
              { id: "palm", name: "ลูกชิด" },
              { id: "corn", name: "ข้าวโพด" },
              { id: "coconut-jelly", name: "วุ้นมะพร้าว" },
              { id: "red-bean", name: "ถั่วแดง" },
            ],
          },
          {
            id: "syrup",
            title: "ราดน้ำ",
            type: "single",
            required: true,
            options: [
              { id: "coconut", name: "น้ำกะทิสด" },
              { id: "red", name: "น้ำแดง" },
              { id: "both", name: "ทั้งสองอย่าง" },
            ],
          },
          CUTLERY,
        ],
      },
      {
        id: "ala-fruit",
        name: "ผลไม้รวมล้างปาก",
        price: 59,
        note: "แตงโม / สับปะรด / ฝรั่ง",
        options: [
          {
            id: "fruit",
            title: "เลือกผลไม้ (สูงสุด 3)",
            type: "multi",
            required: true,
            max: 3,
            options: [
              { id: "watermelon", name: "แตงโม" },
              { id: "pineapple", name: "สับปะรด" },
              { id: "guava", name: "ฝรั่ง" },
            ],
          },
          {
            id: "dip",
            title: "น้ำจิ้ม",
            type: "single",
            required: true,
            options: [
              { id: "salt", name: "พริกเกลือ" },
              { id: "none", name: "ไม่รับ" },
            ],
          },
          CUTLERY,
        ],
      },
    ],
  },
];
