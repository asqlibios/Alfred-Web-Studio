// The Next Vision version of the React Bits Folder adaptation, styled for Pro Stand Studio.
import React, {useId,useRef,useState} from 'react';

export function ProArchive({projects}) {
  const [open,setOpen] = useState(false);
  const contents = useId();
  const cover = useRef(null);
  const firstSheet = useRef(null);
  function movePaper(event) {
    if (!open || event.pointerType !== 'mouse' || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
    const paper = event.currentTarget;
    const box = paper.getBoundingClientRect();
    paper.style.setProperty('--magnet-x', (event.clientX - box.x - box.width/2)*.06+'px');
    paper.style.setProperty('--magnet-y', (event.clientY - box.y - box.height/2)*.06+'px');
  }
  function resetPaper(event) {
    event.currentTarget.style.removeProperty('--magnet-x');
    event.currentTarget.style.removeProperty('--magnet-y');
  }
  function toggle(event) {
    setOpen(!open);
    if (!open && event.detail === 0) requestAnimationFrame(() => firstSheet.current?.focus({preventScroll:true}));
  }
  return <div className="pro-project-archive"><figure className={'archive-table'+(open?' archive-open':'')} onKeyDown={event=>{
    if(event.key==='Escape' && open){setOpen(false);cover.current.focus({preventScroll:true});}
  }}>
    <figcaption className="archive-head"><span>ملف الأعمال المنشورة</span><span lang="en" dir="ltr">PROJECT ARCHIVE</span></figcaption>
    <div className="folder-stage"><div className={'nv-folder'+(open?' open':'')}>
      <div className="folder__back">
        <button type="button" ref={cover} className="folder__front" onClick={toggle} aria-expanded={open}
          aria-controls={contents} aria-label={open?'إغلاق ملف الأعمال':'فتح ملف الأعمال'}>
          <span className="folder-stamp" dir="ltr" lang="en">PRO STAND STUDIO</span>
          <span className="folder-emboss" aria-hidden="true"></span>
          <span className="folder-title">أعمال الاحتراف</span>
        </button>
        <div id={contents} aria-hidden={!open} inert={!open}>
          {projects.map((item,index)=><a key={item.id} ref={index===0?firstSheet:undefined} href={item.href}
            className={'nv-paper paper-'+(index+1)} tabIndex={open?0:-1} onPointerMove={movePaper} onPointerLeave={resetPaper}>
            <span className="sheet-photo"><img src={item.built} loading="lazy" decoding="async" alt=""/></span>
            <span className="sheet-name" dir="rtl">{item.title}</span>
            <span className="sheet-ref" dir="ltr" lang="en">SEVENT</span>
          </a>)}
        </div>
      </div>
    </div></div>
    <div className="archive-bottom"><span>{open?'اختر ورقة لعرض المشروع':'ثلاثة مشاريع من معرض المؤسسة'}</span>
      <button type="button" onClick={toggle} aria-expanded={open} aria-controls={contents}>{open?'إغلاق الملف':'فتح الملف'} <b aria-hidden="true">{open?'−':'+'}</b></button>
    </div>
  </figure></div>;
}

