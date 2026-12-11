import type { PortfolioType, Registration, TicketTierId } from '../types/forum';

export interface PortfolioBreakdownItem {
  portfolio: PortfolioType;
  delegates: number;
  registrations: number;
  revenueInr: number;
}

export interface TierBreakdownItem {
  tierId: TicketTierId;
  tierName: string;
  orders: number;
  delegates: number;
  revenueInr: number;
}

export interface DailyTrendPoint {
  dateLabel: string;
  isoDay: string;
  delegates: number;
  revenueInr: number;
}

export interface ForumAnalyticsSnapshot {
  totalOrders: number;
  activeOrders: number;
  totalDelegates: number;
  uniqueSchools: number;
  grossRevenueInr: number;
  collectedRevenueInr: number;
  pendingInvoiceInr: number;
  checkedInOrders: number;
  checkedInDelegates: number;
  checkInRatePct: number;
  portfolioBreakdown: PortfolioBreakdownItem[];
  tierBreakdown: TierBreakdownItem[];
  dailyTrend: DailyTrendPoint[];
}

const PORTFOLIOS: PortfolioType[] = ['Planet First', 'Human First', 'Education First'];

export function computeForumAnalytics(registrations: Registration[]): ForumAnalyticsSnapshot {
  const active = registrations.filter((r) => r.paymentStatus !== 'Refunded');
  const totalOrders = registrations.length;
  const activeOrders = active.length;

  let totalDelegates = 0;
  let grossRevenueInr = 0;
  let collectedRevenueInr = 0;
  let pendingInvoiceInr = 0;
  let checkedInOrders = 0;
  let checkedInDelegates = 0;

  const schoolSet = new Set<string>();
  const portfolioMap = new Map<PortfolioType, PortfolioBreakdownItem>();
  for (const p of PORTFOLIOS) {
    portfolioMap.set(p, { portfolio: p, delegates: 0, registrations: 0, revenueInr: 0 });
  }

  const tierMap = new Map<TicketTierId, TierBreakdownItem>();
  const dayMap = new Map<string, DailyTrendPoint>();

  for (const reg of active) {
    totalDelegates += reg.delegateCount;
    grossRevenueInr += reg.totalInr;

    if (reg.paymentStatus === 'Paid') {
      collectedRevenueInr += reg.totalInr;
    } else if (reg.paymentStatus === 'Invoice Pending') {
      pendingInvoiceInr += reg.totalInr;
    }

    if (reg.checkedIn) {
      checkedInOrders += 1;
      checkedInDelegates += reg.delegateCount;
    }

    const normalizedSchool = reg.schoolName.trim().toLowerCase();
    if (normalizedSchool) {
      schoolSet.add(normalizedSchool);
    }

    const pEntry = portfolioMap.get(reg.portfolio);
    if (pEntry) {
      pEntry.delegates += reg.delegateCount;
      pEntry.registrations += 1;
      pEntry.revenueInr += reg.totalInr;
    }

    const existingTier = tierMap.get(reg.ticketTierId) ?? {
      tierId: reg.ticketTierId,
      tierName: reg.ticketTierName,
      orders: 0,
      delegates: 0,
      revenueInr: 0,
    };
    existingTier.orders += 1;
    existingTier.delegates += reg.delegateCount;
    existingTier.revenueInr += reg.totalInr;
    tierMap.set(reg.ticketTierId, existingTier);

    const isoDay = (reg.createdAt || '').slice(0, 10) || '2026-12-10';
    const dayEntry = dayMap.get(isoDay) ?? {
      isoDay,
      dateLabel: formatShortDate(isoDay),
      delegates: 0,
      revenueInr: 0,
    };
    dayEntry.delegates += reg.delegateCount;
    dayEntry.revenueInr += reg.totalInr;
    dayMap.set(isoDay, dayEntry);
  }

  const checkInRatePct =
    totalDelegates > 0 ? Math.round((checkedInDelegates / totalDelegates) * 100) : 0;

  const dailyTrend = Array.from(dayMap.values()).sort((a, b) => a.isoDay.localeCompare(b.isoDay));

  return {
    totalOrders,
    activeOrders,
    totalDelegates,
    uniqueSchools: schoolSet.size,
    grossRevenueInr,
    collectedRevenueInr,
    pendingInvoiceInr,
    checkedInOrders,
    checkedInDelegates,
    checkInRatePct,
    portfolioBreakdown: Array.from(portfolioMap.values()),
    tierBreakdown: Array.from(tierMap.values()).sort((a, b) => b.revenueInr - a.revenueInr),
    dailyTrend,
  };
}

function formatShortDate(isoDay: string): string {
  const parts = isoDay.split('-');
  if (parts.length !== 3) return isoDay;
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const monthIdx = Math.max(0, Math.min(11, Number(parts[1]) - 1));
  return `${Number(parts[2])} ${months[monthIdx]}`;
}
