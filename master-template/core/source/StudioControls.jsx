import React,{useEffect,useRef,useState} from 'react';
import {motion,useReducedMotion} from 'motion/react';

// Aceternity Direction Aware Hover. Preserve directional geometry for wide
// images and map its image variants to a smaller travel within each crop.
const directions=['top','right','bottom','left'];
const variants={rest:{x:0,y:0},top:{x:0,y:10},right:{x:-10,y:0},bottom:{x:0,y:-10},left:{x:10,y:0}};
export function DirectionAwareImage({src, position}) {
  const ref=useRef(null);
  const [direction,setDirection]=useState('rest');
  const reduced=useReducedMotion();
  useEffect(()=>{
    const card=ref.current.closest('.bento-cell');
    function enter(event) {
      if(event.pointerType!=='mouse'||reduced) return;
      const {width:w,height:h,left,top}=card.getBoundingClientRect();
      const x=(event.clientX-left-w/2)*(w>h?h/w:1);
      const y=(event.clientY-top-h/2)*(h>w?w/h:1);
      setDirection(directions[Math.round(Math.atan2(y,x)/(Math.PI/2)+5)%4]);
    }
    const leave=()=>setDirection('rest');
    card.addEventListener('pointerenter',enter);
    card.addEventListener('pointerleave',leave);
    return ()=>{card.removeEventListener('pointerenter',enter);card.removeEventListener('pointerleave',leave);};
  },[reduced]);
  return <div ref={ref} className="service-image">
    <motion.div animate={reduced?'rest':direction} variants={variants} initial={false} transition={{duration:.32,ease:'easeOut'}}>
      <img src={window.SITE_BRAND.image(src)} alt="" loading="lazy" style={{objectPosition:position}}/>
    </motion.div>
  </div>;
}

// Magic UI Interactive Hover Button: expanding dot and two sliding labels.
export function InteractiveHoverButton({children,...props}) {
  return <button className="inquiry-button" type="button" {...props}>
    <span className="inquiry-idle"><i aria-hidden="true"/><span>{children}</span></span>
    <span className="inquiry-hover" aria-hidden="true">{children} <b>↙</b></span>
  </button>;
}
