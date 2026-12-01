import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import { findCompany, type Host } from "../data/seed";
import { useStore, type Question } from "../store/useStore";
import { useNav } from "../store/nav";
import { startStudio, stopStudio } from "../lib/sim";
import { timecode, useNow } from "../lib/format";
import { Face, HostMedia, Live, Name, Press, Roll, Sheet, StatusBar, Watching, pop } from "../ui/kit";
import { Briefcase, Check, Flip, Mic, Up, X } from "../components/icons";

/* You go live as yourself: your own camera ("me" in public/hosts, a clip no
   host uses), your name, and the employer you verified (Go live is gated on a
   verified professional profile; see App's Go live button). */
const usePro = () => {
  const name = useStore((x) => x.name);
  const pro = useStore((x) => x.pro);
  const co = findCompany(pro?.companyId ?? "stripe");
  const me: Host = { id: "me", name, title: pro?.title || "Professional", companyId: co.id, kind: "employee", verified: !!pro?.verified, via: "Work email", since: "2026", bio: "" };
  return { me, co };
};

export default function GoLive() {
  const studio = useStore((x) => x.studio);
  const [counting, setCounting] = useState(false);
  const [endedAfter, setEndedAfter] = useState(0);
  useEffect(() => {
    if (!useStore.getState().studio) useStore.getState().studioSetup({});
    return () => {
      stopStudio();
      useStore.getState().closeStudio();
    };
  }, []);
  const phase = studio?.phase ?? "setup";
  return (
    <div className="absolute inset-0 on-dark">
      <motion.div className="absolute inset-0" animate={{ scale: phase === "ended" ? 1.08 : 1, filter: phase === "ended" ? "blur(18px)" : "blur(0px)" }} transition={{ duration: 0.8 }}>
        <HostMedia hostId="me" playing={phase !== "ended"} />
      </motion.div>
      <div className="shade-top" style={{ height: 360, background: "linear-gradient(rgba(0,0,0,.62), rgba(0,0,0,.28) 60%, rgba(0,0,0,0))" }} />
      <div className="shade-bot" style={{ height: "48%" }} />
      <StatusBar light />
      {phase === "setup" && !counting && <Setup onGo={() => setCounting(true)} />}
      <AnimatePresence>{counting && <Countdown onDone={() => (setCounting(false), useStore.getState().goLive(), startStudio())} />}</AnimatePresence>
      {phase === "live" && <Console onEnd={(ms) => (setEndedAfter(ms), stopStudio(), useStore.getState().endStudio(ms))} />}
      <AnimatePresence>{phase === "ended" && <Summary ms={endedAfter} />}</AnimatePresence>
    </div>
  );
}

/* ---------------- the camera, with your title typed onto it ---------------- */

