import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Code2, Terminal, Braces, Hash } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const timelineData = [
  { icon: Code2, titleKey: 'about.timeline.title1', descKey: 'about.timeline.desc1' },
  { icon: Terminal, titleKey: 'about.timeline.title2', descKey: 'about.timeline.desc2' },
  { icon: Braces, titleKey: 'about.timeline.title3', descKey: 'about.timeline.desc3' },
  { icon: Hash, titleKey: 'about.timeline.title4', descKey: 'about.timeline.desc4' },
];

export default function About() {
  const { t, i18n } = useTranslation();
  const sectionRef = useRef<HTMLElement>(null);
  const isRTL = i18n.language === 'ar';

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Animate heading
      gsap.fromTo(
        '.about-heading',
        { y: 50, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
          ease: 'power3.out',
          scrollTrigger: { trigger: '.about-heading', start: 'top 85%' },
        }
      );

      // Animate bio paragraphs
      gsap.fromTo(
        '.about-bio',
        { y: 30, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.6,
          stagger: 0.15,
          ease: 'power3.out',
          scrollTrigger: { trigger: '.about-bio', start: 'top 85%' },
        }
      );

      // Animate timeline items
      gsap.fromTo(
        '.timeline-item',
        { x: isRTL ? 50 : -50, opacity: 0 },
        {
          x: 0,
          opacity: 1,
          duration: 0.7,
          stagger: 0.2,
          ease: 'power3.out',
          scrollTrigger: { trigger: '.timeline-container', start: 'top 80%' },
        }
      );

      // Draw timeline line
      gsap.fromTo(
        '.timeline-line',
        { scaleY: 0 },
        {
          scaleY: 1,
          duration: 1.5,
          ease: 'power2.out',
          scrollTrigger: { trigger: '.timeline-container', start: 'top 80%' },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, [isRTL]);

  return (
    <section
      id="about"
      ref={sectionRef}
      className="relative py-20 sm:py-24 lg:py-28 overflow-hidden scroll-mt-24"
    >
      {/* Background decoration */}
      <div className="absolute top-0 end-0 w-72 h-72 sm:w-96 sm:h-96 rounded-full bg-brand/10 blur-3xl pointer-events-none" />

      <div className="section-padding max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-12 lg:gap-16">
          {/* Left Content */}
          <div className={`lg:col-span-3 ${isRTL ? 'lg:order-2' : ''}`}>
            <h2 className="about-heading text-3xl sm:text-4xl lg:text-5xl font-bold text-foreground mb-4 leading-tight">
              {t('about.heading')}
            </h2>
            <div className="h-1 w-24 rounded-full bg-gradient-to-r from-transparent via-brand to-transparent ms-0 mb-8" />

            <div className="space-y-6">
              <p className="about-bio text-base sm:text-lg text-muted-foreground leading-relaxed">
                {t('about.bio1')}
              </p>
              <p className="about-bio text-base sm:text-lg text-muted-foreground leading-relaxed">
                {t('about.bio2')}
              </p>
            </div>

          </div>

          {/* Right - Timeline */}
          <div className={`lg:col-span-2 timeline-container relative ${isRTL ? 'lg:order-1' : ''}`}>
            {/* Central line */}
            <div
              className="timeline-line absolute top-0 bottom-0 w-px bg-gradient-to-b from-brand via-brand/50 to-transparent origin-top start-4"
            />

            <div className="space-y-10">
              {timelineData.map((item, index) => (
                <div
                  key={index}
                  className={`timeline-item relative flex items-start gap-6 ps-12 ${isRTL ? 'flex-row-reverse' : ''}`}
                >
                  {/* Node */}
                  <div className="absolute top-0 start-0 w-8 h-8 rounded-full bg-background border-2 border-brand flex items-center justify-center shadow-lg shadow-brand/20">
                    <item.icon className="w-4 h-4 text-brand" />
                  </div>

                  {/* Content */}
                  <div className="flex-1 pt-1 text-start">
                    <h3 className="text-lg font-semibold text-foreground mb-1">
                      {t(item.titleKey)}
                    </h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {t(item.descKey)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
