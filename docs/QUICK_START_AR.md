# تشغيل سريع - بدون Git وبدون Database 🚀

## الطريقة الأسهل والأسرع

هذا الدليل يشرح كيفية تشغيل المشروع محليًا بدون الحاجة لـ Git أو قاعدة بيانات، والبيانات تأتي مباشرة من ESP32.

---

## المتطلبات فقط:

1. **Node.js** - حمّل من: https://nodejs.org/
   - اختر الإصدار LTS (الأخضر)
   - ثبّته بالطريقة العادية

2. **المشروع** - لديك المشروع بالفعل

---

## الخطوات:

### ✅ الخطوة 1: فتح Terminal/Command Prompt

**Windows:**
- اضغط `Win + R`
- اكتب `cmd`
- اضغط Enter

**Mac/Linux:**
- افتح Terminal من التطبيقات

### ✅ الخطوة 2: الذهاب لمجلد المشروع

```bash
cd مسار-المشروع/parking-system-web
```

مثال:
```bash
cd C:\Users\YourName\Desktop\parking-system-web
```

### ✅ الخطوة 3: تثبيت المكتبات

```bash
npm install
```

**انتظر قليلاً... هذا قد يأخذ 5-10 دقائق** ⏳

### ✅ الخطوة 4: تشغيل المشروع

```bash
npm run dev
```

ستظهر رسالة مثل:
```
Server running on http://localhost:3000/
```

### ✅ الخطوة 5: فتح المتصفح

اذهب إلى: **http://localhost:3000**

---

## بدون Database - كيف يعمل؟

البيانات تُخزّن في **الذاكرة (Memory)** وليس في قاعدة بيانات:

```javascript
// البيانات تُحفظ هنا فقط أثناء التشغيل
let parkingData = {
  freeSlots: 3,
  slot1Occupied: 0,
  slot2Occupied: 0,
  slot3Occupied: 0,
  curtainClosed: 1,
  gateOpen: 0,
  barrier1Open: 0,
  barrier2Open: 0,
  barrier3Open: 0,
  esp32Connected: 0
};
```

**ملاحظة:** عند إيقاف الخادم، تُفقد البيانات. هذا طبيعي للتطوير! ✨

---

## استقبال البيانات من ESP32

### 1. تأكد من أن ESP32 متصل بنفس الشبكة (WiFi)

### 2. عدّل كود ESP32 بهذا:

```cpp
// في ESP32_FIRMWARE.ino
const char* serverHost = "192.168.1.X";  // IP جهازك المحلي
const int serverPort = 3000;
const char* serverPath = "/api/ws";
```

**كيف تجد IP جهازك؟**

**Windows:**
```bash
ipconfig
```
ابحث عن: `IPv4 Address: 192.168.x.x`

**Mac/Linux:**
```bash
ifconfig
```

### 3. حمّل الكود على ESP32

---

## الأوامر المهمة

| الأمر | الفائدة |
|------|--------|
| `npm run dev` | تشغيل خادم التطوير |
| `npm test` | تشغيل الاختبارات |
| `npm run build` | بناء للإنتاج |
| `Ctrl + C` | إيقاف الخادم |

---

## استكشاف الأخطاء

### ❌ خطأ: "npm: command not found"
**الحل:** Node.js غير مثبت بشكل صحيح
- أعد تثبيت Node.js من: https://nodejs.org/
- أعد تشغيل Terminal

### ❌ خطأ: "Port 3000 already in use"
**الحل:** استخدم ميناء مختلف
```bash
PORT=3001 npm run dev
```
ثم افتح: http://localhost:3001

### ❌ خطأ: "Cannot find module"
**الحل:** أعد تثبيت المكتبات
```bash
rm -rf node_modules
npm install
```

### ❌ ESP32 لا يتصل
**تحقق من:**
1. ESP32 متصل بنفس الشبكة WiFi
2. IP الخادم صحيح في كود ESP32
3. الخادم يعمل (ستشوف "Server running" في Terminal)
4. لا توجد جدران حماية تحجب الاتصال

---

## هيكل المشروع المبسط

```
parking-system-web/
├── client/              # الواجهة (React)
│   ├── src/
│   │   ├── pages/Dashboard.tsx    # الصفحة الرئيسية
│   │   ├── components/            # المكونات
│   │   └── App.tsx
│   └── index.html
├── server/              # الخادم (بدون Database)
│   ├── routers.ts       # API endpoints
│   └── websocket.ts     # استقبال من ESP32
├── package.json         # المكتبات
└── vite.config.ts       # إعدادات Vite
```

---

## البيانات المتوقعة من ESP32

ESP32 يرسل البيانات بهذا الشكل:

```
SLOTS=3,P1=0,P2=0,P3=0,CUR=1
```

الخادم يستقبلها ويحدّث الواجهة تلقائيًا! 📡

---

## نصائح مهمة

✅ **استخدم VS Code**: محرر كود مجاني وممتاز
- حمّل من: https://code.visualstudio.com/

✅ **ثبّت الإضافات المفيدة:**
- ES7+ React/Redux snippets
- Prettier - Code formatter

✅ **راقب Console:**
- اضغط `F12` في المتصفح
- شوف الأخطاء والرسائل هناك

✅ **جرّب الأزرار:**
- Open Gate / Close Gate
- Barrier Controls
- System Reset

---

## خطوات سريعة (ملخص)

```bash
# 1. افتح Terminal في مجلد المشروع
cd parking-system-web

# 2. ثبّت المكتبات
npm install

# 3. شغّل الخادم
npm run dev

# 4. افتح المتصفح
# http://localhost:3000
```

**هذا كل شيء! 🎉**

---

## الخطوة التالية

بعد التشغيل الناجح:

1. **اختبر الواجهة**: جرّب الأزرار والميزات
2. **وصّل ESP32**: اتبع تعليمات `ESP32_INTEGRATION_GUIDE.md`
3. **راقب البيانات**: شوف البيانات تتحدّث في الوقت الفعلي

---

## أسئلة شائعة

**س: هل أحتاج لـ Git؟**
ج: لا! المشروع موجود عندك بالفعل.

**س: هل أحتاج لـ Database؟**
ج: لا! البيانات تُخزّن في الذاكرة فقط.

**س: البيانات تضيع عند الإيقاف؟**
ج: نعم، هذا طبيعي للتطوير. إذا أردت حفظ البيانات، أضف Database لاحقًا.

**س: كم سرعة الاتصال؟**
ج: فوري تقريبًا! WebSocket يعطي تحديث حقيقي.

---

**استمتع بالتطوير! 🚀**