function Setup({ onGo }: { onGo: () => void }) {
  const studio = useStore((x) => x.studio);
  const patch = useStore((x) => x.studioSetup);
  const pop_ = useNav((x) => x.pop);
  const { me, co: CO } = usePro();
  const [roles, setRoles] = useState(false);
  const title = studio?.title ?? "";
  const kind = studio?.kind ?? "hiring";
  const picked = studio?.roleIds ?? [];
  return (
    <>
      <div className="absolute inset-x-4 top-[56px] between">
        <Press tour="golive-close" aria-label="Close" className="iconbtn glass" onClick={pop_}><X size={20} /></Press>
        <div className="row" style={{ gap: 10 }}>
          <span className="iconbtn glass"><Flip size={20} /></span>
          <span className="iconbtn glass"><Mic size={20} /></span>
        </div>
      </div>
      <div className="absolute inset-x-5 top-[122px]">
        <div className="row text-white" style={{ gap: 10 }}>
          <Face id="me" size={34} ring />
          <span className="text-[15px] font-[650]"><Name host={me} size={15} /></span>
          <span className="text-[15px] text-white/75">{CO.name}</span>
        </div>
        <textarea
          data-tour="golive-title"
          value={title}
          maxLength={80}
          rows={3}
          onChange={(e) => patch({ title: e.target.value.replace(/\n/g, "") })}
          placeholder="Add a title"
          className="mt-4 w-full resize-none bg-transparent text-[30px] font-[700] leading-[1.12] tracking-[-0.025em] text-white outline-none placeholder:text-white/55"
          style={{ textShadow: "0 2px 18px rgba(0,0,0,.35)" }}
        />
        <p className="text-[13px] font-semibold text-white/70 tnum">{title.length} of 80</p>
      </div>

      <div className="absolute inset-x-5 bottom-8">
        <p className="mb-2 text-[14px] font-semibold text-white/80">You're talking as</p>
        <div className="grid grid-cols-2 gap-2">
          {([["hiring", "A recruiter"], ["inside", "Someone in the job"]] as const).map(([k, label]) => (
            <Press key={k} tour={`kind-${k}`} className="h-[46px] rounded-[16px] text-[15px] font-[650]" style={kind === k ? { background: "#fff", color: "var(--ink)" } : { background: "rgba(255,255,255,.16)", color: "#fff", backdropFilter: "blur(14px)" }} onClick={() => patch({ kind: k })}>
              {label}
            </Press>
          ))}
        </div>
        <Press tour="pin-roles" className="mt-2 row h-[46px] w-full rounded-[16px] px-4 text-left text-[15px] font-[650] text-white" style={{ background: "rgba(255,255,255,.16)", backdropFilter: "blur(14px)" }} onClick={() => setRoles(true)}>
          <Briefcase size={18} /><span className="grow">Pin open roles</span><span className="text-white/75">{picked.length ? `${picked.length} pinned` : "None"}</span>
        </Press>
        <Press tour="go" disabled={!title.trim()} className="btn white mt-4" style={title.trim() ? undefined : { background: "rgba(255,255,255,.3)", color: "rgba(255,255,255,.75)" }} onClick={onGo}>
          <span className="h-2.5 w-2.5 rounded-full" style={{ background: "var(--live)" }} /> Go live
        </Press>
      </div>

      <Sheet open={roles} onClose={() => setRoles(false)} height="auto">
        <div className="px-5 pb-8 pt-2">
          <h2 className="h2">Pin roles from {CO.name}</h2>
          <p className="body mt-1">Viewers can save or apply while you talk.</p>
          <div className="mt-3">
            {CO.roles.map((r) => {
              const on = picked.includes(r.id);
              return (
                <Press key={r.id} className="row w-full py-3.5 text-left" style={{ borderBottom: "1px solid var(--line)" }} onClick={() => patch({ roleIds: on ? picked.filter((x) => x !== r.id) : [...picked, r.id] })}>
                  <div className="grow"><p className="h3">{r.title}</p><p className="meta">{r.location}</p></div>
                  <span className="grid h-7 w-7 place-items-center rounded-full" style={on ? { background: "var(--g)", color: "#fff" } : { boxShadow: "inset 0 0 0 2px #d4d4d8" }}>{on && <Check size={15} strokeWidth={3} />}</span>
                </Press>
              );
            })}
          </div>
          <Press className="btn mt-5" onClick={() => setRoles(false)}>Done</Press>
        </div>
      </Sheet>
    </>
  );
}

