import React, {useMemo, useRef, useState} from 'react';
import {createRoot} from 'react-dom/client';
import {AnimatePresence,motion,useInView,useReducedMotion} from 'motion/react';
import Folder from './creative/Folder.jsx';
import {ProArchive} from './creative/ProArchive.jsx';
import {Compare} from './creative/Compare.jsx';
import {BorderBeam} from './creative/BorderBeam.tsx';
import {TextEffect} from './creative/TextEffect.tsx';
import RevealText from './creative/RevealText.tsx';

const {projects} = window.SITE_BRAND;
const categories = ['الكل', ...new Set(projects.map(project => project.category))];
const numeral = value => String(value).padStart(2,'0');

function ProjectViewer() {
  const reduced = useReducedMotion();
  const [category,setCategory] = useState('الكل');
  const [active,setActive] = useState(0);
  const [direction,setDirection] = useState(1);
  const panorama = useRef(null);
  const list = useMemo(() => projects.filter(project => category === 'الكل' || project.category === category),[category]);
  const project = list[active];
  const select = index => {
    setDirection(index > active ? 1 : -1);
    setActive(index);
  };
  const resetTilt = () => {
    panorama.current.style.removeProperty('--tilt-x');
    panorama.current.style.removeProperty('--tilt-y');
  };
  function tilt(event) {
    if (event.pointerType !== 'mouse' || reduced) return;
    const bounds = panorama.current.getBoundingClientRect();
    panorama.current.style.setProperty('--tilt-y',((event.clientX-bounds.left)/bounds.width-.5)*4+'deg');
    panorama.current.style.setProperty('--tilt-x',(-((event.clientY-bounds.top)/bounds.height-.5))*3+'deg');
  }
  function handleKeys(event) {
    const options = {ArrowLeft:(active+1)%list.length, ArrowRight:(active+list.length-1)%list.length, Home:0, End:list.length-1};
    const index = options[event.key];
    if (index === undefined) return;
    event.preventDefault();
    select(index);
    event.currentTarget.querySelectorAll('[data-project-choice]')[index]?.focus();
  }
  const folderItems = useMemo(() => projects.map(item=>({title:item.title,image:item.built,alt:item.title,href:item.href})),[]);
  return <div className="creative-projects">
    <div className="project-filter" role="group" aria-label="تصنيف الأعمال">{categories.map(item=>
      <button type="button" key={item} aria-pressed={item===category} onClick={()=>{setCategory(item);setActive(0);setDirection(1);}}>{item}</button>)}</div>
    <div className="project-edit">
      <div className="project-screen-frame" onPointerMove={tilt} onPointerLeave={resetTilt} ref={panorama}>
        <div className="project-screen">
          <AnimatePresence initial={false} mode="sync">
            <motion.a className="project-shot" href={project.href} key={project.id}
              aria-label={'فتح تفاصيل '+project.title}
              initial={reduced ? false : {clipPath:direction > 0 ? 'inset(0 100% 0 0)' : 'inset(0 0 0 100%)',opacity:.65}}
              animate={{clipPath:'inset(0 0% 0 0)',opacity:1,zIndex:2}}
              exit={{zIndex:1,opacity:0}}
              transition={{duration:reduced ? 0 : .57,ease:[.22,.78,.20,1]}}>
              <img src={project.built} alt={'تنفيذ منشور — '+project.title} decoding="async"/>
            </motion.a>
          </AnimatePresence>
          <span className="project-shot-source">تنفيذ منشور · Sevent</span>
          <span className="project-index-count" dir="ltr">{numeral(active+1)} / {numeral(list.length)}</span>
        </div>
      </div>
      <div className="project-edit-side">
        <div className="project-screen-title" aria-live="polite"><p>{project.category}</p><h3>{project.title}</h3><a href={project.href}>التصميم والتنفيذ ↙</a></div>
        <div className="project-rail" role="group" aria-label="التنقل بين المشاريع" onKeyDown={handleKeys}>
          {list.map((entry,index)=><button type="button" key={entry.id} data-project-choice
            aria-pressed={active===index} onClick={()=>select(index)}>
            <span dir="ltr">{numeral(index+1)}</span><img src={entry.thumbnail} alt="" loading="lazy" decoding="async"/><strong>{entry.title}</strong>
          </button>)}
        </div>
      </div>
    </div>
    {!reduced && <aside className="case-folder"><div><h3>ملف المشاريع</h3><p>افتح الملف واختر ورقة للانتقال إلى المشروع.</p></div>
      <Folder label="أعمال الاحتراف" items={folderItems} mode="flap" variant="solid" size={.77}
        color="#315746" paperColor="#F1E4C4" intro={false} zoomOnClick={false} draggable={false}
        tabPosition="right" onItemClick={item=>{if(item?.href) location.href=item.href;}}/>
    </aside>}
  </div>;
}

function FocusBeam() {
  const ref = useRef(null);
  const inView = useInView(ref);
  const reduced = useReducedMotion();
  return <span className="planner-light" aria-hidden="true" ref={ref}>
    {inView && !reduced && <BorderBeam size={90} duration={7} colorFrom="#F1E4C4" colorTo="#C5A052"/>}
  </span>;
}

function mount(selector, node) {
  const target=document.querySelector(selector);
  if(target) createRoot(target).render(node);
}
const comparison=document.querySelector('[data-compare-mount]');
if(comparison){
  const trigger = document.querySelector('[data-project-view=compare]');
  if(trigger) trigger.hidden = false;
  createRoot(comparison).render(<Compare firstImage={comparison.dataset.design} secondImage={comparison.dataset.built}
    firstAlt="التصميم المنشور" secondAlt="التنفيذ المنشور" initialSliderPercentage={52}/>);
}
mount('#creative-portfolio', <ProjectViewer/>);
mount('#creative-featured', <ProArchive projects={[projects[0], projects[2], projects[4]]}/>);
mount('#creative-title', <TextEffect per="line" as="span" preset="slide" segmentWrapperClassName="title-mask">{'من التصميم\nإلى التنفيذ.'}</TextEffect>);
mount('#creative-process-label', <RevealText triggerOnView direction="up">من الطلب إلى الموقع</RevealText>);
mount('#creative-planner-light', <FocusBeam/>);

