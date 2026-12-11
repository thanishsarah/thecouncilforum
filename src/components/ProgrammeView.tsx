import React, { useMemo, useState } from 'react';
import { Bookmark, BookmarkCheck, Search } from 'lucide-react';
import { useForum } from '../context/ForumContext';
import type { ScheduleDay, SessionPortfolio } from '../types/forum';
import { filterScheduleSessions } from '../utils/schedule';

const DAYS: { id: ScheduleDay | 'All'; label: string; sub: string }[] = [
  { id: 'All', label: 'All Days', sub: '7–9 Feb 2027' },
  { id: 'Day 1', label: 'Day 01 · Feb 7', sub: 'The Foundation' },
  { id: 'Day 2', label: 'Day 02 · Feb 8', sub: 'Cabinet in Action' },
  { id: 'Day 3', label: 'Day 03 · Feb 9', sub: 'Policy to Impact' },
];

const PORTFOLIO_FILTERS: (SessionPortfolio | 'All')[] = [
  'All',
  'All Delegates',
  'Planet First',
  'Human First',
  'Education First',
  'Culture & Assembly',
];

export function ProgrammeView({ onOpenRegister }: { onOpenRegister: () => void }) {
  const { sessions, memberProfile, toggleSavedSession } = useForum();
  const [selectedDay, setSelectedDay] = useState<ScheduleDay | 'All'>('Day 1');
  const [selectedPortfolio, setSelectedPortfolio] = useState<SessionPortfolio | 'All'>('All');
  const [query, setQuery] = useState('');

  const filtered = useMemo(
    () =>
      filterScheduleSessions(sessions, {
        day: selectedDay,
        portfolio: selectedPortfolio,
        query,
      }),
    [sessions, selectedDay, selectedPortfolio, query],
  );

  return (
    <div className="bg-white">
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-10 py-14 lg:py-20">
        {/* Minimal Editorial Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 pb-10 border-b border-black/10">
          <div>
            <p className="text-xs font-medium text-[#004587]">
              7–9 February 2027 · MRIS IB, Sector 14, Faridabad
            </p>
            <h1 className="mt-4 text-4xl sm:text-5xl font-light tracking-[-0.03em] leading-[1.08] text-[#0A0A0A]">
              Programme Schedule
            </h1>
            <p className="mt-4 text-[15px] text-[#52525B] max-w-2xl leading-[1.75]">
              Filter sessions by day or governance portfolio, and bookmark workshops or panels to
              sync directly with your personal agenda in the Member Portal.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenRegister}
            className="px-6 py-3 rounded-[2px] bg-[#004587] text-white text-sm font-medium hover:bg-[#003366] transition-colors self-start lg:self-auto whitespace-nowrap cursor-pointer"
          >
            Reserve Delegation Seats
          </button>
        </div>

        {/* Sleek Architectural Day Tabs */}
        <div className="grid grid-cols-2 lg:grid-cols-4 border-b border-black/10">
          {DAYS.map((d) => {
            const active = selectedDay === d.id;
            return (
              <button
                key={d.id}
                type="button"
                onClick={() => setSelectedDay(d.id)}
                className={`relative text-left py-5 pr-4 transition-colors cursor-pointer ${
                  active ? 'text-[#004587]' : 'text-[#71717A] hover:text-[#0A0A0A]'
                }`}
              >
                <p className={`text-sm tabular-nums ${active ? 'font-medium' : 'font-normal'}`}>
                  {d.label}
                </p>
                <p className="mt-0.5 text-xs text-[#71717A]">{d.sub}</p>
                {active && <span className="absolute left-0 right-4 bottom-0 h-[1.5px] bg-[#004587]" />}
              </button>
            );
          })}
        </div>

        {/* Portfolio Filter & Search */}
        <div className="mt-8 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            {PORTFOLIO_FILTERS.map((pf) => {
              const active = selectedPortfolio === pf;
              return (
                <button
                  key={pf}
                  type="button"
                  onClick={() => setSelectedPortfolio(pf)}
                  className={`pb-1 text-[13px] transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'text-[#004587] font-medium border-b border-[#004587]'
                      : 'text-[#71717A] hover:text-[#0A0A0A]'
                  }`}
                >
                  {pf}
                </button>
              );
            })}
          </div>

          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-[#71717A] absolute left-0 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search session, speaker, venue..."
              aria-label="Search programme schedule"
              className="w-full pl-7 pr-2 py-2 text-sm border-b border-black/15 bg-transparent text-[#0A0A0A] placeholder:text-[#A1A1AA] focus:outline-none focus:border-[#004587]"
            />
          </div>
        </div>

        {/* Open Hairline Timetable */}
        <div className="mt-10 border-t border-black/12 divide-y divide-black/10">
          {filtered.length === 0 ? (
            <div className="py-20 text-center">
              <p className="text-lg font-light text-[#0A0A0A]">No sessions match your filters</p>
              <p className="mt-2 text-sm text-[#71717A]">
                Try switching days or clearing your search query.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedDay('All');
                  setSelectedPortfolio('All');
                  setQuery('');
                }}
                className="mt-5 px-5 py-2.5 rounded-[2px] border border-black/20 text-xs font-medium text-[#0A0A0A] hover:border-[#004587] hover:text-[#004587] cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            filtered.map((session) => {
              const isSaved = memberProfile.savedSessionIds.includes(session.id);
              return (
                <article
                  key={session.id}
                  className="py-7 grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 items-start hover:bg-[#FAFAFA] transition-colors px-2 -mx-2"
                >
                  <div className="lg:col-span-3">
                    <p className="text-sm font-medium text-[#0A0A0A] tabular-nums">
                      {session.startTime} – {session.endTime}
                    </p>
                    <p className="mt-1 text-xs text-[#004587]">{session.dateLabel}</p>
                    <p className="mt-2 text-xs text-[#71717A]">
                      {session.portfolio} · {session.format}
                    </p>
                  </div>

                  <div className="lg:col-span-6">
                    <h2 className="text-lg sm:text-xl font-normal tracking-[-0.015em] text-[#0A0A0A]">
                      {session.title}
                    </h2>
                    <p className="mt-2 text-sm text-[#52525B] leading-[1.7]">{session.description}</p>
                    <p className="mt-3 text-xs text-[#71717A] tabular-nums">
                      <span>{session.venue}</span>
                      {session.speakerName && (
                        <>
                          <span className="mx-2" aria-hidden="true">
                            ·
                          </span>
                          <span className="text-[#0A0A0A] font-medium">{session.speakerName}</span>
                        </>
                      )}
                      <span className="mx-2" aria-hidden="true">
                        ·
                      </span>
                      <span>{session.capacity} seats</span>
                    </p>
                  </div>

                  <div className="lg:col-span-3 flex lg:justify-end">
                    <button
                      type="button"
                      onClick={() => void toggleSavedSession(session.id)}
                      className={`inline-flex items-center gap-2 px-4 py-2 rounded-[2px] text-xs font-medium border transition-colors whitespace-nowrap cursor-pointer ${
                        isSaved
                          ? 'bg-[#004587] border-[#004587] text-white'
                          : 'bg-white border-black/15 text-[#0A0A0A] hover:border-[#004587] hover:text-[#004587]'
                      }`}
                    >
                      {isSaved ? (
                        <>
                          <BookmarkCheck className="w-3.5 h-3.5" />
                          <span>Saved</span>
                        </>
                      ) : (
                        <>
                          <Bookmark className="w-3.5 h-3.5" />
                          <span>Save to Agenda</span>
                        </>
                      )}
                    </button>
                  </div>
                </article>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
