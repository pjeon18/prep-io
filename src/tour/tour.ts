import { create } from "zustand";
import { useStore } from "../store/useStore";
import { rectOf, useNav, type Route, type Tab } from "../store/nav";
import { debugAnswerMine, stopRoom, stopStudio } from "../lib/sim";

/* Watch mode: a finger drives the real app, one captioned step at a time.
   Every tap is a real click on a real element, found by its data-tour id. */

interface TourState {
  mode: "try" | "watch";
  caption: string;
  step: number;
  total: number;
  finger: { x: number; y: number; down: boolean; on: boolean };
  set: (p: Partial<TourState>) => void;
}

export const useTour = create<TourState>()((set) => ({
  mode: "try",
  caption: "",
  step: 0,
  total: 1,
  finger: { x: 195, y: 600, down: false, on: false },
  set: (p) => set(p),
}));

let run = 0;
class Stopped extends Error {}
const T = () => useTour.getState();
const sleep = (ms: number, id: number) =>
  new Promise<void>((res, rej) => setTimeout(() => (id === run ? res() : rej(new Stopped())), ms));

const q = (sel: string) => document.querySelector<HTMLElement>(`.screen ${sel.startsWith("[") || sel.startsWith(".") ? sel : `[data-tour="${sel}"]`}`);

async function find(sel: string, id: number, timeout = 6000) {
  const t0 = Date.now();
  for (;;) {
    const el = q(sel);
    if (el && el.getBoundingClientRect().width > 0) return el;
    if (Date.now() - t0 > timeout) throw new Error(`tour: ${sel} not found`);
    await sleep(120, id);
  }
}

function moveTo(el: HTMLElement) {
  const r = rectOf(el)!;
  T().set({ finger: { x: r.x + r.w / 2, y: r.y + Math.min(r.h / 2, 60), down: false, on: true } });
}

async function tap(sel: string, id: number) {
  const el = await find(sel, id);
  el.scrollIntoView({ block: "nearest", behavior: "smooth" });
  await sleep(250, id);
  moveTo(el);
  await sleep(720, id);
  T().set({ finger: { ...T().finger, down: true } });
  await sleep(140, id);
  el.click();
  T().set({ finger: { ...T().finger, down: false } });
  await sleep(520, id);
}

const setter = (el: HTMLInputElement | HTMLTextAreaElement) =>
  Object.getOwnPropertyDescriptor(el instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype, "value")!.set!;

async function type(sel: string, text: string, id: number) {
  const el = (await find(sel, id)) as HTMLInputElement;
  moveTo(el);
  await sleep(650, id);
  T().set({ finger: { ...T().finger, down: true } });
  await sleep(120, id);
  el.focus();
  T().set({ finger: { ...T().finger, down: false, on: false } });
  for (let i = 1; i <= text.length; i++) {
    setter(el).call(el, text.slice(0, i));
    el.dispatchEvent(new Event("input", { bubbles: true }));
    await sleep(text[i - 1] === " " ? 70 : 42 + Math.random() * 40, id);
  }
  await sleep(400, id);
  el.blur();
}

/** Put the app in a known state and land on a screen. */
export function stage(routes: Route[], opts: { onboarded?: boolean; tab?: Tab; fresh?: boolean; pro?: boolean } = {}) {
  stopRoom();
  stopStudio();
  const s = useStore.getState();
  useStore.setState({
    onboarded: opts.onboarded ?? true,
    room: null,
    studio: null,
    ...(opts.fresh ? { fields: [], following: [], reminders: [], savedRoles: [], role: null, pro: null, myFollowers: 0, mySessions: [] } : {}),
    ...(opts.pro ? { role: "pro" as const, pro: { companyId: "stripe", title: "Software Engineer", email: "alex@stripe.com", verified: true } } : {}),
  });
  void s;
  useNav.getState().reset(routes, opts.tab ?? "live");
}

/* ---------------- the script ---------------- */

type Step = [caption: string, act: (id: number) => Promise<void>];

