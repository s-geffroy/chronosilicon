/** Application state, mirrored to the URL hash (shareable, reload-safe). */
import { parseHash, serializeHash, DEFAULT_STATE, type UrlState } from './url-state';
import { translate, type Lang, type MessageKey } from './i18n';

declare const __APP_VERSION__: string;
declare const __COMMIT__: string;
export const APP_VERSION: string = __APP_VERSION__;
export const COMMIT: string = __COMMIT__;

function browserLang(): Lang {
  return typeof navigator !== 'undefined' && navigator.language?.toLowerCase().startsWith('fr') ? 'fr' : 'en';
}

/** History entry marker: the entry was pushed to open a sheet, so closing it goes back. */
const SHEET_ENTRY = 'chronosilicon-sheet';
/** URL writes from typing are grouped: Safari refuses more than 100 replaceState calls per 10 s. */
const URL_DELAY_MS = 250;

/** Where to move focus after the next render: the chronology (after a zoom) or the page heading. */
export type FocusRequest = 'chart' | null;

class AppState {
  s = $state<UrlState>({ ...DEFAULT_STATE });
  /** Set by actions that change the view far from where the user is (hero zoom). */
  focusRequest = $state<FocusRequest>(null);
  #timer: ReturnType<typeof setTimeout> | null = null;
  #closing = false;

  constructor() {
    if (typeof window === 'undefined') return;
    this.s = parseHash(window.location.hash, browserLang());
    window.addEventListener('hashchange', () => {
      this.#closing = false;
      this.#assign(parseHash(window.location.hash, this.s.lang));
    });
  }

  /**
   * Field-by-field update: only the readers of a changed field re-render
   * (replacing the whole object re-rendered every row on any change).
   */
  #assign(next: Partial<UrlState>): void {
    const s = this.s as unknown as Record<string, unknown>;
    for (const [k, v] of Object.entries(next)) {
      const cur = s[k];
      const same = Array.isArray(cur) && Array.isArray(v) ? cur.length === v.length && cur.every((x, i) => x === v[i]) : cur === v;
      if (!same) s[k] = v;
    }
  }

  #write(push: boolean, entry: string | null): void {
    if (push && this.#timer !== null) { clearTimeout(this.#timer); this.#timer = null; this.#pending = false; }
    const hash = serializeHash(this.s, APP_VERSION);
    if (window.location.hash === hash) return;
    try {
      if (push) history.pushState(entry, '', hash);
      else history.replaceState(history.state, '', hash);
    } catch {
      // Browser rate limit on history updates: the state is already applied; the URL catches up later.
    }
  }

  /**
   * Updates state, then the URL. A push (new history entry) is written at once;
   * a replacement (typing, sliders) is grouped so that fast typing stays within browser limits.
   */
  set(patch: Partial<UrlState>, push = false): void {
    this.#assign(patch);
    document.documentElement.lang = this.s.lang;
    if (push) { this.#write(true, null); return; }
    // Throttle: the first change is written at once, later ones at most every URL_DELAY_MS.
    if (this.#timer !== null) { this.#pending = true; return; }
    this.#write(false, null);
    this.#timer = setTimeout(() => this.#flush(), URL_DELAY_MS);
  }

  #pending = false;
  #flush(): void {
    this.#timer = null;
    if (!this.#pending) return;
    this.#pending = false;
    this.#write(false, null);
    this.#timer = setTimeout(() => this.#flush(), URL_DELAY_MS);
  }

  /** Opens a measurement sheet in a new history entry (Back closes it). */
  openSheet(id: string | null): void {
    if (id === null) return;
    this.#assign({ selected: id });
    this.#write(true, SHEET_ENTRY);
  }

  /** Closes the sheet: goes back when the sheet has its own history entry, so Back does not reopen it. */
  closeSheet(): void {
    if (this.s.selected === null || this.#closing) return;
    if (history.state === SHEET_ENTRY) {
      this.#closing = true;
      history.back();
      return;
    }
    this.#assign({ selected: null });
    this.#write(false, null);
  }

  /** Zooms the chronology and asks for focus there (used from the heroes, far above the chart). */
  zoomChronology(z: [number, number]): void {
    this.set({ zoom: z, route: 'timeline' }, true);
    this.focusRequest = 'chart';
  }

  href(patch: Partial<UrlState>): string {
    return serializeHash({ ...this.s, ...patch }, APP_VERSION);
  }

  t = (key: MessageKey, params?: Record<string, string | number>): string => translate(this.s.lang, key, params);
}

export const app = new AppState();
