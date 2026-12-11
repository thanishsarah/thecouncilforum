import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  AreaChart,
  Area,
} from 'recharts';
import {
  CheckCircle2,
  CloudUpload,
  Download,
  LogIn,
  Plus,
  Search,
  Send,
  Trash2,
} from 'lucide-react';
import { useForum } from '../context/ForumContext';
import type {
  AnnouncementAudience,
  AnnouncementPriority,
  PartnerTier,
  PaymentStatus,
  ScheduleDay,
  SessionFormat,
  SessionPortfolio,
  SpeakerDay,
  SpeakerPortfolio,
} from '../types/forum';
import { computeForumAnalytics } from '../utils/analytics';
import { buildAttendeesCsv } from '../utils/schedule';
import { formatInr } from '../utils/ticketing';

type AdminTab = 'analytics' | 'attendees' | 'cms' | 'notifications';
type CmsSubTab = 'speakers' | 'sessions' | 'announcements' | 'partners';

export function AdminDashboardView() {
  const {
    user,
    isAdmin,
    cloudSynced,
    loginWithGoogle,
    seedCloudCatalog,
    speakers,
    sessions,
    announcements,
    partners,
    registrations,
    notifications,
    saveSpeaker,
    deleteSpeaker,
    saveSession,
    deleteSession,
    saveAnnouncement,
    deleteAnnouncement,
    savePartner,
    deletePartner,
    toggleAttendeeCheckIn,
    updateRegistrationPaymentStatus,
    resendConfirmationEmail,
    sendBroadcastEmail,
  } = useForum();

  const [tab, setTab] = useState<AdminTab>('analytics');
  const [cmsTab, setCmsTab] = useState<CmsSubTab>('speakers');
  const [toast, setToast] = useState<string | null>(null);

  // Attendee search & filters
  const [attSearch, setAttSearch] = useState('');
  const [attStatusFilter, setAttStatusFilter] = useState<'All' | PaymentStatus | 'CheckedIn'>('All');

  // CMS forms
  const [spkName, setSpkName] = useState('');
  const [spkRole, setSpkRole] = useState('');
  const [spkOrg, setSpkOrg] = useState('');
  const [spkPortfolio, setSpkPortfolio] = useState<SpeakerPortfolio>('Keynote');
  const [spkDay, setSpkDay] = useState<SpeakerDay>('Day 1 · Feb 7');
  const [spkTopic, setSpkTopic] = useState('');
  const [spkBio, setSpkBio] = useState('');

  const [sesDay, setSesDay] = useState<ScheduleDay>('Day 1');
  const [sesStart, setSesStart] = useState('10:00');
  const [sesEnd, setSesEnd] = useState('11:00');
  const [sesTitle, setSesTitle] = useState('');
  const [sesVenue, setSesVenue] = useState('Grand Auditorium');
  const [sesPortfolio, setSesPortfolio] = useState<SessionPortfolio>('All Delegates');
  const [sesFormat, setSesFormat] = useState<SessionFormat>('Panel');
  const [sesDesc, setSesDesc] = useState('');

  const [annTitle, setAnnTitle] = useState('');
  const [annAudience, setAnnAudience] = useState<AnnouncementAudience>('All Delegates');
  const [annPriority, setAnnPriority] = useState<AnnouncementPriority>('Important');
  const [annBody, setAnnBody] = useState('');

  const [prtName, setPrtName] = useState('');
  const [prtTier, setPrtTier] = useState<PartnerTier>('Impact Lab Partner');
  const [prtSummary, setPrtSummary] = useState('');

  // Broadcast email composer
  const [bcGroup, setBcGroup] = useState('All Delegates');
  const [bcCategory, setBcCategory] = useState<'Broadcast Announcement' | 'Schedule Update'>(
    'Broadcast Announcement',
  );
  const [bcSubject, setBcSubject] = useState('');
  const [bcBody, setBcBody] = useState('');
  const [selectedNotifId, setSelectedNotifId] = useState<string | null>(null);

  const analytics = useMemo(() => computeForumAnalytics(registrations), [registrations]);

  const filteredRegistrations = useMemo(() => {
    const q = attSearch.trim().toLowerCase();
    return registrations.filter((r) => {
      if (attStatusFilter === 'CheckedIn' && !r.checkedIn) return false;
      if (
        attStatusFilter !== 'All' &&
        attStatusFilter !== 'CheckedIn' &&
        r.paymentStatus !== attStatusFilter
      ) {
        return false;
      }
      if (q) {
        return `${r.attendeeName} ${r.email} ${r.schoolName} ${r.ticketCode} ${r.city} ${r.portfolio}`
          .toLowerCase()
          .includes(q);
      }
      return true;
    });
  }, [registrations, attSearch, attStatusFilter]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  const handleExportCsv = () => {
    const csv = buildAttendeesCsv(filteredRegistrations);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tcf-2027-attendees-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Exported ${filteredRegistrations.length} attendee records to CSV.`);
  };

  const handleAddSpeaker = async (e: React.FormEvent) => {
    e.preventDefault();
    if (spkName.trim().length < 2 || spkBio.trim().length < 10) return;
    const parts = spkName.trim().split(/\s+/);
    const initials = parts
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() ?? '')
      .join('');
    await saveSpeaker({
      name: spkName.trim(),
      role: spkRole.trim() || 'Guest Speaker',
      organization: spkOrg.trim() || 'The Council Forum 2027',
      portfolio: spkPortfolio,
      day: spkDay,
      bio: spkBio.trim(),
      sessionTopic: spkTopic.trim() || 'Plenary Address',
      statusNote: 'Confirmed 2027 Speaker',
      initials: initials || 'SP',
      accentTone: 'cerulean',
      featured: true,
      order: speakers.length + 1,
    });
    setSpkName('');
    setSpkRole('');
    setSpkOrg('');
    setSpkTopic('');
    setSpkBio('');
    showToast('Speaker profile published live to the public directory.');
  };

  const handleAddSession = async (e: React.FormEvent) => {
    e.preventDefault();
    if (sesTitle.trim().length < 3 || sesDesc.trim().length < 10) return;
    const dateMap: Record<ScheduleDay, string> = {
      'Day 1': 'Sun · 7 Feb 2027',
      'Day 2': 'Mon · 8 Feb 2027',
      'Day 3': 'Tue · 9 Feb 2027',
    };
    await saveSession({
      day: sesDay,
      dateLabel: dateMap[sesDay],
      startTime: sesStart,
      endTime: sesEnd,
      title: sesTitle.trim(),
      description: sesDesc.trim(),
      portfolio: sesPortfolio,
      format: sesFormat,
      venue: sesVenue.trim() || 'Main Auditorium',
      capacity: 150,
      order: sessions.length + 1,
    });
    setSesTitle('');
    setSesDesc('');
    showToast('Session added to the live 3-day programme schedule.');
  };

  const handleAddAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (annTitle.trim().length < 3 || annBody.trim().length < 10) return;
    await saveAnnouncement({
      title: annTitle.trim(),
      body: annBody.trim(),
      audience: annAudience,
      priority: annPriority,
      authorName: user?.displayName || 'TCF 2027 Secretariat',
      pinned: annPriority === 'Urgent',
    });
    setAnnTitle('');
    setAnnBody('');
    showToast('Announcement published to the website banner & Member Portal.');
  };

  const handleAddPartner = async (e: React.FormEvent) => {
    e.preventDefault();
    if (prtName.trim().length < 2 || prtSummary.trim().length < 8) return;
    await savePartner({
      name: prtName.trim(),
      tier: prtTier,
      summary: prtSummary.trim(),
      order: partners.length + 1,
    });
    setPrtName('');
    setPrtSummary('');
    showToast('Partner added to the official Partners page.');
  };

  const handleSendBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    if (bcSubject.trim().length < 3 || bcBody.trim().length < 10) return;
    await sendBroadcastEmail({
      recipientGroup: bcGroup,
      category: bcCategory,
      subject: bcSubject.trim(),
      body: bcBody.trim(),
    });
    setBcSubject('');
    setBcBody('');
    showToast(`Email broadcast dispatched to ${bcGroup}.`);
  };

  return (
    <div className="bg-white">
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-10 py-14 lg:py-20">
        {/* Top Operations Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-10 border-b border-black/10">
          <div>
            <p className="text-xs font-medium text-[#004587]">
              Admin Console · thecouncilforum.com
            </p>
            <h1 className="mt-4 text-3xl sm:text-5xl font-light tracking-[-0.03em] leading-[1.08] text-[#0A0A0A]">
              Operations, CMS &amp; Analytics
            </h1>
            <p className="mt-3 text-[15px] text-[#52525B] max-w-2xl">
              {isAdmin
                ? `Authenticated Admin (${user?.email}). Edits publish directly to Cloud Firestore.`
                : 'Interactive Admin Preview Mode. Sign in with the Secretariat Admin Google account for live Cloud Firestore publishing.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            {!isAdmin && (
              <button
                type="button"
                onClick={() => void loginWithGoogle()}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-[2px] bg-[#004587] text-white text-sm font-medium hover:bg-[#003366] transition-colors cursor-pointer"
              >
                <LogIn className="w-4 h-4" />
                <span>Admin Google Sign-In</span>
              </button>
            )}
            {isAdmin && !cloudSynced && (
              <button
                type="button"
                onClick={async () => {
                  await seedCloudCatalog();
                  showToast('Synced full 2027 speaker, schedule, and partner catalog to Firestore.');
                }}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-[2px] bg-[#004587] text-white text-sm font-medium hover:bg-[#003366] transition-colors cursor-pointer"
              >
                <CloudUpload className="w-4 h-4" />
                <span>Sync Starter Catalog to Cloud</span>
              </button>
            )}
          </div>
        </div>

        {toast && (
          <div
            role="status"
            className="mt-6 p-4 border border-[#BBF7D0] bg-[#F0FDF4] text-sm text-[#166534] flex items-center gap-2.5"
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{toast}</span>
          </div>
        )}

        {/* Underline Workspace Navigation */}
        <div className="flex flex-wrap items-center gap-x-8 gap-y-2 border-b border-black/10">
          {[
            { id: 'analytics' as AdminTab, label: 'Real-Time Analytics' },
            { id: 'attendees' as AdminTab, label: `Attendees (${registrations.length})` },
            { id: 'cms' as AdminTab, label: 'Content Management' },
            { id: 'notifications' as AdminTab, label: `Email Notifications (${notifications.length})` },
          ].map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`relative py-4 text-[13px] whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? 'text-[#004587] font-medium'
                    : 'text-[#71717A] font-normal hover:text-[#0A0A0A]'
                }`}
              >
                <span>{item.label}</span>
                {active && (
                  <span className="absolute left-0 right-0 bottom-0 h-[1.5px] bg-[#004587]" />
                )}
              </button>
            );
          })}
        </div>

        {/* TAB 1: REAL-TIME ANALYTICS */}
        {tab === 'analytics' && (
          <div className="mt-10 space-y-12">
            {/* Open Hairline KPI Strip */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 pb-10 border-b border-black/10">
              <div>
                <p className="text-xs text-[#71717A]">Gross Revenue</p>
                <p className="mt-2 text-3xl sm:text-4xl font-light tracking-[-0.03em] tabular-nums text-[#004587]">
                  {formatInr(analytics.grossRevenueInr)}
                </p>
                <p className="mt-1.5 text-xs text-[#52525B] tabular-nums">
                  Collected: {formatInr(analytics.collectedRevenueInr)}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#71717A]">Confirmed Delegates</p>
                <p className="mt-2 text-3xl sm:text-4xl font-light tracking-[-0.03em] tabular-nums text-[#0A0A0A]">
                  {analytics.totalDelegates}
                </p>
                <p className="mt-1.5 text-xs text-[#52525B] tabular-nums">
                  Across {analytics.activeOrders} active orders
                </p>
              </div>
              <div>
                <p className="text-xs text-[#71717A]">Represented Schools</p>
                <p className="mt-2 text-3xl sm:text-4xl font-light tracking-[-0.03em] tabular-nums text-[#0A0A0A]">
                  {analytics.uniqueSchools}
                </p>
                <p className="mt-1.5 text-xs text-[#52525B]">Target cohort: 20 IB schools</p>
              </div>
              <div>
                <p className="text-xs text-[#71717A]">Check-In Progress</p>
                <p className="mt-2 text-3xl sm:text-4xl font-light tracking-[-0.03em] tabular-nums text-[#15803D]">
                  {analytics.checkInRatePct}%
                </p>
                <p className="mt-1.5 text-xs text-[#52525B] tabular-nums">
                  {analytics.checkedInDelegates} of {analytics.totalDelegates} checked in
                </p>
              </div>
            </div>

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
              <div className="lg:col-span-6 border border-black/10 p-6 sm:p-7">
                <h2 className="text-base font-medium text-[#0A0A0A]">
                  Delegate Distribution by Governance Portfolio
                </h2>
                <p className="text-xs text-[#71717A] mt-1">
                  Seat allocation across Planet First, Human First, and Education First
                </p>
                <div className="mt-6 h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={analytics.portfolioBreakdown}
                      margin={{ top: 8, right: 12, left: -10, bottom: 0 }}
                    >
                      <CartesianGrid strokeDasharray="2 4" stroke="#E5E7EB" vertical={false} />
                      <XAxis dataKey="portfolio" tick={{ fontSize: 12, fill: '#52525B' }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fontSize: 12, fill: '#52525B' }} allowDecimals={false} axisLine={false} tickLine={false} />
                      <Tooltip
                        contentStyle={{
                          borderRadius: '2px',
                          border: '1px solid #E5E7EB',
                          fontSize: '12px',
                        }}
                      />
                      <Bar dataKey="delegates" name="Delegates" fill="#004587" radius={[2, 2, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="lg:col-span-6 border border-black/10 p-6 sm:p-7">
                <h2 className="text-base font-medium text-[#0A0A0A]">
                  Daily Registration Revenue Velocity (INR)
                </h2>
                <p className="text-xs text-[#71717A] mt-1">
                  Gross ticket order revenue grouped by registration date
                </p>
                <div className="mt-6 h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart
                      data={analytics.dailyTrend}
                      margin={{ top: 8, right: 12, left: -6, bottom: 0 }}
                    >
                      <CartesianGrid strokeDasharray="2 4" stroke="#E5E7EB" vertical={false} />
                      <XAxis dataKey="dateLabel" tick={{ fontSize: 12, fill: '#52525B' }} axisLine={false} tickLine={false} />
                      <YAxis
                        tick={{ fontSize: 12, fill: '#52525B' }}
                        axisLine={false}
                        tickLine={false}
                        tickFormatter={(val: number) => (val === 0 ? '₹0' : `₹${Math.round(val / 1000)}k`)}
                      />
                      <Tooltip
                        formatter={(val) => [formatInr(Number(val ?? 0)), 'Revenue']}
                        contentStyle={{
                          borderRadius: '2px',
                          border: '1px solid #E5E7EB',
                          fontSize: '12px',
                        }}
                      />
                      <Area
                        type="monotone"
                        dataKey="revenueInr"
                        stroke="#2FB4E9"
                        strokeWidth={1.75}
                        fill="#F4FAFE"
                        dot={{ r: 3, fill: '#004587', strokeWidth: 0 }}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Ticket Tier Table */}
            <div>
              <h2 className="text-xl font-light text-[#0A0A0A]">Ticket Tier Performance</h2>
              <div className="mt-4 border-t border-black/15 overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-black/10 text-xs text-[#71717A]">
                      <th className="py-3.5 pr-6 font-medium">Pass Tier</th>
                      <th className="py-3.5 px-6 text-right font-medium">Orders</th>
                      <th className="py-3.5 px-6 text-right font-medium">Delegate Seats</th>
                      <th className="py-3.5 pl-6 text-right font-medium">Gross Revenue</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-black/8">
                    {analytics.tierBreakdown.map((row) => (
                      <tr key={row.tierId} className="hover:bg-[#FAFAFA]">
                        <td className="py-4 pr-6 font-medium text-[#0A0A0A]">{row.tierName}</td>
                        <td className="py-4 px-6 text-right tabular-nums text-[#52525B]">
                          {row.orders}
                        </td>
                        <td className="py-4 px-6 text-right tabular-nums text-[#52525B]">
                          {row.delegates}
                        </td>
                        <td className="py-4 pl-6 text-right font-medium text-[#004587] tabular-nums">
                          {formatInr(row.revenueInr)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: ATTENDEE MANAGEMENT */}
        {tab === 'attendees' && (
          <div className="mt-8 space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
                {(['All', 'Paid', 'Invoice Pending', 'CheckedIn'] as const).map((status) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setAttStatusFilter(status)}
                    className={`pb-1 text-[13px] cursor-pointer whitespace-nowrap transition-colors ${
                      attStatusFilter === status
                        ? 'text-[#004587] font-medium border-b border-[#004587]'
                        : 'text-[#71717A] hover:text-[#0A0A0A]'
                    }`}
                  >
                    {status === 'CheckedIn' ? 'Checked In' : status}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-4">
                <div className="relative">
                  <Search className="w-4 h-4 text-[#71717A] absolute left-0 top-1/2 -translate-y-1/2" />
                  <input
                    type="search"
                    value={attSearch}
                    onChange={(e) => setAttSearch(e.target.value)}
                    placeholder="Search attendee, school, ticket..."
                    aria-label="Search attendees"
                    className="pl-7 pr-2 py-2 text-sm border-b border-black/15 bg-transparent w-64 focus:outline-none focus:border-[#004587]"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[2px] border border-[#004587] text-[#004587] text-xs font-medium hover:bg-[#004587] hover:text-white transition-colors cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export CSV</span>
                </button>
              </div>
            </div>

            <div className="border-t border-black/15 overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-black/10 text-xs text-[#71717A]">
                    <th className="py-3.5 pr-4 font-medium">Ticket Code</th>
                    <th className="py-3.5 px-4 font-medium">Attendee &amp; School</th>
                    <th className="py-3.5 px-4 font-medium">Portfolio · Seats</th>
                    <th className="py-3.5 px-4 text-right font-medium">Amount</th>
                    <th className="py-3.5 px-4 font-medium">Payment</th>
                    <th className="py-3.5 pl-4 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/8">
                  {filteredRegistrations.map((reg) => (
                    <tr key={reg.id} className="hover:bg-[#FAFAFA]">
                      <td className="py-4 pr-4 text-xs font-medium text-[#004587] whitespace-nowrap tabular-nums">
                        {reg.ticketCode}
                      </td>
                      <td className="py-4 px-4">
                        <p className="font-medium text-[#0A0A0A]">{reg.attendeeName}</p>
                        <p className="text-xs text-[#71717A]">
                          {reg.schoolName} · {reg.email}
                        </p>
                      </td>
                      <td className="py-4 px-4 text-xs text-[#52525B]">
                        <p className="text-[#0A0A0A]">{reg.portfolio}</p>
                        <p className="text-[#71717A] tabular-nums">
                          {reg.delegateCount} seat{reg.delegateCount > 1 ? 's' : ''} (
                          {reg.ticketTierName})
                        </p>
                      </td>
                      <td className="py-4 px-4 text-right font-medium tabular-nums whitespace-nowrap">
                        {formatInr(reg.totalInr)}
                      </td>
                      <td className="py-4 px-4">
                        <select
                          aria-label={`Payment status for ${reg.attendeeName}`}
                          value={reg.paymentStatus}
                          onChange={async (e) => {
                            await updateRegistrationPaymentStatus(
                              reg.id,
                              e.target.value as PaymentStatus,
                            );
                            showToast(`Updated payment status for ${reg.ticketCode}.`);
                          }}
                          className="text-xs px-2.5 py-1.5 rounded-[2px] border border-black/15 bg-white"
                        >
                          <option value="Paid">Paid</option>
                          <option value="Invoice Pending">Invoice Pending</option>
                          <option value="Refunded">Refunded</option>
                        </select>
                      </td>
                      <td className="py-4 pl-4">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={async () => {
                              await toggleAttendeeCheckIn(reg.id);
                              showToast(
                                reg.checkedIn
                                  ? `Reverted check-in for ${reg.ticketCode}.`
                                  : `Checked in ${reg.attendeeName} & dispatched confirmation email.`,
                              );
                            }}
                            className={`px-3 py-1.5 rounded-[2px] text-xs font-medium border cursor-pointer whitespace-nowrap transition-colors ${
                              reg.checkedIn
                                ? 'bg-[#F0FDF4] border-[#15803D] text-[#15803D]'
                                : 'bg-white border-[#004587] text-[#004587] hover:bg-[#004587] hover:text-white'
                            }`}
                          >
                            {reg.checkedIn ? 'Checked In' : 'Check In'}
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              await resendConfirmationEmail(reg);
                              showToast(`Resent digital pass email to ${reg.email}.`);
                            }}
                            className="px-2.5 py-1.5 rounded-[2px] text-xs border border-black/15 text-[#52525B] hover:border-[#004587] hover:text-[#004587] cursor-pointer whitespace-nowrap"
                          >
                            Email Pass
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: CONTENT MANAGEMENT (CMS) */}
        {tab === 'cms' && (
          <div className="mt-8 space-y-8">
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-b border-black/8 pb-3">
              {[
                { id: 'speakers' as CmsSubTab, label: `Speakers (${speakers.length})` },
                { id: 'sessions' as CmsSubTab, label: `3-Day Schedule (${sessions.length})` },
                { id: 'announcements' as CmsSubTab, label: `Announcements (${announcements.length})` },
                { id: 'partners' as CmsSubTab, label: `Partners (${partners.length})` },
              ].map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setCmsTab(s.id)}
                  className={`text-[13px] cursor-pointer transition-colors ${
                    cmsTab === s.id
                      ? 'text-[#004587] font-medium'
                      : 'text-[#71717A] hover:text-[#0A0A0A]'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>

            {/* CMS: SPEAKERS */}
            {cmsTab === 'speakers' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                <form
                  onSubmit={handleAddSpeaker}
                  className="lg:col-span-5 border border-black/10 p-6 space-y-3.5"
                >
                  <h2 className="text-base font-medium text-[#0A0A0A] flex items-center gap-2">
                    <Plus className="w-4 h-4 text-[#004587]" />
                    <span>Add 2027 Speaker Profile</span>
                  </h2>
                  <input
                    type="text"
                    required
                    value={spkName}
                    onChange={(e) => setSpkName(e.target.value)}
                    placeholder="Full Name (e.g. Dr. Shalini Verma)"
                    className="w-full px-3.5 py-2.5 text-sm rounded-[2px] border border-black/15"
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      type="text"
                      required
                      value={spkRole}
                      onChange={(e) => setSpkRole(e.target.value)}
                      placeholder="Title / Role"
                      className="w-full px-3.5 py-2.5 text-sm rounded-[2px] border border-black/15"
                    />
                    <input
                      type="text"
                      required
                      value={spkOrg}
                      onChange={(e) => setSpkOrg(e.target.value)}
                      placeholder="Organization"
                      className="w-full px-3.5 py-2.5 text-sm rounded-[2px] border border-black/15"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <select
                      value={spkPortfolio}
                      onChange={(e) => setSpkPortfolio(e.target.value as SpeakerPortfolio)}
                      className="w-full px-3 py-2.5 text-sm rounded-[2px] border border-black/15 bg-white"
                    >
                      <option value="Keynote">Keynote</option>
                      <option value="Governance">Governance</option>
                      <option value="Planet First">Planet First</option>
                      <option value="Human First">Human First</option>
                      <option value="Education First">Education First</option>
                    </select>
                    <select
                      value={spkDay}
                      onChange={(e) => setSpkDay(e.target.value as SpeakerDay)}
                      className="w-full px-3 py-2.5 text-sm rounded-[2px] border border-black/15 bg-white"
                    >
                      <option value="Day 1 · Feb 7">Day 1 · Feb 7</option>
                      <option value="Day 2 · Feb 8">Day 2 · Feb 8</option>
                      <option value="Day 3 · Feb 9">Day 3 · Feb 9</option>
                      <option value="All Days">All Days</option>
                    </select>
                  </div>
                  <input
                    type="text"
                    required
                    value={spkTopic}
                    onChange={(e) => setSpkTopic(e.target.value)}
                    placeholder="Session or Keynote Topic"
                    className="w-full px-3.5 py-2.5 text-sm rounded-[2px] border border-black/15"
                  />
                  <textarea
                    rows={3}
                    required
                    value={spkBio}
                    onChange={(e) => setSpkBio(e.target.value)}
                    placeholder="Short speaker biography (min 10 characters)..."
                    className="w-full px-3.5 py-2.5 text-sm rounded-[2px] border border-black/15"
                  />
                  <button
                    type="submit"
                    className="w-full py-3 rounded-[2px] bg-[#004587] text-white text-sm font-medium hover:bg-[#003366] transition-colors cursor-pointer"
                  >
                    Publish Speaker
                  </button>
                </form>

                <div className="lg:col-span-7 divide-y divide-black/10 border-t border-black/10">
                  {speakers.map((s) => (
                    <div key={s.id} className="py-4 flex items-center justify-between gap-4">
                      <div>
                        <p className="text-sm font-medium text-[#0A0A0A]">{s.name}</p>
                        <p className="text-xs text-[#71717A] mt-0.5">
                          {s.role}, {s.organization} · {s.portfolio} · {s.day}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          await deleteSpeaker(s.id);
                          showToast(`Removed speaker ${s.name}.`);
                        }}
                        aria-label={`Delete speaker ${s.name}`}
                        className="p-2 text-[#71717A] hover:text-[#B91C1C] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* CMS: SCHEDULE SESSIONS */}
            {cmsTab === 'sessions' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                <form
                  onSubmit={handleAddSession}
                  className="lg:col-span-5 border border-black/10 p-6 space-y-3.5"
                >
                  <h2 className="text-base font-medium text-[#0A0A0A] flex items-center gap-2">
                    <Plus className="w-4 h-4 text-[#004587]" />
                    <span>Add Programme Session</span>
                  </h2>
                  <div className="grid grid-cols-3 gap-2.5">
                    <select
                      value={sesDay}
                      onChange={(e) => setSesDay(e.target.value as ScheduleDay)}
                      className="px-2.5 py-2.5 text-sm rounded-[2px] border border-black/15 bg-white"
                    >
                      <option value="Day 1">Day 1</option>
                      <option value="Day 2">Day 2</option>
                      <option value="Day 3">Day 3</option>
                    </select>
                    <input
                      type="text"
                      value={sesStart}
                      onChange={(e) => setSesStart(e.target.value)}
                      placeholder="10:00"
                      className="px-2.5 py-2.5 text-sm tabular-nums rounded-[2px] border border-black/15"
                    />
                    <input
                      type="text"
                      value={sesEnd}
                      onChange={(e) => setSesEnd(e.target.value)}
                      placeholder="11:00"
                      className="px-2.5 py-2.5 text-sm tabular-nums rounded-[2px] border border-black/15"
                    />
                  </div>
                  <input
                    type="text"
                    required
                    value={sesTitle}
                    onChange={(e) => setSesTitle(e.target.value)}
                    placeholder="Session Title"
                    className="w-full px-3.5 py-2.5 text-sm rounded-[2px] border border-black/15"
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <select
                      value={sesPortfolio}
                      onChange={(e) => setSesPortfolio(e.target.value as SessionPortfolio)}
                      className="px-3 py-2.5 text-sm rounded-[2px] border border-black/15 bg-white"
                    >
                      <option value="All Delegates">All Delegates</option>
                      <option value="Planet First">Planet First</option>
                      <option value="Human First">Human First</option>
                      <option value="Education First">Education First</option>
                      <option value="Culture & Assembly">Culture &amp; Assembly</option>
                    </select>
                    <select
                      value={sesFormat}
                      onChange={(e) => setSesFormat(e.target.value as SessionFormat)}
                      className="px-3 py-2.5 text-sm rounded-[2px] border border-black/15 bg-white"
                    >
                      <option value="Panel">Panel</option>
                      <option value="Keynote">Keynote</option>
                      <option value="Workshop">Workshop</option>
                      <option value="Assembly">Assembly</option>
                      <option value="Cultural">Cultural</option>
                      <option value="Showcase">Showcase</option>
                    </select>
                  </div>
                  <input
                    type="text"
                    required
                    value={sesVenue}
                    onChange={(e) => setSesVenue(e.target.value)}
                    placeholder="Venue"
                    className="w-full px-3.5 py-2.5 text-sm rounded-[2px] border border-black/15"
                  />
                  <textarea
                    rows={3}
                    required
                    value={sesDesc}
                    onChange={(e) => setSesDesc(e.target.value)}
                    placeholder="Session description (min 10 characters)..."
                    className="w-full px-3.5 py-2.5 text-sm rounded-[2px] border border-black/15"
                  />
                  <button
                    type="submit"
                    className="w-full py-3 rounded-[2px] bg-[#004587] text-white text-sm font-medium hover:bg-[#003366] transition-colors cursor-pointer"
                  >
                    Publish Session
                  </button>
                </form>

                <div className="lg:col-span-7 divide-y divide-black/10 border-t border-black/10 max-h-[540px] overflow-y-auto">
                  {sessions.map((ses) => (
                    <div key={ses.id} className="py-4 flex items-center justify-between gap-4">
                      <div>
                        <p className="text-xs font-medium text-[#004587] tabular-nums">
                          {ses.dateLabel} · {ses.startTime}–{ses.endTime} · {ses.venue}
                        </p>
                        <p className="text-sm font-normal text-[#0A0A0A] mt-0.5">{ses.title}</p>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          await deleteSession(ses.id);
                          showToast(`Deleted session "${ses.title}".`);
                        }}
                        aria-label={`Delete session ${ses.title}`}
                        className="p-2 text-[#71717A] hover:text-[#B91C1C] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* CMS: ANNOUNCEMENTS */}
            {cmsTab === 'announcements' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                <form
                  onSubmit={handleAddAnnouncement}
                  className="lg:col-span-5 border border-black/10 p-6 space-y-3.5"
                >
                  <h2 className="text-base font-medium text-[#0A0A0A] flex items-center gap-2">
                    <Plus className="w-4 h-4 text-[#004587]" />
                    <span>Publish Live Event Update</span>
                  </h2>
                  <input
                    type="text"
                    required
                    value={annTitle}
                    onChange={(e) => setAnnTitle(e.target.value)}
                    placeholder="Headline"
                    className="w-full px-3.5 py-2.5 text-sm rounded-[2px] border border-black/15"
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <select
                      value={annAudience}
                      onChange={(e) => setAnnAudience(e.target.value as AnnouncementAudience)}
                      className="px-3 py-2.5 text-sm rounded-[2px] border border-black/15 bg-white"
                    >
                      <option value="All Delegates">All Delegates</option>
                      <option value="Faculty Advisors">Faculty Advisors</option>
                      <option value="Planet First">Planet First</option>
                      <option value="Human First">Human First</option>
                      <option value="Education First">Education First</option>
                      <option value="Partners">Partners</option>
                    </select>
                    <select
                      value={annPriority}
                      onChange={(e) => setAnnPriority(e.target.value as AnnouncementPriority)}
                      className="px-3 py-2.5 text-sm rounded-[2px] border border-black/15 bg-white"
                    >
                      <option value="Standard">Standard</option>
                      <option value="Important">Important</option>
                      <option value="Urgent">Urgent (Pinned)</option>
                    </select>
                  </div>
                  <textarea
                    rows={4}
                    required
                    value={annBody}
                    onChange={(e) => setAnnBody(e.target.value)}
                    placeholder="Write update details for the homepage notice bar & Member Portal..."
                    className="w-full px-3.5 py-2.5 text-sm rounded-[2px] border border-black/15"
                  />
                  <button
                    type="submit"
                    className="w-full py-3 rounded-[2px] bg-[#004587] text-white text-sm font-medium hover:bg-[#003366] transition-colors cursor-pointer"
                  >
                    Publish Update
                  </button>
                </form>

                <div className="lg:col-span-7 divide-y divide-black/10 border-t border-black/10">
                  {announcements.map((a) => (
                    <div key={a.id} className="py-4 flex items-start justify-between gap-4">
                      <div>
                        <p className="text-xs font-medium text-[#004587]">
                          {a.audience} · {a.priority}
                        </p>
                        <p className="text-sm font-medium text-[#0A0A0A] mt-0.5">{a.title}</p>
                        <p className="mt-1 text-xs text-[#71717A] line-clamp-2">{a.body}</p>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          await deleteAnnouncement(a.id);
                          showToast('Announcement removed.');
                        }}
                        aria-label={`Delete announcement ${a.title}`}
                        className="p-2 text-[#71717A] hover:text-[#B91C1C] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* CMS: PARTNERS */}
            {cmsTab === 'partners' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                <form
                  onSubmit={handleAddPartner}
                  className="lg:col-span-5 border border-black/10 p-6 space-y-3.5"
                >
                  <h2 className="text-base font-medium text-[#0A0A0A] flex items-center gap-2">
                    <Plus className="w-4 h-4 text-[#004587]" />
                    <span>Add Official Partner</span>
                  </h2>
                  <input
                    type="text"
                    required
                    value={prtName}
                    onChange={(e) => setPrtName(e.target.value)}
                    placeholder="Partner Organization Name"
                    className="w-full px-3.5 py-2.5 text-sm rounded-[2px] border border-black/15"
                  />
                  <select
                    value={prtTier}
                    onChange={(e) => setPrtTier(e.target.value as PartnerTier)}
                    className="w-full px-3 py-2.5 text-sm rounded-[2px] border border-black/15 bg-white"
                  >
                    <option value="Presenting Partner">Presenting Partner</option>
                    <option value="Knowledge / Tech Partner">Knowledge / Tech Partner</option>
                    <option value="Impact Lab Partner">Impact Lab Partner</option>
                    <option value="Scholarship Partner">Scholarship Partner</option>
                    <option value="Media & Cultural Partner">Media &amp; Cultural Partner</option>
                    <option value="Food & Beverage Partner">Food &amp; Beverage Partner</option>
                  </select>
                  <textarea
                    rows={3}
                    required
                    value={prtSummary}
                    onChange={(e) => setPrtSummary(e.target.value)}
                    placeholder="Partner contribution & portfolio alignment..."
                    className="w-full px-3.5 py-2.5 text-sm rounded-[2px] border border-black/15"
                  />
                  <button
                    type="submit"
                    className="w-full py-3 rounded-[2px] bg-[#004587] text-white text-sm font-medium hover:bg-[#003366] transition-colors cursor-pointer"
                  >
                    Add Partner
                  </button>
                </form>

                <div className="lg:col-span-7 divide-y divide-black/10 border-t border-black/10">
                  {partners.map((p) => (
                    <div key={p.id} className="py-4 flex items-center justify-between gap-4">
                      <div>
                        <p className="text-xs font-medium text-[#004587]">{p.tier}</p>
                        <p className="text-sm font-medium text-[#0A0A0A] mt-0.5">{p.name}</p>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          await deletePartner(p.id);
                          showToast(`Removed partner ${p.name}.`);
                        }}
                        aria-label={`Delete partner ${p.name}`}
                        className="p-2 text-[#71717A] hover:text-[#B91C1C] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 4: EMAIL NOTIFICATIONS & BROADCAST ENGINE */}
        {tab === 'notifications' && (
          <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
            <form
              onSubmit={handleSendBroadcast}
              className="lg:col-span-5 border border-black/10 p-6 space-y-4"
            >
              <div>
                <h2 className="text-base font-medium text-[#0A0A0A]">
                  Dispatch Attendee Email Broadcast
                </h2>
                <p className="text-xs text-[#71717A] mt-1">
                  Send schedule updates or operational alerts to delegate inboxes and the Member
                  Portal.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="bc-group" className="block text-xs font-medium text-[#3F3F46]">
                    Recipient Group
                  </label>
                  <select
                    id="bc-group"
                    value={bcGroup}
                    onChange={(e) => setBcGroup(e.target.value)}
                    className="mt-1.5 w-full px-3 py-2 text-sm rounded-[2px] border border-black/15 bg-white"
                  >
                    <option value="All Delegates">All Delegates</option>
                    <option value="Faculty Advisors">Faculty Advisors</option>
                    <option value="Planet First">Planet First</option>
                    <option value="Human First">Human First</option>
                    <option value="Education First">Education First</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="bc-cat" className="block text-xs font-medium text-[#3F3F46]">
                    Category
                  </label>
                  <select
                    id="bc-cat"
                    value={bcCategory}
                    onChange={(e) =>
                      setBcCategory(e.target.value as 'Broadcast Announcement' | 'Schedule Update')
                    }
                    className="mt-1.5 w-full px-3 py-2 text-sm rounded-[2px] border border-black/15 bg-white"
                  >
                    <option value="Broadcast Announcement">Broadcast Announcement</option>
                    <option value="Schedule Update">Schedule Update</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="bc-subject" className="block text-xs font-medium text-[#3F3F46]">
                  Email Subject
                </label>
                <input
                  id="bc-subject"
                  type="text"
                  required
                  value={bcSubject}
                  onChange={(e) => setBcSubject(e.target.value)}
                  placeholder="e.g. Day 1 Check-In Gate & Bus Arrival Schedule"
                  className="mt-1.5 w-full px-3.5 py-2.5 text-sm rounded-[2px] border border-black/15"
                />
              </div>

              <div>
                <label htmlFor="bc-body" className="block text-xs font-medium text-[#3F3F46]">
                  Message Body
                </label>
                <textarea
                  id="bc-body"
                  rows={5}
                  required
                  value={bcBody}
                  onChange={(e) => setBcBody(e.target.value)}
                  placeholder="Write the notification message..."
                  className="mt-1.5 w-full px-3.5 py-2.5 text-sm rounded-[2px] border border-black/15"
                />
              </div>

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-[2px] bg-[#004587] text-white text-sm font-medium hover:bg-[#003366] transition-colors cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>Send Email Notification</span>
              </button>
            </form>

            {/* Delivery Log */}
            <div className="lg:col-span-7 border-t border-black/15">
              <div className="py-4 border-b border-black/10 flex items-center justify-between">
                <h2 className="text-base font-medium text-[#0A0A0A]">
                  Automated &amp; Broadcast Delivery Log
                </h2>
                <span className="text-xs text-[#71717A] tabular-nums">
                  {notifications.length} sent
                </span>
              </div>
              <div className="divide-y divide-black/10 max-h-[540px] overflow-y-auto">
                {notifications.map((n) => {
                  const open = selectedNotifId === n.id;
                  return (
                    <div key={n.id} className="py-4">
                      <button
                        type="button"
                        onClick={() => setSelectedNotifId(open ? null : n.id)}
                        className="w-full text-left flex items-start justify-between gap-3 cursor-pointer"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-medium text-[#004587]">
                            {n.category} · {n.recipientEmail}
                          </p>
                          <p className="mt-0.5 text-sm font-normal text-[#0A0A0A] truncate">
                            {n.subject}
                          </p>
                        </div>
                        <span className="text-xs text-[#15803D] shrink-0">{n.status}</span>
                      </button>
                      {open && (
                        <div className="mt-3 p-4 bg-[#FAFAFA] border border-black/8 text-xs text-[#3F3F46] whitespace-pre-line leading-relaxed">
                          {n.body}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
