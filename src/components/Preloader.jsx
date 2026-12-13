import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';

export default function Preloader({ onComplete }) {
  const containerRef = useRef(null);
  const barRef = useRef(null);
  const [count, setCount] = useState(0);

  useEffect(() => {
    const obj = { value: 0 };
    const tl = gsap.timeline({
      onComplete: () => {
        if (onComplete) onComplete();
      },
    });

    tl.to(obj, {
      value: 100,
      duration: 1.35,
      ease: 'power2.inOut',
      onUpdate: () => {
        const val = Math.round(obj.value);
        setCount(val);
        if (barRef.current) {
          barRef.current.style.width = `${val}%`;
        }
      },
    })
      .to(
        containerRef.current,
        {
          yPercent: -100,
          duration: 0.85,
          ease: 'expo.inOut',
        },
        '+=0.15'
      )
      .set(containerRef.current, { display: 'none' });

    return () => tl.kill();
  }, [onComplete]);

  return (
    <div ref={containerRef} className="preloader" aria-label="Loading portfolio">
      <div className="preloader-top">
        <span>YOUR BRAND</span>
        <span>PORTFOLIO — 2026</span>
      </div>

      <div>
        <div className="preloader-center">
          <div className="preloader-count">{String(count).padStart(3, '0')}</div>
          <div className="preloader-unit">%</div>
        </div>
        <div className="preloader-bar-track">
          <div ref={barRef} className="preloader-bar-fill" />
        </div>
      </div>

      <div className="preloader-bottom">
        <span>INTERACTIVE PORTFOLIO TEMPLATE</span>
        <span>LOADING EXPERIENCE</span>
      </div>
    </div>
  );
}
