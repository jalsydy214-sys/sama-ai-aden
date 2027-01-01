# دليل بناء وتشغيل «سما AI» على جميع المنصات (Web + Android + iOS + Windows + macOS + Linux)

يعتمد تطبيق **«سما AI»** (مساعد **مدارس سماء عدن الأهلية النموذجية**) على **قاعدة كود موحّدة (Single Codebase)** تعمل أوفلاين بنسبة 100% وتدعم النشر على **الويب، أندرويد، آيفون، ويندوز، ماك، ولينكس**.

---

## 1. المتطلبات الأساسية
- **Node.js 18+** (لبناء الويب وCapacitor وElectron).
- **تثبيت الحزم مرة واحدة:**
```bash
npm install
```

---

## 2. نسخة الويب وتطبيق PWA أوفلاين
تعمل مباشرة عبر المتصفح على الحاسوب والجوال وتُخزَّن محلياً بواسطة `sw.js` (`Cache-First`):

```bash
# التشغيل التطويري المحلي
npm run dev

# بناء نسخة الإنتاج المتوافقة مع المتصفحات القديمة (Vite Legacy)
npm run build:web
```
- **الاستضافة السريعة الحالية (Cloudflare Pages):** https://sama-ai-aden.pages.dev
- **الاستضافة الاحتياطية (GitHub Pages):** https://jalsydy214-sys.github.io/sama-ai-aden/

---

## 3. تطبيق الجوال الأصلي (Android & iOS عبر Capacitor)

### أ) بناء نسخة أندرويد (APK / AAB)
```bash
# 1. تهيئة منصة أندرويد (مرة واحدة)
npm run cap:add:android

# 2. مزامنة الكود والإضافات الأصلية (StatusBar, Keyboard, Haptics, Share, Filesystem, App)
npm run sync:mobile

# 3. فتح المشروع في Android Studio
npm run cap:open:android
```
داخل **Android Studio**:
- لاستخراج **APK** مباشر للتثبيت: `Build → Build Bundle(s) / APK(s) → Build APK(s)`.
- للنشر على **Google Play**: `Build → Generate Signed App Bundle / APK → Android App Bundle (AAB)`.
- كما يتوفر **رابط APK مبني تلقائياً عبر GitHub Actions**:
  https://github.com/jalsydy214-sys/sama-ai-aden/releases/latest/download/Sama-AI-Aden.apk

### ب) بناء نسخة آيفون وآيباد (iOS `.ipa`) — على جهاز macOS
```bash
# 1. تهيئة منصة iOS (مرة واحدة)
npm run cap:add:ios

# 2. مزامنة الملفات والإضافات
npm run sync:mobile

# 3. فتح المشروع في Xcode
npm run cap:open:ios
```
داخل **Xcode**: حدّد فريق التوقيع (**Signing & Capabilities**)، ثم شغّل على جهاز iPhone متصل أو اختر `Product → Archive` للتصدير إلى TestFlight / App Store.
*(للتثبيت الفوري على iOS دون Xcode: افتح رابط الويب في **Safari** ← زر **المشاركة** ← **إضافة إلى الشاشة الرئيسية**).*

---

## 4. برنامج سطح المكتب الأصلي (Windows / macOS / Linux عبر Electron)

يحتوي مجلد `electron/` على عملية رئيسية آمنة (`contextIsolation: true`) مع شريط قوائم عربي، وحفظ أبعاد النافذة، وحفظ الملفات مباشرة للقرص، واختصارات لوحة المفاتيح (`Ctrl/Cmd + N` محادثة جديدة، `Ctrl/Cmd + K` بحث سريع، `Enter` إرسال، و`Shift + Enter` سطر جديد)، والسحب والإفلات (`Drag & Drop`).

```bash
# تشغيل برنامج سطح المكتب للتجربة الفورية
npm run desktop:dev

# بناء نسخة Windows: مثبّت NSIS (.exe) + نسخة محمولة Portable (.exe) لـ x64 و ia32
npm run build:win

# بناء نسخة macOS: ملف .dmg معماري مزدوج Universal (Intel + Apple Silicon)
npm run build:mac

# بناء نسخة Linux: ملف AppImage و .deb
npm run build:linux
```

تُحفظ جميع ملفات التثبيت الناتجة داخل المجلد **`dist-desktop/`**.

---

## 5. النسخ الاحتياطي ونقل البيانات بين جميع المنصات
من قسم **الإعدادات ← النسخ الاحتياطي ونقل البيانات**:
- اضغط **«تصدير نسخة احتياطية (JSON)»** لحفظ محادثاتك ومكتبتك المحلية (`IndexedDB`) وإعداداتك.
- على أي جهاز آخر (أندرويد، آيفون، ويندوز، ماك، أو ويب) اضغط **«استعادة نسخة (JSON)»** لتعود كل بياناتك فوراً.
