// Adapted from Aceternity UI Compare. Uses the original layered Motion image/clip
// and percentage position model, with a native, accessible pointer/keyboard range.
import React,{useState} from 'react';
import {AnimatePresence,motion} from 'motion/react';

export function Compare({firstImage,secondImage,firstAlt,secondAlt,initialSliderPercentage=50}) {
  const [sliderXPercent,setSliderXPercent] = useState(initialSliderPercentage);
  return <div className="aceternity-compare" dir="ltr">
    <AnimatePresence initial={false}>
      <motion.img alt={secondAlt} src={secondImage} draggable={false} className="compare-layer"/>
      <motion.div className="compare-layer compare-first" style={{clipPath:'inset(0 '+(100-sliderXPercent)+'% 0 0)'}} transition={{duration:0}}>
        <img alt={firstAlt} src={firstImage} draggable={false}/>
      </motion.div>
      <motion.div aria-hidden="true" className="compare-handlebar" style={{left:sliderXPercent+'%'}} transition={{duration:0}}><b>↔</b></motion.div>
    </AnimatePresence>
    <span className="compare-marker compare-marker--left">التصميم</span><span className="compare-marker compare-marker--right">التنفيذ</span>
    <input type="range" min="0" max="100" value={sliderXPercent} aria-label="نسبة إظهار صورة التصميم مقابل التنفيذ"
      aria-valuetext={sliderXPercent+'% تصميم'} onChange={event=>setSliderXPercent(Number(event.currentTarget.value))}/>
  </div>;
}

