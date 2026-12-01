import { useEffect, useMemo, useRef, useState } from "react";
import { SESSIONS, companyOf, findHost, type Kind, type Session } from "../data/seed";
import { useStore } from "../store/useStore";
import { rectOf, useNav } from "../store/nav";
import { BellToggle, Chips, Face, HostMedia, Initial, Live, LogoBadge, Name, Press, Roll, Watching, arrive, poster, PressCard } from "../ui/kit";
import { clock, duration, startsAt, useNow } from "../lib/format";
import { Search } from "../components/icons";
import { motion } from "framer-motion";

type Filter = "all" | Kind;
const FILTERS: { id: Filter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "hiring", label: "Recruiters" },
  { id: "inside", label: "In the job" },
];

/** Live first, then the next few hours, then recordings. Finite; no feed. */
export default function Home() {
  const [filter, setFilter] = useState<Filter>("all");
  const name = useStore((s) => s.name);
  const push = useNav((s) => s.push);
  const pass = (s: Session) => filter === "all" || s.kind === filter;
  const live = useMemo(() => SESSIONS.filter((s) => s.status === "live" && pass(s)), [filter]);
  const soon = useMemo(() => SESSIONS.filter((s) => s.status === "scheduled" && pass(s)).sort((a, b) => a.offsetMin - b.offsetMin).slice(0, 4), [filter]);
  const recs = useMemo(() => SESSIONS.filter((s) => s.status === "recorded" && pass(s)), [filter]);

  return (
    <div className="scroll" data-scroll="home">
      <div style={{ height: 54 }} />
      <div className="between sec" style={{ marginTop: 6 }}>
        <h1 className="title">Live</h1>
        <div className="row" style={{ gap: 10 }}>
          <Press tour="search" aria-label="Search" className="iconbtn" onClick={() => push({ name: "search" })}><Search size={21} /></Press>
          <Press tour="you" aria-label="You" onClick={() => push({ name: useStore.getState().role === "pro" ? "channel" : "you" })}><Face id="me" size={44} /></Press>
        </div>
      </div>
      <div style={{ marginTop: 14 }}>
        <Chips id="home" value={filter} options={FILTERS} onChange={setFilter} />
      </div>

      <Hero sessions={live.slice(0, 4)} />

      {soon.length > 0 && (
        <>
          <div className="sechead"><h2>Starting soon</h2><Press className="text-[15px] font-semibold" style={{ color: "var(--g)" }} onClick={() => useNav.getState().setTab("schedule")}>Schedule</Press></div>
          <div className="tl">
            {soon.map((s, i) => <SoonRow key={s.id} s={s} i={i} />)}
          </div>
        </>
      )}

      {live.length > 4 && (
        <>
          <div className="sechead"><h2>Also live</h2></div>
          <div className="flex flex-col gap-3 sec">
            {live.slice(4).map((s) => <LiveRow key={s.id} s={s} />)}
          </div>
        </>
      )}

      {recs.length > 0 && (
        <>
          <div className="sechead"><h2>Recordings</h2></div>
          <div className="hscroll" style={{ gap: 14 }}>
            {recs.map((s) => <RecCard key={s.id} s={s} />)}
          </div>
        </>
      )}
      <div style={{ height: 150 }} />
    </div>
  );
}

/* ---------------- the big live cards ---------------- */

function Hero({ sessions }: { sessions: Session[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const [cur, setCur] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const on = () => setCur(Math.round(el.scrollLeft / 292));
    el.addEventListener("scroll", on, { passive: true });
    return () => el.removeEventListener("scroll", on);
  }, []);
  // back to the first card when the filter changes. Braces matter: newer Chrome
  // returns a promise from scrollTo, and React would try to call it as a cleanup.
  const ids = sessions.map((s) => s.id).join();
  useEffect(() => {
    ref.current?.scrollTo({ left: 0 });
  }, [ids]);
  return (
    <div ref={ref} className="hscroll" data-tour="hero" style={{ gap: 12, paddingTop: 8, paddingBottom: 4 }}>
      {sessions.map((s, i) => <HeroCard key={s.id} s={s} playing={i === cur} i={i} />)}
    </div>
  );
}

