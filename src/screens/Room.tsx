import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useMemo, useRef, useState } from "react";
import { companyOf, findHost, findSession, rolesFor } from "../data/seed";
import { useStore, type Question } from "../store/useStore";
import { useNav } from "../store/nav";
import { runningRoom, startRoom, stopRoom } from "../lib/sim";
import { Chips, Face, FollowPill, HostMedia, Initial, Live, Name, Press, Sheet, StatusBar, Watching, pop, spring } from "../ui/kit";
import { Bookmark, BookmarkFill, Briefcase, Check, Plus, Question as QIcon, Send, Up, X } from "../components/icons";
import { ResumePage, ResumeThumb } from "../ui/Resume";

/** A live room: the host's camera fills the screen, chat drifts up over it,
    and questions live in a sheet where the room votes on what gets answered. */
export default function Room({ id }: { id: string }) {
  const s = findSession(id)!;
  const host = findHost(s.hostId);
  const co = companyOf(s);
  const room = useStore((x) => (x.room?.sessionId === id ? x.room : null));
  const pop_ = useNav((x) => x.pop);
  const [qs, setQs] = useState(false);
  const [roles, setRoles] = useState(false);

  useEffect(() => {
    useStore.getState().joinRoom(id);
    startRoom(id);
    return () => {
      // another room may have taken over while this one animated out
      if (runningRoom() === id) stopRoom();
      if (useStore.getState().room?.sessionId === id) useStore.getState().leaveRoom();
    };
  }, [id]);

  const open = room?.questions.filter((q) => !q.answered) ?? [];
  const answering = room?.questions.find((q) => q.id === room.answering) ?? null;
  const first = host.name.split(" ")[0];
  const roleList = rolesFor(s);

  return (
    <div className="absolute inset-0 on-dark">
      <HostMedia hostId={s.hostId} />
      <div className="shade-top" />
      <div className="shade-bot" style={{ height: "52%" }} />
      <StatusBar light />

      {/* who's on */}
      <div className="absolute inset-x-0 top-[58px] px-4">
        <div className="between">
          <Press tour="room-host" className="row min-w-0 text-left text-white" style={{ gap: 10 }} onClick={() => useNav.getState().push({ name: "host", id: host.id })}>
            <Face id={host.id} size={40} ring />
            <span className="min-w-0">
              <span className="block text-[16px] font-[650] leading-tight"><Name host={host} size={15} /></span>
              <span className="block text-[14px] text-white/75 clamp1">{co.name}</span>
            </span>
          </Press>
          <div className="row" style={{ gap: 8 }}>
            <FollowPill id={host.id} glass tour="room-follow" />
            <Press tour="room-close" aria-label="Leave" className="iconbtn glass" style={{ width: 38, height: 38 }} onClick={pop_}><X size={20} /></Press>
          </div>
        </div>
        <div className="row mt-3" style={{ gap: 6 }}>
          <Live />
          <Watching id={id} />
          {roleList.length > 0 && (
            <Press tour="room-roles" className="count" style={{ gap: 6 }} onClick={() => setRoles(true)}>
              <Briefcase size={14} /> {roleList.length} open {roleList.length === 1 ? "role" : "roles"}
            </Press>
          )}
        </div>
      </div>

      {/* what the host is saying, then the chat under it */}
      <div className="absolute inset-x-0 bottom-[86px] px-4">
        {/* the question being answered sits above what the host is saying */}
          <AnimatePresence>
            {answering && (
              <motion.div
                key={answering.id}
                data-tour="answering"
                className="cd mb-3 text-left text-[var(--ink)]"
                style={{ padding: "14px 16px", borderRadius: 22 }}
                initial={{ opacity: 0, y: -10, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.98 }}
                transition={{ duration: 0.48, ease: pop }}
              >
                <div className="row" style={{ alignItems: "flex-start", gap: 14 }}>
                  <div className="grow">
                    <p className="row text-[14px] font-[650]" style={{ gap: 8, color: "var(--g)" }}><Speaking /> {first} is {answering.resume ? `reviewing ${answering.me ? "your" : `${answering.who}'s`} resume` : "answering"}</p>
                    <p className="mt-1.5 text-[17px] font-[650] leading-snug">{answering.text}</p>
                    <p className="meta mt-1">{answering.me ? "You asked this" : `Asked by ${answering.who}`}</p>
                  </div>
                  {answering.resume && <ResumeLive name={answering.me ? useStore.getState().name : answering.who} />}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        <Captions />
        <Chat short={!!answering} />
      </div>

      <div className="absolute inset-x-4 bottom-[22px] row" style={{ gap: 10 }}>
        <ChatBar />
        <Press tour="questions" aria-label="Questions" className="relative iconbtn glass" style={{ width: 50, height: 50, background: "rgba(255,255,255,.16)" }} onClick={() => setQs(true)}>
          <QIcon size={23} />
          {open.length > 0 && <span className="absolute -right-1 -top-1 grid h-[22px] min-w-[22px] place-items-center rounded-full px-1.5 text-[12px] font-bold tnum" style={{ background: "#fff", color: "var(--ink)" }}>{open.length}</span>}
        </Press>
      </div>

      <Sheet open={qs} onClose={() => setQs(false)} height="76%" tour="qsheet">
        <Questions hostFirst={first} />
      </Sheet>
      <Sheet open={roles} onClose={() => setRoles(false)} height="auto">
        <Roles sessionId={id} />
      </Sheet>
    </div>
  );
}

function Speaking() {
  return (
    <span className="inline-flex items-end gap-[2px]" style={{ height: 12 }}>
      {[0, 1, 2].map((i) => (
        <motion.i key={i} className="block w-[3px] rounded-full" style={{ background: "currentColor" }} animate={{ height: [4, 12, 6, 10, 4] }} transition={{ duration: 1, repeat: Infinity, delay: i * 0.15 }} />
      ))}
    </span>
  );
}

function Captions() {
  const cap = useStore((x) => x.room?.caption);
  return (
    <div className="mb-3 min-h-[60px] text-center">
      <AnimatePresence mode="wait">
        {cap && (
          <motion.p key={cap.key} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }} style={{ lineHeight: 1.6 }}>
            <span className="cc">{cap.asker ? (cap.asker === "you" ? "Your question: " : `${cap.asker} asks: `) : ""}{cap.text}</span>
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}

function Chat({ short }: { short?: boolean }) {
  const chat = useStore((x) => x.room?.chat ?? []);
  const last = chat.slice(-6);
  return (
    <div className="chatfade flex flex-col justify-end gap-1.5 overflow-hidden pr-16" style={{ height: short ? 92 : 150, transition: "height .5s var(--ease-out)" }}>
      <AnimatePresence initial={false}>
        {last.map((m) => (
          <motion.p key={m.id} layout className={`chatline ${m.me ? "me" : ""}`} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: pop }}>
            <b>{m.me ? "You" : m.who}</b>{m.text}
          </motion.p>
        ))}
      </AnimatePresence>
    </div>
  );
}

function ChatBar() {
  const [t, setT] = useState("");
  const send = useStore((x) => x.sendChat);
  const go = () => (send(t), setT(""));
  return (
    <div className="askbar grow">
      <input data-tour="chat-input" value={t} onChange={(e) => setT(e.target.value)} onKeyDown={(e) => e.key === "Enter" && go()} placeholder="Say something" />
      <AnimatePresence>{t.trim() && <motion.button className="send" initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.5, opacity: 0 }} transition={{ duration: 0.3, ease: pop }} onClick={go} aria-label="Send"><Send size={18} /></motion.button>}</AnimatePresence>
    </div>
  );
}

