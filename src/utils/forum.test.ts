import assert from 'node:assert/strict';
import test from 'node:test';
import { INITIAL_REGISTRATIONS, INITIAL_SESSIONS } from '../data/seedData';
import { computeForumAnalytics } from './analytics';
import { buildAttendeesCsv, detectScheduleConflicts, filterScheduleSessions } from './schedule';
import {
  calculateOrderPricing,
  generateTicketCode,
  validateCardExpiry,
  validateLuhnCardNumber,
  validatePaymentInput,
  validateUpiId,
} from './ticketing';

test('calculateOrderPricing applies official TCF 2026-2027 pricing, promo codes, and 18% GST accurately', () => {
  const base = calculateOrderPricing('school-delegation', 1);
  assert.equal(base.delegateCount, 5);
  assert.equal(base.subtotalInr, 10000);
  assert.equal(base.discountInr, 0);
  assert.equal(base.taxInr, 1800);
  assert.equal(base.totalInr, 11800);

  const discounted = calculateOrderPricing('school-delegation', 1, 'ibschool2027');
  assert.equal(discounted.discountInr, 1500);
  assert.equal(discounted.taxableInr, 8500);
  assert.equal(discounted.taxInr, 1530);
  assert.equal(discounted.totalInr, 10030);

  const scholarship = calculateOrderPricing('student-delegate', 2, 'SCHOLARSHIP50');
  assert.equal(scholarship.delegateCount, 2);
  assert.equal(scholarship.subtotalInr, 5000);
  assert.equal(scholarship.discountInr, 2500);
  assert.equal(scholarship.taxInr, 450);
  assert.equal(scholarship.totalInr, 2950);
});

test('payment validation checks Luhn card numbers, expiry, UPI IDs, and school invoices', () => {
  assert.equal(validateLuhnCardNumber('4242 4242 4242 4242'), true);
  assert.equal(validateLuhnCardNumber('4242 4242 4242 4241'), false);
  assert.equal(validateCardExpiry('02/28'), true);
  assert.equal(validateCardExpiry('13/28'), false);
  assert.equal(validateUpiId('council@okhdfcbank'), true);
  assert.equal(validateUpiId('invalid-upi'), false);

  assert.equal(
    validatePaymentInput({
      method: 'School Invoice',
      billingPoNumber: 'PO-MRIS-2027',
    }).valid,
    true,
  );
  assert.equal(
    validatePaymentInput({
      method: 'School Invoice',
      billingPoNumber: '12',
    }).valid,
    false,
  );

  assert.equal(generateTicketCode('school-delegation', 42), 'TCF27-DEL-0042');
});

test('computeForumAnalytics aggregates delegates, revenue, schools, and check-ins', () => {
  const snapshot = computeForumAnalytics(INITIAL_REGISTRATIONS);
  assert.equal(snapshot.totalOrders, 6);
  assert.equal(snapshot.totalDelegates, 19);
  assert.equal(snapshot.uniqueSchools, 6);
  assert.equal(snapshot.checkedInOrders, 3);
  assert.equal(snapshot.checkedInDelegates, 12);
  assert.equal(snapshot.checkInRatePct, 63);
  assert.equal(snapshot.pendingInvoiceInr, 2950);
  assert.equal(snapshot.collectedRevenueInr + snapshot.pendingInvoiceInr, snapshot.grossRevenueInr);
  assert.equal(snapshot.portfolioBreakdown.length, 3);
});

test('schedule filtering, conflict detection, and CSV export behave deterministically', () => {
  const day2Planet = filterScheduleSessions(INITIAL_SESSIONS, {
    day: 'Day 2',
    portfolio: 'Planet First',
  });
  assert.equal(day2Planet.length, 2);

  const overlap = detectScheduleConflicts([
    { ...INITIAL_SESSIONS[0], startTime: '09:00', endTime: '10:30' },
    { ...INITIAL_SESSIONS[1], startTime: '10:00', endTime: '11:00' },
  ]);
  assert.equal(overlap.length, 1);

  const csv = buildAttendeesCsv(INITIAL_REGISTRATIONS);
  assert.ok(csv.startsWith('Ticket Code,Attendee Name,Email'));
  assert.ok(csv.includes('"Oakridge International School, Hyderabad"'));
});