const STEPS: Step[] = [
  ["Start a new account.", async (id) => { await sleep(1400, id); await tap("get-started", id); }],
  ["There are two doors. This is the side for people looking for a job.", async (id) => { await sleep(900, id); await tap("role-seeker", id); }],
  ["Pick what you're looking for.", async (id) => { await tap("field-engineering", id); await tap("field-product", id); await tap("continue", id); }],
  ["Follow companies to hear when their people go live.", async (id) => { await tap("ob-follow-stripe", id); await tap("ob-follow-figma", id); await tap("continue", id); }],
  ["Turn on notifications.", async (id) => { await tap("notify-on", id); await sleep(1400, id); }],
  ["Home starts with who is live right now.", async (id) => { await sleep(2400, id); }],
  ["Join a room. The host's camera fills the screen.", async (id) => { await tap('[data-tour^="hero-"]', id); await sleep(3800, id); }],
  ["Questions have their own list, where the room votes.", async (id) => { await tap("questions", id); await sleep(1000, id); }],
  ["Ask the host directly, with your resume attached for feedback.", async (id) => { await tap("attach-resume", id); await type("ask-input", "Can you look at my resume before I apply?", id); await tap("ask-send", id); await sleep(1000, id); }],
  ["Upvote a question you want answered too.", async (id) => { await tap('[data-tour^="vote-"]:not([data-tour="vote-mine"])', id); await sleep(1200, id); await tap(".scrim", id); }],
  ["The host pulls up your resume and gives feedback live.", async (id) => {
    debugAnswerMine();
    await find("answering", id, 9000);
    await sleep(9000, id);
  }],
  ["Follow the host, then leave the room.", async (id) => { await tap("room-follow", id); await sleep(800, id); await tap("room-close", id); await sleep(900, id); }],
  ["Professionals use the same app to host.", async (id) => { await tap("fab", id); await sleep(1400, id); await tap("gate-setup", id); await sleep(600, id); }],
  ["They add where they work and their title.", async (id) => { await tap("pro-co-stripe", id); await type("pro-title", "Software Engineer", id); await tap("continue", id); }],
  ["Then verify it with their work email.", async (id) => { await tap("send-code", id); await sleep(700, id); await tap("pro-autofill", id); await tap("verify", id); await sleep(900, id); }],
  ["Title the session and go live.", async (id) => { await type("golive-title", "Intern applications, open Q&A", id); await tap("go", id); await sleep(3600, id); }],
  ["Questions arrive, most upvoted first. The host picks one.", async (id) => {
    await find("answer-top", id, 15000);
    await sleep(1000, id);
    await tap("answer-top", id);
    await sleep(3600, id);
    await tap("answered", id);
  }],
  ["People in the room follow you while you talk.", async (id) => { await find("new-followers", id, 20000); await sleep(3500, id); }],
  ["End the session.", async (id) => { await tap("end", id); await tap("end-confirm", id); await sleep(800, id); }],
  ["The summary leads with the following you built.", async (id) => { await sleep(3800, id); await tap("summary-channel", id); await sleep(800, id); }],
  ["Your channel keeps every session, chaptered by the questions you answered.", async (id) => { await sleep(4200, id); }],
];

export async function watch() {
  const id = ++run;
  T().set({ mode: "watch", step: 0, total: STEPS.length, caption: "", finger: { x: 195, y: 640, down: false, on: false } });
  stage([{ name: "welcome" }], { onboarded: false, fresh: true });
  try {
    for (let i = 0; i < STEPS.length; i++) {
      const [caption, act] = STEPS[i];
      T().set({ step: i, caption });
      await act(id);
    }
    T().set({ caption: "That's the whole loop. Switch to Try to use it yourself.", step: STEPS.length, finger: { ...T().finger, on: false } });
  } catch (e) {
    if (!(e instanceof Stopped)) {
      console.warn(e);
      T().set({ caption: "The tour lost its place. Press Watch to start again.", finger: { ...T().finger, on: false } });
    }
  }
}

export function stop() {
  run++;
  T().set({ mode: "try", caption: "", finger: { ...T().finger, on: false, down: false } });
}

if (import.meta.env.DEV) (window as unknown as { prepTour: object }).prepTour = { watch, stop, stage, debugAnswerMine };
