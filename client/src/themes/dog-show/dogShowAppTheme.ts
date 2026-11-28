import { defineTheme } from '@astryxdesign/core/theme';
import { themes } from '../../astryx-themes';

/** App-level typography and palette overrides layered over the CLI theme. */
export const dogShowAppTheme = defineTheme({
  extends: themes['dog-show'],
  // Keep the CLI-generated CSS scope and theme registry key intact.
  name: 'dog-show',
  typography: {
    body: {
      family: 'Figtree',
      fallbacks: '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    },
    heading: {
      family: 'Bricolage Grotesque',
      fallbacks: 'Figtree, sans-serif',
      weight: 'semibold',
      weights: { 1: 'bold', 2: 'bold', 3: 'semibold' },
    },
    code: {
      family: 'Geist Mono',
      fallbacks: 'ui-monospace, "SFMono-Regular", monospace',
    },
  },
  tokens: {
    '--color-background-body': ['#E8E0D2', '#1d1b17'],
    '--color-background-surface': ['#F4EFE5', '#282521'],
    '--color-background-card': ['#F8F5EE', '#1d1b17'],
    '--color-accent': ['#0E1D61', '#91a9e8'],
    // Gold is a decorative accent. Text/status use the theme's darker warning tokens.
    '--color-warning': ['#B89A5A', '#B89A5A'],
  },
});
