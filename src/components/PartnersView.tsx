import React, { useState } from 'react';
import { ArrowUpRight, CheckCircle2 } from 'lucide-react';
import { useForum } from '../context/ForumContext';
import { EVENT_META, PARTNERSHIP_TIERS_MATRIX } from '../data/seedData';

export function PartnersView() {
  const { partners } = useForum();
  const [orgName, setOrgName] = useState('');
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [tier, setTier] = useState(PARTNERSHIP_TIERS_MATRIX[0].tier);
  const [notes, setNotes] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (orgName.trim().length < 2 || contactName.trim().length < 2) {
      setError('Please enter your organization and primary contact name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail.trim())) {
      setError('Please enter a valid work email address.');
      return;
    }
    setError(null);
    setSubmitted(true);
  };

  return (
    <div className="bg-white">
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-10 py-14 lg:py-20 space-y-20">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 pb-10 border-b border-black/10">
          <div>
            <p className="text-xs font-medium text-[#004587]">Institutional Alliances · TCF 2027</p>
            <h1 className="mt-4 text-4xl sm:text-5xl font-light tracking-[-0.03em] leading-[1.08] text-[#0A0A0A]">
              Partner with the Next Generation of Civic Leaders
            </h1>
            <p className="mt-4 text-[15px] text-[#52525B] max-w-2xl leading-[1.75]">
              Support 20 invited IB World Schools, 100–120 delegates, and 10 paired school impact
              proposals across Planet First, Human First, and Future Ready.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-5 shrink-0">
            <a
              href={EVENT_META.partnershipPdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-[2px] bg-[#004587] text-white text-sm font-medium hover:bg-[#003366] transition-colors whitespace-nowrap"
            >
              <span>Partnership Deck (PDF)</span>
              <ArrowUpRight className="w-4 h-4" />
            </a>
            <a
              href={EVENT_META.conceptNotePdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0A0A0A] border-b border-black/30 pb-1 hover:border-[#004587] hover:text-[#004587] whitespace-nowrap"
            >
              <span>Concept Note (PDF)</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        {/* Confirmed Institutional Partners */}
        <section>
          <div className="flex items-end justify-between gap-4">
            <h2 className="text-2xl sm:text-3xl font-light tracking-[-0.02em] text-[#0A0A0A]">
              Host &amp; Confirmed 2027 Partners
            </h2>
            <span className="text-xs text-[#71717A] tabular-nums">{partners.length} institutions</span>
          </div>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-12">
            {partners.map((partner) => (
              <div
                key={partner.id}
                className="border-t border-black/15 pt-6 flex flex-col justify-between"
              >
                <div>
                  <p className="text-xs font-medium text-[#004587]">
                    {partner.tier}
                    {partner.portfolioAlignment ? ` · ${partner.portfolioAlignment}` : ''}
                  </p>
                  <h3 className="mt-3 text-xl font-normal text-[#0A0A0A]">{partner.name}</h3>
                  <p className="mt-2.5 text-sm text-[#52525B] leading-[1.7]">{partner.summary}</p>
                </div>
                {partner.website && (
                  <a
                    href={partner.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-5 inline-flex items-center gap-1 text-xs font-medium text-[#0A0A0A] hover:text-[#004587]"
                  >
                    <span>Visit Partner Website</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* Six Partnership Tiers — Clean Architectural Table */}
        <section>
          <h2 className="text-2xl sm:text-3xl font-light tracking-[-0.02em] text-[#0A0A0A]">
            Six Partnership Opportunities for TCF 2027
          </h2>
          <div className="mt-8 border-t border-black/15 overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-black/10 text-xs text-[#71717A]">
                  <th className="py-4 pr-6 font-medium">Partnership Tier</th>
                  <th className="py-4 px-6 font-medium">Strategic Focus</th>
                  <th className="py-4 pl-6 font-medium">Deliverables &amp; Recognition</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/8 text-sm">
                {PARTNERSHIP_TIERS_MATRIX.map((row) => (
                  <tr key={row.tier} className="hover:bg-[#FAFAFA] transition-colors">
                    <td className="py-5 pr-6 font-medium text-[#004587] whitespace-nowrap align-top">
                      {row.tier}
                    </td>
                    <td className="py-5 px-6 text-[#0A0A0A] font-normal align-top">{row.focus}</td>
                    <td className="py-5 pl-6 text-[#52525B] leading-[1.7] align-top">
                      {row.benefits}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Secretariat Desk Inquiry */}
        <section className="pt-12 border-t border-black/10 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-5">
            <p className="text-xs font-medium text-[#004587]">Direct Secretariat Desk</p>
            <h2 className="mt-3 text-2xl sm:text-3xl font-light tracking-[-0.02em] text-[#0A0A0A]">
              Request a Custom Partnership Prospectus
            </h2>
            <p className="mt-4 text-sm text-[#52525B] leading-[1.75]">
              Whether underwriting student delegation scholarships or co-hosting an Impact Lab, our
              MRIS IB organizing committee prepares tailored institutional alignment briefs within
              48 hours.
            </p>
            <div className="mt-8 pt-6 border-t border-black/8 text-sm text-[#52525B] space-y-2">
              <p>
                <span className="text-[#0A0A0A] font-medium">Secretariat:</span>{' '}
                {EVENT_META.contactEmail}
              </p>
              <p>
                <span className="text-[#0A0A0A] font-medium">Host Campus:</span> {EVENT_META.venue}
              </p>
            </div>
          </div>

          <div className="lg:col-span-7 border border-black/10 p-7 sm:p-10">
            {submitted ? (
              <div className="py-8 text-center">
                <CheckCircle2 className="w-8 h-8 text-[#004587] mx-auto" />
                <h3 className="mt-4 text-xl font-normal text-[#0A0A0A]">
                  Partnership Inquiry Received
                </h3>
                <p className="mt-2.5 text-sm text-[#52525B] max-w-md mx-auto leading-relaxed">
                  Thank you, {contactName}. The TCF 2027 Secretariat has logged your interest in the{' '}
                  <span className="font-medium text-[#0A0A0A]">{tier}</span> tier for {orgName} and
                  will respond to {contactEmail}.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setOrgName('');
                    setContactName('');
                    setContactEmail('');
                    setNotes('');
                  }}
                  className="mt-6 px-5 py-2.5 rounded-[2px] border border-black/20 text-xs font-medium text-[#0A0A0A] hover:border-[#004587] hover:text-[#004587] cursor-pointer"
                >
                  Submit Another Inquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                {error && (
                  <p className="text-sm text-[#B91C1C] bg-[#FEF2F2] border border-[#FECACA] px-4 py-2.5">
                    {error}
                  </p>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="partner-org" className="block text-xs font-medium text-[#3F3F46]">
                      Organization Name
                    </label>
                    <input
                      id="partner-org"
                      type="text"
                      required
                      value={orgName}
                      onChange={(e) => setOrgName(e.target.value)}
                      placeholder="e.g. Horizon Sustainability Foundation"
                      className="mt-2 w-full px-3.5 py-2.5 text-sm rounded-[2px] border border-black/15 focus:outline-none focus:border-[#004587]"
                    />
                  </div>
                  <div>
                    <label htmlFor="partner-contact" className="block text-xs font-medium text-[#3F3F46]">
                      Primary Contact Name
                    </label>
                    <input
                      id="partner-contact"
                      type="text"
                      required
                      value={contactName}
                      onChange={(e) => setContactName(e.target.value)}
                      placeholder="Full name"
                      className="mt-2 w-full px-3.5 py-2.5 text-sm rounded-[2px] border border-black/15 focus:outline-none focus:border-[#004587]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="partner-email" className="block text-xs font-medium text-[#3F3F46]">
                      Work Email
                    </label>
                    <input
                      id="partner-email"
                      type="email"
                      required
                      value={contactEmail}
                      onChange={(e) => setContactEmail(e.target.value)}
                      placeholder="name@organization.org"
                      className="mt-2 w-full px-3.5 py-2.5 text-sm rounded-[2px] border border-black/15 focus:outline-none focus:border-[#004587]"
                    />
                  </div>
                  <div>
                    <label htmlFor="partner-tier" className="block text-xs font-medium text-[#3F3F46]">
                      Preferred Tier
                    </label>
                    <select
                      id="partner-tier"
                      value={tier}
                      onChange={(e) => setTier(e.target.value)}
                      className="mt-2 w-full px-3.5 py-2.5 text-sm rounded-[2px] border border-black/15 bg-white focus:outline-none focus:border-[#004587]"
                    >
                      {PARTNERSHIP_TIERS_MATRIX.map((t) => (
                        <option key={t.tier} value={t.tier}>
                          {t.tier}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="partner-notes" className="block text-xs font-medium text-[#3F3F46]">
                    Portfolio Focus or Objectives (Optional)
                  </label>
                  <textarea
                    id="partner-notes"
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Share preferred portfolio alignment or scholarship goals..."
                    className="mt-2 w-full px-3.5 py-2.5 text-sm rounded-[2px] border border-black/15 focus:outline-none focus:border-[#004587]"
                  />
                </div>

                <button
                  type="submit"
                  className="px-7 py-3 rounded-[2px] bg-[#004587] text-white text-sm font-medium hover:bg-[#003366] transition-colors cursor-pointer"
                >
                  Submit Inquiry
                </button>
              </form>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
