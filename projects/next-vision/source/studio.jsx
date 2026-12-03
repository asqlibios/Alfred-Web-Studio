import React,{useEffect,useRef,useState} from "react";
import {createRoot} from "react-dom/client";
import {motion,useReducedMotion,useScroll,useTransform,useInView,useMotionValueEvent,AnimatePresence} from "motion/react";
import EmblaCarousel from "embla-carousel";
import {BlurFade} from "./BlurFade";
import {ScrollProgress} from "./ScrollProgress";
import {BentoGrid,BentoGridItem} from "./BentoGrid";
import {ProjectFolder} from "./ProjectFolder";
import {TextEffect} from "./TextEffect";
import {Magnetic} from "./Magnetic";
import {DirectionAwareImage, InteractiveHoverButton} from "./StudioControls";
const links=[["الرئيسية","#home"],["أعمالنا","#works"],["خدماتنا","#services"],["آلية العمل","#process"],["تواصل معنا","#contact"]];
function FloatingNavigation(){
 const [menu,setMenu]=useState(false),[scrolled,setScrolled]=useState(false);
 const reduce=useReducedMotion();
 const {scrollY}=useScroll();
 useMotionValueEvent(scrollY,"change",value=>setScrolled(value>30));
 useEffect(()=>{if(!menu)return;let query=matchMedia("(min-width:901px)");const close=()=>setMenu(false);function escape(e){if(e.key==="Escape"){close();document.querySelector(".menu-toggle")?.focus()}}query.addEventListener("change",close);document.addEventListener("keydown",escape);return()=>{query.removeEventListener("change",close);document.removeEventListener("keydown",escape)}},[menu]);
 const anchors=links.map(([name,href])=><a key={href} href={href} onClick={()=>setMenu(false)}>{name}</a>);
 return <header className={"nv-nav "+(scrolled||menu?"opaque":"")}><div className="nav-inner"><a aria-label="نكست فيجن — الرئيسية" href="#home" className="brand" dir="ltr">NEXT VISION</a><nav aria-label="التنقل الرئيسي" className="nav-links">{anchors}</nav><div className="nav-actions"><button className="nav-quote" data-quote="booth" onClick={()=>setMenu(false)}>اطلب عرض سعر ↙</button><button className="menu-toggle" onClick={()=>setMenu(!menu)} aria-expanded={menu} aria-controls="mobile-menu">{menu?"إغلاق ×":"القائمة ☰"}</button></div></div><AnimatePresence>{menu&&<motion.nav id="mobile-menu" className="mobile-links" aria-label="تنقل الجوال" initial={{opacity:0,y:-8}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-8}} transition={{duration:reduce?0:0.16}}>{anchors}</motion.nav>}</AnimatePresence><ScrollProgress className="progress"/></header>
}
const projects=[
 {slug:'riwaq',name:'جناح الرواق',image:'hf-pavilion',sheet:'hf-blueprint',code:'PAVILION'},
 {slug:'forum',name:'منصّة الملتقى',image:'stage',code:'STAGE'},
 {slug:'majlis',name:'مجلس اللقاء',image:'lounge',code:'LOUNGE'}
];
const services=[
 ['أجنحة المعارض','تصميم الجناح وتصنيعه وتركيبه في موقع المعرض.','hero','booth','PAVILIONS','54% 55%'],
 ['الفعاليات والمؤتمرات','إعداد القاعة وتنظيم استقبال الحضور.','foyer','event','EVENTS','center'],
 ['المسارح والشاشات','توزيع المنصّة وشاشات العرض.','stage','event','STAGING','70% 45%'],
 ['الصوت والإضاءة','توجيه الضوء والصوت داخل القاعة.','lighting','event','AUDIO / VISUAL','center'],
 ['الأثاث والضيافة','جلسات استقبال ومساحات للاجتماع.','lounge','booth','HOSPITALITY','center']
];
function Services(){
 return <BentoGrid className="bento-grid design-services">{services.map(([name,copy,image,kind,english,position])=>
   <BentoGridItem key={name} className="bento-cell" header={<DirectionAwareImage src={image} position={position}/>}
     icon={<span lang="en" dir="ltr" className="service-code">{english}</span>}
     title={<button type="button" data-quote={kind} data-reference={name}>{name}<span className="service-arrow" aria-hidden="true">↙</span></button>} description={<p>{copy}</p>}/>
 )}</BentoGrid>;
}
function Introduction(){
 const ref=useRef(null);
 const seen=useInView(ref,{once:true,margin:'0px 0px -4% 0px'});
 const reduced=useReducedMotion();
 const title='من هوية على الورق،\nإلى مساحة تُعاش.';
 const sample=<div className="material-sample"><span aria-hidden="true"></span><p>من ملف الرواق<br/><strong>تفصيل الكسوة والإضاءة</strong></p></div>;
 return <div ref={ref} className="intro-spread">
   <div className="intro-copy"><div className="section-tag">عن الاستوديو <em>STUDIO</em></div>
     <div className="intro-words">{reduced?<h2>{title}</h2>:<TextEffect as="h2" per="line" preset="slide" trigger={seen} segmentWrapperClassName="line-mask" segmentTransition={{duration:.65,ease:[.2,.75,.2,1]}}>{title}</TextEffect>}</div>
     <p className="intro-body">تبدأ مساحة العرض من سؤال بسيط: ماذا تريد أن يختبره الزائر؟ من مسار الدخول إلى خامة الجدار، يجمع الجناح بين هوية العلامة واحتياجات الفريق الذي يستقبله.</p>
     {reduced?sample:<BlurFade inView duration={.5} blur="2px">{sample}</BlurFade>}
   </div><ProjectFolder projects={projects}/>
 </div>;
}
function GalleryIndex({slider}){
 const [active,setActive]=useState(slider.selectedScrollSnap());
 useEffect(()=>{
   const update=()=>setActive(slider.selectedScrollSnap());
   slider.on('select',update).on('reInit',update);
   return ()=>{slider.off('select',update).off('reInit',update);};
 },[slider]);
 return <nav aria-label="فهرس دراسات المشاريع" className="gallery-index">
   {projects.map(({name,code,image},i)=><button key={code} type="button" aria-pressed={active===i}
     onClick={()=>slider.scrollTo(i,matchMedia('(prefers-reduced-motion:reduce)').matches)}>
     <picture>{image==='hf-pavilion'&&<source media="(max-width:750px)" srcSet="assets/hf-pavilion-1200.webp"/>}<img src={'assets/'+image+'.webp'} alt="" loading="lazy"/></picture><span><small lang="en" dir="ltr">{code}</small><strong>{name}</strong></span>
     <b aria-hidden="true">{String(i+1).padStart(2,'0')}</b>
   </button>)}
 </nav>;
}
function Inquiry(){
 const reduced=useReducedMotion();
 const primary=<InteractiveHoverButton data-quote="booth">اطلب عرض سعر</InteractiveHoverButton>;
 return <div className="inquiry-spread">
   <div className="inquiry-copy"><div className="section-tag">ابدأ مشروعك <em>PROJECT INQUIRY</em></div>
     <h2>معرضك القادم<br/>يبدأ <span>من هنا.</span></h2>
     <div className="inquiry-actions">{!reduced&&matchMedia('(hover:hover) and (pointer:fine)').matches?<Magnetic intensity={.13} range={130} springOptions={{stiffness:170,damping:22}}>{primary}</Magnetic>:primary}
       <button className="inquiry-event" data-quote="event">أخطّط لفعالية <span aria-hidden="true">↙</span></button>
     </div></div>
   <figure className="inquiry-image"><img src="assets/lounge.webp" alt="تفصيل تصوّري لخامات جلسة استقبال" loading="lazy"/><figcaption>مجلس اللقاء <span dir="ltr" lang="en">MATERIAL DETAIL</span></figcaption></figure>
 </div>;
}
function FooterWord(){
 const ref=useRef(null);
 const reduced=useReducedMotion();
 const {scrollYProgress}=useScroll({target:ref,offset:['start end','end end']});
 const y=useTransform(scrollYProgress,[0,1],['24%','0%']);
 return <span ref={ref} role="img" aria-label="NEXT VISION" className="footer-kinetic"><motion.span aria-hidden="true" style={reduced?undefined:{y}}>NEXT</motion.span><motion.span aria-hidden="true" style={reduced?undefined:{y}}>VISION</motion.span></span>;
}
createRoot(document.getElementById("navigation")).render(<FloatingNavigation/>);
createRoot(document.getElementById("intro")).render(<Introduction/>);
createRoot(document.getElementById("bento")).render(<Services/>);
createRoot(document.getElementById("contact")).render(<Inquiry/>);
createRoot(document.querySelector(".footer-word")).render(<FooterWord/>);
const view=document.querySelector(".viewport");
const prev=document.getElementById("prev"),next=document.getElementById("next");
const slider=EmblaCarousel(view,{direction:"rtl",align:"start",containScroll:"trimSnaps",duration:matchMedia("(prefers-reduced-motion: reduce)").matches?0:23});
const counter=document.createElement('span');
counter.className='gallery-counter';counter.dir='ltr';counter.setAttribute('aria-hidden','true');
prev.parentElement.prepend(counter);
const index=document.createElement('div');index.className='gallery-index-wrap pad';
view.after(index);createRoot(index).render(<GalleryIndex slider={slider}/>);
function update(){
 prev.disabled=!slider.canScrollPrev();next.disabled=!slider.canScrollNext();
 const i=slider.selectedScrollSnap();
 document.getElementById("gallery-status").textContent="التصوّر "+(i+1)+" من "+projects.length;
 counter.textContent=String(i+1).padStart(2,'0')+' / '+String(projects.length).padStart(2,'0');
 slider.slideNodes().forEach((slide,index)=>slide.classList.toggle('slide-current',index===i));
}
prev.onclick=()=>slider.scrollPrev();next.onclick=()=>slider.scrollNext();slider.on("select",update).on("reInit",update);update();
