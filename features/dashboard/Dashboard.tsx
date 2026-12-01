"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import type { IconType } from "react-icons";
import { KaiaAssistant } from "../chat/KaiaAssistant";
import {
  LuArrowRight,
  LuAward,
  LuEllipsis,
  LuLayoutDashboard,
  LuLockKeyhole,
  LuMessageCircle,
  LuPanelLeftClose,
  LuPencil,
  LuX,
} from "react-icons/lu";

const iconMap = {
  dashboard: LuLayoutDashboard,
  chat: LuMessageCircle,
  sidebar: LuPanelLeftClose,
  edit: LuPencil,
  arrow: LuArrowRight,
  lock: LuLockKeyhole,
  certificate: LuAward,
  close: LuX,
} satisfies Record<string, IconType>;

function Icon({
  name,
  size = 16,
}: {
  name: keyof typeof iconMap;
  size?: number;
}) {
  const IconComponent = iconMap[name];
  return <IconComponent aria-hidden="true" size={size} />;
}

function Brand() {
  return (
    <div className="flex items-center gap-2 text-[#323995]">
      <Image src="/si-her-logo.svg" alt="" width={26} height={27} className="h-[26px] w-[26px] object-contain" />
      <span className="text-[11px] font-extrabold tracking-[-0.04em]">SI HER DEFI</span>
    </div>
  );
}

