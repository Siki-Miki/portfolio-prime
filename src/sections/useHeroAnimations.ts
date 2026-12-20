import { useEffect } from 'react';
import gsap from 'gsap';

interface UseHeroAnimationsProps {
  sectionRef: React.RefObject<HTMLElement | null>;
  titleRef: React.RefObject<HTMLHeadingElement | null>;
  subtitleRef: React.RefObject<HTMLParagraphElement | null>;
  ctaRef: React.RefObject<HTMLDivElement | null>;
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
}

export function useHeroAnimations({
  sectionRef,
  titleRef,
  subtitleRef,
  ctaRef,
  canvasRef,
}: UseHeroAnimationsProps) {

  // 1. GSAP Entrance Animation
  useEffect(() => {
    // Respect the user's reduced-motion preference: skip entrance animations.
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });

      tl.fromTo(
        titleRef.current,
        { 
          y: 100, 
          opacity: 0, 
          rotateX: -30, 
          filter: 'blur(15px)',
          transformPerspective: 1000 
        },
        { 
          y: 0, 
          opacity: 1, 
          rotateX: 0, 
          filter: 'blur(0px)', 
          duration: 1.4 
        }
      )
        .fromTo(
          subtitleRef.current,
          { y: 50, opacity: 0, filter: 'blur(10px)' },
          { y: 0, opacity: 1, filter: 'blur(0px)', duration: 1 },
          '-=0.8'
        )
        .fromTo(
          ctaRef.current,
          { y: 40, opacity: 0, scale: 0.8 },
          { y: 0, opacity: 1, scale: 1, duration: 0.8, ease: 'back.out(2)' },
          '-=0.6'
        );
    }, sectionRef);

    return () => ctx.revert();
  }, [sectionRef, titleRef, subtitleRef, ctaRef]);

  // 2. 3D Holographic Particle Globe + Interactive Custom Cursor
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let animationId = 0;

    const mouse = {
      x: window.innerWidth / 2,
      y: window.innerHeight / 2,
      targetX: window.innerWidth / 2,
      targetY: window.innerHeight / 2,
    };

    const cursorRing = {
      x: window.innerWidth / 2,
      y: window.innerHeight / 2,
    };

    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouse.targetX = e.clientX - rect.left;
      mouse.targetY = e.clientY - rect.top;
    };

    window.addEventListener('mousemove', handleMouseMove);

    let sphereRadius = Math.min(window.innerWidth, window.innerHeight) * 0.32;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      sphereRadius = Math.min(canvas.width, canvas.height) * 0.32;
    };
    resize();
    window.addEventListener('resize', resize);

    // Generate 3D Sphere Particles (Fibonacci Lattice)
    const particleCount = 140;
    
    interface Particle3D {
      x: number;
      y: number;
      z: number;
      baseRadius: number;
    }

    const particles: Particle3D[] = [];
    const phi = Math.PI * (3 - Math.sqrt(5));

    for (let i = 0; i < particleCount; i++) {
      const y = 1 - (i / (particleCount - 1)) * 2;
      const radiusAtY = Math.sqrt(1 - y * y);
      const theta = phi * i;

      particles.push({
        x: Math.cos(theta) * radiusAtY,
        y: y,
        z: Math.sin(theta) * radiusAtY,
        baseRadius: Math.random() * 2 + 1.5,
      });
    }

    let angleX = 0;
    let angleY = 0;

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      mouse.x += (mouse.targetX - mouse.x) * 0.05;
      mouse.y += (mouse.targetY - mouse.y) * 0.05;

      cursorRing.x += (mouse.targetX - cursorRing.x) * 0.15;
      cursorRing.y += (mouse.targetY - cursorRing.y) * 0.15;

      const rotSpeedY = (mouse.x - canvas.width / 2) * 0.00003;
      const rotSpeedX = (mouse.y - canvas.height / 2) * 0.00003;

      angleY += rotSpeedY + 0.003;
      angleX += rotSpeedX + 0.001;

      const cosX = Math.cos(angleX);
      const sinX = Math.sin(angleX);
      const cosY = Math.cos(angleY);
      const sinY = Math.sin(angleY);

      const projectedParticles: Array<{
        px: number;
        py: number;
        pz: number;
        scale: number;
        radius: number;
      }> = [];

      const centerX = canvas.width / 2;
      const centerY = canvas.height / 2;
      const fov = 400;

      particles.forEach((p) => {
        const scaledX = p.x * sphereRadius;
        const scaledY = p.y * sphereRadius;
        const scaledZ = p.z * sphereRadius;

        const x1 = scaledX * cosY - scaledZ * sinY;
        const z1 = scaledX * sinY + scaledZ * cosY;

        const y2 = scaledY * cosX - z1 * sinX;
        const z2 = scaledY * sinX + z1 * cosX;

        const scale = fov / (fov + z2 + sphereRadius);
        const px = centerX + x1 * scale;
        const py = centerY + y2 * scale;

        projectedParticles.push({ px, py, pz: z2, scale, radius: p.baseRadius });
      });

      projectedParticles.sort((a, b) => b.pz - a.pz);

      // Lines Connection
      for (let i = 0; i < projectedParticles.length; i++) {
        for (let j = i + 1; j < projectedParticles.length; j++) {
          const p1 = projectedParticles[i];
          const p2 = projectedParticles[j];
          const dx = p1.px - p2.px;
          const dy = p1.py - p2.py;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < 85) {
            const depthOpacity = Math.max(0.05, (p1.scale + p2.scale) / 2 - 0.3);
            ctx.beginPath();
            ctx.moveTo(p1.px, p1.py);
            ctx.lineTo(p2.px, p2.py);
            ctx.strokeStyle = `rgba(59, 130, 246, ${depthOpacity * (1 - dist / 85)})`;
            ctx.lineWidth = 0.8 * p1.scale;
            ctx.stroke();
          }
        }
      }

      // Nodes Drawing
      projectedParticles.forEach((p) => {
        const opacity = Math.min(1, Math.max(0.1, (p.scale - 0.4) * 1.5));
        const currentRadius = p.radius * p.scale;

        ctx.beginPath();
        ctx.arc(p.px, p.py, currentRadius, 0, Math.PI * 2);

        if (p.scale > 0.95) {
          ctx.shadowColor = '#60A5FA';
          ctx.shadowBlur = 8;
        }

        ctx.fillStyle = `rgba(96, 165, 250, ${opacity})`;
        ctx.fill();
        ctx.shadowBlur = 0;
      });

      // Neon Cursor Rings
      ctx.beginPath();
      ctx.arc(cursorRing.x, cursorRing.y, 18, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(96, 165, 250, 0.6)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(cursorRing.x, cursorRing.y, 26, angleY * 2, angleY * 2 + Math.PI / 2);
      ctx.strokeStyle = 'rgba(29, 78, 216, 0.8)';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(mouse.targetX, mouse.targetY, 4, 0, Math.PI * 2);
      ctx.fillStyle = '#60A5FA';
      ctx.shadowColor = '#3B82F6';
      ctx.shadowBlur = 10;
      ctx.fill();
      ctx.shadowBlur = 0;

      if (!prefersReducedMotion) {
        animationId = requestAnimationFrame(animate);
      }
    };

    // Draw a single static frame when reduced motion is requested.
    animate();

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, [canvasRef]);
}