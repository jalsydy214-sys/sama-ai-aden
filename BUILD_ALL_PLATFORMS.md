# دليل البناء والتحديث السلس لجميع المنصات — «سما AI»
**مدارس سماء عدن الأهلية النموذجية · المنهج اليمني (عدن)**

تم تهيئة مشروع **«سما AI»** ليعمل من كود موحّد على **الويب وPWA**، و**أندرويد (APK/AAB)**، و**آيفون (IPA)**، و**الكمبيوتر (Windows / macOS / Linux)** مع دعم كامل لـ **التحديث المباشر فوق النسخة القديمة دون حذف التطبيق أو فقدان بيانات المعلم** (المحادثات، المهارات، والإعدادات).

---

## 1. أمر ترقية الإصدار الموحّد (قبل كل إصدار جديد)
نفّذ هذا الأمر الواحد لرفع رقم الإصدار تلقائياً وتوحيده في كل المنصات (`package.json`، `versionCode`/`versionName` في أندرويد، `Info.plist` وXcode في iOS، `electron-builder`، و`CACHE_VERSION` في Service Worker):

```bash
npm run bump:version          # ترقية فرعية (3.0.0 -> 3.0.1، وزيادة versionCode بمقدار 1)
npm run bump:version -- minor # ترقية متوسطة (3.0.0 -> 3.1.0)
npm run bump:version -- major # ترقية رئيسية (3.0.0 -> 4.0.0)
```

---

## 2. تحديث أندرويد فوق النسخة القديمة دون حذف (Android APK / AAB)

لضمان تثبيت أي ملف `APK` جديد مباشرة فوق النسخة المثبّتة على جوال المعلم دون رسالة **«التطبيق غير مثبّت / تعارض الحزمة»** ودون فقدان المحادثات:
1. **معرّف الحزمة مقفول دائماً:** `applicationId "com.samaaden.samaai"` في `android/app/build.gradle` و`capacitor.config.json`.
2. **زيادة `versionCode` تلقائياً** في كل إصدار عبر `npm run bump:version` (وفي GitHub Actions عبر `github.run_number`).
3. **توقيع رقمي دائم وموحّد (`sama-release.jks`):**

### خطوة لمرة واحدة فقط — إنشاء مفتاح التوقيع الدائم (`sama-release.jks`)
```bash
keytool -genkeypair -v \
  -keystore android/sama-release.jks \
  -keyalg RSA -keysize 2048 -validity 10000 \
  -alias sama-aden-release
```
1. احتفظ بنسخة آمنة من `android/sama-release.jks` ولا ترفعه أبداً إلى Git (مضاف مسبقاً إلى `.gitignore`).
2. انسخ `android/keystore.properties.example` إلى `android/keystore.properties` وضع كلمة المرور واسم المفتاح (`sama-aden-release`).
3. **(اختياري للتوقيع التلقائي في GitHub Actions):** أضف في **Repository Settings → Secrets → Actions**:
   - `SAMA_KEYSTORE_BASE64`: ناتج تحويل `sama-release.jks` إلى Base64.
   - `SAMA_KEYSTORE_PASSWORD`، `SAMA_KEY_ALIAS` (`sama-aden-release`)، `SAMA_KEY_PASSWORD`.
4. لبناء النسخة الموقّعة محلياً:
```bash
npm run build:web
npm run sync:mobile
gradle -p android assembleRelease
```

---

## 3. تحديث آيفون وآيباد (iOS via Capacitor + Xcode)
- معرّف الحزمة مقفول دائماً: `PRODUCT_BUNDLE_IDENTIFIER = com.samaaden.samaai`.
- يتم تحديث `CFBundleShortVersionString` و`CFBundleVersion` تلقائياً عند تشغيل `npm run bump:version`.
```bash
npm run cap:add:ios      # لمرة واحدة على macOS
npm run sync:mobile
npm run cap:open:ios     # ثم Archive ورفع النسخة في Xcode
```
- **التثبيت الفوري بدون متجر (iOS PWA):** افتح `https://sama-ai-aden.pages.dev/` في Safari ← اضغط **مشاركة** ← **إضافة إلى الشاشة الرئيسية**.

---

## 4. تحديث برنامج الكمبيوتر فوق النسخة القديمة (Windows / macOS / Linux — Electron)
- معرّف التطبيق مقفول: `build.appId = "com.samaaden.samaai"` و`productName = "Sama AI"`.
- في **Windows NSIS**: تم تثبيت `guid: "8f3c6a92-4b1e-4d58-9c71-2a6e94d5b301"` وتفعيل `oneClick: true` و`perMachine: false` و`deleteAppDataOnUninstall: false`، بحيث عند تشغيل أي مثبّت `.exe` جديد يتم **التحديث المباشر فوق النسخة القديمة** دون طلب إلغاء التثبيت ودون مسح مجلد `userData` (`SamaAI`) الذي يحفظ المحادثات والمهارات.
```bash
npm run desktop:dev   # تشغيل للتطوير
npm run build:win     # مثبّت NSIS (.exe) + نسخة محمولة Portable (.exe)
npm run build:mac     # نسخة macOS Universal (.dmg)
npm run build:linux   # AppImage + .deb
```

---

## 5. تحديث الويب وPWA فورياً وحماية البيانات (Zero-Uninstall)
- يستخدم `app/sw.js` متغيّر `CACHE_VERSION` مع `skipWaiting()` و`clients.claim()` لحذف الكاش القديم للأصول الثابتة فقط **دون المساس إطلاقاً بـ `IndexedDB` أو `localStorage`**.
- عند توفر تحديث جديد يظهر للمعلم إشعار أنيق غير مزعج: **«يتوفر تحديث جديد لـ سما AI — [تحديث الآن]»** لتفعيل النسخة الجديدة بضغطة واحدة.
- يتحقق `SamaDB.ensureSchemaMigrated()` عند كل تشغيل من `DATA_SCHEMA_VERSION` لترحيل المحادثات القديمة و`activeArtifact` و«مهارات سما» بأمان تام دون فقدان أي بيانات.
