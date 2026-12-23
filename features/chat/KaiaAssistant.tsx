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
  LuCheck,
  LuCircleAlert,
  LuCircleHelp,
  LuFileText,
  LuGlobe,
  LuImage as LuImageIcon,
  LuInfo,
  LuLockKeyhole,
  LuMessageCircle,
  LuPlus,
  LuReply,
  LuSquare,
  LuVolume2,
  LuX,
} from "react-icons/lu";
import {
  ChatApiError,
  loadChatHistory,
  streamChatMessage,
} from "./chat-client";

type PanelTab = "updates" | "chat" | "help";
type WelcomeVariant = "first" | "returning";
type SendState = "idle" | "replying" | "failed" | "slow";

type ReplyContext = {
  sender: string;
  message: string;
};

type ComposerAttachment = {
  id: string;
  name: string;
  size: number;
  error?: string;
};

declare global {
  interface WindowEventMap {
    "kaia:reply": CustomEvent<{ message: string }>;
    "kaia:send-failed": CustomEvent<{ question?: string }>;
    "kaia:rate-limited": CustomEvent<{ retryAfterSeconds: number }>;
    "kaia:registration-confirmed": CustomEvent<undefined>;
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
  isLocked,
  question,
  reply,
  isReplying,
  showPrompt,
  onAskAccess,
  onReplyTo,
}: {
  isLocked: boolean;
  question: string | null;
  reply: string | null;
  isReplying: boolean;
  showPrompt: boolean;
  onAskAccess: () => void;
  onReplyTo: (context: ReplyContext) => void;
}) {
  if (isLocked) {
    return (
      <div className="flex flex-1 flex-col justify-end gap-4 px-4 pb-4">
        <div className="flex items-start gap-2.5 text-[12px] leading-[1.6] text-[#201a35]">
          <KaiaAvatar size={30} />
          <p>
            Welcome to the Si Her DeFi member chat. Join the conversation once
            your registration is confirmed.
          </p>
        </div>
        <div className="rounded-2xl border border-[#e9e5f2] bg-[#f8f7fd] p-3.5">
          <div className="flex items-start gap-2.5">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-[#f0eafb] text-[#552394]">
              <LuLockKeyhole size={15} />
            </span>
            <div>
              <p className="text-[12px] font-semibold text-[#201a35]">
                Chat opens when you’re in the cohort
              </p>
              <p className="mt-0.5 text-[11px] text-[#8986a9]">
                Not sure you’re registered? Kaia can check.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onAskAccess}
            className="mt-3 w-full rounded-full bg-[#552394] px-4 py-2.5 text-[12px] font-semibold text-white hover:bg-[#452076]"
          >
            Ask Kaia about my access
          </button>
        </div>
      </div>
    );
  }

  return (
    <ConversationThread
      question={question}
      reply={reply}
      isReplying={isReplying}
      showPrompt={showPrompt}
      onReplyTo={onReplyTo}
    />
  );
}

