import { useEffect, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  Camera,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  History,
  LayoutDashboard,
  Leaf,
  MessageSquareText,
  ShieldCheck,
  Sprout,
} from 'lucide-react';
import type { Language, PageRoute } from '../types';
import { t } from '../i18n/translations';

interface HomePageProps {
  language: Language;
  onNavigate: (route: PageRoute, options?: { openLibrary?: boolean }) => void;
}

export function HomePage({ language, onNavigate }: HomePageProps) {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [activeSlide, setActiveSlide] = useState(0);
  const [carouselPaused, setCarouselPaused] = useState(false);
  const [failedSlides, setFailedSlides] = useState<Record<number, boolean>>({});
  const [leafImgFailed, setLeafImgFailed] = useState(false);
  const [fieldImgFailed, setFieldImgFailed] = useState(false);

  const heroSlides =
    language === 'te'
      ? [
          {
            src: '/src/assets/images/hero_botanical_lab_1797603922365.jpg',
            alt: 'ఆరోగ్యకరమైన ఆకుపచ్చ పంటలతో నిండిన ఆధునిక గ్రీన్‌హౌస్',
            kicker: 'నిజ-సమయ దృశ్య పరిశీలన · సేంద్రీయ మార్గదర్శనం',
            caption: 'పంట ఒత్తిడి వ్యాప్తి చెందకముందే ఆకు లక్షణాలను ముందుగానే గుర్తించండి.',
          },
          {
            src: '/src/assets/images/carousel_indoor_foliage_1797654509616.jpg',
            alt: 'సూర్యరశ్మితో ప్రకాశించే ఇండోర్ మొక్కలు మరియు మాన్‌స్టెరా',
            kicker: 'ఇండోర్ & బాల్కనీ మొక్కల సంరక్షణ',
            caption: 'నీటిపారుదల సమతుల్యతను కాపాడి ఇంట్లోని మొక్కలను ఆరోగ్యంగా ఉంచండి.',
          },
          {
            src: '/src/assets/images/carousel_field_crops_1797654510499.jpg',
            alt: 'ఉదయపు సూర్యకాంతిలో ఆకుపచ్చ కూరగాయల పంట వరుసలు',
            kicker: 'రైతులకు అనుకూలమైన పంట రక్షణ',
            caption: 'కూరగాయలు మరియు పొలం పంటలకు సురక్షితమైన సేంద్రీయ సూచనలు.',
          },
          {
            src: '/src/assets/images/scanner_leaf_sample_1797603923351.jpg',
            alt: 'టమాటా మరియు ఆకు యొక్క స్పష్టమైన క్లోజ్-అప్ చిత్రం',
            kicker: 'ఖచ్చితమైన ఆకు ఆరోగ్య తనిఖీ',
            caption: 'ఆకు మచ్చలు, రంగు మార్పు మరియు మొక్క జాతిని క్షణాల్లో విశ్లేషించండి.',
          },
        ]
      : [
          {
            src: '/src/assets/images/hero_botanical_lab_1797603922365.jpg',
            alt: 'Modern sunlit agricultural greenhouse filled with healthy green crops',
            kicker: 'Real-time Vision Inspection · Safe Organic Guidance',
            caption: 'Identify early leaf symptoms before crop stress spreads.',
          },
          {
            src: '/src/assets/images/carousel_indoor_foliage_1797654509616.jpg',
            alt: 'Sunlit modern living space with thriving Monstera and potted houseplants',
            kicker: 'Indoor & Balcony Plant Care',
            caption: 'Diagnose overwatering, light stress, and leaf spots on houseplants.',
          },
          {
            src: '/src/assets/images/carousel_field_crops_1797654510499.jpg',
            alt: 'Thriving vegetable crop rows bathed in golden sunrise light',
            kicker: 'Sustainable Field Protection',
            caption: 'Practical cultural care and prevention tips for outdoor vegetable beds.',
          },
          {
            src: '/src/assets/images/scanner_leaf_sample_1797603923351.jpg',
            alt: 'Macro studio photograph of crisp green tomato foliage',
            kicker: 'Precision Leaf Diagnostics',
            caption: 'Inspect leaf venation, lesions, and foliage vitality in seconds.',
          },
        ];

  useEffect(() => {
    if (carouselPaused) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const timer = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % heroSlides.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [carouselPaused, heroSlides.length]);

  const goToPrevSlide = () => {
    setActiveSlide((prev) => (prev - 1 + heroSlides.length) % heroSlides.length);
  };

  const goToNextSlide = () => {
    setActiveSlide((prev) => (prev + 1) % heroSlides.length);
  };

  const faqs =
    language === 'te'
      ? [
          {
            q: 'PlantPulse ఆకు చిత్రాలను ఎలా విశ్లేషిస్తుంది?',
            a: 'మీరు JPG లేదా PNG ఆకు ఫోటోను అప్‌లోడ్ చేసినప్పుడు లేదా కెమెరాతో తీసినప్పుడు, మా AI దృష్టి నమూనా ఆకు ఆకారం, మచ్చలు, రంగు మార్పులను పరిశీలించి సాధ్యమైన వ్యాధి మరియు ఆరోగ్య స్థితిని నిజ-సమయంలో అంచనా వేస్తుంది.',
          },
          {
            q: 'AI ఫలితాలు నకిలీవి లేదా ముందుగా సేవ్ చేసినవా?',
            a: 'కాదు. ప్రతి స్కాన్ నిజమైన AI మోడల్‌కు పంపబడుతుంది. ఇమేజ్ అస్పష్టంగా ఉంటే లేదా మొక్క కాకపోతే, నకిలీ ఫలితం చూపకుండా స్పష్టంగా తెలియజేస్తుంది.',
          },
          {
            q: 'రసాయన మందులు లేని సేంద్రీయ సూచనలు లభిస్తాయా?',
            a: 'అవును. ప్రతి నివేదికలో సేంద్రీయ సంరక్షణ ప్రత్యామ్నాయాలు, నీరు పోసే పద్ధతులు, సూర్యరశ్మి మరియు నేల ఆరోగ్య చిట్కాలు ఉంటాయి.',
          },
          {
            q: 'నా మొక్కల స్కాన్‌లను మరియు సంరక్షణ రిమైండర్లను సేవ్ చేయవచ్చా?',
            a: 'అవును. మీ ఖాతాలో లేదా ప్రస్తుత బ్రౌజర్‌లో స్కాన్ చరిత్ర, సంరక్షణ క్యాలెండర్ మరియు రెండు స్కాన్‌ల పోలికను సేవ్ చేయవచ్చు.',
          },
        ]
      : [
          {
            q: 'How does PlantPulse detect plant diseases from leaf photos?',
            a: 'When you upload or capture a clear JPG or PNG leaf image, our server-side vision AI inspects visible spots, chlorosis, lesions, and plant structure to return a real-time assessment with confidence and severity.',
          },
          {
            q: 'What happens if I upload a blurry photo or a non-plant image?',
            a: 'PlantPulse never fabricates results. If the photo is unclear, poorly lit, or does not contain foliage, the scanner explains why it could not classify the image and prompts for a clearer shot.',
          },
          {
            q: 'Does the platform support organic and low-toxicity plant care?',
            a: 'Yes. Every Plant Health Report includes cultural care steps, watering and sunlight adjustments, soil improvements, and organic care alternatives without hazardous chemical recommendations.',
          },
          {
            q: 'Are dashboard metrics and scan histories based on real data?',
            a: 'Yes. Your Plant Health Dashboard, Weekly Activity chart, and Scan Comparison tools calculate metrics strictly from your actual saved plant scans and care tasks.',
          },
        ];

  const scrollToFeatures = () => {
    const el = document.getElementById('features-section');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="bg-[#F8FAF5] dark:bg-[#0B120D]">
      {/* 1. Hero Section */}
      <section className="mx-auto max-w-7xl px-4 pb-16 pt-10 sm:px-6 lg:px-8 lg:pb-24 lg:pt-14">
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="flex flex-col justify-center lg:col-span-6">
            <p className="text-sm font-medium text-[#1B5E20] dark:text-[#66BB6A]">
              Live and let live · Free Smart Plant Diagnostics
            </p>
            <h1 className="mt-3 max-w-xl font-display text-[clamp(2.25rem,4vw,3.65rem)] font-bold leading-[1.1] tracking-tight text-balance text-[#142216] dark:text-[#EFF5F0]">
              {t(language, 'heroTitle')}{' '}
              <span aria-hidden="true" className="inline-block align-middle text-[#4CAF50]">
                <Sprout className="inline h-9 w-9 sm:h-10 sm:w-10" />
              </span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#425544] sm:text-lg dark:text-[#A4B5A7]">
              {t(language, 'heroSubtitle')}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={() => onNavigate('scanner')}
                className="inline-flex items-center gap-2 rounded-xl bg-[#1B5E20] px-6 py-3.5 text-sm font-semibold whitespace-nowrap text-white transition-colors duration-150 hover:bg-[#144718] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B5E20] dark:bg-[#2E7D32] dark:hover:bg-[#388E3C]"
              >
                <Camera className="h-4 w-4" aria-hidden="true" />
                <span>{t(language, 'startScan')}</span>
              </button>

              <button
                type="button"
                onClick={scrollToFeatures}
                className="inline-flex items-center gap-2 rounded-xl border border-[#C9DBC9] bg-[#FFFFFF] px-5 py-3.5 text-sm font-semibold whitespace-nowrap text-[#142216] transition-colors duration-150 hover:bg-[#DFF3E3]/60 dark:border-[#243628] dark:bg-[#121C15] dark:text-[#EFF5F0] dark:hover:bg-[#1B2B20]"
              >
                <span>{t(language, 'exploreFeatures')}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => onNavigate('care', { openLibrary: true })}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium whitespace-nowrap text-[#1B5E20] underline-offset-4 hover:underline dark:text-[#81C784]"
              >
                <BookOpen className="h-4 w-4" aria-hidden="true" />
                <span>{t(language, 'openLibrary')}</span>
              </button>
            </div>

            <div className="mt-10 grid grid-cols-3 gap-6 border-t border-[#DCE7DC] pt-6 dark:border-[#1F2E23]">
              <div>
                <div className="font-display text-lg font-bold text-[#142216] dark:text-[#EFF5F0]">
                  JPG & PNG
                </div>
                <div className="mt-0.5 text-xs text-[#4B5E4D] dark:text-[#9CB0A0]">
                  Upload or live camera
                </div>
              </div>
              <div>
                <div className="font-display text-lg font-bold text-[#142216] dark:text-[#EFF5F0]">
                  14+ Crops
                </div>
                <div className="mt-0.5 text-xs text-[#4B5E4D] dark:text-[#9CB0A0]">
                  Searchable care guide
                </div>
              </div>
              <div>
                <div className="font-display text-lg font-bold text-[#142216] dark:text-[#EFF5F0]">
                  EN / తెలుగు
                </div>
                <div className="mt-0.5 text-xs text-[#4B5E4D] dark:text-[#9CB0A0]">
                  Bilingual AI diagnostics
                </div>
              </div>
            </div>
          </div>

          {/* Right Hero Botanical Carousel */}
          <div className="lg:col-span-6">
            <div
              onMouseEnter={() => setCarouselPaused(true)}
              onMouseLeave={() => setCarouselPaused(false)}
              onFocusCapture={() => setCarouselPaused(true)}
              onBlurCapture={() => setCarouselPaused(false)}
              role="region"
              aria-roledescription="carousel"
              aria-label="PlantPulse botanical showcase"
              className="relative h-full min-h-[340px] overflow-hidden rounded-2xl border border-[#DCE7DC] bg-[#DFF3E3] dark:border-[#1F2E23] dark:bg-[#132016] lg:min-h-[460px]"
            >
              {/* Slide Track */}
              <div
                className="flex h-full min-h-[340px] transition-transform duration-500 ease-out lg:min-h-[460px]"
                style={{ transform: `translateX(-${activeSlide * 100}%)` }}
              >
                {heroSlides.map((slide, idx) => (
                  <div
                    key={slide.src}
                    className="relative h-full w-full shrink-0"
                    aria-hidden={activeSlide !== idx}
                  >
                    {!failedSlides[idx] ? (
                      <img
                        src={slide.src}
                        alt={slide.alt}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedSlides((prev) => ({ ...prev, [idx]: true }))
                        }
                        className="h-full min-h-[340px] w-full object-cover lg:min-h-[460px]"
                      />
                    ) : (
                      <div className="flex h-full min-h-[340px] flex-col items-center justify-center bg-gradient-to-br from-[#DFF3E3] to-[#C8E6C9] p-8 text-center dark:from-[#16271A] dark:to-[#1E3524] lg:min-h-[460px]">
                        <Leaf className="h-14 w-14 text-[#1B5E20] dark:text-[#66BB6A]" />
                        <p className="mt-3 font-display text-lg font-semibold text-[#1B5E20] dark:text-[#EFF5F0]">
                          {slide.caption}
                        </p>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* Previous / Next Controls */}
              <button
                type="button"
                onClick={goToPrevSlide}
                aria-label="Previous slide"
                className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-black/45 text-white backdrop-blur-xs transition-colors hover:bg-black/65 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={goToNextSlide}
                aria-label="Next slide"
                className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-black/45 text-white backdrop-blur-xs transition-colors hover:bg-black/65 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <ChevronRight className="h-5 w-5" aria-hidden="true" />
              </button>

              {/* Bottom Caption Scrim + Slide Indicators */}
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent p-5 pt-12 text-white sm:p-6">
                <div className="flex items-end justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-[#C8E6C9]">
                      {heroSlides[activeSlide].kicker}
                    </p>
                    <p className="mt-1 font-display text-base font-semibold leading-snug text-white">
                      {heroSlides[activeSlide].caption}
                    </p>
                  </div>
                  <span className="shrink-0 font-mono text-xs tabular-nums text-white/80">
                    0{activeSlide + 1} / 0{heroSlides.length}
                  </span>
                </div>

                {/* Progress Indicator Bars */}
                <div className="mt-4 flex items-center gap-2" role="tablist" aria-label="Carousel slides">
                  {heroSlides.map((slide, idx) => (
                    <button
                      key={slide.src}
                      type="button"
                      role="tab"
                      aria-selected={activeSlide === idx}
                      aria-label={`Show slide ${idx + 1}`}
                      onClick={() => setActiveSlide(idx)}
                      className={`h-1.5 flex-1 rounded-full transition-colors duration-200 ${
                        activeSlide === idx
                          ? 'bg-[#81C784]'
                          : 'bg-white/30 hover:bg-white/55'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. How It Works */}
      <section className="border-y border-[#DCE7DC] bg-[#FFFFFF] py-16 dark:border-[#1F2E23] dark:bg-[#0E1710] lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl font-bold tracking-tight text-balance text-[#142216] sm:text-3xl dark:text-[#EFF5F0]">
              {t(language, 'howItWorksTitle')}
            </h2>
            <p className="mt-2 text-base text-[#4B5E4D] dark:text-[#9CB0A0]">
              {t(language, 'howItWorksSubtitle')}
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {[
              {
                title: t(language, 'step1Title'),
                desc: t(language, 'step1Desc'),
                icon: Camera,
              },
              {
                title: t(language, 'step2Title'),
                desc: t(language, 'step2Desc'),
                icon: ShieldCheck,
              },
              {
                title: t(language, 'step3Title'),
                desc: t(language, 'step3Desc'),
                icon: CalendarDays,
              },
            ].map((step) => {
              const Icon = step.icon;
              return (
                <div
                  key={step.title}
                  className="rounded-2xl border border-[#DCE7DC] bg-[#F8FAF5] p-6 transition-colors duration-150 hover:border-[#4CAF50] dark:border-[#1F2E23] dark:bg-[#121C15] dark:hover:border-[#4CAF50]"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#DFF3E3] text-[#1B5E20] dark:bg-[#1B3320] dark:text-[#81C784]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="mt-5 font-display text-lg font-semibold text-[#142216] dark:text-[#EFF5F0]">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#4B5E4D] dark:text-[#9CB0A0]">
                    {step.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. Features Bento Section */}
      <section id="features-section" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="max-w-2xl">
          <h2 className="font-display text-2xl font-bold tracking-tight text-balance text-[#142216] sm:text-3xl dark:text-[#EFF5F0]">
            {t(language, 'featuresTitle')}
          </h2>
          <p className="mt-2 text-base text-[#4B5E4D] dark:text-[#9CB0A0]">
            {t(language, 'featuresSubtitle')}
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Marquee Feature 1 */}
          <div className="flex flex-col justify-between overflow-hidden rounded-2xl border border-[#DCE7DC] bg-[#FFFFFF] dark:border-[#1F2E23] dark:bg-[#121C15] lg:col-span-7">
            <div className="p-6 sm:p-8">
              <div className="flex items-center gap-2 text-xs font-medium text-[#1B5E20] dark:text-[#81C784]">
                <Camera className="h-4 w-4" aria-hidden="true" />
                <span>AI Vision Classification</span>
              </div>
              <h3 className="mt-2 font-display text-xl font-bold text-[#142216] dark:text-[#EFF5F0]">
                Leaf Symptom & Disease Screening
              </h3>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#4B5E4D] dark:text-[#9CB0A0]">
                Upload a photo or open your mobile camera to evaluate leaf discoloration, blight patterns, mildew, or nutrient stress. Receive health scores, confidence levels, and downloadable care reports.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('scanner')}
                className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#1B5E20] hover:underline dark:text-[#81C784]"
              >
                <span>Open Plant Scanner</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <div className="h-60 w-full overflow-hidden border-t border-[#E6EFE6] bg-[#DFF3E3] dark:border-[#1F2E23] dark:bg-[#162419]">
              {!leafImgFailed ? (
                <img
                  src="/src/assets/images/scanner_leaf_sample_1797603923351.jpg"
                  alt="Macro studio photograph of a crisp green tomato leaf"
                  referrerPolicy="no-referrer"
                  onError={() => setLeafImgFailed(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-[#1B5E20]">
                  <Leaf className="h-10 w-10" />
                </div>
              )}
            </div>
          </div>

          {/* Feature Stack Column */}
          <div className="flex flex-col gap-6 lg:col-span-5">
            <div className="rounded-2xl border border-[#DCE7DC] bg-[#FFFFFF] p-6 dark:border-[#1F2E23] dark:bg-[#121C15]">
              <div className="flex items-center gap-2 text-xs font-medium text-[#1B5E20] dark:text-[#81C784]">
                <MessageSquareText className="h-4 w-4" aria-hidden="true" />
                <span>24/7 Agronomic Q&A</span>
              </div>
              <h3 className="mt-2 font-display text-lg font-bold text-[#142216] dark:text-[#EFF5F0]">
                PlantPulse Assistant
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#4B5E4D] dark:text-[#9CB0A0]">
                Ask natural questions about soil health, organic compost, watering intervals, or pest prevention in English or Telugu.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('assistant')}
                className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#1B5E20] hover:underline dark:text-[#81C784]"
              >
                <span>Chat with Assistant</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="rounded-2xl border border-[#DCE7DC] bg-[#FFFFFF] p-6 dark:border-[#1F2E23] dark:bg-[#121C15]">
              <div className="flex items-center gap-2 text-xs font-medium text-[#1B5E20] dark:text-[#81C784]">
                <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
                <span>Real Record Analytics</span>
              </div>
              <h3 className="mt-2 font-display text-lg font-bold text-[#142216] dark:text-[#EFF5F0]">
                Health Dashboard & Scan Comparison
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#4B5E4D] dark:text-[#9CB0A0]">
                Track healthy vs. at-risk plants over time and compare past and recent leaf scans side by side to verify recovery.
              </p>
              <div className="mt-4 flex flex-wrap gap-4">
                <button
                  type="button"
                  onClick={() => onNavigate('dashboard')}
                  className="inline-flex items-center gap-1 text-sm font-semibold text-[#1B5E20] hover:underline dark:text-[#81C784]"
                >
                  <span>View Dashboard</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('history')}
                  className="inline-flex items-center gap-1 text-sm font-semibold text-[#4B5E4D] hover:text-[#1B5E20] hover:underline dark:text-[#9CB0A0] dark:hover:text-[#81C784]"
                >
                  <History className="h-4 w-4" aria-hidden="true" />
                  <span>Scan History</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Benefits Section */}
      <section className="border-y border-[#DCE7DC] bg-[#FFFFFF] py-16 dark:border-[#1F2E23] dark:bg-[#0E1710] lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="overflow-hidden rounded-2xl border border-[#DCE7DC] bg-[#DFF3E3] dark:border-[#1F2E23] dark:bg-[#162419] lg:col-span-5">
              {!fieldImgFailed ? (
                <img
                  src="/src/assets/images/feature_agtech_field_1797603924840.jpg"
                  alt="Growers inspecting healthy crop leaves in a sunlit nursery"
                  referrerPolicy="no-referrer"
                  onError={() => setFieldImgFailed(true)}
                  className="h-full max-h-[420px] w-full object-cover"
                />
              ) : (
                <div className="flex h-80 items-center justify-center text-[#1B5E20]">
                  <Sprout className="h-12 w-12" />
                </div>
              )}
            </div>

            <div className="lg:col-span-7">
              <h2 className="font-display text-2xl font-bold tracking-tight text-balance text-[#142216] sm:text-3xl dark:text-[#EFF5F0]">
                {t(language, 'benefitsTitle')}
              </h2>
              <p className="mt-3 text-base text-[#4B5E4D] dark:text-[#9CB0A0]">
                Designed to be clear enough for first-time balcony gardeners and practical enough for field farmers.
              </p>

              <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2">
                {[
                  {
                    title: 'Early Intervention',
                    desc: 'Spot fungal and nutrient stress patterns early before symptoms spread across beds.',
                  },
                  {
                    title: 'Safe, Organic-First Advice',
                    desc: 'Every recommendation prioritizes cultural pruning, airflow, compost, and safe remedies.',
                  },
                  {
                    title: 'Structured Care Scheduling',
                    desc: 'Turn scan findings directly into watering, fertilizing, and pruning calendar reminders.',
                  },
                  {
                    title: 'Accessible in English & Telugu',
                    desc: 'Switch seamlessly between English and Telugu across menus, AI reports, and chat.',
                  },
                ].map((benefit) => (
                  <div key={benefit.title} className="flex items-start gap-3">
                    <CheckCircle2
                      className="mt-0.5 h-5 w-5 shrink-0 text-[#4CAF50]"
                      aria-hidden="true"
                    />
                    <div>
                      <h3 className="font-display text-base font-semibold text-[#142216] dark:text-[#EFF5F0]">
                        {benefit.title}
                      </h3>
                      <p className="mt-1 text-sm leading-relaxed text-[#4B5E4D] dark:text-[#9CB0A0]">
                        {benefit.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Frequently Asked Questions */}
      <section className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <h2 className="text-center font-display text-2xl font-bold tracking-tight text-[#142216] sm:text-3xl dark:text-[#EFF5F0]">
          {t(language, 'faqTitle')}
        </h2>

        <div className="mt-8 divide-y divide-[#DCE7DC] rounded-2xl border border-[#DCE7DC] bg-[#FFFFFF] dark:divide-[#1F2E23] dark:border-[#1F2E23] dark:bg-[#121C15]">
          {faqs.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={item.q}>
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left transition-colors hover:bg-[#F8FAF5] dark:hover:bg-[#17241A]"
                >
                  <span className="font-display text-base font-semibold text-[#142216] dark:text-[#EFF5F0]">
                    {item.q}
                  </span>
                  <ChevronDown
                    className={`h-5 w-5 shrink-0 text-[#4B5E4D] transition-transform duration-150 dark:text-[#9CB0A0] ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>
                {isOpen && (
                  <div className="px-6 pb-5 text-sm leading-relaxed text-[#4B5E4D] dark:text-[#9CB0A0]">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
