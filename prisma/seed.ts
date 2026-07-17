import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function upsertCategory(name: string, slug: string) {
  return prisma.category.upsert({ where: { slug }, update: {}, create: { name, slug } });
}

async function upsertProduct(p: {
  id: string;
  name: string;
  description?: string;
  price: number;
  unit: string;
  stock: number;
  imageUrl?: string;
  type: "FIXED_SET" | "INGREDIENT";
  categoryId: string;
}) {
  await prisma.product.upsert({
    where: { id: p.id },
    update: { price: p.price, stock: p.stock, imageUrl: p.imageUrl, isAvailable: true },
    create: p,
  });
}

async function main() {
  const fixedSetCat = await upsertCategory("ชุดมาตรฐาน", "fixed-set");
  const meatCat = await upsertCategory("เนื้อสัตว์", "meat");
  const seafoodCat = await upsertCategory("อาหารทะเล", "seafood");
  const vegCat = await upsertCategory("ผักและเห็ด", "vegetable");
  const noodleCat = await upsertCategory("เส้นและลูกชิ้น", "noodle-ball");
  const sauceCat = await upsertCategory("น้ำจิ้มและเครื่องปรุง", "sauce");
  const soupCat = await upsertCategory("น้ำซุปชาบู", "soup");
  const drinkCat = await upsertCategory("เครื่องดื่ม", "drink");

  const fixedSets = [
    {
      name: "ชุดหมูกระทะเบสิค",
      description: "หมูสามชั้น หมูคอ ผักรวม เส้นหมี่ น้ำจิ้มสูตรเด็ด สำหรับ 2 ท่าน",
      price: 199,
      stock: 30,
      imageUrl:
        "https://upload.wikimedia.org/wikipedia/commons/1/18/Korean_barbecue_-_moksal%2C_samgyeopsal%2C_beoseot%2C_and_meljeot_on_a_gridiron.jpg",
    },
    {
      name: "ชุดหมูกระทะพรีเมียม",
      description: "เพิ่มเนื้อวัวสไลซ์ ไข่ไก่ เห็ดรวม เหมาะสำหรับ 3-4 ท่าน",
      price: 399,
      stock: 20,
      imageUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/f/fd/Korean.cuisine-Bulgogi-01.jpg/960px-Korean.cuisine-Bulgogi-01.jpg",
    },
    {
      name: "ชุดทะเลรวม",
      description: "กุ้ง ปลาหมึก หอยเชลล์ ผักรวม พร้อมน้ำจิ้มซีฟู้ด",
      price: 459,
      stock: 15,
      imageUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/0/01/Korean_barbecue_with_seafood-01.jpg/960px-Korean_barbecue_with_seafood-01.jpg",
    },
    {
      name: "ชุดสุดคุ้มครอบครัว",
      description: "หมู เนื้อ ทะเล ผัก ครบทุกอย่างในชุดเดียว เหมาะสำหรับ 5-6 ท่าน",
      price: 699,
      stock: 10,
      imageUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/f/ff/Gen_Korean_BBQ_Artesia_Cerritos.jpg/960px-Gen_Korean_BBQ_Artesia_Cerritos.jpg",
    },
    {
      name: "ชุดหมูกระทะเกาหลี",
      description: "หมูสไลซ์หมักซอสเกาหลี กิมจิ ผักกาด ชีสยืด",
      price: 349,
      stock: 18,
      imageUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e1/Korean.cuisine-Samgyeopsal-01.jpg/960px-Korean.cuisine-Samgyeopsal-01.jpg",
    },
    {
      name: "ชุดต้มยำกระทะ",
      description: "รสจัดจ้าน กุ้ง เห็ดรวม ตะไคร้ ใบมะกรูด น้ำพริกเผา",
      price: 379,
      stock: 15,
      imageUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/7/7c/Tom_Yum_with_Clear_Soup.jpg/960px-Tom_Yum_with_Clear_Soup.jpg",
    },
    {
      name: "ชุดมังสวิรัติ",
      description: "เต้าหู้ เห็ดรวม ผักสด วุ้นเส้น ไม่มีเนื้อสัตว์",
      price: 249,
      stock: 12,
      imageUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/0/0a/Mixed_vegetables_on_the_market.jpg/960px-Mixed_vegetables_on_the_market.jpg",
    },
    {
      name: "ชุดจัมโบ้ปาร์ตี้",
      description: "รวมทุกอย่างจัดเต็ม เหมาะสำหรับงานสังสรรค์ 8-10 ท่าน",
      price: 1199,
      stock: 6,
      imageUrl: "https://upload.wikimedia.org/wikipedia/commons/d/d1/Korean_barbecue_-_dipping_grilled_pork_shoulder_in_meljeot.jpg",
    },
    {
      name: "ชุดชาบูหมู",
      description: "หมูสไลซ์บาง น้ำซุปกระดูกหมู ผักและเห็ดรวม จิ้มบุฟเฟ่ต์สไตล์ชาบู",
      price: 289,
      stock: 20,
      imageUrl: "https://upload.wikimedia.org/wikipedia/commons/f/fb/Shabu_Shabu_photo_Don_Ramey_Logan.jpg",
    },
    {
      name: "ชุดชาบูทะเล",
      description: "กุ้ง หมึก หอยเชลล์ น้ำซุปต้มยำ พร้อมผักลวก",
      price: 419,
      stock: 15,
      imageUrl:
        "https://upload.wikimedia.org/wikipedia/commons/thumb/f/fa/GD_%E5%BB%A3%E6%9D%B1_Guangdong_%E6%9D%B1%E8%8E%9E_Dongguan_mall_Saint_Joan_Seafood_Hot_Pot_Restaurant_March_2024_R12S_100.jpg/960px-GD_%E5%BB%A3%E6%9D%B1_Guangdong_%E6%9D%B1%E8%8E%9E_Dongguan_mall_Saint_Joan_Seafood_Hot_Pot_Restaurant_March_2024_R12S_100.jpg",
    },
    {
      name: "ชุดชาบูรวมมิตร",
      description: "หมู เนื้อ ทะเล ผัก ลูกชิ้น ครบในหม้อเดียว เลือกน้ำซุปได้เอง",
      price: 459,
      stock: 15,
      imageUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/f/fb/Hot_pot_dinner.jpg/960px-Hot_pot_dinner.jpg",
    },
    {
      name: "ชุดสุกี้แห้งทะเล",
      description: "สไตล์สุกี้แห้ง ทะเลรวม ไข่ วุ้นเส้น คลุกน้ำจิ้มสุกี้รสจัด",
      price: 359,
      stock: 12,
      imageUrl:
        "https://upload.wikimedia.org/wikipedia/commons/thumb/2/20/Thai_suki%2C_Thai_hot_pot_ingredients%2C_Bangkok%2C_Thailand.jpg/960px-Thai_suki%2C_Thai_hot_pot_ingredients%2C_Bangkok%2C_Thailand.jpg",
    },
  ];
  for (const s of fixedSets) {
    await upsertProduct({ id: s.name, name: s.name, description: s.description, price: s.price, unit: "ชุด", stock: s.stock, imageUrl: s.imageUrl, type: "FIXED_SET", categoryId: fixedSetCat.id });
  }

  const meats = [
    { name: "หมูสามชั้น", price: 45 },
    { name: "หมูคอหมัก", price: 50 },
    { name: "เนื้อวัวสไลซ์", price: 65 },
    { name: "เนื้อสันคอวากิว", price: 120 },
    { name: "อกไก่หมัก", price: 40 },
    { name: "ตับหมู", price: 35 },
    { name: "ไส้กรอกอีสาน", price: 40 },
    { name: "กุนเชียง", price: 45 },
    { name: "หมูยอ", price: 35 },
    { name: "เบคอนหมู", price: 55 },
  ];
  for (const m of meats) {
    await upsertProduct({ id: m.name, name: m.name, price: m.price, unit: "100 กรัม", stock: 200, type: "INGREDIENT", categoryId: meatCat.id });
  }

  const seafoods = [
    { name: "กุ้งสด", price: 70 },
    { name: "ปลาหมึกสด", price: 60 },
    { name: "หอยเชลล์", price: 85 },
    { name: "หอยแมลงภู่", price: 45 },
    { name: "ปลาเก๋าเนื้อ", price: 90 },
    { name: "ปูอัด", price: 30 },
    { name: "หอยลาย", price: 50 },
    { name: "ลูกชิ้นกุ้ง", price: 40 },
  ];
  for (const sf of seafoods) {
    await upsertProduct({ id: sf.name, name: sf.name, price: sf.price, unit: "100 กรัม", stock: 150, type: "INGREDIENT", categoryId: seafoodCat.id });
  }

  const vegetables = [
    { name: "ผักรวม", price: 25 },
    { name: "กะหล่ำปลี", price: 20 },
    { name: "ผักบุ้ง", price: 20 },
    { name: "ข้าวโพดหวาน", price: 20 },
    { name: "เห็ดหอมสด", price: 30 },
    { name: "เห็ดเข็มทอง", price: 25 },
    { name: "เห็ดนางฟ้า", price: 25 },
    { name: "แครอท", price: 15 },
    { name: "ต้นหอมผักชี", price: 10 },
    { name: "ข้าวโพดอ่อน", price: 20 },
    { name: "เต้าหู้ไข่", price: 20 },
    { name: "เต้าหู้ขาว", price: 15 },
  ];
  for (const v of vegetables) {
    await upsertProduct({ id: v.name, name: v.name, price: v.price, unit: "ชุด", stock: 300, type: "INGREDIENT", categoryId: vegCat.id });
  }

  const noodlesAndBalls = [
    { name: "วุ้นเส้น", price: 15 },
    { name: "บะหมี่เหลือง", price: 15 },
    { name: "เกี๊ยวซ่า", price: 30 },
    { name: "ลูกชิ้นหมู", price: 30 },
    { name: "ลูกชิ้นปลา", price: 30 },
    { name: "ลูกชิ้นเนื้อ", price: 35 },
    { name: "ไข่นกกระทา", price: 20 },
    { name: "ไข่ไก่", price: 10 },
  ];
  for (const n of noodlesAndBalls) {
    await upsertProduct({ id: n.name, name: n.name, price: n.price, unit: n.name === "ไข่ไก่" || n.name === "ไข่นกกระทา" ? "ฟอง" : "ห่อ", stock: 300, type: "INGREDIENT", categoryId: noodleCat.id });
  }

  const sauces = [
    { name: "น้ำจิ้มสุกี้", price: 15 },
    { name: "น้ำจิ้มซีฟู้ด", price: 15 },
    { name: "น้ำจิ้มแจ่ว", price: 15 },
    { name: "น้ำมันหมูเจียว", price: 10 },
    { name: "ซอสเกาหลี", price: 20 },
  ];
  for (const s of sauces) {
    await upsertProduct({ id: s.name, name: s.name, price: s.price, unit: "ถ้วย", stock: 400, type: "INGREDIENT", categoryId: sauceCat.id });
  }

  const soups = [
    { name: "น้ำซุปกระดูกหมู", price: 30 },
    { name: "น้ำซุปเห็ดรวม", price: 30 },
    { name: "น้ำซุปต้มยำ", price: 35 },
    { name: "น้ำซุปมาลา", price: 40 },
    { name: "น้ำซุปสาหร่ายคอมบุ", price: 30 },
  ];
  for (const s of soups) {
    await upsertProduct({ id: s.name, name: s.name, price: s.price, unit: "หม้อ", stock: 100, type: "INGREDIENT", categoryId: soupCat.id });
  }

  const drinks = [
    { name: "น้ำเปล่า", price: 10 },
    { name: "โค้ก", price: 20 },
    { name: "ชาเย็น", price: 25 },
    { name: "น้ำแข็งเปล่า", price: 10 },
    { name: "โซดา", price: 15 },
  ];
  for (const d of drinks) {
    await upsertProduct({ id: d.name, name: d.name, price: d.price, unit: "แก้ว/ขวด", stock: 400, type: "INGREDIENT", categoryId: drinkCat.id });
  }

  const total = fixedSets.length + meats.length + seafoods.length + vegetables.length + noodlesAndBalls.length + sauces.length + soups.length + drinks.length;
  console.log(`seeded ${fixedSets.length} fixed sets + ${total - fixedSets.length} ingredients across 7 categories`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
