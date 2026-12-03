# مكوّنات تجربة الاستوديو

تربط الصفحة بين الرسم المعماري والدراسة المكتملة وطلب الخدمة. تساعد أوراق الملف الزائر على فتح دراسة بعينها، بينما يتيح الفهرس أسفل المعرض التنقل بين الصور الكبيرة دون مغادرة الصفحة. جميع ملفات التشغيل والصور والخطوط محلية.

| الموضع | ما استُخدم في التنفيذ | التخصيص |
|---|---|---|
| ملف الدراسات في المقدمة | [React Bits Folder](https://reactbits.dev/components/folder)، بتكييف [النسخة المعيّنة ذات الأوراق الثلاث](https://github.com/DavidHDev/react-bits/blob/55f3b4106b1249a4d3ffe020b1e29da667b64eba/src/content/Components/Folder/Folder.jsx) و[حركة الغلاف والأوراق](https://github.com/DavidHDev/react-bits/blob/55f3b4106b1249a4d3ffe020b1e29da667b64eba/src/content/Components/Folder/Folder.css) | حُوّلت الأوراق إلى روابط فعلية للدراسات. استُخدم غلاف بلون الورق المقوى وختم الاستوديو ومخطط الرواق من Higgsfield وصورتان للمسرح والمجلس. يفتح الغلاف بالضغط أو بلوحة المفاتيح ويُغلق بمفتاح Escape. التنفيذ في `source/ProjectFolder.jsx`. |
| عنوان المقدمة | [Text Effect من Motion Primitives](https://github.com/ibelick/motion-primitives/blob/main/components/core/text-effect.tsx) | استيراد المكوّن المصدر وتكييف دالة أسماء الأنماط المحلية. تظهر أسطر العربية كاملة خلف أقنعة عند دخول المقدمة إلى الشاشة، وتبقى الحروف متصلة. يُعرض عنوان ثابت عند تفعيل تقليل الحركة. المصدر في `source/TextEffect.tsx`. |
| عيّنة مادة الرواق | [Magic UI Blur Fade](https://magicui.design/docs/components/blur-fade) | كشف لمرة واحدة لقصاصة من صورة الجناح المكتمل، مع تعليق يوضح موضع التفصيل. |
| شبكة الخدمات وصورها | [Aceternity Bento Grid](https://ui.aceternity.com/registry/bento-grid.json) و[Direction Aware Hover](https://ui.aceternity.com/registry/direction-aware-hover.json) | يحتفظ الجناح بمساحة رئيسية، وتتناوب البطاقات الأخرى بين صور ممتدة وصفائح بلون الورق ذات حافة مقصوصة. نُقلت معالجة زاوية دخول المؤشر ومتغيرات Motion الاتجاهية إلى `source/StudioControls.jsx`، مع احتساب الاتجاه على البطاقة كاملة وتحريك الصورة عشرة بكسلات. يظهر النص وزر الطلب في وضع السكون وعلى شاشة اللمس. |
| فهرس المشاريع | [Embla Carousel](https://www.embla-carousel.com/api/methods/) | يتزامن فهرس مصغّر مصمم للموقع مع موضع السحب وأزرار السابق والتالي. يمكن استدعاء كل دراسة مباشرة من الفهرس ثم فتح صفحتها من الصورة. يعرض الفهرس في الهاتف أسماء الدراسات للحفاظ على مساحة القراءة. |
| طلب عرض السعر في ختام الصفحة | [Magnetic على 21st.dev](https://21st.dev/@ibelick/components/magnetic)، من [المصدر الأصلي لـ Motion Primitives](https://github.com/ibelick/motion-primitives/blob/main/components/core/magnetic.tsx)، و[Magic UI Interactive Hover Button](https://magicui.design/r/interactive-hover-button.json) | استُورد Magnetic في `source/Magnetic.tsx`، وفُعّل باستجابة محدودة لمؤشر دقيق. كُيّف زر Magic UI داخل `source/StudioControls.jsx` مع نقطته المتمددة وطبقتَي النص واتجاه الحركة العربي. يفتح الإجراء الأساسي طلب جناح، ويوفّر الإجراء المجاور مدخلًا مباشرًا لطلب فعالية. |
| توقيع التذييل وحالات اختيار نوع المشروع | [Motion useScroll](https://motion.dev/docs/react-use-scroll) وCSS محلي | يكشف التمرير العلامة النصية داخل حدود السطر. يظهر في البطاقـة المختارة قصّ صغير لزاوية الصورة، وتتبع علامة التأكيد اختيار المستخدم. تُعطّل الحركات الإضافية عند تقليل الحركة. |

## المصدر والتشغيل

توجد ملفات React المستخدمة في مجلد `source`، والحزمة الجاهزة في `vendor/studio.js`. يتحكم `creative.css` في تخطيط الملف والصور والفهرس والخدمات والختام، وتحتفظ `quote.css` بأنماط النموذج في الصفحة الرئيسية وصفحات الدراسات. تبقى الإشعارات المصاحبة للمكتبات في مجلد `licenses`، ومنها رخصة إصدار React Bits المستخدم ورخصة Motion Primitives.

## التحقق

اختُبر فتح الملف وإغلاقه والوصول إلى أوراقه، والانتقال إلى صفحة الرواق، وتزامن الفهرس مع المعرض، ومداخل الطلب الخمسة في الخدمات والمساران في الختام. شملت الاختبارات عرض 1440 و390 و320 بكسل، وتقليل الحركة، ولم يظهر تمرير أفقي زائد. فُحصت لقطات المقدمة والمعرض والخدمات وبطاقة التواصل والتذييل، وعُدّلت مساحة الملف وعنوان المعرض على الهاتف. اجتاز مصدر الاستوديو فحص TypeScript والبناء المحلي.