/* ---------------- questions ---------------- */

function Questions({ hostFirst }: { hostFirst: string }) {
  const room = useStore((x) => x.room);
  const ask = useStore((x) => x.ask);
  const [sort, setSort] = useState<"top" | "new">("top");
  const [t, setT] = useState("");
  const listRef = useRef<HTMLDivElement>(null);
  const all = room?.questions ?? [];
  const open = useMemo(() => {
    const o = all.filter((q) => !q.answered && q.id !== room?.answering);
    return sort === "top" ? [...o].sort((a, b) => b.votes - a.votes) : [...o].reverse();
  }, [all, sort, room?.answering]);
  const answering = all.find((q) => q.id === room?.answering);
  const done = all.filter((q) => q.answered);
  const [attach, setAttach] = useState(false);
  const resume = useStore((x) => x.resume);
  const go = () => {
    if (!t.trim()) return;
    ask(t, attach && !!resume);
    setT("");
    setAttach(false);
    listRef.current?.scrollTo({ top: 0, behavior: "smooth" });
  };
  return (
    <>
      <div className="between px-5 pt-2">
        <h2 className="h2">Questions</h2>
        <span className="meta">{open.length} open</span>
      </div>
      <div className="mt-2 -mx-0">
        <Chips id="qsort" value={sort} options={[{ id: "top", label: "Top" }, { id: "new", label: "New" }]} onChange={setSort} />
      </div>
      <div ref={listRef} className="grow overflow-y-auto px-5 pb-4" style={{ scrollbarWidth: "none" }}>
        {answering && (
          <div className="mt-2 rounded-[20px] p-4" style={{ background: "var(--g-tint)" }}>
            <p className="text-[14px] font-[650]" style={{ color: "var(--g)" }}>{hostFirst} is {answering.resume ? "reviewing a resume" : "answering"}</p>
            <p className="mt-1 text-[17px] font-[650] leading-snug">{answering.text}</p>
            <p className="meta mt-1">{answering.me ? "You asked this" : `Asked by ${answering.who}`}</p>
          </div>
        )}
        <motion.div layout className="mt-1">
          <AnimatePresence initial={false}>
            {open.map((q) => <QRow key={q.id} q={q} />)}
          </AnimatePresence>
        </motion.div>
        {done.length > 0 && (
          <>
            <p className="meta mt-5 mb-1 font-semibold">Answered</p>
            {done.map((q) => (
              <div key={q.id} className="row py-2.5" style={{ gap: 12, alignItems: "flex-start" }}>
                <span className="mt-0.5 grid h-7 w-7 flex-none place-items-center rounded-full" style={{ background: "var(--g-tint)", color: "var(--g)" }}><Check size={15} /></span>
                <p className="body grow">{q.text}</p>
              </div>
            ))}
          </>
        )}
      </div>
      <div className="px-4 pb-6 pt-2" style={{ borderTop: "1px solid var(--line)" }}>
        {resume && (
          <Press tour="attach-resume" className="mb-2 row rounded-[14px] px-3 py-2 text-[15px] font-semibold" style={{ gap: 10, background: attach ? "var(--g-tint)" : "var(--fill)", color: attach ? "var(--g)" : "var(--ink-2)", boxShadow: attach ? "inset 0 0 0 1.5px var(--g)" : undefined }} onClick={() => setAttach(!attach)}>
            <ResumeThumb size={24} />
            <span className="grow text-left">{attach ? "Your resume is attached for feedback" : "Attach my resume for feedback"}</span>
            {attach ? <Check size={18} /> : <Plus size={18} />}
          </Press>
        )}
        <div className="askbar light">
          <input data-tour="ask-input" value={t} onChange={(e) => setT(e.target.value)} onKeyDown={(e) => e.key === "Enter" && go()} placeholder={`Ask ${hostFirst} a question`} />
          <AnimatePresence>{t.trim() && <motion.button data-tour="ask-send" className="send" initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.5, opacity: 0 }} transition={{ duration: 0.3, ease: pop }} onClick={go} aria-label="Ask"><Up size={18} /></motion.button>}</AnimatePresence>
        </div>
        <p className="meta mt-2 px-2">The most upvoted question is answered next.</p>
      </div>
    </>
  );
}

