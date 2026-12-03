# سمدان · المصادر والكمبوننت

## الهوية والمعرض

- شعار سمدان مُقتص محليًا من [صورة منشورة في حراج](https://postcdn.haraj.com.sa/userfiles30/2026-11-16/1254x1254-1_-1wHJGIF3T2UO6n.jpg-700.webp). يظهر في الصورة الاسم باللغتين ومعرّف الشبكات والهاتف التجاري. أخذت المعاينة اسم العلامة وشعارها المنشور، واعتمدت الكحلي والعاجي والرملي من التوجيه البصري للمشروع.
- [إعلان البورسلان والكوارتز](https://haraj.com.sa/11192785155/) و[إعلان تصنيع الأسطح](https://haraj.com.sa/11187957397/) يدعمان نشاط المصنع والنطاق الجغرافي. يستند المعرض إلى الصور المنشورة ويربط بها كمرجع، دون إسناد مشروع أو عنوان خاص للمصنع.
- صور [جزيرة بامتداد جانبي](https://postcdn.haraj.com.sa/userfiles30/2026-11-16/1024x768-1_-KHzrEPuys7eLcG.jpg-700.webp)، [جزيرة فاتحة](https://postcdn.haraj.com.sa/userfiles30/2026-11-16/768x1024-1_-8hXUKZY4anZtUk.jpg-700.webp)، [ركن القهوة](https://postcdn.haraj.com.sa/userfiles30/2026-11-16/592x1024-1_-cjJpo8aAFo4sjQ.jpg-700.webp)، [المغسلة المتاحة](https://postcdn.haraj.com.sa/userfiles30/2026-11-16/1254x1254-1_-1wHJGIF3T2UO6n.jpg-700.webp)، [السطح والديكور](https://postcdn.haraj.com.sa/userfiles30/2026-11-16/1024x1024-1_-9bTO069HPooYfo.jpg-700.webp)، [المطبخ الإضافي](https://postcdn.haraj.com.sa/userfiles30/2026-11-16/768x1024-1_-nTbHrTOCMF7X5S.jpg-700.webp) و[الجزيرة الإضافية](https://postcdn.haraj.com.sa/userfiles30/2026-11-16/819x1024-1_-0fTf4rxBwkygNt.jpg-700.webp).
- رابط صورة المغسلة البديل في المرفق أعاد HTTP 403. استُخدمت صورة الإعلان المتاحة التي تحمل الشعار وتُظهر المغسلة نفسها كفئة. لا يدّعي العرض تطابق اللقطتين. لم تُرفع صور الإعلان أو مشتقاتها إلى Higgsfield.
- عينات الخامات الست توليد إجرائي محلي من `prepare-textures.py`. لا تُنسب إلى كتالوج المصنع.

## المكوّنات والتراخيص

| المكوّن | المصدر والترخيص | استعماله |
|---|---|---|
| Three.js 0.187.0 وOrbitControls | [التوثيق والمصدر](https://threejs.org/docs/)، MIT | مشهد القالب المعدّل، دوران، تكبير، عينات نسيج فعلية، هندسة الحواف والفتحات |
| GSAP 3.15.1 وScrollTrigger | [الوثائق](https://gsap.com/docs/v3/Plugins/ScrollTrigger/)، ترخيص GSAP المرفق في مكتبة القالب | ربط حركة التمرير باللقطات والتصور الثلاثي الأبعاد |
| Embla 8.6.0 | [النسخة المستعملة](https://www.embla-carousel.com/docs/v8/get-started/module)، MIT | مكوّن فعلي من اعتمادات القالب. معرض قابل للسحب وتحكم RTL وأزرار متاحة للوحة المفاتيح |
| Magic UI Lens | [السورس المثبت](https://github.com/magicuidesign/magicui/blob/45d8bc20d20e4edd6fc24346a3367fdeb6af5765/apps/www/registry/magicui/lens.tsx)، MIT | استيراد التقنية وتكييف المكوّن إلى JavaScript في مكتبة القالب. العدسة تدعم المؤشر واللمس والأسهم وEscape |
| IBM Plex Sans Arabic وSpace Grotesk | خطوط القالب المحلية وتراخيص SIL OFL المرفقة | العربية والاسم اللاتيني |
| نموذج السطح ومشهد الحجر | سورس المشروع في Master Template | حساب المساحات والفتحات وتوحيد شكل السطح بين المخطط والمجسم |

رُوجعت معاينات [21st.dev](https://21st.dev/community/components)، [React Bits Spotlight](https://reactbits.dev/components/spotlight-card)، [Aceternity Compare](https://ui.aceternity.com/components/compare)، [Magic UI Lens](https://magicui.design/docs/components/lens)، [Motion Primitives Text Effect](https://motion-primitives.com/docs/text-effect)، و[Codrops Thumbnail Flow](https://tympanus.net/codrops/2026/06/04/creating-a-thumbnail-flow-animation-with-gsap-motionpath/). تعرض المقارنة العينات متجاورة ليمكن قراءة اللون والنقشة لكل عينة. نُفذ كشف الخامة محليًا بـWeb Animations. استُخدمت عدسة Magic UI المكيفة في المكتبة وEmbla من القالب في المعرض.
