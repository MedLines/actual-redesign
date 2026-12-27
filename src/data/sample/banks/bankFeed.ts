import { addDays } from '@/lib/dates';

/** A transaction the way a bank gives it, with the names of its own fields. */
export type BankTransaction = {
  id: string;
  amount: number;
  /** Not yet for a payment that is still pending. */
  booked: boolean;
  fields: Readonly<Record<string, string>>;
};

const recentPayments = [
  { daysAgo: 0, amount: -1290, payee: 'BEAN YARD 2210' },
  { daysAgo: 1, amount: -2345, payee: 'LIDL SAGT DANKT 4471' },
  { daysAgo: 1, amount: -640, payee: 'KIOSK 9 HBF' },
];

/**
 * What the pretend bank has for an account, newest first. The ids stay the
 * same, so a second sync on the same day brings nothing new.
 */
export function bankFeed(accountId: string, today: string): BankTransaction[] {
  return recentPayments.map(({ daysAgo, amount, payee }, index) => {
    const bookingDate = addDays(today, -daysAgo);
    return {
      id: `${accountId}-${today}-${index}`,
      amount,
      booked: daysAgo > 0,
      fields: {
        date: bookingDate,
        bookingDate,
        valueDate: addDays(bookingDate, -1),
        payeeName: payee,
        remittanceInformationUnstructured: `Card payment ${payee}`,
      },
    };
  });
}
