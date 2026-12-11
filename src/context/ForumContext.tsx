import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  INITIAL_ANNOUNCEMENTS,
  INITIAL_NOTIFICATIONS,
  INITIAL_PARTNERS,
  INITIAL_REGISTRATIONS,
  INITIAL_SESSIONS,
  INITIAL_SPEAKERS,
} from '../data/seedData';
import {
  auth,
  BOOTSTRAPPED_ADMIN_EMAIL,
  db,
  handleFirestoreError,
  OperationType,
  signInWithGoogle,
  signOutUser,
} from '../firebase';
import type {
  Announcement,
  AttendeeRoleType,
  EmailNotification,
  Partner,
  PaymentMethod,
  PaymentStatus,
  PortfolioType,
  Registration,
  ScheduleSession,
  Speaker,
  TicketTierId,
  UserProfile,
} from '../types/forum';
import {
  calculateOrderPricing,
  formatInr,
  generatePaymentReference,
  generateTicketCode,
} from '../utils/ticketing';

const STORAGE_KEYS = {
  speakers: 'tcf27_speakers_v2',
  sessions: 'tcf27_sessions_v2',
  announcements: 'tcf27_announcements_v2',
  partners: 'tcf27_partners_v2',
  registrations: 'tcf27_registrations_v2',
  notifications: 'tcf27_notifications_v2',
  profile: 'tcf27_guest_profile_v2',
};

function readLocal<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeLocal<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota errors
  }
}

function isoFromFirestore(val: unknown): string {
  if (val instanceof Timestamp) {
    return val.toDate().toISOString();
  }
  if (typeof val === 'string') return val;
  return new Date().toISOString();
}

