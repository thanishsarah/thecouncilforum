import { TICKET_TIERS } from '../data/seedData';
import type { PaymentMethod, TicketTier, TicketTierId } from '../types/forum';

export interface PromoRule {
  code: string;
  label: string;
  type: 'percent' | 'flat';
  value: number;
}

export const PROMO_RULES: Record<string, PromoRule> = {
  IBSCHOOL2027: {
    code: 'IBSCHOOL2027',
    label: 'Invited IB Council Recognition (15% off)',
    type: 'percent',
    value: 15,
  },
  SCHOLARSHIP50: {
    code: 'SCHOLARSHIP50',
    label: 'TCF Equity Scholarship Grant (50% off)',
    type: 'percent',
    value: 50,
  },
  EARLYCOUNCIL: {
    code: 'EARLYCOUNCIL',
    label: 'Early Delegation Credit (₹1,500 off)',
    type: 'flat',
    value: 1500,
  },
};

export interface OrderPricing {
  tier: TicketTier;
  quantity: number;
  delegateCount: number;
  subtotalInr: number;
  discountInr: number;
  taxableInr: number;
  taxInr: number;
  totalInr: number;
  appliedPromo: PromoRule | null;
}

const GST_RATE = 0.18;

export function getTicketTier(tierId: TicketTierId): TicketTier {
  const found = TICKET_TIERS.find((t) => t.id === tierId);
  if (!found) {
    throw new Error(`Unknown ticket tier: ${tierId}`);
  }
  return found;
}

export function normalizePromoCode(raw?: string): string {
  return (raw ?? '').trim().toUpperCase();
}

export function calculateOrderPricing(
  tierId: TicketTierId,
  quantity: number,
  rawPromoCode?: string,
): OrderPricing {
  const safeQty = Math.max(1, Math.min(20, Math.floor(quantity || 1)));
  const tier = getTicketTier(tierId);
  const subtotalInr = tier.priceInr * safeQty;
  const delegateCount = tier.delegatesPerUnit * safeQty;

  const normalized = normalizePromoCode(rawPromoCode);
  const appliedPromo = normalized && PROMO_RULES[normalized] ? PROMO_RULES[normalized] : null;

  let discountInr = 0;
  if (appliedPromo) {
    discountInr =
      appliedPromo.type === 'percent'
        ? Math.round((subtotalInr * appliedPromo.value) / 100)
        : Math.min(subtotalInr, appliedPromo.value);
  }

  const taxableInr = Math.max(0, subtotalInr - discountInr);
  const taxInr = Math.round(taxableInr * GST_RATE);
  const totalInr = taxableInr + taxInr;

  return {
    tier,
    quantity: safeQty,
    delegateCount,
    subtotalInr,
    discountInr,
    taxableInr,
    taxInr,
    totalInr,
    appliedPromo,
  };
}

export function formatInr(amount: number): string {
  return `₹${Math.round(amount).toLocaleString('en-IN')}`;
}

export function validateLuhnCardNumber(raw: string): boolean {
  const digits = raw.replace(/\D/g, '');
  if (digits.length < 13 || digits.length > 19) return false;
  let sum = 0;
  let doubleNext = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let d = Number(digits[i]);
    if (doubleNext) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
    doubleNext = !doubleNext;
  }
  return sum % 10 === 0;
}

export function validateCardExpiry(expiry: string): boolean {
  const match = expiry.trim().match(/^(\d{2})\/(\d{2})$/);
  if (!match) return false;
  const month = Number(match[1]);
  const year = 2000 + Number(match[2]);
  if (month < 1 || month > 12) return false;
  return year >= 2026 && year <= 2040;
}

export function validateUpiId(upi: string): boolean {
  return /^[a-zA-Z0-9._-]{2,64}@[a-zA-Z0-9]{2,32}$/.test(upi.trim());
}

export interface PaymentValidationInput {
  method: PaymentMethod;
  cardNumber?: string;
  cardExpiry?: string;
  cardCvc?: string;
  cardHolder?: string;
  upiId?: string;
  billingPoNumber?: string;
}

export function validatePaymentInput(input: PaymentValidationInput): { valid: boolean; error?: string } {
  if (input.method === 'Card') {
    if (!input.cardHolder || input.cardHolder.trim().length < 2) {
      return { valid: false, error: 'Enter the cardholder name.' };
    }
    if (!validateLuhnCardNumber(input.cardNumber ?? '')) {
      return { valid: false, error: 'Enter a valid 16-digit card number.' };
    }
    if (!validateCardExpiry(input.cardExpiry ?? '')) {
      return { valid: false, error: 'Enter a valid expiry date (MM/YY).' };
    }
    if (!/^\d{3,4}$/.test((input.cardCvc ?? '').trim())) {
      return { valid: false, error: 'Enter a valid 3 or 4 digit CVC.' };
    }
    return { valid: true };
  }

  if (input.method === 'UPI') {
    if (!validateUpiId(input.upiId ?? '')) {
      return { valid: false, error: 'Enter a valid UPI ID (e.g. schoolcouncil@okaxis).' };
    }
    return { valid: true };
  }

  if (input.method === 'School Invoice') {
    if (!input.billingPoNumber || input.billingPoNumber.trim().length < 3) {
      return { valid: false, error: 'Enter an institutional Purchase Order or Billing Reference.' };
    }
    return { valid: true };
  }

  return { valid: false, error: 'Select a supported payment method.' };
}

export function generateTicketCode(tierId: TicketTierId, seedNumber?: number): string {
  const prefixMap: Record<TicketTierId, string> = {
    'school-delegation': 'DEL',
    'student-delegate': 'STU',
    'faculty-advisor': 'FAC',
    'observer-partner': 'OBS',
  };
  const suffix =
    typeof seedNumber === 'number'
      ? String(Math.abs(seedNumber) % 10000).padStart(4, '0')
      : String(Math.floor(1000 + Math.random() * 9000));
  return `TCF27-${prefixMap[tierId]}-${suffix}`;
}

export function generatePaymentReference(method: PaymentMethod, cardLast4?: string, seedNumber?: number): string {
  const num =
    typeof seedNumber === 'number'
      ? String(Math.abs(seedNumber) % 1000000).padStart(6, '0')
      : String(Math.floor(100000 + Math.random() * 900000));
  if (method === 'Card') {
    return `CARD-${(cardLast4 ?? '4242').slice(-4)}-${num.slice(0, 4)}`;
  }
  if (method === 'UPI') {
    return `UPI-TCF-${num}`;
  }
  return `INV-2027-${num.slice(0, 4)}`;
}
