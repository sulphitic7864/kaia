"use client";

import { FormEvent, KeyboardEvent, useEffect, useMemo, useRef, useState } from "react";
import {
  ChannelId,
  ChatMessage,
  CommunityProgram,
  channelLabels,
  programs,
} from "@/shared/data/programs";

type ViewTab = "Chat" | "Updates" | "Guidelines" | "Help";

const avatarColors: Record<ChatMessage["tone"], string> = {
  violet: "bg-[#eee4fb] text-[#6533a2]",
  peach: "bg-[#fce9df] text-[#ad6240]",
  mint: "bg-[#e2f3ec] text-[#3d8065]",
  blue: "bg-[#e5effb] text-[#5276a5]",
  rose: "bg-[#fae6ee] text-[#a54c72]",
};

function Icon({
  name,
  size = 18,
  className = "",
}: {
  name: "search" | "plus" | "send" | "hash" | "megaphone" | "sparkles" | "help" | "chevron" | "menu" | "close" | "smile" | "paperclip" | "users" | "pin" | "calendar" | "arrow";
  size?: number;
  className?: string;
}) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    className,
    "aria-hidden": true as const,
  };
  const paths = {
    search: <><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 5 5" /></>,
    plus: <><path d="M12 5v14M5 12h14" /></>,
    send: <><path d="m22 2-7 20-4-9-9-4Z" /><path d="M22 2 11 13" /></>,
    hash: <><path d="M4 9h16M3 15h16M10 3 8 21M16 3l-2 18" /></>,
    megaphone: <><path d="m3 11 18-5v12L3 13v-2Z" /><path d="M11 14.5 13 21H8l-1.6-7.5" /></>,
    sparkles: <><path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z" /><path d="m19 15 .9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15Z" /></>,
    help: <><circle cx="12" cy="12" r="9" /><path d="M9.6 9a2.5 2.5 0 1 1 4.5 1.5c-1.2 1.4-2.1 1.4-2.1 3" /><path d="M12 17h.01" /></>,
    chevron: <path d="m9 18 6-6-6-6" />,
    menu: <><path d="M4 6h16M4 12h16M4 18h16" /></>,
    close: <><path d="m18 6-12 12M6 6l12 12" /></>,
    smile: <><circle cx="12" cy="12" r="9" /><path d="M8 14s1.5 2 4 2 4-2 4-2M9 9h.01M15 9h.01" /></>,
    paperclip: <path d="m21.4 11.1-8.5 8.5a6 6 0 0 1-8.5-8.5l9.2-9.2a4 4 0 0 1 5.7 5.7l-9.2 9.2a2 2 0 0 1-2.8-2.8l8.5-8.5" />,
    users: <><path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="10" cy="7" r="4" /><path d="M20 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8" /></>,
    pin: <><path d="m16 3 5 5-4 1-4 4-1 5-2-2-3 3-2-2 3-3-2-2 5-1 4-4 1-4Z" /></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 11h18" /></>,
    arrow: <><path d="M5 12h14M13 6l6 6-6 6" /></>,
  };
  return <svg {...common}>{paths[name]}</svg>;
}

function readSavedMessages(program: CommunityProgram): {
  messages: Record<ChannelId, ChatMessage[]>;
  unavailable: boolean;
} {
  const initial = program.messages;
  try {
    const saved = window.localStorage.getItem(`kaia-chat:${program.id}`);
    if (!saved) return { messages: initial, unavailable: false };
    const parsed: unknown = JSON.parse(saved);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return { messages: initial, unavailable: true };
    }

    const storedChannels = parsed as Partial<Record<ChannelId, unknown>>;
    const messages = { ...initial };
    (Object.keys(initial) as ChannelId[]).forEach((channelId) => {
      const channelMessages = storedChannels[channelId];
      if (Array.isArray(channelMessages) && channelMessages.every(isChatMessage)) {
        messages[channelId] = channelMessages;
      }
    });
    return { messages, unavailable: false };
  } catch {
    return { messages: initial, unavailable: true };
  }
}

function isChatMessage(message: unknown): message is ChatMessage {
  if (!message || typeof message !== "object" || Array.isArray(message)) return false;
  const candidate = message as Record<string, unknown>;
  const reactions = candidate.reactions;
  const validReactions = reactions === undefined
    || (Array.isArray(reactions) && reactions.every((reaction) =>
      reaction !== null
      && typeof reaction === "object"
      && typeof reaction.emoji === "string"
      && typeof reaction.count === "number"
      && (reaction.mine === undefined || typeof reaction.mine === "boolean")));
  return typeof candidate.id === "string"
    && typeof candidate.author === "string"
    && typeof candidate.initials === "string"
    && typeof candidate.time === "string"
    && typeof candidate.text === "string"
    && ["violet", "peach", "mint", "blue", "rose"].includes(typeof candidate.tone === "string" ? candidate.tone : "")
    && (candidate.role === undefined || typeof candidate.role === "string")
    && validReactions;
}

