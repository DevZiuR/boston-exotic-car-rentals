import { FormEvent, useCallback, useEffect, useRef, useState } from "react";
import { ArrowUpRight, Send, X } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";

type QuickReplyId = "rates" | "deposit" | "cities" | "booking" | "airport-jet";

interface QuickReplyOption {
  id: QuickReplyId;
  label: string;
}

interface ChatMessage {
  id: string;
  sender: "bot" | "user";
  kind: "greeting" | "user" | QuickReplyId | "fallback";
  text?: string;
}

const TYPING_DELAY_MS = 700;

const QUICK_REPLIES: QuickReplyOption[] = [
  { id: "rates", label: "Vehicle rates" },
  { id: "deposit", label: "Deposit & cancellation" },
  { id: "cities", label: "Do you serve my city?" },
  { id: "booking", label: "How do I book?" },
  { id: "airport-jet", label: "Airport or private jet" },
];

const INITIAL_MESSAGE: ChatMessage = {
  id: "greeting",
  sender: "bot",
  kind: "greeting",
  text: "Welcome to Smoove. How can I help?",
};

const RATE_ROWS = [
  { category: "SUVs", rate: "From $90/hr", min: "3–4 hr min" },
  { category: "Sprinters", rate: "From $195/hr", min: "4 hr min" },
  { category: "Sedans", rate: "From $200/hr", min: "4 hr min" },
  { category: "Photoshoots", rate: "From $400/hr", min: "1 hr" },
  { category: "Miami Birthday", rate: "From $350", min: "1 hr" },
];

