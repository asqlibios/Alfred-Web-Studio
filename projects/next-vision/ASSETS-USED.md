# أصول التجربة السينمائية

الأصول الجديدة المستخدمة في المشهد الرئيسي وصفحة الرواق وغرفة العرض موثقة مع تكلفتها في [سجل Higgsfield](HIGGSFIELD.md). يُرسم مجسّم الهيرو في المتصفح بواسطة Three.js. نسخته الساكنة مأخوذة من المجسّم نفسه لتقليل الحمل. شريط اللقطات مأخوذ من إطارات الفيلم.

## سجل أصول النسخة السابقة

# سجل صور الموقع وفيديو الغلاف

تُعرض الصور بوصفها تصورات تصميمية. تمثل المشاهد تصورًا للجناح والقاعة والإضاءة والجلسة، ولا تثبت تنفيذ مشروع عميل.

| الملف | المصدر والاستخدام | المقاس | الحجم |
| --- | --- | --- | --- |
| `assets/hero.webp` | صورة الجناح المعتمدة بصريًا في معاينة المشروع السابقة، أعيد ضغطها من `work/hero.jpg` | 1672 × 941 | 192,182 بايت |
| `assets/hero-mobile.webp` | قص مستقل يركّز على الاستقبال والأعمدة من الصورة نفسها | 736 × 920 | 80,512 بايت |
| `assets/hero.mp4` | تحريك محلي لصورة الجناح، بتقريب رقمي تدريجي حتى 3.7% ثم عودة هادئة إلى تكوين البداية ليلائم التكرار | 1280 × 720، 5 ثوانٍ، 24 إطارًا/ثانية، H.264، صامت | 708,886 بايت |
| `assets/stage.webp` | صورة مولّدة باستخدام ImageGen لقاعة مؤتمر مع منصة وشاشة | 1080 × 720 | 86,142 بايت |
| `assets/lighting.webp` | صورة مولّدة باستخدام ImageGen لتجهيزات الإضاءة | 1080 × 720 | 50,688 بايت |
| `assets/lounge.webp` | صورة مولّدة باستخدام ImageGen لجلسة ضيافة | 1080 × 720 | 140,900 بايت |

## مصادر التوليد

أُنتجت صورة الجناح بأداة ImageGen في النسخة السابقة، وأعيد استخدامها للحفاظ على استمرارية الدراسة. أُنتج منها الفيديو الأول محليًا. عند إعداد تلك المجموعة، اقتصرت حصص Higgsfield المجانية المتاحة على مهام أخرى، وكان الإنفاق عليها من رصيد Higgsfield صفرًا. بعد اعتماد استخدام الرصيد، أُضيفت صور وفيلم من Higgsfield لمراحل تركيب الجناح. يتضمن [سجل إنتاج الجناح](HIGGSFIELD.md) معرّفات الأصول والتكلفة.

### البرومبت الفعلي لصورة الجناح

Create a single wide 16:9 architectural editorial photograph, a precise lifelike architectural visualization of a striking Saudi exhibition pavilion inside an immense dark convention hall. Monumental cantilevered illuminated ivory travertine perimeter frame perched over slender espresso bronze vertical fins, intimate reception counter and lounge, a solitary olive tree. Architectural subject primarily centered and left, open moody deep charcoal negative space on the right. Fine warm grazing lights, realistic ceiling trusses, beautiful reflections on smoked stone. Shoot from a visitor's eye level, slightly oblique, 26mm architecture lens. Premium architectural magazine cover quality. No words, no logos, no collage, no UI. For a fictional concept preview.

### بهو التسجيل

أُضيف assets/foyer.webp بعد المراجعة البصرية، لفصل استقبال الفعاليات بصريًا عن تجهيز المنصة. صورة ImageGen بحجم 103,874 بايت.

Premium editorial architectural photograph of an empty corporate conference registration foyer in a Saudi exhibition venue. A wide fluted bronze registration desk to the left with discreet warm edge lighting, a pair of sculptural ivory partitions defining two attendee lanes, charcoal carpet, dramatic low recessed ceiling and overhead warm spots. Low oblique viewpoint with the counter leading diagonally into an open event hall, gallery-like composition, photorealistic materials. 3:2 landscape. No legible text, no logos, no people, no statues or human depictions, no signage, no graphics.

### النموذج الهندسي

الرسم المحوري وطبقات التفكيك ومخططات مسار العمل مُنشأة محليًا داخل assembly.js. السقف والعناصر الإنشائية والأرضية والجلسة تشترك في مجموعة إحداثيات واحدة عبر الحالات. يرافق النموذج في حالته النهائية منظور الجناح المصوّر. صورة الإعلان محفوظة في مراجع المشروع الداخلية فقط.

## نصوص توليد صور الخدمات

### قاعة المؤتمر

Architectural photograph of an elegant empty premium Saudi corporate conference theater. View from the aisles at a slant towards a wide grounded stage crowned by a huge blank dark LED wall, vertical oak and brass fins frame the screen, rows of quiet charcoal chairs occupy near foreground. Balanced powerful composition, full stage identifiable, restrained warm bronze LED accents, deep navy blacks, natural warm ivory light. Distinctive contemporary interior, believable venue dimensions. Single beautifully framed landscape 3:2 photograph, realistic analog lens and shadow falloff, restrained luxury convention brand. No text, no signage, no logos, absolutely no people. No collage, no diagram, no graphics.

### تجهيزات الإضاءة

Editorial photographic close-up looking upward and slightly sideways at a professional theatre rig in an empty premium convention hall, three crisp professional black moving-head stage lights clamped to structural metal truss on the upper third, including one near-left fixture whose glass lens is visible, cinematic shafts of warm amber, ivory and very subtle cool light raking diagonally across light haze into dark blue-black negative space. Physically plausible mounted equipment, high contrast, graceful technical detail and restrained colors. Single beautifully framed landscape 3:2 photograph, realistic analog lens and shadow falloff, restrained luxury convention brand. No text, no signage, no logos, absolutely no people. No collage, no diagram, no graphics.

### جلسة الضيافة

Premium architectural interior photograph of an empty temporary VIP lounge at a modern Saudi design fair. Eye level composition, curved ivory modular boucle sofa and two slim walnut lounge chairs arranged around a low travertine coffee table, warm bronze metal screen, backdrop of smoked oak, warm cream stone floor with natural textures and warm indirect architectural light. Editorial furniture rental catalogue aesthetics, close enough to show upholstery, visually calm and believable. Subtly hint at tall exhibition venue ceiling. Single beautifully framed landscape 3:2 photograph, realistic analog lens and shadow falloff, restrained luxury convention brand. No text, no signage, no logos, absolutely no people. No collage, no diagram, no graphics.

## توجيه الجناح المحفوظ في موجز المشروع

Photorealistic cinematic architectural visualization of a premium exhibition pavilion inside a spacious Saudi convention hall. Monumental geometric architecture, matte charcoal structural elements, warm ivory panels, brushed bronze accents, integrated LED lighting, sophisticated minimalism, realistic construction materials, dramatic architectural shadows, wide-angle photography, clean negative space on the right for Arabic website typography. No people, no logos, no text. 16:9 composition.


## تحسين التسليم النهائي

أضيف قص بالحجم المتجاوب من صورة Higgsfield نفسها بامتداد WebP، وبقيت الصورة الأصلية للشاشات الواسعة عالية الكثافة. أعيد ضغط فيلم التركيب محليًا مع الحفاظ على أبعاده ومعدل إطاراته وتباعد الإطارات المفتاحية. أرقام سجل Higgsfield توثق نسخة التوليد الأصلية.
