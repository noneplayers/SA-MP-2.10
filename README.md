# Horizon RP — SA-MP 2.10 Android · Los Santos Next Generation

عميل Android لـ **SA-MP 2.10 / GTA San Andreas** مخصص للانشر لعبة **Horizon RP — Los Santos Next Generation**.

اللانشر مهيأ بالكامل بهوية Horizon RP: الاسم، الشعار (أبراج زجاجية على شكل H عند الغروب)، الأيقونة (أفق لوس سانتوس وقت الغروب — مطابقة لخلفية اللانشر)، والخادم الافتراضي `142.132.203.47:21299`، وقناة تحديث ملفات اللعبة `samp-mobile.shop`.

## الخريطة — Horizon RP World (`horizon-map/`)

الخريطة موجودة الآن داخل المستودع كحزمة خادم جاهزة للتركيب:

- **976 أوبجكت ديناميكي** (`CreateDynamicObject` + streamer plugin) موزعة على **18 حي**: Downtown, Vinewood, Vespucci, Richman, Rockford, La Mesa, LSIA, Port, Sandy Shores, Mount Chiliad + المناطق الحصرية: Horizon Island (بجسر وجزر صناعية), Horizon Financial District, Horizon Arena, Horizon Motorplex, Horizon Resort, Horizon Metro, Horizon Tech Park, Horizon Wildlands.
- المرجع البصري هو **Los Santos من GTA V** (أبراج حديثة، ساحل، ميناء، مطار، جبال) — بدون نسخ تخطيط أحياء San Andreas، وبدون استيراد أصول GTA V (غير متوافقة مع محرك San Andreas أصلًا).
- كل الـ Model IDs المستخدمة **موثقة** من قاعدة Prineside وقائمة SA-MP Wiki — لا IDs مخترعة.
- الملفات: `horizon-map/gamemode/horizon_map.inc` + `horizon_zones.inc` (مولّدة)، قالب مود `horizon_rp.pwn`، إعدادات خادم `server.cfg.example`، ومانيفست `map_manifest.json` (أحياء + نقاط ظهور).
- إعادة توليد الخريطة: `python3 horizon-map/tools/build_horizon_map.py`
- التوثيق الكامل: [تخطيط العالم](horizon-map/docs/MAP_LAYOUT.md) · [خط إنتاج DFF/TXD للمرحلة الثانية](horizon-map/docs/BUILD_DFF_TXD.md) · [أماكن أنظمة RP](horizon-map/docs/RP_LOCATIONS.md) · [مرجع الـ IDs](horizon-map/docs/OBJECT_IDS.md)

> ملاحظة هندسية مهمة: خريطة GTA V الأصلية لا يمكن نسخها إلى عميل San Andreas. الطريق الصحيح هو ما تم بناؤه هنا — عالم Horizon مبني بأوبجكتات متوافقة تعمل اليوم على أي خادم SA-MP/open.mp مع عميل هذا المستودع، ثم حزمة DFF/TXD مخصصة (تضاريس جزيرة حقيقية وأبراج أصلية) كمرحلة ثانية موثقة في `BUILD_DFF_TXD.md`.

## ما تم إصلاحه وتحسينه في اللانشر

- هوية Horizon RP كاملة: اسم التطبيق `Horizon RP`، الإصدار `2.1.0-horizon` (versionCode 2100)، شعار وأيقونة وأيقونة تكيفية جديدة متناسقة مع خلفية لوس سانتوس الحالية في اللانشر.
- كلاس إعدادات مركزي واحد `HorizonConfig` (اسم الخادم، IP:Port الافتراضي، قناة التحديث، روابط المجتمع) — لا روابط مكتوبة يدويًا في الشاشات.
- الخادم الافتراضي يظهر باسم **Horizon RP** في قائمة المفضلة، ورسائل التحديث محدثة، وإزالة رسالة بيع إضافة السيرفر القديمة.
- توقيع محلي عبر متغيرات بيئة (`HORIZON_KEYSTORE_PASSWORD`...) مع مفتاح تطوير محلي خارج المستودع (`../keys/new.jks`) — لا مفاتيح حقيقية في GitHub.
- دعم ARM32 وARM64.

## المتطلبات

- جهاز Android بإصدار يدعم `minSdk 26`.
- معالج ARM32 أو ARM64.
- نسخة قانونية ومتوافقة من ملفات GTA San Andreas (تُنزّل عبر قناة التحديث).
- اتصال إنترنت عند تنزيل تحديثات العميل أو ملفات اللعبة.

## البناء

افتح المشروع في Android Studio أو نفّذ:

```bash
bash ./gradlew assembleDebug
```

لإنشاء نسخة Release، استخدم توقيعك المحلي عبر Android Studio أو متغيرات البيئة. لا تضع ملفات `.jks` أو كلمات المرور في GitHub.

## الترخيص والتنبيه

هذا المشروع لأغراض تعليمية وبحثية. Grand Theft Auto وGrand Theft Auto: San Andreas وSA-MP علامات مملوكة لأصحابها. المشروع غير تابع أو معتمد من Rockstar Games أو Take-Two Interactive أو فريق SA-MP الأصلي.