function Sidebar() {
  return (
    <aside className="fixed inset-y-3 left-3 z-20 hidden w-[200px] flex-col rounded-2xl bg-white px-3 py-4 lg:flex">
      <div className="flex items-center justify-between border-b border-[#f0eef6] px-2 pb-4">
        <Brand />
        <button type="button" aria-label="Collapse navigation" className="grid h-7 w-7 place-items-center rounded-lg text-[#9a97b0] hover:bg-[#f7f5fb]">
          <Icon name="sidebar" size={17} />
        </button>
      </div>
      <div className="mx-1 mt-3 flex w-fit items-center gap-1.5 rounded-full border border-[#ece9f4] bg-[#f9f8fd] px-2.5 py-1.5 text-[8px] uppercase tracking-[0.08em] text-[#77748d]">
        <span>Powered by</span><span className="h-2 w-2 rounded-full bg-[#1769ff]" /><span className="font-bold text-[#174fc0]">Base</span>
      </div>

      <nav aria-label="Main navigation" className="mt-7 space-y-1">
        <Link href="/" aria-current="page" className="flex items-center gap-2 rounded-xl bg-[#faf8fd] px-2.5 py-2.5 text-[11px] font-semibold text-[#4e258b]">
          <Icon name="dashboard" size={14} /> Dashboard
        </Link>
        <Link href="/community" className="flex items-center gap-2 rounded-xl px-2.5 py-2.5 text-[11px] text-[#6f6b83] hover:bg-[#faf8fd] hover:text-[#4e258b]">
          <Icon name="chat" size={14} /> Community chat
        </Link>
      </nav>

      <div className="mt-auto">
        <div className="mb-2 flex items-center justify-between rounded-xl border border-[#e9e6f2] bg-[#f8f7fc] px-2.5 py-2 text-[10px]">
          <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-[#1769ff]" /> Base</span>
          <span className="rounded-full border border-[#e5e3eb] bg-white px-2 py-1 text-[8px] text-[#5b8c71]">0x7A4F...C2B9</span>
        </div>
        <div className="flex items-center justify-between border-t border-[#f0eef6] px-2 pt-3">
          <div className="flex min-w-0 items-center gap-2">
            <Image src="/Photo.png" alt="Amara Rodriguez" width={26} height={26} className="h-[26px] w-[26px] rounded-full object-cover" />
            <div className="min-w-0"><p className="truncate text-[10px] font-semibold">Amara Rodriguez</p><p className="text-[9px] text-[#8d89a2]">Product Lead</p></div>
          </div>
          <button type="button" aria-label="More profile options" className="px-1 text-[14px] text-[#88849c] hover:text-[#4e258b]"><LuEllipsis aria-hidden="true" size={16} /></button>
        </div>
      </div>
    </aside>
  );
}

function MobileHeader() {
  return (
    <header className="sticky top-0 z-30 flex items-center justify-between border-b border-[#e9e5f1] bg-white px-4 py-3 lg:hidden">
      <Brand />
      <Link href="/community" className="flex items-center gap-2 rounded-xl bg-[#f5effb] px-3 py-2 text-xs font-semibold text-[#552394]">
        <Icon name="chat" size={15} /> Community
      </Link>
    </header>
  );
}

function WelcomeHeader() {
  return (
    <header className="mb-7">
      <h1 className="inline-flex items-center gap-1 rounded-lg bg-[#f1e5fb] px-3 py-1.5 text-[21px] font-bold tracking-[-0.035em] text-[#4e2389] sm:text-[24px]">
        Welcome, Amara <span aria-hidden="true">👋</span>
      </h1>
      <p className="mt-2 text-[17px] tracking-[-0.02em] text-[#8585b0] sm:text-[20px]">Let’s get you set up for Si Her DeFi.</p>
    </header>
  );
}

function ProfileCard({ onEdit }: { onEdit: () => void }) {
  return (
    <section className="relative min-h-[150px] rounded-2xl border border-[#e9e5f2] bg-white p-4">
      <button type="button" onClick={onEdit} className="absolute right-3 top-3 flex items-center gap-1 rounded-full border border-[#e9e5f2] px-2.5 py-1.5 text-[9px] font-semibold text-[#54258b] hover:bg-[#faf8fd]">
        <Icon name="edit" size={11} /> Edit profile
      </button>
      <Image src="/Photo.png" alt="Amara Rodriguez" width={48} height={48} className="h-12 w-12 rounded-full object-cover" priority />
      <h2 className="mt-2 text-[12px] font-bold">Amara Rodriguez</h2>
      <p className="mt-0.5 text-[10px] text-[#5d5780]">Product Lead</p>
      <p className="mt-2 max-w-[360px] text-[9px] leading-[1.55] text-[#8585b0]">Building payment rails for small merchants. Here to understand stablecoins properly before I ship anything on-chain.</p>
    </section>
  );
}

function BadgesCard() {
  return (
    <section className="min-h-[150px] rounded-2xl border border-[#e9e5f2] bg-white p-4">
      <h2 className="text-[9px] font-medium text-[#686485]">Badges earned</h2>
      <div className="mt-3 flex max-w-[390px] flex-wrap gap-1.5" aria-label="1 of 12 badges earned">
        <Image src="/Badge11.png" alt="Earned badge" width={32} height={36} className="h-9 w-8 object-contain" />
        {Array.from({ length: 11 }, (_, index) => (
          <Image key={index} src="/Badge.svg" alt="Badge not yet earned" width={32} height={36} className="h-9 w-8 object-contain" />
        ))}
      </div>
      <p className="mt-3 text-[8px] text-[#9290b6]">Your certificate will display which badges you have earned.</p>
    </section>
  );
}

function StarterModule({ onStart }: { onStart: () => void }) {
  return (
    <section
      className="overflow-hidden rounded-2xl bg-[#20192e] text-white"
      style={{ backgroundImage: "url('/background.png')", backgroundSize: "cover", backgroundPosition: "center 70%" }}
    >
      <div className="relative flex min-h-[145px] items-center bg-cover bg-center px-5 py-5 sm:min-h-[146px] sm:px-6" style={{ backgroundImage: "linear-gradient(90deg, rgb(15 14 22 / 80%) 0%, rgb(22 17 26 / 54%) 45%, rgb(25 20 33 / 5%) 100%), url('/background.png')" }}>
        <div className="max-w-[340px]">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/35 bg-black/25 px-2 py-1 text-[8px] uppercase tracking-[0.08em]">
            <span className="h-1.5 w-1.5 rounded-full bg-white" /> Step 1 of 2
          </span>
          <h2 className="mt-2.5 text-[18px] font-bold tracking-[-0.025em] sm:text-[20px]">Si Her Onboard · Part 1</h2>
          <p className="mt-2 max-w-[305px] text-[10px] leading-[1.6] text-white/85">As we kickoff Si Her DeFi, Si Her DAO seeks your insights to improve the experience. Engage with our social channels to amplify progress.</p>
        </div>
      </div>
      <div
        className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 backdrop-blur-sm sm:px-6"
        style={{ backgroundImage: "linear-gradient(100deg, rgb(25 19 36 / 78%), rgb(50 37 61 / 67%) 60%, rgb(74 60 84 / 76%))" }}
      >
        <div className="flex flex-wrap items-center gap-3">
          <button type="button" onClick={onStart} className="flex items-center gap-2 rounded-full bg-white px-4 py-2 text-[9px] font-semibold text-[#4b2588] transition hover:bg-[#f4eefb]">
            Start Here <Icon name="arrow" size={12} />
          </button>
          <span className="text-[8px] uppercase tracking-[0.07em] text-white/80">8 questions <span className="px-1">·</span> about 5 minutes</span>
        </div>
        <span className="hidden text-[8px] text-white/75 sm:inline">Required before Si Her DeFi modules unlock*</span>
      </div>
    </section>
  );
}

function ThisWeek() {
  return (
    <section className="mt-6">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#7d7eaa]">This week</h2>
        <p className="text-[9px] text-[#8988b2]">Opens once Part 1 is done</p>
      </div>
      <article className="flex min-h-[74px] items-center gap-3 rounded-2xl border border-dashed border-[#c7c6d3] px-3.5 py-3 sm:px-4">
        <span className="shrink-0 text-[#9b9aba]"><Icon name="lock" size={15} /></span>
        <div className="min-w-0 flex-1">
          <p className="text-[8px] uppercase tracking-[0.1em] text-[#aaa8c6]">Week 01 · Sep 24</p>
          <h3 className="mt-1 truncate text-[10px] font-medium text-[#686681]">Collective Capital for Creators</h3>
          <p className="mt-1 flex items-center gap-1.5 text-[8px] text-[#aaa8c4]"><span className="rounded bg-[#f4f3fa] px-1 py-0.5 text-[7px]">AF</span> Artizen Fund &amp; Si Her DAO</p>
        </div>
        <button type="button" disabled className="shrink-0 rounded-full border border-[#eceaf3] bg-[#f7f6fb] px-2.5 py-1.5 text-[8px] text-[#aaa8c2]">Finish Part 1 to unlock</button>
      </article>
    </section>
  );
}

function CertificateCard() {
  return (
    <section className="mt-3 flex min-h-[62px] items-center gap-3 rounded-2xl border border-dashed border-[#d9c4ef] bg-[#fcfaff] px-3.5 py-3 sm:px-4">
      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl border border-[#f0e5fb] bg-white text-[#bb92db]"><Icon name="certificate" size={16} /></span>
      <div className="min-w-0 flex-1"><h2 className="text-[10px] font-semibold">Your certificate</h2><p className="mt-0.5 text-[8px] text-[#8585b0]">Minted on Base at the end of the cohort, showing the badges you earned.</p></div>
      <span className="shrink-0 rounded-full border border-[#eceaf3] bg-[#f7f6fb] px-2.5 py-1.5 text-[8px] text-[#aaa8c3]">Unlocks after the last module</span>
    </section>
  );
}

function Partners() {
  return (
    <section className="mt-6 pb-4">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#7d7eaa]">From our partners</h2>
        <p className="text-[9px] text-[#9290b6]">Optional · every link opens on their own site</p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {["Base", "Artizen Fund", "Si Her DAO"].map((partner) => <span key={partner} className="rounded-full border border-[#e9e5f2] bg-white px-3 py-1.5 text-[9px] font-medium text-[#77738d]">{partner}</span>)}
      </div>
    </section>
  );
}

function InfoModal({
  type,
  onClose,
}: {
  type: "profile" | "module";
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-[#211833]/35 p-4" role="presentation" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose();
    }}>
      <section role="dialog" aria-modal="true" aria-labelledby="modal-title" className="w-full max-w-[420px] rounded-2xl border border-[#ebe6f2] bg-white p-5 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[9px] font-semibold uppercase tracking-[0.12em] text-[#8f87a2]">{type === "profile" ? "Your profile" : "Start here"}</p>
            <h2 id="modal-title" className="mt-1 text-lg font-bold text-[#251c39]">{type === "profile" ? "Amara Rodriguez" : "Si Her Onboard · Part 1"}</h2>
          </div>
          <button type="button" onClick={onClose} aria-label="Close dialog" className="grid h-8 w-8 place-items-center rounded-lg text-[#89849a] hover:bg-[#f7f4fb]"><Icon name="close" size={16} /></button>
        </div>
        {type === "profile" ? (
          <div className="mt-5 space-y-3">
            <label className="block text-[10px] font-medium text-[#68627b]">Name<input readOnly value="Amara Rodriguez" className="mt-1.5 block w-full rounded-xl border border-[#e9e5f2] bg-[#faf9fc] px-3 py-2.5 text-xs text-[#77738d]" /></label>
            <label className="block text-[10px] font-medium text-[#68627b]">Role<input readOnly value="Product Lead" className="mt-1.5 block w-full rounded-xl border border-[#e9e5f2] bg-[#faf9fc] px-3 py-2.5 text-xs text-[#77738d]" /></label>
            <p className="text-[10px] leading-4 text-[#9994a7]">Profile editing will be connected when account services are available.</p>
          </div>
        ) : (
          <div className="mt-4">
            <p className="text-xs leading-5 text-[#77738d]">This onboarding module includes 8 questions and takes about 5 minutes. Course content and progress tracking are not connected in this prototype yet.</p>
            <Link href="/community" onClick={onClose} className="mt-5 flex items-center justify-center gap-2 rounded-xl bg-[#552394] px-4 py-3 text-xs font-semibold text-white hover:bg-[#452076]">Visit your community <Icon name="arrow" size={14} /></Link>
          </div>
        )}
      </section>
    </div>
  );
}

export function Dashboard() {
  const [modal, setModal] = useState<"profile" | "module" | null>(null);

  return (
    <div className="min-h-screen bg-[#f7f7ff] text-[#201a35]">
      <Sidebar />
      <MobileHeader />
      <main className="mx-auto min-h-screen max-w-[1500px] px-4 pb-8 pt-5 sm:px-7 sm:pt-7 lg:ml-[224px] lg:px-8 lg:pt-6">
        <WelcomeHeader />
        <div className="grid gap-3 sm:grid-cols-[minmax(240px,0.85fr)_minmax(330px,1.35fr)]">
          <ProfileCard onEdit={() => setModal("profile")} />
          <BadgesCard />
        </div>
        <section className="mt-6">
          <h2 className="mb-3 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#7d7eaa]">Start here</h2>
          <StarterModule onStart={() => setModal("module")} />
        </section>
        <ThisWeek />
        <CertificateCard />
        <Partners />
      </main>
      {modal && <InfoModal type={modal} onClose={() => setModal(null)} />}
      <KaiaAssistant />
    </div>
  );
}
