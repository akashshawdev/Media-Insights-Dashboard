export const fmtNum  = (n: number, dp = 0) =>
  new Intl.NumberFormat('en-US', { maximumFractionDigits: dp }).format(n);

export const fmtPct  = (n: number) => `${Number(n).toFixed(2)}%`;

export const fmtCur  = (n: number) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n);

export const fmtDate = (s: string) =>
  new Date(s).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

export const fmtMonth = (s: string) =>
  new Date(s).toLocaleDateString('en-US', { month: 'short', year: '2-digit' });

export const signedPct = (n: number | null) => {
  if (n == null) return '—';
  const sign = n > 0 ? '+' : '';
  return `${sign}${n.toFixed(1)}%`;
};
