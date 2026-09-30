# V3 Lab System Theme Design

## เป้าหมาย

ทำให้ Full-stack Lab ทั้ง 125 แบบฝึกหัดเป็นส่วนหนึ่งของ Secure Quest อย่างชัดเจน ทั้งภาษาภาพ ปุ่ม ผู้ช่วย Avatar และลำดับข้อมูลสำหรับผู้เรียนมือใหม่ โดยคง Editor แบบ Frontend/Backend, App Preview, Mock Database และ System Inspector ไว้ครบ

## Mission Brief

ทุกข้อแสดงข้อมูลก่อน Editor ในลำดับที่ผู้เรียนตอบคำถามได้ทันทีว่า “กำลังทำอะไร”:

1. **สถานการณ์จำลอง** — ใช้ `exercise.story`
2. **เป้าหมายภารกิจ** — ใช้ `exercise.securityDecision`
3. **ภัยที่กำลังป้องกัน** — ใช้ `exercise.threat`
4. **สิ่งที่ต้องปกป้อง** — ใช้ `exercise.protectedAsset`
5. **เงื่อนไขที่ต้องผ่าน** — แสดง `exercise.rules` เป็นรายการชัดเจน

ใช้หัวข้อภาษาไทยและเน้น Goal ด้วยสี warning/accent เพื่อให้กวาดสายตาได้ง่าย

## Avatar Mission Companion

นำ Avatar เดิมกลับมาที่มุมซ้ายล่างใน V3 Lab และคงพฤติกรรมเปิด/ย่อเดิม ผู้ช่วยแสดง:

- ชื่อข้อปัจจุบัน
- สถานการณ์จำลอง
- เป้าหมายภารกิจ
- เงื่อนไขที่ต้องผ่าน

ข้อมูลต้องเปลี่ยนตามข้อที่ผู้เรียนเลือก โดยไม่สร้าง state แยกจาก `exercise`

## Editor Command Bar

ย้ายคำสั่ง Compile ออกจากคอลัมน์ Preview มาไว้ใน header ของ Full-stack Editor:

- ปุ่มหลัก `⚡ รันภารกิจ`
- ระหว่างทำงานแสดง `กำลังรันภารกิจ…`
- ปุ่ม `⛶ ขยาย Editor`
- เมื่อขยายแสดง `▣ กลับหน้าปกติ`

โหมดขยายเป็น overlay ภายในหน้าเดิม มี Frontend/Backend tabs และปุ่มรันภารกิจครบ กด `Escape` เพื่อกลับหน้าปกติได้ และล็อกการเลื่อนพื้นหลังระหว่างเปิด

## Button Language และ Visual Hierarchy

ทุกปุ่มใช้ Pixel Button geometry, border, shadow, hover, active, focus และ disabled state จากระบบเดิม แต่แบ่งสีตามหน้าที่:

- Accent/เขียว: รันภารกิจ
- Cyan/ฟ้า: ทดสอบคำขอและ simulator actions
- Warning/เหลือง: เปิดคำใบ้
- Violet/ม่วง: เปิด/ซ่อนเฉลย
- Neutral: กลับ, ข้อก่อนหน้า, ข้อถัดไป และ reset
- Danger ใช้เฉพาะ action ที่มีความหมายเป็นการล้าง state ทั้งหมด

ข้อความผู้เรียน:

- `← กลับรายการหัวข้อในเกาะ`
- `ทดสอบคำขอที่ถูกต้อง`
- `ทดสอบคำขอที่ต้องปฏิเสธ`
- `รีเซ็ตสถานการณ์`
- `เปิดคำใบ้`
- `เปิดเฉลย` / `ซ่อนเฉลย`
- `← ข้อก่อนหน้า`
- `ข้อถัดไป →`
- `⚡ รันภารกิจ`

ข้อความ reset อื่นที่ยังแสดงในหน้าใช้ภาษาไทยทั้งหมด

## Responsive และ Accessibility

- ปุ่มสูงอย่างน้อย 44px
- mobile 390px ไม่มี horizontal overflow
- command bar wrap ได้
- expanded editor ไม่ล้น viewport
- focus-visible ชัดเจน
- disabled state อ่านออกและไม่ตอบสนอง hover
- reduced motion ปิด transition ของ expanded editor และปุ่ม

## Testing

- Component tests ยืนยัน Mission Brief, Avatar และข้อความปุ่มภาษาไทย
- Editor tests ยืนยัน run/expand controls และ state labels
- CSS contract tests ยืนยัน Pixel variants, overlay, 44px touch target และ responsive behavior
- Browser review ด้วย persona มือใหม่ตรวจเส้นทาง Input Validation อย่างน้อยหนึ่งข้อ ทั้ง normal/expanded editor, compile และ simulator
- ตรวจ `npm test`, `npm run lint`, `npm run build`

## ขอบเขต

- ใช้กับ V3 Lab ทั้ง 125 ข้อผ่าน shared components
- ไม่เปลี่ยน logic ตรวจคำตอบ, runtime, mock database หรือ progress
- ไม่สร้าง backend/database จริง
- ไม่ commit หรือ stage โค้ด