export function CommunityChat() {
  const [activeProgramId, setActiveProgramId] = useState(programs[0].id);
  const [activeChannel, setActiveChannel] = useState<ChannelId>("general");
  const [activeTab, setActiveTab] = useState<ViewTab>("Chat");
  const [messagesByProgram, setMessagesByProgram] = useState<Record<string, Record<ChannelId, ChatMessage[]>>>({});
  const [draft, setDraft] = useState("");
  const [filter, setFilter] = useState("");
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [announcementDismissed, setAnnouncementDismissed] = useState(false);
  const [storageUnavailable, setStorageUnavailable] = useState(false);
  const messageEndRef = useRef<HTMLDivElement>(null);

  const activeProgram = programs.find((program) => program.id === activeProgramId) ?? programs[0];
  const messages = messagesByProgram[activeProgram.id]?.[activeChannel] ?? activeProgram.messages[activeChannel];
  const selectedChannel = activeProgram.channels.find((channel) => channel.id === activeChannel) ?? activeProgram.channels[0];
  const matchingChannels = activeProgram.channels.filter((channel) =>
    channel.name.toLowerCase().includes(filter.toLowerCase()),
  );

  useEffect(() => {
    if (messagesByProgram[activeProgram.id]) return;
    const saved = readSavedMessages(activeProgram);
    setStorageUnavailable(saved.unavailable);
    setMessagesByProgram((current) => current[activeProgram.id]
      ? current
      : { ...current, [activeProgram.id]: saved.messages });
  }, [activeProgram, messagesByProgram]);

  useEffect(() => {
    if (!messagesByProgram[activeProgram.id]) return;
    try {
      window.localStorage.setItem(`kaia-chat:${activeProgram.id}`, JSON.stringify(messagesByProgram[activeProgram.id]));
    } catch {
      setStorageUnavailable(true);
    }
  }, [activeProgram.id, messagesByProgram]);

  useEffect(() => {
    messageEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages.length, activeChannel, activeTab]);

  const memberList = useMemo(() => {
    if (activeProgram.id === "grow3dge") return [
      { name: "Avery Brooks", initials: "AB", tone: "mint" as const },
      { name: "Imani Cole", initials: "IC", tone: "peach" as const },
      { name: "Sam Rivera", initials: "SR", tone: "blue" as const },
      { name: "Talia Green", initials: "TG", tone: "rose" as const },
    ];
    if (activeProgram.id === "si-her-dao") return [
      { name: "Zuri Bennett", initials: "ZB", tone: "rose" as const },
      { name: "Talia Green", initials: "TG", tone: "mint" as const },
      { name: "Nia Williams", initials: "NW", tone: "violet" as const },
      { name: "Maya Jones", initials: "MJ", tone: "peach" as const },
    ];
    return [
      { name: "Nia Williams", initials: "NW", tone: "violet" as const },
      { name: "Amara Rodriguez", initials: "AR", tone: "peach" as const },
      { name: "Jules Carter", initials: "JC", tone: "mint" as const },
      { name: "Priya Shah", initials: "PS", tone: "blue" as const },
    ];
  }, [activeProgram.id]);

  function updateMessages(nextMessages: ChatMessage[]) {
    setMessagesByProgram((current) => ({
      ...current,
      [activeProgram.id]: {
        ...(current[activeProgram.id] ?? activeProgram.messages),
        [activeChannel]: nextMessages,
      },
    }));
  }

  function sendMessage(event?: FormEvent) {
    event?.preventDefault();
    const text = draft.trim();
    if (!text) return;
    const now = new Date();
    const time = now.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
    updateMessages([
      ...messages,
      {
        id: `${activeProgram.id}-${activeChannel}-${now.getTime()}`,
        author: "You",
        initials: "YO",
        time,
        text,
        tone: "rose",
      },
    ]);
    setDraft("");
  }

  function handleComposerKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      sendMessage();
    }
  }

  function toggleReaction(messageId: string, emoji: string) {
    updateMessages(messages.map((message) => {
      if (message.id !== messageId) return message;
      const reactions = message.reactions ?? [];
      const existing = reactions.find((reaction) => reaction.emoji === emoji);
      if (!existing) return { ...message, reactions: [...reactions, { emoji, count: 1, mine: true }] };
      return {
        ...message,
        reactions: reactions.map((reaction) => reaction.emoji === emoji
          ? { ...reaction, count: reaction.count + (reaction.mine ? -1 : 1), mine: !reaction.mine }
          : reaction).filter((reaction) => reaction.count > 0),
      };
    }));
  }

  function selectChannel(channelId: ChannelId) {
    setActiveChannel(channelId);
    setActiveTab("Chat");
    setMobileSidebarOpen(false);
  }

  function switchProgram(programId: string) {
    setActiveProgramId(programId);
    setActiveChannel("general");
    setActiveTab("Chat");
    setAnnouncementDismissed(false);
    setProfileMenuOpen(false);
    setStorageUnavailable(false);
  }

  return (
    <div className="min-h-screen bg-[var(--page)]">
      <header className="sticky top-0 z-30 flex h-[68px] items-center justify-between border-b border-[var(--border)] bg-white px-4 sm:px-7">
        <div className="flex items-center gap-3">
          <button
            type="button"
            className="grid h-9 w-9 place-items-center rounded-xl border border-[var(--border)] text-[var(--muted)] md:hidden"
            aria-label="Open community navigation"
            onClick={() => setMobileSidebarOpen(true)}
          >
            <Icon name="menu" />
          </button>
          <a href="#" className="flex items-center gap-2.5" aria-label="Kaia community home">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#552394] text-white">
              <Icon name="sparkles" size={19} />
            </span>
            <span className="hidden sm:block">
              <span className="block text-[15px] font-bold tracking-[-0.03em]">kaia</span>
              <span className="block text-[10px] leading-3 text-[var(--muted)]">COMMUNITY</span>
            </span>
          </a>
          <span className="hidden h-8 w-px bg-[var(--border)] sm:block" />
          <label className="relative">
            <span className="sr-only">Choose your community</span>
            <select
              aria-label="Choose your learning community"
              value={activeProgram.id}
              onChange={(event) => switchProgram(event.target.value)}
              className="max-w-[170px] appearance-none rounded-xl border border-[var(--border)] bg-white py-2 pl-3 pr-9 text-xs font-semibold text-[#49445e] outline-none hover:border-[#d4c6e8] sm:max-w-none sm:px-3 sm:pr-9 sm:text-sm"
            >
              {programs.map((program) => <option key={program.id} value={program.id}>{program.name}</option>)}
            </select>
            <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[var(--muted)]"><Icon name="chevron" size={14} className="rotate-90" /></span>
          </label>
        </div>

        <div className="flex items-center gap-2 sm:gap-4">
          <div className="hidden items-center gap-2 rounded-full bg-[#f1f8f4] px-3 py-1.5 text-xs text-[#48775f] sm:flex">
            <span className="h-2 w-2 rounded-full bg-[#52ad7f]" /> Community is active
          </div>
          <button type="button" onClick={() => setActiveTab("Updates")} className="relative grid h-9 w-9 place-items-center rounded-xl text-[#77728d] hover:bg-[#f7f4fb]" aria-label="Notifications">
            <span className="text-[17px]">♧</span><span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[#df5871]" />
          </button>
          <div className="relative">
            <button type="button" onClick={() => setProfileMenuOpen(!profileMenuOpen)} className="flex items-center gap-2 rounded-full p-1 pr-1.5 hover:bg-[#f7f4fb]" aria-label="Open account menu" aria-expanded={profileMenuOpen}>
              <span className="grid h-8 w-8 place-items-center rounded-full bg-[#fae6ee] text-[11px] font-bold text-[#a54c72]">AR</span>
              <span className="hidden text-left sm:block"><span className="block text-xs font-semibold">Amara</span><span className="block text-[10px] text-[var(--muted)]">Member</span></span>
            </button>
            {profileMenuOpen && <div className="absolute right-0 top-12 z-50 w-48 rounded-xl border border-[var(--border)] bg-white p-2 shadow-xl">
              <p className="px-3 py-2 text-xs font-semibold">Amara Rodriguez</p>
              <p className="px-3 py-2 text-[10px] text-[#89859a]">You’re a member of {activeProgram.name}.</p>
              <button type="button" onClick={() => { setProfileMenuOpen(false); setActiveTab("Guidelines"); }} className="w-full rounded-lg px-3 py-2 text-left text-xs text-[#77728d] hover:bg-[#f7f4fb]">Community guidelines</button>
            </div>}
          </div>
        </div>
      </header>

      <div className="mx-auto flex min-h-[calc(100vh-68px)] max-w-[1600px]">
        {mobileSidebarOpen && <button className="fixed inset-0 z-40 bg-[#211833]/35 md:hidden" aria-label="Close navigation" onClick={() => setMobileSidebarOpen(false)} />}
        <aside className={`chat-scroll fixed inset-y-0 left-0 z-50 flex w-[280px] flex-col overflow-y-auto overscroll-contain border-r border-[var(--border)] bg-white p-4 transition-transform md:sticky md:top-[68px] md:z-10 md:h-[calc(100vh-68px)] md:translate-x-0 ${mobileSidebarOpen ? "translate-x-0" : "-translate-x-full"}`}>
          <div className="mb-4 flex items-center justify-between md:hidden">
            <span className="text-sm font-bold">Your community</span>
            <button type="button" className="grid h-8 w-8 place-items-center rounded-lg hover:bg-[#f7f4fb]" onClick={() => setMobileSidebarOpen(false)} aria-label="Close navigation"><Icon name="close" size={17} /></button>
          </div>
          <div className="mb-5 rounded-2xl bg-[#f8f6fc] p-3.5">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-xl text-sm font-bold text-white" style={{ backgroundColor: activeProgram.accent }}>{activeProgram.shortName}</span>
              <span className="min-w-0 flex-1"><span className="block truncate text-sm font-bold">{activeProgram.name}</span><span className="block text-xs text-[var(--muted)]">{activeProgram.description}</span></span>
              <span className="text-[var(--muted)]"><Icon name="chevron" size={16} /></span>
            </div>
            <div className="mt-3 flex items-center gap-1.5 border-t border-[#eae5f1] pt-3 text-[11px] text-[#858197]">
              <Icon name="users" size={14} /> {activeProgram.members} members
              <span className="ml-auto flex items-center gap-1"><span className="h-1.5 w-1.5 rounded-full bg-[#50a77a]" /> 18 online</span>
            </div>
          </div>

          <label className="mb-5 flex items-center gap-2 rounded-xl border border-[var(--border)] px-3 py-2.5 text-[#8b879c] focus-within:border-[#bca0db]">
            <Icon name="search" size={16} />
            <input value={filter} onChange={(event) => setFilter(event.target.value)} placeholder="Find a channel" className="w-full bg-transparent text-xs text-[var(--ink)] outline-none placeholder:text-[#aaa6b7]" />
            <span className="rounded border border-[#ebe8f1] px-1 text-[9px] text-[#a09bae]">⌘ K</span>
          </label>

          <div className="mb-2 flex items-center justify-between px-1">
            <p className="text-[10px] font-bold uppercase tracking-[0.13em] text-[#9995aa]">Channels</p>
          </div>
          <nav aria-label="Community channels" className="space-y-1">
            {matchingChannels.map((channel) => {
              const isSelected = activeChannel === channel.id && activeTab === "Chat";
              const iconName = channel.id === "announcements" ? "megaphone" : channel.id === "help" ? "help" : "hash";
              return <button key={channel.id} type="button" onClick={() => selectChannel(channel.id)} className={`flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2.5 text-left transition-colors ${isSelected ? "bg-[#f3edf9] font-semibold text-[#552394]" : "text-[#77738a] hover:bg-[#faf8fc]"}`}>
                <Icon name={iconName} size={16} className={isSelected ? "text-[#7945b2]" : "text-[#a5a1b3]"} />
                <span className="min-w-0 flex-1 truncate text-xs">{channel.name}</span>
                {!!channel.unread && <span className={`${isSelected ? "bg-[#e6d8f4] text-[#552394]" : "bg-[#f4f2f7] text-[#858197]"} rounded-full px-1.5 py-0.5 text-[10px] font-semibold`}>{channel.unread}</span>}
              </button>;
            })}
            {!matchingChannels.length && <p className="px-2 py-3 text-xs text-[#9995aa]">No channels match “{filter}”.</p>}
          </nav>

          <div className="mt-7 mb-2 flex items-center justify-between px-1">
            <p className="text-[10px] font-bold uppercase tracking-[0.13em] text-[#9995aa]">Community spaces</p>
          </div>
          <button type="button" onClick={() => setActiveTab("Updates")} className={`flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2.5 text-left ${activeTab === "Updates" ? "bg-[#f3edf9] text-[#552394]" : "text-[#77738a] hover:bg-[#faf8fc]"}`}>
            <Icon name="sparkles" size={16} /><span className="flex-1 text-xs">Your updates</span><span className="rounded-full bg-[#fbe6e8] px-1.5 py-0.5 text-[10px] font-semibold text-[#c54c5d]">2</span>
          </button>
          <button type="button" onClick={() => setActiveTab("Guidelines")} className={`flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2.5 text-left ${activeTab === "Guidelines" ? "bg-[#f3edf9] text-[#552394]" : "text-[#77738a] hover:bg-[#faf8fc]"}`}>
            <Icon name="help" size={16} /><span className="text-xs">Community guidelines</span>
          </button>

          <div className="mt-auto rounded-2xl border border-[#eee8f5] bg-gradient-to-br from-[#faf7ff] to-[#f8fbff] p-3.5">
            <div className="flex items-center gap-2"><span className="grid h-7 w-7 place-items-center rounded-lg bg-white text-[#7742af]"><Icon name="sparkles" size={15} /></span><span className="text-xs font-bold">A little help goes a long way</span></div>
            <p className="mt-2 text-[11px] leading-4 text-[#858197]">Share what you know. Ask what you don’t. We’re learning together.</p>
          </div>
        </aside>

        <main className="flex min-w-0 flex-1 flex-col">
          <div className="flex min-h-[62px] items-center justify-between border-b border-[var(--border)] bg-white/80 px-4 sm:px-7">
            <div className="flex h-full items-center gap-6">
              {(["Chat", "Updates", "Guidelines", "Help"] as ViewTab[]).map((tab) => (
                <button key={tab} type="button" onClick={() => setActiveTab(tab)} className={`relative flex h-full items-center gap-1.5 text-xs font-semibold transition-colors sm:text-sm ${activeTab === tab ? "text-[#392052]" : "text-[#8b879c] hover:text-[#552394]"}`}>
                  {tab}
                  {tab === "Updates" && <span className="rounded-full bg-[#fbe5e8] px-1.5 py-0.5 text-[9px] font-bold text-[#ca4a5b]">2</span>}
                  {tab === "Chat" && <span className="rounded-full bg-[#f0eafa] px-1.5 py-0.5 text-[9px] font-bold text-[#7141a8]">{activeProgram.members > 300 ? "12" : "8"}</span>}
                  {activeTab === tab && <span className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-[#6b38a0]" />}
                </button>
              ))}
            </div>
            <button type="button" onClick={() => setActiveTab("Guidelines")} className="hidden items-center gap-1.5 rounded-full bg-[#f7f4fb] px-3 py-1.5 text-[11px] font-semibold text-[#6d6381] sm:flex">
              <Icon name="help" size={13} /> Guidelines
            </button>
          </div>

          {activeTab === "Chat" && <div className="flex min-h-0 flex-1">
            <section className="flex min-w-0 flex-1 flex-col">
              <div className="flex min-h-[76px] items-center justify-between border-b border-[var(--border)] bg-white px-4 sm:px-7">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#f3edf9] text-[#7845ab]"><Icon name={activeChannel === "announcements" ? "megaphone" : activeChannel === "help" ? "help" : "hash"} size={18} /></span>
                  <div className="min-w-0"><h1 className="truncate text-sm font-bold sm:text-base">{selectedChannel.name}</h1><p className="truncate text-[11px] text-[var(--muted)]">{selectedChannel.description} <span className="px-1">·</span> {activeProgram.name}</p></div>
                </div>
                <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
                  <div className="hidden -space-x-2 sm:flex">{memberList.slice(0, 3).map((member) => <span key={member.name} title={member.name} className={`grid h-7 w-7 place-items-center rounded-full border-2 border-white text-[9px] font-bold ${avatarColors[member.tone]}`}>{member.initials}</span>)}</div>
                  <button type="button" className="flex items-center gap-1.5 rounded-lg border border-[var(--border)] px-2.5 py-2 text-[10px] font-semibold text-[#77738a] hover:bg-[#faf8fc] sm:text-xs"><Icon name="users" size={14} /> <span className="hidden sm:inline">{activeProgram.members}</span></button>
                </div>
              </div>

              {activeChannel === "announcements" && !announcementDismissed && <div className="mx-4 mt-4 flex items-start gap-3 rounded-xl border border-[#eadff4] bg-[#fbf8ff] p-3.5 sm:mx-7">
                <span className="mt-0.5 text-[#8651b2]"><Icon name="pin" size={16} /></span>
                <div className="min-w-0 flex-1"><p className="text-xs font-semibold">A warm welcome to your community</p><p className="mt-1 text-[11px] leading-4 text-[#827d96]">This is your place to share, learn, and cheer one another on. Take a moment to say hello!</p></div>
                <button type="button" onClick={() => setAnnouncementDismissed(true)} aria-label="Dismiss welcome" className="text-[#aaa5b7] hover:text-[#625b74]"><Icon name="close" size={15} /></button>
              </div>}

              <div className="chat-scroll flex-1 overflow-y-auto px-4 py-5 sm:px-7">
                {activeChannel === "general" && <div className="mb-6 flex items-center gap-3"><span className="h-px flex-1 bg-[#eae6f0]" /><span className="rounded-full border border-[#ebe7f0] bg-white px-3 py-1 text-[10px] font-medium text-[#9590a4]">Today</span><span className="h-px flex-1 bg-[#eae6f0]" /></div>}
                <div className="space-y-6">
                  {messages.map((message) => <article key={message.id} className="group flex gap-3">
                    <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full text-[10px] font-bold ${avatarColors[message.tone]}`}>{message.initials}</span>
                    <div className="min-w-0 flex-1">
                      <div className="mb-1 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                        <span className="text-xs font-bold sm:text-[13px]">{message.author}</span>
                        {message.role && <span className="rounded bg-[#f1eafb] px-1.5 py-0.5 text-[9px] font-semibold text-[#7044a5]">{message.role}</span>}
                        <time className="text-[10px] text-[#aaa6b5]">{message.time}</time>
                      </div>
                      <p className={`whitespace-pre-wrap break-words text-[12px] leading-[1.65] text-[#57536b] sm:text-[13px] ${message.author === "You" ? "rounded-2xl rounded-tl-md bg-[#f1eafb] px-3.5 py-2.5" : ""}`}>{message.text}</p>
                      {!!message.reactions?.length && <div className="mt-2 flex flex-wrap gap-1.5">{message.reactions.map((reaction) => <button key={reaction.emoji} type="button" aria-pressed={!!reaction.mine} onClick={() => toggleReaction(message.id, reaction.emoji)} className={`rounded-full border px-2 py-1 text-[10px] transition-colors ${reaction.mine ? "border-[#cdb6e6] bg-[#f3eafb]" : "border-[#ebe7f0] bg-white hover:border-[#cdb6e6]"}`}>{reaction.emoji} <span className="ml-0.5 text-[#858197]">{reaction.count}</span></button>)}</div>}
                    </div>
                    <button type="button" onClick={() => toggleReaction(message.id, "💜")} aria-label={`React to ${message.author}'s message`} className="mt-1 hidden h-7 w-7 shrink-0 place-items-center rounded-lg border border-[var(--border)] bg-white text-[#948ca2] opacity-0 transition-opacity hover:text-[#7044a5] group-hover:grid group-hover:opacity-100"><Icon name="smile" size={14} /></button>
                  </article>)}
                  <div ref={messageEndRef} />
                </div>
              </div>

              <div className="border-t border-[var(--border)] bg-white px-4 pb-4 pt-3 sm:px-7">
                {storageUnavailable && <p role="status" className="mb-2 rounded-lg bg-[#fff7e8] px-3 py-2 text-[11px] text-[#855f25]">Your browser couldn’t save messages. They’ll remain here until you refresh.</p>}
                <form onSubmit={sendMessage} className="rounded-2xl border border-[#e7e2ee] bg-white transition-colors focus-within:border-[#c5abdf] focus-within:shadow-[0_0_0_3px_rgba(114,65,167,0.07)]">
                  <label htmlFor="message-composer" className="sr-only">Message #{selectedChannel.name}</label>
                  <textarea id="message-composer" value={draft} onChange={(event) => setDraft(event.target.value)} onKeyDown={handleComposerKeyDown} placeholder={`Message #${selectedChannel.name}`} rows={2} className="max-h-32 min-h-[58px] w-full resize-y bg-transparent px-4 pt-3.5 text-xs leading-5 outline-none placeholder:text-[#aaa6b5] sm:text-[13px]" />
                  <div className="flex items-center justify-between px-2.5 pb-2.5">
                    <div className="flex items-center gap-1">
                      <button type="button" disabled aria-label="Attach a file" title="File attachments are not connected yet" className="grid h-8 w-8 place-items-center rounded-lg text-[#c2becc]"><Icon name="paperclip" size={16} /></button>
                      <button type="button" aria-label="Add emoji" onClick={() => setDraft((text) => `${text}${text ? " " : ""}💜`)} className="grid h-8 w-8 place-items-center rounded-lg text-[#928da0] hover:bg-[#f7f4fb]"><Icon name="smile" size={16} /></button>
                      <span className="ml-2 hidden text-[10px] text-[#aaa6b5] sm:inline">Be kind. Keep it welcoming.</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="hidden text-[10px] text-[#aaa6b5] sm:inline">Enter to send · Shift + Enter for a new line</span>
                      <button type="submit" disabled={!draft.trim()} aria-label="Send message" className="grid h-8 w-8 place-items-center rounded-xl bg-[#552394] text-white transition-colors hover:bg-[#452076] disabled:bg-[#ece8f2] disabled:text-[#aaa5b6]"><Icon name="send" size={15} /></button>
                    </div>
                  </div>
                </form>
                <p className="mt-2 text-center text-[9px] text-[#aaa6b5]">A kind community starts with all of us. <button type="button" onClick={() => setActiveTab("Guidelines")} className="text-[#7850a2] underline-offset-2 hover:underline">View guidelines</button></p>
              </div>
            </section>

            <aside className="hidden w-[260px] shrink-0 flex-col gap-3 border-l border-[var(--border)] bg-[#fbfbfe] p-4 xl:flex">
              <section className="rounded-2xl border border-[var(--border)] bg-white p-4">
                <div className="mb-3 flex items-center justify-between"><h2 className="text-xs font-bold">About this channel</h2></div>
                <div className="mb-3 flex items-center gap-2"><span className="grid h-8 w-8 place-items-center rounded-lg bg-[#f3edf9] text-[#7845ab]"><Icon name="hash" size={15} /></span><span className="text-xs font-semibold">{selectedChannel.name}</span></div>
                <p className="text-[11px] leading-4 text-[#858197]">{selectedChannel.description}. A welcoming space for the {activeProgram.name} community.</p>
                <div className="mt-4 flex items-center gap-2 border-t border-[#f0edf4] pt-3 text-[10px] text-[#858197]"><Icon name="users" size={14} /> {activeProgram.members} members</div>
              </section>
              <section className="rounded-2xl border border-[var(--border)] bg-white p-4">
                <div className="mb-3 flex items-center justify-between"><h2 className="text-xs font-bold">Members online</h2><span className="rounded-full bg-[#eff8f2] px-2 py-1 text-[9px] font-semibold text-[#528369]">18 online</span></div>
                <div className="space-y-3">{memberList.map((member, index) => <div key={member.name} className="flex items-center gap-2.5">
                  <span className="relative"><span className={`grid h-8 w-8 place-items-center rounded-full text-[9px] font-bold ${avatarColors[member.tone]}`}>{member.initials}</span><span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-white bg-[#4eaa7a]" /></span>
                  <span className="min-w-0 flex-1 truncate text-[11px] font-medium">{member.name}</span>
                  <span className="text-[9px] text-[#aaa6b5]">{index === 0 ? "Host" : "Member"}</span>
                </div>)}</div>
              </section>
              <section className="rounded-2xl border border-[#ece5f4] bg-gradient-to-br from-[#fbf8ff] to-white p-4">
                <div className="flex items-center gap-2"><span className="grid h-7 w-7 place-items-center rounded-lg bg-white text-[#8752b4]"><Icon name="calendar" size={14} /></span><h2 className="text-xs font-bold">Coming up</h2></div>
                <p className="mt-3 text-[11px] font-semibold">Community circle</p>
                <p className="mt-1 text-[10px] text-[#8a859b]">Thursday · 5:00 PM</p>
                <p className="mt-3 text-[10px] font-semibold text-[#7446a3]">Add it to your calendar</p>
              </section>
              <section className="mt-auto rounded-2xl bg-[#f6f2fa] p-3.5">
                <p className="text-[10px] font-semibold text-[#595269]">Need a hand?</p>
                <p className="mt-1 text-[10px] leading-4 text-[#89849a]">Ask your community in <button type="button" onClick={() => selectChannel("help")} className="font-semibold text-[#7044a5]">#ask-for-help</button>.</p>
              </section>
            </aside>
          </div>}

          {activeTab === "Updates" && <UpdatesView program={activeProgram} onOpenChannel={selectChannel} />}
          {activeTab === "Guidelines" && <GuidelinesView />}
          {activeTab === "Help" && <HelpView onOpenChannel={selectChannel} />}
        </main>
      </div>
    </div>
  );
}

function UpdatesView({ program, onOpenChannel }: { program: CommunityProgram; onOpenChannel: (id: ChannelId) => void }) {
  return <div className="chat-scroll flex-1 overflow-y-auto px-5 py-8 sm:px-10">
    <div className="mx-auto max-w-[760px]">
      <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#928ca3]">Your community</p>
      <h1 className="mt-2 text-2xl font-bold tracking-[-0.04em] sm:text-3xl">A little catch-up, Amara</h1>
      <p className="mt-2 text-sm text-[#89859a]">Here’s what’s happening in {program.name}.</p>
      <div className="mt-7 rounded-2xl border border-[#e8dff2] bg-gradient-to-r from-[#faf6ff] to-white p-5 sm:p-6">
        <div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-white text-[#7744a7]"><Icon name="sparkles" size={19} /></span><div><h2 className="text-sm font-bold">Your people are here</h2><p className="mt-0.5 text-xs text-[#858197]">{program.members} members making progress together</p></div></div>
        <button type="button" onClick={() => onOpenChannel("general")} className="mt-4 flex items-center gap-2 rounded-xl bg-[#552394] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#452076]">Join the conversation <Icon name="arrow" size={14} /></button>
      </div>
      <h2 className="mb-3 mt-8 text-xs font-bold uppercase tracking-[0.12em] text-[#8c879c]">Recent updates</h2>
      <div className="space-y-3">
        <article className="rounded-2xl border border-[var(--border)] bg-white p-4 sm:p-5"><div className="flex gap-3"><span className="grid h-9 w-9 place-items-center rounded-full bg-[#eee4fb] text-[10px] font-bold text-[#6533a2]">NW</span><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><p className="text-xs font-bold">Nia Williams <span className="font-normal text-[#aaa6b5]">· 2 hours ago</span></p><span className="rounded bg-[#f1eafb] px-1.5 py-0.5 text-[9px] font-semibold text-[#7044a5]">Host</span></div><p className="mt-2 text-xs leading-5 text-[#5e596f]">A new learning module is ready for you. Come say hello in the community and share what you’re exploring this week.</p><button type="button" onClick={() => onOpenChannel("announcements")} className="mt-3 text-[11px] font-semibold text-[#7044a5]">Open #announcements →</button></div></div></article>
        <article className="rounded-2xl border border-[var(--border)] bg-white p-4 sm:p-5"><div className="flex gap-3"><span className="grid h-9 w-9 place-items-center rounded-full bg-[#e2f3ec] text-[10px] font-bold text-[#3d8065]">JC</span><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><p className="text-xs font-bold">Jules Carter <span className="font-normal text-[#aaa6b5]">· Yesterday</span></p></div><p className="mt-2 text-xs leading-5 text-[#5e596f]">“Little by little, a little becomes a lot.” What’s one small win you’re celebrating this week?</p><button type="button" onClick={() => onOpenChannel("wins")} className="mt-3 text-[11px] font-semibold text-[#7044a5]">Share your win →</button></div></div></article>
      </div>
    </div>
  </div>;
}

function GuidelinesView() {
  const guidelines = [
    ["Lead with kindness", "Make room for different experiences. Speak to people with the same care you’d want for yourself."],
    ["Stay curious", "Ask questions, share what you’re learning, and welcome beginner questions without judgment."],
    ["Keep the community safe", "Never share passwords, recovery phrases, or private information. Report suspicious links and messages."],
    ["Share thoughtfully", "Keep posts relevant to your learning community. No spam, harassment, or unsolicited promotions."],
  ];
  return <div className="chat-scroll flex-1 overflow-y-auto px-5 py-8 sm:px-10"><div className="mx-auto max-w-[760px]">
    <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#928ca3]">Community care</p><h1 className="mt-2 text-2xl font-bold tracking-[-0.04em] sm:text-3xl">Let’s make this a good place to learn.</h1><p className="mt-2 max-w-[580px] text-sm leading-6 text-[#89859a]">Our community works best when everyone feels welcome, supported, and safe to ask questions.</p>
    <div className="mt-7 space-y-3">{guidelines.map(([title, body], index) => <article key={title} className="flex gap-4 rounded-2xl border border-[var(--border)] bg-white p-4 sm:p-5"><span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-[#f3edf9] text-xs font-bold text-[#7044a5]">0{index + 1}</span><div><h2 className="text-sm font-bold">{title}</h2><p className="mt-1.5 text-xs leading-5 text-[#858197]">{body}</p></div></article>)}</div>
    <p className="mt-5 text-xs leading-5 text-[#9994a7]">If something doesn’t feel right, let a community host know. We’re here to help.</p>
  </div></div>;
}

function HelpView({ onOpenChannel }: { onOpenChannel: (id: ChannelId) => void }) {
  return <div className="chat-scroll flex-1 overflow-y-auto px-5 py-8 sm:px-10"><div className="mx-auto max-w-[760px]">
    <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#928ca3]">We’re here for you</p><h1 className="mt-2 text-2xl font-bold tracking-[-0.04em] sm:text-3xl">How can we help?</h1><p className="mt-2 text-sm text-[#89859a]">The community is a great place to get unstuck. No question is too small.</p>
    <button type="button" onClick={() => onOpenChannel("help")} className="mt-6 flex w-full items-center gap-4 rounded-2xl border border-[#e8dff2] bg-gradient-to-r from-[#faf6ff] to-white p-5 text-left hover:border-[#d7c3e9]"><span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white text-[#7744a7]"><Icon name="help" size={20} /></span><span className="min-w-0 flex-1"><span className="block text-sm font-bold">Ask your community</span><span className="mt-1 block text-xs text-[#858197]">Share your question in #ask-for-help</span></span><Icon name="arrow" size={16} className="text-[#7744a7]" /></button>
    <div className="mt-7 rounded-2xl border border-[var(--border)] bg-white p-5"><h2 className="text-sm font-bold">A few quick tips</h2><ul className="mt-3 space-y-2.5 text-xs leading-5 text-[#858197]"><li>• Include what you were trying to do and what happened.</li><li>• Never share your password, seed phrase, or other private information.</li><li>• If it’s about the learning content, include the module or lesson name.</li></ul></div>
  </div></div>;
}