function ConversationThread({
  question,
  reply,
  isReplying,
  showPrompt = false,
  onReplyTo,
}: {
  question: string | null;
  reply: string | null;
  isReplying: boolean;
  showPrompt?: boolean;
  onReplyTo: (context: ReplyContext) => void;
}) {
  return (
    <div className="flex min-h-0 flex-1 flex-col justify-end gap-3 overflow-y-auto px-4 pb-4">
      {question && (
        <p className="ml-auto max-w-[85%] rounded-2xl rounded-br-sm bg-[#552394] px-3 py-2.5 text-[11px] leading-4 text-white">
          {question}
        </p>
      )}
      {isReplying && (
        <div className="flex items-center gap-2.5 text-[11px] text-[#8986a9]">
          <KaiaAvatar size={30} />
          <span className="flex gap-1" aria-hidden="true">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#ca7eea]" />
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#b873e6] [animation-delay:150ms]" />
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#9858d7] [animation-delay:300ms]" />
          </span>
          Kaia is checking...
        </div>
      )}
      {reply && (
        <div className="flex items-start gap-2.5">
          <KaiaAvatar size={30} />
          <div className="min-w-0">
            <p className="text-[12px] leading-[1.6] text-[#201a35]">{reply}</p>
            <button
              type="button"
              onClick={() =>
                onReplyTo({ sender: "the Si Her team", message: reply })
              }
              className="mt-1 flex items-center gap-1 text-[10px] font-medium text-[#7044a5] hover:text-[#552394]"
            >
              <LuReply size={13} />
              Reply
            </button>
          </div>
        </div>
      )}
      {showPrompt && (
        <div className="flex items-center gap-2.5 text-[12px] leading-5 text-[#201a35]">
          <KaiaAvatar size={30} />
          Hola, Amara. What can I help with?
        </div>
      )}
      {!question && !reply && !isReplying && !showPrompt && (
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

function formatFileSize(bytes: number) {
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function PanelComposer({
  draft,
  onDraftChange,
  onQuestion,
  onRetry,
  onStop,
  sendState,
  rateLimitSeconds,
  replyContext,
  onClearReply,
  conversationStarted,
}: {
  draft: string;
  onDraftChange: (draft: string) => void;
  onQuestion: (question: string, language: string) => void;
  onRetry: (language: string) => void;
  onStop: () => void;
  sendState: SendState;
  rateLimitSeconds: number;
  replyContext: ReplyContext | null;
  onClearReply: () => void;
  conversationStarted: boolean;
}) {
  const [language, setLanguage] = useState("English");
  const [languageOpen, setLanguageOpen] = useState(false);
  const [attachMenuOpen, setAttachMenuOpen] = useState(false);
  const [attachments, setAttachments] = useState<ComposerAttachment[]>([]);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const photoInputRef = useRef<HTMLInputElement>(null);
  const documentInputRef = useRef<HTMLInputElement>(null);
  const hasAttachmentError = attachments.some((attachment) => attachment.error);

  useEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    textarea.style.height = "28px";
    textarea.style.height = `${Math.min(textarea.scrollHeight, 144)}px`;
  }, [draft]);

  function addFiles(fileList: FileList | null) {
    if (!fileList) return;
    const selectedFiles = Array.from(fileList);

    setAttachments((current) => [
      ...current,
      ...selectedFiles.map((file, index) => {
        const validType = /\.(png|jpe?g|pdf)$/i.test(file.name);
        const error =
          !validType || file.size > 10 * 1024 * 1024
            ? "Too big. Max 10 MB, PNG, JPG or PDF"
            : undefined;

        return {
          id: `${file.name}-${file.lastModified}-${Date.now()}-${index}`,
          name: file.name,
          size: file.size,
          error,
        };
      }),
    ]);
    setAttachMenuOpen(false);
  }

  function submitQuestion(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const question = draft.trim();
    if (!question || hasAttachmentError || sendState === "replying") return;
    onQuestion(question, language);
  }

  function handleKeyDown(event: ReactKeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey && sendState !== "replying") {
      event.preventDefault();
      event.currentTarget.form?.requestSubmit();
    }
  }

  return (
    <div className="shrink-0 bg-[linear-gradient(180deg,#fff_0%,#fbf8ff_100%)] px-3 pb-2 pt-2.5">
      <form
        onSubmit={submitQuestion}
        className="relative rounded-2xl border border-[#d9c9ed] bg-white p-3 shadow-[0_5px_16px_rgba(37,23,61,0.08)]"
      >
        {sendState === "failed" && (
          <div
            role="status"
            className="mb-2 flex items-center gap-2 rounded-xl border border-[#ffc9ce] bg-[#fff4f4] px-3 py-2 text-[10px] text-[#c62f40]"
          >
            <LuCircleAlert className="shrink-0" size={16} />
            <span className="flex-1">
              Kaia is unavailable right now, try again later
            </span>
            <button
              type="button"
              onClick={() => onRetry(language)}
              className="shrink-0 rounded-full border border-[#ffc9ce] bg-white px-3 py-1 font-semibold text-[#c62f40] hover:bg-[#fffafa]"
            >
              Try again
            </button>
          </div>
        )}
        {sendState === "slow" && (
          <div
            role="status"
            className="mb-2 flex items-center gap-2 rounded-xl border border-[#f3d9a8] bg-[#fff9ed] px-3 py-2 text-[10px] leading-4 text-[#9a6500]"
          >
            <LuCircleAlert className="shrink-0" size={16} />
            You&apos;re sending messages quickly. Try again in{" "}
            {rateLimitSeconds} seconds.
          </div>
        )}
        {replyContext && (
          <div className="mb-2 flex items-start gap-2 rounded-xl border-l-[3px] border-[#b45bea] bg-[#f7f2fc] px-3 py-2">
            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-semibold text-[#552394]">
                Replying to {replyContext.sender}
              </p>
              <p className="mt-0.5 line-clamp-2 text-[10px] leading-4 text-[#67627f]">
                {replyContext.message}
              </p>
            </div>
            <button
              type="button"
              onClick={onClearReply}
              aria-label="Remove reply context"
              className="shrink-0 rounded p-0.5 text-[#8986a9] hover:bg-white"
            >
              <LuX size={14} />
            </button>
          </div>
        )}
        {attachments.map((attachment) => (
          <div
            key={attachment.id}
            className={`mb-2 flex items-center gap-2 rounded-xl border px-2.5 py-2 ${
              attachment.error
                ? "border-[#ffc9ce] bg-[#fff5f5]"
                : "border-[#e8e4f0] bg-white"
            }`}
          >
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[#f2eafb] text-[#9b67c8]">
              <LuFileText size={16} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[10px] font-medium text-[#201a35]">
                {attachment.name}
              </span>
              <span
                className={`block truncate text-[9px] leading-3 ${
                  attachment.error ? "text-[#d33245]" : "text-[#8986a9]"
                }`}
              >
                {attachment.error ??
                  `Ready to attach · ${formatFileSize(attachment.size)}`}
              </span>
            </span>
            {attachment.error ? (
              <LuCircleAlert className="shrink-0 text-[#d33245]" size={15} />
            ) : (
              <LuCheck className="shrink-0 text-[#398f68]" size={15} />
            )}
            <button
              type="button"
              aria-label={`Remove ${attachment.name}`}
              onClick={() =>
                setAttachments((current) =>
                  current.filter((item) => item.id !== attachment.id),
                )
              }
              className="shrink-0 rounded p-0.5 text-[#8986a9] hover:bg-[#f7f4fb]"
            >
              <LuX size={14} />
            </button>
          </div>
        ))}
        <textarea
          ref={textareaRef}
          id="kaia-composer"
          value={draft}
          onChange={(event) => onDraftChange(event.target.value)}
          onKeyDown={handleKeyDown}
          rows={1}
          placeholder={conversationStarted ? "Message Kaia..." : "Ask Kaia about the cohort..."}
          aria-label={conversationStarted ? "Message Kaia" : "Ask Kaia about the cohort"}
          className="block max-h-36 min-h-7 w-full resize-none overflow-y-auto border-0 bg-transparent p-0 text-[11px] leading-5 text-[#201a35] outline-none placeholder:text-[#8986a9]"
        />
        <div className="mt-2 flex items-center gap-2">
          <input
            ref={photoInputRef}
            type="file"
            className="hidden"
            accept=".png,.jpg,.jpeg,image/png,image/jpeg"
            multiple
            onChange={(event) => {
              addFiles(event.target.files);
              event.currentTarget.value = "";
            }}
          />
          <input
            ref={documentInputRef}
            type="file"
            className="hidden"
            accept=".pdf,application/pdf"
            multiple
            onChange={(event) => {
              addFiles(event.target.files);
              event.currentTarget.value = "";
            }}
          />
          <button
            type="button"
            aria-label="Attach a file"
            aria-expanded={attachMenuOpen}
            onClick={() => {
              setAttachMenuOpen((open) => !open);
              setLanguageOpen(false);
            }}
            className={`grid h-9 w-9 place-items-center rounded-full border border-[#e8e4f0] text-[#5f5a78] hover:bg-[#faf8fd] ${
              attachMenuOpen ? "bg-[#f3eafd] text-[#552394]" : "bg-white"
            }`}
          >
            <LuPlus size={18} />
          </button>
          {attachMenuOpen && (
            <div className="absolute bottom-[calc(100%+8px)] left-3 z-20 w-[250px] rounded-2xl border border-[#eeeaf4] bg-white p-2 shadow-[0_8px_24px_rgba(37,23,61,0.14)]">
              <button
                type="button"
                onClick={() => photoInputRef.current?.click()}
                className="flex w-full items-center gap-3 rounded-xl px-2.5 py-2.5 text-left hover:bg-[#faf8fd]"
              >
                <span className="grid h-8 w-8 place-items-center rounded-lg bg-[#f3ecfb] text-[#6437a1]">
                  <LuImageIcon size={16} />
                </span>
                <span>
                  <span className="block text-[11px] font-semibold text-[#201a35]">
                    Photo or screenshot
                  </span>
                  <span className="mt-0.5 block text-[9px] text-[#8986a9]">
                    PNG, JPG · up to 10 MB
                  </span>
                </span>
              </button>
              <button
                type="button"
                onClick={() => documentInputRef.current?.click()}
                className="flex w-full items-center gap-3 rounded-xl px-2.5 py-2.5 text-left hover:bg-[#faf8fd]"
              >
                <span className="grid h-8 w-8 place-items-center rounded-lg bg-[#f3ecfb] text-[#6437a1]">
                  <LuFileText size={16} />
                </span>
                <span>
                  <span className="block text-[11px] font-semibold text-[#201a35]">
                    PDF or document
                  </span>
                  <span className="mt-0.5 block text-[9px] text-[#8986a9]">
                    PDF · up to 10 MB
                  </span>
                </span>
              </button>
            </div>
          )}
          <div className="relative">
            <button
              type="button"
              aria-expanded={languageOpen}
              onClick={() => {
                setLanguageOpen((open) => !open);
                setAttachMenuOpen(false);
              }}
              className="flex h-9 items-center gap-2 rounded-full border border-[#e8e4f0] px-3 text-[11px] font-medium text-[#5f5a78] hover:bg-[#faf8fd]"
            >
              <LuGlobe size={15} />
              {language}
              <LuChevronDown size={13} />
            </button>
            {languageOpen && (
              <div className="absolute bottom-11 left-0 z-20 w-[230px] rounded-2xl border border-[#e8e4f0] bg-white p-2 shadow-[0_8px_24px_rgba(37,23,61,0.14)]">
                <p className="px-2 py-1.5 text-[9px] font-medium uppercase tracking-[0.08em] text-[#8986a9]">
                  Kaia replies in
                </p>
                {[
                  { name: "English", beta: false },
                  { name: "Español", beta: true },
                  { name: "Português", beta: true },
                  { name: "Français", beta: true },
                ].map((option) => (
                  <button
                    key={option.name}
                    type="button"
                    onClick={() => {
                      setLanguage(option.name);
                      setLanguageOpen(false);
                    }}
                    className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-[11px] text-[#201a35] hover:bg-[#f7f3fb]"
                  >
                    <span className="flex-1">{option.name}</span>
                    {option.beta && (
                      <span className="rounded bg-[#f1eafb] px-1.5 py-0.5 text-[8px] font-semibold text-[#7044a5]">
                        BETA
                      </span>
                    )}
                    {language === option.name && (
                      <LuCheck className="text-[#552394]" size={14} />
                    )}
                  </button>
                ))}
                <p className="px-2 pb-1 pt-2 text-[9px] leading-3 text-[#8986a9]">
                  Set from your profile. Other languages are in beta.
                </p>
              </div>
            )}
          </div>
          {sendState === "replying" ? (
            <button
              type="button"
              onClick={onStop}
              aria-label="Stop Kaia reply"
              className="ml-auto grid h-9 w-9 place-items-center rounded-full bg-[#552394] text-white hover:bg-[#452076]"
            >
              <LuSquare size={13} fill="currentColor" />
            </button>
          ) : (
            <button
              type="submit"
              disabled={!draft.trim() || hasAttachmentError}
              aria-label="Send message"
              className="ml-auto grid h-9 w-9 place-items-center rounded-full bg-[#f0ecfb] text-[#8075ac] transition enabled:bg-[#552394] enabled:text-white"
            >
              <LuArrowUp size={17} />
            </button>
          )}
        </div>
        {!conversationStarted && (
          <p className="mt-2 text-[9px] leading-3 text-[#9893b0]">
            Enter to send · Shift + Enter for a new line
          </p>
        )}
      </form>
      <p className="mt-2 text-center text-[8px] leading-3 text-[#9993b0]">
        Kaia is AI. The Si Her team checks some answers before you get them.
      </p>
    </div>
  );
}

type KaiaAssistantProps = {
  apiBaseUrl?: string;
  authToken?: string;
};

export function KaiaAssistant({
  apiBaseUrl = process.env.NEXT_PUBLIC_KAIA_API_URL ||
    "http://localhost:4000",
  authToken = process.env.NEXT_PUBLIC_KAIA_AUTH_TOKEN,
}: KaiaAssistantProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<PanelTab>("help");
  const [welcomeVariant, setWelcomeVariant] =
    useState<WelcomeVariant>("first");
  const [expanded, setExpanded] = useState(false);
  const [guidelinesOpen, setGuidelinesOpen] = useState(false);
  const [hasUnreadReply, setHasUnreadReply] = useState(false);
  const [sendState, setSendState] = useState<SendState>("idle");
  const [rateLimitSeconds, setRateLimitSeconds] = useState(0);
  const [composerDraft, setComposerDraft] = useState("");
  const [replyContext, setReplyContext] = useState<ReplyContext | null>(null);
  const [conversationStarted, setConversationStarted] = useState(false);
  const [isChatLocked, setIsChatLocked] = useState(true);
  const [lastQuestion, setLastQuestion] = useState<string | null>(null);
  const [lastReply, setLastReply] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    void loadChatHistory({
      apiBaseUrl,
      authToken,
      signal: controller.signal,
      limit: 50,
    })
      .then((messages) => {
        const latestUser = [...messages]
          .reverse()
          .find((message) => message.role === "user");
        const latestAssistant = [...messages]
          .reverse()
          .find((message) => message.role === "assistant");
        setLastQuestion(latestUser?.content || null);
        setLastReply(latestAssistant?.content || null);
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }
        console.error("Unable to load Kaia chat history", error);
      });
    return () => controller.abort();
  }, [apiBaseUrl, authToken]);

  useEffect(() => {
    function handleReply(event: WindowEventMap["kaia:reply"]) {
      const message = event.detail?.message;
      if (typeof message !== "string" || !message.trim()) return;
      setLastReply(message);
      setSendState("idle");
      if (isOpen) setConversationStarted(true);
      if (!isOpen) setHasUnreadReply(true);
    }

    window.addEventListener("kaia:reply", handleReply);
    return () => window.removeEventListener("kaia:reply", handleReply);
  }, [isOpen]);

  useEffect(() => {
    function handleSendFailure(event: WindowEventMap["kaia:send-failed"]) {
      const question = event.detail?.question ?? lastQuestion;
      if (question) {
        setLastQuestion(question);
        setComposerDraft(question);
      }
      setSendState("failed");
    }

    function handleRateLimit(event: WindowEventMap["kaia:rate-limited"]) {
      const seconds = event.detail?.retryAfterSeconds;
      if (typeof seconds !== "number" || seconds <= 0) return;
      setRateLimitSeconds(Math.ceil(seconds));
      setSendState("slow");
    }

    function handleRegistrationConfirmed() {
      setIsChatLocked(false);
    }

    window.addEventListener("kaia:send-failed", handleSendFailure);
    window.addEventListener("kaia:rate-limited", handleRateLimit);
    window.addEventListener(
      "kaia:registration-confirmed",
      handleRegistrationConfirmed,
    );
    return () => {
      window.removeEventListener("kaia:send-failed", handleSendFailure);
      window.removeEventListener("kaia:rate-limited", handleRateLimit);
      window.removeEventListener(
        "kaia:registration-confirmed",
        handleRegistrationConfirmed,
      );
    };
  }, [lastQuestion]);

  useEffect(() => {
    if (sendState !== "slow" || rateLimitSeconds <= 0) return;
    const timer = window.setTimeout(() => {
      setRateLimitSeconds((seconds) => Math.max(0, seconds - 1));
      if (rateLimitSeconds === 1) setSendState("idle");
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [rateLimitSeconds, sendState]);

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
    setConversationStarted(Boolean(lastReply || lastQuestion));
    setReplyContext(null);
    setHasUnreadReply(false);
    setIsOpen(true);
  }

  async function submitQuestion(question: string, language: string) {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setLastQuestion(question);
    setLastReply("");
    setComposerDraft("");
    setReplyContext(null);
    setConversationStarted(true);
    setSendState("replying");
    setActiveTab("help");

    let reply = "";
    try {
      await streamChatMessage({
        apiBaseUrl,
        authToken,
        message: question,
        language,
        signal: controller.signal,
        onChunk: (content) => {
          reply += content;
          setLastReply(reply);
        },
      });
      setSendState("idle");
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") {
        return;
      }
      if (error instanceof ChatApiError && error.status === 429) {
        setRateLimitSeconds(error.retryAfterSeconds || 1);
        setComposerDraft(question);
        setSendState("slow");
        return;
      }
      setComposerDraft(question);
      setSendState("failed");
    } finally {
      if (abortRef.current === controller) abortRef.current = null;
    }
  }

  function retryQuestion(language: string) {
    if (!lastQuestion) return;
    void submitQuestion(lastQuestion, language);
  }

  function stopReply() {
    abortRef.current?.abort();
    abortRef.current = null;
    setSendState("idle");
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
                onClick={(tab) => {
                  setActiveTab(tab);
                  setGuidelinesOpen(false);
                }}
                count={2}
              />
              <TabButton
                tab="chat"
                activeTab={activeTab}
                onClick={(tab) => {
                  setActiveTab(tab);
                  setGuidelinesOpen(false);
                }}
                count={12}
              />
              <TabButton
                tab="help"
                activeTab={activeTab}
                onClick={(tab) => {
                  setActiveTab(tab);
                  setGuidelinesOpen(false);
                }}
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
              conversationStarted ? (
                <ConversationThread
                  question={
                    sendState === "failed" || sendState === "slow"
                      ? null
                      : lastQuestion
                  }
                  reply={lastReply}
                  isReplying={sendState === "replying"}
                  showPrompt={
                    sendState === "failed" || sendState === "slow"
                  }
                  onReplyTo={setReplyContext}
                />
              ) : (
                <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
                  <div className="flex flex-1 flex-col justify-center px-4 py-4">
                    <HelpWelcome
                      variant={welcomeVariant}
                      expanded={expanded}
                      onToggleExpanded={() =>
                        setExpanded((value) => !value)
                      }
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
                                "Module 3 opens on Monday, Oct 12 at 10:00 AM.",
                              );
                            }
                            setConversationStarted(true);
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
              )
            )}
            {activeTab === "updates" && <UpdatesContent />}
            {activeTab === "chat" && (
              <ChatContent
                isLocked={isChatLocked}
                question={lastQuestion}
                reply={lastReply}
                isReplying={sendState === "replying"}
                showPrompt={false}
                onAskAccess={() => {
                  setComposerDraft("Can you check my member access?");
                  focusQuestion();
                }}
                onReplyTo={setReplyContext}
              />
            )}
            {(activeTab !== "chat" || !isChatLocked) && (
              <PanelComposer
                draft={composerDraft}
                onDraftChange={setComposerDraft}
                onQuestion={submitQuestion}
                onRetry={retryQuestion}
                onStop={stopReply}
                sendState={sendState}
                rateLimitSeconds={rateLimitSeconds}
                replyContext={replyContext}
                onClearReply={() => setReplyContext(null)}
                conversationStarted={conversationStarted}
              />
            )}
          </div>
        </section>
      )}
    </>
  );
}
