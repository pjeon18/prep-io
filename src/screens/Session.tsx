import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { companyOf, findHost, findSession, rolesFor, type Session } from "../data/seed";
import { useStore } from "../store/useStore";
import { useNav } from "../store/nav";
import { readMs } from "../lib/sim";
import { ago, clock, dayLabel, duration, startsAt, timecode, useNow } from "../lib/format";
import { Back, Face, HostMedia, Name, Press, RemindButton, StatusBar, arrive } from "../ui/kit";
import { Calendar, ChevronRight, Pause, PlayFill, Share } from "../components/icons";

export default function SessionPage({ id }: { id: string }) {
  const s = findSession(id)!;
  if (s.status === "live") return null;
  return s.status === "scheduled" ? <Upcoming s={s} /> : <Recording s={s} />;
}

function HostRow({ s }: { s: Session }) {
  const host = findHost(s.hostId);
  const push = useNav((x) => x.push);
  return (
    <Press tour="host-row" className="cd row w-full text-left" style={{ padding: 14, borderRadius: 22 }} onClick={() => push({ name: "host", id: host.id })}>
      <Face id={host.id} size={48} />
      <div className="grow">
        <p className="h3"><Name host={host} size={16} /></p>
        <p className="meta clamp1">{host.title.split(",")[0]} at {companyOf(s).name}</p>
      </div>
      <ChevronRight size={20} className="text-[var(--ink-3)]" />
    </Press>
  );
}

function RoleList({ s }: { s: Session }) {
  const roles = rolesFor(s);
  if (!roles.length) return null;
  return (
    <>
      <h2 className="h2 mt-8">Open roles</h2>
      <div className="cd mt-3" style={{ padding: "4px 16px" }}>
        {roles.map((r, i) => (
          <div key={r.id} className="py-3.5" style={{ borderTop: i ? "1px solid var(--line)" : undefined }}>
            <p className="h3">{r.title}</p>
            <p className="meta mt-0.5">{r.location}{r.closes ? `. Closes ${r.closes}` : ""}</p>
          </div>
        ))}
      </div>
    </>
  );
}

/* ---------------- coming up ---------------- */

function Upcoming({ s }: { s: Session }) {
  const now = useNow(1000);
  const say = useNav((x) => x.say);
  const at = startsAt(s);
  const left = Math.max(0, Math.round((at.getTime() - now) / 1000));
  const soon = left < 3600;
  return (
    <div className="scroll">
      <div className="relative" style={{ height: 380 }}>
        <div className="absolute inset-0 overflow-hidden" style={{ borderRadius: "0 0 32px 32px" }}>
          <HostMedia hostId={s.hostId} still />
          <div className="shade-top" />
          <div className="shade-bot" style={{ height: "45%" }} />
        </div>
        <StatusBar light />
        <div className="absolute inset-x-4 top-[56px] between">
          <Back glass />
          <Press aria-label="Share" className="iconbtn glass" onClick={() => say("Link copied")}><Share size={20} /></Press>
        </div>
        <div className="absolute bottom-5 left-5">
          <span className="pill w tnum" style={{ height: 34 }}>{soon ? `Starts in ${timecode(left)}` : `${dayLabel(at)} at ${clock(at)}`}</span>
        </div>
      </div>
      <div className="px-5 pt-6">
        <motion.p {...arrive(0)} className="title tnum">{dayLabel(at)}, {clock(at)}</motion.p>
        <motion.p {...arrive(1)} className="body mt-1">{duration(s.durationMin)} live, then saved as a recording</motion.p>
        <motion.h1 {...arrive(2)} className="h2 mt-5" style={{ textWrap: "balance" }}>{s.title}</motion.h1>
        <div className="mt-5"><HostRow s={s} /></div>
        <div className="mt-6 flex flex-col gap-3">
          <RemindButton id={s.id} tour="remind" />
          <Press className="btn ghost" onClick={() => say("Added to your calendar")}><Calendar size={20} /> Add to calendar</Press>
        </div>
        <RoleList s={s} />
        <div style={{ height: 48 }} />
      </div>
    </div>
  );
}

/* ---------------- recording, chaptered by question ---------------- */

