## วิธีเริ่มต้นใช้งาน
```bash
npm install
# เตรียมไฟล์ .env (ดูรายละเอียดตัวแปรด้านล่าง)
npm run dev           # develop mode
npm start             # production mode
```
เมื่อเซิร์ฟเวอร์เริ่มทำงานแล้ว สามารถตรวจสอบสถานะด้วย `GET http://localhost:3000/health`

## config .env
| name | example value | explain |
| --- | --- | --- |
| `NODE_ENV` | `development` | โหมดการทำงานของ Node (development / test / production) |
| `PORT` | `3000` | พอร์ตที่ HTTP server จะเปิดไว้ให้รับคำสั่ง |
| `CONFIG_URL` | `https://…/configs.json` | end point ที่ให้ข้อมูลการตั้งค่าของโดรน |
| `LOG_URL` | `https://…/logs` | end point สำหรับอ่าน/เขียนข้อมูล log |
| `LOG_API_TOKEN` | `secret-token` | secret token สำหรับ log |

> ให้สร้างไฟล์ `.env` ไว้ในรากโปรเจ็กต์ แล้วกำหนดค่าตามตารางด้านบน

## โครงสร้างโปรเจ็กต์และหน้าที่ของแต่ละส่วน
```text
src/
├─ server.js              # สร้าง HTTP server
├─ app.js                 # ตั้งค่า Express, middleware พื้นฐาน และ mount routes
├─ config/
│  ├─ env.js              # โหลดและ validate .env ด้วย Zod
│  └─ axios.js            # ตั้งค่า axios instance + retry policy
├─ middlewares/
│  ├─ error.js            # error handler รวมศูนย์ แปลงเป็น HTTP error ที่ตอบกลับ client
│  └─ notFound.js         # return 404
├─ routes/
│  ├─ index.js            # รวม router ย่อย และประกาศ /health
│  ├─ configs.routes.js   # path สำหรับอ่าน config / status ของโดรน
│  └─ logs.routes.js      # path สำหรับอ่าน/สร้าง log ของโดรน
├─ services/
│  ├─ config.service.js   # ดึง config จาก CONFIG_URL แล้วแปลงเป็น DTO
│  └─ log.service.js      # อ่าน/เขียน log ผ่าน LOG_URL และจัดรูปแบบผลลัพธ์
└─ utils/
   └─ dto.res.js          # ฟังก์ชันช่วยจัดรูปแบบข้อมูลตอบกลับ (DTO)
```

## ลำดับการทำงานโดยสรุป
1. `src/server.js` โหลดค่าใน `.env` ผ่าน `env.js` แล้วสร้าง HTTP server โดยใช้ Express app จาก `src/app.js`.
2. `src/app.js` ติดตั้ง middleware (`helmet`, `cors`, body parser, rate limit) ก่อนจะส่ง request ไปยัง router หลักใน `routes/index.js`.
3. เมื่อมี request เข้ามาที่ `GET /configs/:droneId` หรือ `GET /status/:droneId`:
   - router จะตรวจสอบพารามิเตอร์ด้วย Zod
   - `config.service.js` ส่ง HTTP GET ไปยัง `CONFIG_URL` (ผ่าน axios instance ที่มี retry) แล้วค้นหา drone ตาม `drone_id`
   - ผลลัพธ์ถูกย่อให้เหลือข้อมูลที่จำเป็นผ่าน `dto.res.js` ก่อนส่งกลับ
4. เมื่อเรียก `GET /logs/:droneId`:
   - router ตรวจสอบพารามิเตอร์ `droneId`, `page`, `perPage`
   - `log.service.js` ต่อ URL ที่มี query และแนบ `Authorization: Bearer <LOG_API_TOKEN>` เพื่อดึงรายการ log
   - แต่ละรายการถูกแปลงเป็น DTO ก่อนคืนค่าภายใน response
5. การสร้าง log ใหม่ผ่าน `POST /logs`:
   - body ถูก validate ด้วย `CreateLogSchema`
   - `log.service.js` เรียก POST ไปยัง `LOG_URL` แล้ว return ค่ากลับมาพร้อม status 201
6. ถ้า route ไม่ตรงกับที่กำหนดไว้ จะถูก return ไป `notFound.js` และ status 404; หากเกิดข้อผิดพลาดในขั้นตอนใด จะถูกจัดการโดย `errorHandler` เพื่อส่ง JSON ที่เข้าใจได้ให้ฝั่ง client

## รายการเส้นทาง (Routes)
- `GET /health` : ตรวจสอบบริการ
- `GET /configs/:droneId` : คืนค่าการตั้งค่าโดรนตาม `droneId`
- `GET /status/:droneId` : คืนสถานะสั้นๆ ของโดรน (field `condition`)
- `GET /logs/:droneId?page&perPage` : คืนรายการ log พร้อมแบ่งหน้า
- `POST /logs` : สร้าง log ใหม่ (body ต้องมี `drone_id`, `drone_name`, `country`, `celsius`)

## สคริปต์ NPM
- `npm run dev` : รันเซิร์ฟเวอร์ในโหมดพัฒนา
- `npm start` : รันเซิร์ฟเวอร์สำหรับ production

## บันทึกเพิ่มเติมสำหรับการพัฒนา
- โปรเจ็กต์ใช้ ES Modules (import/export) เต็มรูปแบบ
- axios ถูกตั้งค่า retry เฉพาะกับ `GET` ที่ล้มเหลวเพราะปัญหา network เพื่อป้องกัน duplicate write
- หากต้องการเพิ่ม route ใหม่ ให้แบ่งความรับผิดชอบผ่าน service layer และ dto helper ตาม pattern ปัจจุบันเพื่อให้โค้ดอ่านง่ายและทดสอบได้สะดวก
