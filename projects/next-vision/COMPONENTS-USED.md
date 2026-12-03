# مكوّنات النسخة السينمائية

تفاصيل الاستيراد والمراجع الإبداعية الجديدة في [سجل المكوّنات التفاعلية](CREATIVE-COMPONENTS.md). يتولى Three.js بناء الجناح وإضاءته وعدسة الكاميرا. يربط GSAP ScrollTrigger موضع التمرير بارتفاع السقف وتباعد الطبقات وكشف المشهد المصوّر. ملفات التنفيذ hero-engine.js داخل source وsite.js وhero.css. تولّت projection.js غرفة عرض الفيلم وأدوات التفكيك والمراجعة. تربط process-sheets.js ملفات العملية برسومها. ويتيح detail.js فحص النقاط المعمارية في صفحات الدراسات.

## مكونات الأساس المحتفظ بها

# مكوّنات نكست فيجن
يعتمد الموقع على صفحات HTML محلية. يضيف ملف studio.js أجزاء React حيث نحتاج مكوّنًا تفاعليًا. تعمل الملفات والخطوط مباشرة بعد فك الضغط.

| موضع الاستخدام | المصدر الفعلي | التخصيص |
|---|---|---|
| شريط التنقل | تكييف نمط Floating Navbar من [Aceternity](https://ui.aceternity.com/components/floating-navbar) مع Motion useScroll وuseMotionValueEvent وAnimatePresence | احتفظ الشريط بروابطه واتخذ خلفية داكنة بعد التمرير، وأضيفت قائمة خاصة بالجوال تدعم Escape |
| مؤشر تقدم القراءة | [Magic UI Scroll Progress](https://magicui.design/docs/components/scroll-progress) | تشغيل المكوّن المستورد من السجل، وتغيير لون الخط إلى البرونزي وتثبيت نقطة بداية الحركة إلى اليمين |
| المقدمة التحريرية | [Magic UI Blur Fade](https://magicui.design/docs/components/blur-fade) | دخول العنوان مرة عند دخوله الشاشة، وتشغيل النص الساكن عند تقليل الحركة |
| الاستكشاف الأفقي | [Embla Carousel](https://github.com/davidjerleke/embla-carousel)، المحرّك المستخدم في [shadcn Carousel](https://ui.shadcn.com/docs/components/carousel) | دمج نسخة JavaScript مباشرة مع سحب RTL، وضبط عرض الشرائح والإعلان عن موضع التصفح وأزرار السابق والتالي |
| شبكة الخدمات | مكوّنا BentoGrid وBentoGridItem من [سجل Aceternity](https://ui.aceternity.com/registry/bento-grid.json) | تطبيق الهوية عبر CSS محلي، تغيير نسب الصفوف عند نقاط التوقف وإعطاء خدمة الأجنحة المساحة الأكبر. كل خدمة تفتح الطلب بنوعه |
| خطوات التسعير | تكييف [Flowpane Stepper](https://github.com/SudharshanPaniDev/flowpane/blob/main/src/components/Stepper/Stepper.tsx) و[shadcn Native Select](https://ui.shadcn.com/r/styles/new-york-v4/native-select.json) ونمط slide من [Motion Primitives Animated Group](https://github.com/ibelick/motion-primitives/blob/main/components/core/animated-group.tsx) | نقل إلى عناصر DOM داخل حوار أصلي، وتبسيط حالة الخطوات، وتخصيص اتجاه الخيارات والحركة والأخطاء. إشعارات MIT محفوظة في quote.js |

## أجزاء أصلية ومراجع القرار
- يأخذ الهيرو من تجارب [Scroll Video Hero في 21st](https://21st.dev/community/components/explore/nt-scroll-video-hero-prompt) فكرة تقدم اللقطة بالتمرير. التنفيذ محلي بقراءة موضع السكشن وتعيين زمن الفيديو. تستخدم نسخة الهاتف صورة مستقلة.
- روجعت [Animated Content من React Bits](https://reactbits.dev/animations/animated-content) كبديل لكشف المقدمة. اختير Blur Fade لأنه يستعمل محرك Motion الموجود في التنقل.
- استلهم تسلسل العمل من [Sticky Scroll Reveal](https://ui.aceternity.com/components/sticky-scroll-reveal) و[Timeline](https://ui.aceternity.com/components/timeline). الرسم المحوري وطبقات الجناح والمخططات أصلية داخل assembly.js، وتتحرك بالتمرير والأزرار واللمس. يخدم التفكيك أيضًا متطلب العنصر المعماري التفاعلي.
- صُممت صفحات الدراسات والختام والتذييل محليًا. تقود روابط المشروعات إلى ملفات حقيقية، ويمكن فتح كل صفحة مباشرة أو مشاركة ملف الحزمة.
- من مراجع القطاع، جرى استبقاء فكرة ربط نطاق الخدمة بالطلب في [Models Story](https://models-story.sa/services/exhibition-booths/)، ومراجعة [نموذج التواصل](https://models-story.sa/contact/) و[معرض Nexhibit](https://www.nexhibitarabia.com/). أسماء العملاء وأرقام الأعمال في مواقع المقارنة تخص أصحابها.

مصدر بيانات النشاط هو [إعلان نكست فيجن](https://haraj.com.sa/11186338973/Next_VisionEvent_ManagementBooth_Fabrication/). العلامة النصية مؤقتة، والرسم والمراجع والنصوص التسويقية المقترحة بحاجة إلى اعتماد الشركة للإنتاج.
