export const Colors = {
  background: '#0F172A', // Slate 900
  card: '#1E293B',       // Slate 800
  primary: '#8B5CF6',    // Violet 500
  secondary: '#06B6D4',  // Cyan 500
  accent: '#F43F5E',     // Rose 500
  text: '#F8FAFC',       // Slate 50
  textMuted: '#94A3B8',  // Slate 400
  solanaPurple: '#9945FF',
  solanaGreen: '#14F195',
  border: '#334155',     // Slate 700
  white: '#FFFFFF',
  black: '#000000',
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const Typography = {
  h1: {
    fontSize: 32,
    fontWeight: 'bold' as const,
    color: Colors.text,
  },
  h2: {
    fontSize: 24,
    fontWeight: 'bold' as const,
    color: Colors.text,
  },
  body: {
    fontSize: 16,
    color: Colors.text,
  },
  caption: {
    fontSize: 14,
    color: Colors.textMuted,
  },
};