function Recording({ s }: { s: Session }) {
  const ch = s.chapters ?? [];
  const [cur, setCur] = useState(0);
  const [line, setLine] = useState(0);
  const [playing, setPlaying] = useState(true);
  const total = s.durationMin * 60;
  const c = ch[cur];

  useEffect(() => {
    if (!playing || !c) return;
    const text = c.a[line] ?? "";
    const t = setTimeout(() => {
      if (line + 1 < c.a.length) setLine(line + 1);
      else if (cur + 1 < ch.length) (setCur(cur + 1), setLine(0));
      else setPlaying(false);
    }, readMs(text) + 400);
    return () => clearTimeout(t);
  }, [playing, cur, line, c, ch.length]);

  const jump = (i: number) => (setCur(i), setLine(0), setPlaying(true));
  const next = ch[cur + 1]?.t ?? total;
  const pos = c ? c.t + ((next - c.t) * (line + 0.5)) / Math.max(1, c.a.length) : 0;
  const host = findHost(s.hostId);

  return (
    <div className="scroll">
      <div className="relative overflow-hidden on-dark" style={{ height: 470, borderRadius: "0 0 32px 32px", background: "#111" }}>
        <motion.div className="absolute inset-0" animate={{ scale: playing ? 1.06 : 1 }} transition={{ duration: 14, ease: "linear" }}>
          <HostMedia hostId={s.hostId} playing={playing} />
        </motion.div>
        <div className="shade-top" />
        <div className="shade-bot" />
        <StatusBar light />
        <div className="absolute inset-x-4 top-[56px] between">
          <Back glass />
        </div>
        <div className="absolute inset-x-4 bottom-[62px] text-center">
          <AnimatePresence mode="wait">
            {c && (
              <motion.p key={`${cur}-${line}`} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }} style={{ lineHeight: 1.6 }}>
                <span className="cc">{c.a[line]}</span>
              </motion.p>
            )}
          </AnimatePresence>
        </div>
        <div className="absolute inset-x-4 bottom-4 row text-white" style={{ gap: 12 }}>
          <Press tour="play" aria-label={playing ? "Pause" : "Play"} className="iconbtn glass" style={{ width: 38, height: 38 }} onClick={() => setPlaying(!playing)}>
            {playing ? <Pause size={16} /> : <PlayFill size={16} />}
          </Press>
          <div className="grow">
            <div className="h-[4px] overflow-hidden rounded-full bg-white/25">
              <motion.div className="h-full rounded-full bg-white" animate={{ width: `${(pos / total) * 100}%` }} transition={{ duration: 0.6 }} />
            </div>
          </div>
          <span className="text-[13px] font-semibold tnum text-white/85">{timecode(pos)} / {timecode(total)}</span>
        </div>
      </div>

      <div className="px-5 pt-6">
        <h1 className="h2" style={{ textWrap: "balance" }}>{s.title}</h1>
        <p className="meta mt-1.5">{ago(s.daysAgo ?? 1)}, {(s.views ?? 0).toLocaleString()} views</p>
        <div className="mt-5"><HostRow s={s} /></div>
        <h2 className="h2 mt-8">Questions in this video</h2>
        <p className="body mt-1">Tap one to jump to {host.name.split(" ")[0]}'s answer.</p>
        <div className="mt-3 flex flex-col gap-2">
          {ch.map((q, i) => (
            <Press key={i} tour={`chapter-${i}`} className="cd row w-full text-left" style={{ padding: "14px 16px", borderRadius: 20, gap: 14, boxShadow: i === cur ? "0 0 0 2px var(--g), var(--shadow-card)" : undefined }} onClick={() => jump(i)}>
              <span className="w-[52px] flex-none text-[15px] font-[650] tnum" style={{ color: i === cur ? "var(--g)" : "var(--ink-3)" }}>{timecode(q.t)}</span>
              <div className="grow">
                <p className="text-[16px] font-[600] leading-snug">{q.q}</p>
                {q.asker && <p className="meta mt-0.5 row" style={{ gap: 6 }}>{q.asker}{q.resume && <span className="rounded-full px-2 py-0.5 text-[12px] font-semibold" style={{ background: "var(--g-tint)", color: "var(--g)" }}>Resume feedback</span>}</p>}
              </div>
            </Press>
          ))}
        </div>
        <RoleList s={s} />
        <div style={{ height: 48 }} />
      </div>
    </div>
  );
}
