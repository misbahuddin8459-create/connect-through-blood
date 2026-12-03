'use client';

import Link from 'next/link';
import {usePathname} from 'next/navigation';
import {ArrowUpRight, MessageCircleHeart, Send, Sparkles, X} from 'lucide-react';
import {useEffect, useRef, useState, type FormEvent} from 'react';
import {
  getStarterPromptsForPath,
  type ChatLink,
  type ChatReplyPayload,
} from '@/lib/chatbot';

interface ChatEntry {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  links?: ChatLink[];
}

const DEFAULT_WELCOME: ChatEntry = {
  id: 'welcome',
  role: 'assistant',
  text: 'Welcome to Connect Through Blood. Ask me about blood-type compatibility, donor eligibility, urgent requests, or how zero-fee direct matching works.',
  links: [
    {label: 'Find Blood', href: '/find-blood'},
    {label: 'Compatibility Hub', href: '/compatibility'},
  ],
};

/** Persistent Alive-Assist floating Help Chatbot drawer available on every page. */
export function HelpChatbot() {
  const pathname = usePathname() ?? '/';
  const [open, setOpen] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [messages, setMessages] = useState<ChatEntry[]>([DEFAULT_WELCOME]);

  const launcherRef = useRef<HTMLButtonElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const threadEndRef = useRef<HTMLDivElement | null>(null);

  const starterPrompts = getStarterPromptsForPath(pathname);

  useEffect(() => {
    if (!open) {
      return;
    }

    inputRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') {
        setOpen(false);
        launcherRef.current?.focus();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open]);

  useEffect(() => {
    if (open && typeof threadEndRef.current?.scrollIntoView === 'function') {
      threadEndRef.current.scrollIntoView({behavior: 'smooth'});
    }
  }, [messages, open]);

  async function submitPrompt(promptText: string): Promise<void> {
    const trimmed = promptText.trim();
    if (!trimmed || isSending) {
      return;
    }

    const userEntry: ChatEntry = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };

    setMessages((prev) => [...prev, userEntry]);
    setInputValue('');
    setIsSending(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({message: trimmed, currentPath: pathname}),
      });

      if (!response.ok) {
        throw new Error('Failed to fetch assistant reply');
      }

      const data = (await response.json()) as ChatReplyPayload;
      setMessages((prev) => [
        ...prev,
        {
          id: `assistant-${Date.now()}`,
          role: 'assistant',
          text: data.reply,
          links: data.links,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          text: 'I had trouble reaching the assistant service. You can still browse urgent requests or check the interactive Compatibility Hub directly.',
          links: [
            {label: 'Find Blood', href: '/find-blood'},
            {label: 'Compatibility Hub', href: '/compatibility'},
          ],
        },
      ]);
    } finally {
      setIsSending(false);
    }
  }

  function handleFormSubmit(event: FormEvent): void {
    event.preventDefault();
    void submitPrompt(inputValue);
  }

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {!open ? (
        <button
          ref={launcherRef}
          type="button"
          aria-label="Open Help Assistant"
          onClick={() => setOpen(true)}
          className="group flex items-center gap-2.5 rounded-full bg-gradient-assist px-5 py-3.5 text-sm font-semibold text-white shadow-2xl ring-1 ring-white/30 transition-transform duration-200 hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          <MessageCircleHeart className="h-5 w-5 transition-transform group-hover:scale-110" />
          <span>Help Assistant</span>
        </button>
      ) : (
        <section
          role="dialog"
          aria-modal="false"
          aria-label="Connect Through Blood Assistant"
          className="flex h-[540px] max-h-[82vh] w-[calc(100vw-2.5rem)] flex-col overflow-hidden rounded-3xl border border-white/15 bg-ink-950/95 shadow-2xl backdrop-blur-2xl sm:w-[400px]"
        >
          <header className="flex items-center justify-between bg-gradient-assist px-5 py-4 text-white">
            <div className="flex items-center gap-2.5">
              <Sparkles className="h-5 w-5" />
              <div>
                <h2 className="font-display text-sm font-bold tracking-tight">
                  Connect Through Blood Assistant
                </h2>
                <p className="text-[11px] text-white/85">
                  Compatibility, eligibility &amp; urgent guidance
                </p>
              </div>
            </div>
            <button
              type="button"
              aria-label="Close Help Assistant"
              onClick={() => setOpen(false)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-black/20 text-white transition hover:bg-black/35"
            >
              <X className="h-4 w-4" />
            </button>
          </header>

          <div className="border-b border-white/10 bg-white/[0.03] px-4 py-2.5">
            <p className="mb-1.5 text-[11px] font-medium uppercase tracking-wider text-white/55">
              Suggested for this page
            </p>
            <div className="flex flex-wrap gap-1.5">
              {starterPrompts.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => void submitPrompt(prompt)}
                  className="rounded-full border border-white/15 bg-white/5 px-2.5 py-1 text-left text-xs text-white/85 transition hover:border-assist-sky/60 hover:bg-assist-sky/20"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
            {messages.map((entry) => (
              <div
                key={entry.id}
                className={`flex flex-col ${
                  entry.role === 'user' ? 'items-end' : 'items-start'
                }`}
              >
                <div
                  className={`max-w-[88%] whitespace-pre-line rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                    entry.role === 'user'
                      ? 'bg-gradient-bridge text-white'
                      : 'border border-white/10 bg-white/[0.06] text-white/90'
                  }`}
                >
                  {entry.text}
                </div>
                {entry.links && entry.links.length > 0 ? (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {entry.links.map((link) => (
                      <Link
                        key={`${entry.id}-${link.href}-${link.label}`}
                        href={link.href}
                        onClick={() => setOpen(false)}
                        className="inline-flex items-center gap-1 rounded-full border border-assist-sky/40 bg-assist-sky/15 px-3 py-1 text-xs font-medium text-white transition hover:bg-assist-sky/30"
                      >
                        <span>{link.label}</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </Link>
                    ))}
                  </div>
                ) : null}
              </div>
            ))}
            {isSending ? (
              <p className="text-xs text-white/60">Checking compatibility &amp; live requests...</p>
            ) : null}
            <div ref={threadEndRef} />
          </div>

          <div className="border-t border-white/10 bg-ink-900/90 px-4 py-3">
            <form onSubmit={handleFormSubmit} className="flex items-center gap-2">
              <input
                ref={inputRef}
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Ask about compatibility, eligibility..."
                className="min-h-[42px] flex-1 rounded-xl border border-white/15 bg-white/5 px-3.5 text-sm text-white placeholder:text-white/45 focus:border-assist-sky focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Send message"
                disabled={isSending || inputValue.trim().length === 0}
                className="inline-flex h-[42px] w-[42px] items-center justify-center rounded-xl bg-gradient-assist text-white transition disabled:opacity-45"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
            <p className="mt-2 text-[10px] leading-snug text-white/50">
              Provides general donor and platform assistance only — not clinical advice. Call emergency services in life-threatening cases.
            </p>
          </div>
        </section>
      )}
    </div>
  );
}
