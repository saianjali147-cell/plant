import { Leaf, Mail, MapPin, Moon, Sun } from 'lucide-react';
import type { Language, PageRoute } from '../types';
import { t } from '../i18n/translations';

interface FooterProps {
  onNavigate: (route: PageRoute) => void;
  language: Language;
  onChangeLanguage: (lang: Language) => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
}

export function Footer({
  onNavigate,
  language,
  onChangeLanguage,
  theme,
  onToggleTheme,
}: FooterProps) {
  return (
    <footer className="border-t border-[#DCE7DC] bg-[#FFFFFF] dark:border-[#1F2E23] dark:bg-[#0E1710]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#1B5E20] text-white dark:bg-[#2E7D32]">
                <Leaf className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="font-display text-lg font-bold text-[#142216] dark:text-[#EFF5F0]">
                PlantPulse
              </span>
            </div>
            <p className="mt-2 text-xs font-semibold tracking-wide text-[#1B5E20] dark:text-[#81C784]">
              Live and let live
            </p>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-[#4B5E4D] dark:text-[#9CB0A0]">
              {t(language, 'heroSubtitle')}
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-4 text-xs text-[#4B5E4D] dark:text-[#9CB0A0]">
              <span className="inline-flex items-center gap-1.5">
                <Mail className="h-3.5 w-3.5 text-[#1B5E20] dark:text-[#66BB6A]" aria-hidden="true" />
                support@plantcare-ai.org
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-[#1B5E20] dark:text-[#66BB6A]" aria-hidden="true" />
                AgriTech Innovation Center, Hyderabad
              </span>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-[#142216] dark:text-[#EFF5F0]">
              Platform
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-[#4B5E4D] dark:text-[#9CB0A0]">
              <li>
                <button type="button" onClick={() => onNavigate('home')} className="hover:text-[#1B5E20] dark:hover:text-[#81C784]">
                  {t(language, 'navHome')}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('scanner')} className="hover:text-[#1B5E20] dark:hover:text-[#81C784]">
                  {t(language, 'navScanner')}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('dashboard')} className="hover:text-[#1B5E20] dark:hover:text-[#81C784]">
                  {t(language, 'navDashboard')}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('care')} className="hover:text-[#1B5E20] dark:hover:text-[#81C784]">
                  {t(language, 'navCare')}
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-[#142216] dark:text-[#EFF5F0]">
              Resources
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-[#4B5E4D] dark:text-[#9CB0A0]">
              <li>
                <button type="button" onClick={() => onNavigate('assistant')} className="hover:text-[#1B5E20] dark:hover:text-[#81C784]">
                  {t(language, 'navAssistant')}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('history')} className="hover:text-[#1B5E20] dark:hover:text-[#81C784]">
                  {t(language, 'navHistory')}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('about')} className="hover:text-[#1B5E20] dark:hover:text-[#81C784]">
                  {t(language, 'navAbout')}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('auth')} className="hover:text-[#1B5E20] dark:hover:text-[#81C784]">
                  {t(language, 'navAuth')}
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-[#E6EFE6] pt-6 sm:flex-row sm:items-center dark:border-[#1F2E23]">
          <p className="text-xs text-[#596D5C] dark:text-[#8DA391]">
            © {new Date().getFullYear()} PlantPulse – Live and let live. Image-based AI insights are advisory predictions.
          </p>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1 rounded-lg border border-[#DCE7DC] p-0.5 dark:border-[#1F2E23]">
              <button
                type="button"
                onClick={() => onChangeLanguage('en')}
                className={`rounded-md px-2.5 py-1 text-xs font-medium ${
                  language === 'en'
                    ? 'bg-[#DFF3E3] text-[#1B5E20] dark:bg-[#1E3623] dark:text-[#81C784]'
                    : 'text-[#4B5E4D] dark:text-[#9CB0A0]'
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => onChangeLanguage('te')}
                className={`rounded-md px-2.5 py-1 text-xs font-medium ${
                  language === 'te'
                    ? 'bg-[#DFF3E3] text-[#1B5E20] dark:bg-[#1E3623] dark:text-[#81C784]'
                    : 'text-[#4B5E4D] dark:text-[#9CB0A0]'
                }`}
              >
                తెలుగు
              </button>
            </div>

            <button
              type="button"
              onClick={onToggleTheme}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCE7DC] px-3 py-1 text-xs font-medium text-[#142216] dark:border-[#1F2E23] dark:text-[#EFF5F0]"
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
    </footer>
  );
}
