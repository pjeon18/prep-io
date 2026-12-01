import { AnimatePresence, motion } from "framer-motion";
import { useMemo, useState } from "react";
import { SESSIONS, companyOf, findHost, type Session } from "../data/seed";
import { useStore } from "../store/useStore";
import { useNav } from "../store/nav";
import { BellToggle, Chips, Face, Press, arrive, spring, PressCard } from "../ui/kit";
import { clock, duration, startsAt } from "../lib/format";

const dayKey = (d: Date) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;

/** A week of sessions. Days with something on get a ring. */
export default function Schedule() {
  const [only, setOnly] = useState<"all" | "mine">("all");
  const reminders = useStore((x) => x.reminders);
  const days = useMemo(() => {
    const t = new Date();
    return Array.from({ length: 7 }, (_, i) => new Date(t.getFullYear(), t.getMonth(), t.getDate() + i));
  }, []);
  const sched = SESSIONS.filter((s) => s.status === "scheduled").filter((s) => only === "all" || reminders.includes(s.id));
  const byDay = (d: Date) => sched.filter((s) => dayKey(startsAt(s)) === dayKey(d)).sort((a, b) => a.offsetMin - b.offsetMin);
  // open on the first day that has something on it
  const [sel, setSel] = useState(() => Math.max(0, days.findIndex((d) => byDay(d).length > 0)));
  const list = byDay(days[sel]);
  const label = sel === 0 ? "Today" : sel === 1 ? "Tomorrow" : days[sel].toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });

  return (
    <div className="scroll">
      <div style={{ height: 60 }} />
      <h1 className="title px-5">Schedule</h1>
      <div className="mt-3">
        <Chips id="sched" value={only} options={[{ id: "all", label: "Everything" }, { id: "mine", label: "My reminders" }]} onChange={setOnly} />
      </div>
      <div className="wk mt-2">
        {days.map((d, i) => {
          const n = byDay(d).length;
          return (
            <Press key={i} tour={`day-${i}`} className={`wd ${sel === i ? "sel" : ""}`} onClick={() => setSel(i)}>
              {sel === i && <motion.i layoutId="wsel" className="wsel" transition={spring.nav} />}
              <span>{d.toLocaleDateString("en-US", { weekday: "short" }).slice(0, 3)}</span>
              <b className={n ? "has" : "none"}>{d.getDate()}</b>
            </Press>
          );
        })}
      </div>
      <h2 className="h2 px-5 mt-6">{label}</h2>
      <AnimatePresence mode="wait">
        <motion.div key={`${sel}-${only}`} className="tl mt-3" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
          {list.length === 0 && <p className="body py-8 text-center" style={{ paddingLeft: 0 }}>{only === "mine" ? "No reminders on this day." : "Nothing scheduled this day."}</p>}
          {list.map((s, i) => <Item key={s.id} s={s} i={i} />)}
        </motion.div>
      </AnimatePresence>
      <div style={{ height: 150 }} />
    </div>
  );
}

function Item({ s, i }: { s: Session; i: number }) {
  const push = useNav((x) => x.push);
  const on = useStore((x) => x.reminders.includes(s.id));
  const host = findHost(s.hostId);
  const at = startsAt(s);
  return (
    <motion.div {...arrive(i)} className={`tli ${on ? "on" : ""}`}>
      <span className="dot">{on && <svg width="12" height="12" viewBox="0 0 24 24"><path d="m5 12.5 4.2 4.2L19 7" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></svg>}</span>
      <PressCard tour={`sched-${s.id}`} className="cd grow text-left" style={{ padding: 16, borderRadius: 22 }} onClick={() => push({ name: "session", id: s.id })}>
        <div className="between">
          <p className="text-[24px] font-[650] tracking-[-0.025em] tnum">{clock(at)}</p>
          <BellToggle id={s.id} />
        </div>
        <p className="h3 mt-1">{s.title}</p>
        <div className="row mt-3" style={{ gap: 8 }}>
          <Face id={host.id} size={26} />
          <p className="meta grow clamp1">{host.name}, {companyOf(s).name}</p>
          <span className="meta flex-none">{duration(s.durationMin)}</span>
        </div>
      </PressCard>
    </motion.div>
  );
}
