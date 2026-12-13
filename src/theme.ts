// Little Disciples design tokens: warm, calm, storybook.
export const colors = {
  cream: "#F7F1E6",
  creamDeep: "#EFE5D3",
  beige: "#E8DCC6",
  sage: "#8FA98A",
  sageDeep: "#5F7A5B",
  sky: "#A9C7DC",
  skyDeep: "#5E8BA8",
  gold: "#C9A45C",
  goldSoft: "#E7D3A4",
  terracotta: "#C98B6B",
  terracottaDeep: "#A86A4C",
  ink: "#3E3A35",
  inkSoft: "#6F675D",
  white: "#FFFDF9",
  danger: "#B5584A",
  // Bedtime mode
  night: "#1E2433",
  nightCard: "#2A3145",
  moon: "#E9DFC8",
  moonSoft: "#B9B2A3",
};

export const radius = { sm: 12, md: 20, lg: 28, pill: 999 };
export const space = { xs: 6, sm: 10, md: 16, lg: 24, xl: 36 };

export const type = {
  // System serif for headings gives a storybook feel without bundling fonts.
  display: { fontFamily: "Georgia", fontSize: 30, fontWeight: "700" as const },
  title: { fontFamily: "Georgia", fontSize: 22, fontWeight: "700" as const },
  body: { fontSize: 17, lineHeight: 24 },
  small: { fontSize: 14, lineHeight: 20 },
  button: { fontSize: 19, fontWeight: "700" as const },
};

export type Palette = {
  bg: string;
  card: string;
  text: string;
  textSoft: string;
  accent: string;
};

export const dayPalette: Palette = {
  bg: colors.cream,
  card: colors.white,
  text: colors.ink,
  textSoft: colors.inkSoft,
  accent: colors.sageDeep,
};

export const nightPalette: Palette = {
  bg: colors.night,
  card: colors.nightCard,
  text: colors.moon,
  textSoft: colors.moonSoft,
  accent: colors.goldSoft,
};
