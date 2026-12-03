// Adapted for the Next Vision archive from React Bits Folder, David Haz.
// See licenses/React-Bits-Folder.txt and CREATIVE-COMPONENTS.md.
import React, {useRef, useState} from 'react';

export function ProjectFolder({projects}) {
  const [open, setOpen] = useState(false);
  const toggle = useRef(null);
  const firstSheet = useRef(null);
  const papers = projects.slice(0, 3);

  function movePaper(event) {
    if (!open || event.pointerType !== 'mouse' || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
    const paper = event.currentTarget;
    const box = paper.getBoundingClientRect();
    paper.style.setProperty('--magnet-x', (event.clientX-box.left-box.width/2)*.06+'px');
    paper.style.setProperty('--magnet-y', (event.clientY-box.top-box.height/2)*.06+'px');
  }
  function resetPaper(event) {
    event.currentTarget.style.removeProperty('--magnet-x');
    event.currentTarget.style.removeProperty('--magnet-y');
  }
  return <figure className={'archive-table'+(open?' archive-open':'')} onKeyDown={event=>{
    if (event.key==='Escape' && open) {setOpen(false);toggle.current.focus();}
  }}>
    <figcaption className="archive-head"><span>ملف الدراسات التصوّرية</span><span lang="en" dir="ltr">STUDIO ARCHIVE</span></figcaption>
    <div className="folder-stage">
      <div className={'nv-folder'+(open?' open':'')}>
        <div className="folder__back">
          <button type="button" ref={toggle} className="folder__front" onClick={()=>setOpen(!open)} aria-expanded={open} aria-controls="archive-sheets" aria-label={open?'إغلاق ملف الدراسات':'فتح ملف الدراسات'}>
            <span className="folder-stamp" dir="ltr" lang="en">NEXT VISION</span>
            <span className="folder-emboss" aria-hidden="true"></span>
            <span className="folder-title">دراسات المساحات</span>
            <span className="folder-serial" lang="en" dir="ltr">PORTFOLIO / 03</span>
          </button>
          <div id="archive-sheets" aria-hidden={!open}>
            {papers.map((item,index)=><a key={item.slug} ref={index===0?firstSheet:undefined} href={item.slug+'.html'} className={'nv-paper paper-'+(index+1)} tabIndex={open?0:-1} onPointerMove={movePaper} onPointerLeave={resetPaper}>
              <span className="sheet-photo"><img src={'assets/'+(item.sheet||item.image)+'.webp'} loading="lazy" alt=""/></span>
              <span className="sheet-name">{item.name}</span><span className="sheet-ref" lang="en" dir="ltr">{item.code}</span>
            </a>)}
          </div>
        </div>
      </div>
    </div>
    <div className="archive-bottom"><span>{open?'اختر ورقة لفتح الدراسة':'ثلاث دراسات من ملف الاستوديو'}</span><button type="button" aria-expanded={open} aria-controls="archive-sheets" onClick={event=>{
      setOpen(!open);
      if(!open && event.detail===0) requestAnimationFrame(()=>firstSheet.current?.focus({preventScroll:true}));
    }}>{open?'إغلاق الملف':'فتح الملف'} <b aria-hidden="true">{open?'−':'+'}</b></button></div>
  </figure>;
}
