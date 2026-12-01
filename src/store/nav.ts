import { create } from "zustand";

/* In-phone navigation. A stack of screens over the three tabs, the way
   an iOS app works. Not persisted: a reload starts on the tabs (or the
   welcome screen if you haven't onboarded). */

export type Tab = "live" | "schedule" | "companies";

/** Onboarding steps. Job seekers: role, fields, follow, notify.
    Professionals: role, profile, verify. `gate` = a job seeker who tapped Go live. */
export type Step = "role" | "fields" | "follow" | "notify" | "profile" | "verify";

export type Route =
  | { name: "welcome" }
  | { name: "onboard"; step: Step; gate?: boolean }
  | { name: "room"; id: string }
  | { name: "session"; id: string }
  | { name: "host"; id: string }
  | { name: "company"; id: string }
  | { name: "golive" }
  | { name: "you" }
  | { name: "channel" }
  | { name: "search" };

export interface Rect { x: number; y: number; w: number; h: number; W: number; H: number }

export interface Entry { key: number; route: Route; from?: Rect }

interface Nav {
  tab: Tab;
  stack: Entry[];
  toast: { key: number; text: string } | null;
  setTab: (t: Tab) => void;
  push: (route: Route, from?: Rect) => void;
  /** replace the top screen (onboarding steps) */
  swap: (route: Route) => void;
  pop: () => void;
  /** close everything and land on a tab */
  home: (tab?: Tab) => void;
  /** start fresh with this stack (tour, jump list) */
  reset: (routes: Route[], tab?: Tab) => void;
  say: (text: string) => void;
}

let k = 1;
const entry = (route: Route, from?: Rect): Entry => ({ key: k++, route, from });

export const useNav = create<Nav>()((set, get) => ({
  tab: "live",
  stack: [],
  toast: null,
  setTab: (tab) => set({ tab }),
  push: (route, from) => set({ stack: [...get().stack, entry(route, from)] }),
  swap: (route) => set({ stack: [...get().stack.slice(0, -1), entry(route)] }),
  pop: () => set({ stack: get().stack.slice(0, -1) }),
  home: (tab) => set({ stack: [], tab: tab ?? get().tab }),
  reset: (routes, tab) => set({ stack: routes.map((r) => entry(r)), tab: tab ?? "live" }),
  say: (text) => {
    const key = k++;
    set({ toast: { key, text } });
    setTimeout(() => get().toast?.key === key && set({ toast: null }), 2400);
  },
}));

/** The screen rect of an element, relative to the phone screen, for card-to-screen grows. */
export function rectOf(el: Element | null): Rect | undefined {
  const scr = document.querySelector(".screen");
  if (!el || !scr) return undefined;
  const a = el.getBoundingClientRect();
  const b = scr.getBoundingClientRect();
  const el2 = scr as HTMLElement;
  const s = b.width / el2.offsetWidth || 1;
  return { x: (a.left - b.left) / s, y: (a.top - b.top) / s, w: a.width / s, h: a.height / s, W: el2.offsetWidth, H: el2.offsetHeight };
}

if (import.meta.env.DEV) (window as unknown as { prepNav: typeof useNav }).prepNav = useNav;
