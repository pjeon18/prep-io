import { AnimatePresence, motion } from "framer-motion";
import type { ReactNode } from "react";
import { COMPANIES, FIELDS, SESSIONS, findHost, type Field } from "../data/seed";
import { useStore } from "../store/useStore";
import { useNav } from "../store/nav";
import { Face, FollowPill, Logo, Press, StatusBar, arrive, pop, spring } from "../ui/kit";
import { Briefcase, Chart, Check, ChevronLeft, Code, Coins, Compass, Pen } from "../components/icons";

export function AppIcon({ size = 96 }: { size?: number }) {
  return (
    <span className="relative grid place-items-center" style={{ width: size, height: size, borderRadius: size * 0.28, background: "linear-gradient(180deg,#ffffff,#e9f4ee)", boxShadow: "0 18px 36px -16px rgba(0,0,0,.45), inset 0 -2px 0 rgba(15,92,59,.08)" }}>
      <span style={{ fontSize: size * 0.62, fontWeight: 800, color: "var(--g)", letterSpacing: "-0.04em", lineHeight: 1, marginTop: -size * 0.06, marginLeft: -size * 0.08 }}>p</span>
      <span className="absolute rounded-full" style={{ width: size * 0.14, height: size * 0.14, background: "#53c58a", right: size * 0.24, bottom: size * 0.24 }} />
    </span>
  );
}

const finish = () => {
  useStore.getState().finishOnboarding();
  useNav.getState().reset([], "live");
};

/* ---------------- welcome ---------------- */

export function Welcome() {
  const swap = useNav((x) => x.swap);
  const live = SESSIONS.filter((s) => s.status === "live").slice(0, 3);
  return (
    <div className="absolute inset-0 flex flex-col">
      <StatusBar light />
      <div className="flex grow flex-col items-center justify-center" style={{ paddingTop: 40 }}>
        <motion.div initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.7, ease: pop }}><AppIcon /></motion.div>
        <motion.p initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25, duration: 0.6, ease: pop }} className="mt-6 text-[54px] font-[750] tracking-[-0.045em] text-white">Prep.io</motion.p>
        <div className="relative mt-10 h-[150px] w-[320px]">
          {/* a notification with two more stacked behind it, like the lock screen */}
          {[2, 1].map((i) => (
            <motion.div
              key={i}
              className="absolute inset-x-0"
              style={{ top: 64 + i * 10, height: 20, marginInline: i * 14, borderRadius: "0 0 18px 18px", background: `rgba(255,255,255,${0.16 - i * 0.04})` }}
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.9 + (2 - i) * 0.1, duration: 0.5, ease: pop }}
            />
          ))}
          {live.slice(0, 1).map((s) => {
            const h = findHost(s.hostId);
            return (
              <motion.div
                key={s.id}
                className="absolute inset-x-0 top-0 row"
                style={{ padding: "12px 14px", borderRadius: 22, gap: 12, background: "rgba(255,255,255,.2)", backdropFilter: "blur(18px)", boxShadow: "inset 0 0 0 1px rgba(255,255,255,.18)" }}
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6, duration: 0.6, ease: pop }}
              >
                <Face id={h.id} size={40} />
                <div className="min-w-0 text-white">
                  <p className="text-[15px] font-[650]">{h.name} is live</p>
                  <p className="text-[14px] text-white/80 clamp1">{s.title}</p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
      <div className="flex flex-col gap-3 px-5 pb-10">
        <Press tour="get-started" className="btn white" onClick={() => swap({ name: "onboard", step: 0 })}>Get started</Press>
        <Press tour="have-account" className="btn soft" onClick={finish}>I already have an account</Press>
      </div>
    </div>
  );
}

/* ---------------- three steps ---------------- */

const ICONS: Record<Field, ReactNode> = {
  engineering: <Code size={24} />,
  product: <Compass size={24} />,
  design: <Pen size={24} />,
  data: <Chart size={24} />,
  finance: <Coins size={24} />,
  consulting: <Briefcase size={24} />,
};

export function Onboard({ step }: { step: 0 | 1 | 2 }) {
  const swap = useNav((x) => x.swap);
  const back = () => (step === 0 ? swap({ name: "welcome" }) : swap({ name: "onboard", step: (step - 1) as 0 | 1 }));
  return (
    <div className="absolute inset-0 flex flex-col">
      <StatusBar abs={false} />
      <div className="row px-4" style={{ height: 52, gap: 14 }}>
        <Press tour="ob-back" aria-label="Back" className="iconbtn flat" style={{ width: 40, height: 40 }} onClick={back}><ChevronLeft size={22} /></Press>
        <div className="grid grow grid-cols-3 gap-1.5 pr-2">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-[5px] overflow-hidden rounded-full" style={{ background: "var(--fill)" }}>
              <motion.div className="h-full rounded-full" style={{ background: "var(--g)" }} initial={false} animate={{ width: i <= step ? "100%" : "0%" }} transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }} />
            </div>
          ))}
        </div>
      </div>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={step} className="flex grow flex-col" initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }} transition={spring.nav}>
          {step === 0 ? <Fields /> : step === 1 ? <Follow /> : <Notify />}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function Head({ title, sub }: { title: string; sub: string }) {
  return (
    <div className="px-5 pt-4">
      <h1 className="title">{title}</h1>
      <p className="body mt-2">{sub}</p>
    </div>
  );
}

