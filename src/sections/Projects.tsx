import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { ExternalLink } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const projectImages = [
  '/project-1.svg',
  '/project-2.svg',
  '/project-3.svg',
  '/project-4.svg',
];

export default function Projects() {
  const { t } = useTranslation();
  const sectionRef = useRef<HTMLElement>(null);

  const projects = t('projects.projects', { returnObjects: true }) as Array<{
    name: string;
    description: string;
    tags: string[];
    live?: string;
  }>;

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.projects-heading',
        { y: 50, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
          ease: 'power3.out',
          scrollTrigger: { trigger: '.projects-heading', start: 'top 85%' },
        }
      );

      gsap.fromTo(
        '.project-card',
        { y: 60, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.7,
          stagger: 0.15,
          ease: 'power3.out',
          scrollTrigger: { trigger: '.projects-grid', start: 'top 80%' },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section id="projects" ref={sectionRef} className="relative py-20 sm:py-24 lg:py-28 scroll-mt-24">
      {/* Background decoration */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/4 start-0 w-72 h-72 bg-brand/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 end-0 w-96 h-96 bg-brand/5 rounded-full blur-3xl" />
      </div>

      <div className="section-padding max-w-7xl mx-auto relative z-10">
        <h2 className="projects-heading text-3xl sm:text-4xl lg:text-5xl font-bold text-foreground text-center mb-4">
          {t('projects.heading')}
        </h2>
        <div className="w-24 h-1 rounded-full bg-gradient-to-r from-transparent via-brand to-transparent mx-auto mb-12" />

        <div className="projects-grid grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
          {projects.map((project, index) => {
            const image = projectImages[index] ?? projectImages[0];
            return (
            <div
              key={index}
              className={`project-card group relative flex flex-col bg-card rounded-2xl overflow-hidden border border-border transition-all duration-500 ${
                project.live
                  ? 'hover:border-brand/40 hover:shadow-xl hover:shadow-brand/10 hover:-translate-y-1'
                  : ''
              }`}
            >
              {/* Image */}
              <div className="relative aspect-[1200/608] overflow-hidden">
                <img
                  src={`${import.meta.env.BASE_URL}${image.replace(/^\//, '')}`}
                  alt={project.name}
                  loading="lazy"
                  decoding="async"
                  className={`w-full h-full object-cover transition-transform duration-700 ${
                    project.live ? 'group-hover:scale-110' : ''
                  }`}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-card/70 via-card/10 to-transparent" />

                {/* Link icon */}
                {project.live && (
                  <a
                    href={project.live}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="absolute inset-0 z-10"
                    aria-label={`${t('projects.viewProject')}: ${project.name}`}>
                    <span className="absolute top-4 end-4 w-11 h-11 inline-flex items-center justify-center rounded-full bg-background/85 backdrop-blur-sm shadow-sm">
                      <ExternalLink className="w-5 h-5 text-brand" />
                    </span>
                  </a>
                )}
              </div>

              {/* Content */}
              <div className="flex flex-1 flex-col p-5 sm:p-6">
                <h3 className={`text-xl font-semibold text-foreground mb-2 transition-colors ${
                  project.live ? 'group-hover:text-brand' : ''
                }`}>
                  {project.name}
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed mb-4">
                  {project.description}
                </p>

                {/* Tags */}
                <div className="flex flex-wrap gap-2 mt-auto">
                  {project.tags.map((tag, tagIndex) => (
                    <span
                      key={tagIndex}
                      className="px-3 py-1 text-xs font-mono font-medium rounded-full bg-brand/10 text-brand border border-brand/20"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
