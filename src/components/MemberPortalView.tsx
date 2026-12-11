import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookmarkCheck,
  CheckCircle2,
  LogIn,
  LogOut,
  Search,
} from 'lucide-react';
import { useForum } from '../context/ForumContext';
import { EVENT_META } from '../data/seedData';
import type { PortfolioType } from '../types/forum';
import { detectScheduleConflicts } from '../utils/schedule';
import { formatInr } from '../utils/ticketing';
import { PassMatrixCode } from './TcfArtwork';

type PortalTab = 'updates' | 'passes' | 'agenda' | 'charter' | 'inbox';

export function MemberPortalView({ onOpenRegister }: { onOpenRegister: () => void }) {
  const {
    user,
    authBusy,
    authError,
    loginWithGoogle,
    logout,
    announcements,
    registrations,
    sessions,
    notifications,
    memberProfile,
    toggleSavedSession,
    updateMemberProfile,
  } = useForum();

  const [activeTab, setActiveTab] = useState<PortalTab>('updates');
  const [ticketLookup, setTicketLookup] = useState('');
  const [proposalTitle, setProposalTitle] = useState(memberProfile.impactProposalTitle ?? '');
  const [proposalSummary, setProposalSummary] = useState(memberProfile.impactProposalSummary ?? '');
  const [schoolInput, setSchoolInput] = useState(memberProfile.schoolName ?? '');
  const [charterSavedMsg, setCharterSavedMsg] = useState<string | null>(null);
  const [expandedNotifId, setExpandedNotifId] = useState<string | null>(null);

  const savedSessions = useMemo(
    () =>
      sessions
        .filter((s) => memberProfile.savedSessionIds.includes(s.id))
        .sort((a, b) => a.order - b.order),
    [sessions, memberProfile.savedSessionIds],
  );

  const conflicts = useMemo(() => detectScheduleConflicts(savedSessions), [savedSessions]);

  const myPasses = useMemo(() => {
    const q = ticketLookup.trim().toUpperCase();
    if (q) {
      return registrations.filter(
        (r) =>
          r.ticketCode.toUpperCase().includes(q) ||
          r.email.toLowerCase().includes(q.toLowerCase()),
      );
    }
    if (user) {
      const owned = registrations.filter(
        (r) => r.ownerId === user.uid || r.email.toLowerCase() === (user.email ?? '').toLowerCase(),
      );
      return owned.length > 0 ? owned : registrations.slice(0, 2);
    }
    return registrations.slice(0, 2);
  }, [registrations, user, ticketLookup]);

  const myNotifications = useMemo(() => {
    if (!user) return notifications.slice(0, 8);
    return notifications.filter(
      (n) =>
        n.recipientUid === user.uid ||
        n.recipientUid === 'ALL_MEMBERS' ||
        n.recipientEmail.toLowerCase() === (user.email ?? '').toLowerCase(),
    );
  }, [notifications, user]);

  const handleSaveCharter = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateMemberProfile({
      schoolName: schoolInput,
      impactProposalTitle: proposalTitle,
      impactProposalSummary: proposalSummary,
    });
    setCharterSavedMsg('School Impact Document saved to your delegation profile.');
    setTimeout(() => setCharterSavedMsg(null), 3500);
  };

  return (
    <div className="bg-white">
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-10 py-14 lg:py-20">
        {/* Minimal Executive Portal Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 pb-10 border-b border-black/10">
          <div>
            <p className="text-xs font-medium text-[#004587]">
              Member Portal · The Council Forum 2027
            </p>
            <h1 className="mt-4 text-3xl sm:text-5xl font-light tracking-[-0.03em] leading-[1.08] text-[#0A0A0A]">
              {user
                ? `Welcome, ${user.displayName || memberProfile.displayName}`
                : 'Delegate & Faculty Advisor Hub'}
            </h1>
            <p className="mt-3 text-[15px] text-[#52525B] max-w-2xl leading-[1.7]">
              {user
                ? `Signed in via Google (${user.email}). Cloud sync active for passes, bookmarked schedule, and 2036 Impact Charter.`
                : 'Sign in with Google to synchronize your delegate credentials, bookmarked 3-day schedule, and 2036 Impact Charter across devices.'}
            </p>
            {authError && <p className="mt-2 text-xs text-[#B91C1C]">{authError}</p>}
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            {user ? (
              <button
                type="button"
                onClick={() => void logout()}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[2px] border border-black/15 text-sm font-medium text-[#0A0A0A] hover:border-[#004587] hover:text-[#004587] cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            ) : (
              <button
                type="button"
                disabled={authBusy}
                onClick={() => void loginWithGoogle()}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-[2px] bg-[#004587] text-white text-sm font-medium hover:bg-[#003366] disabled:opacity-60 transition-colors cursor-pointer"
              >
                <LogIn className="w-4 h-4" />
                <span>{authBusy ? 'Connecting...' : 'Sign in with Google'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={onOpenRegister}
              className="px-5 py-3 rounded-[2px] border border-black/20 text-[#0A0A0A] text-sm font-medium hover:border-[#004587] hover:text-[#004587] transition-colors cursor-pointer"
            >
              Add Passes
            </button>
          </div>
        </div>

        {/* Sleek Underline Sub-Navigation */}
        <div className="flex flex-wrap items-center gap-x-8 gap-y-2 border-b border-black/10">
          {[
            { id: 'updates' as PortalTab, label: `Event Updates (${announcements.length})` },
            { id: 'passes' as PortalTab, label: `My Passes (${myPasses.length})` },
            { id: 'agenda' as PortalTab, label: `Saved Schedule (${savedSessions.length})` },
            { id: 'charter' as PortalTab, label: 'Impact Charter' },
            { id: 'inbox' as PortalTab, label: `Email Inbox (${myNotifications.length})` },
          ].map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`relative py-4 text-[13px] whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? 'text-[#004587] font-medium'
                    : 'text-[#71717A] font-normal hover:text-[#0A0A0A]'
                }`}
              >
                <span>{tab.label}</span>
                {active && (
                  <span className="absolute left-0 right-0 bottom-0 h-[1.5px] bg-[#004587]" />
                )}
              </button>
            );
          })}
        </div>

        {/* TAB 1: EVENT UPDATES */}
        {activeTab === 'updates' && (
          <div className="mt-8 divide-y divide-black/10 border-b border-black/10">
            {announcements.map((ann) => (
              <article key={ann.id} className="py-8 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-8">
                <div className="lg:col-span-3 text-xs text-[#71717A] space-y-1">
                  <p className="font-medium text-[#004587]">
                    {ann.pinned ? 'Pinned · ' : ''}
                    {ann.audience}
                  </p>
                  <p className="tabular-nums">
                    {new Date(ann.createdAt).toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </p>
                </div>
                <div className="lg:col-span-9">
                  <h2 className="text-xl font-normal text-[#0A0A0A]">{ann.title}</h2>
                  <p className="mt-2.5 text-sm text-[#52525B] leading-[1.75] max-w-3xl">
                    {ann.body}
                  </p>
                  <p className="mt-3 text-xs text-[#71717A]">
                    {ann.priority} · Published by {ann.authorName}
                  </p>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* TAB 2: DIGITAL PASSES & RECEIPTS */}
        {activeTab === 'passes' && (
          <div className="mt-8 space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <p className="text-sm text-[#52525B]">
                Present your verification code at MRIS IB Main Concourse on 7 February 2027 for
                express check-in.
              </p>
              <div className="relative w-full sm:w-80">
                <Search className="w-4 h-4 text-[#71717A] absolute left-0 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={ticketLookup}
                  onChange={(e) => setTicketLookup(e.target.value)}
                  placeholder="Lookup by Ticket Code or Email..."
                  aria-label="Lookup delegate pass"
                  className="w-full pl-7 pr-2 py-2 text-sm border-b border-black/15 bg-transparent focus:outline-none focus:border-[#004587]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {myPasses.map((reg) => (
                <div
                  key={reg.id}
                  className="border border-black/12 bg-white flex flex-col justify-between"
                >
                  <div className="bg-[#004587] text-white px-6 py-4 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="bg-white px-2 py-1 shrink-0">
                        <img
                          src={EVENT_META.logoUrl}
                          alt="The Council Forum"
                          className="h-7 w-auto object-contain"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[11px] text-[#2FB4E9] font-medium truncate">
                          {reg.ticketTierName}
                        </p>
                        <p className="text-base font-medium truncate">{reg.schoolName}</p>
                      </div>
                    </div>
                    <span className="text-xs font-medium tracking-wider text-white/90 border border-white/25 px-2.5 py-1 shrink-0 tabular-nums">
                      {reg.ticketCode}
                    </span>
                  </div>

                  <div className="p-6 flex items-center justify-between gap-5">
                    <div className="space-y-1.5 text-sm min-w-0">
                      <p className="text-lg font-normal text-[#0A0A0A]">{reg.attendeeName}</p>
                      <p className="text-xs text-[#52525B]">
                        {reg.roleType} · {reg.portfolio} · {reg.delegateCount} Seat
                        {reg.delegateCount > 1 ? 's' : ''}
                      </p>
                      <p className="text-xs text-[#71717A] tabular-nums">
                        Total: {formatInr(reg.totalInr)} · {reg.paymentMethod} ({reg.paymentReference})
                      </p>
                      <p className="pt-2 text-xs font-medium">
                        <span
                          className={
                            reg.paymentStatus === 'Paid'
                              ? 'text-[#15803D]'
                              : reg.paymentStatus === 'Invoice Pending'
                                ? 'text-[#B45309]'
                                : 'text-[#B91C1C]'
                          }
                        >
                          {reg.paymentStatus}
                        </span>
                        <span className="text-black/20 mx-2">·</span>
                        <span className={reg.checkedIn ? 'text-[#004587]' : 'text-[#71717A]'}>
                          {reg.checkedIn ? 'Checked In' : 'Awaiting Check-In'}
                        </span>
                      </p>
                    </div>
                    <PassMatrixCode code={reg.ticketCode} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: SAVED PERSONAL SCHEDULE */}
        {activeTab === 'agenda' && (
          <div className="mt-8 space-y-6">
            {conflicts.length > 0 && (
              <div className="p-4 border border-[#F59E0B]/40 bg-[#FFFBEB] flex items-start gap-3 text-sm text-[#92400E]">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium">Schedule Overlap Detected</p>
                  {conflicts.map((c) => (
                    <p key={c} className="text-xs mt-0.5">
                      {c}
                    </p>
                  ))}
                </div>
              </div>
            )}

            {savedSessions.length === 0 ? (
              <div className="py-16 border-b border-black/10 text-center">
                <p className="text-lg font-light text-[#0A0A0A]">No sessions bookmarked yet</p>
                <p className="mt-1.5 text-sm text-[#71717A]">
                  Visit the Programme tab to save keynotes, portfolio panels, and Impact Labs.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-black/10 border-b border-black/10">
                {savedSessions.map((ses) => (
                  <div
                    key={ses.id}
                    className="py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div>
                      <p className="text-xs font-medium text-[#004587] tabular-nums">
                        {ses.dateLabel} · {ses.startTime} – {ses.endTime} · {ses.venue}
                      </p>
                      <h3 className="mt-1.5 text-lg font-normal text-[#0A0A0A]">{ses.title}</h3>
                      <p className="mt-0.5 text-xs text-[#71717A]">
                        {ses.portfolio} · {ses.format}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => void toggleSavedSession(ses.id)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[2px] border border-black/15 text-xs font-medium text-[#52525B] hover:border-[#B91C1C] hover:text-[#B91C1C] self-start sm:self-auto cursor-pointer"
                    >
                      <BookmarkCheck className="w-3.5 h-3.5" />
                      <span>Remove</span>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 4: SCHOOL IMPACT DOCUMENT & 30/90/180-DAY CHARTER TRACKER */}
        {activeTab === 'charter' && (
          <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-12">
            <form onSubmit={handleSaveCharter} className="lg:col-span-7 space-y-5">
              <div>
                <h2 className="text-2xl font-light tracking-[-0.02em] text-[#0A0A0A]">
                  Impact Lab Outcome: Solution &amp; Action Plan
                </h2>
                <p className="mt-2 text-xs text-[#52525B] leading-relaxed">
                  Prepare your Pair Engagement proposal (2 Schools · 1 Impact Proposal) covering
                  your 2036 Vision, Problem, Policy Solution, 30/90/180-Day Plan, and Education
                  2036 connection.
                </p>
              </div>

              {charterSavedMsg && (
                <p className="text-xs font-medium text-[#15803D] bg-[#F0FDF4] border border-[#BBF7D0] px-4 py-2.5">
                  {charterSavedMsg}
                </p>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="ch-school" className="block text-xs font-medium text-[#3F3F46]">
                    School Council Name
                  </label>
                  <input
                    id="ch-school"
                    type="text"
                    value={schoolInput}
                    onChange={(e) => setSchoolInput(e.target.value)}
                    className="mt-1.5 w-full px-3.5 py-2.5 text-sm rounded-[2px] border border-black/15 focus:outline-none focus:border-[#004587]"
                  />
                </div>
                <div>
                  <label htmlFor="ch-portfolio" className="block text-xs font-medium text-[#3F3F46]">
                    Primary Governance Portfolio
                  </label>
                  <select
                    id="ch-portfolio"
                    value={memberProfile.portfolio}
                    onChange={(e) =>
                      void updateMemberProfile({ portfolio: e.target.value as PortfolioType })
                    }
                    className="mt-1.5 w-full px-3.5 py-2.5 text-sm rounded-[2px] border border-black/15 bg-white focus:outline-none focus:border-[#004587]"
                  >
                    <option value="Planet First">Planet First — The Green Mandate</option>
                    <option value="Human First">Human First — Every Voice Matters</option>
                    <option value="Education First">Future Ready — The Learning Mandate</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="ch-title" className="block text-xs font-medium text-[#3F3F46]">
                  Our 2036 Vision &amp; Proposal Title
                </label>
                <input
                  id="ch-title"
                  type="text"
                  value={proposalTitle}
                  onChange={(e) => setProposalTitle(e.target.value)}
                  placeholder="One sentence on the 2036 future your council wants"
                  className="mt-1.5 w-full px-3.5 py-2.5 text-sm rounded-[2px] border border-black/15 focus:outline-none focus:border-[#004587]"
                />
              </div>

              <div>
                <label htmlFor="ch-summary" className="block text-xs font-medium text-[#3F3F46]">
                  Problem, Policy Solution, Measurement Indicators &amp; Partner Schools
                </label>
                <textarea
                  id="ch-summary"
                  rows={4}
                  value={proposalSummary}
                  onChange={(e) => setProposalSummary(e.target.value)}
                  className="mt-1.5 w-full px-3.5 py-2.5 text-sm rounded-[2px] border border-black/15 focus:outline-none focus:border-[#004587]"
                />
              </div>

              <p className="py-3 border-y border-black/8 text-xs text-[#52525B] leading-relaxed">
                <span className="font-medium text-[#004587]">Day 3 Showcase (5 min):</span> Problem
                (45s) · Evidence &amp; 2036 vision (60s) · Policy solution (90s) · Implementation
                (75s) · Education 2036 link (30s).
              </p>

              <button
                type="submit"
                className="px-6 py-3 rounded-[2px] bg-[#004587] text-white text-sm font-medium hover:bg-[#003366] transition-colors cursor-pointer"
              >
                Save One-Page Action Plan
              </button>
            </form>

            {/* Right: TCF 2036 Charter Milestones */}
            <div className="lg:col-span-5 lg:border-l lg:border-black/10 lg:pl-10 space-y-5">
              <div>
                <h2 className="text-2xl font-light tracking-[-0.02em] text-[#0A0A0A]">
                  School Action Continuum
                </h2>
                <p className="mt-2 text-xs text-[#52525B] leading-relaxed">
                  Track your council&apos;s TCF 2036 Impact Charter ratification, quarterly virtual
                  peer meets, and return showcase for Next TCF.
                </p>
              </div>

              <div className="divide-y divide-black/10 border-t border-black/10">
                {[
                  {
                    key: 'charterSigned' as const,
                    title: 'At TCF · Endorse TCF 2036 Impact Charter',
                    desc: 'Ratify Our Values, Vision, Commitments & Impact (presented 9 Feb 2027).',
                    checked: memberProfile.charterSigned,
                  },
                  {
                    key: 'milestone30Done' as const,
                    title: 'First 30 Days · Back at School Launch',
                    desc: 'Share one-page proposal with school leadership and launch priority action.',
                    checked: memberProfile.milestone30Done,
                  },
                  {
                    key: 'milestone90Done' as const,
                    title: '90 / 180 Days · Quarterly Virtual Meets',
                    desc: 'Review progress with 5 portfolio partner councils in 45-minute peer calls.',
                    checked: memberProfile.milestone90Done,
                  },
                  {
                    key: 'milestone180Done' as const,
                    title: 'Next TCF (1–3 Oct 2027) · Return Showcase',
                    desc: 'Present verified outcomes—data, stories, photos—for the next TCF Charter.',
                    checked: memberProfile.milestone180Done,
                  },
                ].map((m) => (
                  <label
                    key={m.key}
                    className="flex items-start gap-3.5 py-4 cursor-pointer group"
                  >
                    <input
                      type="checkbox"
                      checked={m.checked}
                      onChange={(e) => void updateMemberProfile({ [m.key]: e.target.checked })}
                      className="mt-1 w-4 h-4 accent-[#004587]"
                    />
                    <div>
                      <p className="text-sm font-medium text-[#0A0A0A] group-hover:text-[#004587] flex items-center gap-1.5 transition-colors">
                        <span>{m.title}</span>
                        {m.checked && <CheckCircle2 className="w-3.5 h-3.5 text-[#15803D]" />}
                      </p>
                      <p className="text-xs text-[#71717A] mt-1 leading-relaxed">{m.desc}</p>
                    </div>
                  </label>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: EMAIL NOTIFICATION INBOX */}
        {activeTab === 'inbox' && (
          <div className="mt-8 divide-y divide-black/10 border-b border-black/10">
            {myNotifications.length === 0 ? (
              <div className="py-16 text-center text-sm text-[#71717A]">
                No email notifications logged for your account yet.
              </div>
            ) : (
              myNotifications.map((n) => {
                const expanded = expandedNotifId === n.id;
                return (
                  <div key={n.id} className="py-6">
                    <button
                      type="button"
                      onClick={() => setExpandedNotifId(expanded ? null : n.id)}
                      className="w-full text-left flex flex-col sm:flex-row sm:items-center justify-between gap-2 cursor-pointer"
                    >
                      <div>
                        <p className="text-xs font-medium text-[#004587]">
                          {n.category} · {n.recipientGroup}
                        </p>
                        <h3 className="mt-1 text-base font-normal text-[#0A0A0A]">{n.subject}</h3>
                      </div>
                      <span className="text-xs text-[#71717A] tabular-nums shrink-0">
                        {new Date(n.createdAt).toLocaleString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </button>
                    {expanded && (
                      <div className="mt-4 p-5 bg-[#FAFAFA] border border-black/8 text-xs text-[#3F3F46] whitespace-pre-line leading-[1.75]">
                        <p className="text-[11px] text-[#71717A] mb-3 pb-2 border-b border-black/8">
                          To: {n.recipientEmail} · From: {n.sentBy} · Status: {n.status}
                        </p>
                        {n.body}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>
    </div>
  );
}