function Fields() {
  const fields = useStore((x) => x.fields);
  const toggle = useStore((x) => x.toggleField);
  const swap = useNav((x) => x.swap);
  return (
    <>
      <Head title="What are you looking for?" sub="Pick as many as you like. You can change this later." />
      <div className="mt-6 grid grid-cols-2 gap-3 px-5">
        {FIELDS.map((f, i) => {
          const on = fields.includes(f.id);
          return (
            <motion.div key={f.id} {...arrive(i)}>
              <Press tour={`field-${f.id}`} className="relative flex h-[112px] w-full flex-col justify-between rounded-[22px] bg-white p-4 text-left" style={{ boxShadow: on ? "0 0 0 2px var(--ink), var(--shadow-card)" : "0 0 0 1px var(--line), var(--shadow-card)" }} onClick={() => toggle(f.id)}>
                <span style={{ color: on ? "var(--ink)" : "var(--ink-2)" }}>{ICONS[f.id]}</span>
                <span className="text-[17px] font-[650]">{f.label}</span>
                <AnimatePresence>
                  {on && (
                    <motion.span className="absolute right-3 top-3 grid h-6 w-6 place-items-center rounded-full text-white" style={{ background: "var(--ink)" }} initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} transition={{ duration: 0.35, ease: pop }}>
                      <Check size={14} strokeWidth={3} />
                    </motion.span>
                  )}
                </AnimatePresence>
              </Press>
            </motion.div>
          );
        })}
      </div>
      <div className="grow" />
      <div className="px-5 pb-10">
        <Press tour="continue" disabled={!fields.length} className="btn" onClick={() => swap({ name: "onboard", step: 1 })}>Continue</Press>
      </div>
    </>
  );
}

function Follow() {
  const swap = useNav((x) => x.swap);
  const following = useStore((x) => x.following);
  const list = [...COMPANIES].sort((a, b) => a.name.localeCompare(b.name));
  const n = list.filter((c) => following.includes(c.id)).length;
  return (
    <>
      <Head title="Follow a few companies" sub="You'll see when their recruiters and employees go live." />
      <div className="relative mt-4 grow">
        <div className="scroll px-5 pb-6">
          <div className="flex flex-col gap-2">
            {list.map((c, i) => (
              <motion.div key={c.id} {...arrive(i)} className="row py-2" style={{ gap: 14 }}>
                <Logo c={c} size={46} />
                <div className="grow">
                  <p className="h3">{c.name}</p>
                  <p className="meta">{c.roles.length} open roles</p>
                </div>
                <FollowPill id={c.id} tour={`ob-follow-${c.id}`} />
              </motion.div>
            ))}
          </div>
        </div>
      </div>
      <div className="px-5 pb-10 pt-3" style={{ borderTop: "1px solid var(--line)" }}>
        <Press tour="continue" className="btn" onClick={() => swap({ name: "onboard", step: 2 })}>{n ? `Continue with ${n}` : "Skip for now"}</Press>
      </div>
    </>
  );
}

function Notify() {
  const say = useNav((x) => x.say);
  const shown = SESSIONS.filter((s) => s.status === "live").slice(0, 2);
  return (
    <>
      <Head title="Know when they go live" sub="We'll notify you when someone you follow starts a session, and when a reminder you set is about to begin." />
      <div className="mt-8 flex flex-col gap-2.5 px-5">
        {shown.map((s, i) => {
          const h = findHost(s.hostId);
          return (
            <motion.div key={s.id} {...arrive(i + 1)} className="row" style={{ padding: "12px 14px", borderRadius: 22, gap: 12, background: "var(--fill)" }}>
              <AppIcon size={38} />
              <div className="grow">
                <div className="between"><p className="text-[15px] font-[650]">{h.name} is live</p><span className="meta">{i ? "2m ago" : "now"}</span></div>
                <p className="text-[14px] text-[var(--ink-2)] clamp1">{s.title}</p>
              </div>
            </motion.div>
          );
        })}
      </div>
      <div className="grow" />
      <div className="flex flex-col gap-2 px-5 pb-10">
        <Press tour="notify-on" className="btn" onClick={() => (finish(), say("Notifications are on"))}>Turn on notifications</Press>
        <Press tour="notify-later" className="btn quiet" onClick={finish}>Not now</Press>
      </div>
    </>
  );
}
