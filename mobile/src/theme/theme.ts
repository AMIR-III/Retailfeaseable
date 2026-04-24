export const theme = {
  colors: {
    bg: '#FFFFFF',
    surface: '#F8FAFC',
    border: '#E2E8F0',
    text: '#0F172A',
    muted: '#64748B',
    primary: '#0F172A',
    accent: '#16A34A',
    danger: '#DC2626',
    onPrimary: '#FFFFFF',
  },
  radius: { sm: 6, md: 10, lg: 16 },
  spacing: (n: number) => n * 8,
};

export function formatPrice(amount: number, currency = 'EUR'): string {
  try {
    return new Intl.NumberFormat('nl-BE', { style: 'currency', currency }).format(amount);
  } catch {
    return `€ ${amount.toFixed(2)}`;
  }
}
