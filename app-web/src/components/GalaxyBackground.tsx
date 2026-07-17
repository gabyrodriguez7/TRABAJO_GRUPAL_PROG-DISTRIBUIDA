import React, { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';

const GalaxyBackground: React.FC = () => {
  const container = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    if (!container.current) return;
    const stars = container.current.querySelectorAll('.star');
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    
    
    stars.forEach((star) => {
      
      const angle = Math.random() * Math.PI * 2;
      
      const radius = Math.max(vw, vh);
      
      
      const targetX = Math.cos(angle) * radius;
      const targetY = Math.sin(angle) * radius;
      
      
      const duration = 15 + Math.random() * 25;
      
      gsap.fromTo(star, 
        { 
          x: 0, 
          y: 0, 
          scale: 0, 
          opacity: 0 
        },
        {
          x: targetX,
          y: targetY,
          scale: 1 + Math.random() * 2.5,
          opacity: 1,
          duration: duration,
          ease: "expo.in",
          repeat: -1,
          delay: Math.random() * -40
        }
      );
    });

  }, { scope: container });

  const stars = Array.from({ length: 250 }).map((_, i) => {
    
    const color = Math.random() > 0.8 ? '#a5b4fc' : (Math.random() > 0.5 ? '#fbcfe8' : '#ffffff');
    return (
      <div
        key={`star-${i}`}
        className="star"
        style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          width: '3px',
          height: '3px',
          backgroundColor: color,
          borderRadius: '50%',
          boxShadow: `0 0 8px 2px ${color}`,
          transform: 'translate(-50%, -50%)',
          willChange: 'transform, opacity'
        }}
      />
    );
  });

  return (
    <div
      ref={container}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100vw',
        height: '100vh',
        background: 'radial-gradient(ellipse at bottom, #0d111a 0%, #000000 100%)',
        overflow: 'hidden',
        zIndex: -1,
      }}
    >
      {stars}
    </div>
  );
};

export default GalaxyBackground;
