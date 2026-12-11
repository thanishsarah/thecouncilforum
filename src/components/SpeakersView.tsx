import React, { useMemo, useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import { useForum } from '../context/ForumContext';
import type { Speaker, SpeakerPortfolio } from '../types/forum';

const TRACKS: (SpeakerPortfolio | 'All')[] = [
  'All',
  'Keynote',
  'Governance',
  'Planet First',
  'Human First',
  'Education First',
];

export function SpeakersView({
  selectedSpeaker,
  onSelectSpeaker,
}: {
  selectedSpeaker: Speaker | null;
  onSelectSpeaker: (speaker: Speaker | null) => void;
}) {
  const { speakers } = useForum();
  const [track, setTrack] = useState<SpeakerPortfolio | 'All'>('All');
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return speakers.filter((s) => {
      if (track !== 'All' && s.portfolio !== track) return false;
      if (q) {
        return `${s.name} ${s.role} ${s.organization} ${s.sessionTopic} ${s.bio}`
          .toLowerCase()
          .includes(q);
      }
      return true;
    });
  }, [speakers, track, search]);

  return (
    <div className="bg-white">
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-10 py-14 lg:py-20">
        <div className="pb-10 border-b border-black/10">
          <p className="text-xs font-medium text-[#004587]">
            2027 Forum Faculty · Diplomats, Policymakers &amp; Global IB Leadership
          </p>
          <h1 className="mt-4 text-4xl sm:text-5xl font-light tracking-[-0.03em] leading-[1.08] text-[#0A0A0A]">
            Speakers &amp; Panelists
          </h1>
          <p className="mt-4 text-[15px] text-[#52525B] max-w-2xl leading-[1.75]">
            Confirmed leadership, keynote faculty, and portfolio facilitators for The Council Forum
            2026–2027. Select any profile to read their full dossier and scheduled address.
          </p>
        </div>

        {/* Minimal Track Filter & Search */}
        <div className="mt-8 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            {TRACKS.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTrack(t)}
                className={`pb-1 text-[13px] transition-colors cursor-pointer whitespace-nowrap ${
                  track === t
                    ? 'text-[#004587] font-medium border-b border-[#004587]'
                    : 'text-[#71717A] hover:text-[#0A0A0A]'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-[#71717A] absolute left-0 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search speaker or topic..."
              aria-label="Search speakers"
              className="w-full pl-7 pr-2 py-2 text-sm border-b border-black/15 bg-transparent text-[#0A0A0A] placeholder:text-[#A1A1AA] focus:outline-none focus:border-[#004587]"
            />
          </div>
        </div>

        {/* Open Architectural Speaker Gallery */}
        <div className="mt-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-14">
          {filtered.map((spk, idx) => (
            <article
              key={spk.id}
              className="border-t border-black/15 pt-6 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between text-xs text-[#71717A] tabular-nums">
                  <span className="text-[#004587] font-medium">
                    {String(idx + 1).padStart(2, '0')} · {spk.portfolio}
                  </span>
                  <span>{spk.day}</span>
                </div>

                <h2 className="mt-5 text-2xl font-light tracking-[-0.02em] text-[#0A0A0A] leading-snug">
                  {spk.name}
                </h2>
                <p className="mt-2 text-sm font-medium text-[#3F3F46]">{spk.role}</p>
                <p className="text-xs text-[#71717A] mt-0.5">{spk.organization}</p>

                <p className="mt-4 text-sm text-[#52525B] leading-[1.7] line-clamp-3">{spk.bio}</p>
              </div>

              <div className="mt-7 pt-4 border-t border-black/8 flex items-end justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-[11px] text-[#71717A]">Forum Address</p>
                  <p className="mt-0.5 text-xs font-medium text-[#004587] truncate">
                    {spk.sessionTopic}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectSpeaker(spk)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#0A0A0A] hover:text-[#004587] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Full Profile</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </article>
          ))}
        </div>

        {/* Minimal Speaker Dossier Modal */}
        {selectedSpeaker && (
          <div
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="speaker-modal-title"
          >
            <div className="bg-white border border-black/12 rounded-[2px] max-w-xl w-full p-8 sm:p-10 relative max-h-[90vh] overflow-y-auto">
              <button
                type="button"
                onClick={() => onSelectSpeaker(null)}
                aria-label="Close speaker profile"
                className="absolute top-6 right-6 p-2 text-[#71717A] hover:text-[#0A0A0A] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <p className="text-xs font-medium text-[#004587]">
                {selectedSpeaker.portfolio} · {selectedSpeaker.day}
              </p>
              <h2
                id="speaker-modal-title"
                className="mt-3 text-3xl font-light tracking-[-0.025em] text-[#0A0A0A]"
              >
                {selectedSpeaker.name}
              </h2>
              <p className="mt-2 text-sm text-[#52525B]">
                {selectedSpeaker.role} — {selectedSpeaker.organization}
              </p>

              {selectedSpeaker.statusNote && (
                <p className="mt-4 text-xs text-[#71717A] border-y border-black/8 py-2.5">
                  {selectedSpeaker.statusNote}
                </p>
              )}

              <div className="mt-6">
                <h3 className="text-xs font-medium text-[#71717A]">Biography</h3>
                <p className="mt-2.5 text-sm text-[#3F3F46] leading-[1.8]">
                  {selectedSpeaker.bio}
                </p>
              </div>

              <div className="mt-7 pt-6 border-t border-black/10">
                <p className="text-xs font-medium text-[#004587]">Scheduled Forum Address</p>
                <p className="mt-1.5 text-base font-medium text-[#0A0A0A]">
                  {selectedSpeaker.sessionTopic}
                </p>
                <p className="mt-1 text-xs text-[#71717A]">
                  {selectedSpeaker.day} · Manav Rachna International School IB, Sector 14, Faridabad
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
