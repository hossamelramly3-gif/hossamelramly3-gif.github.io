// Motion visual themes — حسام's order (2026-12-16): templates must not
// all share one style. Each clip gets a theme by hash; scene shapes
// follow the speech context (planner rules).
export type Theme = {
  name: string;
  bg: string;
  deep: string;      // silhouette / ground color
  accent: string;    // gold-ish accent
  headline: string;
  sub: string;
  panelBg: string;
  panelText: string;
  pillBg: string;
  pillText: string;
  chipBg: string;
  chipText: string;
  figureRobe: string;
  mat: string;
  light: boolean;
};

export const THEMES: Record<string, Theme> = {
  navy: {
    name: 'navy',
    bg: 'linear-gradient(180deg,#0A1A38 0%,#163466 100%)',
    deep: '#061024', accent: '#EAC25E',
    headline: '#EAC25E', sub: '#FFFFFF',
    panelBg: 'rgba(5,14,32,0.88)', panelText: '#FFFFFF',
    pillBg: 'rgba(5,14,32,0.9)', pillText: '#FFFFFF',
    chipBg: 'rgba(5,14,32,0.82)', chipText: '#EAC25E',
    figureRobe: '#2B5EA7', mat: '#16697A', light: false,
  },
  emerald: {
    name: 'emerald',
    bg: 'linear-gradient(180deg,#06231B 0%,#0B4A38 100%)',
    deep: '#04150F', accent: '#EAC25E',
    headline: '#EAC25E', sub: '#EFFFF7',
    panelBg: 'rgba(3,24,17,0.88)', panelText: '#FFFFFF',
    pillBg: 'rgba(3,24,17,0.9)', pillText: '#FFFFFF',
    chipBg: 'rgba(3,24,17,0.82)', chipText: '#EAC25E',
    figureRobe: '#14665A', mat: '#7A4A21', light: false,
  },
  violet: {
    name: 'violet',
    bg: 'linear-gradient(180deg,#1D1033 0%,#3A2A57 100%)',
    deep: '#120826', accent: '#EAC25E',
    headline: '#EAC25E', sub: '#F3EEFF',
    panelBg: 'rgba(18,8,38,0.88)', panelText: '#FFFFFF',
    pillBg: 'rgba(18,8,38,0.9)', pillText: '#FFFFFF',
    chipBg: 'rgba(18,8,38,0.82)', chipText: '#EAC25E',
    figureRobe: '#5B4390', mat: '#16697A', light: false,
  },
  sand: {
    name: 'sand',
    bg: 'linear-gradient(180deg,#F9F1DC 0%,#EFDFB8 100%)',
    deep: '#D9BE85', accent: '#B8860B',
    headline: '#14532D', sub: '#3F3A2E',
    panelBg: 'rgba(255,252,242,0.94)', panelText: '#14532D',
    pillBg: 'rgba(20,60,40,0.92)', pillText: '#FFF6E0',
    chipBg: 'rgba(255,252,242,0.92)', chipText: '#14532D',
    figureRobe: '#1F6F54', mat: '#8A5A2B', light: true,
  },
};

export const themeOf = (name?: string): Theme => THEMES[name || 'navy'] || THEMES.navy;
