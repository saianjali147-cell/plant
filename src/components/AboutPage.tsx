import { Camera, HeartHandshake, Leaf, ShieldCheck, Sprout } from 'lucide-react';
import type { Language, PageRoute } from '../types';
import { t } from '../i18n/translations';

interface AboutPageProps {
  language: Language;
  onNavigate: (route: PageRoute) => void;
}

export function AboutPage({ language, onNavigate }: AboutPageProps) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="max-w-3xl">
        <h1 className="font-display text-3xl font-bold tracking-tight text-[#142216] sm:text-4xl dark:text-[#EFF5F0]">
          {t(language, 'aboutTitle')}
        </h1>
        <p className="mt-3 text-base leading-relaxed text-[#4B5E4D] dark:text-[#9CB0A0]">
          {t(language, 'aboutSubtitle')}
        </p>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
        {[
          {
            icon: Leaf,
            title: 'Honest AI Diagnostics',
            desc: 'Every leaf scan runs through a real multimodal vision model with transparent confidence scores and strict rejection of blurry or non-plant photos.',
          },
          {
            icon: ShieldCheck,
            title: 'Organic-First Guidance',
            desc: 'We prioritize cultural hygiene, proper irrigation, soil health, and safe organic interventions over harsh chemical advice.',
          },
          {
            icon: HeartHandshake,
            title: 'Built for Every Grower',
            desc: 'Available in both English and Telugu so balcony gardeners, urban nurseries, and regional farmers can act quickly.',
          },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.title}
              className="rounded-2xl border border-[#DCE7DC] bg-[#FFFFFF] p-6 dark:border-[#1F2E23] dark:bg-[#121C15]"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#DFF3E3] text-[#1B5E20] dark:bg-[#1B3320] dark:text-[#81C784]">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </div>
              <h2 className="mt-4 font-display text-lg font-semibold text-[#142216] dark:text-[#EFF5F0]">
                {card.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#4B5E4D] dark:text-[#9CB0A0]">
                {card.desc}
              </p>
            </div>
          );
        })}
      </div>

      <div className="mt-10 rounded-2xl border border-[#DCE7DC] bg-[#FFFFFF] p-8 dark:border-[#1F2E23] dark:bg-[#121C15]">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#1B5E20] dark:text-[#81C784]">
              <Sprout className="h-4 w-4" aria-hidden="true" />
              <span>Responsible Agricultural AI</span>
            </div>
            <h2 className="mt-2 font-display text-2xl font-bold text-[#142216] dark:text-[#EFF5F0]">
              Ready to inspect your plants?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#4B5E4D] dark:text-[#9CB0A0]">
              Upload a leaf photo to generate a complete Plant Health Report, schedule recurring care reminders, and consult PlantPulse Assistant.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('scanner')}
            className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#1B5E20] px-6 py-3.5 text-sm font-semibold whitespace-nowrap text-white hover:bg-[#144718] dark:bg-[#2E7D32]"
          >
            <Camera className="h-4 w-4" aria-hidden="true" />
            <span>{t(language, 'startScan')}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
