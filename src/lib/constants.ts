export const METHOD_LABELS: Record<string, string> = {
  bank: 'Bank Transfer',
  wise: 'Wise',
  western_union: 'Western Union',
  remitly: 'Remitly',
  hawala: 'Hawala / Informal',
  other: 'Other',
};

export const METHOD_OPTIONS = Object.entries(METHOD_LABELS).map(([value, label]) => ({ value, label }));

export const CATEGORY_ICONS: Record<string, string> = {
  Home: 'Home',
  GraduationCap: 'GraduationCap',
  ShoppingCart: 'ShoppingCart',
  Heart: 'Heart',
  PiggyBank: 'PiggyBank',
  MoreHorizontal: 'MoreHorizontal',
};

export const CATEGORY_COLORS: Record<string, string> = {
  'Rent & Utilities': '#6366f1',
  'School': '#f59e0b',
  'Food & Groceries': '#ef4444',
  'Medical': '#ec4899',
  'Savings': '#10b981',
  'Other': '#8b5cf6',
};

export const CURRENCY_SYMBOLS: Record<string, string> = {
  PHP: '₱',
  KWD: 'KD ',
  USD: '$',
  GBP: '£',
  EUR: '€',
  AED: 'AED ',
  SAR: 'SAR ',
  SGD: 'S$',
  INR: '₹',
  BDT: '৳',
  NGN: '₦',
  KES: 'KSh',
  PKR: '₨',
};

export function formatCurrency(amount: number, currency: string): string {
  const sym = CURRENCY_SYMBOLS[currency] || currency;
  const formatted = amount.toLocaleString(undefined, {
    minimumFractionDigits: currency === 'KWD' ? 2 : 0,
    maximumFractionDigits: currency === 'KWD' ? 2 : 0,
  });
  return `${sym}${formatted}`;
}

export function formatDate(dateStr: string): string {
  return new Date(dateStr + 'T00:00:00').toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}
