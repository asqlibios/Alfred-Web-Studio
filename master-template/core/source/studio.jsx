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
const brand = window.SITE_BRAND;
const links = brand.links.filter(([, href]) => document.querySelector(href));
function FloatingNavigation(){
 const [menu,setMenu]=useState(false),[scrolled,setScrolled]=useState(false);
 const reduce=useReducedMotion();
 const {scrollY}=useScroll();
 useMotionValueEvent(scrollY,"change",value=>setScrolled(value>30));
 useEffect(()=>{if(!menu)return;let query=matchMedia("(min-width:901px)");const close=()=>setMenu(false);function escape(e){if(e.key==="Escape"){close();document.querySelector(".menu-toggle")?.focus()}}query.addEventListener("change",close);document.addEventListener("keydown",escape);return()=>{query.removeEventListener("change",close);document.removeEventListener("keydown",escape)}},[menu]);
 const anchors=links.map(([name,href])=><a key={href} href={href} onClick={()=>setMenu(false)}>{name}</a>);
 return <header className={"nv-nav "+(scrolled||menu?"opaque":"")}><div className="nav-inner"><a aria-label={brand.identity.name} href={document.getElementById("home") ? "#home" : "#main"} className="brand" dir="ltr">{brand.identity.wordmark}</a><nav aria-label="التنقل الرئيسي" className="nav-links">{anchors}</nav><div className="nav-actions"><button className="nav-quote" data-quote={brand.quote[0].id} onClick={()=>setMenu(false)}>اطلب عرض سعر ↙</button><button className="menu-toggle" onClick={()=>setMenu(!menu)} aria-expanded={menu} aria-controls="mobile-menu">{menu?"إغلاق ×":"القائمة ☰"}</button></div></div><AnimatePresence>{menu&&<motion.nav id="mobile-menu" className="mobile-links" aria-label="تنقل الجوال" initial={{opacity:0,y:-8}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-8}} transition={{duration:reduce?0:0.16}}>{anchors}</motion.nav>}</AnimatePresence><ScrollProgress className="progress"/></header>
}
const projects = brand.items;
const services = brand.services;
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
 const title=brand.copy.introTitle;
 const sample=<div className="material-sample"><span aria-hidden="true"></span><p>{brand.copy.sampleLabel}<br/><strong>{brand.copy.sampleDetail}</strong></p></div>;
 return <div ref={ref} className="intro-spread">
   <div className="intro-copy"><div className="section-tag">{brand.copy.introEyebrow} <em>STUDIO</em></div>
     <div className="intro-words">{reduced?<h2>{title}</h2>:<TextEffect as="h2" per="line" preset="slide" trigger={seen} segmentWrapperClassName="line-mask" segmentTransition={{duration:.65,ease:[.2,.75,.2,1]}}>{title}</TextEffect>}</div>
     <p className="intro-body">{brand.copy.introText}</p>
     {reduced?sample:<BlurFade inView duration={.5} blur="2px">{sample}</BlurFade>}
   </div>{brand.sections.works && projects.length > 0 && <ProjectFolder projects={projects}/>}
 </div>;
}
function GalleryIndex({slider}){
 const [active,setActive]=useState(slider.selectedScrollSnap());
 useEffect(()=>{
   const update=()=>setActive(slider.selectedScrollSnap());
   slider.on('select',update).on('reInit',update);
   return ()=>{slider.off('select',update).off('reInit',update);};
 },[slider]);
 return <nav aria-label={brand.copy.worksLabel} className="gallery-index">
   {projects.map(({name,code,image},i)=><button key={code} type="button" aria-pressed={active===i}
     onClick={()=>slider.scrollTo(i,matchMedia('(prefers-reduced-motion:reduce)').matches)}>
     <picture>{projects[i].smallImage&&<source media="(max-width:750px)" srcSet={projects[i].smallImage}/>}<img src={brand.image(image)} alt="" loading="lazy"/></picture><span><small lang="en" dir="ltr">{code}</small><strong>{name}</strong></span>
     <b aria-hidden="true">{String(i+1).padStart(2,'0')}</b>
   </button>)}
 </nav>;
}
function Inquiry(){
 const reduced=useReducedMotion();
 const primary=<InteractiveHoverButton data-quote={brand.quote[0].id}>اطلب عرض سعر</InteractiveHoverButton>;
 return <div className="inquiry-spread">
   <div className="inquiry-copy"><div className="section-tag">{brand.copy.ctaEyebrow} <em>PROJECT INQUIRY</em></div>
     <h2>{brand.copy.ctaFirst}<br/>{brand.copy.ctaSecond} <span>{brand.copy.ctaEmphasis}</span></h2>
     <div className="inquiry-actions">{!reduced&&matchMedia('(hover:hover) and (pointer:fine)').matches?<Magnetic intensity={.13} range={130} springOptions={{stiffness:170,damping:22}}>{primary}</Magnetic>:primary}
       <button className="inquiry-event" data-quote={(brand.quote[1] || brand.quote[0]).id}>{brand.copy.ctaSecondary} <span aria-hidden="true">↙</span></button>
     </div></div>
   <figure className="inquiry-image"><img src={brand.media.cta} alt={brand.copy.ctaImageAlt} loading="lazy"/><figcaption>{brand.copy.ctaImageLabel} <span dir="ltr" lang="en">MATERIAL DETAIL</span></figcaption></figure>
 </div>;
}
function FooterWord(){
 const ref=useRef(null);
 const reduced=useReducedMotion();
 const {scrollYProgress}=useScroll({target:ref,offset:['start end','end end']});
 const y=useTransform(scrollYProgress,[0,1],['24%','0%']);
 return <span ref={ref} role="img" aria-label={brand.identity.wordmark} className="footer-kinetic"><motion.span aria-hidden="true" style={reduced?undefined:{y}}>{brand.identity.wordmark.split(" ")[0]}</motion.span><motion.span aria-hidden="true" style={reduced?undefined:{y}}>{brand.identity.wordmark.split(" ").slice(1).join(" ")}</motion.span></span>;
}
{ const mount = document.getElementById("navigation"); if (mount) createRoot(mount).render(<FloatingNavigation/>); }
{ const mount = document.getElementById("intro"); if (mount) createRoot(mount).render(<Introduction/>); }
{ const mount = document.getElementById("bento"); if (mount) createRoot(mount).render(<Services/>); }
{ const mount = document.getElementById("contact"); if (mount) createRoot(mount).render(<Inquiry/>); }
{ const mount = document.querySelector(".footer-word"); if (mount) createRoot(mount).render(<FooterWord/>); }
const view=document.querySelector(".viewport");
if (view) {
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
 document.getElementById("gallery-status").textContent=brand.copy.itemSingular+" "+(i+1)+" من "+projects.length;
 counter.textContent=String(i+1).padStart(2,'0')+' / '+String(projects.length).padStart(2,'0');
 slider.slideNodes().forEach((slide,index)=>slide.classList.toggle('slide-current',index===i));
}
prev.onclick=()=>slider.scrollPrev();next.onclick=()=>slider.scrollNext();slider.on("select",update).on("reInit",update);update();

}
