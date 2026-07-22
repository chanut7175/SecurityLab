# Lab Navigation and Learning Tools Layout Design

## Goal

แก้ UI ในหน้า Lab ให้ผู้เรียนมองเห็นข้อที่กำลังเลือกได้ชัดเจนทั้ง Light และ Night theme และทำให้การเปิด Strategy Scroll ไม่เปลี่ยนความกว้างหรือบีบการ์ดไอเทมคำใบ้

## Root Cause

- สถานะข้อที่เลือกใช้ `var(--lab-color)` จาก legacy CSS แต่หน้า Learning Hub ใหม่ไม่ได้กำหนดตัวแปรนี้ จึงเหลือเพียงเงาสีอ่อนใน Light theme
- `learning-tools` ใช้ grid สัดส่วน 40/60 และปล่อยให้ grid item ใช้ automatic minimum width โค้ดบรรทัดยาวใน Strategy Scroll จึงขยายคอลัมน์ขวาและบีบ Hint card

## Approved UI Behavior

### Lab exercise navigation

- ข้อปัจจุบันต้องมีพื้นสี accent, ขอบและ focus ring ที่มองเห็นชัด พร้อมข้อความสีตัดกันทั้งสอง theme
- ข้อที่ผ่านแล้วใช้เครื่องหมาย `✓` และ success color
- ถ้าข้อที่ผ่านแล้วเป็นข้อปัจจุบัน สถานะปัจจุบันต้องเด่นกว่าสถานะผ่านแล้ว
- ปุ่มทุกข้อยังมี accessible name เดิม และข้อปัจจุบันเพิ่ม `aria-current="step"`

### Learning tools

- Hint card อยู่แถวบนและกว้างเต็ม container
- Strategy Scroll อยู่แถวถัดไปและกว้างเต็ม container
- Server boundary อยู่แถวถัดไปและกว้างเต็ม container
- การเปิดเฉลยเปลี่ยนเฉพาะความสูงของ Strategy Scroll ห้ามเปลี่ยนความกว้างของ Hint หรือ Strategy
- Code block ต้องมี `min-width: 0`, จำกัดอยู่ภายในการ์ด และเลื่อนแนวนอนภายในได้เมื่อบรรทัดยาว
- Mobile ใช้ลำดับเดียวกันและต้องไม่สร้าง document-level horizontal overflow

## Implementation Boundaries

- ปรับ semantic state ใน `QuestHeader.jsx` เฉพาะ `aria-current`
- ปรับ layout และ theme-safe state ใน pixel CSS ที่โหลดหลัง legacy compatibility CSS
- ไม่เปลี่ยน course data, XP, progress, runner หรือพฤติกรรมการเปิดคำใบ้/เฉลย

## Testing

- เพิ่ม CSS regression tests สำหรับ accent token ของ active exercise, visible focus state, stacked full-width learning tools และ constrained solution code
- เพิ่ม component contract test สำหรับ `aria-current="step"`
- ตรวจใน Browser ที่ Light และ Night theme ว่าสถานะ active ชัดเจน และเปิด/ปิดเฉลยแล้ว Hint/Strategy มีความกว้างคงเดิม
- ตรวจ mobile 390×844 ว่าไม่มี horizontal overflow
- รัน `npm test`, `npm run lint` และ `npm run build`
