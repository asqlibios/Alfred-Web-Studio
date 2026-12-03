(() => {
  const files = Object.fromEntries(SITE_BRAND.items.map(item => [item.slug, item.pins]));
  const key=location.pathname.split('/').pop().split('.')[0],notes=files[key];
  const figure=document.querySelector('.study-pic');if(!notes?.length||!figure)return;
  const photo=figure.querySelector('img');
  const wrap=document.createElement('div');wrap.className='detail-image';
  photo.replaceWith(wrap);wrap.append(photo);
  const caption=document.createElement('figcaption');
  caption.className='detail-caption';
  caption.innerHTML='<div class="section-tag">دفتر التفاصيل <em>DETAIL INDEX</em></div><div class="detail-choices" role="group" aria-label="اختر تفصيلًا معماريًا"></div><p class="detail-note" aria-live="polite"></p>';
  figure.append(caption);
  const group=caption.querySelector('.detail-choices'),note=caption.querySelector('.detail-note');
  const select=i=>{
    figure.dataset.detail=String(i);
    note.textContent=notes[i][1];
    for(const btn of figure.querySelectorAll('[data-detail-id]'))btn.setAttribute('aria-pressed',String(+btn.dataset.detailId===i));
    wrap.style.setProperty('--cx',notes[i][2]+'%');wrap.style.setProperty('--cy',notes[i][3]+'%');
  };
  notes.forEach(([name,,x,y],i)=>{
    for(const pin of [true,false]){
      const b=document.createElement('button');b.type='button';b.dataset.detailId=String(i);b.className=pin?'detail-pin':'detail-tab';
      b.textContent=pin?String(i+1).padStart(2,'0'):name;b.setAttribute('aria-label',name);
      if(pin){b.style.left=x+'%';b.style.top=y+'%'}
      b.onclick=()=>select(i);(pin?wrap:group).append(b);
    }
  });
  select(0);
})();
