/* Working sheets connect each handoff in the process to its drawing and spatial reference. */
document.addEventListener('DOMContentLoaded',()=>{
  const rows=[...document.querySelectorAll('.nv-process-list li')];
  const drawings=[...document.querySelectorAll('.nv-detail-svg')];
  if(rows.length!==4||drawings.length!==4)return;
  const images=['hf-blueprint','hf-exploded','hf-exploded','hf-pavilion'];
  const descriptions=['نحدد موضع الاستقبال ونقاط الدخول حتى يتطابق توزيع الجناح مع الغرض من المشاركة.','نراجع علاقة السقف بالشرائح والفراغ قبل تثبيت الخامات.','توضح الطبقات المفصولة ترتيب الكسوة والإنارة والهيكل أثناء التجميع.','نراجع خطوط الإضاءة وحواف السقف واتصال الجلسة بمسار الدخول.'];
  const dialog=document.createElement('dialog');dialog.className='phase-dialog';dialog.dir='rtl';
  dialog.setAttribute('aria-labelledby','phase-sheet-title');
  dialog.innerHTML='<header><h2 id="phase-sheet-title"></h2><button type="button" aria-label="إغلاق ملف المرحلة">×</button></header><div class="phase-page"><img alt="صورة توضيحية لمرحلة إعداد الجناح"><aside><div class="phase-plan"></div><p></p></aside></div><footer><button data-prev>السابق</button><output dir="ltr"></output><button data-next>التالي</button></footer>';
  document.body.append(dialog);
  const select=(s)=>dialog.querySelector(s);
  let current=0, opener=null;
  function show(i){
    current=i;select('h2').textContent=rows[i].querySelector('h3').textContent;
    select('.phase-page img').src='assets/'+images[i]+'.webp';
    const copy=drawings[i].cloneNode(true);select('.phase-plan').replaceChildren(copy);
    select('.phase-page p').textContent=descriptions[i];
    select('output').value='0'+(i+1)+' / 04';select('[data-prev]').disabled=i===0;select('[data-next]').disabled=i===3;
  }
  rows.forEach((row,i)=>{
    const button=document.createElement('button');button.className='process-open';button.textContent='افتح ورقة المرحلة ↙';
    button.setAttribute('aria-label','افتح ورقة '+row.querySelector('h3').textContent);
    button.onclick=()=>{opener=button;show(i);dialog.showModal()};
    row.lastElementChild.append(button);
  });
  select('header button').onclick=()=>dialog.close();
  select('[data-prev]').onclick=()=>show(Math.max(0,current-1));
  select('[data-next]').onclick=()=>show(Math.min(3,current+1));
  dialog.addEventListener('close',()=>opener?.focus({preventScroll:true}));
});
