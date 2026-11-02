// Small, exact finance helpers so the numbers shown on screen are real (credibility = shares).

/** Future value of a monthly contribution after `months`, annual rate compounded monthly. */
export const fvMonthly = (perMonth: number, annualRate: number, months: number) => {
  const r = annualRate / 12;
  if (r === 0) return perMonth * months;
  return perMonth * ((Math.pow(1 + r, months) - 1) / r);
};

/** Future value of a lump sum. */
export const fvLump = (amount: number, annualRate: number, years: number) => amount * Math.pow(1 + annualRate, years);

export type DebtMonth = {month: number; balance: number; paid: number; interest: number};

/**
 * Month-by-month credit card simulation.
 * payment(balance, interest) returns what is paid that month (e.g. minimum payment rule).
 */
export const simulateDebt = (
  principal: number,
  annualRate: number,
  payment: (balance: number, interest: number) => number,
  maxMonths = 600,
): DebtMonth[] => {
  const r = annualRate / 12;
  const out: DebtMonth[] = [{month: 0, balance: principal, paid: 0, interest: 0}];
  let bal = principal;
  let paid = 0;
  let int = 0;
  for (let m = 1; m <= maxMonths && bal > 0.005; m++) {
    const i = bal * r;
    const pay = Math.min(bal + i, payment(bal, i));
    bal = bal + i - pay;
    paid += pay;
    int += i;
    out.push({month: m, balance: Math.max(0, bal), paid, interest: int});
  }
  return out;
};

/** Classic credit-card minimum: interest + 1% of the balance, at least `floor`. */
export const minimumPayment = (floor = 25) => (balance: number, interest: number) => Math.max(floor, interest + balance * 0.01);

export const balanceAt = (sim: DebtMonth[], month: number) => sim[Math.min(month, sim.length - 1)];

export const round = (v: number, to = 1) => Math.round(v / to) * to;
