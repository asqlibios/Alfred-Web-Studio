export const types = ['بورسلان', 'كوارتز', 'رخام صناعي'];
export const materials = [
  { id: 'ivory-vein', name: 'عاجي بعروق دافئة', type: types[0], color: 'فاتح', pattern: 'عروق عريضة', colorHex: '#ded5c5', finish: 'ساتان', description: 'أرضية عاجية هادئة تتخللها عروق رملية واسعة.' },
  { id: 'noir-vein', name: 'أسود بعروق برونزية', type: types[0], color: 'داكن', pattern: 'عروق عريضة', colorHex: '#393637', finish: 'ساتان', description: 'خلفية داكنة تبرز العروق ذات النبرة البرونزية.' },
  { id: 'sand-grain', name: 'رملي محبّب', type: types[1], color: 'دافئ', pattern: 'حبيبات', colorHex: '#b79b7e', finish: 'مطفي', description: 'حبيبات صغيرة موزعة بدرجات رملية دافئة.' },
  { id: 'pearl-grain', name: 'لؤلؤي ناعم', type: types[1], color: 'فاتح', pattern: 'حبيبات', colorHex: '#d9d9d3', finish: 'مطفي', description: 'قاعدة فاتحة بنقاط دقيقة وأقل تباينًا.' },
  { id: 'greige-flow', name: 'رمادي ضبابي', type: types[2], color: 'دافئ', pattern: 'عروق هادئة', colorHex: '#a29c92', finish: 'ساتان', description: 'درجات رمادية دافئة تتدرج فيها العروق بخفة.' },
  { id: 'white-flow', name: 'أبيض بخط رمادي', type: types[2], color: 'فاتح', pattern: 'عروق هادئة', colorHex: '#dfded9', finish: 'مصقول', description: 'خلفية بيضاء بعروق رمادية رفيعة ومتباعدة.' },
];
export const products = { island: 'جزيرة مطبخ', counter: 'سطح مطبخ', sink: 'مغسلة', coffee: 'ركن قهوة' };
export const shapes = { island: 'جزيرة', straight: 'مستقيم', l: 'شكل L', u: 'شكل U' };
export const edges = { square: 'مستقيمة', bevel: 'مشطوفة', round: 'مستديرة' };
export const presets = {
  island: { shape: 'island', length: 200, depth: 85 },
  counter: { shape: 'straight', length: 240, depth: 60 },
  sink: { shape: 'straight', length: 110, depth: 55 },
  coffee: { shape: 'straight', length: 140, depth: 55 },
};
export const gallery = [
  { id: 'island', image: 'island.webp', title: 'جزيرة بامتداد جانبي', category: 'الجزر', product: 'island', description: 'جزيرة تُظهر استمرار نقش الحجر على الحافة والواجهة.' },
  { id: 'kitchen', image: 'extra2.webp', title: 'سطح مطبخ على شكل L', category: 'المطابخ', product: 'counter', description: 'سطح ممتد بين جدارين مع امتداد الخامة على الجدار.' },
  { id: 'sink', image: 'logo.webp', title: 'سطح حجري مع مغسلة', category: 'المغاسل', product: 'sink', description: 'فتحة مغسلة مدمجة مع سطح ذي عروق واسعة.' },
  { id: 'coffee', image: 'coffee.webp', title: 'ركن قهوة بدرجات فاتحة', category: 'أركان القهوة', product: 'coffee', description: 'مرجع لسطح مضيء في مساحة مخصصة لتحضير القهوة.' },
  { id: 'stone', image: 'stone.webp', title: 'امتداد الخامة إلى الجدار', category: 'الأسطح والديكورات', product: 'counter', description: 'توظيف النقش الحجري على السطح والجدار الخلفي.' },
  { id: 'white', image: 'white.webp', title: 'جزيرة بعروق هادئة', category: 'الجزر', product: 'island', description: 'جزيرة مدمجة في مطبخ بألوان خشبية محايدة.' },
  { id: 'dark', image: 'extra.webp', title: 'جزيرة بواجهة حجرية', category: 'الجزر', product: 'island', description: 'تباين بين سطح فاتح وواجهة حجرية ذات خطوط واضحة.' },
];

export const texture = (id) => `assets/materials/${id}.webp`;
export const textureThumb = (id, width = 144) => `assets/materials/${id}-${width}.webp`;
export const findMaterial = (id) => materials.find((item) => item.id === id) ?? materials[0];
export const number = (value, digits = 0) => new Intl.NumberFormat('ar-SA', { maximumFractionDigits: digits }).format(value);

function clamp(value, fallback, min, max) {
  if (value === undefined || value === null || value === '' || !Number.isFinite(Number(value))) return fallback;
  return Math.min(max, Math.max(min, Math.round(Number(value))));
}

export function normalizeSelection(input = {}) {
  const product = Object.hasOwn(products, input.product) ? input.product : 'island';
  const preset = presets[product];
  const shape = product === 'counter' && ['straight', 'l', 'u'].includes(input.shape) ? input.shape : preset.shape;
  const depth = clamp(input.depth, preset.depth, 30, 160);
  return {
    product,
    material: findMaterial(input.material).id,
    shape,
    length: clamp(input.length, Math.max(preset.length, shape === 'u' ? depth * 2 + 10 : depth), shape === 'u' ? depth * 2 + 10 : shape === 'l' ? depth + 10 : 45, 500),
    depth,
    left: clamp(input.left, Math.max(depth + 10, 150), depth + 10, 400),
    right: clamp(input.right, Math.max(depth + 10, 150), depth + 10, 400),
    thickness: [12, 20, 30, 40].includes(Number(input.thickness)) ? Number(input.thickness) : 20,
    edge: Object.hasOwn(edges, input.edge) ? input.edge : 'square',
    cutSink: input.cutSink === true,
    cutHob: input.cutHob === true,
    install: input.install === true,
    reference: gallery.some(({ id }) => id === input.reference) ? input.reference : '',
  };
}
