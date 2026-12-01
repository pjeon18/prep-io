import { COMPANIES, FIELDS, HOSTS, SESSIONS, findCompany } from "../data/seed";
import { useStore } from "../store/useStore";
import { useNav } from "../store/nav";
import { Back, Face, Initial, Logo, Press, StatusBar } from "../ui/kit";
import { ChevronRight } from "../components/icons";
import { ResumeThumb } from "../ui/Resume";
import { SessionRow } from "./Host";

/** You: what you follow, what you'll be reminded about, and jobs you saved. */
export default function You() {
  const s = useStore();
  const push = useNav((x) => x.push);
  const cos = COMPANIES.filter((c) => s.following.includes(c.id));
  const hosts = HOSTS.filter((h) => s.following.includes(h.id));
  const reminded = SESSIONS.filter((x) => s.reminders.includes(x.id));
  const roles = COMPANIES.flatMap((c) => c.roles.map((r) => ({ r, c }))).filter(({ r }) => s.savedRoles.includes(r.id));
  return (
    <div className="scroll">
      <StatusBar />
      <div className="px-4" style={{ paddingTop: 56 }}><Back /></div>
      <div className="px-5 pt-4">
        <div className="row" style={{ gap: 14 }}>
          <Face id="me" size={64} />
          <div>
            <h1 className="title">{s.name}</h1>
            <p className="body">{s.fields.length ? FIELDS.filter((f) => s.fields.includes(f.id)).map((f) => f.label).join(", ") : "No fields picked yet"}</p>
          </div>
        </div>

        <MyProfileRows />

        <h2 className="h2 mt-8">Following</h2>
        <div className="cd mt-3" style={{ padding: "4px 14px" }}>
          {cos.length + hosts.length === 0 && <p className="body py-4">You aren't following anyone yet.</p>}
          {cos.map((c, i) => (
            <Press key={c.id} className="row w-full py-3 text-left" style={{ borderTop: i ? "1px solid var(--line)" : undefined }} onClick={() => push({ name: "company", id: c.id })}>
              <Logo c={c} size={36} /><span className="h3 grow">{c.name}</span><ChevronRight size={18} className="text-[var(--ink-3)]" />
            </Press>
          ))}
          {hosts.map((h, i) => (
            <Press key={h.id} className="row w-full py-3 text-left" style={{ borderTop: i || cos.length ? "1px solid var(--line)" : undefined }} onClick={() => push({ name: "host", id: h.id })}>
              <Face id={h.id} size={36} /><span className="grow"><span className="h3 block">{h.name}</span><span className="meta">{findCompany(h.companyId).name}</span></span><ChevronRight size={18} className="text-[var(--ink-3)]" />
            </Press>
          ))}
        </div>

        <h2 className="h2 mt-8">Reminders</h2>
        <div className="mt-3 flex flex-col gap-3">
          {reminded.length === 0 && <p className="body">No reminders set.</p>}
          {reminded.map((x) => <SessionRow key={x.id} s={x} />)}
        </div>

        <h2 className="h2 mt-8">Saved jobs</h2>
        <div className="cd mt-3" style={{ padding: "4px 14px" }}>
          {roles.length === 0 && <p className="body py-4">Jobs you save from a session show up here.</p>}
          {roles.map(({ r, c }, i) => (
            <div key={r.id} className="row py-3" style={{ borderTop: i ? "1px solid var(--line)" : undefined }}>
              <Logo c={c} size={36} />
              <div className="grow"><p className="h3">{r.title}</p><p className="meta">{c.name}, {r.location}</p></div>
            </div>
          ))}
        </div>
        <div style={{ height: 48 }} />
      </div>
    </div>
  );
}

/** Your resume (attached when you ask for feedback), and your channel if you host. */
function MyProfileRows() {
  const resume = useStore((x) => x.resume);
  const pro = useStore((x) => x.pro);
  const push = useNav((x) => x.push);
  return (
    <div className="cd mt-6" style={{ padding: "4px 14px" }}>
      <div className="row py-3">
        <ResumeThumb size={36} />
        <div className="grow"><p className="h3">{resume ?? "No resume yet"}</p><p className="meta">Attach it to a question to get feedback live</p></div>
      </div>
      {pro?.verified && (
        <Press className="row w-full py-3 text-left" style={{ borderTop: "1px solid var(--line)" }} onClick={() => push({ name: "channel" })}>
          <Face id="me" size={36} /><span className="grow"><span className="h3 block">Your channel</span><span className="meta">Followers and the sessions you've hosted</span></span><ChevronRight size={18} className="text-[var(--ink-3)]" />
        </Press>
      )}
    </div>
  );
}