function Countdown({ onDone }: { onDone: () => void }) {
  const [n, setN] = useState(3);
  useEffect(() => {
    if (n === 0) return void onDone();
    const t = setTimeout(() => setN(n - 1), 900);
    return () => clearTimeout(t);
  }, [n]);
  return (
    <motion.div className="absolute inset-0 grid place-items-center" style={{ background: "rgba(0,0,0,.35)", zIndex: 30 }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <AnimatePresence mode="popLayout">
        {n > 0 && (
          <motion.span key={n} className="text-[160px] font-[750] tracking-[-0.05em] text-white tnum" initial={{ scale: 1.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.6, opacity: 0 }} transition={{ duration: 0.5, ease: pop }}>
            {n}
          </motion.span>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

/* ---------------- on air: you pick what to answer ---------------- */

function Console({ onEnd }: { onEnd: (ms: number) => void }) {
  const studio = useStore((x) => x.studio)!;
  const markAnswered = useStore((x) => x.markAnswered);
  const now = useNow(1000);
  const [onStage, setOnStage] = useState<number | null>(null);
  const [confirm, setConfirm] = useState(false);
  const open = useMemo(() => studio.questions.filter((q) => !q.answered).sort((a, b) => b.votes - a.votes), [studio.questions]);
  const answered = studio.questions.filter((q) => q.answered).length;
  const staged = studio.questions.find((q) => q.id === onStage);
  const chat = studio.chat.slice(-5);
  const answer = (q: Question) => {
    if (onStage !== null) markAnswered(onStage);
    setOnStage(q.id);
  };
  const done = () => (onStage !== null && markAnswered(onStage), setOnStage(null));

  return (
    <>
      <div className="absolute inset-x-4 top-[56px] between">
        <div className="row" style={{ gap: 6 }}>
          <Live />
          <Watching value={studio.viewers} />
          <span className="count tnum">{timecode((now - studio.startedAt) / 1000)}</span>
          <AnimatePresence>
            {studio.newFollowers > 0 && (
              <motion.span data-tour="new-followers" className="count" style={{ background: "rgba(15,92,59,.85)" }} initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.4, ease: pop }}>
                +<Roll value={studio.newFollowers} /> {studio.newFollowers === 1 ? "follower" : "followers"}
              </motion.span>
            )}
          </AnimatePresence>
        </div>
        <Press tour="end" className="pill" style={{ background: "rgba(229,72,77,.92)", color: "#fff", height: 34 }} onClick={() => setConfirm(true)}>End</Press>
      </div>
      <p className="absolute inset-x-5 top-[100px] text-[20px] font-[700] leading-tight tracking-[-0.015em] text-white clamp2" style={{ textShadow: "0 2px 14px rgba(0,0,0,.35)" }}>{studio.title}</p>

      <AnimatePresence>
        {staged && (
          <motion.div key={staged.id} className="absolute inset-x-4 cd text-[var(--ink)]" style={{ top: 168, padding: "14px 16px", borderRadius: 22 }} initial={{ opacity: 0, y: -10, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, scale: 0.98 }} transition={{ duration: 0.48, ease: pop }}>
            <p className="text-[14px] font-[650]" style={{ color: "var(--g)" }}>On screen for viewers</p>
            <p className="mt-1 text-[17px] font-[650] leading-snug">{staged.text}</p>
            <div className="between mt-2">
              <p className="meta">Asked by {staged.who}</p>
              <Press tour="answered" className="pill g" style={{ height: 32 }} onClick={done}><Check size={15} /> Answered</Press>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="absolute inset-x-4 bottom-[318px] chatfade flex h-[110px] flex-col justify-end gap-1 overflow-hidden">
        <AnimatePresence initial={false}>
          {chat.map((m) => (
            <motion.p key={m.id} layout className="chatline" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: pop }}><b>{m.who}</b>{m.text}</motion.p>
          ))}
        </AnimatePresence>
      </div>

      <div className="sheet" style={{ height: 300, zIndex: 20 }} data-tour="host-queue">
        <div className="grab" />
        <div className="between px-5 pt-1">
          <h2 className="h2">Questions</h2>
          <span className="meta tnum">{answered} answered</span>
        </div>
        <div className="grow overflow-y-auto px-5 pb-6" style={{ scrollbarWidth: "none" }}>
          {open.length === 0 && <p className="body py-6 text-center">Questions from viewers show up here, most upvoted first.</p>}
          <AnimatePresence initial={false}>
            {open.filter((q) => q.id !== onStage).map((q, i) => (
              <motion.div key={q.id} layout initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.4, ease: pop }} className="row py-3" style={{ borderBottom: "1px solid var(--line)", alignItems: "flex-start" }}>
                <span className="flex w-[34px] flex-none flex-col items-center text-[13px] font-[650] tnum" style={{ color: "var(--ink-3)" }}><Up size={14} />{q.votes}</span>
                <div className="grow">
                  <p className="text-[16px] font-[600] leading-snug">{q.text}</p>
                  <p className="meta">{q.who}</p>
                </div>
                <Press tour={i === 0 ? "answer-top" : undefined} className="pill on" style={{ height: 34 }} onClick={() => answer(q)}>Answer</Press>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>

      <Sheet open={confirm} onClose={() => setConfirm(false)} height="auto">
        <div className="px-5 pb-8 pt-2">
          <h2 className="h2">End your session?</h2>
          <p className="body mt-1">It's saved as a recording, chaptered by the questions you answered.</p>
          <Press tour="end-confirm" className="btn mt-5" style={{ background: "var(--live)", boxShadow: "none" }} onClick={() => (setConfirm(false), onEnd(now - studio.startedAt))}>End session</Press>
          <Press className="btn quiet mt-1" onClick={() => setConfirm(false)}>Keep going</Press>
        </div>
      </Sheet>
    </>
  );
}

/* ---------------- after ---------------- */

function Summary({ ms }: { ms: number }) {
  const studio = useStore((x) => x.studio)!;
  const total = useStore((x) => x.myFollowers);
  const reset = useNav((x) => x.reset);
  const pop_ = useNav((x) => x.pop);
  const answered = studio.questions.filter((q) => q.answered).length;
  const tiles: [string, number][] = [
    ["Peak viewers", studio.peak],
    ["Questions asked", studio.questions.length],
    ["Answered", answered],
    ["Chat messages", studio.chat.length],
  ];
  return (
    <motion.div className="absolute inset-0 flex flex-col text-[var(--ink)]" style={{ background: "var(--canvas)", zIndex: 40 }} initial={{ y: "100%" }} animate={{ y: 0 }} transition={{ type: "spring", stiffness: 300, damping: 34 }}>
      <StatusBar />
      <div className="relative grow">
        <div className="scroll">
          <div className="px-5" style={{ paddingTop: 70 }}>
            <p className="body">Session ended after {timecode(ms / 1000)}</p>
            <p className="h3 mt-1" style={{ textWrap: "balance" }}>{studio.title}</p>
          </div>
          {/* the following you built is the headline for a host */}
          <motion.div className="mx-5 mt-5 overflow-hidden text-white" style={{ padding: 20, borderRadius: 24, background: "var(--g-flare)", boxShadow: "var(--g-rim)" }} initial={{ opacity: 0, y: 14, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ delay: 0.15, duration: 0.5, ease: pop }}>
            <p className="text-[15px] font-semibold text-white/80">{studio.newFollowers === 1 ? "New follower" : "New followers"}</p>
            <p className="big tnum mt-1">+<Roll value={studio.newFollowers} /></p>
            <p className="mt-2 text-[15px] text-white/85"><Roll value={total} /> {total === 1 ? "person follows" : "people follow"} you now. They get a notification the next time you go live.</p>
          </motion.div>
          <div className="mt-3 grid grid-cols-2 gap-3 px-5">
            {tiles.map(([label, n], i) => (
              <motion.div key={label} className="cd" style={{ padding: 18, borderRadius: 22 }} initial={{ opacity: 0, y: 14, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ delay: 0.3 + i * 0.07, duration: 0.5, ease: pop }}>
                <p className="text-[32px] font-[650] tracking-[-0.035em] tnum"><Roll value={n} /></p>
                <p className="meta">{label}</p>
              </motion.div>
            ))}
          </div>
          <p className="body px-5 mt-5 pb-6">Your recording is on your channel. Each answered question is a chapter viewers can jump to.</p>
        </div>
      </div>
      <div className="flex flex-col gap-1 px-5 pb-9 pt-3">
        <Press tour="summary-channel" className="btn" onClick={() => reset([{ name: "channel" }])}>See your channel</Press>
        <Press tour="summary-done" className="btn quiet" onClick={pop_}>Done</Press>
      </div>
    </motion.div>
  );
}
