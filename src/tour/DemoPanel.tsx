import { AnimatePresence, motion } from "framer-motion";
import { useEffect } from "react";
import { useStore } from "../store/useStore";
import type { Route, Tab } from "../store/nav";
import { debugAnswerMine, debugSurge } from "../lib/sim";
import { AppIcon } from "../ui/AppIcon";
import { spring } from "../ui/kit";
import { ChevronRight } from "../components/icons";
import { stage, stop, useTour, watch } from "./tour";

const JUMPS: [string, Route[], { onboarded?: boolean; tab?: Tab; fresh?: boolean; pro?: boolean }?][] = [
  ["Welcome and onboarding", [{ name: "welcome" }], { onboarded: false, fresh: true }],
  ["Sign up as a professional", [{ name: "onboard", step: "profile" }], { onboarded: false, fresh: true }],
  ["Live (home)", []],
  ["A live room", [{ name: "room", id: "stripe-resumes" }]],
  ["A session coming up", [{ name: "session", id: "stripe-loop" }]],
  ["A recording", [{ name: "session", id: "stripe-intern-rec" }]],
  ["A host's page", [{ name: "host", id: "priya" }]],
  ["A company", [{ name: "company", id: "stripe" }]],
  ["Schedule", [], { tab: "schedule" }],
  ["Go live as a host", [{ name: "golive" }], { pro: true }],
  ["A host's own channel", [{ name: "channel" }], { pro: true }],
];

/** Beside the phone: watch the tour, or try it yourself. Hidden on phones. */
export function DemoPanel() {
  const mode = useTour((s) => s.mode);
  const caption = useTour((s) => s.caption);
  const step = useTour((s) => s.step);
  const total = useTour((s) => s.total);
  const room = useStore((s) => s.room);
  useEffect(() => {
    if (new URLSearchParams(location.search).has("tour")) setTimeout(watch, 600);
  }, []);
  return (
    <aside className="panel">
      <h1><AppIcon size={36} /> Prep prototype</h1>
      <p>Live rooms with recruiters and people in the job. Viewer counts, chat, questions and votes are simulated. Hosts are stock footage with made-up names.</p>
      <div className="seg">
        {(["watch", "try"] as const).map((m) => (
          <button key={m} className={mode === m ? "on" : ""} onClick={() => (m === "watch" ? watch() : stop())}>
            {mode === m && <motion.i layoutId="segsel" className="segsel" transition={spring.nav} />}
            {m === "watch" ? "Watch" : "Try"}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {mode === "watch" ? (
          <motion.div key="w" className="flex flex-col gap-4" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <div className="bar"><i style={{ width: `${Math.min(100, ((step + 1) / total) * 100)}%` }} /></div>
            <AnimatePresence mode="wait">
              <motion.p key={caption} className="caption" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.35 }}>{caption}</motion.p>
            </AnimatePresence>
            <p>Step {Math.min(step + 1, total)} of {total}. Every tap is a real tap on the app.</p>
            <button className="act" onClick={stop}>Stop and try it yourself <ChevronRight size={18} /></button>
          </motion.div>
        ) : (
          <motion.div key="t" className="flex flex-col gap-2" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <p className="lbl">Jump to</p>
            <div className="h-1" />
            {JUMPS.map(([label, routes, opts]) => (
              <button key={label} className="act" onClick={() => stage(routes, opts)}>{label} <ChevronRight size={18} /></button>
            ))}
            <p className="lbl mt-3">In a live room</p>
            <div className="h-1" />
            <button className="act" disabled={!room} style={{ opacity: room ? 1 : 0.45 }} onClick={debugAnswerMine}>Host answers my question next</button>
            <button className="act" onClick={debugSurge}>More viewers</button>
            <button className="act" onClick={() => useStore.getState().reset()}>Reset everything</button>
          </motion.div>
        )}
      </AnimatePresence>
    </aside>
  );
}
