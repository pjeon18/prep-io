import { useRef, useState } from "react";
import { SESSIONS, findCompany, findHost, type Session } from "../data/seed";
import { rectOf, useNav } from "../store/nav";
import { useStore } from "../store/useStore";
import { Back, BellToggle, Chips, Face, FollowPill, Live, Press, Roll, StatusBar, poster, PressCard } from "../ui/kit";
import { clock, dayLabel, duration, startsAt } from "../lib/format";

/** A host's page: who they are, how we know, and when they're on next. */
export default function HostPage({ id }: { id: string }) {
  const host = findHost(id);
  const co = findCompany(host.companyId);
  const push = useNav((x) => x.push);
  const mine = SESSIONS.filter((s) => s.hostId === id);
  const live = mine.find((s) => s.status === "live");
  const upcoming = mine.filter((s) => s.status === "scheduled");
  const recs = mine.filter((s) => s.status === "recorded");
  const followed = useStore((x) => x.following.includes(id));
  const [tab, setTab] = useState<"upcoming" | "recordings">(upcoming.length || !recs.length ? "upcoming" : "recordings");
  const list = tab === "upcoming" ? upcoming : recs;

  return (
    <div className="scroll">
      <StatusBar />
      <div className="px-4" style={{ paddingTop: 56 }}><Back /></div>
      <div className="px-5 pt-4">
        <div className="row" style={{ gap: 16 }}>
          <div className="relative">
            <Face id={host.id} size={88} />
            {live && <span className="live absolute -bottom-1 left-1/2 -translate-x-1/2" style={{ height: 22, fontSize: 11, boxShadow: "0 0 0 3px var(--canvas)" }}>LIVE</span>}
          </div>
          <div className="grow">
            <h1 className="text-[26px] font-[650] leading-tight tracking-[-0.02em]">{host.name}</h1>
            <p className="body mt-0.5">{host.title}</p>
            <Press className="mt-0.5 text-[16px] font-semibold" style={{ color: "var(--g)" }} onClick={() => push({ name: "company", id: co.id })}>{co.name}</Press>
          </div>
        </div>
        <p className="body mt-4" style={{ color: "var(--ink)" }}>{host.bio}</p>
        {host.verified ? (
          <p className="meta mt-2">Verified by {host.via?.toLowerCase()}. At {co.name} since {host.since}.</p>
        ) : (
          <p className="mt-3 rounded-[14px] px-3.5 py-2.5 text-[14px] font-medium" style={{ background: "#fff4e5", color: "#8a4b00" }}>{host.name.split(" ")[0]} hasn't verified their employer yet.</p>
        )}
        <div className="mt-5 row" style={{ gap: 10 }}>
          <div className="grow"><FollowPill id={host.id} tour="host-follow" wide /></div>
        </div>

        <div className="mt-6 grid grid-cols-3 gap-2.5">
          <Stat n={(host.followers ?? 0) + (followed ? 1 : 0)} label="Followers" />
          <Stat n={upcoming.length} label="Upcoming" />
          <Stat n={recs.length} label="Recordings" />
        </div>
      </div>

      {live && <LiveBanner s={live} />}

      <div className="mt-6">
        <Chips id="hosttab" value={tab} options={[{ id: "upcoming", label: "Upcoming" }, { id: "recordings", label: "Recordings" }]} onChange={setTab} />
      </div>
      <div className="mt-2 flex flex-col gap-3 px-5">
        {list.length === 0 && <p className="body py-6 text-center">Nothing {tab === "upcoming" ? "scheduled" : "recorded"} yet.</p>}
        {list.map((s) => <SessionRow key={s.id} s={s} />)}
      </div>
      <div style={{ height: 48 }} />
    </div>
  );
}

function Stat({ n, label }: { n: number; label: string }) {
  return (
    <div className="cd" style={{ padding: "14px 14px", borderRadius: 18 }}>
      <p className="text-[26px] font-[650] tracking-[-0.03em] tnum"><Roll value={n} /></p>
      <p className="meta">{label}</p>
    </div>
  );
}

function LiveBanner({ s }: { s: Session }) {
  const push = useNav((x) => x.push);
  const ref = useRef<HTMLButtonElement>(null);
  const v = useStore((x) => x.viewers[s.id]) ?? 0;
  return (
    <div className="px-5 mt-5">
      <Press ref={ref} tour="host-live" className="relative block w-full overflow-hidden text-left text-white" style={{ height: 150, borderRadius: 24 }} onClick={() => push({ name: "room", id: s.id }, rectOf(ref.current))}>
        <img className="media" src={poster(s.hostId)} alt="" style={{ objectPosition: "50% 25%" }} />
        <div className="absolute inset-0" style={{ background: "linear-gradient(90deg, rgba(0,0,0,.7), rgba(0,0,0,.1))" }} />
        <div className="absolute inset-4 flex flex-col justify-between">
          <span className="row" style={{ gap: 8 }}><Live /><span className="text-[14px] font-semibold"><Roll value={v} /> watching</span></span>
          <p className="max-w-[240px] text-[18px] font-[650] leading-snug clamp2">{s.title}</p>
        </div>
      </Press>
    </div>
  );
}

export function SessionRow({ s }: { s: Session }) {
  const push = useNav((x) => x.push);
  const at = startsAt(s);
  return (
    <PressCard tour={`row-${s.id}`} className="cd row w-full text-left" style={{ padding: 10, borderRadius: 22, gap: 14 }} onClick={() => push({ name: s.status === "live" ? "room" : "session", id: s.id })}>
      <div className="relative flex-none overflow-hidden" style={{ width: 72, height: 92, borderRadius: 14 }}>
        <img className="media" src={poster(s.hostId)} alt="" />
      </div>
      <div className="grow">
        <p className="text-[14px] font-[650]" style={{ color: s.status === "scheduled" ? "var(--g)" : "var(--ink-3)" }}>
          {s.status === "scheduled" ? `${dayLabel(at)} at ${clock(at)}` : s.status === "recorded" ? duration(s.durationMin) : "Live now"}
        </p>
        <p className="h3 clamp2 mt-0.5">{s.title}</p>
        {s.status === "recorded" && <p className="meta mt-0.5">{s.chapters?.length ?? 0} questions answered</p>}
      </div>
      {s.status === "scheduled" && <BellToggle id={s.id} />}
    </PressCard>
  );
}
