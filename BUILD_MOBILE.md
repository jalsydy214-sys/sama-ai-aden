# دليل بناء ونشر تطبيق «سما AI» للجوال (Android & iOS + PWA)

تطبيق **«سما AI»** (مساعد **مدارس سماء عدن الأهلية النموذجية**) مبني ببنية هجينة حديثة تجمع بين **PWA أوفلاين 100%** و**Capacitor 6** للعمل كتطبيق أصلي على أوسع نطاق من أجهزة **Android (6.0+)** و**iOS (12+)**.

---

## 1. النشر الفوري كتطبيق ويب تقدمي (PWA) — يعمل على Android وiOS دون متاجر
التطبيق منشور وجاهز للعمل فوراً ودون إنترنت (باستراتيجية `Cache-First` في `sw.js`):
- **رابط Cloudflare Pages السريع:** https://sama-ai-aden.pages.dev
- **رابط GitHub Pages المتزامن:** https://jalsydy214-sys.github.io/sama-ai-aden/

### التثبيت على iPhone / iPad (iOS Safari)
1. افتح رابط التطبيق في متصفح **Safari**.
2. اضغط على زر **المشاركة (Share)** في شريط Safari السفلي.
3. اختر **«إضافة إلى الشاشة الرئيسية» (Add to Home Screen)** ثم **إضافة**.

### التثبيت على Android (Chrome)
- اضغط زر **«تثبيت فوري كتطبيق»** عند ظهوره في نافذة التطبيق أو من قائمة Chrome (**تثبيت التطبيق**).

---

## 2. بناء تطبيق Android أصلي (APK / AAB) عبر Capacitor وAndroid Studio

### المتطلبات
- **Node.js 18+**
- **JDK 17** و**Android Studio**

### الخطوات
```bash
# 1. تثبيت حزم Capacitor وVite Legacy
npm install

# 2. (اختياري) بناء نسخة متوافقة مع الأجهزة القديمة عبر Vite Legacy
npm run build

# 3. تهيئة مشروع Android (مرة واحدة) ومزامنة الملفات والإضافات الأصلية
npx cap add android
npx cap sync android

# 4. فتح المشروع داخل Android Studio لاستخراج APK أو AAB
npx cap open android
```

داخل **Android Studio**:
- لاستخراج ملف تثبيت مباشر **APK**: اختر `Build → Build Bundle(s) / APK(s) → Build APK(s)`.
- للنشر على متجر **Google Play**: اختر `Build → Generate Signed App Bundle / APK → Android App Bundle (AAB)`.

> **البناء التلقائي السحابي:** يحتوي المستودع على مسار `.github/workflows/build-apk.yml` يبني ملف **`Sama-AI-Aden.apk`** تلقائياً عند كل تحديث ويرفعه إلى صفحة **GitHub Releases**:
> https://github.com/jalsydy214-sys/sama-ai-aden/releases/latest/download/Sama-AI-Aden.apk

---

## 3. بناء تطبيق iOS أصلي (.ipa) عبر Capacitor وXcode

### المتطلبات
- جهاز **macOS** مع **Xcode 15+** و**CocoaPods** (`sudo gem install cocoapods`)
- حساب **Apple Developer** للنشر على App Store أو TestFlight.

### الخطوات
```bash
# 1. تثبيت الحزم
npm install

# 2. إضافة منصة iOS ومزامنة الأصول والإضافات (StatusBar, Keyboard, Haptics, Share, Filesystem)
npx cap add ios
npx cap sync ios

# 3. فتح المشروع في Xcode
npx cap open ios
```

داخل **Xcode**:
1. اختر هدف المشروع **App → Signing & Capabilities** وحدّد فريق التطوير (**Team**) ومعرّف الحزمة `com.samaaden.samaai`.
2. أضف أذونات الميكروفون وحفظ الملفات في `Info.plist` (`NSMicrophoneUsageDescription`, `NSSpeechRecognitionUsageDescription`) إذا رغبت باستخدام الإدخال الصوتي الأصلي.
3. لتجربة التطبيق على iPhone متصل بالكابل اضغط **Run (⌘R)**، وللنشر على TestFlight / App Store اختر `Product → Archive`.

---

## 4. الإضافات الأصلية المدمجة في المشروع
- `@capacitor/status-bar`: تلوين شريط الحالة تلقائياً مع الوضع النهاري (`#F9F8F5`) والليلي (`#0B0E14`).
- `@capacitor/keyboard`: ضبط ارتفاع الشاشة تلقائياً مع `visualViewport` لمنع تغطية صندوق الكتابة.
- `@capacitor/haptics`: استجابة لمسية خفيفة عند الضغط على الأزرار وإرسال الرسائل.
- `@capacitor/share` و`@capacitor/filesystem`: حفظ ومشاركة الدروس وملفات Word وPowerPoint مباشرة عبر واتساب وتيليجرام أو ذاكرة الجهاز.
- `@capacitor/app`: معالجة زر الرجوع الفيزيائي في Android لإغلاق القوائم والعودة بين التبويبات بسلاسة.
