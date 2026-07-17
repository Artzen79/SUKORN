// Ingredient photos for the "สร้างเซ็ตเอง" builder.
// Key = ingredient id from the DB (the Thai name). Drop the matching file into
// public/ingredients/ and it shows up automatically — any file that isn't there
// yet falls back to the line icon, so the full map is safe to keep listed.
export const INGREDIENT_IMAGES: Record<string, string> = {
  // ผักและเห็ด
  กะหล่ำปลี: "/ingredients/cabbage.png",
  ข้าวโพดหวาน: "/ingredients/sweet-corn.png",
  ข้าวโพดอ่อน: "/ingredients/baby-corn.png",
  ต้นหอมผักชี: "/ingredients/spring-onion.png",
  ผักบุ้ง: "/ingredients/morning-glory.png",
  ผักรวม: "/ingredients/mixed-veg.png",
  เต้าหู้ขาว: "/ingredients/tofu-white.png",
  เต้าหู้ไข่: "/ingredients/tofu-egg.png",
  เห็ดนางฟ้า: "/ingredients/oyster-mushroom.png",
  เห็ดหอมสด: "/ingredients/shiitake.png",
  เห็ดเข็มทอง: "/ingredients/enoki.png",
  แครอท: "/ingredients/carrot.png",

  // เนื้อสัตว์
  กุนเชียง: "/ingredients/chinese-sausage.png",
  ตับหมู: "/ingredients/pork-liver.png",
  หมูคอหมัก: "/ingredients/marinated-pork-neck.png",
  หมูยอ: "/ingredients/moo-yor.png",
  หมูสามชั้น: "/ingredients/pork-belly.png",
  อกไก่หมัก: "/ingredients/marinated-chicken.png",
  เนื้อวัวสไลซ์: "/ingredients/beef-slice.png",
  เนื้อสันคอวากิว: "/ingredients/wagyu-chuck.png",
  เบคอนหมู: "/ingredients/bacon.png",
  ไส้กรอกอีสาน: "/ingredients/isan-sausage.png",

  // อาหารทะเล
  กุ้งสด: "/ingredients/shrimp.png",
  ปลาหมึกสด: "/ingredients/squid.png",
  ปลาเก๋าเนื้อ: "/ingredients/grouper.png",
  ปูอัด: "/ingredients/crab-stick.png",
  ลูกชิ้นกุ้ง: "/ingredients/shrimp-ball.png",
  หอยลาย: "/ingredients/clam.png",
  หอยเชลล์: "/ingredients/scallop.png",
  หอยแมลงภู่: "/ingredients/mussel.png",

  // เส้นและลูกชิ้น
  บะหมี่เหลือง: "/ingredients/egg-noodle.png",
  ลูกชิ้นปลา: "/ingredients/fish-ball.png",
  ลูกชิ้นหมู: "/ingredients/pork-ball.png",
  ลูกชิ้นเนื้อ: "/ingredients/beef-ball.png",
  วุ้นเส้น: "/ingredients/glass-noodle.png",
  เกี๊ยวซ่า: "/ingredients/gyoza-raw.png",
  ไข่นกกระทา: "/ingredients/quail-egg.png",
  ไข่ไก่: "/ingredients/chicken-egg.png",

  // น้ำซุปชาบู
  น้ำซุปกระดูกหมู: "/ingredients/broth-pork-bone.png",
  น้ำซุปต้มยำ: "/ingredients/broth-tomyum.png",
  น้ำซุปมาลา: "/ingredients/broth-mala.png",
  น้ำซุปสาหร่ายคอมบุ: "/ingredients/broth-kombu.png",
  น้ำซุปเห็ดรวม: "/ingredients/broth-mushroom.png",

  // น้ำจิ้มและเครื่องปรุง
  ซอสเกาหลี: "/ingredients/sauce-korean.png",
  น้ำจิ้มซีฟู้ด: "/ingredients/sauce-seafood.png",
  น้ำจิ้มสุกี้: "/ingredients/sauce-suki.png",
  น้ำจิ้มแจ่ว: "/ingredients/sauce-jaew.png",
  น้ำมันหมูเจียว: "/ingredients/pork-lard.png",

  // เครื่องดื่ม
  ชาเย็น: "/ingredients/thai-tea.png",
  น้ำเปล่า: "/ingredients/water.png",
  น้ำแข็งเปล่า: "/ingredients/ice.png",
  โค้ก: "/ingredients/coke.png",
  โซดา: "/ingredients/soda.png",
};
