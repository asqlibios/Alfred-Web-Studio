# Alfred Web Studio

مستودع خاص لمصدر المشاريع والاستضافة والبحث وذاكرة العمل. ابدأ من [HANDOFF.md](HANDOFF.md) و[PROJECT-STATE.md](PROJECT-STATE.md).

```sh
git clone https://github.com/asqlibios/Alfred-Web-Studio.git
cd Alfred-Web-Studio
npx --yes http-server@14.1.1 . -a 127.0.0.1 -p 8765 -c-1 --no-dotfiles
```

افتح في Edge `http://127.0.0.1:8765/projects/next-vision/` أو `http://127.0.0.1:8765/projects/pro-stand-studio/`. أعد الأصول المقيدة قبل معاينة أعمال الاحتراف كاملة وفق [دليل الاستعادة](ASSET-RESTORE.md). الحزم المترجمة متوفرة. يستلزم اختبار التمرير عبر الفيلم خادمًا يدعم طلبات HTTP Range مثل الأمر أعلاه.

| المسار | المحتوى |
|---|---|
| master-template | القالب المشترك والبراندات التجريبية وأدوات النشر والحماية والمراقبة |
| projects | مصدر Next Vision وأعمال الاحتراف، ومصدر المكونات والمحرك والحركات والتراخيص |
| research | موجز Next Vision وخطته، مراجعة Sevent لأعمال الاحتراف وخطة بحث فن الخشب |
| tests وreports | اختبارات المتصفح والاستضافة وتقارير الإصدار والأداء |
| releases وshowcase | إصدارات Next Vision المعتمدة والفيلم وملفات المونتاج |

## إنشاء موقع من القالب

انسخ مجلدًا من `master-template/brands` باسم العلامة الجديدة وعدّل `brand.json`. استخدم `projects` أو `catalog` واضبط الأقسام وحقول التسعير حسب نشاط العميل.

```sh
cd master-template
python build.py next-vision atlas-demo
python -m http.server 8766 --bind 127.0.0.1 --directory dist
```

يعمل البناء على Python 3.11 أو أحدث. ثبّت Pillow قبل التحضير للنشر، وPlaywright عند تشغيل اختبار المتصفح. لتجديد الحزم بعد تعديل مصدر المكونات استخدم Node و`npm ci` داخل مجلد `source`، ثم أوامر البناء المحددة في README الخاص بالمشروع.

من جذر المستودع شغّل `python tests/test-master.py` بعد توليد العلامتين. بعد استعادة أصول أعمال الاحتراف وتشغيل الخادم المحلي استخدم `python tests/pro-final-check.py http://127.0.0.1:8765/projects/pro-stand-studio/`. يتطلب الاختباران Microsoft Edge مثبتًا. راجع [دليل النشر](master-template/deployment/README.md) قبل استخدام Wrangler على أي جهاز. النشر يتطلب اعتمادًا صريحًا.