function safeDocId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${Date.now().toString(36)}-${rand}`.replace(/[^a-zA-Z0-9_-]/g, '');
}

const DEFAULT_GUEST_PROFILE: UserProfile = {
  uid: 'guest-delegate',
  displayName: 'Delegate Preview',
  email: 'delegate@schoolcouncil.edu.in',
  role: 'member',
  schoolName: 'Manav Rachna International School IB',
  portfolio: 'Planet First',
  savedSessionIds: ['ses-d1-03', 'ses-d1-05', 'ses-d2-05', 'ses-d3-01', 'ses-d3-05'],
  impactProposalTitle: 'Zero-Waste IB Campus Dining & Composting Mandate',
  impactProposalSummary:
    'Student council-led audit and vendor charter reducing single-use plastics by 85% across campus cafeterias within 90 days of TCF 2027.',
  charterSigned: false,
  milestone30Done: true,
  milestone90Done: false,
  milestone180Done: false,
};

export interface RegistrationSubmitInput {
  attendeeName: string;
  email: string;
  phone?: string;
  schoolName: string;
  city: string;
  roleType: AttendeeRoleType;
  ticketTierId: TicketTierId;
  quantity: number;
  portfolio: PortfolioType;
  promoCode?: string;
  paymentMethod: PaymentMethod;
  cardLast4?: string;
  dietaryNotes?: string;
}

export interface BroadcastInput {
  recipientGroup: string;
  category: 'Schedule Update' | 'Broadcast Announcement';
  subject: string;
  body: string;
}

interface ForumContextValue {
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  cloudSynced: boolean;
  authBusy: boolean;
  authError: string | null;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;

  speakers: Speaker[];
  sessions: ScheduleSession[];
  announcements: Announcement[];
  partners: Partner[];
  registrations: Registration[];
  notifications: EmailNotification[];
  memberProfile: UserProfile;

  registerAttendee: (input: RegistrationSubmitInput) => Promise<Registration>;
  saveSpeaker: (speaker: Omit<Speaker, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }) => Promise<void>;
  deleteSpeaker: (id: string) => Promise<void>;
  saveSession: (session: Omit<ScheduleSession, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }) => Promise<void>;
  deleteSession: (id: string) => Promise<void>;
  saveAnnouncement: (
    announcement: Omit<Announcement, 'id' | 'createdAt' | 'updatedAt'> & { id?: string },
  ) => Promise<void>;
  deleteAnnouncement: (id: string) => Promise<void>;
  savePartner: (partner: Omit<Partner, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }) => Promise<void>;
  deletePartner: (id: string) => Promise<void>;

  toggleAttendeeCheckIn: (registrationId: string) => Promise<void>;
  updateRegistrationPaymentStatus: (registrationId: string, status: PaymentStatus) => Promise<void>;
  resendConfirmationEmail: (registration: Registration) => Promise<void>;
  sendBroadcastEmail: (input: BroadcastInput) => Promise<void>;

  toggleSavedSession: (sessionId: string) => Promise<void>;
  updateMemberProfile: (patch: Partial<UserProfile>) => Promise<void>;
  seedCloudCatalog: () => Promise<void>;
}

const ForumContext = createContext<ForumContextValue | null>(null);

export function ForumProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [cloudSynced, setCloudSynced] = useState(false);

  const [speakers, setSpeakers] = useState<Speaker[]>(() =>
    readLocal(STORAGE_KEYS.speakers, INITIAL_SPEAKERS),
  );
  const [sessions, setSessions] = useState<ScheduleSession[]>(() =>
    readLocal(STORAGE_KEYS.sessions, INITIAL_SESSIONS),
  );
  const [announcements, setAnnouncements] = useState<Announcement[]>(() =>
    readLocal(STORAGE_KEYS.announcements, INITIAL_ANNOUNCEMENTS),
  );
  const [partners, setPartners] = useState<Partner[]>(() =>
    readLocal(STORAGE_KEYS.partners, INITIAL_PARTNERS),
  );
  const [registrations, setRegistrations] = useState<Registration[]>(() =>
    readLocal(STORAGE_KEYS.registrations, INITIAL_REGISTRATIONS),
  );
  const [notifications, setNotifications] = useState<EmailNotification[]>(() =>
    readLocal(STORAGE_KEYS.notifications, INITIAL_NOTIFICATIONS),
  );
  const [memberProfile, setMemberProfile] = useState<UserProfile>(() =>
    readLocal(STORAGE_KEYS.profile, DEFAULT_GUEST_PROFILE),
  );

  // Auth listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (!nextUser) {
        setIsAdmin(false);
        setAuthReady(true);
        return;
      }

      let adminFlag =
        nextUser.emailVerified &&
        nextUser.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase();

      if (!adminFlag && nextUser.emailVerified) {
        try {
          const adminDoc = await getDoc(doc(db, 'admins', nextUser.uid));
          if (adminDoc.exists()) adminFlag = true;
        } catch {
          // ignore non-admin permission check
        }
      }

      setIsAdmin(adminFlag);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  // Public CMS collections live sync (read-only for visitors, writable by signed-in admins)
  useEffect(() => {
    const unsubSpeakers = onSnapshot(
      query(collection(db, 'speakers'), limit(60)),
      (snap) => {
        if (!snap.empty) {
          const rows = snap.docs
            .map((d) => {
              const data = d.data();
              return {
                id: d.id,
                name: String(data.name ?? ''),
                role: String(data.role ?? ''),
                organization: String(data.organization ?? ''),
                portfolio: data.portfolio as Speaker['portfolio'],
                day: data.day as Speaker['day'],
                bio: String(data.bio ?? ''),
                sessionTopic: String(data.sessionTopic ?? ''),
                statusNote: data.statusNote ? String(data.statusNote) : undefined,
                initials: String(data.initials ?? 'TC'),
                accentTone: (data.accentTone as Speaker['accentTone']) ?? 'navy',
                featured: Boolean(data.featured),
                order: Number(data.order ?? 99),
                createdAt: isoFromFirestore(data.createdAt),
                updatedAt: isoFromFirestore(data.updatedAt),
              };
            })
            .sort((a, b) => a.order - b.order);
          setSpeakers(rows);
          setCloudSynced(true);
        }
      },
      (err) => {
        console.warn('Speakers listener fallback to local catalog:', err.message);
      },
    );

    const unsubSessions = onSnapshot(
      query(collection(db, 'sessions'), limit(80)),
      (snap) => {
        if (!snap.empty) {
          const rows = snap.docs
            .map((d) => {
              const data = d.data();
              return {
                id: d.id,
                day: data.day as ScheduleSession['day'],
                dateLabel: String(data.dateLabel ?? ''),
                startTime: String(data.startTime ?? ''),
                endTime: String(data.endTime ?? ''),
                title: String(data.title ?? ''),
                description: String(data.description ?? ''),
                portfolio: data.portfolio as ScheduleSession['portfolio'],
                format: data.format as ScheduleSession['format'],
                venue: String(data.venue ?? ''),
                speakerName: data.speakerName ? String(data.speakerName) : undefined,
                capacity: Number(data.capacity ?? 120),
                order: Number(data.order ?? 99),
                createdAt: isoFromFirestore(data.createdAt),
                updatedAt: isoFromFirestore(data.updatedAt),
              };
            })
            .sort((a, b) => a.order - b.order);
          setSessions(rows);
          setCloudSynced(true);
        }
      },
      (err) => {
        console.warn('Sessions listener fallback to local catalog:', err.message);
      },
    );

    const unsubAnnouncements = onSnapshot(
      query(collection(db, 'announcements'), limit(50)),
      (snap) => {
        if (!snap.empty) {
          const rows = snap.docs
            .map((d) => {
              const data = d.data();
              return {
                id: d.id,
                title: String(data.title ?? ''),
                body: String(data.body ?? ''),
                audience: data.audience as Announcement['audience'],
                priority: data.priority as Announcement['priority'],
                authorName: String(data.authorName ?? 'TCF Secretariat'),
                pinned: Boolean(data.pinned),
                createdAt: isoFromFirestore(data.createdAt),
                updatedAt: isoFromFirestore(data.updatedAt),
              };
            })
            .sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.createdAt.localeCompare(a.createdAt));
          setAnnouncements(rows);
        }
      },
      (err) => {
        console.warn('Announcements listener fallback:', err.message);
      },
    );

    const unsubPartners = onSnapshot(
      query(collection(db, 'partners'), limit(50)),
      (snap) => {
        if (!snap.empty) {
          const rows = snap.docs
            .map((d) => {
              const data = d.data();
              return {
                id: d.id,
                name: String(data.name ?? ''),
                tier: data.tier as Partner['tier'],
                summary: String(data.summary ?? ''),
                website: data.website ? String(data.website) : undefined,
                portfolioAlignment: data.portfolioAlignment ? String(data.portfolioAlignment) : undefined,
                order: Number(data.order ?? 99),
                createdAt: isoFromFirestore(data.createdAt),
                updatedAt: isoFromFirestore(data.updatedAt),
              };
            })
            .sort((a, b) => a.order - b.order);
          setPartners(rows);
        }
      },
      (err) => {
        console.warn('Partners listener fallback:', err.message);
      },
    );

    return () => {
      unsubSpeakers();
      unsubSessions();
      unsubAnnouncements();
      unsubPartners();
    };
  }, []);

  // Authenticated private collections (registrations, notifications, user profile)
  useEffect(() => {
    if (!authReady || !user || !user.emailVerified) return;

    const regQuery = isAdmin
      ? query(collection(db, 'registrations'), limit(200))
      : query(collection(db, 'registrations'), where('ownerId', '==', user.uid), limit(50));

    const unsubRegs = onSnapshot(
      regQuery,
      (snap) => {
        if (!snap.empty || isAdmin) {
          const cloudRegs = snap.docs
            .map((d) => {
              const data = d.data();
              return {
                id: d.id,
                ownerId: String(data.ownerId ?? ''),
                ticketCode: String(data.ticketCode ?? ''),
                attendeeName: String(data.attendeeName ?? ''),
                email: String(data.email ?? ''),
                phone: data.phone ? String(data.phone) : undefined,
                schoolName: String(data.schoolName ?? ''),
                city: String(data.city ?? ''),
                roleType: data.roleType as Registration['roleType'],
                ticketTierId: data.ticketTierId as Registration['ticketTierId'],
                ticketTierName: String(data.ticketTierName ?? ''),
                quantity: Number(data.quantity ?? 1),
                delegateCount: Number(data.delegateCount ?? 1),
                portfolio: data.portfolio as PortfolioType,
                subtotalInr: Number(data.subtotalInr ?? 0),
                discountInr: Number(data.discountInr ?? 0),
                taxInr: Number(data.taxInr ?? 0),
                totalInr: Number(data.totalInr ?? 0),
                promoCode: data.promoCode ? String(data.promoCode) : undefined,
                paymentMethod: data.paymentMethod as PaymentMethod,
                paymentReference: String(data.paymentReference ?? ''),
                paymentStatus: data.paymentStatus as PaymentStatus,
                checkedIn: Boolean(data.checkedIn),
                checkedInAt: data.checkedInAt ? String(data.checkedInAt) : undefined,
                dietaryNotes: data.dietaryNotes ? String(data.dietaryNotes) : undefined,
                createdAt: isoFromFirestore(data.createdAt),
                updatedAt: isoFromFirestore(data.updatedAt),
              };
            })
            .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

          if (cloudRegs.length > 0) {
            setRegistrations(cloudRegs);
          }
        }
      },
      (err) => {
        console.warn('Registrations listener notice:', err.message);
      },
    );

    const notifQuery = isAdmin
      ? query(collection(db, 'notifications'), limit(200))
      : query(
          collection(db, 'notifications'),
          where('recipientUid', 'in', [user.uid, 'ALL_MEMBERS']),
          limit(60),
        );

    const unsubNotifs = onSnapshot(
      notifQuery,
      (snap) => {
        if (!snap.empty) {
          const rows = snap.docs
            .map((d) => {
              const data = d.data();
              return {
                id: d.id,
                recipientUid: String(data.recipientUid ?? ''),
                recipientEmail: String(data.recipientEmail ?? ''),
                recipientGroup: String(data.recipientGroup ?? ''),
                category: data.category as EmailNotification['category'],
                subject: String(data.subject ?? ''),
                body: String(data.body ?? ''),
                status: (data.status as EmailNotification['status']) ?? 'Delivered',
                ticketCode: data.ticketCode ? String(data.ticketCode) : undefined,
                sentBy: String(data.sentBy ?? 'TCF Secretariat'),
                createdAt: isoFromFirestore(data.createdAt),
              };
            })
            .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
          setNotifications(rows);
        }
      },
      (err) => {
        console.warn('Notifications listener notice:', err.message);
      },
    );

    const userRef = doc(db, 'users', user.uid);
    const unsubProfile = onSnapshot(
      userRef,
      async (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          setMemberProfile({
            uid: String(data.uid ?? user.uid),
            displayName: String(data.displayName ?? user.displayName ?? 'Delegate'),
            email: String(data.email ?? user.email ?? ''),
            role: data.role === 'admin' ? 'admin' : 'member',
            schoolName: data.schoolName ? String(data.schoolName) : '',
            portfolio: (data.portfolio as PortfolioType) ?? 'Planet First',
            savedSessionIds: Array.isArray(data.savedSessionIds)
              ? data.savedSessionIds.map(String)
              : [],
            impactProposalTitle: data.impactProposalTitle ? String(data.impactProposalTitle) : '',
            impactProposalSummary: data.impactProposalSummary
              ? String(data.impactProposalSummary)
              : '',
            charterSigned: Boolean(data.charterSigned),
            milestone30Done: Boolean(data.milestone30Done),
            milestone90Done: Boolean(data.milestone90Done),
            milestone180Done: Boolean(data.milestone180Done),
            createdAt: isoFromFirestore(data.createdAt),
            updatedAt: isoFromFirestore(data.updatedAt),
          });
        } else {
          const starter: Omit<UserProfile, 'createdAt' | 'updatedAt'> = {
            uid: user.uid,
            displayName: user.displayName || 'TCF Delegate',
            email: user.email || 'delegate@thecouncilforum.com',
            role: isAdmin ? 'admin' : 'member',
            schoolName: '',
            portfolio: 'Planet First',
            savedSessionIds: ['ses-d1-03', 'ses-d1-05', 'ses-d3-05'],
            impactProposalTitle: '',
            impactProposalSummary: '',
            charterSigned: false,
            milestone30Done: false,
            milestone90Done: false,
            milestone180Done: false,
          };
          try {
            await setDoc(userRef, {
              ...starter,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          } catch (err) {
            handleFirestoreError(err, OperationType.CREATE, `users/${user.uid}`);
          }
        }
      },
      (err) => {
        console.warn('User profile listener notice:', err.message);
      },
    );

    return () => {
      unsubRegs();
      unsubNotifs();
      unsubProfile();
    };
  }, [authReady, user, isAdmin]);

  // Persist local sandbox snapshots when offline/unauthenticated
  useEffect(() => {
    if (!cloudSynced) {
      writeLocal(STORAGE_KEYS.speakers, speakers);
      writeLocal(STORAGE_KEYS.sessions, sessions);
      writeLocal(STORAGE_KEYS.announcements, announcements);
      writeLocal(STORAGE_KEYS.partners, partners);
    }
  }, [cloudSynced, speakers, sessions, announcements, partners]);

  useEffect(() => {
    if (!user) {
      writeLocal(STORAGE_KEYS.registrations, registrations);
      writeLocal(STORAGE_KEYS.notifications, notifications);
      writeLocal(STORAGE_KEYS.profile, memberProfile);
    }
  }, [user, registrations, notifications, memberProfile]);

  const loginWithGoogle = useCallback(async () => {
    setAuthBusy(true);
    setAuthError(null);
    try {
      await signInWithGoogle();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to complete Google sign-in.';
      setAuthError(msg);
    } finally {
      setAuthBusy(false);
    }
  }, []);

  const logout = useCallback(async () => {
    await signOutUser();
  }, []);

  const registerAttendee = useCallback(
    async (input: RegistrationSubmitInput): Promise<Registration> => {
      const pricing = calculateOrderPricing(input.ticketTierId, input.quantity, input.promoCode);
      const id = safeDocId('reg');
      const ticketCode = generateTicketCode(input.ticketTierId);
      const paymentReference = generatePaymentReference(input.paymentMethod, input.cardLast4);
      const paymentStatus: PaymentStatus =
        input.paymentMethod === 'School Invoice' ? 'Invoice Pending' : 'Paid';
      const nowIso = new Date().toISOString();
      const ownerId = user?.uid ?? 'guest-delegate';

      const record: Registration = {
        id,
        ownerId,
        ticketCode,
        attendeeName: input.attendeeName.trim(),
        email: input.email.trim(),
        ...(input.phone?.trim() ? { phone: input.phone.trim() } : {}),
        schoolName: input.schoolName.trim(),
        city: input.city.trim(),
        roleType: input.roleType,
        ticketTierId: input.ticketTierId,
        ticketTierName: pricing.tier.name,
        quantity: pricing.quantity,
        delegateCount: pricing.delegateCount,
        portfolio: input.portfolio,
        subtotalInr: pricing.subtotalInr,
        discountInr: pricing.discountInr,
        taxInr: pricing.taxInr,
        totalInr: pricing.totalInr,
        ...(pricing.appliedPromo ? { promoCode: pricing.appliedPromo.code } : {}),
        paymentMethod: input.paymentMethod,
        paymentReference,
        paymentStatus,
        checkedIn: false,
        ...(input.dietaryNotes?.trim() ? { dietaryNotes: input.dietaryNotes.trim() } : {}),
        createdAt: nowIso,
        updatedAt: nowIso,
      };

      const confirmationNotif: EmailNotification = {
        id: safeDocId('ntf'),
        recipientUid: ownerId,
        recipientEmail: record.email,
        recipientGroup: record.roleType,
        category: paymentStatus === 'Paid' ? 'Payment Receipt' : 'Registration Confirmation',
        subject: `TCF 2027 Pass Confirmed (${ticketCode}) · ${record.schoolName}`,
        body: `Dear ${record.attendeeName},\n\nYour registration for The Council Forum 2026–2027 (7–9 February 2027, MRIS IB Sector 14, Faridabad) is confirmed.\n\nTicket Code: ${ticketCode}\nPass Tier: ${record.ticketTierName} (${record.delegateCount} delegate seat${record.delegateCount > 1 ? 's' : ''})\nAssigned Portfolio: ${record.portfolio}\nPayment Method: ${record.paymentMethod} (${paymentReference})\nStatus: ${paymentStatus}\nTotal Amount: ${formatInr(record.totalInr)} (incl. 18% GST)\n\nPresent your Ticket Code at MRIS IB Main Concourse on Sunday, 7 February 2027 between 10:00 and 12:00 to receive your Conference Passport and Welcome Kit.\n\nWarm regards,\nThe Council Forum 2026–2027 Secretariat`,
        status: 'Delivered',
        ticketCode,
        sentBy: 'TCF Automated Ticketing',
        createdAt: nowIso,
      };

      if (user && user.emailVerified) {
        try {
          const { id: _regId, createdAt: _c, updatedAt: _u, ...regPayload } = record;
          await setDoc(doc(db, 'registrations', id), {
            ...regPayload,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, `registrations/${id}`);
        }

        try {
          const { id: _nId, createdAt: _nc, ...notifPayload } = confirmationNotif;
          await setDoc(doc(db, 'notifications', confirmationNotif.id), {
            ...notifPayload,
            createdAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, `notifications/${confirmationNotif.id}`);
        }
      } else {
        setRegistrations((prev) => [record, ...prev]);
        setNotifications((prev) => [confirmationNotif, ...prev]);
      }

      return record;
    },
    [user],
  );

  const saveSpeaker = useCallback(
    async (input: Omit<Speaker, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }) => {
      const id = input.id || safeDocId('spk');
      const nowIso = new Date().toISOString();
      const cleaned: Speaker = {
        ...input,
        id,
        statusNote: input.statusNote?.trim() || undefined,
        createdAt: nowIso,
        updatedAt: nowIso,
      };

      if (user && isAdmin) {
        const existingItem = speakers.find((s) => s.id === id);
        const payload: Record<string, unknown> = {
          name: cleaned.name,
          role: cleaned.role,
          organization: cleaned.organization,
          portfolio: cleaned.portfolio,
          day: cleaned.day,
          bio: cleaned.bio,
          sessionTopic: cleaned.sessionTopic,
          initials: cleaned.initials,
          accentTone: cleaned.accentTone,
          featured: cleaned.featured,
          order: cleaned.order,
          updatedAt: serverTimestamp(),
        };
        if (cleaned.statusNote) payload.statusNote = cleaned.statusNote;
        try {
          if (existingItem && cloudSynced) {
            await updateDoc(doc(db, 'speakers', id), payload);
          } else {
            await setDoc(doc(db, 'speakers', id), {
              ...payload,
              createdAt: serverTimestamp(),
            });
          }
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, `speakers/${id}`);
        }
      } else {
        setSpeakers((prev) => {
          const exists = prev.some((s) => s.id === id);
          const next = exists ? prev.map((s) => (s.id === id ? cleaned : s)) : [...prev, cleaned];
          return next.sort((a, b) => a.order - b.order);
        });
      }
    },
    [user, isAdmin, speakers, cloudSynced],
  );

  const deleteSpeaker = useCallback(
    async (id: string) => {
      if (user && isAdmin && cloudSynced) {
        try {
          await deleteDoc(doc(db, 'speakers', id));
        } catch (err) {
          handleFirestoreError(err, OperationType.DELETE, `speakers/${id}`);
        }
      } else {
        setSpeakers((prev) => prev.filter((s) => s.id !== id));
      }
    },
    [user, isAdmin, cloudSynced],
  );

  const saveSession = useCallback(
    async (input: Omit<ScheduleSession, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }) => {
      const id = input.id || safeDocId('ses');
      const nowIso = new Date().toISOString();
      const cleaned: ScheduleSession = {
        ...input,
        id,
        speakerName: input.speakerName?.trim() || undefined,
        createdAt: nowIso,
        updatedAt: nowIso,
      };

      if (user && isAdmin) {
        const existingItem = sessions.find((s) => s.id === id);
        const payload: Record<string, unknown> = {
          day: cleaned.day,
          dateLabel: cleaned.dateLabel,
          startTime: cleaned.startTime,
          endTime: cleaned.endTime,
          title: cleaned.title,
          description: cleaned.description,
          portfolio: cleaned.portfolio,
          format: cleaned.format,
          venue: cleaned.venue,
          capacity: cleaned.capacity,
          order: cleaned.order,
          updatedAt: serverTimestamp(),
        };
        if (cleaned.speakerName) payload.speakerName = cleaned.speakerName;
        try {
          if (existingItem && cloudSynced) {
            await updateDoc(doc(db, 'sessions', id), payload);
          } else {
            await setDoc(doc(db, 'sessions', id), {
              ...payload,
              createdAt: serverTimestamp(),
            });
          }
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, `sessions/${id}`);
        }
      } else {
        setSessions((prev) => {
          const exists = prev.some((s) => s.id === id);
          const next = exists ? prev.map((s) => (s.id === id ? cleaned : s)) : [...prev, cleaned];
          return next.sort((a, b) => a.order - b.order);
        });
      }
    },
    [user, isAdmin, sessions, cloudSynced],
  );

  const deleteSession = useCallback(
    async (id: string) => {
      if (user && isAdmin && cloudSynced) {
        try {
          await deleteDoc(doc(db, 'sessions', id));
        } catch (err) {
          handleFirestoreError(err, OperationType.DELETE, `sessions/${id}`);
        }
      } else {
        setSessions((prev) => prev.filter((s) => s.id !== id));
      }
    },
    [user, isAdmin, cloudSynced],
  );

  const saveAnnouncement = useCallback(
    async (input: Omit<Announcement, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }) => {
      const id = input.id || safeDocId('ann');
      const nowIso = new Date().toISOString();
      const cleaned: Announcement = {
        ...input,
        id,
        createdAt: nowIso,
        updatedAt: nowIso,
      };

      if (user && isAdmin) {
        const existingItem = announcements.find((a) => a.id === id);
        const payload = {
          title: cleaned.title,
          body: cleaned.body,
          audience: cleaned.audience,
          priority: cleaned.priority,
          authorName: cleaned.authorName,
          pinned: cleaned.pinned,
          updatedAt: serverTimestamp(),
        };
        try {
          if (existingItem && cloudSynced) {
            await updateDoc(doc(db, 'announcements', id), payload);
          } else {
            await setDoc(doc(db, 'announcements', id), {
              ...payload,
              createdAt: serverTimestamp(),
            });
          }
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, `announcements/${id}`);
        }
      } else {
        setAnnouncements((prev) => {
          const exists = prev.some((a) => a.id === id);
          const next = exists ? prev.map((a) => (a.id === id ? cleaned : a)) : [cleaned, ...prev];
          return next.sort(
            (a, b) => Number(b.pinned) - Number(a.pinned) || b.createdAt.localeCompare(a.createdAt),
          );
        });
      }
    },
    [user, isAdmin, announcements, cloudSynced],
  );

  const deleteAnnouncement = useCallback(
    async (id: string) => {
      if (user && isAdmin && cloudSynced) {
        try {
          await deleteDoc(doc(db, 'announcements', id));
        } catch (err) {
          handleFirestoreError(err, OperationType.DELETE, `announcements/${id}`);
        }
      } else {
        setAnnouncements((prev) => prev.filter((a) => a.id !== id));
      }
    },
    [user, isAdmin, cloudSynced],
  );

  const savePartner = useCallback(
    async (input: Omit<Partner, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }) => {
      const id = input.id || safeDocId('prt');
      const nowIso = new Date().toISOString();
      const cleaned: Partner = {
        ...input,
        id,
        website: input.website?.trim() || undefined,
        portfolioAlignment: input.portfolioAlignment?.trim() || undefined,
        createdAt: nowIso,
        updatedAt: nowIso,
      };

      if (user && isAdmin) {
        const existingItem = partners.find((p) => p.id === id);
        const payload: Record<string, unknown> = {
          name: cleaned.name,
          tier: cleaned.tier,
          summary: cleaned.summary,
          order: cleaned.order,
          updatedAt: serverTimestamp(),
        };
        if (cleaned.website) payload.website = cleaned.website;
        if (cleaned.portfolioAlignment) payload.portfolioAlignment = cleaned.portfolioAlignment;
        try {
          if (existingItem && cloudSynced) {
            await updateDoc(doc(db, 'partners', id), payload);
          } else {
            await setDoc(doc(db, 'partners', id), {
              ...payload,
              createdAt: serverTimestamp(),
            });
          }
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, `partners/${id}`);
        }
      } else {
        setPartners((prev) => {
          const exists = prev.some((p) => p.id === id);
          const next = exists ? prev.map((p) => (p.id === id ? cleaned : p)) : [...prev, cleaned];
          return next.sort((a, b) => a.order - b.order);
        });
      }
    },
    [user, isAdmin, partners, cloudSynced],
  );

  const deletePartner = useCallback(
    async (id: string) => {
      if (user && isAdmin && cloudSynced) {
        try {
          await deleteDoc(doc(db, 'partners', id));
        } catch (err) {
          handleFirestoreError(err, OperationType.DELETE, `partners/${id}`);
        }
      } else {
        setPartners((prev) => prev.filter((p) => p.id !== id));
      }
    },
    [user, isAdmin, cloudSynced],
  );

  const toggleAttendeeCheckIn = useCallback(
    async (registrationId: string) => {
      const target = registrations.find((r) => r.id === registrationId);
      if (!target) return;
      const nextCheckedIn = !target.checkedIn;
      const nowIso = new Date().toISOString();

      if (user && isAdmin) {
        try {
          await updateDoc(doc(db, 'registrations', registrationId), {
            checkedIn: nextCheckedIn,
            checkedInAt: nextCheckedIn ? nowIso : '',
            updatedAt: serverTimestamp(),
          });
          if (nextCheckedIn) {
            const notifId = safeDocId('ntf');
            await setDoc(doc(db, 'notifications', notifId), {
              recipientUid: target.ownerId,
              recipientEmail: target.email,
              recipientGroup: target.roleType,
              category: 'Check-In Confirmation',
              subject: `Checked In: ${target.ticketCode} · Welcome to TCF 2027`,
              body: `Hello ${target.attendeeName},\n\nYour delegation (${target.schoolName} · ${target.delegateCount} pass${target.delegateCount > 1 ? 'es' : ''}) has been checked in at MRIS IB Main Concourse. Your Policy Playbook kit is ready at Desk A.`,
              status: 'Delivered',
              ticketCode: target.ticketCode,
              sentBy: user.displayName || 'TCF Check-In Desk',
              createdAt: serverTimestamp(),
            });
          }
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, `registrations/${registrationId}`);
        }
      } else {
        setRegistrations((prev) =>
          prev.map((r) =>
            r.id === registrationId
              ? {
                  ...r,
                  checkedIn: nextCheckedIn,
                  checkedInAt: nextCheckedIn ? nowIso : undefined,
                  updatedAt: nowIso,
                }
              : r,
          ),
        );
        if (nextCheckedIn) {
          const notif: EmailNotification = {
            id: safeDocId('ntf'),
            recipientUid: target.ownerId,
            recipientEmail: target.email,
            recipientGroup: target.roleType,
            category: 'Check-In Confirmation',
            subject: `Checked In: ${target.ticketCode} · Welcome to TCF 2027`,
            body: `Hello ${target.attendeeName},\n\nYour delegation (${target.schoolName} · ${target.delegateCount} pass${target.delegateCount > 1 ? 'es' : ''}) has been checked in at MRIS IB Main Concourse.`,
            status: 'Delivered',
            ticketCode: target.ticketCode,
            sentBy: 'TCF Check-In Desk',
            createdAt: nowIso,
          };
          setNotifications((prev) => [notif, ...prev]);
        }
      }
    },
    [registrations, user, isAdmin],
  );

  const updateRegistrationPaymentStatus = useCallback(
    async (registrationId: string, status: PaymentStatus) => {
      const nowIso = new Date().toISOString();
      if (user && isAdmin) {
        try {
          await updateDoc(doc(db, 'registrations', registrationId), {
            paymentStatus: status,
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, `registrations/${registrationId}`);
        }
      } else {
        setRegistrations((prev) =>
          prev.map((r) => (r.id === registrationId ? { ...r, paymentStatus: status, updatedAt: nowIso } : r)),
        );
      }
    },
    [user, isAdmin],
  );

  const resendConfirmationEmail = useCallback(
    async (registration: Registration) => {
      const id = safeDocId('ntf');
      const nowIso = new Date().toISOString();
      const notif: EmailNotification = {
        id,
        recipientUid: registration.ownerId,
        recipientEmail: registration.email,
        recipientGroup: registration.roleType,
        category: 'Registration Confirmation',
        subject: `Resent Pass & Receipt (${registration.ticketCode}) · The Council Forum 2027`,
        body: `Dear ${registration.attendeeName},\n\nAs requested, here is your duplicate delegate credential for ${registration.schoolName}.\n\nTicket Code: ${registration.ticketCode}\nSeats: ${registration.delegateCount}\nPortfolio: ${registration.portfolio}\nPayment Status: ${registration.paymentStatus} (${formatInr(registration.totalInr)})\n\nSee you on 7 February 2027 at MRIS IB Sector 14, Faridabad.`,
        status: 'Delivered',
        ticketCode: registration.ticketCode,
        sentBy: user?.displayName || 'TCF Secretariat Admin',
        createdAt: nowIso,
      };

      if (user && isAdmin) {
        try {
          const { id: _id, createdAt: _c, ...payload } = notif;
          await setDoc(doc(db, 'notifications', id), {
            ...payload,
            createdAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, `notifications/${id}`);
        }
      } else {
        setNotifications((prev) => [notif, ...prev]);
      }
    },
    [user, isAdmin],
  );

  const sendBroadcastEmail = useCallback(
    async (input: BroadcastInput) => {
      const id = safeDocId('ntf');
      const nowIso = new Date().toISOString();
      const recipientEmail =
        input.recipientGroup === 'All Delegates'
          ? 'all-delegates@thecouncilforum.com'
          : `${input.recipientGroup.toLowerCase().replace(/\s+/g, '-')}@thecouncilforum.com`;

      const notif: EmailNotification = {
        id,
        recipientUid: 'ALL_MEMBERS',
        recipientEmail,
        recipientGroup: input.recipientGroup,
        category: input.category,
        subject: input.subject.trim(),
        body: input.body.trim(),
        status: 'Delivered',
        sentBy: user?.displayName || 'TCF 2027 Secretariat',
        createdAt: nowIso,
      };

      if (user && isAdmin) {
        try {
          const { id: _id, createdAt: _c, ...payload } = notif;
          await setDoc(doc(db, 'notifications', id), {
            ...payload,
            createdAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, `notifications/${id}`);
        }
      } else {
        setNotifications((prev) => [notif, ...prev]);
      }
    },
    [user, isAdmin],
  );

  const toggleSavedSession = useCallback(
    async (sessionId: string) => {
      const exists = memberProfile.savedSessionIds.includes(sessionId);
      const nextIds = exists
        ? memberProfile.savedSessionIds.filter((id) => id !== sessionId)
        : [...memberProfile.savedSessionIds, sessionId].slice(0, 40);

      if (user && user.emailVerified) {
        try {
          await updateDoc(doc(db, 'users', user.uid), {
            savedSessionIds: nextIds,
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}`);
        }
      } else {
        setMemberProfile((prev) => ({
          ...prev,
          savedSessionIds: nextIds,
          updatedAt: new Date().toISOString(),
        }));
      }
    },
    [memberProfile.savedSessionIds, user],
  );

  const updateMemberProfile = useCallback(
    async (patch: Partial<UserProfile>) => {
      const allowedPatch: Partial<UserProfile> = {
        ...(patch.displayName !== undefined ? { displayName: patch.displayName } : {}),
        ...(patch.schoolName !== undefined ? { schoolName: patch.schoolName } : {}),
        ...(patch.portfolio !== undefined ? { portfolio: patch.portfolio } : {}),
        ...(patch.impactProposalTitle !== undefined
          ? { impactProposalTitle: patch.impactProposalTitle }
          : {}),
        ...(patch.impactProposalSummary !== undefined
          ? { impactProposalSummary: patch.impactProposalSummary }
          : {}),
        ...(patch.charterSigned !== undefined ? { charterSigned: patch.charterSigned } : {}),
        ...(patch.milestone30Done !== undefined ? { milestone30Done: patch.milestone30Done } : {}),
        ...(patch.milestone90Done !== undefined ? { milestone90Done: patch.milestone90Done } : {}),
        ...(patch.milestone180Done !== undefined
          ? { milestone180Done: patch.milestone180Done }
          : {}),
      };

      if (user && user.emailVerified) {
        try {
          await updateDoc(doc(db, 'users', user.uid), {
            ...allowedPatch,
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}`);
        }
      } else {
        setMemberProfile((prev) => ({
          ...prev,
          ...allowedPatch,
          updatedAt: new Date().toISOString(),
        }));
      }
    },
    [user],
  );

  const seedCloudCatalog = useCallback(async () => {
    if (!user || !isAdmin) return;
    try {
      const batch = writeBatch(db);
      for (const spk of speakers) {
        const { id, createdAt: _c, updatedAt: _u, ...rest } = spk;
        const clean: Record<string, unknown> = { ...rest };
        if (!clean.statusNote) delete clean.statusNote;
        batch.set(doc(db, 'speakers', id), {
          ...clean,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      for (const ses of sessions) {
        const { id, createdAt: _c, updatedAt: _u, ...rest } = ses;
        const clean: Record<string, unknown> = { ...rest };
        if (!clean.speakerName) delete clean.speakerName;
        batch.set(doc(db, 'sessions', id), {
          ...clean,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      for (const ann of announcements) {
        const { id, createdAt: _c, updatedAt: _u, ...rest } = ann;
        batch.set(doc(db, 'announcements', id), {
          ...rest,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      for (const prt of partners) {
        const { id, createdAt: _c, updatedAt: _u, ...rest } = prt;
        const clean: Record<string, unknown> = { ...rest };
        if (!clean.website) delete clean.website;
        if (!clean.portfolioAlignment) delete clean.portfolioAlignment;
        batch.set(doc(db, 'partners', id), {
          ...clean,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();
      setCloudSynced(true);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'batch-seed-catalog');
    }
  }, [user, isAdmin, speakers, sessions, announcements, partners]);

  const value = useMemo<ForumContextValue>(
    () => ({
      user,
      authReady,
      isAdmin,
      cloudSynced,
      authBusy,
      authError,
      loginWithGoogle,
      logout,
      speakers,
      sessions,
      announcements,
      partners,
      registrations,
      notifications,
      memberProfile,
      registerAttendee,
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
      toggleSavedSession,
      updateMemberProfile,
      seedCloudCatalog,
    }),
    [
      user,
      authReady,
      isAdmin,
      cloudSynced,
      authBusy,
      authError,
      loginWithGoogle,
      logout,
      speakers,
      sessions,
      announcements,
      partners,
      registrations,
      notifications,
      memberProfile,
      registerAttendee,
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
      toggleSavedSession,
      updateMemberProfile,
      seedCloudCatalog,
    ],
  );

  return <ForumContext.Provider value={value}>{children}</ForumContext.Provider>;
}

export function useForum() {
  const ctx = useContext(ForumContext);
  if (!ctx) throw new Error('useForum must be used inside ForumProvider');
  return ctx;
}
