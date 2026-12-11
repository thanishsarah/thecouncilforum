export type PortfolioType = 'Planet First' | 'Human First' | 'Education First';

export type SpeakerPortfolio = 'Keynote' | PortfolioType | 'Governance';
export type SpeakerDay = 'Day 1 · Feb 7' | 'Day 2 · Feb 8' | 'Day 3 · Feb 9' | 'All Days';
export type AccentTone = 'navy' | 'cerulean' | 'sand' | 'slate';

export interface Speaker {
  id: string;
  name: string;
  role: string;
  organization: string;
  portfolio: SpeakerPortfolio;
  day: SpeakerDay;
  bio: string;
  sessionTopic: string;
  statusNote?: string;
  initials: string;
  accentTone: AccentTone;
  featured: boolean;
  order: number;
  createdAt?: string;
  updatedAt?: string;
}

export type ScheduleDay = 'Day 1' | 'Day 2' | 'Day 3';
export type SessionPortfolio = 'All Delegates' | PortfolioType | 'Culture & Assembly';
export type SessionFormat = 'Keynote' | 'Panel' | 'Workshop' | 'Assembly' | 'Cultural' | 'Showcase';

export interface ScheduleSession {
  id: string;
  day: ScheduleDay;
  dateLabel: string;
  startTime: string;
  endTime: string;
  title: string;
  description: string;
  portfolio: SessionPortfolio;
  format: SessionFormat;
  venue: string;
  speakerName?: string;
  capacity: number;
  order: number;
  createdAt?: string;
  updatedAt?: string;
}

export type AnnouncementAudience =
  | 'All Delegates'
  | 'Faculty Advisors'
  | 'Planet First'
  | 'Human First'
  | 'Education First'
  | 'Partners';

export type AnnouncementPriority = 'Standard' | 'Important' | 'Urgent';

export interface Announcement {
  id: string;
  title: string;
  body: string;
  audience: AnnouncementAudience;
  priority: AnnouncementPriority;
  authorName: string;
  pinned: boolean;
  createdAt: string;
  updatedAt: string;
}

export type PartnerTier =
  | 'Host Institution'
  | 'Presenting Partner'
  | 'Knowledge / Tech Partner'
  | 'Impact Lab Partner'
  | 'Scholarship Partner'
  | 'Media & Cultural Partner'
  | 'Food & Beverage Partner';

export interface Partner {
  id: string;
  name: string;
  tier: PartnerTier;
  summary: string;
  website?: string;
  portfolioAlignment?: string;
  order: number;
  createdAt?: string;
  updatedAt?: string;
}

export type TicketTierId =
  | 'school-delegation'
  | 'student-delegate'
  | 'faculty-advisor'
  | 'observer-partner';

export type AttendeeRoleType =
  | 'Student Delegate'
  | 'Faculty Advisor'
  | 'School Delegation Lead'
  | 'Partner / Observer';

export type PaymentMethod = 'Card' | 'UPI' | 'School Invoice';
export type PaymentStatus = 'Paid' | 'Invoice Pending' | 'Refunded';

export interface TicketTier {
  id: TicketTierId;
  name: string;
  audienceLabel: string;
  priceInr: number;
  delegatesPerUnit: number;
  description: string;
  inclusions: string[];
  recommended?: boolean;
}

export interface Registration {
  id: string;
  ownerId: string;
  ticketCode: string;
  attendeeName: string;
  email: string;
  phone?: string;
  schoolName: string;
  city: string;
  roleType: AttendeeRoleType;
  ticketTierId: TicketTierId;
  ticketTierName: string;
  quantity: number;
  delegateCount: number;
  portfolio: PortfolioType;
  subtotalInr: number;
  discountInr: number;
  taxInr: number;
  totalInr: number;
  promoCode?: string;
  paymentMethod: PaymentMethod;
  paymentReference: string;
  paymentStatus: PaymentStatus;
  checkedIn: boolean;
  checkedInAt?: string;
  dietaryNotes?: string;
  createdAt: string;
  updatedAt: string;
}

export type NotificationCategory =
  | 'Registration Confirmation'
  | 'Payment Receipt'
  | 'Schedule Update'
  | 'Broadcast Announcement'
  | 'Check-In Confirmation';

export interface EmailNotification {
  id: string;
  recipientUid: string;
  recipientEmail: string;
  recipientGroup: string;
  category: NotificationCategory;
  subject: string;
  body: string;
  status: 'Delivered' | 'Queued';
  ticketCode?: string;
  sentBy: string;
  createdAt: string;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  role: 'member' | 'admin';
  schoolName?: string;
  portfolio: PortfolioType;
  savedSessionIds: string[];
  impactProposalTitle?: string;
  impactProposalSummary?: string;
  charterSigned: boolean;
  milestone30Done: boolean;
  milestone90Done: boolean;
  milestone180Done: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export type AppView = 'home' | 'programme' | 'speakers' | 'partners' | 'portal' | 'admin';
