import { useState } from 'react';
import { Globe, Leaf, Menu, Moon, Sun, User, X } from 'lucide-react';
import type { Language, PageRoute, UserProfile } from '../types';
import { t } from '../i18n/translations';

interface NavbarProps {
  currentRoute: PageRoute;
  onNavigate: (route: PageRoute) => void;
  language: Language;
  onChangeLanguage: (lang: Language) => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  user: UserProfile | null;
}

export function Navbar({
  currentRoute,
  onNavigate,
  language,
  onChangeLanguage,
  theme,
  onToggleTheme,
  user,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems: Array<{ route: PageRoute; label: string }> = [
    { route: 'home', label: t(language, 'navHome') },
    { route: 'scanner', label: t(language, 'navScanner') },
    { route: 'dashboard', label: t(language, 'navDashboard') },
    { route: 'care', label: t(language, 'navCare') },
    { route: 'assistant', label: t(language, 'navAssistant') },
    { route: 'history', label: t(language, 'navHistory') },
    { route: 'about', label: t(language, 'navAbout') },
  ];

  const handleSelect = (route: PageRoute) => {
    onNavigate(route);
    setMobileOpen(false);
  };

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-[#DCE7DC] bg-[#FFFFFF]/95 backdrop-blur-sm dark:border-[#1F2E23] dark:bg-[#0E1710]/95">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => handleSelect('home')}
            className="flex shrink-0 items-center gap-2.5 whitespace-nowrap text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B5E20]"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#1B5E20] text-white dark:bg-[#2E7D32]">
              <Leaf className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="font-display text-lg font-bold tracking-tight text-[#142216] dark:text-[#EFF5F0]">
              {t(language, 'brandName')}
            </span>
          </button>

          {/* Zone 2: Clean Single-Line Nav Links */}
          <nav
            aria-label="Primary Navigation"
            className="hidden items-center gap-5 lg:flex"
          >
            {navItems.map((item) => {
              const active = currentRoute === item.route;
              return (
                <button
                  key={item.route}
                  type="button"
                  onClick={() => handleSelect(item.route)}
                  className={`relative shrink-0 whitespace-nowrap py-1 text-sm font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1B5E20] ${
                    active
                      ? 'text-[#1B5E20] dark:text-[#66BB6A]'
                      : 'text-[#445646] hover:text-[#142216] dark:text-[#A4B5A7] dark:hover:text-[#EFF5F0]'
                  }`}
                >
                  {item.label}
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 -bottom-0.5 h-0.5 rounded-full bg-[#1B5E20] dark:bg-[#66BB6A]"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single Primary Action + Mobile Menu Trigger */}
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => handleSelect('auth')}
              className="hidden shrink-0 items-center gap-2 whitespace-nowrap rounded-lg bg-[#1B5E20] px-4 py-2 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#154A19] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B5E20] dark:bg-[#2E7D32] dark:hover:bg-[#388E3C] lg:inline-flex"
            >
              <User className="h-4 w-4" aria-hidden="true" />
              <span className="max-w-[140px] truncate">
                {user ? user.name.split(' ')[0] : t(language, 'navAuth')}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-label="Toggle navigation menu"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#DCE7DC] text-[#142216] hover:bg-[#DFF3E3]/50 dark:border-[#1F2E23] dark:text-[#EFF5F0] dark:hover:bg-[#1A281D] lg:hidden"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="border-t border-[#DCE7DC] bg-[#FFFFFF] px-4 py-4 dark:border-[#1F2E23] dark:bg-[#0E1710] lg:hidden">
            <nav className="flex flex-col gap-1" aria-label="Mobile Navigation">
              {navItems.map((item) => {
                const active = currentRoute === item.route;
                return (
                  <button
                    key={item.route}
                    type="button"
                    onClick={() => handleSelect(item.route)}
                    className={`flex min-h-[44px] items-center rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors ${
                      active
                        ? 'bg-[#DFF3E3] text-[#1B5E20] dark:bg-[#1B3320] dark:text-[#81C784]'
                        : 'text-[#394A3B] hover:bg-[#F1F6F1] dark:text-[#B4C5B7] dark:hover:bg-[#17241A]'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => handleSelect('auth')}
                className="mt-2 flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#1B5E20] px-4 py-2.5 text-sm font-semibold text-white dark:bg-[#2E7D32]"
              >
                <User className="h-4 w-4" aria-hidden="true" />
                <span>{user ? `${t(language, 'navProfile')} (${user.name})` : t(language, 'navAuth')}</span>
              </button>
            </nav>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#DCE7DC] pt-4 dark:border-[#1F2E23]">
              <div className="flex items-center gap-1 rounded-lg bg-[#F1F6F1] p-1 dark:bg-[#162219]">
                <button
                  type="button"
                  onClick={() => onChangeLanguage('en')}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                    language === 'en'
                      ? 'bg-[#FFFFFF] text-[#1B5E20] shadow-xs dark:bg-[#223526] dark:text-[#81C784]'
                      : 'text-[#4B5E4D] dark:text-[#9CB0A0]'
                  }`}
                >
                  English
                </button>
                <button
                  type="button"
                  onClick={() => onChangeLanguage('te')}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                    language === 'te'
                      ? 'bg-[#FFFFFF] text-[#1B5E20] shadow-xs dark:bg-[#223526] dark:text-[#81C784]'
                      : 'text-[#4B5E4D] dark:text-[#9CB0A0]'
                  }`}
                >
                  తెలుగు
                </button>
              </div>

              <button
                type="button"
                onClick={onToggleTheme}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[#DCE7DC] px-3 py-1.5 text-xs font-medium text-[#142216] dark:border-[#1F2E23] dark:text-[#EFF5F0]"
              >
                {theme === 'dark' ? (
                  <>
                    <Sun className="h-4 w-4 text-[#81C784]" />
                    <span>{t(language, 'themeLight')}</span>
                  </>
                ) : (
                  <>
                    <Moon className="h-4 w-4 text-[#1B5E20]" />
                    <span>{t(language, 'themeDark')}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Secondary Workspace Preferences Strip (Desktop) */}
      <div className="hidden border-b border-[#E6EFE6] bg-[#F8FAF5] dark:border-[#19261D] dark:bg-[#0B120D] lg:block">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-2 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 text-xs text-[#4B5E4D] dark:text-[#93A897]">
            <span>{t(language, 'brandName')}</span>
            <span aria-hidden="true">/</span>
            <span className="font-medium text-[#142216] dark:text-[#DCE8DD]">
              {navItems.find((n) => n.route === currentRoute)?.label ??
                (user ? t(language, 'navProfile') : t(language, 'navAuth'))}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1 rounded-lg border border-[#DCE7DC] bg-[#FFFFFF] p-0.5 dark:border-[#1F2E23] dark:bg-[#121C15]">
              <Globe className="ml-2 mr-1 h-3.5 w-3.5 text-[#4B5E4D] dark:text-[#93A897]" aria-hidden="true" />
              <button
                type="button"
                onClick={() => onChangeLanguage('en')}
                className={`rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap transition-colors ${
                  language === 'en'
                    ? 'bg-[#DFF3E3] text-[#1B5E20] dark:bg-[#1E3623] dark:text-[#81C784]'
                    : 'text-[#4B5E4D] hover:text-[#142216] dark:text-[#93A897] dark:hover:text-[#EFF5F0]'
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => onChangeLanguage('te')}
                className={`rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap transition-colors ${
                  language === 'te'
                    ? 'bg-[#DFF3E3] text-[#1B5E20] dark:bg-[#1E3623] dark:text-[#81C784]'
                    : 'text-[#4B5E4D] hover:text-[#142216] dark:text-[#93A897] dark:hover:text-[#EFF5F0]'
                }`}
              >
                తెలుగు
              </button>
            </div>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label="Toggle color theme"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCE7DC] bg-[#FFFFFF] px-3 py-1 text-xs font-medium whitespace-nowrap text-[#142216] transition-colors hover:bg-[#DFF3E3]/50 dark:border-[#1F2E23] dark:bg-[#121C15] dark:text-[#EFF5F0] dark:hover:bg-[#1A291E]"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="h-3.5 w-3.5 text-[#81C784]" aria-hidden="true" />
                  <span>{t(language, 'themeLight')}</span>
                </>
              ) : (
                <>
                  <Moon className="h-3.5 w-3.5 text-[#1B5E20]" aria-hidden="true" />
                  <span>{t(language, 'themeDark')}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
