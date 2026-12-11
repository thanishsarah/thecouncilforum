import React from 'react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { useForum } from '../context/ForumContext';
import { EVENT_META } from '../data/seedData';
import type { AppView, Speaker } from '../types/forum';

interface HomeViewProps {
  onNavigate: (view: AppView) => void;
  onOpenRegister: (
    tierId?: 'school-delegation' | 'student-delegate' | 'faculty-advisor' | 'observer-partner',
  ) => void;
  onSelectSpeaker: (speaker: Speaker) => void;
}

const HERO_PLATE_SRC = '/src/assets/images/tcf_hero_chamber_1796977535067.jpg';
const DIALOGUE_PLATE_SRC = '/src/assets/images/tcf_editorial_dialogue_1796977536600.jpg';
const PAVILION_PLATE_SRC = '/src/assets/images/tcf_campus_pavilion_1796977535921.jpg';

const PORTFOLIOS = [
  {
    index: '01',
    name: 'Planet First — The Green Mandate',
    domain: 'Environment Portfolio',
    question: 'Planet 2036: Can we rewrite the future?',
    focus: 'Sustainability · Systems thinking · Student agency',
    summary:
      'Design practical, measurable sustainability policies. Identify an environmental challenge on campus and use evidence to propose a realistic policy for planetary flourishing by 2036.',
  },
  {
    index: '02',
    name: 'Human First — Every Voice Matters',
    domain: 'Inclusion Portfolio',
    question: 'Inclusion 2036: Who is still being left behind?',
    focus: 'Learner diversity · Equity · Community wellbeing',
    summary:
      'Redesign participation, access, and belonging. Surface barriers to inclusion, listen across perspectives, and author school policies centered on physical and emotional wellbeing.',
  },
  {
    index: '03',
    name: 'Future Ready — The Learning Mandate',
    domain: 'Education & Skilling Portfolio',
    question: 'Education 2036: If students redesigned education, what would change?',
    focus: 'Equitable learning · Future-ready skills · Lifelong inquiry',
    summary:
      'Advance the IB vision of Flourishing Futures by reimagining how schools prepare young leaders to shape tomorrow rather than merely adapt to it.',
  },
];

const IMPACT_JOURNEY = [
  {
    step: '01',
    phase: '7–9 February 2027',
    title: 'At the Forum',
    desc: 'Every school completes its one-page Impact Document in Pair Engagement labs; all 20 student councils ratify the TCF 2036 Impact Charter.',
  },
  {
    step: '02',
    phase: 'First 30 Days',
    title: 'Back at School',
    desc: 'Councils present their Solution & Action Plan to school leadership, align institutional support, and launch one priority campus initiative.',
  },
  {
    step: '03',
    phase: '90 & 180 Days',
    title: 'Quarterly Virtual Meets',
    desc: 'Five school councils per portfolio convene virtually every quarter (45 min) to review verified progress, share peer advice, and calibrate targets.',
  },
  {
    step: '04',
    phase: '1–3 October 2027',
    title: 'Return Showcase',
    desc: 'Delegations return to the next TCF to present documented outcomes—data, stories, photographs, and replicable blueprints for the next Charter.',
  },
];

const CHARTER_QUESTIONS = [
  {
    num: '01',
    title: 'Our Values',
    question: 'What do we stand for?',
    detail: 'Shared principles guiding accountable young leaders.',
  },
  {
    num: '02',
    title: 'Our Vision',
    question: 'What future do we envision?',
    detail: 'A sustainable, inclusive, and future-ready school community by 2036.',
  },
  {
    num: '03',
    title: 'Our Commitments',
    question: 'What will we pledge to change?',
    detail: 'Actionable campus commitments across Environment, Inclusion, and Education.',
  },
  {
    num: '04',
    title: 'Our Impact',
    question: 'How will we measure progress?',
    detail: 'Named student owners, 30/90/180-day milestones, and measurable indicators.',
  },
];

