import { motion } from "framer-motion";
import { useState } from "react";
import { findCompany, type Host } from "../data/seed";
import { useStore } from "../store/useStore";
import { useNav } from "../store/nav";
import { Back, Face, Name, Press, Roll, StatusBar, arrive } from "../ui/kit";
import { Broadcast, Check, ChevronRight } from "../components/icons";
import { clock, dayLabel } from "../lib/format";

/** Your channel, for professionals: your following, and every session you've
    hosted, saved as a recording chaptered by the questions you answered. */
export default function Channel() {
  const name = useStore((x) => x.name);
  const pro = useStore((x) => x.pro);
  const followers = useStore((x) => x.myFollowers);
  const sessions = useStore((x) => x.mySessions);
  const push = useNav((x) => x.push);
  const [open, setOpen] = useState<number | null>(sessions[0]?.id ?? null);
  const co = findCompany(pro?.companyId ?? "stripe");
  const me: Host = { id: "me", name, title: pro?.title ?? "", companyId: co.id, kind: "employee", verified: !!pro?.verified, since: "2026", bio: "" };
  const answered = sessions.reduce((a, s) => a + s.answered.length, 0);
  const best = sessions.reduce((a, s) => Math.max(a, s.peak), 0);
  const last = sessions[0];

  return (
    <div className="scroll">
      <StatusBar />
      <div className="px-4" style={{ paddingTop: 56 }}><Back /></div>
      <div className="px-5 pt-4">
        <div className="row" style={{ gap: 16 }}>
          <Face id="me" size={76} />
          <div className="grow">
            <h1 className="text-[26px] font-[650] leading-tight tracking-[-0.02em]"><Name host={me} size={20} /></h1>
            <p className="body mt-0.5">{pro?.title} at {co.name}</p>
          </div>
        </div>
        {pro?.verified && <p className="meta mt-3 row" style={{ gap: 6 }}><Check size={15} /> Verified with your {co.name} email</p>}

        <motion.div {...arrive(0)} className="cd mt-6" style={{ padding: 20 }}>
          <p className="big tnum"><Roll value={followers} /><span className="ot">{followers === 1 ? "follower" : "followers"}</span></p>
          <p className="body mt-2">{last ? (last.newFollowers > 0 ? <span style={{ color: "var(--g)", fontWeight: 650 }}>+{last.newFollowers} from your last session</span> : "No new followers from your last session") : "People who follow you get a notification when you go live."}</p>
        </motion.div>

        <div className="mt-3 grid grid-cols-3 gap-2.5">
          {([["Sessions", sessions.length], ["Answered", answered], ["Best room", best]] as const).map(([l, n], i) => (
            <motion.div key={l} {...arrive(i + 1)} className="cd" style={{ padding: 14, borderRadius: 18 }}>
              <p className="text-[26px] font-[650] tracking-[-0.03em] tnum"><Roll value={n} /></p>
              <p className="meta">{l}</p>
            </motion.div>
          ))}
        </div>

        <Press tour="channel-golive" className="btn mt-5" onClick={() => push({ name: "golive" })}><Broadcast size={20} /> Go live</Press>

        <h2 className="h2 mt-8">Your sessions</h2>
        {sessions.length === 0 && <p className="body mt-2">Sessions you host are saved here as recordings, chaptered by the questions you answer.</p>}
        <div className="mt-3 flex flex-col gap-3">
          {sessions.map((s) => {
            const d = new Date(s.at);
            const isOpen = open === s.id;
            return (
              <Press key={s.id} className="cd w-full text-left" style={{ padding: 16, borderRadius: 22 }} onClick={() => setOpen(isOpen ? null : s.id)}>
                <div className="between">
                  <p className="text-[14px] font-[650]" style={{ color: "var(--ink-3)" }}>{dayLabel(d)} at {clock(d)}, {s.minutes} min</p>
                  <ChevronRight size={18} style={{ transform: isOpen ? "rotate(90deg)" : undefined, transition: "transform .25s", color: "var(--ink-3)" }} />
                </div>
                <p className="h3 mt-1">{s.title}</p>
                <p className="meta mt-1">{s.peak} at peak, {s.answered.length} of {s.asked} questions answered, {s.newFollowers} new {s.newFollowers === 1 ? "follower" : "followers"}</p>
                {isOpen && s.answered.length > 0 && (
                  <div className="mt-3" style={{ borderTop: "1px solid var(--line)" }}>
                    {s.answered.map((q, i) => (
                      <p key={i} className="row py-2.5 text-[15px]" style={{ gap: 10, borderBottom: i < s.answered.length - 1 ? "1px solid var(--line)" : undefined }}>
                        <span className="grid h-6 w-6 flex-none place-items-center rounded-full text-[12px] font-bold tnum" style={{ background: "var(--g-tint)", color: "var(--g)" }}>{i + 1}</span>
                        {q}
                      </p>
                    ))}
                  </div>
                )}
              </Press>
            );
          })}
        </div>
        <div style={{ height: 48 }} />
      </div>
    </div>
  );
}
