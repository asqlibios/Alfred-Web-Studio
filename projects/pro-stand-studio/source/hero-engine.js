import * as THREE from "three";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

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
// Interpretive study of the curved walnut booth. Dimensions are normalized for display.
function walnutSurface(){
  const random=randomGenerator(73);
  const map=texture(512,768,ctx=>{
    ctx.fillStyle="#925137";ctx.fillRect(0,0,512,768);
    for(let i=0;i<690;i++){
      let x=random()*512;
      ctx.beginPath();ctx.moveTo(x,0);
      for(let y=16;y<=768;y+=16){x+=(random()-.49)*2;ctx.lineTo(x,y);}
      ctx.strokeStyle=random()>.48?"#e8a87b1c":"#34181038";
      ctx.lineWidth=.35+random()*2.1;ctx.stroke();
    }
  });
  map.wrapS=map.wrapT=THREE.RepeatWrapping;
  return map;
}
function pavilion(scene){
  const surface=walnutSurface();
  const material=(color,roughness,settings)=>new THREE.MeshStandardMaterial({color,roughness,...settings});
  const walnut=material("#d29576",.57,{map:surface,bumpMap:surface,bumpScale:.018});
  const pale=material("#e6dccc",.48);
  const stone=material("#b4aca0",.63);
  const charcoal=material("#50483e",.86);
  const brass=material("#b68e56",.31,{metalness:.63});
  const glow=material("#ffe4b4",.5,{emissive:"#f4b46c",emissiveIntensity:1.4});
  const root = new THREE.Group();
  scene.add(root);
  const part=()=>{const group=new THREE.Group();root.add(group);return group;};
  const base=part(), frame=part(), roof=part(), louvres=part(), interior=part();
  function add(parent,geometry,finish,x,y,z){
    const mesh=new THREE.Mesh(geometry,finish);
    mesh.position.set(x,y,z);
    mesh.castShadow=mesh.receiveShadow=true;
    parent.add(mesh);
    return mesh;
  }
  function box(parent,x,y,z,w,h,d,finish,r=0){
    const geometry=r ? new RoundedBoxGeometry(w,h,d,2,r) : new THREE.BoxGeometry(w,h,d);
    return add(parent,geometry,finish,x,y,z);
  }
  function band(parent,outer,right,thickness,depth,z,finish){
    const left=-6.35;
    const strip=new THREE.Shape();
    strip.moveTo(left,outer);
    strip.lineTo(right-1.42,outer);
    strip.quadraticCurveTo(right,outer,right,outer-1.45);
    strip.lineTo(right,.20);strip.lineTo(right-thickness,.20);
    strip.lineTo(right-thickness,outer-1.45);
    strip.quadraticCurveTo(right-thickness,outer-thickness,right-1.42,outer-thickness);
    strip.lineTo(left,outer-thickness);strip.closePath();
    const geometry=new THREE.ExtrudeGeometry(strip,{depth,bevelEnabled:false,curveSegments:18});
    // Normalize extrusion UVs so the wood grain stays legible at booth scale.
    const uv=geometry.attributes.uv;
    for(let i=0;i<uv.count;i++){uv.setXY(i,uv.getX(i)*.45,uv.getY(i)*.19);}
    uv.needsUpdate=true;
    add(parent,geometry,finish,0,0,z);
  }
  box(base,0,.09,0,14.6,.18,8.1,stone,.07);
  box(frame,0,2.28,-2.82,12.72,4.35,.2,walnut,.045);
  band(roof,4.96,6.46,.41,5.73,-2.92,walnut);
  band(louvres,4.59,6.01,.255,.56,2.59,pale);
  box(louvres,-1.0,4.22,2.85,10.68,.055,.11,glow,.025);
  box(interior,-4.88,.62,2.96,3.72,1.06,1.14,walnut,.155);
  box(interior,-4.88,1.18,2.96,3.82,.13,1.22,charcoal,.05);
  box(interior,-4.90,.37,3.55,2.95,.08,.022,brass);
  box(interior,.65,.38,-1.75,4.2,.48,1.14,charcoal,.16);
  box(interior,.65,.88,-2.19,4.17,.69,.26,charcoal,.14);
  for(const x of [-1.45,2.74])box(interior,x,.57,-1.76,.24,.6,1.09,charcoal,.09);
  box(interior,2.69,.49,.94,1.12,.65,1.15,charcoal,.15);
  add(interior,new THREE.CylinderGeometry(.65,.65,.09,36),stone,.65,.52,.52);
  add(interior,new THREE.CylinderGeometry(.12,.20,.39,24),brass,.65,.28,.52);
  // The furniture moves as one assembly layer. Merge its like materials into
  // one draw each without changing any vertices or the exploding transforms.
  const byFinish=Map.groupBy(interior.children,mesh=>mesh.material);
  for(const [finish,meshes] of byFinish){
    if(meshes.length<2)continue;
    const translated=meshes.map(mesh=>{
      const geometry=mesh.geometry.index?mesh.geometry.toNonIndexed():mesh.geometry.clone();
      return geometry.translate(mesh.position.x,mesh.position.y,mesh.position.z);
    });
    const batch=mergeGeometries(translated);
    for(const geometry of translated)geometry.dispose();
    if(!batch)continue;
    for(const mesh of meshes){interior.remove(mesh);mesh.geometry.dispose();}
    add(interior,batch,finish,0,0,0);
  }
  const guides = new THREE.BufferGeometry().setFromPoints([-6.35,6.05].flatMap(x=>[new THREE.Vector3(x,.28,-2.82),new THREE.Vector3(x,6.8,-2.82)]));
  const guideMat=new THREE.LineDashedMaterial({color:"#d9b77c",dashSize:.21,gapSize:.18,transparent:true,opacity:0});
  const lines=new THREE.LineSegments(guides,guideMat);
  lines.computeLineDistances();root.add(lines);
  return {roof,louvres,interior,frame,guideMat};
}
export function mount({host,hero,stage,track,scrollDriven=true,onProgress,onStage,onLost}){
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
  let sequence=0;
  let last=-2,raf=0,alive=true,visible=true,manualY=stage==null?null:scrollY,lastOpening=-1;
  let lastPlate,lastReveal,layoutWidth=0,layoutHeight=0;
  const cameraTarget=new THREE.Vector3(.18,1.92,0);
  function render(){
    raf=0;if(!alive||!visible||document.hidden)return;
    const p=state.phase,opening=smooth(0,.90,p)*(1-smooth(1.06,1.85,p));
    const reveal=smooth(1.25,1.92,p);
    const plateOpacity=Math.max(reveal,state.plate);
    if(plateOpacity<1){
      if(opening!==lastOpening){
        parts.roof.position.y=opening*2.18;parts.louvres.position.y=opening*.53;
        parts.frame.position.y=opening*.19;parts.interior.position.y=opening*.08;
        parts.guideMat.opacity=opening*.69;
        renderer.shadowMap.needsUpdate=true;
        lastOpening=opening;
      }
      const theta=mix(-.45,.24,smooth(0,2,p))+state.px*.13;
      const radius=16.55+opening*1.6-1.5*smooth(1,2,p);
      camera.position.set(Math.sin(theta)*radius,5.0+opening*3.15+state.py*.42,Math.cos(theta)*radius);
      cameraTarget.y=1.92+opening*.77;
      camera.lookAt(cameraTarget);
      renderer.render(scene,camera);
    }
    const index=state.plate>.80?-1:p>1.82?2:p>.43?1:0;
    if(index!==last){last=index;onStage(index);}
    if(plateOpacity!==lastPlate){lastPlate=plateOpacity;hero.style.setProperty("--nv-reveal",String(plateOpacity));}
    if(reveal!==lastReveal){lastReveal=reveal;hero.style.setProperty("--nv-film-resolution",String(reveal));}
    onProgress(p/2,sequence);
  }
  function draw(){if(alive&&!raf)raf=requestAnimationFrame(render);}
  function setPhase(value,duration=.72,plate=0){
    gsap.to(state,{phase:value,plate,duration,ease:"power2.out",overwrite:"auto",onUpdate:draw});
  }
  function resize(){
    const w=host.clientWidth,h=host.clientHeight;if(!w||!h||(layoutWidth===w&&layoutHeight===h))return;
    layoutWidth=w;layoutHeight=h;
    renderer.setSize(w,h,false);camera.aspect=w/h;
    camera.fov=THREE.MathUtils.radToDeg(2*Math.atan(Math.tan(THREE.MathUtils.degToRad(32/2))*Math.max(1,1.72/camera.aspect)));
    camera.updateProjectionMatrix();draw();
  }
  host.appendChild(renderer.domElement);
  const resizeObserver=new ResizeObserver(resize);resizeObserver.observe(host);resize();
  const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible)draw();});observer.observe(hero);
  function syncScroll(self){
    if(manualY!==null&&Math.abs(scrollY-manualY)<Math.max(55,innerHeight*.1))return;
    manualY=null;
    sequence=self.progress;
    const progression=smooth(.14,.48,sequence)+smooth(.48,.70,sequence);
    setPhase(progression,.24,1-smooth(.10,.24,sequence));
  }
  const trigger=scrollDriven ? ScrollTrigger.create({trigger:track,start:"top top",end:"bottom bottom",onUpdate:syncScroll}):null;
  if(trigger&&stage==null&&trigger.progress>0)syncScroll(trigger);
  const moveX=gsap.quickTo(state,"px",{duration:.45,onUpdate:draw});
  const moveY=gsap.quickTo(state,"py",{duration:.45,onUpdate:draw});
  function pointer(event){
    if(!visible||lastPlate>=1||event.pointerType==="touch"||event.target.closest("button,a,input"))return;
    const rect=host.getBoundingClientRect(),x=THREE.MathUtils.clamp((event.clientX-rect.left)/rect.width*2-1,-1,1);
    const y=THREE.MathUtils.clamp((event.clientY-rect.top)/rect.height*2-1,-1,1);
    moveX(x);moveY(-y);
  }
  function reset(){moveX(0);moveY(0);}
  const lost=e=>{e.preventDefault();onLost();};
  renderer.domElement.addEventListener("webglcontextlost",lost);
  hero.addEventListener("pointermove",pointer,{passive:true});hero.addEventListener("pointerleave",reset);
  document.addEventListener("visibilitychange",draw);
  render();
  return {select(i){manualY=scrollY;setPhase(i);},destroy(){
    alive=false;if(raf)cancelAnimationFrame(raf);
    hero.removeEventListener("pointermove",pointer);hero.removeEventListener("pointerleave",reset);
    document.removeEventListener("visibilitychange",draw);
    renderer.domElement.removeEventListener("webglcontextlost",lost);trigger?.kill();gsap.killTweensOf(state);
    observer.disconnect();resizeObserver.disconnect();
    const geometry=new Set(),materials=new Set(),maps=new Set();
    scene.traverse(o=>{if(o.geometry)geometry.add(o.geometry);if(o.material)(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>materials.add(m));if(o.isInstancedMesh)o.dispose();});
    for(const m of materials){for(const k of ["map","bumpMap"])if(m[k])maps.add(m[k]);m.dispose();}
    for(const g of geometry)g.dispose();for(const t of maps)t.dispose();environment.dispose();
    sun.shadow.dispose();renderer.dispose();renderer.forceContextLoss();renderer.domElement.remove();
  }};
}
