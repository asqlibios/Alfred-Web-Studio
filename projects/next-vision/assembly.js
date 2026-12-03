/* The same projected geometry underlies all three views of the pavilion. */
(() => {
  "use strict";
  const stages = [
    ["المخطط", "نحدد المدخل ومسار الزائر وموقع الاستقبال على شبكة واحدة.", "AXONOMETRIC STUDY"],
    ["النموذج", "تنفصل طبقات السقف والكسوة لتظهر علاقتها بالهيكل الداخلي.", "EXPLODED ASSEMBLY"],
    ["الجناح المكتمل", "تجتمع الكسوة الحجرية والشرائح المعدنية حول مساحة استقبال مفتوحة.", "MATERIAL STUDY"]
  ];
  const processSteps = [
    ["فهم الاحتياج", "نبدأ باسم المعرض ومساحة الجناح وما تريد أن يفعله الزائر عند دخوله. من هذه التفاصيل نكتب موجز المشروع.", "موجز المشروع", "BRIEF"],
    ["التصميم", "نرسم مسار الحركة ونوزّع مناطق العرض والاستقبال. ترى الشكل والخامات في نموذج واضح قبل اعتماد التصميم.", "مخطط ونموذج بصري", "DESIGN"],
    ["التصنيع", "نحوّل التصميم المعتمد إلى قطع قابلة للتجميع، ونراجع أبعاد الهيكل والخامات ومواضع الإضاءة في الورشة.", "أجزاء جاهزة للتركيب", "FABRICATION"],
    ["التركيب", "نجمع الأجزاء في موقع المعرض، ونختبر الإضاءة والشاشات ونراجع تفاصيل التشطيب قبل تسليم الجناح.", "جناح جاهز للاستقبال", "INSTALLATION"]
  ];
  const clamp = value => Math.min(1, Math.max(0, value));
  const digits = n => String(n).padStart(2, "0");
  const pt = ([x,y,z]) => [272 + x*27.2 - y*17.5, 249 + x*3.85 + y*9.0 - z*31.5].map(value=>value.toFixed(1)).join(",");
  const points = arr => arr.map(pt).join(" ");
  const poly = (arr, type) => '<polygon class="' + type + '" points="' + points(arr) + '"/>';
  const edge = (arr, type = "") => '<polyline class="' + type + '" points="' + points(arr) + '"/>';
  function block(x,y,z,w,d,h,material) {
    const a=[x,y,z+h], b=[x+w,y,z+h], c=[x+w,y+d,z+h], e=[x,y+d,z+h];
    return '<g class="nv-part nv-'+material+'">' + poly([a,b,c,e],"nv-top") +
      poly([b,c,[x+w,y+d,z],[x+w,y,z]],"nv-side") +
      poly([e,c,[x+w,y+d,z],[x,y+d,z]],"nv-front")+'</g>';
  }
  function model() {
    const range = (n,fn) => Array.from({length:n},(_,i)=>fn(i)).join("");
    const grid = range(22,i=>edge([[i-2,-2,0],[i-2,9.5,0]])) + range(13,i=>edge([[-1,i-2,0],[18.7,i-2,0]]));
    const slab = block(-.45,-.4,-.25,18,8.8,.25,"floor");
    const floorGrout = range(12,i=>edge([[i*1.5,0,.01],[i*1.5,8,.01]])) + range(6,i=>edge([[0,i*1.5,.01],[17,i*1.5,.01]]));
    const fins = range(37,i=>(i%13<8) ? block(.65+i*.43,.7,0,.105,1.02,4.01,"bronze") : "");
    const partition = block(.1,.12,0,16.8,.23,4.03,"bronze");
    const furniture = block(9.7,2.8,0,4.5,.9,.44,"seat") + block(9.7,2.8,.44,4.5,.25,.32,"seat") +
      block(11,4.35,0,2.15,.55,.34,"bronze") + block(14.5,2.7,0,1.2,.95,.46,"seat") +
      block(1.9,5.7,0,3.7,.88,1.05,"stone");
    const trunk = edge([[8.1,4.9,.3],[8.06,4.88,1.48],[8.22,4.83,2.1],[8.18,4.81,2.55]],"nv-trunk");
    const twigs = range(36,i=>{
      const angle = i*2.39996, r = .55 + .66*Math.sqrt((i+.5)/36);
      const tip=[8.12+Math.cos(angle)*r,4.85+Math.sin(angle)*r,2.18+Math.sin(i*1.93)*.4];
      return edge([[8.08,4.87,1.35+(i%5)*.12],[(tip[0]+8.13)/2,(tip[1]+4.84)/2,tip[2]-.27],tip],"nv-branch")+
        range(6,j=>{const u=[tip[0]+.14*Math.cos(j+i),tip[1]+.20*Math.sin(j+i),tip[2]+.12*Math.sin(j*3+i)];
          return edge([tip,u,[u[0]+.09,u[1]-.04,u[2]+.06]],"nv-leaf");});
    });
    const planted = block(7.4,4.05,0,1.63,1.6,.34,"stone") + trunk + twigs;
    const supports = block(.12,.25,0,.49,7.65,4.03,"stone") + block(16.16,.3,0,.43,3.85,4.03,"bronze");
    const canopy = block(-.15,-.1,4.03,17.48,8.14,.48,"stone");
    const seams = range(10,i=>edge([[i*1.83,-.1,4.52],[i*1.83,8.04,4.52],[i*1.83,8.04,4.03]],"nv-joint"));
    const dims = edge([[0,9.8,0],[17,9.8,0]])+edge([[-1.6,0,0],[-1.6,8,0]])+
      range(2,i=>edge([[i*17,9.48,0],[i*17,10.12,0]])+edge([[-1.95,i*8,0],[-1.25,i*8,0]]));
    return '<svg class="nv-model" viewBox="70 40 735 377" preserveAspectRatio="xMidYMid meet" aria-hidden="true">' +
      '<defs><linearGradient id="nv-rock" x2=".3" y2="1"><stop stop-color="#ded5c7"/><stop offset="1" stop-color="#ac987c"/></linearGradient></defs>' +
      '<g class="nv-ground">'+grid+'</g><g>'+slab+'</g><g class="nv-tiles">'+floorGrout+'</g><g class="nv-walls">'+partition+fins+'</g>'+
      '<g class="nv-furniture">'+furniture+planted+'</g><g class="nv-columns">'+supports+'</g><g class="nv-canopy">'+canopy+seams+'</g>'+
      '<g class="nv-dims">'+dims+'</g></svg>';
  }
  function drawing(type) {
    // Four working drawings, each tied to a concrete decision in that phase.
    const bars = (n, fn) => Array.from({length:n}, (_,i)=>fn(i)).join("");
    const plan = '<path d="M56 61h245v117H56z M68 73h220v92H68z M76 82h43v12H76z M225 90h48v15h-48z M210 132h45v11h-45z"/><circle cx="171" cy="113" r="13"/><path stroke-dasharray="3 4" d="M156 191v-45q0-18-24-18h-27m0 0 7-4m-7 4 7 4"/>';
    const elevation = '<path d="M44 162h269 M59 151V68h241v83 M62 80h235 M67 84v67m9-42v42h38v-18H76 M154 150h48v-9h-48z M223 150v-12h38v12"/>'+bars(23,i=>'<path d="M'+(67+i*10)+' 85v40"/>');
    const exploded = '<g transform="translate(0 -17)"><path d="m72 97 155-27 65 18-158 31z m0 0v6l62 22 158-31v-6 M134 119v6"/><g stroke-dasharray="3 4" opacity=".5"><path d="M74 106v72m60-52v70m157-101v70m-64-93v71"/></g><path d="m72 172 155-27 65 18-158 31z m0 0v5l62 23 158-32v-5 M134 194v5"/>'+bars(12,i=>'<path d="m'+(84+i*13)+' '+(151-i*2.25)+'v-29l5 2v28"/>')+'</g>';
    const fitted = '<path d="M46 163h276 M60 155V76h241v79 M67 155V88h226 M59 76l17-13h238v75l-13 17m0-79 13-13 M77 150h43v-17H77z M182 151v-9h36v9 M227 152h47v-12h-47z"/>'+bars(10,i=>'<path d="M'+(80+i*7)+' 93v32"/>')+'<path d="M154 151v-34m0 12-15-14m15 8 12-13m-12 8 1-15"/><path d="m135 112 4-6 10 2 3-9 10 3 6 6-1 7-8 1-6-1-7 4z"/>';
    return '<svg viewBox="0 0 360 220" aria-hidden="true" class="nv-detail-svg"><g class="nv-detail-guides"><path d="M34 49h292M34 177h292M53 32v155M304 32v155"/><path d="M22 23h10m-5-5v10m301 169h10m-5-5v10"/></g><g class="nv-detail-ink">'+[plan,elevation,exploded,fitted][type]+'</g></svg>';
  }
  function init() {
    const assembly = document.querySelector("#assembly"), process = document.querySelector("#process");
    if (!assembly || !process) return;
    assembly.dir = process.dir = "rtl";
    assembly.innerHTML = '<div class="nv-a-inner"><div class="nv-a-sticky"><header class="nv-a-heading"><div><p class="nv-kicker" lang="en" dir="ltr">CONCEPT TO REALITY</p><h2>من المخطط إلى الواقع</h2></div><p>استكشف تحوّل الجناح من خطوط أولى إلى مساحة متكاملة.</p></header>'+
      '<div class="nv-sheet" data-stage="0"><div class="nv-drawing-head"><span>دراسة جناح توضيحي</span><span lang="en" dir="ltr">NV — A.01</span></div>'+
      '<div class="nv-drawing" role="img"><div class="nv-drawing-film"><img src="assets/hf-pavilion.webp" alt="" loading="lazy" decoding="async"></div>'+model()+
      '<div class="nv-caption" lang="en" dir="ltr"></div></div>'+
      '<div class="nv-a-controls"><div class="nv-stage-nav" role="group" aria-label="عرض مرحلة من بناء الجناح">'+stages.map(([name],i)=>'<button type="button" data-view="'+i+'" aria-pressed="false"><i>'+digits(i+1)+'</i><span>'+name+'</span></button>').join("")+
      '</div><p class="nv-explain"></p></div></div></div></div>';
    process.innerHTML = '<div class="nv-process-grid"><div class="nv-process-sticky"><p class="nv-kicker" lang="en" dir="ltr">OUR PROCESS</p><h2>كيف نعمل؟</h2><p class="nv-process-note">مسار عمل مقترح لعرض الفكرة.</p><figure class="nv-detail"><figcaption><span>دراسة توضيحية</span><span class="nv-detail-no" dir="ltr"></span></figcaption><div class="nv-detail-stack">'+processSteps.map((_,i)=>drawing(i)).join("")+'</div></figure></div>'+
      '<ol class="nv-process-list">'+processSteps.map(([name,desc,deliverable,code],i)=>'<li><span class="nv-step-id" dir="ltr">'+digits(i+1)+'</span><div><small lang="en" dir="ltr">'+code+'</small><h3>'+name+'</h3><p>'+desc+'</p><div class="nv-result"><span>المخرج</span>'+deliverable+'</div></div></li>').join("")+'</ol></div>';
    const sheet = assembly.querySelector(".nv-sheet"), detail = process.querySelector(".nv-detail-no");
    const buttons = [...assembly.querySelectorAll("button[data-view]")], rows = [...process.querySelectorAll("li")];
    const sheets = [...process.querySelectorAll(".nv-detail-svg")];
    let active=-1, current=-1, manual=null, queued=false;
    function show(index) {
      if (index===active) return;
      active=index;
      sheet.dataset.stage=String(index);
      sheet.querySelector(".nv-drawing").setAttribute("aria-label", stages[index][0] + " — " + stages[index][1]);
      buttons.forEach((button,i)=>button.setAttribute("aria-pressed", String(i===index)));
      assembly.querySelector(".nv-caption").textContent=stages[index][2];
      assembly.querySelector(".nv-explain").textContent=stages[index][1];
    }
    function track() {
      queued=false;
      const root=assembly.querySelector(".nv-a-inner"), sticky=assembly.querySelector(".nv-a-sticky");
      const top=parseFloat(getComputedStyle(sticky).top)||0;
      const travel=root.offsetHeight-sticky.offsetHeight;
      const progress=clamp((top-root.getBoundingClientRect().top)/Math.max(1,travel));
      const driven = travel>40 && getComputedStyle(sticky).position==="sticky";
      if (manual!==null && Math.abs(window.scrollY-manual)>Math.max(60,innerHeight*.18)) manual=null;
      if (manual===null && driven) show(Math.min(2,Math.floor(progress*3)));
      const threshold=innerHeight*.52;
      let i=0;
      rows.forEach((row,k)=>{if(row.getBoundingClientRect().top<=threshold) i=k;});
      if (i!==current) {
        current=i; rows.forEach((row,k)=>row.classList.toggle("nv-current",k===i));
        sheets.forEach((svg,k)=>svg.classList.toggle("nv-shown",k===i));
        detail.textContent='NV / '+digits(i+1);
      }
    }
    function schedule() {if (!queued) {queued=true; requestAnimationFrame(track);}}
    buttons.forEach((button,i)=>{
      button.addEventListener("click",()=>{manual=window.scrollY;show(i);});
      button.addEventListener("keydown",event=>{
        let next;
        if(event.key==="ArrowLeft") next=(i+1)%3;
        if(event.key==="ArrowRight") next=(i+2)%3;
        if(event.key==="Home") next=0;
        if(event.key==="End") next=2;
        if(next===undefined) return;
        event.preventDefault();buttons[next].focus();buttons[next].click();
      });
    });
    let start=null;
    const paper=assembly.querySelector(".nv-drawing");
    paper.addEventListener("pointerdown",e=>{start=[e.clientX,e.clientY];});
    paper.addEventListener("pointercancel",()=>{start=null;});
    paper.addEventListener("pointerup",e=>{
      if(!start) return;
      const dx=e.clientX-start[0], dy=e.clientY-start[1];start=null;
      if(Math.abs(dx)>45 && Math.abs(dx)>Math.abs(dy)*1.5) buttons[Math.max(0,Math.min(2,active+(dx>0?1:-1)))].click();
    });
    show(0);track();
    window.addEventListener("scroll",schedule,{passive:true});
    window.addEventListener("resize",schedule);
    window.addEventListener("load",schedule);
    if(document.fonts) document.fonts.ready.then(schedule);
  }
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",init,{once:true});
  else init();
})();
