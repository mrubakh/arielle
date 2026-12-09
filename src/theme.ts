export const colors = {
  bg: '#0B1510',
  bgRaised: '#132219',
  bgCard: '#18291F',
  line: '#24392C',
  text: '#F5F0E6',
  textDim: '#A9BEB0',
  textFaint: '#6F877A',
  accent: '#F2A93B',
  accentDeep: '#C9781F',
  moss: '#7FB08A',
  danger: '#E06A4E',
};

export const radius = { sm: 10, md: 16, lg: 24, pill: 999 };

export const type = {
  hero: { fontSize: 44, fontWeight: '800' as const, letterSpacing: 0.5, color: colors.text },
  h1: { fontSize: 28, fontWeight: '800' as const, color: colors.text },
  h2: { fontSize: 20, fontWeight: '700' as const, color: colors.text },
  body: { fontSize: 16, lineHeight: 23, color: colors.text },
  dim: { fontSize: 15, lineHeight: 21, color: colors.textDim },
  label: { fontSize: 12, fontWeight: '700' as const, letterSpacing: 1.2, color: colors.textFaint, textTransform: 'uppercase' as const },
  stat: { fontSize: 34, fontWeight: '800' as const, color: colors.text, fontVariant: ['tabular-nums' as const] },
};
