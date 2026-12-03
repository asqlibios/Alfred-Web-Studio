/*
 * DOM adaptations of Flowpane Stepper (c) 2026 Sudharshan Pani,
 * shadcn/ui NativeSelect (c) 2023 shadcn and Motion Primitives
 * AnimatedGroup slide preset (c) 2024 ibelick. MIT License.
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 * The above copyright notice and this permission notice shall be included in all
 * copies or substantial portions of the Software.
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
 * SOFTWARE.
 */
(() => {
  const base = new URL('.', document.currentScript?.src || location.href);
  const steps = ['نوع المشروع', 'تفاصيل المشروع', 'معلومات التواصل', 'المرفقات', 'مراجعة الطلب', 'التأكيد'];
  const types = {booth: 'جناح معرض', event: 'فعالية أو مؤتمر'};
  const arNum = new Intl.NumberFormat('ar-SA');
  const asArabic = value => arNum.format(value);
  const escape = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[char]));
  function westernDigits(value) {
    return value.replace(/[٠-٩]/g, c => String(c.charCodeAt(0)-0x660))
      .replace(/[۰-۹]/g, c => String(c.charCodeAt(0)-0x6f0));
  }
  function field(id, title, options = {}) {
    const {type = 'text', optional = false, attributes = '', placeholder = '', width = ''} = options;
    return `<div class="q-field ${width}"><label for="nq-${id}">${title}${optional ? ' <small>(اختياري)</small>' : ''}</label>
      <input type="${type}" name="${id}" id="nq-${id}" ${optional ? '' : 'required'} ${attributes} ${placeholder ? `placeholder="${placeholder}"` : ''}>
      <span class="q-error" id="nq-${id}-error"></span></div>`;
  }
  function services(items, key) {
    return `<fieldset class="q-services"><legend>الخدمات المطلوبة <small>(اختياري)</small></legend><div>${items.map(item =>
      `<label><input type="checkbox" name="${key}Service" value="${item}"><span>${item}</span></label>`).join('')}</div></fieldset>`;
  }
  function setup() {
    const dialog = document.createElement('dialog');
    dialog.className = 'nv-quote';
    dialog.dir = 'rtl';
    dialog.lang = 'ar';
    dialog.setAttribute('aria-labelledby', 'nq-title');
    dialog.innerHTML = `<div class="q-shell">
      <aside class="q-rail"><span class="q-wordmark" lang="en" dir="ltr">NEXT VISION</span>
        <div class="q-rail-heading">طلب عرض سعر</div>
        <ol class="q-steps" aria-label="مراحل طلب عرض السعر"></ol>
        <div class="q-rail-foot">نموذج تجريبي</div>
      </aside>
      <form class="q-form" novalidate>
        <header class="q-top"><span class="q-count"></span><button class="q-close" type="button" aria-label="إغلاق نموذج عرض السعر">×</button></header>
        <div class="q-scroll">
          <h2 id="nq-title" class="q-title" tabindex="-1"></h2>
          <section data-page="0"><p class="q-intro">اختر نوع المشروع لنحدد تفاصيل عرض السعر.</p>
            <fieldset class="q-types"><legend class="q-sr">نوع المشروع</legend>${Object.entries(types).map(([key, name]) =>
              `<label><input type="radio" name="kind" value="${key}" required>
                <span class="q-card"><img alt="" loading="lazy" decoding="async" src="${new URL('assets/' + (key === 'booth' ? 'hero-mobile.webp' : 'stage.webp'), base)}"><span class="q-type-name">${name}<i aria-hidden="true"></i></span></span>
              </label>`).join('')}</fieldset><span class="q-error" id="nq-kind-error"></span>
              <p class="q-reference" hidden></p></section>
          <section data-page="1">
            <div data-branch="booth"><p class="q-intro">أخبرنا عن المعرض والمساحة المتاحة للجناح.</p><div class="q-grid">
              ${field('boothName','اسم المعرض',{attributes:'maxlength="140"'})}
              ${field('boothCity','المدينة',{attributes:'maxlength="120"'})}
              ${field('boothDate','تاريخ المعرض',{type:'date'})}
              ${field('boothArea','مساحة الجناح (م²)',{attributes:'inputmode="decimal" maxlength="12"'})}
              <label class="q-check q-wide"><input type="checkbox" name="unknown"> المساحة غير محددة بعد</label>
            </div>${services(['التصميم','التصنيع والتركيب','الشاشات','الصوت والإضاءة','الأثاث'],'booth')}</div>
            <div data-branch="event"><p class="q-intro">حدد طبيعة الفعالية والتجهيزات التي تحتاجها.</p><div class="q-grid">
              ${field('eventName','اسم الفعالية',{attributes:'maxlength="140"'})}
              <div class="q-field"><label for="nq-eventType">نوع الفعالية</label>
                <div data-slot="native-select-wrapper"><select id="nq-eventType" name="eventType" data-slot="native-select" required>
                ${['','مؤتمر','حفل إطلاق','لقاء أعمال','ورشة عمل','فعالية أخرى'].map(v=>`<option data-slot="native-select-option" value="${v}">${v || 'اختر النوع'}</option>`).join('')}
                </select><span data-slot="native-select-icon" aria-hidden="true">⌄</span></div><span class="q-error" id="nq-eventType-error"></span></div>
              ${field('eventCity','المدينة أو الموقع',{attributes:'maxlength="120"'})}
              ${field('eventDate','تاريخ الفعالية',{type:'date'})}
              ${field('attendees','عدد الحضور المتوقع',{optional:true,attributes:'inputmode="numeric" maxlength="9"'})}
            </div>${services(['المسرح','الشاشات','الصوت والإضاءة','الأثاث','أحتاج توصية'],'event')}</div>
          </section>
          <section data-page="2"><p class="q-intro">أضف جهة التواصل في شركتك وبريدًا إلكترونيًا أو رقم هاتف واحدًا على الأقل.</p>
            <div class="q-grid">${field('company','اسم الشركة',{attributes:'autocomplete="organization" maxlength="140"'})}
            ${field('contact','اسم المسؤول عن الطلب',{attributes:'autocomplete="name" maxlength="120"'})}
            ${field('email','البريد الإلكتروني',{type:'email',optional:true,attributes:'dir="ltr" autocomplete="email" maxlength="254"'})}
            ${field('phone','رقم الهاتف',{type:'tel',optional:true,attributes:'dir="ltr" autocomplete="tel" maxlength="32"'})}
            <div class="q-field q-wide"><label for="nq-notes">ملاحظات إضافية <small>(اختياري)</small></label>
              <textarea id="nq-notes" name="notes" rows="3" maxlength="1600"></textarea></div></div></section>
          <section data-page="3"><p class="q-intro">يمكنك إرفاق مخطط الجناح أو الهوية البصرية أو صور مرجعية، أو المتابعة مباشرة.</p>
            <label class="q-upload" for="nq-files"><input type="file" id="nq-files" name="files" multiple accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png" aria-describedby="nq-filehint">
              <span class="q-upload-glyph" aria-hidden="true">↑</span><strong>اختيار ملفات من جهازك</strong><span id="nq-filehint">PDF، JPG، PNG · حتى ٣ ملفات، بحد ١٠ م.ب لكل ملف</span></label>
            <span id="nq-files-error" class="q-error" aria-live="polite"></span><ul class="q-files" aria-label="الملفات المختارة"></ul></section>
          <section data-page="4"><p class="q-intro">راجع التفاصيل قبل تأكيد المحاكاة. تبقى بياناتك في هذه الصفحة خلال المعاينة.</p><div class="q-review"></div></section>
          <section data-page="5"><div class="q-success-mark" aria-hidden="true">✓</div><p class="q-success-text">اكتملت محاكاة طلب عرض السعر.</p>
            <p class="q-intro">هذه معاينة تجريبية. لم يُرسل الطلب أو المرفقات إلى شركة Next Vision.</p></section>
        </div>
        <footer class="q-actions"><button type="button" class="q-back">السابق</button><button type="submit" class="q-next"></button></footer>
      </form></div>`;
    document.body.append(dialog);
    const $ = selector => dialog.querySelector(selector);
    const $$ = selector => [...dialog.querySelectorAll(selector)];
    const form = $('.q-form');
    const val = name => form.elements.namedItem(name)?.value.trim() || '';
    const kind = () => val('kind');
    const getServices = () => $$(`[name="${kind()}Service"]:checked`).map(input => input.value);
    const headings = ['ما نوع مشروعك؟','تفاصيل المشروع','من نتواصل معه؟','المرفقات الاختيارية','مراجعة طلبك','اكتملت المعاينة'];
    let step = 0;
    let reference = '';
    let editing = false;
    let files = [];
    let opener = null;
    const panel = () => $(`[data-page="${step}"]`);
    function makeStepper() {
      $('.q-steps').innerHTML = steps.map((label, index) => {
        const status = index < step ? 'complete' : index === step ? 'current' : 'upcoming';
        const content = `<span class="q-marker" aria-hidden="true">${index < step ? '✓' : asArabic(index + 1)}</span><span class="q-step-name">${label}</span>`;
        const inner = index < step && step !== 5
          ? `<button type="button" data-jump="${index}" aria-label="تعديل ${label}">${content}</button>`
          : `<span>${content}</span>`;
        return `<li data-status="${status}" aria-label="${label}، الخطوة ${asArabic(index+1)}" ${status === 'current' ? 'aria-current="step"' : ''}>${inner}</li>`;
      }).join('');
    }
    function fileSize(bytes) {
      return bytes >= 1024 * 1024 ? asArabic(Math.round(bytes / (1024 * 1024) * 10)/10) + ' م.ب' : asArabic(Math.max(1,Math.ceil(bytes/1024))) + ' ك.ب';
    }
    function renderFiles() {
      $('.q-files').innerHTML = files.map((file, i) => `<li><span><bdi>${escape(file.name)}</bdi><small>جاهز للمعاينة · ${fileSize(file.size)}</small></span><button type="button" data-remove="${i}" aria-label="إزالة ${escape(file.name)}">إزالة</button></li>`).join('');
    }
    function review() {
      const booth = kind() === 'booth';
      const date = val(kind()+'Date');
      const displayDate = date && new Intl.DateTimeFormat('ar-SA-u-ca-gregory',{dateStyle:'long'}).format(new Date(date + 'T12:00:00'));
      const project = [[booth?'اسم المعرض':'اسم الفعالية',val(kind()+'Name')],[booth?'المدينة':'المدينة أو الموقع',val(kind()+'City')],['التاريخ',displayDate]];
      if (booth) project.push(['مساحة الجناح',form.elements.unknown.checked?'غير محددة بعد':val('boothArea')+' م²']);
      else project.push(['نوع الفعالية',val('eventType')],['عدد الحضور',val('attendees') || 'غير محدد']);
      project.push(['الخدمات المطلوبة',getServices().join('، ') || 'غير محددة']);
      const groups = [
        [0,'نوع المشروع',[['المشروع',types[kind()]],['المرجع التصوري',reference]]],
        [1,'تفاصيل المشروع',project],
        [2,'معلومات التواصل',[['الشركة',val('company')],['المسؤول',val('contact')],['البريد الإلكتروني',val('email')],['رقم الهاتف',val('phone')],['ملاحظات',val('notes')]]],
        [3,'المرفقات',[['الملفات',files.length?files.map(f=>f.name+' ('+fileSize(f.size)+')').join('، '):'لا توجد مرفقات']]]
      ];
      $('.q-review').innerHTML = groups.map(([index, title, rows])=>`<div class="q-summary"><div><h3>${title}</h3><button type="button" data-edit="${index}" aria-label="تعديل ${title}">تعديل</button></div>
        <dl>${rows.filter(([,v])=>v).map(([k,v])=>`<dt>${k}</dt><dd><bdi>${escape(v)}</bdi></dd>`).join('')}</dl></div>`).join('');
    }
    function showStep(next, focus = true) {
      step = next;
      $$('[data-page]').forEach(el=>{el.hidden=Number(el.dataset.page)!==step;});
      $$('[data-branch]').forEach(el=>{el.hidden=el.dataset.branch!==kind();});
      $('.q-title').textContent = headings[step];
      $('.q-count').textContent = 'الخطوة ' + asArabic(step+1) + ' من ' + asArabic(steps.length);
      $('.q-back').hidden = step===0 || step===5;
      $('.q-next').innerHTML = (['التالي','التالي','التالي','مراجعة الطلب','تأكيد المحاكاة','إغلاق النموذج'][step]) + (step<5?' <span aria-hidden="true">←</span>':'');
      if (editing && step<4 && step>0) $('.q-next').textContent = 'حفظ والعودة للمراجعة';
      if (step === 4) review();
      makeStepper();
      $('.q-scroll').scrollTop=0;
      if (focus) $('.q-title').focus({preventScroll:true});
    }
    function clearError(input) {
      const name = input.name;
      const line = $('#nq-'+name+'-error');
      if (line) line.textContent='';
      input.removeAttribute('aria-invalid');
      if (input.getAttribute('aria-describedby')===line?.id) input.removeAttribute('aria-describedby');
    }
    function invalidate(input, message) {
      const line = $('#nq-'+input.name+'-error');
      if (!line) return;
      line.textContent=message;
      input.setAttribute('aria-invalid','true');
      input.setAttribute('aria-describedby',line.id);
    }
    function validate() {
      const enabled = [...panel().querySelectorAll('input,select,textarea')].filter(i=>!i.disabled && !i.closest('[hidden]'));
      enabled.forEach(clearError);
      if (step===0 && !kind()) invalidate(enabled[0], 'اختر نوع المشروع للمتابعة.');
      if (step===1 || step===2) {
        for (const input of enabled) {
          if (input.required && !input.value.trim()) invalidate(input,'أكمل هذا الحقل للمتابعة.');
        }
      }
      if (step===1) {
        if (kind()==='booth' && !form.elements.unknown.checked && val('boothArea')) {
          const area=westernDigits(val('boothArea')).replace('٫','.');
          if (!/^\d+(?:\.\d+)?$/.test(area)|| Number(area)<=0) invalidate(form.elements.boothArea,'أدخل مساحة أكبر من صفر، أو اختر أن المساحة غير محددة.');
        }
        if(kind()==='event' && val('attendees') && !/^[1-9]\d*$/.test(westernDigits(val('attendees')))) invalidate(form.elements.attendees,'أدخل عددًا صحيحًا أكبر من صفر.');
      }
      if (step===2) {
        if(!val('email')&&!val('phone')) invalidate(form.elements.email,'أدخل بريدًا إلكترونيًا أو رقم هاتف للمتابعة.');
        if(val('email') && (!form.elements.email.validity.valid || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val('email')))) invalidate(form.elements.email,'تحقق من البريد الإلكتروني، مثل name@example.com.');
        if(val('phone') && !/^\+?\d{7,15}$/.test(westernDigits(val('phone')).replace(/[\s()-]/g,''))) invalidate(form.elements.phone,'أدخل رقم هاتف صحيحًا مع مفتاح الدولة عند الحاجة.');
      }
      const first = enabled.find(input=>input.getAttribute('aria-invalid')==='true');
      if (first) first.focus();
      return !first;
    }
    function reset() {
      form.reset();
      files=[];
      reference='';
      editing=false;
      form.elements.boothArea.disabled=false;
      $$('[aria-invalid]').forEach(clearError);
      $('#nq-files-error').textContent='';
      renderFiles();
      step=0;
    }
    function open(trigger) {
      if(dialog.open) return;
      opener=trigger;
      if(step===5) reset();
      const requested = trigger?.dataset.quote;
      if(Object.hasOwn(types,requested)) {
        if(kind()!==requested) {step=0; editing=false;}
        $(`input[name="kind"][value="${requested}"]`).checked=true;
      }
      if(trigger?.dataset.reference) {
        reference=trigger.dataset.reference;
        step=0;
        editing=false;
      } else if(Object.hasOwn(types,requested)) reference='';
      $('.q-reference').textContent=reference?'المرجع التصوري · '+reference:'';
      $('.q-reference').hidden=!reference;
      showStep(step,false);
      dialog.showModal();
      $('.q-title').focus({preventScroll:true});
    }
    form.addEventListener('submit', event=>{
      event.preventDefault();
      if(step===5) {dialog.close();return;}
      if(!validate()) return;
      if(editing && step>0 && step<4) {editing=false;showStep(4);return;}
      showStep(step+1);
    });
    dialog.addEventListener('click', event=>{
      const button=event.target.closest('button');
      if(!button) return;
      if(button.matches('.q-close')) dialog.close();
      if(button.matches('.q-back')) {editing=false;showStep(step-1);}
      if(button.hasAttribute('data-jump')) {editing=step===4;showStep(Number(button.dataset.jump));}
      if(button.hasAttribute('data-edit')) {editing=true;showStep(Number(button.dataset.edit));}
      if(button.hasAttribute('data-remove')) {
        const index=Number(button.dataset.remove);
        files.splice(index,1);
        renderFiles();
        ($('#nq-files-error')).textContent='';
        ($(`[data-remove="${Math.min(files.length-1,index)}"]`) || $('#nq-files')).focus();
      }
    });
    form.addEventListener('input',event=>{
      if(event.target.name==='kind') $$('input[name="kind"]').forEach(clearError);
      else clearError(event.target);
      if(event.target.name==='phone'&&val('phone')&&!val('email')) clearError(form.elements.email);
    });
    form.elements.unknown.addEventListener('change',event=>{
      form.elements.boothArea.disabled=event.target.checked;
      if(event.target.checked) clearError(form.elements.boothArea);
    });
    $('#nq-files').addEventListener('change', event=>{
      const warnings=[];
      const formats={pdf:'application/pdf',jpg:'image/jpeg',jpeg:'image/jpeg',png:'image/png'};
      for(const file of event.target.files) {
        const extension=file.name.split('.').pop().toLowerCase();
        const duplicate=files.some(f=>f.name===file.name && f.size===file.size && f.lastModified===file.lastModified);
        if(duplicate) continue;
        if(!Object.hasOwn(formats,extension) || (file.type && file.type!==formats[extension])) warnings.push('صيغة غير مدعومة');
        else if(file.size===0) warnings.push('الملف فارغ');
        else if(file.size>10*1024*1024) warnings.push('يتجاوز الملف ١٠ م.ب');
        else if(files.length>=3) warnings.push('الحد الأقصى ٣ ملفات');
        else {files.push(file);continue;}
        warnings[warnings.length-1]=file.name+' — '+warnings[warnings.length-1];
      }
      event.target.value='';
      $('#nq-files-error').textContent=warnings.join('، ');
      renderFiles();
    });
    dialog.addEventListener('close',()=>{if(opener?.isConnected) opener.focus({preventScroll:true});});
    document.addEventListener('click',event=>{
      const trigger=event.target.closest('[data-quote]');
      if(!trigger) return;
      event.preventDefault();
      open(trigger);
    });
    if(location.hash==='#quote') open(null);
    window.addEventListener('hashchange',()=>{if(location.hash==='#quote') open(null);});
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',setup,{once:true});
  else setup();
})();
