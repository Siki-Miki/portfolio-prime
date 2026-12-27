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
    const el = document.querySelector('#projects');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const handleContact = () => {
    const el = document.querySelector('#contact');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const skills = ['React', 'TypeScript', 'Tailwind CSS', 'GSAP', 'i18n / RTL', 'Capacitor'];

  return (
    <section
      ref={sectionRef}
      className="relative min-h-[92svh] flex items-center justify-center overflow-hidden pt-28 pb-20 [@media(max-height:600px)]:pt-[4.5rem] [@media(max-height:600px)]:pb-0"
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
          backgroundImage: `linear-gradient(hsl(var(--brand) / 0.08) 1px, transparent 1px),
                            linear-gradient(90deg, hsl(var(--brand) / 0.08) 1px, transparent 1px)`,
          backgroundSize: '60px 60px',
        }}
      />

      {/* Content */}
      <div className="relative z-10 text-center section-padding max-w-5xl mx-auto">
        <div className="mb-6 flex flex-wrap items-center justify-center gap-3 [@media(max-height:600px)]:mb-1">
          <span className="inline-block px-4 py-2 rounded-full bg-brand/10 border border-brand/20 text-brand text-sm font-mono">
            {t('hero.greeting')}
          </span>
          <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-success/10 border border-success/25 text-success text-sm font-medium">
            <span className="relative flex h-2.5 w-2.5" aria-hidden="true">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success opacity-60" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-success" />
            </span>
            {t('hero.available')}
          </span>
        </div>

        <h1
          ref={titleRef}
          className={`text-5xl sm:text-6xl md:text-7xl lg:text-8xl xl:text-9xl font-bold tracking-tight mb-4 [@media(max-height:600px)]:mb-2 ${
            isRTL ? 'leading-[1.3] sm:leading-[1.3] md:leading-[1.3] lg:leading-[1.3] xl:leading-[1.3]' : ''
          }`}
        >
          <span className="text-foreground">{prefersReducedMotion ? fullName : typedName}</span>
          <span className="inline-block w-[3px] h-[0.8em] bg-brand ms-2 animate-pulse align-middle" aria-hidden="true" />
        </h1>

        <p
          ref={subtitleRef}
          className="text-xl sm:text-2xl md:text-3xl hero-gradient-text font-semibold mb-8 [@media(max-height:600px)]:mb-1"
        >
          {t('hero.title')}
        </p>

        <p
          className={`text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto mb-10 [@media(max-height:600px)]:mb-1 leading-relaxed ${
            isRTL ? 'text-center' : 'text-start sm:text-center'
          }`}
        >
          {t('hero.description')}
        </p>

        <div ref={ctaRef} className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <button
            onClick={handleScrollDown}
            className="group px-8 py-4 bg-brand-solid text-white font-semibold rounded-full hover:bg-brand-solid-hover transition-all duration-300 hover:shadow-lg hover:shadow-brand/25 hover:-translate-y-0.5"
          >
            {t('hero.cta')}
          </button>
          <button
            onClick={handleContact}
            className="px-8 py-4 bg-card text-foreground font-semibold rounded-full border border-border transition-all duration-300 hover:border-brand/50 hover:text-brand hover:-translate-y-0.5"
          >
            {t('hero.ctaContact')}
          </button>
        </div>

        <div className="mt-6 flex items-center justify-center gap-3">
            <a
              href="https://github.com/Siki-Miki"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub"
              className="w-11 h-11 p-3 inline-flex items-center justify-center rounded-full bg-secondary/50 text-muted-foreground hover:text-foreground hover:bg-secondary transition-all"
            >
              <Github className="w-5 h-5" />
            </a>
            <a
              href="https://www.linkedin.com/in/ali-abboud-228578409/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn"
              className="w-11 h-11 p-3 inline-flex items-center justify-center rounded-full bg-secondary/50 text-muted-foreground hover:text-brand hover:bg-secondary transition-all"
            >
              <Linkedin className="w-5 h-5" />
            </a>
            <a
              href="https://x.com/alicoo_abboud"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="X"
              className="w-11 h-11 p-3 inline-flex items-center justify-center rounded-full bg-secondary/50 text-muted-foreground hover:text-foreground hover:bg-secondary transition-all"
            >
              <Twitter className="w-5 h-5" />
            </a>
        </div>

        <ul className="mt-8 flex flex-wrap items-center justify-center gap-2" aria-label={t('hero.skillsLabel')}>
          {skills.map((skill) => (
            <li
              key={skill}
              className="px-3 py-1.5 text-xs font-mono font-medium rounded-full bg-secondary/60 text-foreground/80 border border-border"
            >
              {skill}
            </li>
          ))}
        </ul>
      </div>

      {/* Scroll indicator */}
      <button
        onClick={handleScrollDown}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 hidden sm:flex flex-col items-center gap-2 p-2 text-muted-foreground hover:text-brand transition-colors group [@media(max-height:600px)]:hidden"
      >
        <span className="text-xs uppercase tracking-widest">{t('hero.scroll')}</span>
        <ArrowDown className="w-4 h-4 animate-bounce" />
      </button>

      {/* Decorative corner elements */}
      <div className="absolute top-20 start-8 w-20 h-20 border-s-2 border-t-2 border-brand/20 z-0 hidden lg:block" />
      <div className="absolute bottom-20 end-8 w-20 h-20 border-e-2 border-b-2 border-brand/20 z-0 hidden lg:block" />
    </section>
  );
}