function HeroCard({ s, playing, i }: { s: Session; playing: boolean; i: number }) {
  const push = useNav((x) => x.push);
  const ref = useRef<HTMLButtonElement>(null);
  const host = findHost(s.hostId);
  return (
    <motion.div {...arrive(i)} className="flex-none">
      <Press
        ref={ref}
        tour={`hero-${s.id}`}
        className="relative block overflow-hidden text-left on-dark"
        style={{ width: 280, height: 384, borderRadius: 28, background: "#1a1a1c", boxShadow: "0 18px 36px -22px rgba(0,0,0,.55)" }}
        onClick={() => push({ name: "room", id: s.id }, rectOf(ref.current))}
      >
        <HostMedia hostId={s.hostId} playing={playing} />
        <div className="shade-top" style={{ height: 110 }} />
        <div className="shade-bot" />
        <div className="absolute left-3.5 top-3.5 row" style={{ gap: 6 }}>
          <Live />
          <Watching id={s.id} />
        </div>
        <LogoBadge c={companyOf(s)} size={34} className="right-3.5 top-3.5" />
        <div className="absolute inset-x-4 bottom-4 text-white">
          <div className="row" style={{ gap: 8 }}>
            <Face id={s.hostId} size={28} ring />
            <span className="min-w-0 text-[15px] font-semibold"><Name host={host} size={15} /></span>
          </div>
          <p className="mt-2 text-[21px] font-[650] leading-[1.18] tracking-[-0.015em] clamp2" style={{ textWrap: "balance" }}>{s.title}</p>
          <div className="between mt-3.5">
            <span className="text-[14px] font-medium text-white/80">{host.title.split(",")[0]} at {companyOf(s).name}</span>
          </div>
        </div>
      </Press>
    </motion.div>
  );
}

/* ---------------- rows ---------------- */

function SoonRow({ s, i }: { s: Session; i: number }) {
  const push = useNav((x) => x.push);
  const on = useStore((x) => x.reminders.includes(s.id));
  useNow(30000);
  const at = startsAt(s);
  const mins = Math.round((at.getTime() - Date.now()) / 60000);
  const host = findHost(s.hostId);
  return (
    <motion.div {...arrive(i)} className={`tli ${on ? "on" : ""}`}>
      <span className="dot">{on && <svg width="12" height="12" viewBox="0 0 24 24"><path d="m5 12.5 4.2 4.2L19 7" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></svg>}</span>
      <PressCard tour={`soon-${s.id}`} className="cd grow row text-left" style={{ padding: "12px 12px 12px 16px", borderRadius: 20 }} onClick={() => push({ name: "session", id: s.id })}>
        <div className="grow">
          <p className="text-[15px] font-[650] tnum" style={{ color: mins < 60 ? "var(--g)" : "var(--ink)" }}>{mins < 60 ? `In ${mins} min` : clock(at)}</p>
          <p className="h3 clamp2 mt-0.5">{s.title}</p>
          <p className="meta mt-1 clamp1">{host.name}, {companyOf(s).name}</p>
        </div>
        <BellToggle id={s.id} tour={`bell-${s.id}`} />
      </PressCard>
    </motion.div>
  );
}

function LiveRow({ s }: { s: Session }) {
  const push = useNav((x) => x.push);
  const ref = useRef<HTMLDivElement>(null);
  const v = useStore((x) => x.viewers[s.id]) ?? 0;
  const host = findHost(s.hostId);
  return (
    <Press tour={`live-${s.id}`} className="cd row text-left" style={{ padding: 10, borderRadius: 22, gap: 14 }} onClick={() => push({ name: "room", id: s.id }, rectOf(ref.current))}>
      <div ref={ref} className="relative flex-none overflow-hidden" style={{ width: 84, height: 108, borderRadius: 16 }}>
        <img className="media" src={poster(s.hostId)} alt="" />
        <span className="live absolute left-1.5 top-1.5" style={{ height: 20, fontSize: 11, padding: "0 6px", borderRadius: 6 }}>LIVE</span>
        <LogoBadge c={companyOf(s)} size={24} className="bottom-1.5 right-1.5" />
      </div>
      <div className="grow">
        <p className="h3 clamp2">{s.title}</p>
        <p className="meta mt-1 row" style={{ gap: 0 }}><Name host={host} size={14} /></p>
        <p className="meta mt-0.5"><Roll value={v} /> watching</p>
      </div>
    </Press>
  );
}

function RecCard({ s }: { s: Session }) {
  const push = useNav((x) => x.push);
  const host = findHost(s.hostId);
  return (
    <Press tour={`rec-${s.id}`} className="flex-none text-left" style={{ width: 200 }} onClick={() => push({ name: "session", id: s.id })}>
      <div className="relative overflow-hidden" style={{ width: 200, height: 250, borderRadius: 22, boxShadow: "var(--shadow-card)" }}>
        <img className="media" src={poster(s.hostId)} alt="" />
        <LogoBadge c={companyOf(s)} size={32} className="bottom-2.5 left-2.5" />
        <span className="count absolute bottom-2.5 right-2.5">{duration(s.durationMin)}</span>
      </div>
      <p className="h3 clamp2 mt-2.5">{s.title}</p>
      <p className="meta mt-1">{host.name}</p>
      <p className="meta">{s.chapters?.length ?? 0} questions answered</p>
    </Press>
  );
}
