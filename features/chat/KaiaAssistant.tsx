"use client";

import Image from "next/image";
import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
import {
  LuArrowUp,
  LuChevronDown,
  LuChevronRight,
  LuChevronUp,
  LuCircleHelp,
  LuGlobe,
  LuInfo,
  LuMessageCircle,
  LuPlus,
  LuVolume2,
  LuX,
} from "react-icons/lu";

type PanelTab = "updates" | "chat" | "help";
type WelcomeVariant = "first" | "returning";

declare global {
  interface WindowEventMap {
    "kaia:reply": CustomEvent<{ message: string }>;
  }
}

function KaiaAvatar({ size = 56 }: { size?: number }) {
  return (
    <span
      className="relative grid shrink-0 place-items-center rounded-full bg-[linear-gradient(145deg,#8a63fa_8%,#f15cb9_90%)] p-[3px]"
      style={{ width: size, height: size }}
    >
      <Image
        src="/kaia-avatar.png"
        alt=""
        width={size - 6}
        height={size - 6}
        className="h-full w-full rounded-full border-2 border-white object-cover"
      />
      <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-white bg-[#39a56a]" />
    </span>
  );
}

function TabButton({
  tab,
  activeTab,
  onClick,
  count,
}: {
  tab: PanelTab;
  activeTab: PanelTab;
  onClick: (tab: PanelTab) => void;
  count?: number;
}) {
  const label = tab[0].toUpperCase() + tab.slice(1);
  const isActive = activeTab === tab;

  return (
    <button
      type="button"
      role="tab"
      id={`kaia-tab-${tab}`}
      aria-selected={isActive}
      aria-controls="kaia-panel-content"
      onClick={() => onClick(tab)}
      className={`relative flex h-[54px] items-center gap-1.5 border-b-2 px-2 text-[13px] font-medium transition-colors ${
        isActive
          ? "border-[#552394] text-[#201a35]"
          : "border-transparent text-[#5f5a78] hover:text-[#552394]"
      }`}
    >
      {label}
      {count !== undefined && (
        <span
          className={`rounded-full px-1.5 py-0.5 text-[9px] font-bold leading-none ${
            tab === "updates"
              ? "bg-[#df334d] text-white"
              : "bg-[#f0e7fb] text-[#552394]"
          }`}
        >
          {count}
        </span>
      )}
    </button>
  );
}

function HelpWelcome({
  variant,
  expanded,
  onToggleExpanded,
}: {
  variant: WelcomeVariant;
  expanded: boolean;
  onToggleExpanded: () => void;
}) {
  const isReturning = variant === "returning";

  return (
    <section className="flex flex-col items-start max-[520px]:items-center max-[520px]:text-center">
      <KaiaAvatar />
      <h2 className="mt-3 text-[21px] font-semibold leading-tight tracking-[-0.035em] text-[#171735]">
        {isReturning ? "Welcome back, Amara." : "Hola, Amara."}
      </h2>
      <p className="mt-1 text-[14px] leading-5 text-[#8986b5]">
        {isReturning
          ? "Here’s what’s new since Monday."
          : "I’m Kaia, Si Her DeFi’s friendly agent."}
      </p>
      {!isReturning && (
        <>
          <p className="mt-3 text-[11px] leading-[1.55] text-[#4f4b69] max-[520px]:max-w-[420px]">
            I&apos;m really excited to meet you, and that you&apos;ve joined Si
            Her DeFi. I&apos;m here to answer any questions you may have, and
            share updates about the cohort as we go along.
          </p>
          <button
            type="button"
            aria-expanded={expanded}
            onClick={onToggleExpanded}
            className="mt-3 flex items-center gap-1 text-[11px] font-semibold text-[#552394] hover:text-[#3e176f]"
          >
            More about what I can do
            {expanded ? <LuChevronUp size={13} /> : <LuChevronDown size={13} />}
          </button>
          {expanded && (
            <div className="mt-3 rounded-2xl border border-[#eeeaf5] bg-white p-3 text-left text-[11px] leading-[1.55] text-[#5d5875] shadow-[0_3px_12px_rgba(49,31,76,0.04)]">
              <p>
                I have basic functionality in Si Her DeFi, and offer more
                resources including member match-making and knowledge-sharing
                in our Si Her DAO and Grow3dge programs. Would love to get to
                know you more after Si Her DeFi is complete, and invite you to
                these initiatives if you are interested.
              </p>
              <p className="mt-2 font-semibold text-[#201a35]">
                Now let&apos;s DeFi! <span aria-hidden="true">⚡</span>
              </p>
            </div>
          )}
        </>
      )}
    </section>
  );
}

function QuickAction({
  icon,
  title,
  description,
  badge,
  onClick,
}: {
  icon: "question" | "updates" | "support";
  title: string;
  description: string;
  badge?: string;
  onClick: () => void;
}) {
  const Icon =
    icon === "question"
      ? LuMessageCircle
      : icon === "updates"
        ? LuVolume2
        : LuCircleHelp;

  return (
    <button
      type="button"
      onClick={onClick}
      className="flex min-h-[50px] w-full items-center gap-3 rounded-xl border border-[#efebf5] bg-white px-3 py-2 text-left transition hover:border-[#d7c6ed] hover:bg-[#fdfbff]"
    >
      <span
        className={`grid h-8 w-8 shrink-0 place-items-center rounded-xl ${
          icon === "support"
            ? "bg-[#f0ebfb] text-[#6437a1]"
            : "bg-[#f5effb] text-[#6437a1]"
        }`}
      >
        <Icon size={15} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[11px] font-semibold leading-4 text-[#201a35]">
          {title}
        </span>
        <span className="mt-0.5 block text-[9px] leading-3 text-[#8986a9]">
          {description}
        </span>
      </span>
      {badge ? (
        <span className="rounded-full bg-[#df334d] px-1.5 py-0.5 text-[9px] font-bold text-white">
          {badge}
        </span>
      ) : (
        <LuChevronRight className="shrink-0 text-[#9b96b1]" size={15} />
      )}
    </button>
  );
}

function UpdatesContent() {
  return (
    <div className="space-y-3 px-4 py-5">
      <h2 className="text-sm font-semibold text-[#201a35]">Cohort updates</h2>
      <article className="rounded-2xl border border-[#efebf5] bg-white p-4">
        <p className="text-[12px] font-semibold text-[#201a35]">
          Module 3 is open
        </p>
        <p className="mt-1 text-[11px] leading-4 text-[#77728f]">
          Your next learning module is ready.
        </p>
      </article>
      <article className="rounded-2xl border border-[#efebf5] bg-white p-4">
        <p className="text-[12px] font-semibold text-[#201a35]">
          Live session Thursday
        </p>
        <p className="mt-1 text-[11px] leading-4 text-[#77728f]">
          Check your cohort schedule for details.
        </p>
      </article>
    </div>
  );
}

function ChatContent({
  question,
  reply,
}: {
  question: string | null;
  reply: string | null;
}) {
  return (
    <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-4 py-5">
      <h2 className="text-sm font-semibold text-[#201a35]">Chat with Kaia</h2>
      {question || reply ? (
        <div className="space-y-3">
          {question && (
            <p className="ml-auto max-w-[85%] rounded-2xl rounded-br-sm bg-[#f2eafb] px-3 py-2.5 text-[11px] leading-4 text-[#38224f]">
              {question}
            </p>
          )}
          {reply && (
            <p className="max-w-[90%] rounded-2xl rounded-bl-sm border border-[#efebf5] bg-white px-3 py-2.5 text-[11px] leading-4 text-[#4f4b69]">
              {reply}
            </p>
          )}
          {question && !reply && (
            <p className="text-[10px] leading-4 text-[#8986a9]">
              This prototype isn’t connected to Kaia yet, so your message
              hasn’t been sent.
            </p>
          )}
        </div>
      ) : (
        <div className="flex flex-1 flex-col items-center justify-center text-center">
          <KaiaAvatar size={48} />
          <p className="mt-3 text-[12px] font-semibold text-[#201a35]">
            Your Kaia conversation
          </p>
          <p className="mt-1 max-w-[250px] text-[10px] leading-4 text-[#8986a9]">
            Ask a question from Help to start a conversation.
          </p>
        </div>
      )}
    </div>
  );
}

function PanelComposer({
  onQuestion,
}: {
  onQuestion: (question: string) => void;
}) {
  const [draft, setDraft] = useState("");
  const [language, setLanguage] = useState("English");
  const [languageOpen, setLanguageOpen] = useState(false);
  const [attachmentName, setAttachmentName] = useState<string | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  function submitQuestion(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const question = draft.trim();
    if (!question) return;
    onQuestion(question);
    setDraft("");
    setAttachmentName(null);
  }

  function handleKeyDown(event: ReactKeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      event.currentTarget.form?.requestSubmit();
    }
  }

  return (
    <div className="shrink-0 bg-[linear-gradient(180deg,#fff_0%,#fbf8ff_100%)] px-3 pb-2 pt-2.5">
      <form
        onSubmit={submitQuestion}
        className="rounded-2xl border border-[#e9e4f2] bg-white p-3 shadow-[0_5px_16px_rgba(37,23,61,0.08)]"
      >
        {attachmentName && (
          <p className="mb-2 truncate text-[10px] text-[#77728f]">
            Attached: {attachmentName}
          </p>
        )}
        <textarea
          ref={textareaRef}
          id="kaia-composer"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={handleKeyDown}
          rows={1}
          placeholder="Ask Kaia about the cohort..."
          aria-label="Ask Kaia about the cohort"
          className="block max-h-24 min-h-7 w-full resize-none border-0 bg-transparent p-0 text-[11px] leading-5 text-[#201a35] outline-none placeholder:text-[#8986a9]"
        />
        <div className="mt-2 flex items-center gap-2">
          <input
            ref={fileRef}
            type="file"
            className="hidden"
            onChange={(event) =>
              setAttachmentName(event.target.files?.[0]?.name ?? null)
            }
          />
          <button
            type="button"
            aria-label="Attach a file"
            onClick={() => fileRef.current?.click()}
            className="grid h-9 w-9 place-items-center rounded-full border border-[#e8e4f0] text-[#5f5a78] hover:bg-[#faf8fd]"
          >
            <LuPlus size={18} />
          </button>
          <div className="relative">
            <button
              type="button"
              aria-expanded={languageOpen}
              onClick={() => setLanguageOpen((open) => !open)}
              className="flex h-9 items-center gap-2 rounded-full border border-[#e8e4f0] px-3 text-[11px] font-medium text-[#5f5a78] hover:bg-[#faf8fd]"
            >
              <LuGlobe size={15} />
              {language}
              <LuChevronDown size={13} />
            </button>
            {languageOpen && (
              <div className="absolute bottom-11 left-0 z-10 min-w-28 rounded-xl border border-[#e8e4f0] bg-white p-1 shadow-lg">
                {["English", "Spanish"].map((option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => {
                      setLanguage(option);
                      setLanguageOpen(false);
                    }}
                    className="block w-full rounded-lg px-3 py-2 text-left text-[11px] text-[#5f5a78] hover:bg-[#f7f3fb]"
                  >
                    {option}
                  </button>
                ))}
              </div>
            )}
          </div>
          <button
            type="submit"
            disabled={!draft.trim()}
            aria-label="Send message"
            className="ml-auto grid h-9 w-9 place-items-center rounded-full bg-[#f0ecfb] text-[#8075ac] transition enabled:bg-[#552394] enabled:text-white"
          >
            <LuArrowUp size={17} />
          </button>
        </div>
        <p className="mt-2 text-[9px] leading-3 text-[#9893b0]">
          Enter to send · Shift + Enter for a new line
        </p>
      </form>
      <p className="mt-2 text-center text-[8px] leading-3 text-[#9993b0]">
        Kaia is AI. The Si Her team checks some answers before you get them.
      </p>
    </div>
  );
}

