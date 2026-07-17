# Prompt สำหรับสร้างสไลด์พรีเซนต์เว็บ (Canva)

ไฟล์นี้เป็น prompt ที่ปรับให้ Canva AI สร้างสไลด์แนะนำเว็บแอปสั่งอาหารเดลิเวอรี่
"SUKORN NONMA" ให้ใกล้เคียงกับเว็บจริงที่สุด — รวมคำสั่งสไตล์ สี ฟอนต์ และคำแนะนำ
การแนบ screenshot จากเว็บจริงเพื่อความสมจริง

---

## PROMPT (คัดลอกทั้งหมด หรือวางทีละสไลด์ตามข้อจำกัดของ Canva)

```
Goal: สร้างชุดสไลด์พรีเซนเทชัน 10 หน้า แนะนำเว็บแอปสั่งอาหารเดลิเวอรี่ "SUKORN NONMA".
Tone & Visuals:
- หรูหรา (fine-dining), เรียบ ทันสมัย และอบอุ่น ไม่ใช่ฟาสต์ฟู้ด
- พาเลตสีหลัก: espresso #0E0B09 / #150F0C (พื้น), gold #C8A24C (accent), cream #F4EDE0 (พื้นรอง), copper #B5542E (secondary)
- ฟอนต์แนะนำ: หัวเรื่อง serif พรีเมียม (เช่น Playfair Display, Abril Fatface) ข้อความปกติใช้ humanist sans (เช่น Inter, Lato)
- ใช้ภาพ mockup/screenshot มือถือ + เดสก์ท็อป ร่วมกับภาพอาหารถ่ายจริง
- ไอคอนและกราฟิก: ใช้เส้นเรียบ สีทอง/ครีม มีช่องว่าง ( generous whitespace )

Layout rules:
- ให้แต่ละสไลด์มีหัวเรื่องสั้น, ภาพหลัก (mockup หรือ photo), คำอธิบายสั้น 1-2 บรรทัด, และ call-to-action สั้น
- ให้ผลลัพธ์สองเวอร์ชันต่อสไลด์: 1) mobile-first mockup (มือถือ) 2) desktop hero (กว้าง)
- เน้น readability: contrast สูงระหว่างข้อความทอง/ครีมกับพื้นมืด

Data to include (use exact UI labels from the web where possible):
- เมนู: เซ็ตหมูกระทะ/ชาบู 3 ขนาด (S/M/L) พร้อมป้าย "ขายดีที่สุด" และราคาเริ่มต้นแบบ "199++"
- ระบบสร้างเซ็ตเอง: แสดง workflow (เลือกโหมด -> เลือกอุปกรณ์ -> เลือกวัตถุดิบเป็นหมวด -> live-summary ข้างขวา)
- ตะกร้า: slide-in ทางขวา, stepper จำนวน, ปุ่มดูสรุปน้ำหนัก & แคลอรี่
- แผนที่: ปักหมุด, ปุ่ม "ใช้ตำแหน่งปัจจุบัน", คำนวณค่าส่งแบบเรียลไทม์
- ชำระเงิน: PromptPay QR พร้อม countdown, แนบสลิปโอน
- ติดตามออเดอร์: timeline สถานะ + ETA

Slide-by-slide brief (ให้ Canva สร้างตามนี้):

1) Cover
- Title: SUKORN NONMA
- Tagline: "หมูกระทะ & ชาบูเดลิเวอรี่ระดับพรีเมียม"
- Visual: dark charcoal background, subtle smoke texture, centered gold logotype, mobile mockup inset (optional)

2) Landing / Hero
- Show full-screen cinematic carousel of product sets, smooth zoom/blur transitions
- Large floating brand name and single CTA: "เข้าสู่ร้าน"

3) Ready-made Sets
- Cards for S / M / L with real-food photos, price label "199++", a "Best seller" badge on one card
- Each card shows a quick list of included items (short bullet)

4) Build-Your-Own (key feature)
- Diagram / step flow: Mode -> Equipment -> Fuel -> Ingredient categories (Meat / Seafood / Veg / Noodles / Sauces / Drinks)
- Live summary panel (price, total weight, calories, per-person) on the right
- Emphasize tap-to-add, quantity steppers, review-before-checkout

5) Add-ons
- List snacks, drinks, desserts with option popups (size, sweetness, ice, toppings, spice)

6) Cart
- Slide-in cart UI from right, show line items, options, steppers, subtotal, buttons: "ดูสรุปน้ำหนัก & แคลอรี่", "ชำระเงิน"

7) Delivery Address + Map
- Interactive map with draggable pin, "Use current location" button, distance and shipping fee calculation

8) Payment
- PromptPay QR with countdown badge, upload slip option, coupon/points field showing real-time totals

9) Order Tracking
- Live timeline: Pending → Confirmed → Preparing → Out for delivery → Delivered
- ETA calculation based on distance and rider status (show map + rider dot)

10) Closing / CTA
- Summary of key selling points: "ออกแบบเองได้ทุกจาน · แผนที่จริง · ติดตามสด · ธีมพรีเมียม"
- CTA: "สั่งเลย — พร้อมส่งถึงบ้าน"

Practical instructions for Canva:
- ถ้า prompt ยาวเกิน ให้วางทีละสไลด์ (คัดลอกเฉพาะส่วน "N) <title>" สำหรับแต่ละหน้า)
- แนบ screenshot จริงจากเว็บเพื่อ realism: `http://localhost:3100/shop`, `/shop` tab "สร้างเซ็ตเอง", cart overlay, `/checkout`, `/orders/{id}`
- ส่งภาพขนาดมือถือ (375x812) และ desktop (1440x900) เป็น mockup inputs ถ้า Canva รองรับ

Assets & exact style tokens:
- Colors: #0E0B09, #150F0C, #C8A24C, #F4EDE0, #B5542E
- Brand fonts: Playfair Display (headings), Inter (body)
- Use real food photography, not illustrations, for product imagery

Notes to designer/AI: Preserve accessibility (contrast), avoid overcrowding, give breathing room.
```

---

## หมายเหตุการใช้งาน (สรุปสั้น)
- ถ้า Canva AI ไม่รับทั้งหมด ให้วางทีละสไลด์ตามหัวข้อ (1–10)
- แนบ screenshot ของหน้าเว็บจริงเพื่อให้ภาพผลลัพธ์เหมือนเว็บมากขึ้น: ใช้หน้าทดสอบที่ `http://localhost:3100/shop`, `/checkout`, `/orders/[id]`
- ปรับขนาด mockup เป็นมือถือ (375x812) และ desktop (1440x900) เมื่อแนบ

ไฟล์นี้ผมแก้ให้ prompt ระบุสี ฟอนต์ และคำสั่งเชิง UI ชัดเจนขึ้น — ถ้าต้องการให้ผมแบ่งเป็น 10 prompt แยกไฟล์หรือสร้างตัวอย่างข้อความสั้นสำหรับแต่ละสไลด์ บอกได้เลยครับ
