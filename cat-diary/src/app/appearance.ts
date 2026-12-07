import { DOCUMENT, Injectable, inject, signal } from '@angular/core';

export const themeColors = ['blue', 'green', 'pink'] as const;
export const fontSizes = ['Standard', 'Large', 'Extra large'] as const;
type Theme = (typeof themeColors)[number];
type Size = (typeof fontSizes)[number];
const storageKey = 'cat-diary.appearance';

@Injectable({ providedIn: 'root' })
export class Appearance {
  private readonly root = inject(DOCUMENT).documentElement;
  readonly theme = signal<Theme>('blue');
  readonly size = signal<Size>('Standard');
  readonly error = signal('');

  // restore saved colors and font size
  constructor() {
    try {
      const prefs = JSON.parse(localStorage.getItem(storageKey) ?? '{}');
      const oldThemes: Record<string, Theme> = { 'Ocean Blue': 'blue', 'Sage Green': 'green', 'Soft Plum': 'pink' };
      const theme = oldThemes[prefs?.theme] ?? prefs?.theme;
      if (themeColors.includes(theme)) this.theme.set(theme);
      if (fontSizes.includes(prefs?.size)) this.size.set(prefs.size);
    } catch {
      /* Use the defaults if preferences are unavailable. */
    }
    this.apply();
  }

  // apply and save the new settings
  update(theme: Theme, size: Size): void {
    this.theme.set(theme);
    this.size.set(size);
    this.apply();
    try {
      localStorage.setItem(storageKey, JSON.stringify({ theme, size }));
      this.error.set('');
    } catch {
      this.error.set('Appearance changed for this session, but could not be saved.');
    }
  }

  private apply(): void {
    this.root.dataset['careTheme'] = this.theme();
    this.root.style.fontSize = { Standard: '100%', Large: '112.5%', 'Extra large': '125%' }[this.size()];
  }
}