function QRow({ q }: { q: Question }) {
  const upvote = useStore((x) => x.upvote);
  const lit = q.voted || q.me;
  return (
    <motion.div layout transition={spring.nav} initial={{ opacity: 0, y: 12, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0 }} className="row py-3" style={{ gap: 12, alignItems: "flex-start", borderBottom: "1px solid var(--line)" }}>
      <Initial name={q.me ? "Y" : q.who} size={30} me={q.me} />
      <div className="grow">
        <p className="text-[16px] font-[600] leading-snug">{q.text}</p>
        <p className="meta mt-0.5 row" style={{ gap: 6 }}>{q.me ? "Your question" : q.who}{q.resume && <span className="row rounded-full px-2 py-0.5 text-[12px] font-semibold" style={{ gap: 4, background: "var(--g-tint)", color: "var(--g)" }}>Resume attached</span>}</p>
      </div>
      <Press
        tour={q.me ? "vote-mine" : `vote-${q.id}`}
        aria-label="Upvote"
        disabled={q.me}
        className="flex h-[52px] w-[46px] flex-none flex-col items-center justify-center rounded-[14px] text-[14px] font-[650] tnum"
        style={{ background: lit ? "var(--g)" : "var(--fill)", color: lit ? "#fff" : "var(--ink)" }}
        onClick={() => upvote(q.id)}
      >
        <Up size={16} />
        {q.votes}
      </Press>
    </motion.div>
  );
}

/* ---------------- roles pinned by the host ---------------- */

function Roles({ sessionId }: { sessionId: string }) {
  const s = findSession(sessionId)!;
  const co = companyOf(s);
  const saved = useStore((x) => x.savedRoles);
  const toggle = useStore((x) => x.toggleSavedRole);
  const say = useNav((x) => x.say);
  return (
    <div className="px-5 pb-8 pt-2">
      <h2 className="h2">Open roles at {co.name}</h2>
      <p className="body mt-1">Pinned by the host for this session.</p>
      <div className="mt-3">
        {rolesFor(s).map((r) => (
          <div key={r.id} className="row py-3.5" style={{ borderBottom: "1px solid var(--line)" }}>
            <div className="grow">
              <p className="h3">{r.title}</p>
              <p className="meta mt-0.5">{r.location}</p>
              {r.closes && <p className="meta">Closes {r.closes}</p>}
            </div>
            <Press aria-label="Save" className="iconbtn flat" style={{ width: 40, height: 40, color: saved.includes(r.id) ? "var(--g)" : undefined }} onClick={() => toggle(r.id)}>
              {saved.includes(r.id) ? <BookmarkFill size={19} /> : <Bookmark size={19} />}
            </Press>
            <Press className="pill g" onClick={() => say(`Opening ${co.name} careers`)}>Apply</Press>
          </div>
        ))}
      </div>
    </div>
  );
}

/** The resume on screen while the host reads it, one line lighting up at a time. */
function ResumeLive({ name }: { name: string }) {
  const [hl, setHl] = useState(1);
  useEffect(() => {
    const t = setInterval(() => setHl((h) => (h + 3) % 13), 1400);
    return () => clearInterval(t);
  }, []);
  return <ResumePage name={name.replace(/[._]/g, " ")} highlight={hl} />;
}
