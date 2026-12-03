import * as THREE from "three";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

gsap.registerPlugin(ScrollTrigger);
const mix=THREE.MathUtils.lerp;
const smooth=(a,b,t)=>THREE.MathUtils.smoothstep(t,a,b);
function randomGenerator(seed){
  return ()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296;};
}
function texture(width,height,paint){
  const sheet=document.createElement("canvas");sheet.width=width;sheet.height=height;
  paint(sheet.getContext("2d"));
  const map=new THREE.CanvasTexture(sheet);
  map.colorSpace=THREE.SRGBColorSpace;
  map.anisotropy=4;
  return map;
}
function stoneSurface(){
  const rand=randomGenerator(33);
  return texture(1024,512,ctx=>{
    ctx.fillStyle="#c5b29a";ctx.fillRect(0,0,1024,512);
    for(let row=0;row<630;row++){
      const y=rand()*512;
      ctx.beginPath();ctx.moveTo(0,y);let height=y;
      for(let x=0;x<=1024;x+=20){height+=(rand()-.47)*2.5;ctx.lineTo(x,height);}
      ctx.strokeStyle=rand()>.45?"rgba(91,67,45,"+(rand()*.17)+")":"rgba(254,246,218,"+(rand()*.32)+")";
      ctx.lineWidth=.3+rand()*2.6;ctx.stroke();
    }
    for(let i=0;i<27000;i++){
      const v=rand();ctx.fillStyle=v>.62?"rgba(244,233,211,.19)":"rgba(77,59,42,.14)";
      ctx.fillRect(rand()*1024,rand()*512,.3+rand()*3,.4+rand()*1.1);
    }
  });
}
function pavilion(scene){
  const stoneMap=stoneSurface();
  const mat=(color,roughness=.65,metalness=0,settings={})=>new THREE.MeshStandardMaterial({color,roughness,metalness,...settings});
  const stone=mat("#faf5e8",.71,0,{map:stoneMap,bumpMap:stoneMap,bumpScale:.045});
  const floorMat=mat("#968773",.48), plinth=mat("#504a42",.5,.22);
  const bronze=mat("#9c7550",.28,.79),darkMetal=mat("#383631",.49,.61), soffit=mat("#a99472",.58,.17);
  const fabric=mat("#ded3c2",.86);
  const detail=mat("#645e53",.8),emission=mat("#ffe5af",.35,.1,{emissive:"#ffd8a0",emissiveIntensity:2.7});
  const unit=new THREE.BoxGeometry(1,1,1), root=new THREE.Group();
  root.scale.set(.805,.94,1);scene.add(root);
  const batches=new Map();
  const part=()=>{const group=new THREE.Group();root.add(group);batches.set(group,new Map());return group;};
  const base=part(),frame=part(),roof=part(),louvres=part(),interior=part();
  function box(parent,x,y,z,w,h,d,material,round=0) {
    if(round){
      const mesh=new THREE.Mesh(new RoundedBoxGeometry(w,h,d,2,round),material);
      mesh.position.set(x,y,z);
      mesh.castShadow=mesh.receiveShadow=true;
      parent.add(mesh);
      return;
    }
    const byMaterial=batches.get(parent);
    if(!byMaterial.has(material))byMaterial.set(material,[]);
    byMaterial.get(material).push(new THREE.Matrix4().makeScale(w,h,d).setPosition(x,y,z));
  }
  // Low, stepped travertine podium. The narrow joints read at a grazing angle.
  box(base,0,.035,0,13.6,.17,7.35,plinth);
  box(base,0,.15,0,13.4,.11,7.18,floorMat);
  box(base,0,.23,0,13.15,.06,6.98,stone);
  for(let x=-5.4;x<6.1;x+=1.8)box(base,x,.261,0,.016,.006,6.96,detail);
  for(let z=-2.34;z<3.4;z+=1.16)box(base,0,.261,z,13.13,.006,.012,detail);
  box(roof,0,3.82,-.17,12.48,.32,5.72,stone);
  box(roof,0,3.6,-.17,12.25,.12,5.48,soffit);
  for(let x=-5.2;x<6;x+=1.44){
    box(roof,x,3.982,-.17,.015,.006,5.7,detail);
    box(roof,x,3.82,2.693,.014,.315,.009,detail);
  }
  for(let i=0;i<33;i++)box(roof,-5.8+i*.36,3.512,-.24,.07,.065,5.02,bronze);
  box(roof,0,3.526,2.54,12.21,.034,.038,emission);
  box(roof,-6.04,3.53,-.15,.036,.035,5.29,emission);
  // Freestanding bronze blades carry the cantilever at the left return and rear.
  for(let j=0;j<6;j++){
    box(frame,-5.94,1.92,-2.29+j*.88,.98,3.31,.115,bronze);
    box(frame,-5.94,.295,-2.25+j*.88,1.02,.04,.13,emission);
  }
  for(let j=0;j<15;j++){
    const x=-2.65+j*.48;
    box(louvres,x,1.92,-2.22,.13,3.32,1.04,bronze);
  }
  for(const x of [-2.13,.1,2.44,4]){
    box(louvres,x,.29,-1.73,.23,.045,.12,emission);
    const warm=new THREE.PointLight("#ffbc75",6.8,4,2);warm.position.set(x,.42,-1.30);interior.add(warm);
  }
  box(interior,-2.33,.81,1.27,5.57,1.07,1.11,stone,.025);
  box(interior,-2.33,.285,1.27,5.48,.04,1.07,emission);
  function sofa(x,z,w){
    box(interior,x,.43,z,w,.15,.83,bronze,.04);
    box(interior,x,.57,z,w,.26,.94,fabric,.12);
    box(interior,x,.79,z-.36,w,.32,.27,fabric,.095);
    for(const k of [-1,1])box(interior,x+k*(w*.5-.09),.70,z,.17,.26,.88,fabric,.07);
    for(let i=1;i<Math.round(w/.8);i++)box(interior,x-w/2+i*w/Math.round(w/.8),.702,z,.015,.013,.62,detail);
  }
  sofa(2.15,-1.08,1.20);sofa(4.9,-1.08,1.2);
  function cylinder(parent,x,y,z,r,h,material){
    const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,28),material);
    m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;
  }
  for(const [x,z,r] of [[3.55,-.54,.35]]){
    cylinder(interior,x,.43,z,r*.58,.33,bronze);cylinder(interior,x,.59,z,r,.05,soffit);
  }
  // Subtle diagram for the exploded view, on the same support axes as the built model.
  const coords=[];for(const x of [-5.9,5.8])for(const z of [-2.58,2.31])coords.push(x,3.58,z,x,6.58,z);
  const guideMat=new THREE.LineDashedMaterial({color:"#c7b799",dashSize:.1,gapSize:.09,transparent:true,opacity:0});
  const guides=new THREE.LineSegments(new THREE.BufferGeometry().setAttribute("position",new THREE.Float32BufferAttribute(coords,3)),guideMat);
  guides.computeLineDistances();root.add(guides);
  for(const [group,materials] of batches){
    for(const [material,transforms] of materials){
      const mesh=new THREE.InstancedMesh(unit,material,transforms.length);
      transforms.forEach((transform,index)=>mesh.setMatrixAt(index,transform));
      mesh.castShadow=mesh.receiveShadow=true;
      group.add(mesh);
    }
  }
  return {roof,louvres,interior,frame,guideMat};
}
export function mount({host,hero,stage,track,onProgress,onStage,onLost}){
  const renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:"low-power"});
  renderer.setClearColor(0,0);renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.45));
  renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure=.98;renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate=false;
  const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(32,1,.1,100);
  const pmrem=new THREE.PMREMGenerator(renderer), room=new RoomEnvironment(), environment=pmrem.fromScene(room,.06);
  scene.environment=environment.texture;scene.environmentIntensity=.42;room.dispose();pmrem.dispose();
  const sun=new THREE.DirectionalLight("#fff0d3",2.2);sun.position.set(-5,12,8);sun.castShadow=true;
  sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-12,right:12,top:10,bottom:-10});
  sun.shadow.bias=-.00035;sun.shadow.normalBias=.015;scene.add(sun);
  const rim=new THREE.DirectionalLight("#e4c7a5",1.3);rim.position.set(6,7,-5);scene.add(rim);
  scene.add(new THREE.HemisphereLight("#f2eada","#605342",.86));
  const floor=new THREE.Mesh(new THREE.PlaneGeometry(120,120),new THREE.ShadowMaterial({color:"#000000",opacity:.40}));
  floor.rotation.x=-Math.PI/2;floor.position.y=-.06;floor.receiveShadow=true;scene.add(floor);
  const parts=pavilion(scene);
  const state={phase:stage??0,plate:stage==null?1:0,px:0,py:0};
  let last=-2,raf=0,alive=true,visible=true,manualY=null,lastOpening=-1;
  const cameraTarget=new THREE.Vector3(.18,1.92,0);
  function render(){
    raf=0;if(!alive||!visible||document.hidden)return;
    const p=state.phase,opening=smooth(0,.90,p)*(1-smooth(1.06,1.85,p));
    const reveal=smooth(1.25,1.92,p);
    parts.roof.position.y=opening*2.18;parts.louvres.position.y=opening*.53;
    parts.frame.position.y=opening*.19;parts.interior.position.y=opening*.08;
    parts.guideMat.opacity=opening*.69;
    const theta=mix(-.45,.24,smooth(0,2,p))+state.px*.13;
    const radius=16.55+opening*1.6-1.5*smooth(1,2,p);
    camera.position.set(Math.sin(theta)*radius,5.0+opening*3.15+state.py*.42,Math.cos(theta)*radius);
    cameraTarget.y=1.92+opening*.77;
    camera.lookAt(cameraTarget);
    const plateOpacity=Math.max(reveal,state.plate);
    if(plateOpacity<1){
      if(opening!==lastOpening){
        renderer.shadowMap.needsUpdate=true;
        lastOpening=opening;
      }
      renderer.render(scene,camera);
    }
    const index=state.plate>.80?-1:Math.min(2,Math.max(0,Math.round(p)));
    if(index!==last){last=index;onStage(index);}
    hero.style.setProperty("--nv-reveal",String(plateOpacity));
    hero.style.setProperty("--nv-film-resolution",String(reveal));
    onProgress(p/2);
  }
  function draw(){if(alive&&!raf)raf=requestAnimationFrame(render);}
  function setPhase(value,duration=.72,plate=0){
    gsap.to(state,{phase:value,plate,duration,ease:"power2.out",overwrite:"auto",onUpdate:draw});
  }
  function resize(){
    const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;
    renderer.setSize(w,h,false);camera.aspect=w/h;
    camera.fov=THREE.MathUtils.radToDeg(2*Math.atan(Math.tan(THREE.MathUtils.degToRad(32/2))*Math.max(1,1.72/camera.aspect)));
    camera.updateProjectionMatrix();draw();
  }
  host.appendChild(renderer.domElement);
  const resizeObserver=new ResizeObserver(resize);resizeObserver.observe(host);resize();
  const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible)draw();});observer.observe(hero);
  const trigger=ScrollTrigger.create({trigger:track,start:"top top",end:"bottom bottom",onUpdate:self=>{
    if(manualY!==null&&Math.abs(scrollY-manualY)<Math.max(55,innerHeight*.1))return;
    manualY=null;setPhase(self.progress*2,.24,1-smooth(0,.21,self.progress));
  }});
  function pointer(event){
    if(!visible||event.pointerType==="touch"||event.target.closest("button,a"))return;
    const rect=host.getBoundingClientRect(),x=THREE.MathUtils.clamp((event.clientX-rect.left)/rect.width*2-1,-1,1);
    const y=THREE.MathUtils.clamp((event.clientY-rect.top)/rect.height*2-1,-1,1);
    gsap.to(state,{px:x,py:-y,duration:.45,overwrite:"auto",onUpdate:draw});
  }
  function reset(){gsap.to(state,{px:0,py:0,duration:.55,overwrite:"auto",onUpdate:draw});}
  const lost=e=>{e.preventDefault();onLost();};
  renderer.domElement.addEventListener("webglcontextlost",lost);
  hero.addEventListener("pointermove",pointer,{passive:true});hero.addEventListener("pointerleave",reset);
  document.addEventListener("visibilitychange",draw);
  render();
  return {select(i){manualY=scrollY;setPhase(i);},destroy(){
    alive=false;if(raf)cancelAnimationFrame(raf);
    hero.removeEventListener("pointermove",pointer);hero.removeEventListener("pointerleave",reset);
    document.removeEventListener("visibilitychange",draw);
    renderer.domElement.removeEventListener("webglcontextlost",lost);trigger.kill();gsap.killTweensOf(state);
    observer.disconnect();resizeObserver.disconnect();
    const geometry=new Set(),materials=new Set(),maps=new Set();
    scene.traverse(o=>{if(o.geometry)geometry.add(o.geometry);if(o.material)(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>materials.add(m));if(o.isInstancedMesh)o.dispose();});
    for(const m of materials){for(const k of ["map","bumpMap"])if(m[k])maps.add(m[k]);m.dispose();}
    for(const g of geometry)g.dispose();for(const t of maps)t.dispose();environment.dispose();
    sun.shadow.dispose();renderer.dispose();renderer.forceContextLoss();renderer.domElement.remove();
  }};
}
