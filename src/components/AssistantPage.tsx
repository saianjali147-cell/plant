import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  Bot,
  Eraser,
  Leaf,
  Loader2,
  Send,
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
  const scrollEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setMessages(getChatHistoryForUser(userId));
  }, [userId]);

  const suggestedQuestions =
    language === 'te'
      ? [
          'టమాటా ఆకులు పసుపు రంగులోకి మారడానికి కారణాలు ఏమిటి?',
          'ఇండోర్ మొక్కలకు ఎన్ని రోజులకు ఒకసారి నీరు పోయాలి?',
          'ఆకు మచ్చ వ్యాధిని సేంద్రీయ పద్ధతిలో ఎలా నివారించాలి?',
          'మిరప మొక్కలకు సరైన నేల మరియు ఎరువులు ఏమిటి?',
        ]
      : [
          'Why are my tomato plant lower leaves turning yellow with brown spots?',
          'How often should I water indoor houseplants without causing root rot?',
          'What are safe organic treatments for powdery mildew on garden leaves?',
          'How can I improve clay garden soil drainage naturally?',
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
      ? `Plant: ${activeContextAnalysis.plantName}, Status: ${activeContextAnalysis.status}, Detected Condition: ${activeContextAnalysis.detectedDisease}, Health Score: ${activeContextAnalysis.healthScore}/100, Symptoms: ${activeContextAnalysis.symptoms.join(', ')}.`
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
        throw new Error(payload.error || 'Unable to reach PlantCare Assistant.');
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

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-[#142216] dark:text-[#EFF5F0]">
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
            className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-[#DCE7DC] bg-[#FFFFFF] px-4 py-2 text-xs font-semibold whitespace-nowrap text-[#142216] hover:bg-[#F8FAF5] dark:border-[#1F2E23] dark:bg-[#121C15] dark:text-[#EFF5F0] dark:hover:bg-[#18261B]"
          >
            <Eraser className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t(language, 'clearChat')}</span>
          </button>
        )}
      </div>

      {/* Attached Plant Scan Context */}
      {activeContextAnalysis && (
        <div className="mt-5 flex items-center justify-between gap-3 rounded-xl border border-[#A5D6A7] bg-[#DFF3E3]/70 px-4 py-3 text-xs text-[#1B5E20] dark:border-[#2E7D32] dark:bg-[#162C1B] dark:text-[#81C784]">
          <div className="flex items-center gap-2">
            <Leaf className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              Using scan context: <strong>{activeContextAnalysis.plantName}</strong> —{' '}
              {activeContextAnalysis.detectedDisease} ({activeContextAnalysis.healthScore}/100)
            </span>
          </div>
          <button
            type="button"
            onClick={onClearContext}
            aria-label="Remove plant context"
            className="rounded p-1 hover:bg-black/5 dark:hover:bg-white/10"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Main Chat Container */}
      <div className="mt-6 flex h-[560px] flex-col overflow-hidden rounded-2xl border border-[#DCE7DC] bg-[#FFFFFF] dark:border-[#1F2E23] dark:bg-[#121C15]">
        {/* Message Feed */}
        <div className="flex-1 space-y-5 overflow-y-auto p-5 sm:p-6">
          {messages.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#DFF3E3] text-[#1B5E20] dark:bg-[#1B3320] dark:text-[#81C784]">
                <Bot className="h-6 w-6" aria-hidden="true" />
              </div>
              <h2 className="mt-4 font-display text-lg font-semibold text-[#142216] dark:text-[#EFF5F0]">
                Ask PlantCare Assistant Anything
              </h2>
              <p className="mt-1 max-w-md text-xs text-[#4B5E4D] dark:text-[#9CB0A0]">
                Get guidance on leaf spots, watering frequencies, soil compost, fertilizers, sunlight, and organic gardening.
              </p>

              <div className="mt-6 grid w-full max-w-2xl grid-cols-1 gap-2.5 sm:grid-cols-2">
                {suggestedQuestions.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => void sendMessage(q)}
                    className="rounded-xl border border-[#DCE7DC] bg-[#F8FAF5] p-3 text-left text-xs font-medium text-[#142216] transition-colors hover:border-[#4CAF50] hover:bg-[#DFF3E3]/50 dark:border-[#1F2E23] dark:bg-[#0E1710] dark:text-[#EFF5F0] dark:hover:border-[#4CAF50]"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex items-start gap-3 ${
                  msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'
                }`}
              >
                <div
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                    msg.role === 'user'
                      ? 'bg-[#1B5E20] text-white dark:bg-[#2E7D32]'
                      : 'bg-[#DFF3E3] text-[#1B5E20] dark:bg-[#1B3320] dark:text-[#81C784]'
                  }`}
                >
                  {msg.role === 'user' ? (
                    <User className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Bot className="h-4 w-4" aria-hidden="true" />
                  )}
                </div>

                <div
                  className={`max-w-[82%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                    msg.role === 'user'
                      ? 'bg-[#1B5E20] text-white dark:bg-[#2E7D32]'
                      : 'border border-[#E6EFE6] bg-[#F8FAF5] text-[#142216] dark:border-[#1F2E23] dark:bg-[#0E1710] dark:text-[#EFF5F0]'
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))
          )}

          {loading && (
            <div className="flex items-start gap-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#DFF3E3] text-[#1B5E20] dark:bg-[#1B3320] dark:text-[#81C784]">
                <Bot className="h-4 w-4" aria-hidden="true" />
              </div>
              <div className="inline-flex items-center gap-2 rounded-2xl border border-[#E6EFE6] bg-[#F8FAF5] px-4 py-3 text-xs text-[#4B5E4D] dark:border-[#1F2E23] dark:bg-[#0E1710] dark:text-[#9CB0A0]">
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                <span>Thinking...</span>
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

        {/* Input Form */}
        <form
          onSubmit={handleSubmit}
          className="flex items-center gap-3 border-t border-[#E6EFE6] bg-[#F8FAF5] p-3.5 sm:px-5 dark:border-[#1F2E23] dark:bg-[#0E1710]"
        >
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={t(language, 'chatPlaceholder')}
            disabled={loading}
            className="flex-1 rounded-xl border border-[#DCE7DC] bg-[#FFFFFF] px-4 py-2.5 text-sm text-[#142216] focus:border-[#1B5E20] focus:outline-none disabled:opacity-60 dark:border-[#243628] dark:bg-[#121C15] dark:text-[#EFF5F0]"
          />
          <button
            type="submit"
            disabled={!inputText.trim() || loading}
            className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#1B5E20] px-4 py-2.5 text-sm font-semibold whitespace-nowrap text-white transition-colors hover:bg-[#144718] disabled:cursor-not-allowed disabled:opacity-50 dark:bg-[#2E7D32] dark:hover:bg-[#388E3C]"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
            <span>{t(language, 'sendMessage')}</span>
          </button>
        </form>
      </div>
    </div>
  );
}