export function KaiaAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<PanelTab>("help");
  const [welcomeVariant, setWelcomeVariant] =
    useState<WelcomeVariant>("first");
  const [expanded, setExpanded] = useState(false);
  const [guidelinesOpen, setGuidelinesOpen] = useState(false);
  const [hasUnreadReply, setHasUnreadReply] = useState(false);
  const [lastQuestion, setLastQuestion] = useState<string | null>(null);
  const [lastReply, setLastReply] = useState<string | null>(null);

  useEffect(() => {
    function handleReply(event: WindowEventMap["kaia:reply"]) {
      const message = event.detail?.message;
      if (typeof message !== "string" || !message.trim()) return;
      setLastReply(message);
      if (!isOpen) setHasUnreadReply(true);
    }

    window.addEventListener("kaia:reply", handleReply);
    return () => window.removeEventListener("kaia:reply", handleReply);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setIsOpen(false);
    }
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [isOpen]);

  function openPanel() {
    const hasVisitedBefore =
      window.localStorage.getItem("kaia-assistant-visited") === "true";
    setWelcomeVariant(hasVisitedBefore ? "returning" : "first");
    window.localStorage.setItem("kaia-assistant-visited", "true");
    setActiveTab("help");
    setExpanded(false);
    setGuidelinesOpen(false);
    setHasUnreadReply(false);
    setIsOpen(true);
  }

  function submitQuestion(question: string) {
    setLastQuestion(question);
    setLastReply(null);
    setActiveTab("chat");
  }

  const focusQuestion = () => {
    setActiveTab("help");
    window.setTimeout(
      () => document.querySelector<HTMLTextAreaElement>("#kaia-composer")?.focus(),
      0,
    );
  };

  return (
    <>
      {!isOpen && (
        <button
          type="button"
          onClick={openPanel}
          aria-label={
            hasUnreadReply
              ? "Kaia has an answer; open chat"
              : "Chat with Kaia; 24 members online"
          }
          className="fixed bottom-5 right-5 z-40 flex items-center gap-3 rounded-full border border-[#eeeaf4] bg-white py-1.5 pl-2 pr-5 shadow-[0_8px_28px_rgba(35,25,55,0.16)] transition hover:-translate-y-0.5 hover:shadow-[0_12px_32px_rgba(35,25,55,0.2)] sm:bottom-7 sm:right-7 sm:gap-3.5 sm:pr-6"
        >
          <span className="relative grid h-[54px] w-[54px] shrink-0 place-items-center rounded-full bg-[linear-gradient(145deg,#8a63fa_8%,#f15cb9_90%)] p-[3px]">
            <Image
              src="/kaia-avatar.png"
              alt=""
              width={50}
              height={50}
              className="h-full w-full rounded-full border-2 border-white object-cover"
            />
            {hasUnreadReply && (
              <span className="absolute -right-1 top-0 z-10 grid h-5 min-w-5 place-items-center rounded-full border-2 border-white bg-[#df334d] px-1 text-[10px] font-bold text-white">
                1
              </span>
            )}
          </span>
          <span className="pr-1 text-left">
            <span className="block text-[14px] font-semibold leading-5 text-[#201a35]">
              {hasUnreadReply ? "Kaia has an answer" : "Chat with Kaia"}
            </span>
            <span className="mt-0.5 flex items-center gap-2 text-[12px] leading-4 text-[#5f5a70]">
              <span className="h-2 w-2 rounded-full bg-[#39a56a]" />
              24 members online
            </span>
          </span>
        </button>
      )}

      {isOpen && (
        <section
          role="dialog"
          aria-label="Kaia assistant"
          className="fixed bottom-3 right-3 z-50 flex h-[800px] max-h-[calc(100dvh-24px)] w-[400px] flex-col overflow-hidden rounded-[20px] border border-[#eeeaf4] bg-white shadow-[0_16px_50px_rgba(36,24,61,0.2)] max-[520px]:inset-0 max-[520px]:bottom-0 max-[520px]:right-0 max-[520px]:h-dvh max-[520px]:max-h-none max-[520px]:w-screen max-[520px]:rounded-none max-[520px]:border-0"
        >
          <header className="relative z-10 flex h-[55px] shrink-0 items-center justify-between border-b border-[#eeeaf4] bg-white px-2.5">
            <nav role="tablist" aria-label="Kaia sections" className="flex h-full">
              <TabButton
                tab="updates"
                activeTab={activeTab}
                onClick={setActiveTab}
                count={2}
              />
              <TabButton
                tab="chat"
                activeTab={activeTab}
                onClick={setActiveTab}
                count={12}
              />
              <TabButton
                tab="help"
                activeTab={activeTab}
                onClick={setActiveTab}
              />
            </nav>
            <div className="flex items-center gap-1">
              <button
                type="button"
                aria-label="Guidelines"
                aria-expanded={guidelinesOpen}
                onClick={() => setGuidelinesOpen((open) => !open)}
                className="grid h-9 w-9 place-items-center rounded-lg text-[#5f5a78] hover:bg-[#f7f4fb]"
              >
                <LuInfo size={19} />
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close Kaia"
                className="grid h-9 w-9 place-items-center rounded-lg text-[#5f5a78] hover:bg-[#f7f4fb]"
              >
                <LuX size={20} />
              </button>
            </div>
            {guidelinesOpen && (
              <div className="absolute right-12 top-12 z-20 w-56 rounded-xl border border-[#eeeaf4] bg-white p-3 text-[10px] leading-4 text-[#67627f] shadow-lg">
                Kaia shares cohort guidance and updates. Team-reviewed answers
                are checked before they reach you.
              </div>
            )}
          </header>

          <div
            id="kaia-panel-content"
            role="tabpanel"
            aria-labelledby={`kaia-tab-${activeTab}`}
            className="flex min-h-0 flex-1 flex-col overflow-hidden"
          >
            {activeTab === "help" && (
              <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
                <div className="flex flex-1 flex-col justify-center px-4 py-4">
                  <HelpWelcome
                    variant={welcomeVariant}
                    expanded={expanded}
                    onToggleExpanded={() => setExpanded((value) => !value)}
                  />
                </div>
                <div className="grid shrink-0 gap-2 px-3 pb-2 max-[520px]:hidden">
                  {welcomeVariant === "returning" ? (
                    <>
                      <QuickAction
                        icon="updates"
                        title="2 new updates"
                        description="Module 3 is open · live session Thursday"
                        badge="2"
                        onClick={() => setActiveTab("updates")}
                      />
                      <QuickAction
                        icon="question"
                        title="Your question was answered"
                        description="“When does Module 3 open?” · the team replied"
                        onClick={() => {
                          if (!lastReply) {
                            setLastQuestion("When does Module 3 open?");
                            setLastReply(
                              "Module 3 is open now. The live session is Thursday.",
                            );
                          }
                          setActiveTab("chat");
                        }}
                      />
                      <QuickAction
                        icon="support"
                        title="Get support"
                        description="Wallet, access, or anything that is stuck"
                        onClick={() => setActiveTab("chat")}
                      />
                    </>
                  ) : (
                    <>
                      <QuickAction
                        icon="question"
                        title="Ask a question"
                        description="Modules, quizzes, badges, your certificate"
                        onClick={focusQuestion}
                      />
                      <QuickAction
                        icon="updates"
                        title="Cohort updates"
                        description="Module 3 is open · live session Thursday"
                        badge="2"
                        onClick={() => setActiveTab("updates")}
                      />
                      <QuickAction
                        icon="support"
                        title="Get support"
                        description="Wallet, access, or anything that is stuck"
                        onClick={() => setActiveTab("chat")}
                      />
                    </>
                  )}
                </div>
              </div>
            )}
            {activeTab === "updates" && <UpdatesContent />}
            {activeTab === "chat" && (
              <ChatContent question={lastQuestion} reply={lastReply} />
            )}
            <PanelComposer onQuestion={submitQuestion} />
          </div>
        </section>
      )}
    </>
  );
}
