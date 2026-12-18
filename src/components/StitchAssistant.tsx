import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  RotateCcw,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import { signInWithPopup, User } from 'firebase/auth';
import { GLASS_BTN_LIGHT, GLASS_BTN_PRIMARY, GLASS_BTN_ROSE } from '../lib/buttonStyles';
import { auth, googleProvider } from '../lib/firebase';
import {
  generateDraftToken,
  generateId,
  upsertPublicChatLog,
} from '../services/atelierStore';
import type {
  ChatbotConfig,
  ChatLogMessage,
  ChatLogRecord,
  Language,
  StudioSettings,
  TailoringClass,
  TailoringServiceItem,
} from '../types';

interface StitchAssistantProps {
  lang: Language;
  user: User | null;
  chatbotConfig: ChatbotConfig;
  services?: TailoringServiceItem[];
  classes?: TailoringClass[];
  settings?: StudioSettings;
  onBookServiceFromChat: () => void;
  onChatLogged?: (record: ChatLogRecord) => void;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  createdAt?: string;
}

export const StitchAssistant: React.FC<StitchAssistantProps> = ({
  lang,
  user,
  chatbotConfig,
  services = [],
  classes = [],
  settings,
  onBookServiceFromChat,
  onChatLogged,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [inputVal, setInputVal] = useState('');
  const [sending, setSending] = useState(false);
  const [streamingText, setStreamingText] = useState('');
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  const bottomRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const chatLogIdRef = useRef<string>(generateId('chat'));
  const chatTokenRef = useRef<string>(generateDraftToken());
  const chatExistsInFirestoreRef = useRef<boolean>(false);

  useEffect(() => {
    if (!user) return;
    let active = true;
    setLoadingHistory(true);

    user
      .getIdToken()
      .then((token) =>
        fetch('/api/chat-history', {
          headers: { Authorization: `Bearer ${token}` },
        })
      )
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!active || !data || !Array.isArray(data.chatHistory)) return;
        const loaded: ChatMessage[] = data.chatHistory.map(
          (item: { id: string; role: string; content: string; model?: string }) => ({
            id: `db_${item.id}`,
            role: item.role === 'model' ? 'model' : 'user',
            text: item.content,
            model: item.model,
          })
        );
        if (loaded.length > 0) setMessages(loaded);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoadingHistory(false);
      });

    return () => {
      active = false;
    };
  }, [user]);

  useEffect(() => {
    if (isOpen) {
      bottomRef.current?.scrollIntoView({ behavior: streamingText ? 'auto' : 'smooth' });
      const timer = window.setTimeout(() => {
        inputRef.current?.focus();
      }, 150);
      return () => window.clearTimeout(timer);
    }
  }, [isOpen, messages.length, sending, streamingText]);

  if (!chatbotConfig.enabled) {
    return null;
  }

  const assistantName =
    lang === 'en'
      ? chatbotConfig.assistantNameEn
      : chatbotConfig.assistantNameTa || chatbotConfig.assistantNameEn;
  const subtitle =
    lang === 'en'
      ? chatbotConfig.subtitleEn
      : chatbotConfig.subtitleTa || chatbotConfig.subtitleEn;
  const buttonLabel =
    lang === 'en'
      ? chatbotConfig.buttonLabelEn
      : chatbotConfig.buttonLabelTa || chatbotConfig.buttonLabelEn;
  const welcomeText =
    lang === 'en'
      ? chatbotConfig.welcomeEn
      : chatbotConfig.welcomeTa || chatbotConfig.welcomeEn;
  const ctaLabel =
    lang === 'en'
      ? chatbotConfig.ctaLabelEn
      : chatbotConfig.ctaLabelTa || chatbotConfig.ctaLabelEn;

  const starterQuestions =
    lang === 'ta' && chatbotConfig.starterQuestionsTa?.length
      ? chatbotConfig.starterQuestionsTa
      : chatbotConfig.starterQuestionsEn;

  const sendMessage = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || sending) return;
    setErrorMsg(null);

    const userMsg: ChatMessage = {
      id: `u_${Date.now()}`,
      role: 'user',
      text: trimmed,
      createdAt: new Date().toISOString(),
    };
    const withUser = [...messages, userMsg];
    setMessages(withUser);
    setInputVal('');
    setStreamingText('');
    setSending(true);

    try {
      const historyPayload = messages.slice(-8).map((m) => ({
        role: m.role,
        text: m.text,
      }));

      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        Accept: 'text/event-stream, application/json',
      };
      if (user) {
        try {
          headers.Authorization = `Bearer ${await user.getIdToken()}`;
        } catch {
          // Proceed unauthenticated
        }
      }

      const activeServicesContext = services
        .filter((s) => s.isActive !== false)
        .slice(0, 25)
        .map((s) => `${s.titleEn}${s.turnaroundEn ? ` (${s.turnaroundEn})` : ''}`);

      const activeClassesContext = classes
        .slice(0, 15)
        .map((c) => `${c.title} [${c.level} · ${c.schedule} · ${c.status}]`);

      const resp = await fetch('/api/chat', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          message: trimmed,
          history: historyPayload,
          lang,
          stream: true,
          knowledgeItems: chatbotConfig.knowledgeItems ?? [],
          studioContext: {
            studioName: settings?.studioName,
            phone: settings?.phone,
            whatsapp: settings?.whatsappNumber,
            hours: settings?.hours,
            address: settings?.address,
            services: activeServicesContext,
            classes: activeClassesContext,
          },
        }),
      });

      const contentType = resp.headers.get('content-type') || '';
      let finalReplyText = '';

      if (contentType.includes('text/event-stream') && resp.body) {
        const reader = resp.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';
        let accumulated = '';
        let streamError: string | null = null;
        let finalFromDone = '';

        const processLine = (rawLine: string) => {
          const line = rawLine.trim();
          if (!line.startsWith('data:')) return;
          const payload = line.slice(5).trim();
          if (!payload) return;
          try {
            const evt = JSON.parse(payload) as {
              delta?: string;
              done?: boolean;
              reply?: string;
              error?: string;
            };
            if (evt.error) {
              streamError = evt.error;
              return;
            }
            if (typeof evt.delta === 'string' && evt.delta.length > 0) {
              accumulated += evt.delta;
              setStreamingText(accumulated);
            }
            if (evt.done && typeof evt.reply === 'string') {
              finalFromDone = evt.reply;
            }
          } catch {
            // Ignore malformed SSE event line
          }
        };

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          buffer = lines.pop() ?? '';
          for (const line of lines) {
            processLine(line);
            if (streamError) break;
          }
          if (streamError) {
            try {
              await reader.cancel();
            } catch {
              // Ignore cancel errors
            }
            break;
          }
        }
        if (buffer.trim()) {
          processLine(buffer);
        }

        if (streamError) {
          setStreamingText('');
          setErrorMsg(streamError);
          return;
        }
        finalReplyText = (finalFromDone || accumulated).trim();
      } else {
        const json = await resp.json().catch(() => ({}));
        if (!resp.ok || !json.reply) {
          setErrorMsg(
            json.error ||
              (lang === 'en'
                ? 'Unable to reach the AI stitching assistant. Please try again.'
                : 'AI உதவியாளரை இப்போது தொடர்பு கொள்ள முடியவில்லை. மீண்டும் முயற்சிக்கவும்.')
          );
          return;
        }
        finalReplyText = String(json.reply).trim();
      }

      if (!finalReplyText) {
        setErrorMsg(
          lang === 'en'
            ? 'Unable to reach the AI stitching assistant. Please try again.'
            : 'AI உதவியாளரை இப்போது தொடர்பு கொள்ள முடியவில்லை. மீண்டும் முயற்சிக்கவும்.'
        );
        return;
      }

      const replyMsg: ChatMessage = {
        id: `m_${Date.now()}`,
        role: 'model',
        text: finalReplyText,
        createdAt: new Date().toISOString(),
      };
      const updatedTranscript = [...withUser, replyMsg];
      setStreamingText('');
      setMessages(updatedTranscript);

      const logMessages: ChatLogMessage[] = updatedTranscript.map((m) => ({
        id: m.id,
        sender: m.role === 'model' ? 'assistant' : 'visitor',
        text: m.text,
        createdAt: m.createdAt || new Date().toISOString(),
      }));

      void upsertPublicChatLog({
        id: chatLogIdRef.current,
        clientSessionToken: chatTokenRef.current,
        visitorName: user?.displayName ?? undefined,
        visitorEmail: user?.email ?? undefined,
        messages: logMessages,
        existsInFirestore: chatExistsInFirestoreRef.current,
      }).then((res) => {
        if (res.savedToFirestore) {
          chatExistsInFirestoreRef.current = true;
        }
        onChatLogged?.(res.record);
      });
    } catch {
      setStreamingText('');
      setErrorMsg(
        lang === 'en'
          ? 'Network issue reaching the tailoring assistant. Please try again.'
          : 'இணைய இணைப்புச் சிக்கல். மீண்டும் முயற்சிக்கவும்.'
      );
    } finally {
      setStreamingText('');
      setSending(false);
    }
  };

  const handleClearChat = async () => {
    setMessages([]);
    setErrorMsg(null);
    chatLogIdRef.current = generateId('chat');
    chatTokenRef.current = generateDraftToken();
    chatExistsInFirestoreRef.current = false;
    if (user) {
      try {
        const token = await user.getIdToken();
        await fetch('/api/chat-history', {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` },
        });
      } catch {
        // Ignore clear failure
      }
    }
  };

  return (
    <div className="fixed bottom-3 right-3 sm:bottom-6 sm:right-6 z-40">
      {isOpen ? (
        <section
          aria-label={assistantName}
          className="w-[calc(100vw-1.5rem)] sm:w-[400px] h-[min(82dvh,600px)] bg-white border border-stone-300 rounded-2xl shadow-2xl flex flex-col overflow-hidden"
        >
          <div className="bg-[#181412] text-white px-4 py-3.5 flex items-center justify-between gap-3 shrink-0">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-300 shrink-0" aria-hidden="true" />
                <h2 className="font-display text-base font-semibold truncate">
                  {assistantName}
                </h2>
              </div>
              <p className="text-[11px] text-stone-300 truncate mt-0.5">{subtitle}</p>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={() => void handleClearChat()}
                  title={lang === 'en' ? 'Clear chat' : 'உரையாடலை அழிக்க'}
                  aria-label={lang === 'en' ? 'Clear chat' : 'உரையாடலை அழிக்க'}
                  className="p-2 text-stone-200 bg-white/10 backdrop-blur-sm border border-white/15 hover:text-white rounded-lg hover:bg-white/20 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label={lang === 'en' ? 'Close chat' : 'மூடு'}
                className="p-2 text-stone-200 bg-white/10 backdrop-blur-sm border border-white/15 hover:text-white rounded-lg hover:bg-white/20 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="px-4 py-2 bg-[#F5F1EB] border-b border-stone-200 flex items-center justify-between gap-2 text-xs shrink-0">
            <span className="text-[11px] font-medium text-stone-600 truncate">
              {lang === 'en' ? 'Tailoring & Fit Advisor' : 'தையல் & அளவு ஆலோசகர்'}
            </span>

            {user ? (
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-800 truncate">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">
                  {lang === 'en' ? 'Chat Saved' : 'சேமிக்கப்பட்டது'}
                </span>
              </span>
            ) : (
              <button
                type="button"
                onClick={() =>
                  void signInWithPopup(auth, googleProvider).catch((err) =>
                    setErrorMsg(
                      err instanceof Error
                        ? err.message
                        : 'Unable to sign in with Google right now.'
                    )
                  )
                }
                className={`px-2.5 py-1 rounded-lg text-[11px] font-medium cursor-pointer whitespace-nowrap ${GLASS_BTN_ROSE}`}
              >
                {lang === 'en' ? 'Sign in to save chat' : 'சேமிக்க உள்நுழையவும்'}
              </button>
            )}
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3.5 bg-[#FBF9F6]">
            {loadingHistory && messages.length === 0 ? (
              <p className="text-xs text-stone-500 text-center py-6">
                {lang === 'en'
                  ? 'Loading your saved conversation...'
                  : 'உரையாடல் ஏற்றப்படுகிறது...'}
              </p>
            ) : messages.length === 0 ? (
              <div className="space-y-4">
                <div className="p-3.5 bg-white border border-stone-200 rounded-xl text-sm text-[#292320] leading-relaxed">
                  {welcomeText}
                </div>

                {starterQuestions.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-[11px] font-semibold text-stone-500 uppercase tracking-wider">
                      {lang === 'en' ? 'Quick Questions' : 'விரைவு கேள்விகள்'}
                    </p>
                    <div className="flex flex-col gap-2">
                      {starterQuestions.map((q) => (
                        <button
                          key={q}
                          type="button"
                          onClick={() => void sendMessage(q)}
                          className={`text-left px-3.5 py-2.5 text-xs sm:text-[13px] rounded-xl cursor-pointer ${GLASS_BTN_LIGHT}`}
                        >
                          {q}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${
                    msg.role === 'user' ? 'justify-end' : 'justify-start'
                  }`}
                >
                  <div
                    className={`max-w-[85%] px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed whitespace-pre-line ${
                      msg.role === 'user'
                        ? 'bg-[#831835] text-white rounded-br-xs'
                        : 'bg-white border border-stone-200 text-[#181412] rounded-bl-xs'
                    }`}
                  >
                    {msg.text}
                    {msg.role === 'model' && (
                      <div className="mt-2 pt-1.5 border-t border-stone-100 flex items-center justify-end gap-2 text-[10px]">
                        <button
                          type="button"
                          onClick={() => {
                            setIsOpen(false);
                            onBookServiceFromChat();
                          }}
                          className={`px-2.5 py-1 rounded-lg font-medium cursor-pointer ${GLASS_BTN_ROSE}`}
                        >
                          {ctaLabel} →
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}

            {sending && (
              <div className="flex justify-start">
                {streamingText ? (
                  <div className="max-w-[85%] px-3.5 py-2.5 bg-white border border-stone-200 text-[#181412] rounded-2xl rounded-bl-xs text-sm leading-relaxed whitespace-pre-line">
                    {streamingText}
                  </div>
                ) : (
                  <div className="px-3.5 py-2.5 bg-white border border-stone-200 rounded-2xl rounded-bl-xs text-xs text-stone-500">
                    {lang === 'en'
                      ? 'Tailoring assistant is replying...'
                      : 'பதில் தயாராகிறது...'}
                  </div>
                )}
              </div>
            )}

            {errorMsg && (
              <div
                role="alert"
                className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-900"
              >
                {errorMsg}
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendMessage(inputVal);
            }}
            className="p-3 bg-white border-t border-stone-200 flex items-center gap-2 shrink-0"
          >
            <input
              ref={inputRef}
              type="text"
              maxLength={1500}
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              placeholder={
                lang === 'en'
                  ? 'Ask about blouse fits, gowns, or classes...'
                  : 'பிளவுஸ், கவுன் அல்லது பயிற்சி பற்றி கேளுங்கள்...'
              }
              className="flex-1 min-w-0 px-3.5 py-2.5 text-sm bg-[#FBF9F6] border border-stone-300 rounded-xl text-[#181412] focus:outline-none focus:ring-2 focus:ring-[#831835]/20 focus:border-[#831835]"
            />
            <button
              type="submit"
              disabled={sending || !inputVal.trim()}
              aria-label={lang === 'en' ? 'Send message' : 'அனுப்பு'}
              className={`p-2.5 rounded-xl disabled:opacity-50 cursor-pointer shrink-0 ${GLASS_BTN_PRIMARY}`}
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </section>
      ) : (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label={assistantName}
          className={`inline-flex items-center gap-2 sm:gap-2.5 px-4 py-3 sm:px-5 sm:py-3.5 text-xs sm:text-sm font-medium rounded-full cursor-pointer whitespace-nowrap ${GLASS_BTN_PRIMARY}`}
        >
          <Sparkles className="w-4 h-4 text-amber-200 shrink-0" aria-hidden="true" />
          <span>{buttonLabel}</span>
        </button>
      )}
    </div>
  );
};
