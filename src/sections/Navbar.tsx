import { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Sun, Moon, Menu, X } from 'lucide-react';
import { useTheme } from '@/hooks/useTheme';

export default function Navbar() {
  const { t, i18n } = useTranslation();
  const { theme, toggleTheme } = useTheme();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const navRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  const currentLang = i18n.language;

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (navRef.current && !navRef.current.contains(event.target as Node)) {
        setMobileOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileOpen(false);
        menuButtonRef.current?.focus();
      }
    };

    document.addEventListener('pointerdown', handlePointerDown, true);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown, true);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [mobileOpen]);

  useEffect(() => {
    const desktopQuery = window.matchMedia('(min-width: 768px)');
    const handleBreakpointChange = (event: MediaQueryListEvent) => {
      if (event.matches) setMobileOpen(false);
    };

    desktopQuery.addEventListener('change', handleBreakpointChange);
    return () => desktopQuery.removeEventListener('change', handleBreakpointChange);
  }, []);

  const changeLang = (lang: string) => {
    localStorage.setItem('lang', lang);
    i18n.changeLanguage(lang);
  };

  const navLinks = [
    { key: 'about', href: '#about' },
    { key: 'projects', href: '#projects' },
    { key: 'contact', href: '#contact' },
  ];

  const handleNavClick = (href: string) => {
    setMobileOpen(false);
    const el = document.querySelector(href);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <nav
      ref={navRef}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-background/80 backdrop-blur-xl border-b border-border/50 shadow-lg shadow-black/5'
          : 'bg-transparent'
      }`}
    >
      <div className="w-full section-padding">
        <div className="flex items-center justify-between h-16 lg:h-20">
          {/* Logo */}
          <a
            href="#"
            className="inline-flex min-h-10 items-center text-xl lg:text-2xl font-bold tracking-tight text-foreground hover:text-brand transition-colors"
          >
            &lt;Dev/&gt;
          </a>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <button
                key={link.key}
                onClick={() => handleNavClick(link.href)}
                className="min-h-10 inline-flex items-center text-sm font-medium uppercase tracking-wider text-muted-foreground hover:text-foreground transition-colors relative group"
              >
                {t(`nav.${link.key}`)}
                <span className="absolute -bottom-1 start-0 w-0 h-0.5 bg-brand transition-all duration-300 group-hover:w-full" />
              </button>
            ))}
          </div>

          {/* Right Controls */}
          <div className="flex items-center gap-3">
            {/* Language Switcher */}
            <div className="hidden sm:flex items-center gap-1 bg-secondary/50 rounded-full p-1">
              {(['en', 'ar', 'ru', 'ja'] as const).map((lang) => (
                <button
                  key={lang}
                  onClick={() => changeLang(lang)}
                  className={`min-h-10 min-w-10 inline-flex items-center justify-center px-2 text-xs font-semibold rounded-full transition-all ${
                    currentLang === lang
                      ? 'bg-brand-solid text-white'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {t(`lang.${lang}`)}
                </button>
              ))}
            </div>

            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="w-10 h-10 inline-flex items-center justify-center rounded-full bg-secondary/50 text-foreground hover:bg-secondary transition-colors"
              aria-label={t('a11y.toggleTheme')}
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {/* Mobile Menu Toggle */}
            <button
              ref={menuButtonRef}
              onClick={() => setMobileOpen(!mobileOpen)}
              className="md:hidden w-10 h-10 inline-flex items-center justify-center rounded-full bg-secondary/50 text-foreground hover:bg-secondary transition-colors"
              aria-label={t('a11y.toggleMenu')}
              aria-expanded={mobileOpen}
              aria-controls="mobile-menu"
            >
              {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <div
        id="mobile-menu"
        aria-hidden={!mobileOpen}
        inert={!mobileOpen}
        className={`md:hidden overflow-hidden transition-all duration-300 ${
          mobileOpen ? 'visible max-h-80 opacity-100' : 'invisible max-h-0 opacity-0'
        }`}
      >
        <div className="section-padding pb-6 bg-background/95 backdrop-blur-xl border-b border-border/50">
          <div className="flex flex-col gap-4">
            {navLinks.map((link) => (
              <button
                key={link.key}
                onClick={() => handleNavClick(link.href)}
                className="min-h-10 w-full flex items-center py-2 text-start text-sm font-medium uppercase tracking-wider text-muted-foreground hover:text-foreground transition-colors"
              >
                {t(`nav.${link.key}`)}
              </button>
            ))}
            {/* Mobile Language */}
            <div className="flex items-center gap-2 mt-2">
              {(['en', 'ar', 'ru', 'ja'] as const).map((lang) => (
                <button
                  key={lang}
                  onClick={() => changeLang(lang)}
                  className={`min-h-10 min-w-10 inline-flex items-center justify-center px-3 text-xs font-semibold rounded-full transition-all ${
                    currentLang === lang
                      ? 'bg-brand-solid text-white'
                      : 'bg-secondary text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {t(`lang.${lang}`)}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}
