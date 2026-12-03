(() => {
  "use strict";
  const hero=document.querySelector(".nv-hero");
  if(!hero)return;
  const track=hero.closest(".nv-hero-track"),host=hero.querySelector(".nv-webgl");
  const photo=hero.querySelector(".nv-cinema-img"),fallback=hero.querySelector(".nv-stage-fallback img");
  const film=hero.querySelector(".nv-cinema-film"), buttons=[...hero.querySelectorAll("[data-hero-view]")];
  const viewCode=hero.querySelector(".nv-view-code"), views=["MODEL","EXPLODED","SPATIAL"];
  const modelPosters=["assets/hero-model.webp","assets/hero-exploded.webp"];
  const sceneImage=hero.dataset.still||"assets/hero.webp";
  const prefersMotion=matchMedia("(min-width:751px) and (min-height:560px) and (prefers-reduced-motion:no-preference)");
  let current=-1,engine=null,scriptReady=null,token=0,loadingEngine=false;
  let disableGPU=false,visible=true,progress=0,playFrom=null,pendingPlay=false;
  function imageOrFallback(img,url){
    img.onerror=()=>{img.onerror=null;img.removeAttribute("srcset");img.src="assets/hero.webp";};
    if(img.getAttribute("src")!==url)img.src=url;
  }
  imageOrFallback(photo,sceneImage);
  function loadFilm(){
    if(engine&&hero.dataset.film&&!film.hasAttribute("src")){
      film.preload="auto";
      film.src=hero.dataset.film;
    }
  }
  function updateFilm(p){
    progress=p;
    if(p>=.35&&visible)loadFilm();
    if(playFrom!==null)return;
    const duration=film.duration;
    if(!Number.isFinite(duration)||!visible||!prefersMotion.matches)return;
    const target=Math.min(duration-.05,Math.max(0,(p-.56)/.44)*duration);
    if(Math.abs(film.currentTime-target)>.08&&!film.seeking)film.currentTime=target;
  }
  film.addEventListener("loadeddata",()=>{film.classList.add("nv-film-ready");updateFilm(progress);});
  film.addEventListener("seeked",()=>updateFilm(progress));
  film.addEventListener("error",()=>film.classList.remove("nv-film-ready"));
  function phase(i){
    current=i;hero.dataset.view=String(i);viewCode.textContent=views[i]||"PERSPECTIVE";
    for(const [k,button] of buttons.entries())button.setAttribute("aria-pressed",String(k===i));
    if(hero.dataset.renderer!=="webgl"){
      if(modelPosters[i])imageOrFallback(fallback,modelPosters[i]);
      hero.style.setProperty("--nv-reveal",String(i===2||i===-1?1:0));
      hero.style.setProperty("--nv-position",String(Math.max(0,i)*46)+"%");
    }
  }
  function stopFilm(){
    playFrom=null;pendingPlay=false;film.pause();
  }
  function playRequestedFilm(){
    if(pendingPlay&&engine&&film.hasAttribute("src")&&!film.error){
      pendingPlay=false;
      playFrom=scrollY;film.currentTime=0;
      film.play().catch(()=>{playFrom=null;updateFilm(progress);});
    }
  }
  function select(i){
    stopFilm();phase(i);
    pendingPlay=i===2;
    if(!engine)configure();
    if(engine)engine.select(i);
    if(i===2){loadFilm();playRequestedFilm();}
  }
  window.addEventListener("scroll",()=>{
    if(!engine&&scrollY>0&&visible&&prefersMotion.matches&&!disableGPU)configure();
    if(playFrom!==null&&Math.abs(scrollY-playFrom)>30){stopFilm();updateFilm(progress);}
  },{passive:true});
  buttons.forEach((button,i)=>{
    button.addEventListener("click",()=>select(i));
    button.addEventListener("keydown",event=>{
      const key=event.key;
      const next=key==="ArrowLeft"?(i+1)%3:key==="ArrowRight"?(i+2)%3:key==="Home"?0:key==="End"?2:null;
      if(next!==null){event.preventDefault();buttons[next].focus();select(next);}
    });
  });
  function load(){
    if(!scriptReady)scriptReady=new Promise((resolve,reject)=>{
      const script=document.createElement("script");
      script.src="vendor/hero-engine.js";script.onload=()=>resolve(window.NVHeroEngine);script.onerror=reject;
      document.head.append(script);
    });
    return scriptReady;
  }
  function still(){
    stopFilm();
    if(engine){engine.destroy();engine=null;}
    track.classList.remove("nv-scroll-scene");
    hero.dataset.renderer="still";phase(current);
    if(film.hasAttribute("src")){film.removeAttribute("src");film.load();film.classList.remove("nv-film-ready");}
  }
  async function configure(){
    if(!prefersMotion.matches||navigator.connection?.saveData||disableGPU){
      token++;loadingEngine=false;still();return;
    }
    if(engine||loadingEngine)return;
    const generation=++token;
    loadingEngine=true;
    try{
      const lib=await load();
      if(generation!==token)return;
      track.classList.add("nv-scroll-scene");hero.dataset.renderer="webgl";
      engine=lib.mount({host,hero,track,stage:current<0?null:current,onStage:phase,onProgress(p){hero.style.setProperty("--nv-position",p*92+"%");updateFilm(p);},onLost(){disableGPU=true;still();}});
      if(current===2||progress>=.35)loadFilm();
      playRequestedFilm();
    }catch(error){disableGPU=true;still();}
    finally{if(generation===token)loadingEngine=false;}
  }
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible)updateFilm(progress);else stopFilm();}).observe(hero);
  prefersMotion.addEventListener("change",configure);
  phase(-1);
  if(prefersMotion.matches&&!navigator.connection?.saveData)track.classList.add("nv-scroll-scene");
  function prepareAfterPaint(){
    if("requestIdleCallback" in window)requestIdleCallback(configure,{timeout:750});
    else setTimeout(configure,0);
  }
  if(photo.complete)prepareAfterPaint();
  else {
    photo.addEventListener("load",prepareAfterPaint,{once:true});
    photo.addEventListener("error",prepareAfterPaint,{once:true});
  }
})();