export function HomeView({ onNavigate, onOpenRegister, onSelectSpeaker }: HomeViewProps) {
  const { speakers, announcements, sessions } = useForum();
  const featuredSpeakers = speakers.filter((s) => s.featured).slice(0, 4);
  const topAnnouncement = announcements[0];

  const dayCounts = {
    day1: sessions.filter((s) => s.day === 'Day 1').length,
    day2: sessions.filter((s) => s.day === 'Day 2').length,
    day3: sessions.filter((s) => s.day === 'Day 3').length,
  };

  return (
    <div className="bg-white text-[#0A0A0A]">
      {/* Whisper-quiet Live Notice Strip (CMS-driven) */}
      {topAnnouncement && (
        <div className="border-b border-black/8 bg-[#FAFAFA]">
          <div className="max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-10 py-2.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs">
            <div className="flex items-center gap-3 min-w-0">
              <span className="font-medium text-[#004587] shrink-0">Secretariat Notice</span>
              <span className="text-black/20 hidden sm:inline" aria-hidden="true">
                /
              </span>
              <p className="truncate text-[#52525B]">{topAnnouncement.title}</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('portal')}
              className="inline-flex items-center gap-1 text-[#0A0A0A] hover:text-[#004587] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            >
              Read in Member Portal
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Hero — Architectural Monograph Composition */}
      <section className="max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-10 pt-8 pb-14 lg:pt-12 lg:pb-16">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs sm:text-[13px] text-[#71717A]">
          <span className="text-[#004587] font-medium">{EVENT_META.edition}</span>
          <span aria-hidden="true">·</span>
          <span className="hidden sm:inline">National Conference of IB Schools Student Councils</span>
          <span className="hidden sm:inline" aria-hidden="true">
            ·
          </span>
          <span className="tabular-nums">{EVENT_META.dates}</span>
          <span aria-hidden="true">·</span>
          <span>MRIS IB, Faridabad</span>
        </div>

        <h1 className="mt-4 lg:mt-5 text-[clamp(2.15rem,4.35vw,3.85rem)] font-light tracking-[-0.035em] leading-[1.08] text-[#0A0A0A]">
          Council to Cabinet.
          <span className="block text-[#004587] font-normal mt-0.5">
            Governing Today. Shaping Tomorrow.
          </span>
        </h1>

        <div className="mt-8 lg:mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          <div className="lg:col-span-5 flex flex-col justify-between gap-7">
            <div>
              <p className="text-base sm:text-[17px] font-medium text-[#0A0A0A] leading-snug">
                Young Leaders Advancing Human and Planetary Flourishing.
              </p>
              <p className="mt-3 text-sm sm:text-[15px] text-[#52525B] leading-[1.72]">
                Inspired by the International Baccalaureate&apos;s{' '}
                <span className="text-[#0A0A0A] font-medium">
                  Flourishing Futures: Education for Human and Planetary Flourishing
                </span>{' '}
                initiative and hosted by Manav Rachna International School (MRIS) IB, Sector 14,
                Faridabad. Twenty invited IB World Schools convene to move student councils beyond
                representation into evidence-based policymaking.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-6">
                <button
                  type="button"
                  onClick={() => onOpenRegister('school-delegation')}
                  className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-[2px] bg-[#004587] text-white text-sm font-medium hover:bg-[#003366] transition-colors duration-200 cursor-pointer"
                >
                  <span>Register School — ₹10,000</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('programme')}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0A0A0A] border-b border-black/30 pb-1 hover:border-[#004587] hover:text-[#004587] transition-colors duration-200 cursor-pointer"
                >
                  <span>Explore 3-day schedule</span>
                </button>
              </div>
            </div>

            {/* Quiet Prospectus Links */}
            <div className="pt-5 border-t border-black/10">
              <p className="text-xs text-[#71717A] mb-2">Official Briefings (PDF)</p>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px]">
                <a
                  href={EVENT_META.conceptNotePdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-[#0A0A0A] hover:text-[#004587] transition-colors"
                >
                  <span>Concept Note</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-[#71717A]" />
                </a>
                <a
                  href={EVENT_META.invitationPdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[#52525B] hover:text-[#004587] transition-colors"
                >
                  <span>School Invitation 2026–27</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-[#71717A]" />
                </a>
                <a
                  href={EVENT_META.partnershipPdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[#52525B] hover:text-[#004587] transition-colors"
                >
                  <span>Partnership Deck</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-[#71717A]" />
                </a>
              </div>
            </div>
          </div>

          <figure className="lg:col-span-7 flex flex-col">
            <div className="relative w-full aspect-[16/10] lg:max-h-[385px] lg:h-full bg-[#F4F4F5] overflow-hidden">
              <img
                src={HERO_PLATE_SRC}
                alt="Minimalist architectural assembly hall prepared for The Council Forum"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <figcaption className="mt-2.5 flex items-center justify-between gap-4 text-xs text-[#71717A]">
              <span>01 — Plenary Assembly · Council to Cabinet</span>
              <span className="tabular-nums">20 IB World Schools · 100–120 Delegates</span>
            </figcaption>
          </figure>
        </div>
      </section>

      {/* Open Hairline Key Figures Strip */}
      <section className="border-y border-black/10 bg-white">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-10 py-10 lg:py-12">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10">
            <div>
              <p className="text-3xl sm:text-4xl lg:text-[2.65rem] font-light tracking-[-0.03em] text-[#0A0A0A] tabular-nums">
                20
              </p>
              <p className="mt-2 text-[13px] text-[#52525B] leading-relaxed">
                IB World Schools by invitation · 100–120 expected participants
              </p>
            </div>
            <div>
              <p className="text-3xl sm:text-4xl lg:text-[2.65rem] font-light tracking-[-0.03em] text-[#004587] tabular-nums">
                ₹10,000
              </p>
              <p className="mt-2 text-[13px] text-[#52525B] leading-relaxed">
                Per school delegation (4 Students + 1 Teacher Advisor)
              </p>
            </div>
            <div>
              <p className="text-3xl sm:text-4xl lg:text-[2.65rem] font-light tracking-[-0.03em] text-[#0A0A0A] tabular-nums">
                ₹2,500
              </p>
              <p className="mt-2 text-[13px] text-[#52525B] leading-relaxed">
                Additional participation (maximum 2 extra members per school)
              </p>
            </div>
            <div>
              <p className="text-3xl sm:text-4xl lg:text-[2.65rem] font-light tracking-[-0.03em] text-[#0A0A0A] tabular-nums">
                1–3 Oct
              </p>
              <p className="mt-2 text-[13px] text-[#52525B] leading-relaxed">
                Next TCF 2027 return showcase · 10 paired impact proposals
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Concept Note & Two Aims — Open Editorial Spread */}
      <section className="max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-10 py-20 lg:py-28">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          <div className="lg:col-span-5">
            <p className="text-xs font-medium text-[#004587]">01 / Concept Note</p>
            <h2 className="mt-4 text-3xl sm:text-[2.25rem] font-light tracking-[-0.025em] leading-[1.16] text-[#0A0A0A]">
              Leadership is taking responsibility for the world we create today.
            </h2>
            <p className="mt-5 text-[15px] text-[#52525B] leading-[1.75]">
              A student council represents a constituency, makes decisions, and answers for results.
              Those are the habits of good governance. TCF 2026–2027 equips delegates to understand
              their mandate, learn how policy is crafted, and turn student concerns into initiatives
              reaching past the school gate.
            </p>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-10 lg:pt-8">
            <div className="border-t border-black/15 pt-6">
              <p className="text-xs font-medium text-[#2FB4E9] tabular-nums">Aim 01</p>
              <h3 className="mt-3 text-xl font-normal tracking-[-0.015em] text-[#0A0A0A]">
                Make an Impact
              </h3>
              <p className="mt-3 text-sm text-[#52525B] leading-[1.75]">
                Every school leaves with one evidence-based initiative, a 30/90/180-day plan to
                deliver it, and measurable indicators to report verified results.
              </p>
            </div>
            <div className="border-t border-black/15 pt-6">
              <p className="text-xs font-medium text-[#2FB4E9] tabular-nums">Aim 02</p>
              <h3 className="mt-3 text-xl font-normal tracking-[-0.015em] text-[#0A0A0A]">
                Think &amp; Act as Global Citizens
              </h3>
              <p className="mt-3 text-sm text-[#52525B] leading-[1.75]">
                Delegates link campus governance to national priorities and the UN Sustainable
                Development Goals, learning to deliberate rigorously across perspectives.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Three Governance Portfolios — Hairline Swiss Index */}
      <section className="border-t border-black/10 bg-white">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-10 py-20 lg:py-28">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-7">
              <p className="text-xs font-medium text-[#004587]">02 / Governance Portfolios</p>
              <h2 className="mt-4 text-3xl sm:text-[2.4rem] font-light tracking-[-0.025em] leading-[1.15] text-[#0A0A0A]">
                Environment, Inclusion &amp; Education 2036
              </h2>
            </div>
            <p className="lg:col-span-5 text-sm text-[#52525B] leading-[1.75]">
              During Day 2 Pair Engagement Impact Labs (2 Schools · 1 Impact Proposal), delegations
              translate these three mandates into a one-page Solution &amp; Action Plan and a
              5-minute Day 3 showcase pitch.
            </p>
          </div>

          <div className="mt-12 border-t border-black/12 divide-y divide-black/10">
            {PORTFOLIOS.map((p) => (
              <div
                key={p.index}
                className="group py-9 lg:py-11 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start hover:bg-[#FAFAFA] transition-colors duration-200 px-2 -mx-2"
              >
                <div className="lg:col-span-4 flex items-baseline gap-5">
                  <span className="text-xs font-medium text-[#2FB4E9] tabular-nums shrink-0">
                    {p.index}
                  </span>
                  <div>
                    <h3 className="text-xl font-normal tracking-[-0.015em] text-[#0A0A0A]">
                      {p.name}
                    </h3>
                    <p className="mt-1.5 text-xs text-[#71717A]">{p.domain}</p>
                  </div>
                </div>

                <div className="lg:col-span-5">
                  <p className="text-base sm:text-lg font-normal text-[#004587] leading-snug">
                    &ldquo;{p.question}&rdquo;
                  </p>
                  <p className="mt-3 text-sm text-[#52525B] leading-[1.75]">{p.summary}</p>
                </div>

                <div className="lg:col-span-3 flex flex-col justify-between gap-5 lg:items-end">
                  <p className="text-xs text-[#71717A] lg:text-right leading-relaxed">{p.focus}</p>
                  <button
                    type="button"
                    onClick={() => onNavigate('programme')}
                    className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#0A0A0A] group-hover:text-[#004587] transition-colors cursor-pointer"
                  >
                    <span>View sessions</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Distinguished Speakers — Minimalist Hairline Gallery */}
      <section className="border-t border-black/10 bg-white">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-10 py-20 lg:py-28">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
            <div>
              <p className="text-xs font-medium text-[#004587]">03 / Distinguished Presence</p>
              <h2 className="mt-4 text-3xl sm:text-[2.4rem] font-light tracking-[-0.025em] leading-[1.15] text-[#0A0A0A]">
                Diplomats, Policymakers &amp; Global IB Leadership
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('speakers')}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0A0A0A] border-b border-black/30 pb-1 hover:border-[#004587] hover:text-[#004587] transition-colors cursor-pointer whitespace-nowrap self-start sm:self-auto"
            >
              <span>All {speakers.length} speakers</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="mt-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-12">
            {featuredSpeakers.map((spk, idx) => (
              <button
                key={spk.id}
                type="button"
                onClick={() => onSelectSpeaker(spk)}
                className="group text-left border-t border-black/15 hover:border-[#004587] pt-6 flex flex-col justify-between transition-colors duration-200 cursor-pointer"
              >
                <div>
                  <div className="flex items-center justify-between text-xs text-[#71717A] tabular-nums">
                    <span>{String(idx + 1).padStart(2, '0')}</span>
                    <span>{spk.day}</span>
                  </div>

                  <h3 className="mt-5 text-xl font-normal tracking-[-0.015em] text-[#0A0A0A] group-hover:text-[#004587] transition-colors leading-snug">
                    {spk.name}
                  </h3>
                  <p className="mt-2 text-[13px] font-medium text-[#3F3F46]">{spk.role}</p>
                  <p className="mt-0.5 text-xs text-[#71717A]">{spk.organization}</p>
                </div>

                <div className="mt-7 pt-4 border-t border-black/8">
                  <p className="text-xs font-medium text-[#004587] leading-relaxed line-clamp-2">
                    {spk.sessionTopic}
                  </p>
                  <span className="mt-3 inline-flex items-center gap-1 text-xs text-[#71717A] group-hover:text-[#0A0A0A] transition-colors">
                    Read dossier
                    <ArrowRight className="w-3 h-3" />
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Programme Arc & Editorial Interlude */}
      <section className="border-t border-black/10 bg-white">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-10 py-20 lg:py-28">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
            <figure className="lg:col-span-5">
              <div className="aspect-[4/3] w-full bg-[#F4F4F5] overflow-hidden">
                <img
                  src={DIALOGUE_PLATE_SRC}
                  alt="Minimalist policy roundtable with linen dossiers and morning light"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <figcaption className="mt-3 text-xs text-[#71717A]">
                02 — Policy Playbook &amp; Pair Engagement Impact Labs
              </figcaption>
            </figure>

            <div className="lg:col-span-7">
              <p className="text-xs font-medium text-[#004587]">04 / Three-Day Architecture</p>
              <h2 className="mt-4 text-3xl sm:text-[2.25rem] font-light tracking-[-0.025em] leading-[1.16] text-[#0A0A0A]">
                From Policy Playbook to Impact Trail
              </h2>

              <div className="mt-10 border-t border-black/12 divide-y divide-black/10">
                <div className="py-6">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#71717A] tabular-nums">
                    <span className="text-[#004587] font-medium">Day 1 · Sun 7 Feb 2027</span>
                    <span>10:00–21:30 · {dayCounts.day1} sessions</span>
                  </div>
                  <h3 className="mt-2 text-lg font-normal text-[#0A0A0A]">
                    The Foundation — Understanding Governance. Discovering Leadership.
                  </h3>
                  <p className="mt-1.5 text-sm text-[#52525B] leading-relaxed">
                    Conference Passport Check-in · The First Handshake · Policy Playbook (NITI
                    Aayog) · The First Assembly · Diplomacy Over Dialogue High Tea · Cultures
                    Connect.
                  </p>
                </div>

                <div className="py-6">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#71717A] tabular-nums">
                    <span className="text-[#004587] font-medium">Day 2 · Mon 8 Feb 2027</span>
                    <span>08:00–19:30 · {dayCounts.day2} sessions</span>
                  </div>
                  <h3 className="mt-2 text-lg font-normal text-[#0A0A0A]">
                    The Cabinet in Action — Deliberating Policies. Challenging Perspectives.
                  </h3>
                  <p className="mt-1.5 text-sm text-[#52525B] leading-relaxed">
                    TCF 2036 Impact Charter Workshop · Governance &amp; Sustainability Lens Keynote
                    · Planet First &amp; Human First Panels · Pair Engagement Impact Lab · Surajkund
                    Crafts Mela.
                  </p>
                </div>

                <div className="py-6">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#71717A] tabular-nums">
                    <span className="text-[#004587] font-medium">Day 3 · Tue 9 Feb 2027</span>
                    <span>08:45–13:30 · {dayCounts.day3} sessions</span>
                  </div>
                  <h3 className="mt-2 text-lg font-normal text-[#0A0A0A]">
                    From Policy to Impact — Turning Decisions into Action. Creating a Legacy.
                  </h3>
                  <p className="mt-1.5 text-sm text-[#52525B] leading-relaxed">
                    Flourishing Futures Keynote (Mr. Olli-Pekka Heinonen) · Cabinet Diaries &amp;
                    Charter Presentation · Education 2036 Panel · 10 Impact Showcase pitches · Final
                    Assembly.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onNavigate('programme')}
                className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-[#004587] hover:text-[#003366] transition-colors cursor-pointer"
              >
                <span>Open full timed schedule &amp; bookmark sessions</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Post-Forum Impact Continuum */}
          <div className="mt-24 pt-16 border-t border-black/10">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-[#004587]">05 / Impact Continuum</p>
                <h2 className="mt-3 text-2xl sm:text-3xl font-light tracking-[-0.02em] text-[#0A0A0A]">
                  From TCF to School Action (February → October 2027)
                </h2>
              </div>
              <p className="text-xs text-[#71717A]">
                Structured 30, 90, and 180-day accountability across 20 IB student councils
              </p>
            </div>

            <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {IMPACT_JOURNEY.map((item) => (
                <div key={item.step} className="border-t border-black/15 pt-5">
                  <div className="flex items-center justify-between text-xs tabular-nums">
                    <span className="font-medium text-[#2FB4E9]">{item.step}</span>
                    <span className="text-[#71717A]">{item.phase}</span>
                  </div>
                  <h3 className="mt-4 text-base font-medium text-[#0A0A0A]">{item.title}</h3>
                  <p className="mt-2.5 text-sm text-[#52525B] leading-[1.7]">{item.desc}</p>
                </div>
              ))}
            </div>

            <blockquote className="mt-16 pt-12 border-t border-black/8 max-w-3xl">
              <p className="text-xl sm:text-2xl font-light tracking-[-0.02em] text-[#0A0A0A] leading-relaxed">
                &ldquo;A Charter is not just a document we sign. It is a promise we make.&rdquo;
              </p>
              <footer className="mt-3 text-xs text-[#71717A]">
                Draft your one-page Solution &amp; Action Plan and track 30/90/180-day milestones
                inside the Member Portal.
              </footer>
            </blockquote>
          </div>
        </div>
      </section>

      {/* Monochrome Congress Blue Architectural Band — TCF 2036 Impact Charter */}
      <section className="bg-[#004587] text-white">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-10 py-20 lg:py-28">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <p className="text-xs font-medium text-[#2FB4E9]">
                One Page · Four Questions · Signed by All 20 Student Councils
              </p>
              <h2 className="mt-4 text-3xl sm:text-[2.4rem] font-light tracking-[-0.025em] leading-[1.15]">
                The TCF 2036 Impact Charter
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('portal')}
              className="inline-flex items-center gap-2 text-sm font-medium text-white border-b border-white/40 pb-1 hover:border-[#2FB4E9] hover:text-[#2FB4E9] transition-colors cursor-pointer whitespace-nowrap self-start md:self-auto"
            >
              <span>Open Charter Workspace</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="mt-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
            {CHARTER_QUESTIONS.map((q) => (
              <div key={q.num} className="border-t border-white/20 pt-6">
                <p className="text-xs font-medium text-[#2FB4E9] tabular-nums">
                  {q.num} · {q.title}
                </p>
                <p className="mt-3 text-lg font-normal text-white leading-snug">{q.question}</p>
                <p className="mt-2.5 text-sm text-white/75 leading-[1.7]">{q.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Closing Delegation Invitation with Pavilion Plate */}
      <section className="bg-white">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-10 py-20 lg:py-28">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            <figure className="lg:col-span-6">
              <div className="aspect-[16/10] w-full bg-[#F4F4F5] overflow-hidden">
                <img
                  src={PAVILION_PLATE_SRC}
                  alt="Modernist glass and limestone academic pavilion at dusk"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <figcaption className="mt-3 text-xs text-[#71717A]">
                03 — Manav Rachna International School IB · Sector 14, Faridabad
              </figcaption>
            </figure>

            <div className="lg:col-span-6">
              <p className="text-xs font-medium text-[#004587]">
                20 Schools by Invitation · Registration Open
              </p>
              <h2 className="mt-4 text-3xl sm:text-[2.4rem] font-light tracking-[-0.025em] leading-[1.14] text-[#0A0A0A]">
                Confirm your IB school delegation for February 2027.
              </h2>
              <p className="mt-5 text-[15px] text-[#52525B] leading-[1.75]">
                Register your core delegation (4 Students + 1 Teacher Advisor at ₹10,000 per school)
                or add up to two additional participants at ₹2,500 each, with instant digital
                credentials, integrated payment processing, and automated receipts.
              </p>
              <div className="mt-9 flex flex-wrap items-center gap-6">
                <button
                  type="button"
                  onClick={() => onOpenRegister('school-delegation')}
                  className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-[2px] bg-[#004587] text-white text-sm font-medium hover:bg-[#003366] transition-colors cursor-pointer"
                >
                  <span>Register &amp; Purchase Passes</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('partners')}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0A0A0A] border-b border-black/30 pb-1 hover:border-[#004587] hover:text-[#004587] transition-colors cursor-pointer"
                >
                  <span>Explore Partnerships</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
