import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent, type ReactNode } from 'react';
import {
  AlertCircle,
  Bot,
  Check,
  Copy,
  Droplets,
  Eraser,
  Leaf,
  Loader2,
  Send,
  ShieldCheck,
  Shovel,
  Sprout,
  Sun,
  User,
  X,
} from 'lucide-react';
import type { ChatMessage, Language, PlantAnalysisResult } from '../types';
import { t } from '../i18n/translations';
import {
  clearChatHistoryForUser,
  generateId,
  getChatHistoryForUser,
  saveChatHistoryForUser,
} from '../services/storageService';

interface AssistantPageProps {
  language: Language;
  userId: string;
  activeContextAnalysis: PlantAnalysisResult | null;
  onClearContext: () => void;
}

function renderInlineBold(text: string): ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-[#142216] dark:text-[#EFF5F0]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

function FormattedAssistantReply({ text }: { text: string }) {
  const lines = text.split('\n');
  const blocks: ReactNode[] = [];
  let listItems: string[] = [];

  const flushList = (keyPrefix: string) => {
    if (listItems.length === 0) return;
    blocks.push(
      <ul key={`${keyPrefix}-list`} className="my-2 space-y-1.5 pl-4">
        {listItems.map((item, idx) => (
          <li key={idx} className="flex items-start gap-2 text-sm leading-relaxed">
            <span
              className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#4CAF50]"
              aria-hidden="true"
            />
            <span>{renderInlineBold(item)}</span>
          </li>
        ))}
      </ul>
    );
    listItems = [];
  };

  lines.forEach((rawLine, idx) => {
    const line = rawLine.trim();
    if (!line) {
      flushList(`empty-${idx}`);
      return;
    }

    if (line.startsWith('### ') || line.startsWith('## ')) {
      flushList(`hdr-${idx}`);
      const heading = line.replace(/^#{2,3}\s+/, '');
      blocks.push(
        <h4
          key={`h-${idx}`}
          className="mt-3 mb-1 font-display text-sm font-bold text-[#1B5E20] first:mt-0 dark:text-[#81C784]"
        >
          {renderInlineBold(heading)}
        </h4>
      );
      return;
    }

    const bulletMatch = line.match(/^[-*•]\s+(.*)$/);
    const numberedMatch = line.match(/^\d+\.\s+(.*)$/);
    if (bulletMatch) {
      listItems.push(bulletMatch[1]);
      return;
    }
    if (numberedMatch) {
      listItems.push(numberedMatch[1]);
      return;
    }

    flushList(`p-${idx}`);
    blocks.push(
      <p key={`p-${idx}`} className="my-1.5 text-sm leading-relaxed first:mt-0 last:mb-0">
        {renderInlineBold(line)}
      </p>
    );
  });

  flushList('end');
  return <div>{blocks}</div>;
}

export function AssistantPage({
  language,
  userId,
  activeContextAnalysis,
  onClearContext,
}: AssistantPageProps) {
  const [messages, setMessages] = useState<ChatMessage[]>(() => getChatHistoryForUser(userId));
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [thumbFailed, setThumbFailed] = useState(false);
  const scrollEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setMessages(getChatHistoryForUser(userId));
  }, [userId]);

  const topicLaunchers =
    language === 'te'
      ? [
          {
            label: 'ఆకు వ్యాధులు',
            icon: ShieldCheck,
            prompt: 'టమాటా ఆకులు పసుపు రంగులోకి మారి గోధుమ మచ్చలు రావడానికి కారణాలు మరియు సేంద్రీయ నివారణ ఏమిటి?',
          },
          {
            label: 'నీటి షెడ్యూల్',
            icon: Droplets,
            prompt: 'ఇండోర్ మరియు బాల్కనీ మొక్కలకు వేర్లు కుళ్ళిపోకుండా ఎన్ని రోజులకు ఒకసారి నీరు పోయాలి?',
          },
          {
            label: 'నేల & ఎరువులు',
            icon: Shovel,
            prompt: 'కూరగాయల మొక్కలకు సేంద్రీయ కంపోస్ట్ మరియు నేల pH ఎలా సమతుల్యం చేయాలి?',
          },
          {
            label: 'సూర్యరశ్మి & పెరుగుదల',
            icon: Sun,
            prompt: 'పూలు మరియు కాయలు బాగా రావడానికి మొక్కలకు ఎంత సూర్యరశ్మి మరియు కత్తిరింపు అవసరం?',
          },
        ]
      : [
          {
            label: 'Leaf Diseases & Pests',
            icon: ShieldCheck,
            prompt: 'Why are my tomato plant lower leaves turning yellow with brown spots, and how do I treat it organically?',
          },
          {
            label: 'Watering Schedules',
            icon: Droplets,
            prompt: 'How often should I water indoor houseplants and potted herbs without causing root rot?',
          },
          {
            label: 'Soil Health & Compost',
            icon: Shovel,
            prompt: 'How can I improve heavy clay garden soil drainage and balance organic nutrients naturally?',
          },
          {
            label: 'Sunlight & Organic Care',
            icon: Sun,
            prompt: 'What are safe organic methods for preventing powdery mildew in humid outdoor gardens?',
          },
        ];

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || loading) return;

    setErrorMsg('');
    const userMsg: ChatMessage = {
      id: generateId('msg'),
      role: 'user',
      text: trimmed,
      createdAt: new Date().toISOString(),
    };

    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    saveChatHistoryForUser(userId, nextMessages);
    setInputText('');
    setLoading(true);

    const contextSummary = activeContextAnalysis
      ? `Plant: ${activeContextAnalysis.plantName}, Status: ${activeContextAnalysis.status}, Detected Condition: ${activeContextAnalysis.detectedDisease}, Health Score: ${activeContextAnalysis.healthScore}/100, Symptoms: ${(activeContextAnalysis.symptoms ?? []).join(', ')}.`
      : '';

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: nextMessages.map((m) => ({ role: m.role, text: m.text })),
          language,
          plantContext: contextSummary,
        }),
      });

      const payload = (await res.json()) as { reply?: string; error?: string };
      if (!res.ok || !payload.reply) {
        throw new Error(payload.error || 'Unable to reach PlantPulse Assistant.');
      }

      const assistantMsg: ChatMessage = {
        id: generateId('msg'),
        role: 'assistant',
        text: payload.reply,
        createdAt: new Date().toISOString(),
      };
      setMessages((prev) => {
        const updated = [...prev, assistantMsg];
        saveChatHistoryForUser(userId, updated);
        return updated;
      });
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Unexpected chat error occurred.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendMessage(inputText);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void sendMessage(inputText);
    }
  };

  const handleCopyMessage = async (msg: ChatMessage) => {
    try {
      await navigator.clipboard.writeText(msg.text);
      setCopiedId(msg.id);
      window.setTimeout(() => setCopiedId((curr) => (curr === msg.id ? null : curr)), 1800);
    } catch {
      // Clipboard blocked in non-secure context; ignore silently
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#DCE7DC] pb-6 sm:flex-row sm:items-end dark:border-[#1F2E23]">
        <div>
          <p className="text-xs font-medium text-[#1B5E20] dark:text-[#81C784]">
            Agronomic Advisory · English & తెలుగు
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-[#142216] dark:text-[#EFF5F0]">
            {t(language, 'assistantTitle')}
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-[#4B5E4D] dark:text-[#9CB0A0]">
            {t(language, 'assistantSubtitle')}
          </p>
        </div>

        {messages.length > 0 && (
          <button
            type="button"
            onClick={() => {
              setMessages([]);
              clearChatHistoryForUser(userId);
              setErrorMsg('');
            }}
            className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-[#DCE7DC] bg-[#FFFFFF] px-4 py-2.5 text-xs font-semibold whitespace-nowrap text-[#142216] transition-colors hover:bg-[#DFF3E3]/50 dark:border-[#1F2E23] dark:bg-[#121C15] dark:text-[#EFF5F0] dark:hover:bg-[#18261B]"
          >
            <Eraser className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t(language, 'clearChat')}</span>
          </button>
        )}
      </div>

      {/* 2-Column Botanical Studio Layout */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Sidebar: Botanical Guide & Topic Launchers */}
        <aside className="space-y-5 lg:col-span-4">
          {/* Botanical Studio Card */}
          <div className="overflow-hidden rounded-2xl border border-[#DCE7DC] bg-[#FFFFFF] dark:border-[#1F2E23] dark:bg-[#121C15]">
            <div className="h-36 w-full overflow-hidden border-b border-[#E6EFE6] bg-[#DFF3E3] dark:border-[#1F2E23] dark:bg-[#162419]">
              {!thumbFailed ? (
                <img
                  src="/src/assets/images/botanical_care_guide_1797603924232.jpg"
                  alt="Botanical gardening tools, terracotta pot, and healthy leaves"
                  referrerPolicy="no-referrer"
                  onError={() => setThumbFailed(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-[#1B5E20]">
                  <Sprout className="h-10 w-10" />
                </div>
              )}
            </div>
            <div className="p-5">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#1B5E20] text-white dark:bg-[#2E7D32]">
                  <Bot className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="font-display text-base font-bold text-[#142216] dark:text-[#EFF5F0]">
                    PlantPulse Agronomist
                  </h2>
                  <p className="text-xs text-[#4B5E4D] dark:text-[#9CB0A0]">
                    Organic care · Disease ID · Soil health
                  </p>
                </div>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-[#4B5E4D] dark:text-[#9CB0A0]">
                Ask follow-up questions about any leaf scan, watering schedule, compost ratio, or organic pest prevention method.
              </p>
            </div>
          </div>

          {/* Active Scan Context Box */}
          {activeContextAnalysis && (
            <div className="rounded-2xl border border-[#A5D6A7] bg-[#DFF3E3]/70 p-4 dark:border-[#2E7D32] dark:bg-[#162C1B]">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#1B5E20] dark:text-[#81C784]">
                  <Leaf className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Attached Scan Context</span>
                </div>
                <button
                  type="button"
                  onClick={onClearContext}
                  aria-label="Remove plant context"
                  className="rounded p-1 text-[#1B5E20] hover:bg-black/5 dark:text-[#81C784] dark:hover:bg-white/10"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="mt-2 text-sm font-bold text-[#142216] dark:text-[#EFF5F0]">
                {activeContextAnalysis.plantName}
              </div>
              <div className="mt-0.5 text-xs text-[#394A3B] dark:text-[#B4C5B7]">
                {activeContextAnalysis.detectedDisease} ·{' '}
                <span className="font-mono tabular-nums">
                  {activeContextAnalysis.healthScore}/100
                </span>
              </div>
            </div>
          )}

          {/* Quick Topic Prompts */}
          <div className="rounded-2xl border border-[#DCE7DC] bg-[#FFFFFF] p-5 dark:border-[#1F2E23] dark:bg-[#121C15]">
            <h3 className="font-display text-sm font-semibold text-[#142216] dark:text-[#EFF5F0]">
              Quick Advisory Topics
            </h3>
            <div className="mt-3 space-y-2">
              {topicLaunchers.map((topic) => {
                const Icon = topic.icon;
                return (
                  <button
                    key={topic.label}
                    type="button"
                    disabled={loading}
                    onClick={() => void sendMessage(topic.prompt)}
                    className="flex w-full items-start gap-3 rounded-xl border border-[#E6EFE6] bg-[#F8FAF5] p-3 text-left transition-colors hover:border-[#4CAF50] hover:bg-[#DFF3E3]/50 disabled:opacity-50 dark:border-[#1F2E23] dark:bg-[#0E1710] dark:hover:border-[#4CAF50] dark:hover:bg-[#17281B]"
                  >
                    <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#DFF3E3] text-[#1B5E20] dark:bg-[#1B3320] dark:text-[#81C784]">
                      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-[#142216] dark:text-[#EFF5F0]">
                        {topic.label}
                      </div>
                      <div className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-[#4B5E4D] dark:text-[#9CB0A0]">
                        {topic.prompt}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </aside>

        {/* Right Main Conversation Viewport */}
        <section className="flex h-[640px] flex-col overflow-hidden rounded-2xl border border-[#DCE7DC] bg-[#FFFFFF] dark:border-[#1F2E23] dark:bg-[#121C15] lg:col-span-8">
          {/* Conversation Toolbar */}
          <div className="flex items-center justify-between border-b border-[#E6EFE6] bg-[#F8FAF5] px-5 py-3 dark:border-[#1F2E23] dark:bg-[#0E1710]">
            <div className="flex items-center gap-2 text-xs font-medium text-[#4B5E4D] dark:text-[#9CB0A0]">
              <Sprout className="h-4 w-4 text-[#1B5E20] dark:text-[#81C784]" aria-hidden="true" />
              <span>Conversation History</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">
                {messages.length} {messages.length === 1 ? 'message' : 'messages'}
              </span>
            </div>
            <span className="text-xs text-[#596D5C] dark:text-[#8DA391]">
              {language === 'te' ? 'తెలుగు మోడ్' : 'English Mode'}
            </span>
          </div>

          {/* Message Feed */}
          <div className="flex-1 space-y-5 overflow-y-auto p-5 sm:p-6">
            {messages.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#DFF3E3] text-[#1B5E20] dark:bg-[#1B3320] dark:text-[#81C784]">
                  <Bot className="h-7 w-7" aria-hidden="true" />
                </div>
                <h2 className="mt-4 font-display text-xl font-bold text-[#142216] dark:text-[#EFF5F0]">
                  Ask PlantPulse Assistant Anything
                </h2>
                <p className="mt-1.5 max-w-md text-sm text-[#4B5E4D] dark:text-[#9CB0A0]">
                  Describe leaf spots, yellowing, watering issues, or soil conditions—or choose a topic below to start immediately.
                </p>

                <div className="mt-6 grid w-full max-w-2xl grid-cols-1 gap-3 sm:grid-cols-2">
                  {topicLaunchers.map((item) => (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => void sendMessage(item.prompt)}
                      className="rounded-xl border border-[#DCE7DC] bg-[#F8FAF5] p-3.5 text-left transition-colors hover:border-[#4CAF50] hover:bg-[#DFF3E3]/50 dark:border-[#1F2E23] dark:bg-[#0E1710] dark:hover:border-[#4CAF50] dark:hover:bg-[#17281B]"
                    >
                      <div className="text-xs font-semibold text-[#1B5E20] dark:text-[#81C784]">
                        {item.label}
                      </div>
                      <div className="mt-1 text-xs leading-relaxed text-[#394A3B] dark:text-[#B4C5B7]">
                        {item.prompt}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((msg) => {
                const isUser = msg.role === 'user';
                const timeLabel = new Date(msg.createdAt).toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                });

                return (
                  <div
                    key={msg.id}
                    className={`flex items-start gap-3 ${
                      isUser ? 'flex-row-reverse' : 'flex-row'
                    }`}
                  >
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                        isUser
                          ? 'bg-[#1B5E20] text-white dark:bg-[#2E7D32]'
                          : 'bg-[#DFF3E3] text-[#1B5E20] dark:bg-[#1B3320] dark:text-[#81C784]'
                      }`}
                    >
                      {isUser ? (
                        <User className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <Bot className="h-4 w-4" aria-hidden="true" />
                      )}
                    </div>

                    <div className={`max-w-[85%] space-y-1 ${isUser ? 'items-end' : 'items-start'}`}>
                      <div
                        className={`rounded-2xl px-4 py-3 ${
                          isUser
                            ? 'bg-[#1B5E20] text-sm leading-relaxed whitespace-pre-wrap text-white dark:bg-[#2E7D32]'
                            : 'border border-[#E6EFE6] bg-[#F8FAF5] text-[#142216] dark:border-[#1F2E23] dark:bg-[#0E1710] dark:text-[#EFF5F0]'
                        }`}
                      >
                        {isUser ? msg.text : <FormattedAssistantReply text={msg.text} />}
                      </div>

                      <div
                        className={`flex items-center gap-3 px-1 text-[11px] text-[#596D5C] dark:text-[#8DA391] ${
                          isUser ? 'justify-end' : 'justify-start'
                        }`}
                      >
                        <span className="font-mono tabular-nums">{timeLabel}</span>
                        {!isUser && (
                          <button
                            type="button"
                            onClick={() => void handleCopyMessage(msg)}
                            className="inline-flex items-center gap-1 hover:text-[#1B5E20] dark:hover:text-[#81C784]"
                          >
                            {copiedId === msg.id ? (
                              <>
                                <Check className="h-3 w-3" aria-hidden="true" />
                                <span>Copied</span>
                              </>
                            ) : (
                              <>
                                <Copy className="h-3 w-3" aria-hidden="true" />
                                <span>Copy</span>
                              </>
                            )}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            )}

            {loading && (
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#DFF3E3] text-[#1B5E20] dark:bg-[#1B3320] dark:text-[#81C784]">
                  <Bot className="h-4 w-4" aria-hidden="true" />
                </div>
                <div className="inline-flex items-center gap-2 rounded-2xl border border-[#E6EFE6] bg-[#F8FAF5] px-4 py-3 text-xs font-medium text-[#4B5E4D] dark:border-[#1F2E23] dark:bg-[#0E1710] dark:text-[#9CB0A0]">
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-[#1B5E20] dark:text-[#81C784]" aria-hidden="true" />
                  <span>Preparing personalized plant care guidance...</span>
                </div>
              </div>
            )}

            {errorMsg && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-[#FCA5A5] bg-[#FEE2E2]/70 p-3 text-xs text-[#991B1B] dark:border-[#991B1B]/60 dark:bg-[#2B1215] dark:text-[#FCA5A5]"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div ref={scrollEndRef} />
          </div>

          {/* Input Composer */}
          <form
            onSubmit={handleSubmit}
            className="border-t border-[#E6EFE6] bg-[#F8FAF5] p-3.5 sm:px-5 dark:border-[#1F2E23] dark:bg-[#0E1710]"
          >
            <div className="flex items-end gap-3">
              <textarea
                rows={2}
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={t(language, 'chatPlaceholder')}
                disabled={loading}
                className="max-h-32 flex-1 resize-none rounded-xl border border-[#DCE7DC] bg-[#FFFFFF] px-4 py-2.5 text-sm text-[#142216] focus:border-[#1B5E20] focus:outline-none disabled:opacity-60 dark:border-[#243628] dark:bg-[#121C15] dark:text-[#EFF5F0]"
              />
              <button
                type="submit"
                disabled={!inputText.trim() || loading}
                className="inline-flex h-[46px] shrink-0 items-center gap-2 rounded-xl bg-[#1B5E20] px-5 text-sm font-semibold whitespace-nowrap text-white transition-colors hover:bg-[#144718] disabled:cursor-not-allowed disabled:opacity-50 dark:bg-[#2E7D32] dark:hover:bg-[#388E3C]"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
                <span>{t(language, 'sendMessage')}</span>
              </button>
            </div>
            <p className="mt-1.5 text-[11px] text-[#596D5C] dark:text-[#8DA391]">
              Press Enter to send, Shift + Enter for a new line.
            </p>
          </form>
        </section>
      </div>
    </div>
  );
}
