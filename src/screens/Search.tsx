import { useEffect, useMemo, useRef, useState } from "react";
import { COMPANIES, HOSTS, SESSIONS, findCompany } from "../data/seed";
import { useNav } from "../store/nav";
import { Face, Logo, Name, Press, StatusBar } from "../ui/kit";
import { Search as SearchIcon } from "../components/icons";
import { SessionRow } from "./Host";

export default function Search() {
  const [q, setQ] = useState("");
  const ref = useRef<HTMLInputElement>(null);
  const pop = useNav((x) => x.pop);
  const push = useNav((x) => x.push);
  useEffect(() => {
    const t = setTimeout(() => ref.current?.focus(), 350);
    return () => clearTimeout(t);
  }, []);
  const t = q.trim().toLowerCase();
  const r = useMemo(() => {
    if (!t) return null;
    const has = (s: string) => s.toLowerCase().includes(t);
    return {
      sessions: SESSIONS.filter((s) => has(s.title)).slice(0, 6),
      people: HOSTS.filter((h) => has(h.name) || has(h.title) || has(findCompany(h.companyId).name)).slice(0, 5),
      companies: COMPANIES.filter((c) => has(c.name)),
    };
  }, [t]);
  return (
    <div className="absolute inset-0 flex flex-col">
      <StatusBar abs={false} />
      <div className="row px-4" style={{ gap: 10 }}>
        <label className="field row grow" style={{ gap: 10 }}>
          <SearchIcon size={19} className="text-[var(--ink-3)]" />
          <input ref={ref} data-tour="search-input" className="grow bg-transparent outline-none" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Sessions, people, companies" />
        </label>
        <Press className="text-[16px] font-semibold" style={{ color: "var(--g)" }} onClick={pop}>Cancel</Press>
      </div>
      <div className="relative grow">
        <div className="scroll px-5 pb-10">
          {!r && (
            <>
              <p className="meta mt-6 font-semibold">Try</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {["resume", "internship", "Goldman", "design", "case interview"].map((x) => (
                  <Press key={x} className="chip" onClick={() => setQ(x)}><span>{x}</span></Press>
                ))}
              </div>
            </>
          )}
          {r && r.sessions.length + r.people.length + r.companies.length === 0 && <p className="body mt-8 text-center">Nothing matches “{q}”.</p>}
          {r && r.companies.length > 0 && (
            <>
              <p className="meta mt-6 mb-2 font-semibold">Companies</p>
              {r.companies.map((c) => (
                <Press key={c.id} className="row w-full py-2 text-left" onClick={() => push({ name: "company", id: c.id })}><Logo c={c} size={40} /><span className="h3">{c.name}</span></Press>
              ))}
            </>
          )}
          {r && r.people.length > 0 && (
            <>
              <p className="meta mt-6 mb-2 font-semibold">People</p>
              {r.people.map((h) => (
                <Press key={h.id} className="row w-full py-2 text-left" onClick={() => push({ name: "host", id: h.id })}>
                  <Face id={h.id} size={40} />
                  <span className="grow"><span className="h3 block"><Name host={h} /></span><span className="meta">{h.title}, {findCompany(h.companyId).name}</span></span>
                </Press>
              ))}
            </>
          )}
          {r && r.sessions.length > 0 && (
            <>
              <p className="meta mt-6 mb-2 font-semibold">Sessions</p>
              <div className="flex flex-col gap-3">{r.sessions.map((s) => <SessionRow key={s.id} s={s} />)}</div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
