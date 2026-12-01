import { motion } from "framer-motion";
import { useMemo, useState } from "react";
import { COMPANIES, HOSTS, SESSIONS, findCompany, findHost } from "../data/seed";
import { useStore } from "../store/useStore";
import { useNav } from "../store/nav";
import { Back, Chips, Face, FollowPill, Logo, Name, Press, StatusBar, arrive, PressCard } from "../ui/kit";
import { Bookmark, BookmarkFill, ChevronRight, Search } from "../components/icons";
import { SessionRow } from "./Host";

const liveAt = (cid: string) => SESSIONS.filter((s) => s.status === "live" && findHost(s.hostId).companyId === cid).length;

/** Every company, A to Z. No ranking. */
export function Companies() {
  const [q, setQ] = useState("");
  const push = useNav((x) => x.push);
  const list = useMemo(() => [...COMPANIES].sort((a, b) => a.name.localeCompare(b.name)).filter((c) => c.name.toLowerCase().includes(q.toLowerCase())), [q]);
  return (
    <div className="scroll">
      <div style={{ height: 60 }} />
      <h1 className="title px-5">Companies</h1>
      <div className="px-5 mt-4">
        <label className="field row" style={{ gap: 10, background: "#fff", boxShadow: "var(--shadow-card)" }}>
          <Search size={19} className="text-[var(--ink-3)]" />
          <input className="grow bg-transparent outline-none" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search companies" />
        </label>
      </div>
      <div className="mt-4 flex flex-col gap-2.5 px-5">
        {list.map((c, i) => {
          const n = liveAt(c.id);
          return (
            <motion.div key={c.id} {...arrive(i)}>
              <PressCard tour={`co-${c.id}`} className="cd row w-full text-left" style={{ padding: 14, borderRadius: 22 }} onClick={() => push({ name: "company", id: c.id })}>
                <Logo c={c} size={48} />
                <div className="grow">
                  <p className="h3">{c.name}</p>
                  {n > 0 ? <p className="row text-[14px] font-semibold" style={{ gap: 6, color: "var(--live)" }}><span className="ldot" /> {n} live now</p> : <p className="meta">{c.roles.length} open {c.roles.length === 1 ? "role" : "roles"}</p>}
                </div>
                <FollowPill id={c.id} tour={`follow-${c.id}`} />
              </PressCard>
            </motion.div>
          );
        })}
      </div>
      <div style={{ height: 150 }} />
    </div>
  );
}

type T = "sessions" | "jobs" | "people";

export function Company({ id }: { id: string }) {
  const c = findCompany(id);
  const [tab, setTab] = useState<T>("sessions");
  const push = useNav((x) => x.push);
  const saved = useStore((x) => x.savedRoles);
  const toggle = useStore((x) => x.toggleSavedRole);
  const say = useNav((x) => x.say);
  const people = HOSTS.filter((h) => h.companyId === id);
  const sessions = SESSIONS.filter((s) => findHost(s.hostId).companyId === id).sort((a, b) => ["live", "scheduled", "recorded"].indexOf(a.status) - ["live", "scheduled", "recorded"].indexOf(b.status));
  return (
    <div className="scroll">
      <StatusBar />
      <div className="px-4" style={{ paddingTop: 56 }}><Back /></div>
      <div className="px-5 pt-4">
        <Logo c={c} size={72} />
        <h1 className="title mt-4">{c.name}</h1>
        <p className="body mt-2" style={{ color: "var(--ink)" }}>{c.about}</p>
        <p className="meta mt-2">{c.hq}. {c.size} employees.</p>
        <div className="mt-5"><FollowPill id={c.id} wide tour="company-follow" /></div>
      </div>
      <div className="mt-6">
        <Chips id="cotab" value={tab} options={[{ id: "sessions", label: `Sessions ${sessions.length}` }, { id: "jobs", label: `Jobs ${c.roles.length}` }, { id: "people", label: `People ${people.length}` }]} onChange={setTab} />
      </div>
      <div className="mt-2 flex flex-col gap-3 px-5">
        {tab === "sessions" && sessions.map((s) => <SessionRow key={s.id} s={s} />)}
        {tab === "jobs" && c.roles.map((r) => (
          <div key={r.id} className="cd row" style={{ padding: 16, borderRadius: 22 }}>
            <div className="grow">
              <p className="h3">{r.title}</p>
              <p className="meta mt-0.5">{r.team}, {r.location}</p>
              {r.closes && <p className="meta">Closes {r.closes}</p>}
            </div>
            <Press aria-label="Save" className="iconbtn flat" style={{ width: 40, height: 40, color: saved.includes(r.id) ? "var(--g)" : undefined }} onClick={() => toggle(r.id)}>
              {saved.includes(r.id) ? <BookmarkFill size={19} /> : <Bookmark size={19} />}
            </Press>
            <Press className="pill g" onClick={() => say(`Opening ${c.name} careers`)}>Apply</Press>
          </div>
        ))}
        {tab === "people" && people.map((h) => (
          <Press key={h.id} className="cd row w-full text-left" style={{ padding: 14, borderRadius: 22 }} onClick={() => push({ name: "host", id: h.id })}>
            <Face id={h.id} size={48} />
            <div className="grow">
              <p className="h3"><Name host={h} /></p>
              <p className="meta">{h.title}</p>
            </div>
            <ChevronRight size={20} className="text-[var(--ink-3)]" />
          </Press>
        ))}
      </div>
      <div style={{ height: 48 }} />
    </div>
  );
}
