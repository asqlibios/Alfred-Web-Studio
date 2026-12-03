/* Private projection room: the timeline controls the actual delivered architectural film. */
(() => {
  const buildRoom = () => {
    const section = document.querySelector('#assembly');
    const sketch = section?.querySelector('.nv-a-inner');
    if (!sketch) return;
    const details = document.createElement('details');
    details.className = 'drawing-drawer';
    details.innerHTML = '<summary>استكشف الرسم الهندسي يدويًا <span aria-hidden="true">＋</span></summary>';
    sketch.before(details);
    details.append(sketch);
    const room = document.createElement('div');
    room.className = 'projection';
    room.innerHTML = `<header><div><p class="nv-kicker" dir="ltr" lang="en">ASSEMBLY FILM</p><h2>${SITE_BRAND.escape(SITE_BRAND.copy.projectionTitle)}<span>.</span></h2></div><p>${SITE_BRAND.escape(SITE_BRAND.copy.projectionText)}</p></header>
      <figure class="projection-frame"><video muted playsinline preload="none" aria-label="فيلم توضيحي لتحوّل الجناح من المخطط إلى البناء المكتمل"></video>
      <figcaption><span>${SITE_BRAND.escape(SITE_BRAND.copy.projectionBadge)}</span><output class="time" dir="ltr">00:00</output></figcaption></figure>
      <div class="projection-desk"><div class="transport"><button type="button" data-play>تشغيل التجميع ◀</button><button type="button" data-reverse>عرض التفكيك ⟲</button></div>
      <div class="film-rail"><div class="film-strip" aria-hidden="true"></div><input type="range" min="0" max="1000" value="0" aria-label="موضع اللقطة في فيلم الجناح"></div>
      <div class="film-keys"><button data-at="0">المخطط</button><button data-at=".50">الهيكل</button><button data-at="1">الجناح المكتمل</button></div></div>`;
    details.before(room);
    const video = room.querySelector('video');
    const slider = room.querySelector('input');
    const play = room.querySelector('[data-play]');
    const reverse = room.querySelector('[data-reverse]');
    const time = room.querySelector('.time');
    const frame = room.querySelector('.projection-frame');
    let direction = 0, raf = 0, previous = 0, pending = 0, pendingDirection = 0, ready = false;
    const duration = () => Math.max(0,(video.duration||0) - 0.045);
    const clock = sec => '00:'+String(Math.floor(sec)).padStart(2,'0');
    const paint = () => {
      if (!ready) return;
      const pos = Math.min(1, video.currentTime / (duration()||1));
      slider.value = Math.round(pos*1000);
      slider.style.setProperty('--pos',(pos*100)+'%');
      time.value = clock(video.currentTime)+' / '+clock(video.duration);
      slider.setAttribute('aria-valuetext', Math.round(pos*100)+'٪');
    };
    function seek(pos) {
      pending = pos;
      if (!ready) return;
      video.currentTime = Math.min(duration(), Math.max(0,pos*duration()));
      paint();
    }
    function stop() {
      direction = 0;
      pendingDirection = 0;
      video.pause(); cancelAnimationFrame(raf);
      play.textContent='تشغيل التجميع ◀'; reverse.textContent='عرض التفكيك ⟲';
    }
    function runReverse(ts) {
      if(direction!==-1)return;
      const elapsed=Math.min(.15,(ts-previous)/1000);
      if(elapsed>.075&&!video.seeking){
        video.currentTime=Math.max(0,video.currentTime-elapsed);
        previous=ts;paint();
      }
      if(video.currentTime<=.02){stop();return}
      raf=requestAnimationFrame(runReverse);
    }
    function start(dir) {
      if(!ready){pendingDirection=dir;load();return}
      if(direction===dir){stop();return}
      stop();direction=dir;
      if(dir===1){if(video.currentTime>=duration()-.1)seek(0);play.textContent='إيقاف مؤقت Ⅱ';video.play().catch(stop)}
      else {if(video.currentTime<.12)seek(1);previous=performance.now();reverse.textContent='إيقاف التفكيك Ⅱ';raf=requestAnimationFrame(runReverse)}
    }
    function load(){
      if(video.hasAttribute('src'))return;
      room.classList.add('projection-near');
      video.poster=SITE_BRAND.media.blueprint;
      video.preload='auto';
      video.src=SITE_BRAND.media.film;
    }
    video.addEventListener('loadedmetadata',()=>{ready=true;seek(pending);paint()});
    video.addEventListener('loadeddata',()=>{if(pendingDirection)start(pendingDirection)});
    video.addEventListener('timeupdate',paint);
    video.addEventListener('seeked',paint);
    video.addEventListener('ended',stop);
    video.addEventListener('error',()=>{stop();room.querySelector('.projection-desk').hidden=true;details.open=true});
    play.onclick=()=>start(1);reverse.onclick=()=>start(-1);
    slider.oninput=()=>{const pos=Number(slider.value)/1000;stop();load();seek(pos)};
    for(const key of room.querySelectorAll('[data-at]'))key.onclick=()=>{stop();load();seek(Number(key.dataset.at))};
    // Load only when the projection room approaches the viewport.
    const observer=new IntersectionObserver(entries=>{for(const e of entries){if(e.isIntersecting)load();else if(direction)stop()}},{rootMargin:'150px'});
    observer.observe(frame);
    document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
    details.addEventListener('toggle',()=>{if(details.open)dispatchEvent(new Event('resize'))});
  };
  document.addEventListener('DOMContentLoaded',buildRoom,{once:true});
})();
