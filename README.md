# Secure Quest

เกมฝึก Web Security ภาษาไทยแบบ React + Express ภายใน repo เดียว ผู้เรียนอ่านแนวคิด แก้ JavaScript ใน Web Worker และเรียก Training API ที่ใช้ข้อมูลจำลองใน memory โดยไม่มีฐานข้อมูล

## เนื้อหา

- 5 Labs × 5 challenges รวม 25 ข้อ: input validation, authentication, authorization, session/CSRF และ security operations
- ข้อแรกของทุก Lab เป็น worked example พร้อมโค้ดและผลลัพธ์ที่ถูกต้อง
- Beginner Guide แบบเปิดค้างทุกข้อ รวม 26 ชุด 127 ขั้น พร้อม Input, Output, ตัวอย่าง, เหตุผล และจุดเช็กตัวเอง
- ข้อฝึกและ Final Project มี `TODO 1...N` ใน editor ตรงกับลำดับของ Guide รวม 102 จุด
- Final Project: Secure Docs Policy Engine รวมแนวคิดจากทุก Lab พร้อม 7 automated tests
- Roadmap, progress, XP, glossary, hints และเฉลยทุกข้อ
- ตัวอักษรขนาดใหญ่พิเศษ: เนื้อหา 18px, Guide 19px, โค้ด 17px และ responsive game-like UI สำหรับ desktop/mobile
- Cyber Archipelago Pixel RPG World Map and Quest/Battle Lab interface
- Interactive ocean map composed from local island artwork; islands enlarge on hover/focus
- Final Boss island unlocks after all 25 Lab exercises are complete
- Light/Night Mode follows the system on first use and remembers an explicit choice
- Compile/Test statuses and all test-case labels are Thai
- Original code-native Byte Guardian and biome emblems

## เริ่มใช้งาน

```bash
npm install
npm run dev
```

- Frontend: `http://localhost:5173`
- Training API: `http://127.0.0.1:5174`
- `npm run dev:client` เปิดเฉพาะ frontend
- `npm run dev:server` เปิดเฉพาะ backend

Training API ใช้ข้อมูลจำลองเท่านั้น กด Reset Lab หรือ restart backend เพื่อคืนค่าเริ่มต้น ส่วน XP, progress และ editor drafts อยู่ใน `sessionStorage`: refresh แล้วยังอยู่ แต่ไม่ใช่ข้อมูลบัญชีถาวร

## ตรวจสอบก่อนส่งงาน

```bash
npm test
npm run lint
npm run build
```

## โครงสร้างสำคัญ

- `src/data/course.js` — เนื้อหาโจทย์ ตัวอย่าง เฉลย syntax hints และ test cases ทั้งหมด
- `src/data/course-guides.js` — Beginner Guide รายข้อและลำดับ TODO ทั้ง 26 ภารกิจ
- `src/components/LearningGuide.jsx` — แสดง Guide แบบเปิดค้างก่อน Syntax Lens และ editor
- `src/guide-validator.js` — ตรวจความครบถ้วนของ Guide และหมายเลข TODO
- `src/App.jsx` — หน้าจอ เส้นทางการเรียน editor ผลทดสอบ และ progress
- `src/runner.js` / `src/runner.worker.js` — ตัวรัน JavaScript แบบจำกัดขอบเขตและมี timeout
- `src/styles.css` — ธีมและ responsive layout
- `server/app.js` — Express Training API และ JSON error boundary
- `server/data.js` — mock users, documents, comments และ reset helper
- `server/server.js` — เปิด backend ที่ port 5174
- `src/drafts.js` — เก็บ editor draft ต่อโจทย์ใน sessionStorage

## ขอบเขตด้านความปลอดภัย

โปรเจกต์นี้มี Express Training API ที่ใช้เฉพาะ mock data ใน memory แต่ไม่มี database, user account หรือ authentication จริง ตัว compiler ใช้ Web Worker แยกจาก UI, จำกัดเวลา 1.5 วินาที และปิดกั้น network/storage/global APIs รวมถึง dynamic code และ loop syntax ที่เสี่ยงค้าง อย่างไรก็ตามนี่คือ teaching sandbox ไม่ใช่ security boundary สำหรับรันโค้ดที่ไม่น่าเชื่อถือใน production

Progress และ editor drafts เก็บใน `sessionStorage` เท่านั้น ข้อมูลสำคัญ การตรวจ authorization, session, rate limit, headers และ secret management ต้องทำซ้ำที่ server/platform ในระบบจริงเสมอ