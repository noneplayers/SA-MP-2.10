# Horizon RP — خريطة Los Santos Next Generation

هذا المستودع هو **عميل Android لـ GTA San Andreas / SA-MP** (اللانشر)، وخريطة Horizon RP موجودة داخله كحزمة خادم في مجلد [`horizon-map/`](../horizon-map/).

## ما تم تجهيزه

- **اللانشر بهوية Horizon RP كاملة**: اسم التطبيق، الشعار والأيقونة والأيقونة التكيفية (مصممة لتطابق خلفية لوس سانتوس الحالية في اللانشر)، الخادم الافتراضي `142.132.203.47:21299` باسم Horizon RP، وكل الروابط مركزة في `HorizonConfig.java`.
- **خريطة عالم كاملة على الخادم** (`horizon-map/gamemode/horizon_map.inc`): 976 أوبجكت ديناميكي على 18 حي — Downtown, Vinewood, Vespucci, Richman, Rockford, La Mesa, LSIA, Port, Sandy Shores, Mount Chiliad، والمناطق الحصرية Horizon Island / Financial District / Arena / Motorplex / Resort / Metro / Tech Park / Wildlands.
- مناطق تفاعلية بأسماء الأحياء (`horizon_zones.inc`) تظهر للاعب عند دخول كل حي، وقالب مود جاهز (`horizon_rp.pwn`) وإعدادات خادم نموذجية (`server.cfg.example`).

## صور الخريطة

صور مطابقة 1:1 لبيانات الخريطة الحقيقية في [`horizon-map/images/`](../horizon-map/images/) — خريطة العالم العامة مرقمة، فهرس الأحياء، خرائط تكبير لكل حي رئيسي، مقطع ارتفاعات، وخريطة كثافة. مولّدة من `horizon_map.inc` مباشرة عبر `horizon-map/tools/render_map_images.py`.

## ملاحظة مهمة حول GTA V Los Santos

خريطة **GTA V Los Santos الأصلية** ليست خريطة SA-MP جاهزة ولا يمكن نسخها إلى عميل San Andreas (محرك وصيغ ملفات مختلفة تمامًا). لذلك بُني عالم Horizon RP بالطريقة الصحيحة تقنيًا:

1. **المرحلة الحالية (تعمل اليوم):** عالم Horizon مبني بأوبجكتات GTA SA/SA-MP موثقة عبر الـ streamer — المرجع البصري GTA V Los Santos، والتنفيذ متوافق 100% مع عميل هذا المستودع وأي خادم SA-MP/open.mp.
2. **المرحلة الثانية (موثقة):** حزمة DFF/TXD/COL/IDE/IPL مخصصة لتضاريس حقيقية (جزيرة Horizon، أبراج زجاجية أصلية، جسر) — خط الإنتاج الكامل في [`horizon-map/docs/BUILD_DFF_TXD.md`](../horizon-map/docs/BUILD_DFF_TXD.md).

التفاصيل الكاملة (إحداثيات الأحياء، الشبكة، الميزانية، قائمة الاختبار): [`horizon-map/docs/MAP_LAYOUT.md`](../horizon-map/docs/MAP_LAYOUT.md)

لن يقوم اللانشر بتنزيل خريطة مجهولة أو استبدال ملفات اللعبة بصمت؛ أي حزمة خرائط مخصصة (مرحلة ثانية) يجب أن تمر عبر ملف تحديث موثوق يملكه صاحب الخادم.
