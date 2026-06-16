# دليل تشغيل مشروع نظام إدارة المواقف محليًا

## المتطلبات الأساسية

قبل البدء، تأكد من تثبيت البرامج التالية على جهازك:

### 1. Node.js و npm
- **تحميل Node.js**: https://nodejs.org/
- **اختر الإصدار LTS** (الإصدار الثابت)
- **تحقق من التثبيت**:
```bash
node --version
npm --version
```

### 2. Git
- **تحميل Git**: https://git-scm.com/
- **تحقق من التثبيت**:
```bash
git --version
```

### 3. MySQL (قاعدة البيانات)
- **تحميل MySQL**: https://dev.mysql.com/downloads/mysql/
- أو استخدم **Docker** (أسهل):
```bash
docker run --name parking-db -e MYSQL_ROOT_PASSWORD=root -e MYSQL_DATABASE=parking -p 3306:3306 -d mysql:8
```

## خطوات التثبيت والتشغيل

### الخطوة 1: استنساخ المشروع
```bash
git clone <رابط المستودع>
cd parking-system-web
```

### الخطوة 2: تثبيت المكتبات
```bash
npm install
# أو إذا كنت تستخدم pnpm
pnpm install
```

### الخطوة 3: إعداد متغيرات البيئة
أنشئ ملف `.env.local` في جذر المشروع وأضف البيانات التالية:

```env
# قاعدة البيانات
DATABASE_URL="mysql://root:root@localhost:3306/parking"

# المفاتيح الأمنية
JWT_SECRET="your-secret-key-change-this"

# OAuth (اختياري للتطوير المحلي)
VITE_APP_ID="your-app-id"
OAUTH_SERVER_URL="https://api.manus.im"
VITE_OAUTH_PORTAL_URL="https://portal.manus.im"

# المالك
OWNER_NAME="Your Name"
OWNER_OPEN_ID="your-open-id"

# التحليلات (اختياري)
VITE_ANALYTICS_ENDPOINT="http://localhost:3000"
VITE_ANALYTICS_WEBSITE_ID="parking-system"

# عنوان التطبيق
VITE_APP_TITLE="Smart Parking System"
VITE_APP_LOGO="/logo.png"
```

### الخطوة 4: إعداد قاعدة البيانات
```bash
# إنشء الجداول والترحيلات
pnpm db:push
```

### الخطوة 5: تشغيل المشروع
```bash
# تشغيل خادم التطوير
pnpm dev
```

سيظهر لك رسالة مثل:
```
Server running on http://localhost:3000/
```

افتح المتصفح واذهب إلى: **http://localhost:3000**

## الأوامر المهمة

### تشغيل الخادم
```bash
pnpm dev
```

### تشغيل الاختبارات
```bash
pnpm test
```

### بناء المشروع للإنتاج
```bash
pnpm build
```

### تشغيل الإصدار الإنتاجي
```bash
pnpm start
```

### فحص أخطاء TypeScript
```bash
pnpm check
```

### تنسيق الكود
```bash
pnpm format
```

## استكشاف الأخطاء

### المشكلة: "Cannot find module"
**الحل**: أعد تثبيت المكتبات
```bash
rm -rf node_modules
pnpm install
```

### المشكلة: خطأ في قاعدة البيانات
**الحل**: تأكد من:
1. تشغيل MySQL على المنفذ 3306
2. بيانات الاتصال صحيحة في `.env.local`
3. تشغيل `pnpm db:push`

### المشكلة: الميناء 3000 مستخدم
**الحل**: غير الميناء
```bash
PORT=3001 pnpm dev
```

### المشكلة: WebSocket لا يتصل
**الحل**: تأكد من:
1. الخادم يعمل بشكل صحيح
2. لا توجد جدران حماية تحجب الاتصال
3. استخدم `http://localhost` بدلاً من عنوان IP

## هيكل المشروع

```
parking-system-web/
├── client/                 # واجهة المستخدم (React)
│   ├── src/
│   │   ├── pages/         # صفحات التطبيق
│   │   ├── components/    # مكونات React
│   │   ├── hooks/         # خطافات مخصصة
│   │   └── App.tsx        # التطبيق الرئيسي
│   └── index.html
├── server/                 # الخادم (Express + tRPC)
│   ├── routers.ts         # نقاط نهاية API
│   ├── db.ts              # استعلامات قاعدة البيانات
│   └── websocket.ts       # اتصالات WebSocket
├── drizzle/               # قاعدة البيانات
│   └── schema.ts          # تعريف الجداول
├── package.json           # المكتبات والأوامر
├── vite.config.ts         # إعدادات Vite
└── .env.local             # متغيرات البيئة (لا تشارك)
```

## الميزات الرئيسية

✅ **لوحة تحكم في الوقت الفعلي**: عرض حالة المواقف بشكل حي
✅ **5 أزرار تحكم**: التحكم بالبوابة والحواجز
✅ **اتصال WebSocket**: تحديث البيانات الفورية من ESP32
✅ **مؤشر الحالة**: عرض حالة الاتصال
✅ **تصميم أنيق**: واجهة مستخدم احترافية بالألوان الداكنة

## الخطوة التالية: توصيل ESP32

بعد تشغيل المشروع محليًا، يمكنك توصيل ESP32:

1. اقرأ ملف `ESP32_INTEGRATION_GUIDE.md`
2. حمّل الكود من `ESP32_FIRMWARE.ino`
3. اتبع خطوات التوصيل والتكوين

## الدعم والمساعدة

إذا واجهت أي مشاكل:

1. تحقق من رسائل الخطأ في الكونسول
2. اقرأ ملفات التوثيق في المشروع
3. تأكد من تثبيت جميع المتطلبات
4. جرب حذف `node_modules` وإعادة التثبيت

## نصائح مفيدة

- **استخدم VS Code**: محرر كود ممتاز مع دعم React و TypeScript
- **ثبت الإضافات**: 
  - ES7+ React/Redux/React-Native snippets
  - Prettier - Code formatter
  - Thunder Client (لاختبار API)
- **استخدم المتصفح DevTools**: لتصحيح أخطاء JavaScript
- **راقب سجل الخادم**: ستجد رسائل مهمة هناك

استمتع بتطوير نظام إدارة المواقف! 🚀
