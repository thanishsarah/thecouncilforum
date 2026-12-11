import type { Registration, ScheduleDay, ScheduleSession, SessionPortfolio } from '../types/forum';

export function filterScheduleSessions(
  sessions: ScheduleSession[],
  options: {
    day?: ScheduleDay | 'All';
    portfolio?: SessionPortfolio | 'All';
    query?: string;
  },
): ScheduleSession[] {
  const q = (options.query ?? '').trim().toLowerCase();
  return [...sessions]
    .filter((s) => {
      if (options.day && options.day !== 'All' && s.day !== options.day) {
        return false;
      }
      if (options.portfolio && options.portfolio !== 'All' && s.portfolio !== options.portfolio) {
        return false;
      }
      if (q) {
        const haystack = `${s.title} ${s.description} ${s.venue} ${s.speakerName ?? ''} ${s.portfolio} ${s.format}`.toLowerCase();
        return haystack.includes(q);
      }
      return true;
    })
    .sort((a, b) => a.order - b.order);
}

function parseMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map((n) => Number(n));
  if (Number.isNaN(h) || Number.isNaN(m)) return 0;
  return h * 60 + m;
}

export function detectScheduleConflicts(savedSessions: ScheduleSession[]): string[] {
  const conflicts: string[] = [];
  const sorted = [...savedSessions].sort((a, b) => {
    if (a.day !== b.day) return a.day.localeCompare(b.day);
    return parseMinutes(a.startTime) - parseMinutes(b.startTime);
  });

  for (let i = 0; i < sorted.length - 1; i++) {
    const current = sorted[i];
    const next = sorted[i + 1];
    if (current.day === next.day && parseMinutes(current.endTime) > parseMinutes(next.startTime)) {
      conflicts.push(`${current.day}: "${current.title}" overlaps with "${next.title}"`);
    }
  }
  return conflicts;
}

function escapeCsvCell(value: string | number | boolean | undefined): string {
  const str = value === undefined || value === null ? '' : String(value);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function buildAttendeesCsv(registrations: Registration[]): string {
  const headers = [
    'Ticket Code',
    'Attendee Name',
    'Email',
    'Phone',
    'School / Organization',
    'City',
    'Role',
    'Ticket Tier',
    'Quantity',
    'Delegates',
    'Portfolio',
    'Total (INR)',
    'Payment Method',
    'Payment Reference',
    'Payment Status',
    'Checked In',
    'Registered At',
  ];

  const rows = registrations.map((r) => [
    r.ticketCode,
    r.attendeeName,
    r.email,
    r.phone ?? '',
    r.schoolName,
    r.city,
    r.roleType,
    r.ticketTierName,
    r.quantity,
    r.delegateCount,
    r.portfolio,
    r.totalInr,
    r.paymentMethod,
    r.paymentReference,
    r.paymentStatus,
    r.checkedIn ? 'Yes' : 'No',
    r.createdAt,
  ]);

  return [headers, ...rows].map((row) => row.map(escapeCsvCell).join(',')).join('\n');
}
