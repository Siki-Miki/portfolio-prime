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
    <nav ref={navRef} className="fixed top-0 left-0 right-0 z-50">
      {/* Header */}
      <div className="section-padding pt-2 sm:pt-3">
        <div
          className={`liquid-glass mx-auto flex h-16 w-full max-w-6xl items-center justify-between rounded-full px-3 transition-shadow duration-300 sm:px-4 lg:h-[72px] lg:px-6 ${
            scrolled ? 'liquid-glass-elevated' : ''
          }`}
        >
          {/* Logo */}
          <a
            href="#"
            className="inline-flex min-h-10 items-center text-xl lg:text-2xl font-bold tracking-tight text-foreground hover:text-brand transition-colors"
          >
            Ali<span className="text-brand">.</span>
          </a>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <button
                key={link.key}
                onClick={() => handleNavClick(link.href)}
                className="min-h-10 inline-flex items-center text-sm font-medium uppercase tracking-wider text-foreground/75 hover:text-foreground transition-colors relative group"
              >
                {t(`nav.${link.key}`)}
                <span className="absolute -bottom-1 start-0 w-0 h-0.5 bg-brand transition-all duration-300 group-hover:w-full" />
              </button>
            ))}
          </div>

          {/* Right Controls */}
          <div className="flex items-center gap-3">
            {/* Language Switcher */}
            <div className="liquid-glass-pill hidden sm:flex items-center gap-1 rounded-full p-1">
              {(['en', 'ar', 'ru', 'ja'] as const).map((lang) => (
                <button
                  key={lang}
                  onClick={() => changeLang(lang)}
                  className={`min-h-11 min-w-11 inline-flex items-center justify-center px-2 text-xs font-semibold rounded-full transition-all ${
                    currentLang === lang
                      ? 'bg-brand-solid text-white'
                      : 'text-foreground/75 hover:bg-foreground/5 hover:text-foreground dark:hover:bg-white/10'
                  }`}
                >
                  {t(`lang.${lang}`)}
                </button>
              ))}
            </div>

            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="liquid-glass-control w-11 h-11 inline-flex items-center justify-center rounded-full text-foreground"
              aria-label={t('a11y.toggleTheme')}
            >
              {theme === 'dark' ? <Sun className="w-[18px] h-[18px]" /> : <Moon className="w-[18px] h-[18px]" />}
            </button>

            {/* Mobile Menu Toggle */}
            <button
              ref={menuButtonRef}
              onClick={() => setMobileOpen(!mobileOpen)}
              className="liquid-glass-control md:hidden w-11 h-11 inline-flex items-center justify-center rounded-full text-foreground"
              aria-label={t('a11y.toggleMenu')}
              aria-expanded={mobileOpen}
              aria-controls="mobile-menu"
            >
              {mobileOpen ? <X className="w-[18px] h-[18px]" /> : <Menu className="w-[18px] h-[18px]" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Scrim */}
      {mobileOpen && (
        <div
          aria-hidden="true"
          onClick={() => setMobileOpen(false)}
          className="liquid-scrim md:hidden fixed inset-0 -z-10"
        />
      )}

      {/* Mobile Menu */}
      <div
        id="mobile-menu"
        aria-hidden={!mobileOpen}
        inert={!mobileOpen}
        className={`md:hidden overflow-hidden transition-all duration-300 ${
          mobileOpen ? 'visible max-h-80' : 'invisible max-h-0'
        }`}
      >
        <div className="section-padding pt-2 pb-4">
          <div className="liquid-glass mx-auto w-full max-w-6xl rounded-[28px] p-2.5">
            <div className="flex flex-col gap-1">
              {navLinks.map((link) => (
                <button
                  key={link.key}
                  onClick={() => handleNavClick(link.href)}
                  className="min-h-12 w-full flex items-center rounded-2xl px-4 py-2.5 text-start text-sm font-semibold uppercase tracking-wider text-foreground transition-colors hover:bg-foreground/[0.06] active:bg-foreground/10"
                >
                  {t(`nav.${link.key}`)}
                </button>
              ))}
              {/* Mobile Language */}
              <div className="mt-2 border-t border-foreground/10 pt-3 dark:border-white/10">
                <div className="liquid-glass-track flex items-center gap-1 rounded-full p-1">
                  {(['en', 'ar', 'ru', 'ja'] as const).map((lang) => (
                    <button
                      key={lang}
                      onClick={() => changeLang(lang)}
                      className={`min-h-11 flex-1 inline-flex items-center justify-center px-3 text-xs font-semibold rounded-full transition-all ${
                        currentLang === lang
                          ? 'bg-brand-solid text-white'
                          : 'text-foreground/75 hover:bg-background/50 hover:text-foreground dark:hover:bg-white/10'
                      }`}
                    >
                      {t(`lang.${lang}`)}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}
