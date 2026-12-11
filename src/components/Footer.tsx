import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { EVENT_META } from '../data/seedData';
import type { AppView } from '../types/forum';

export function Footer({ onNavigate }: { onNavigate: (view: AppView) => void }) {
  const go = (view: AppView) => {
    onNavigate(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-white border-t border-black/10">
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-10 py-16 lg:py-20">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-black/8">
          <div className="md:col-span-5">
            <img
              src={EVENT_META.logoUrl}
              alt="The Council Forum"
              className="h-12 w-auto object-contain"
            />
            <p className="mt-5 text-sm text-[#52525B] leading-[1.75] max-w-md">
              {EVENT_META.tagline} {EVENT_META.subTagline}. Hosted by {EVENT_META.venue}.
            </p>
            <p className="mt-4 text-xs text-[#71717A] tabular-nums">
              {EVENT_META.dates} · Next TCF: {EVENT_META.nextEditionDates}
            </p>
          </div>

          <div className="md:col-span-3 space-y-3 text-sm">
            <p className="text-xs font-medium text-[#0A0A0A]">Navigation</p>
            <div className="flex flex-col items-start gap-2.5 text-[13px]">
              <button
                type="button"
                onClick={() => go('programme')}
                className="text-[#52525B] hover:text-[#004587] transition-colors cursor-pointer"
              >
                3-Day Programme
              </button>
              <button
                type="button"
                onClick={() => go('speakers')}
                className="text-[#52525B] hover:text-[#004587] transition-colors cursor-pointer"
              >
                2026–27 Speakers
              </button>
              <button
                type="button"
                onClick={() => go('partners')}
                className="text-[#52525B] hover:text-[#004587] transition-colors cursor-pointer"
              >
                Partnerships
              </button>
              <button
                type="button"
                onClick={() => go('portal')}
                className="text-[#52525B] hover:text-[#004587] transition-colors cursor-pointer"
              >
                Member Portal
              </button>
              <button
                type="button"
                onClick={() => go('admin')}
                className="text-[#52525B] hover:text-[#004587] transition-colors cursor-pointer"
              >
                Admin Console
              </button>
            </div>
          </div>

          <div className="md:col-span-4 space-y-3 text-sm">
            <p className="text-xs font-medium text-[#0A0A0A]">Documents &amp; Secretariat</p>
            <div className="flex flex-col items-start gap-2.5 text-[13px]">
              <a
                href={EVENT_META.conceptNotePdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[#004587] hover:text-[#003366]"
              >
                <span>Concept Note &amp; Programme (PDF)</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
              <a
                href={EVENT_META.invitationPdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[#52525B] hover:text-[#004587]"
              >
                <span>School Invitation 2026–27 (PDF)</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
              <a
                href={EVENT_META.partnershipPdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[#52525B] hover:text-[#004587]"
              >
                <span>Partnership Deck (PDF)</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
              <a
                href={EVENT_META.brandGuidelinesPdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[#52525B] hover:text-[#004587]"
              >
                <span>Logo &amp; Brand Guidelines (PDF)</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
              <p className="text-[#0A0A0A] pt-2 font-medium">{EVENT_META.contactEmail}</p>
              <p className="text-[#71717A] text-xs">{EVENT_META.venue}</p>
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#71717A]">
          <p>© 2026–2027 The Council Forum · Hosted by MRIS IB, Sector 14, Faridabad.</p>
          <p className="text-[#0A0A0A] font-medium">{EVENT_META.domain}</p>
        </div>
      </div>
    </footer>
  );
}
