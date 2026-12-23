import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowDown, Github, Linkedin, Twitter } from 'lucide-react';
import { useHeroAnimations } from './useHeroAnimations';

export default function Hero() {
  const { t, i18n } = useTranslation();
  const sectionRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const subtitleRef = useRef<HTMLParagraphElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const fullName = t('hero.name');
  const isRTL = i18n.language === 'ar';
  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const [typedName, setTypedName] = useState('');

  // Typing effect
  useEffect(() => {
    // Respect the user's reduced-motion preference: show the full name immediately.
    if (prefersReducedMotion) return;

    let index = 0;
    const interval = setInterval(() => {
      if (index <= fullName.length) {
        setTypedName(fullName.slice(0, index));
        index++;
      } else {
        clearInterval(interval);
      }
    }, 100);

    return () => {
      clearInterval(interval);
      setTypedName('');
    };
  }, [fullName, prefersReducedMotion]);

  // استدعاء الهوك الخاص بكل أنيميشن الـ Hero (GSAP + Particles)
  useHeroAnimations({
    sectionRef,
    titleRef,
    subtitleRef,
    ctaRef,
    canvasRef,
  });

  const handleScrollDown = () => {
    const el = document.querySelector('#about');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      ref={sectionRef}
      className="relative min-h-screen flex items-center justify-center overflow-hidden"
    >
      {/* Particle Canvas */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 pointer-events-none"
        style={{ zIndex: 1 }}
        aria-hidden="true"
      />

      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-b from-background via-background/95 to-background z-0" />

      {/* Decorative grid */}
      <div
        className="absolute inset-0 opacity-[0.03] z-0"
        style={{
          backgroundImage: `linear-gradient(rgba(217,119,6,0.3) 1px, transparent 1px),
                            linear-gradient(90deg, rgba(217,119,6,0.3) 1px, transparent 1px)`,
          backgroundSize: '60px 60px',
        }}
      />

      {/* Content */}
      <div className="relative z-10 text-center section-padding max-w-5xl mx-auto">
        <div className="mb-6">
          <span className="inline-block px-4 py-2 rounded-full bg-[#1D4ED8]/10 border border-[#1D4ED8]/20 text-[#1D4ED8] text-sm font-mono">
            {t('hero.greeting')}
          </span>
        </div>

        <h1
          ref={titleRef}
          className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl xl:text-9xl font-bold tracking-tight mb-4"
        >
          <span className="text-foreground">{prefersReducedMotion ? fullName : typedName}</span>
          <span className="inline-block w-[3px] h-[0.8em] bg-[#1D4ED8] ml-2 animate-pulse align-middle" />
        </h1>

        <p
          ref={subtitleRef}
          className="text-xl sm:text-2xl md:text-3xl hero-gradient-text font-semibold mb-8"
        >
          {t('hero.title')}
        </p>

        <p
          className={`text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed ${
            isRTL ? 'text-center' : 'text-left sm:text-center'
          }`}
        >
          {t('hero.description')}
        </p>

        <div ref={ctaRef} className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <button
            onClick={handleScrollDown}
            className="group px-8 py-4 bg-[#1D4ED8] text-white font-semibold rounded-full hover:bg-[#3B82F6] transition-all duration-300 hover:shadow-lg hover:shadow-[#3B82F6]/25 hover:-translate-y-0.5"
          >
            {t('hero.cta')}
          </button>

          <div className="flex items-center gap-3">
            <a
              href="https://github.com/SikiMiki"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub"
              className="p-3 rounded-full bg-secondary/50 text-muted-foreground hover:text-[#000] hover:bg-secondary transition-all"
            >
              <Github className="w-5 h-5" />
            </a>
            <a
              href="https://www.linkedin.com/in/ali-abboud-228578409/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn"
              className="p-3 rounded-full bg-secondary/50 text-muted-foreground hover:text-[#1D4ED8] hover:bg-secondary transition-all"
            >
              <Linkedin className="w-5 h-5" />
            </a>
            <a
              href="https://x.com/alicoo_abboud"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="X"
              className="p-3 rounded-full bg-secondary/50 text-muted-foreground hover:text-[#000] hover:bg-secondary transition-all"
            >
              <Twitter className="w-5 h-5" />
            </a>
          </div>
        </div>
      </div>

      {/* Scroll indicator */}
      <button
        onClick={handleScrollDown}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-2 text-muted-foreground hover:text-[#1D4ED8] transition-colors group"
      >
        <span className="text-xs uppercase tracking-widest">{t('hero.scroll')}</span>
        <ArrowDown className="w-4 h-4 animate-bounce" />
      </button>

      {/* Decorative corner elements */}
      <div className="absolute top-20 left-8 w-20 h-20 border-l-2 border-t-2 border-[#1D4ED8]/20 z-0 hidden lg:block" />
      <div className="absolute bottom-20 right-8 w-20 h-20 border-r-2 border-b-2 border-[#1D4ED8]/20 z-0 hidden lg:block" />
    </section>
  );
}