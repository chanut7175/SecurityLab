# Secure Quest

เกมฝึก Web Security ภาษาไทยสำหรับผู้เริ่มต้นแบบ React + Express ภายใน repo เดียว หลักสูตรใช้แนวคิด **Backend-centric, Browser-visible**: ผู้เรียนแก้ pure function ทีละจุดและเห็นเส้นทาง Browser → Request → Server → Response → Result ทันที

## เนื้อหา

- 5 Learning Hubs: Untrusted Input, Authentication, Authorization & Access Control, Session/Cookie/CSRF และ Secure Configuration
- แต่ละเกาะมี 4 tabs: Overview, Theory (ไม่บังคับ), Quiz 5 ข้อ และ Lab 5 ภารกิจ
- Quiz ให้ 10 XP เฉพาะการตอบถูกครั้งแรกต่อข้อ ผ่านที่ 4/5 แต่ไม่ใช้ล็อก Lab
- Lab ให้ 100 XP ครั้งแรกต่อภารกิจ ข้อแรกของทุกเกาะเป็น guided example และอีก 4 ข้อเป็น practice
- Common Mistakes ของทุกเกาะช่วยเชื่อม theory กับข้อผิดพลาดที่พบในเว็บจริง
- Final Boss ปลดล็อกเมื่อผ่าน Lab ครบ 25/25 เท่านั้น และให้ 500 XP; XP สูงสุดทั้งหลักสูตรคือ 3,250
- Beginner Guide, Syntax Lens, hints, เฉลย และผล automated tests รายภารกิจ
- Security Flow แสดงผล Browser/Server simulation ด้วยข้อความปลอดภัย โดยไม่รัน HTML หรือ request จากโค้ดผู้เรียน
- ตัวอักษรขนาดใหญ่พิเศษ: เนื้อหา 18px, Guide 19px, โค้ด 17px และ responsive game-like UI สำหรับ desktop/mobile
- Cyber Archipelago Pixel RPG World Map และ Quest/Battle interface
- Light/Night Mode follows the system on first use and remembers an explicit choice
- Compile/Test statuses and all test-case labels are Thai
- Original code-native Byte Guardian and biome emblems
- เกาะ 6–7 และ Playground สำหรับโจมตีระบบจำลองจะเพิ่มในรอบถัดไป

## เริ่มใช้งาน

```bash
npm install
npm run dev
```

- Frontend: `http://localhost:5173`
- Training API: `http://127.0.0.1:5174`
- `npm run dev:client` เปิดเฉพาะ frontend
- `npm run dev:server` เปิดเฉพาะ backend

Vite ถูกล็อกไว้ที่ port 5173 และ proxy `/api` ไปยัง loopback port 5174 เพื่อไม่ให้ frontend เลื่อนไปชน backend เมื่อพอร์ตถูกใช้งานอยู่

Training API ใช้ข้อมูลจำลองใน memory เท่านั้น ไม่มี database หรือบัญชีจริง กด Reset Lab หรือ restart backend เพื่อคืนค่าเริ่มต้น

XP, Quiz progress, Lab progress และ editor drafts อยู่ใน `sessionStorage`: refresh แล้วยังอยู่ แต่จะเริ่มใหม่เมื่อปิด tab นั้น ข้อมูลจึงไม่ sync ข้ามเครื่องและไม่ใช่ข้อมูลบัญชีถาวร

## ตรวจสอบก่อนส่งงาน

```bash
npm test
npm run lint
npm run build
```

## โครงสร้างสำคัญ

- `src/data/course.js` — โครงหลักสูตร Theory, Quiz, Lab, เฉลย และ test cases
- `src/data/course-guides.js` — Beginner Guide รายภารกิจ
- `src/components/game/IslandHub.jsx` — Overview/Theory/Quiz/Lab navigation ของแต่ละเกาะ
- `src/components/game/SecurityFlow.jsx` — Browser-visible preview แบบ safe text
- `src/App.jsx` — แผนที่ เส้นทางการเรียน editor ผลทดสอบ และ progress
- `src/progress.js` / `src/quiz.js` — progress schema, XP และกติกา first-correct
- `src/runner-engine.js` / `src/runner.worker.js` — ตัวรัน pure JavaScript แบบจำกัดขอบเขตและมี timeout
- `src/styles.css` — ธีมและ responsive layout
- `server/app.js` — Express Training API และ JSON error boundary
- `server/data.js` — mock users, documents, comments และ reset helper
- `server/server.js` — เปิด backend ที่ port 5174
- `src/drafts.js` — เก็บ editor draft ต่อโจทย์ใน sessionStorage

## ขอบเขตด้านความปลอดภัย

โปรเจกต์นี้มี Express Training API ที่ใช้เฉพาะ mock data ใน memory แต่ไม่มี database, user account หรือ authentication จริง โค้ดผู้เรียนรันเฉพาะใน Web Worker ไม่ถูกส่งไปรันใน Express, filesystem, database หรือ shell ตัว runner จำกัดเวลา 1.5 วินาทีและปิดกั้น network/storage/global APIs รวมถึง dynamic code และ loop syntax ที่เสี่ยงค้าง อย่างไรก็ตามนี่คือ teaching sandbox ไม่ใช่ security boundary สำหรับรันโค้ดที่ไม่น่าเชื่อถือใน production

Progress, Quiz และ editor drafts เก็บใน `sessionStorage` เท่านั้น ข้อมูลสำคัญ การตรวจ validation, authentication, authorization, session, rate limit, headers และ secret management ต้อง enforce ที่ server/platform ในระบบจริงทุก request เสมอ