const DemoChatWidget = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_MESSAGE]);
  const [isTyping, setIsTyping] = useState(false);
  const [inputValue, setInputValue] = useState("");

  const navigate = useNavigate();
  const location = useLocation();

  const launcherRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const typingTimerRef = useRef<number | null>(null);
  const idCounterRef = useRef(0);

  const nextId = () => {
    idCounterRef.current += 1;
    return `msg-${idCounterRef.current}`;
  };

  useEffect(() => {
    const handleMenuToggle = (e: Event) => {
      const open = Boolean((e as CustomEvent<boolean>).detail);
      setMenuOpen(open);
      if (open) setIsOpen(false);
    };
    window.addEventListener("smoove:mobile-menu", handleMenuToggle);
    return () => window.removeEventListener("smoove:mobile-menu", handleMenuToggle);
  }, []);

  useEffect(() => {
    return () => {
      if (typingTimerRef.current !== null) {
        window.clearTimeout(typingTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    closeButtonRef.current?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setIsOpen(false);
        launcherRef.current?.focus();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    messagesEndRef.current?.scrollIntoView({
      behavior: reducedMotion ? "auto" : "smooth",
      block: "end",
    });
  }, [messages, isTyping, isOpen]);

  const scrollToSection = useCallback(
    (sectionId: string, prefill?: { service?: string }) => {
      const performScroll = () => {
        if (prefill) {
          window.dispatchEvent(
            new CustomEvent("smoove:prefill-contact", { detail: prefill })
          );
        }
        const el = document.getElementById(sectionId);
        if (!el) return;
        const header = document.querySelector("header");
        const headerHeight = header ? header.getBoundingClientRect().height : 80;
        const reducedMotion = window.matchMedia(
          "(prefers-reduced-motion: reduce)"
        ).matches;
        if (window.lenis && !reducedMotion) {
          window.lenis.scrollTo(el, { offset: -headerHeight, duration: 1.2 });
        } else {
          const top =
            el.getBoundingClientRect().top + window.pageYOffset - headerHeight;
          window.scrollTo({ top, behavior: reducedMotion ? "auto" : "smooth" });
        }
      };

      setIsOpen(false);

      if (location.pathname !== "/") {
        navigate("/");
        window.setTimeout(performScroll, 220);
      } else {
        performScroll();
      }
    },
    [location.pathname, navigate]
  );

  const queueBotReply = useCallback((kind: QuickReplyId | "fallback") => {
    if (typingTimerRef.current !== null) {
      window.clearTimeout(typingTimerRef.current);
    }
    setIsTyping(true);
    typingTimerRef.current = window.setTimeout(() => {
      setIsTyping(false);
      setMessages((prev) => [
        ...prev,
        { id: nextId(), sender: "bot", kind },
      ]);
      typingTimerRef.current = null;
    }, TYPING_DELAY_MS);
  }, []);

  const handleQuickReply = (option: QuickReplyOption) => {
    setMessages((prev) => [
      ...prev,
      { id: nextId(), sender: "user", kind: "user", text: option.label },
    ]);
    queueBotReply(option.id);
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = inputValue.trim();
    if (!trimmed) return;
    setInputValue("");
    setMessages((prev) => [
      ...prev,
      { id: nextId(), sender: "user", kind: "user", text: trimmed },
    ]);
    queueBotReply("fallback");
  };

  const handleToggle = () => {
    setIsOpen((prev) => !prev);
  };

  const handleClose = () => {
    setIsOpen(false);
    launcherRef.current?.focus();
  };

  const renderBotContent = (message: ChatMessage) => {
    if (message.kind === "greeting") {
      return <p className="font-sans text-[13.5px] leading-relaxed text-zinc-100">{message.text}</p>;
    }

    let body: React.ReactNode = null;
    let extraAction: React.ReactNode = null;

    switch (message.kind) {
      case "rates":
        body = (
          <div className="space-y-2">
            <p className="font-sans text-[13.5px] leading-relaxed text-zinc-100">
              Current hourly rates and minimums from our fleet:
            </p>
            <ul className="space-y-1.5 font-sans text-[13px] text-zinc-200 border-l-2 border-[#b3122e] pl-2.5">
              {RATE_ROWS.map((row) => (
                <li
                  key={row.category}
                  className="flex items-baseline justify-between gap-3"
                >
                  <span className="font-medium text-white">{row.category}</span>
                  <span className="text-right text-zinc-300 tabular-nums">
                    {row.rate} · {row.min}
                  </span>
                </li>
              ))}
            </ul>
            <p className="font-sans text-[12px] text-zinc-400 leading-relaxed">
              Tolls are billed separately. Sprinters book 3–4 weeks ahead.
            </p>
          </div>
        );
        break;

      case "deposit":
        body = (
          <div className="space-y-1.5 font-sans text-[13.5px] leading-relaxed text-zinc-100">
            <p>
              A 50% non-refundable deposit is required to reserve. The balance is
              due at least 5 hours before pickup. Zelle, Apple Pay and Cash App
              only.
            </p>
            <p className="text-[12.5px] text-zinc-300">
              Deposits can be credited to a future booking with advance notice.
              Last-minute cancellations or late final payment forfeit the deposit.
            </p>
          </div>
        );
        break;

      case "cities":
        body = (
          <p className="font-sans text-[13.5px] leading-relaxed text-zinc-100">
            We serve all 50 states, with hubs in the Tri-State (NYC, NJ, PA, CT),
            Atlanta and Miami. International service is available on request.
          </p>
        );
        break;

      case "booking":
        body = (
          <p className="font-sans text-[13.5px] leading-relaxed text-zinc-100">
            Pick your vehicle, date and time, select any add-ons, and pay the 50%
            deposit to confirm. Send your request using our{" "}
            <button
              type="button"
              onClick={() => scrollToSection("contact")}
              className="font-sans font-medium text-white underline underline-offset-4 decoration-[#b3122e] hover:text-[#f06a7f] tracking-normal normal-case text-[13.5px] inline align-baseline p-0 m-0 bg-transparent border-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-white rounded-sm"
            >
              reservation form
            </button>
            .
          </p>
        );
        break;

      case "airport-jet":
        body = (
          <p className="font-sans text-[13.5px] leading-relaxed text-zinc-100">
            Private jet and airport transfers with a dedicated chauffeur in our
            Escalades, Maybachs, Rolls-Royces and Sprinters across all 50 states
            — featured in the Tri-State, Atlanta and Miami — with international
            service on request. Rate on request. See our{" "}
            <button
              type="button"
              onClick={() => scrollToSection("private-jet")}
              className="font-sans font-medium text-white underline underline-offset-4 decoration-[#b3122e] hover:text-[#f06a7f] tracking-normal normal-case text-[13.5px] inline align-baseline p-0 m-0 bg-transparent border-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-white rounded-sm"
            >
              Private Jet Transfers
            </button>{" "}
            section.
          </p>
        );
        extraAction = (
          <button
            type="button"
            onClick={() => scrollToSection("contact", { service: "Private jet" })}
            className="font-heading uppercase tracking-[0.12em] text-xs leading-none inline-flex items-center justify-center gap-1 rounded-sm border border-white/25 bg-transparent hover:border-white hover:bg-white/10 text-white px-3 py-2 min-h-[34px] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <span>Request a quote</span>
            <ArrowUpRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          </button>
        );
        break;

      case "fallback":
      default:
        body = (
          <p className="font-sans text-[13.5px] leading-relaxed text-zinc-100">
            In the full version I answer any question from your fleet and
            calendar. For now, tap an option or reserve here
          </p>
        );
        break;
    }

    return (
      <div className="space-y-3">
        {body}
        <div className="flex flex-wrap items-center gap-2 pt-0.5">
          {extraAction}
          <button
            type="button"
            onClick={() => scrollToSection("contact")}
            className="font-heading uppercase tracking-[0.14em] text-xs leading-none inline-flex items-center justify-center gap-1 rounded-sm bg-[#b3122e] hover:bg-[#8e0e24] text-white px-3.5 py-2 min-h-[34px] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <span>Reserve</span>
            <ArrowUpRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          </button>
        </div>
      </div>
    );
  };

  if (menuOpen) return null;

  return (
    <div className="fixed z-[60] right-4 bottom-[calc(64px+max(8px,env(safe-area-inset-bottom)))] lg:bottom-6 lg:right-6 flex flex-col items-end gap-3 pointer-events-none">
      {/* Chat Panel */}
      {isOpen && (
        <section
          id="smoove-concierge-panel"
          role="dialog"
          aria-modal="false"
          aria-labelledby="smoove-concierge-title"
          data-lenis-prevent
          className="pointer-events-auto relative w-[calc(100vw-2rem)] max-w-[360px] max-h-[min(480px,calc(100dvh-180px))] lg:max-h-[min(540px,calc(100dvh-124px))] flex flex-col rounded-2xl bg-[#0b0b0b] border border-white/15 shadow-[0_24px_60px_rgba(0,0,0,0.85)] overflow-hidden"
        >
          {/* Top red accent bar */}
          <span
            aria-hidden="true"
            className="h-[2px] w-full bg-[#b3122e] shrink-0"
          />

          {/* Header */}
          <div className="flex items-center justify-between gap-3 px-4 py-3.5 bg-[#07070a] border-b border-white/10 shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-full bg-[#161616] border border-[#b3122e]/60 p-1 flex items-center justify-center shrink-0">
                <img
                  src="/images/logo-transparent.png"
                  alt=""
                  aria-hidden="true"
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="flex items-center gap-2 min-w-0">
                <h2
                  id="smoove-concierge-title"
                  className="font-heading uppercase text-white text-base tracking-[0.06em] leading-none truncate"
                >
                  Smoove Concierge
                </h2>
                <span className="inline-flex items-center px-1.5 py-0.5 rounded-full border border-[#b3122e]/70 bg-[#b3122e]/15 font-sans text-[10px] font-semibold uppercase tracking-[0.08em] text-[#f5b4bf] leading-none shrink-0">
                  Demo
                </span>
              </div>
            </div>

            <button
              ref={closeButtonRef}
              type="button"
              onClick={handleClose}
              aria-label="Close Smoove Concierge"
              className="w-8 h-8 rounded-full flex items-center justify-center text-zinc-400 hover:text-white hover:bg-white/10 transition-colors shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          {/* Messages */}
          <div
            data-lenis-prevent
            role="log"
            aria-live="polite"
            aria-relevant="additions text"
            className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-4 py-4 space-y-3 bg-[#0b0b0b]"
          >
            {messages.map((message) =>
              message.sender === "bot" ? (
                <div key={message.id} className="flex justify-start">
                  <div className="max-w-[90%] rounded-2xl rounded-tl-sm bg-[#161616] border border-white/10 px-3.5 py-2.5">
                    {renderBotContent(message)}
                  </div>
                </div>
              ) : (
                <div key={message.id} className="flex justify-end">
                  <div className="max-w-[85%] rounded-2xl rounded-tr-sm bg-[#b3122e] px-3.5 py-2">
                    <p className="font-sans text-[13.5px] leading-snug text-white">
                      {message.text}
                    </p>
                  </div>
                </div>
              )
            )}

            {isTyping && (
              <div className="flex justify-start" aria-label="Smoove Concierge is typing">
                <div className="inline-flex items-center gap-1.5 rounded-2xl rounded-tl-sm bg-[#161616] border border-white/10 px-3.5 py-3">
                  <span
                    aria-hidden="true"
                    className="smoove-typing-dot w-1.5 h-1.5 rounded-full bg-zinc-300"
                    style={{ animationDelay: "0ms" }}
                  />
                  <span
                    aria-hidden="true"
                    className="smoove-typing-dot w-1.5 h-1.5 rounded-full bg-zinc-300"
                    style={{ animationDelay: "160ms" }}
                  />
                  <span
                    aria-hidden="true"
                    className="smoove-typing-dot w-1.5 h-1.5 rounded-full bg-zinc-300"
                    style={{ animationDelay: "320ms" }}
                  />
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Quick Replies */}
          <div className="px-3 py-2.5 border-t border-white/10 bg-[#09090c] shrink-0">
            <div
              className="flex flex-wrap gap-1.5"
              role="group"
              aria-label="Quick questions"
            >
              {QUICK_REPLIES.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => handleQuickReply(option)}
                  className="font-sans font-medium text-[12px] leading-none tracking-normal normal-case text-zinc-200 bg-[#161616] hover:bg-[#b3122e] hover:border-[#b3122e] hover:text-white border border-white/15 rounded-full px-3 py-2 min-h-[30px] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          {/* Free-text Input */}
          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 px-3 py-2.5 border-t border-white/10 bg-[#07070a] shrink-0"
          >
            <label htmlFor="smoove-concierge-input" className="sr-only">
              Type a message
            </label>
            <input
              id="smoove-concierge-input"
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Ask a question..."
              autoComplete="off"
              className="flex-1 min-w-0 h-9 rounded-full bg-[#161616] border border-white/15 focus:border-[#b3122e] px-3.5 font-sans text-base sm:text-[13px] text-white placeholder:text-zinc-500 focus:outline-none transition-colors"
            />
            <button
              type="submit"
              disabled={!inputValue.trim()}
              aria-label="Send message"
              className="w-9 h-9 rounded-full bg-[#b3122e] hover:bg-[#8e0e24] disabled:opacity-40 disabled:hover:bg-[#b3122e] text-white flex items-center justify-center shrink-0 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <Send className="w-4 h-4" aria-hidden="true" />
            </button>
          </form>
        </section>
      )}

      {/* Floating Launcher Button */}
      <div className="relative pointer-events-auto">
        {!isOpen && (
          <span
            aria-hidden="true"
            className="smoove-chat-pulse pointer-events-none absolute inset-0 rounded-full border-2 border-[#b3122e]"
          />
        )}
        <button
          ref={launcherRef}
          type="button"
          onClick={handleToggle}
          aria-expanded={isOpen}
          aria-controls="smoove-concierge-panel"
          aria-label={isOpen ? "Close Smoove Concierge chat" : "Open Smoove Concierge demo chat"}
          className="relative w-14 h-14 sm:w-[60px] sm:h-[60px] rounded-full bg-[#0b0b0b] border border-[#b3122e]/70 hover:border-[#b3122e] shadow-[0_8px_28px_rgba(0,0,0,0.75)] flex items-center justify-center p-1.5 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#07070a]"
        >
          {isOpen ? (
            <X className="w-5 h-5 text-white" aria-hidden="true" />
          ) : (
            <img
              src="/images/logo-transparent.png"
              alt=""
              aria-hidden="true"
              className="w-full h-full object-contain"
            />
          )}
        </button>
      </div>
    </div>
  );
};

export default DemoChatWidget;
