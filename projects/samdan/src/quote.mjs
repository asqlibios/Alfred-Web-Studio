import { addOptions, at, rows, wireDialog } from './dom.mjs';
import { edges, findMaterial, gallery, number, products, shapes } from './catalog.mjs';
import { surfacePlan } from '../../../master-template/core/source/surface-studio/model.mjs';

export function describeSelection(item) {
  const material = findMaterial(item.material);
  const length = `${number(item.length)} × ${number(item.depth)} سم`;
  const arms = item.shape === 'u' ? ` · الذراعان ${number(item.left)} و${number(item.right)} سم`
    : item.shape === 'l' ? ` · الذراع ${number(item.left)} سم` : '';
  const openings = [item.cutSink || item.product === 'sink' ? 'مغسلة' : '', item.cutHob ? 'موقد' : ''].filter(Boolean);
  return [
    ['المنتج', products[item.product]],
    ['الخامة', `${material.name} · ${material.type} · عينة توضيحية`],
    ['اللون والنقشة', `${material.color} · ${material.pattern}`],
    ['الشكل والمقاسات', `${shapes[item.shape]} · ${length}${arms}`],
    ['المساحة التقريبية قبل الفتحات', `${number(surfacePlan(item).area, 3)} م²`],
    ['السماكة والحافة', `${number(item.thickness)} مم · ${edges[item.edge]}`],
    ['الفتحات', openings.join('، ') || 'بدون فتحات'],
    ['التركيب', item.install ? 'مطلوب' : 'غير محدد'],
    ...(item.reference ? [['صورة من المعرض', gallery.find(({ id }) => id === item.reference).title]] : []),
  ];
}

export function mountPhotoQuote() {
  const fields = at('quote-form').elements;
  addOptions(fields.product, Object.entries(products));
  const dimensions = [
    ['الطول التقريبي', fields.photoLength],
    ['العرض التقريبي', fields.photoWidth],
  ];
  for (const [, input] of dimensions) {
    input.addEventListener('invalid', () => { input.closest('details').open = true; });
  }
  mountQuote(() => [
    ['المنتج', products[fields.product.value]],
    ['المقاسات', 'المقاسات تحتاج تأكيدًا'],
    ...dimensions.filter(([, input]) => input.value !== '').map(([name, input]) => [name, `${number(input.valueAsNumber, 1)} سم`]),
    ['التركيب', fields.install.checked ? 'مطلوب' : 'غير محدد'],
  ], { photoOnly: true });
}

export function mountQuote(getRows, { photoOnly = false } = {}) {
  const form = at('quote-form');
  const dialog = at('quote-dialog');
  const fields = form.elements;
  const confirm = at('quote-confirm');
  let snapshot = [];
  let confirmed = false;
  wireDialog(dialog);

  function validateContact() {
    fields.contact.setCustomValidity('');
    if (fields.channel.value === 'email' || !fields.contact.value) return;
    const cleaned = fields.contact.value.replace(/[\u0660-\u0669]/g, (digit) => String(digit.charCodeAt(0) - 1632)).replace(/[\u06f0-\u06f9]/g, (digit) => String(digit.charCodeAt(0) - 1776));
    if (!/^\+?[0-9\s().-]{7,24}$/.test(cleaned) || cleaned.replace(/\D/g, '').length < 7 || cleaned.replace(/\D/g, '').length > 15) {
      fields.contact.setCustomValidity('أدخل رقم جوال يحتوي على ٧ إلى ١٥ رقمًا.');
    }
  }
  fields.channel.addEventListener('change', () => {
    const email = fields.channel.value === 'email';
    at('contact-label').textContent = email ? 'البريد الإلكتروني' : 'رقم الجوال';
    fields.contact.type = fields.channel.value;
    fields.contact.autocomplete = fields.channel.value;
    fields.contact.value = '';
    fields.contact.setCustomValidity('');
  });
  fields.contact.addEventListener('input', validateContact);
  for (const key of ['customer', 'city']) {
    fields[key].addEventListener('input', () => fields[key].setCustomValidity(fields[key].value.trim() || !fields[key].value ? '' : 'أدخل قيمة نصية.'));
  }
  for (const key of photoOnly ? ['place'] : ['place', 'attachment']) {
    fields[key].addEventListener('change', () => {
      const file = fields[key].files[0];
      const allowed = /\.(jpe?g|png|webp)$/i.test(file?.name ?? '') || (key === 'attachment' && /\.pdf$/i.test(file?.name ?? ''));
      const error = key === 'place' ? 'اختر صورة PNG أو JPEG أو WebP.' : 'اختر صورة PNG أو JPEG أو WebP أو ملف PDF.';
      fields[key].setCustomValidity(!file || allowed ? '' : error);
    });
  }
  form.addEventListener('input', () => { at('quote-status').textContent = ''; });
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    validateContact();
    if (!form.reportValidity()) return;
    const contactLabel = fields.channel.value === 'email' ? 'البريد الإلكتروني' : 'الجوال';
    snapshot = [
      ...getRows(),
      ...(photoOnly ? [] : [['الكمية', number(Number(fields.quantity.value))]]),
      ['المدينة', fields.city.value.trim()],
      ['الاسم', fields.customer.value.trim()],
      [contactLabel, fields.contact.value.trim()],
      ['صورة المكان', fields.place.files[0]?.name ?? 'بدون ملف'],
      ...(photoOnly ? [] : [['المخطط أو المرجع', fields.attachment.files[0]?.name ?? 'بدون ملف']]),
      ...(fields.notes?.value.trim() ? [['الملاحظات', fields.notes.value.trim()]] : []),
    ];
    confirmed = false;
    at('quote-review').replaceChildren(rows(snapshot));
    confirm.disabled = false;
    at('quote-confirmation').textContent = '';
    at('quote-status').textContent = '';
    dialog.showModal();
  });
  confirm.addEventListener('click', () => {
    if (confirmed) return;
    confirmed = true;
    confirm.disabled = true;
    at('quote-confirmation').textContent = 'تمت محاكاة الطلب على هذا الجهاز.';
    at('quote-status').textContent = 'تمت محاكاة الطلب محليًا. يمكنك مراجعة الملخص أو تنزيله.';
  });
  at('quote-download').addEventListener('click', () => {
    const output = ['ملخص طلب تسعير سمدان', confirmed ? 'محاكاة محلية مكتملة' : 'مسودة محلية', '', ...snapshot.map(([key, value]) => `${key} — ${value}`)];
    const blob = new Blob(['\ufeff', output.join('\r\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'samdan-quote.txt';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  });
}
