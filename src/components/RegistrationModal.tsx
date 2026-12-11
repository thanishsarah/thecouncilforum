import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  CreditCard,
  Lock,
  Smartphone,
  X,
} from 'lucide-react';
import { useForum } from '../context/ForumContext';
import { EVENT_META, TICKET_TIERS } from '../data/seedData';
import type {
  AttendeeRoleType,
  PaymentMethod,
  PortfolioType,
  Registration,
  TicketTierId,
} from '../types/forum';
import {
  calculateOrderPricing,
  formatInr,
  PROMO_RULES,
  validatePaymentInput,
} from '../utils/ticketing';
import { PassMatrixCode } from './TcfArtwork';

interface RegistrationModalProps {
  open: boolean;
  initialTierId?: TicketTierId;
  onClose: () => void;
  onGoToPortal: () => void;
}

export function RegistrationModal({
  open,
  initialTierId = 'school-delegation',
  onClose,
  onGoToPortal,
}: RegistrationModalProps) {
  const { user, registerAttendee } = useForum();

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [tierId, setTierId] = useState<TicketTierId>(initialTierId);
  const [quantity, setQuantity] = useState(1);
  const [portfolio, setPortfolio] = useState<PortfolioType>('Planet First');
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromoCode, setAppliedPromoCode] = useState('');
  const [promoFeedback, setPromoFeedback] = useState<string | null>(null);

  // Step 2: Attendee details
  const [attendeeName, setAttendeeName] = useState(user?.displayName ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [phone, setPhone] = useState('');
  const [schoolName, setSchoolName] = useState('');
  const [city, setCity] = useState('');
  const [roleType, setRoleType] = useState<AttendeeRoleType>('School Delegation Lead');
  const [dietaryNotes, setDietaryNotes] = useState('');

  // Step 3: Payment
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Card');
  const [cardHolder, setCardHolder] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvc, setCardCvc] = useState('');
  const [upiId, setUpiId] = useState('');
  const [billingPoNumber, setBillingPoNumber] = useState('');

  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirmedReg, setConfirmedReg] = useState<Registration | null>(null);

  const pricing = useMemo(
    () => calculateOrderPricing(tierId, quantity, appliedPromoCode),
    [tierId, quantity, appliedPromoCode],
  );

  if (!open) return null;

  const handleApplyPromo = () => {
    const code = promoInput.trim().toUpperCase();
    if (!code) {
      setAppliedPromoCode('');
      setPromoFeedback(null);
      return;
    }
    if (PROMO_RULES[code]) {
      setAppliedPromoCode(code);
      setPromoFeedback(`Applied: ${PROMO_RULES[code].label}`);
    } else {
      setAppliedPromoCode('');
      setPromoFeedback('Unrecognized code. Try IBSCHOOL2027, SCHOLARSHIP50, or EARLYCOUNCIL.');
    }
  };

  const handleTierSelect = (nextTier: TicketTierId) => {
    setTierId(nextTier);
    if (nextTier === 'school-delegation') setRoleType('School Delegation Lead');
    else if (nextTier === 'student-delegate') setRoleType('Student Delegate');
    else if (nextTier === 'faculty-advisor') setRoleType('Faculty Advisor');
    else setRoleType('Partner / Observer');
  };

  const goToStep3 = () => {
    if (attendeeName.trim().length < 2) {
      setError('Please enter the primary attendee or delegation lead name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address for digital ticket delivery.');
      return;
    }
    if (schoolName.trim().length < 2) {
      setError('Please enter your school or organization name.');
      return;
    }
    if (city.trim().length < 2) {
      setError('Please enter your city.');
      return;
    }
    setError(null);
    if (!cardHolder) setCardHolder(attendeeName.trim());
    setStep(3);
  };

  const handleCompletePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    const check = validatePaymentInput({
      method: paymentMethod,
      cardHolder,
      cardNumber,
      cardExpiry,
      cardCvc,
      upiId,
      billingPoNumber,
    });
    if (!check.valid) {
      setError(check.error ?? 'Please check your payment details.');
      return;
    }

    setError(null);
    setSubmitting(true);
    try {
      const reg = await registerAttendee({
        attendeeName,
        email,
        phone,
        schoolName,
        city,
        roleType,
        ticketTierId: tierId,
        quantity,
        portfolio,
        promoCode: appliedPromoCode || undefined,
        paymentMethod,
        cardLast4: cardNumber.replace(/\D/g, '').slice(-4),
        dietaryNotes,
      });
      setConfirmedReg(reg);
      setStep(4);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to process registration right now.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetAndClose = () => {
    setStep(1);
    setError(null);
    setConfirmedReg(null);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reg-modal-title"
    >
      <div className="bg-white border border-black/12 rounded-[2px] max-w-4xl w-full max-h-[92vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 z-10 bg-white border-b border-black/10 px-6 sm:px-8 py-5 flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-[#004587]">
              The Council Forum 2027 · Delegation Registration
            </p>
            <h2
              id="reg-modal-title"
              className="mt-1 text-xl sm:text-2xl font-light tracking-[-0.02em] text-[#0A0A0A]"
            >
              {step === 1 && 'Select Passes & Governance Portfolio'}
              {step === 2 && 'Delegation & Attendee Details'}
              {step === 3 && 'Payment Processing'}
              {step === 4 && 'Registration Confirmed'}
            </h2>
          </div>
          <button
            type="button"
            onClick={handleResetAndClose}
            aria-label="Close registration checkout"
            className="p-2 text-[#71717A] hover:text-[#0A0A0A] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Hairline Step Rail */}
        {step < 4 && (
          <div className="border-b border-black/8 px-6 sm:px-8 py-3 flex items-center gap-8 text-xs">
            {[
              { n: 1, label: '01 Passes' },
              { n: 2, label: '02 Delegate Info' },
              { n: 3, label: '03 Payment' },
            ].map((s) => (
              <span
                key={s.n}
                className={`tabular-nums ${
                  step === s.n
                    ? 'font-medium text-[#004587]'
                    : step > s.n
                      ? 'text-[#0A0A0A]'
                      : 'text-[#A1A1AA]'
                }`}
              >
                {s.label}
              </span>
            ))}
          </div>
        )}

        <div className="p-6 sm:p-8">
          {error && (
            <div
              role="alert"
              className="mb-6 text-sm text-[#B91C1C] bg-[#FEF2F2] border border-[#FECACA] px-4 py-3"
            >
              {error}
            </div>
          )}

          {/* STEP 1: TICKET SELECTION */}
          {step === 1 && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-7 divide-y divide-black/10 border-y border-black/10">
                {TICKET_TIERS.map((tier) => {
                  const selected = tierId === tier.id;
                  return (
                    <button
                      key={tier.id}
                      type="button"
                      onClick={() => handleTierSelect(tier.id)}
                      className={`w-full text-left py-5 px-4 transition-colors cursor-pointer ${
                        selected ? 'bg-[#F4FAFE]' : 'bg-white hover:bg-[#FAFAFA]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <p className="text-xs font-medium text-[#004587]">{tier.audienceLabel}</p>
                          <h3 className="mt-1 text-base font-medium text-[#0A0A0A]">{tier.name}</h3>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="text-lg font-normal text-[#0A0A0A] tabular-nums">
                            {formatInr(tier.priceInr)}
                          </p>
                          <p className="text-[11px] text-[#71717A]">+ 18% GST</p>
                        </div>
                      </div>
                      <p className="mt-2 text-xs text-[#52525B] leading-relaxed">
                        {tier.description}
                      </p>
                    </button>
                  );
                })}
              </div>

              {/* Right Summary Column */}
              <div className="lg:col-span-5 bg-[#FAFAFA] border border-black/10 p-6 flex flex-col justify-between space-y-6">
                <div className="space-y-5">
                  <div className="grid grid-cols-2 gap-3.5">
                    <div>
                      <label htmlFor="reg-qty" className="block text-xs font-medium text-[#3F3F46]">
                        Quantity
                      </label>
                      <input
                        id="reg-qty"
                        type="number"
                        min={1}
                        max={10}
                        value={quantity}
                        onChange={(e) =>
                          setQuantity(Math.max(1, Math.min(10, Number(e.target.value) || 1)))
                        }
                        className="mt-1.5 w-full px-3 py-2 text-sm tabular-nums rounded-[2px] border border-black/15 bg-white"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="reg-portfolio"
                        className="block text-xs font-medium text-[#3F3F46]"
                      >
                        Portfolio Track
                      </label>
                      <select
                        id="reg-portfolio"
                        value={portfolio}
                        onChange={(e) => setPortfolio(e.target.value as PortfolioType)}
                        className="mt-1.5 w-full px-3 py-2 text-sm rounded-[2px] border border-black/15 bg-white"
                      >
                        <option value="Planet First">Planet First</option>
                        <option value="Human First">Human First</option>
                        <option value="Education First">Education First</option>
                      </select>
                    </div>
                  </div>

                  {/* Promo Code */}
                  <div>
                    <label htmlFor="reg-promo" className="block text-xs font-medium text-[#3F3F46]">
                      IB Council / Scholarship Code
                    </label>
                    <div className="mt-1.5 flex gap-2">
                      <input
                        id="reg-promo"
                        type="text"
                        value={promoInput}
                        onChange={(e) => setPromoInput(e.target.value)}
                        placeholder="e.g. IBSCHOOL2027"
                        className="flex-1 px-3 py-2 text-sm uppercase rounded-[2px] border border-black/15 bg-white"
                      />
                      <button
                        type="button"
                        onClick={handleApplyPromo}
                        className="px-4 py-2 rounded-[2px] border border-[#004587] text-[#004587] text-xs font-medium hover:bg-[#004587] hover:text-white transition-colors cursor-pointer"
                      >
                        Apply
                      </button>
                    </div>
                    {promoFeedback ? (
                      <p className="mt-1.5 text-xs text-[#004587]">{promoFeedback}</p>
                    ) : (
                      <p className="mt-1.5 text-[11px] text-[#71717A]">
                        Codes: IBSCHOOL2027 · SCHOLARSHIP50
                      </p>
                    )}
                  </div>

                  {/* Order Math */}
                  <div className="pt-4 border-t border-black/10 space-y-2 text-sm">
                    <div className="flex justify-between items-start gap-4 text-[#52525B]">
                      <span>
                        {pricing.tier.name} × {pricing.quantity} ({pricing.delegateCount} seats)
                      </span>
                      <span className="tabular-nums shrink-0">{formatInr(pricing.subtotalInr)}</span>
                    </div>
                    {pricing.discountInr > 0 && (
                      <div className="flex justify-between text-[#15803D]">
                        <span>Discount ({pricing.appliedPromo?.code})</span>
                        <span className="tabular-nums">-{formatInr(pricing.discountInr)}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-[#52525B]">
                      <span>GST (18%)</span>
                      <span className="tabular-nums">{formatInr(pricing.taxInr)}</span>
                    </div>
                    <div className="pt-3 border-t border-black/10 flex justify-between text-base font-medium text-[#0A0A0A]">
                      <span>Total Payable</span>
                      <span className="tabular-nums text-[#004587]">
                        {formatInr(pricing.totalInr)}
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setError(null);
                    setStep(2);
                  }}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-[2px] bg-[#004587] text-white text-sm font-medium hover:bg-[#003366] transition-colors cursor-pointer"
                >
                  <span>Continue to Delegate Details</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: DELEGATE & SCHOOL INFO */}
          {step === 2 && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="att-name" className="block text-xs font-medium text-[#3F3F46]">
                    Primary Attendee / Delegation Lead Name
                  </label>
                  <input
                    id="att-name"
                    type="text"
                    required
                    value={attendeeName}
                    onChange={(e) => setAttendeeName(e.target.value)}
                    placeholder="e.g. Dr. Nandini Rao"
                    className="mt-1.5 w-full px-3.5 py-2.5 text-sm rounded-[2px] border border-black/15 focus:outline-none focus:border-[#004587]"
                  />
                </div>
                <div>
                  <label htmlFor="att-email" className="block text-xs font-medium text-[#3F3F46]">
                    Official Email (Pass &amp; Receipt Delivery)
                  </label>
                  <input
                    id="att-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="advisor@ibschool.edu.in"
                    className="mt-1.5 w-full px-3.5 py-2.5 text-sm rounded-[2px] border border-black/15 focus:outline-none focus:border-[#004587]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="att-school" className="block text-xs font-medium text-[#3F3F46]">
                    IB World School / Organization
                  </label>
                  <input
                    id="att-school"
                    type="text"
                    required
                    value={schoolName}
                    onChange={(e) => setSchoolName(e.target.value)}
                    placeholder="e.g. Pathways World School, Gurugram"
                    className="mt-1.5 w-full px-3.5 py-2.5 text-sm rounded-[2px] border border-black/15 focus:outline-none focus:border-[#004587]"
                  />
                </div>
                <div>
                  <label htmlFor="att-city" className="block text-xs font-medium text-[#3F3F46]">
                    City
                  </label>
                  <input
                    id="att-city"
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="e.g. Faridabad / New Delhi"
                    className="mt-1.5 w-full px-3.5 py-2.5 text-sm rounded-[2px] border border-black/15 focus:outline-none focus:border-[#004587]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="att-phone" className="block text-xs font-medium text-[#3F3F46]">
                    Contact Phone (Optional)
                  </label>
                  <input
                    id="att-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98110 00000"
                    className="mt-1.5 w-full px-3.5 py-2.5 text-sm rounded-[2px] border border-black/15 focus:outline-none focus:border-[#004587]"
                  />
                </div>
                <div>
                  <label htmlFor="att-role" className="block text-xs font-medium text-[#3F3F46]">
                    Delegation Role
                  </label>
                  <select
                    id="att-role"
                    value={roleType}
                    onChange={(e) => setRoleType(e.target.value as AttendeeRoleType)}
                    className="mt-1.5 w-full px-3.5 py-2.5 text-sm rounded-[2px] border border-black/15 bg-white focus:outline-none focus:border-[#004587]"
                  >
                    <option value="School Delegation Lead">School Delegation Lead</option>
                    <option value="Student Delegate">Student Delegate</option>
                    <option value="Faculty Advisor">Faculty Advisor</option>
                    <option value="Partner / Observer">Partner / Observer</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="att-diet" className="block text-xs font-medium text-[#3F3F46]">
                  Dietary or Accessibility Notes (Optional)
                </label>
                <input
                  id="att-diet"
                  type="text"
                  value={dietaryNotes}
                  onChange={(e) => setDietaryNotes(e.target.value)}
                  placeholder="e.g. Vegetarian meals, nut allergy, wheelchair access"
                  className="mt-1.5 w-full px-3.5 py-2.5 text-sm rounded-[2px] border border-black/15 focus:outline-none focus:border-[#004587]"
                />
              </div>

              <div className="pt-5 border-t border-black/10 flex items-center justify-between gap-4">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-[2px] border border-black/15 text-sm font-medium text-[#3F3F46] hover:border-[#004587] cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back</span>
                </button>
                <button
                  type="button"
                  onClick={goToStep3}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-[2px] bg-[#004587] text-white text-sm font-medium hover:bg-[#003366] cursor-pointer"
                >
                  <span>Continue to Payment ({formatInr(pricing.totalInr)})</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: INTEGRATED PAYMENT PROCESSING */}
          {step === 3 && (
            <form onSubmit={handleCompletePayment} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-7 space-y-5">
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { id: 'Card' as PaymentMethod, label: 'Credit / Debit', icon: CreditCard },
                    { id: 'UPI' as PaymentMethod, label: 'UPI Instant', icon: Smartphone },
                    { id: 'School Invoice' as PaymentMethod, label: 'School Invoice', icon: Building2 },
                  ].map((m) => {
                    const Icon = m.icon;
                    const active = paymentMethod === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => {
                          setPaymentMethod(m.id);
                          setError(null);
                        }}
                        className={`p-3.5 rounded-[2px] border text-left transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#F4FAFE] border-[#004587] text-[#004587]'
                            : 'bg-white border-black/12 text-[#52525B] hover:border-black/30'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                        <p className="mt-2 text-xs font-medium">{m.label}</p>
                      </button>
                    );
                  })}
                </div>

                {paymentMethod === 'Card' && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-medium text-[#3F3F46]">Card Payment Details</p>
                      <button
                        type="button"
                        onClick={() => {
                          setCardHolder(attendeeName || 'Delegation Lead');
                          setCardNumber('4242 4242 4242 4242');
                          setCardExpiry('02/28');
                          setCardCvc('424');
                        }}
                        className="text-xs font-medium text-[#004587] hover:underline cursor-pointer"
                      >
                        Fill Test Card
                      </button>
                    </div>
                    <div>
                      <label htmlFor="pay-holder" className="block text-xs font-medium text-[#3F3F46]">
                        Cardholder Name
                      </label>
                      <input
                        id="pay-holder"
                        type="text"
                        required
                        value={cardHolder}
                        onChange={(e) => setCardHolder(e.target.value)}
                        className="mt-1.5 w-full px-3.5 py-2.5 text-sm rounded-[2px] border border-black/15"
                      />
                    </div>
                    <div>
                      <label htmlFor="pay-card" className="block text-xs font-medium text-[#3F3F46]">
                        Card Number
                      </label>
                      <input
                        id="pay-card"
                        type="text"
                        inputMode="numeric"
                        required
                        value={cardNumber}
                        onChange={(e) => setCardNumber(e.target.value)}
                        placeholder="4242 4242 4242 4242"
                        className="mt-1.5 w-full px-3.5 py-2.5 text-sm tabular-nums rounded-[2px] border border-black/15"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3.5">
                      <div>
                        <label htmlFor="pay-exp" className="block text-xs font-medium text-[#3F3F46]">
                          Expiry (MM/YY)
                        </label>
                        <input
                          id="pay-exp"
                          type="text"
                          required
                          value={cardExpiry}
                          onChange={(e) => setCardExpiry(e.target.value)}
                          placeholder="02/28"
                          className="mt-1.5 w-full px-3.5 py-2.5 text-sm tabular-nums rounded-[2px] border border-black/15"
                        />
                      </div>
                      <div>
                        <label htmlFor="pay-cvc" className="block text-xs font-medium text-[#3F3F46]">
                          CVC
                        </label>
                        <input
                          id="pay-cvc"
                          type="password"
                          maxLength={4}
                          required
                          value={cardCvc}
                          onChange={(e) => setCardCvc(e.target.value)}
                          placeholder="424"
                          className="mt-1.5 w-full px-3.5 py-2.5 text-sm tabular-nums rounded-[2px] border border-black/15"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {paymentMethod === 'UPI' && (
                  <div>
                    <label htmlFor="pay-upi" className="block text-xs font-medium text-[#3F3F46]">
                      Verified UPI ID
                    </label>
                    <input
                      id="pay-upi"
                      type="text"
                      required
                      value={upiId}
                      onChange={(e) => setUpiId(e.target.value)}
                      placeholder="schoolaccounts@okhdfcbank"
                      className="mt-1.5 w-full px-3.5 py-2.5 text-sm rounded-[2px] border border-black/15"
                    />
                    <p className="mt-2 text-xs text-[#71717A]">
                      Instant settlement via NPCI UPI gateway with immediate digital credential
                      issuance.
                    </p>
                  </div>
                )}

                {paymentMethod === 'School Invoice' && (
                  <div>
                    <label htmlFor="pay-po" className="block text-xs font-medium text-[#3F3F46]">
                      Institutional Purchase Order / Accounts Reference
                    </label>
                    <input
                      id="pay-po"
                      type="text"
                      required
                      value={billingPoNumber}
                      onChange={(e) => setBillingPoNumber(e.target.value)}
                      placeholder="e.g. PO-IB-2027-042"
                      className="mt-1.5 w-full px-3.5 py-2.5 text-sm rounded-[2px] border border-black/15"
                    />
                    <p className="mt-2 text-xs text-[#71717A]">
                      Seats are reserved immediately and marked Invoice Pending until settled by
                      your school accounts office via NEFT/RTGS.
                    </p>
                  </div>
                )}

                <p className="text-xs text-[#71717A] flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-[#004587]" />
                  <span>Encrypted processing · Automated email confirmation upon completion.</span>
                </p>
              </div>

              {/* Order Summary */}
              <div className="lg:col-span-5 bg-[#FAFAFA] border border-black/10 p-6 flex flex-col justify-between space-y-6">
                <div className="space-y-2.5 text-sm">
                  <p className="text-xs font-medium text-[#004587]">Order Summary</p>
                  <p className="font-medium text-[#0A0A0A]">{schoolName}</p>
                  <p className="text-xs text-[#52525B]">
                    {attendeeName} · {portfolio} · {pricing.delegateCount} seat
                    {pricing.delegateCount > 1 ? 's' : ''}
                  </p>

                  <div className="pt-3 border-t border-black/10 space-y-1.5">
                    <div className="flex justify-between text-[#52525B]">
                      <span>Subtotal</span>
                      <span className="tabular-nums">{formatInr(pricing.subtotalInr)}</span>
                    </div>
                    {pricing.discountInr > 0 && (
                      <div className="flex justify-between text-[#15803D]">
                        <span>Discount</span>
                        <span className="tabular-nums">-{formatInr(pricing.discountInr)}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-[#52525B]">
                      <span>GST (18%)</span>
                      <span className="tabular-nums">{formatInr(pricing.taxInr)}</span>
                    </div>
                    <div className="pt-2.5 border-t border-black/10 flex justify-between font-medium text-base text-[#0A0A0A]">
                      <span>Total Due</span>
                      <span className="tabular-nums text-[#004587]">
                        {formatInr(pricing.totalInr)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="space-y-2.5">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-3.5 px-5 rounded-[2px] bg-[#004587] text-white text-sm font-medium hover:bg-[#003366] disabled:opacity-60 transition-colors cursor-pointer"
                  >
                    {submitting
                      ? 'Processing...'
                      : paymentMethod === 'School Invoice'
                        ? `Confirm & Issue Invoice (${formatInr(pricing.totalInr)})`
                        : `Pay ${formatInr(pricing.totalInr)} & Issue Pass`}
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="w-full py-2 text-xs font-medium text-[#71717A] hover:text-[#0A0A0A] cursor-pointer"
                  >
                    Back to Delegate Info
                  </button>
                </div>
              </div>
            </form>
          )}

          {/* STEP 4: DIGITAL PASS & EMAIL CONFIRMATION */}
          {step === 4 && confirmedReg && (
            <div className="space-y-6">
              <div className="p-4 border border-[#BBF7D0] bg-[#F0FDF4] flex items-start gap-3 text-sm text-[#166534]">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium">Registration &amp; Payment Recorded</p>
                  <p className="mt-0.5 text-xs">
                    Confirmation email and payment receipt dispatched to{' '}
                    <span className="font-medium">{confirmedReg.email}</span>.
                  </p>
                </div>
              </div>

              <div className="border border-black/15 bg-white">
                <div className="bg-[#004587] text-white px-6 py-4 flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-3.5">
                    <div className="bg-white px-2.5 py-1.5">
                      <img
                        src={EVENT_META.logoUrl}
                        alt="The Council Forum"
                        className="h-8 w-auto object-contain"
                      />
                    </div>
                    <div>
                      <p className="text-[11px] text-[#2FB4E9] font-medium">
                        Official Digital Credential · 7–9 Feb 2027
                      </p>
                      <p className="text-sm font-medium">TCF 2026–2027 · MRIS IB Faridabad</p>
                    </div>
                  </div>
                  <span className="text-xs font-medium tracking-wider border border-white/25 px-3 py-1 tabular-nums">
                    {confirmedReg.ticketCode}
                  </span>
                </div>

                <div className="p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
                  <div className="space-y-1.5 text-sm">
                    <p className="text-xl font-normal text-[#0A0A0A]">
                      {confirmedReg.attendeeName}
                    </p>
                    <p className="text-[#52525B]">
                      {confirmedReg.schoolName} · {confirmedReg.city}
                    </p>
                    <p className="text-xs text-[#71717A]">
                      {confirmedReg.ticketTierName} ({confirmedReg.delegateCount} seat
                      {confirmedReg.delegateCount > 1 ? 's' : ''}) · {confirmedReg.portfolio}
                    </p>
                    <p className="pt-2 text-xs font-medium text-[#004587] tabular-nums">
                      Payment: {confirmedReg.paymentStatus} · {confirmedReg.paymentMethod} (
                      {confirmedReg.paymentReference}) · {formatInr(confirmedReg.totalInr)}
                    </p>
                  </div>
                  <PassMatrixCode code={confirmedReg.ticketCode} />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleResetAndClose}
                  className="px-5 py-2.5 rounded-[2px] border border-black/15 text-sm font-medium text-[#3F3F46] hover:border-[#004587] cursor-pointer"
                >
                  Return to Website
                </button>
                <button
                  type="button"
                  onClick={() => {
                    handleResetAndClose();
                    onGoToPortal();
                  }}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-[2px] bg-[#004587] text-white text-sm font-medium hover:bg-[#003366] cursor-pointer"
                >
                  <span>Open Member Portal</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
