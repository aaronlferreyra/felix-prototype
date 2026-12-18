import test from 'node:test';
import assert from 'node:assert/strict';
import {
  FICTITIOUS_TEST_BANK_ACCOUNTS,
  FICTITIOUS_TEST_CARDS,
  US_BANKS,
  calculateRemittanceQuote,
  detectCardBrand,
  evaluateBankPaymentOutcome,
  evaluatePaymentOutcome,
  formatCardNumber,
  getInitials,
  isAdultDob,
  isValidColombianAccount,
  isValidCvv,
  isValidEmail,
  isValidExpiry,
  isValidLuhn,
  isValidUsBankAccount,
  searchUsAddresses,
} from './remittance';

test('calculateRemittanceQuote computes exact $1 promo and $50 credit breakdown', () => {
  const oneDollar = calculateRemittanceQuote(1, true);
  assert.equal(oneDollar.amountUsd, 1);
  assert.equal(oneDollar.amountCop, 3590);
  assert.equal(oneDollar.promoDiscountUsd, 1);
  assert.equal(oneDollar.totalToPayUsd, 0);

  const fiftyDollars = calculateRemittanceQuote(50, true);
  assert.equal(fiftyDollars.amountUsd, 50);
  assert.equal(fiftyDollars.amountCop, 179500);
  assert.equal(fiftyDollars.promoDiscountUsd, 10);
  assert.equal(fiftyDollars.totalToPayUsd, 40);
});

test('getInitials returns RF for Radamel Falcao', () => {
  assert.equal(getInitials('Radamel Falcao'), 'RF');
  assert.equal(getInitials('RADAMEL FALCAO'), 'RF');
});

test('fictitious test cards pass Luhn and format cleanly', () => {
  assert.equal(isValidLuhn(FICTITIOUS_TEST_CARDS.usApproved.cardNumber), true);
  assert.equal(
    isValidLuhn(FICTITIOUS_TEST_CARDS.foreignDeclined.cardNumber),
    true
  );
  assert.equal(isValidLuhn('5500 0000 0000 4241'), false);
  assert.equal(
    formatCardNumber('5500000000004246'),
    '5500 0000 0000 4246'
  );
  assert.equal(detectCardBrand('5500000000004246'), 'mastercard');
  assert.equal(detectCardBrand('4111111111111111'), 'visa');
});

test('evaluatePaymentOutcome separates US approved cards from foreign declined cards', () => {
  assert.equal(
    evaluatePaymentOutcome(FICTITIOUS_TEST_CARDS.usApproved.cardNumber),
    'APPROVED'
  );
  assert.equal(
    evaluatePaymentOutcome(FICTITIOUS_TEST_CARDS.foreignDeclined.cardNumber),
    'REJECTED_NON_US_CARD'
  );
});

test('expiry, CVV, email, account number, and 18+ DOB validations work', () => {
  const refNow = new Date(2026, 11, 1); // Dec 2026
  assert.equal(isValidExpiry('06 / 30', refNow), true);
  assert.equal(isValidExpiry('01 / 25', refNow), false);
  assert.equal(isValidExpiry('13 / 30', refNow), false);

  assert.equal(isValidCvv('842', 'mastercard'), true);
  assert.equal(isValidCvv('84', 'mastercard'), false);
  assert.equal(isValidCvv('1234', 'amex'), true);

  assert.equal(isAdultDob('15', '05', '1995', refNow), true);
  assert.equal(isAdultDob('15', '05', '2012', refNow), false);

  assert.equal(isValidEmail('aaron@ejemplo.com'), true);
  assert.equal(isValidEmail('aaron@ejemplo'), false);

  assert.equal(isValidColombianAccount('483-000056-73'), true);
  assert.equal(isValidColombianAccount('12345'), false);
});

test('searchUsAddresses filters Miami Brickell addresses', () => {
  const results = searchUsAddresses('Brickell');
  assert.ok(results.length >= 2);
  assert.equal(results[0].zipCode, '33131');
});

test('US bank list, 3 bank presets, and bank outcome rules work properly', () => {
  assert.ok(US_BANKS.length >= 10);
  assert.ok(US_BANKS.includes('Bank of America'));
  assert.ok(US_BANKS.includes('JPMorgan Chase'));
  assert.ok(US_BANKS.includes('Wells Fargo'));

  assert.equal(
    isValidUsBankAccount(FICTITIOUS_TEST_BANK_ACCOUNTS.approved.accountNumber),
    true
  );
  assert.equal(
    isValidUsBankAccount(FICTITIOUS_TEST_BANK_ACCOUNTS.rejected.accountNumber),
    true
  );
  assert.equal(
    isValidUsBankAccount(FICTITIOUS_TEST_BANK_ACCOUNTS.pending.accountNumber),
    true
  );
  assert.equal(isValidUsBankAccount('123456'), true);
  assert.equal(isValidUsBankAccount('12345'), false);
  assert.equal(isValidUsBankAccount('123456789012345678'), false);
  assert.equal(isValidUsBankAccount('abc'), false);

  assert.equal(
    evaluateBankPaymentOutcome(FICTITIOUS_TEST_BANK_ACCOUNTS.approved.bankName),
    'APPROVED'
  );
  assert.equal(
    evaluateBankPaymentOutcome(FICTITIOUS_TEST_BANK_ACCOUNTS.rejected.bankName),
    'REJECTED_BANK'
  );
  assert.equal(
    evaluateBankPaymentOutcome(FICTITIOUS_TEST_BANK_ACCOUNTS.pending.bankName),
    'PENDING'
  );
});
