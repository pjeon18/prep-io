import { AnimatePresence, motion } from "framer-motion";
import { useState, type ReactNode } from "react";
import { COMPANIES, FIELDS, SESSIONS, findHost, type Field } from "../data/seed";
import { useStore } from "../store/useStore";
import { useNav, type Step } from "../store/nav";
import { AppIcon } from "../ui/AppIcon";
import { Face, FollowPill, Logo, Press, StatusBar, arrive, pop, spring } from "../ui/kit";
import { Briefcase, Broadcast, Chart, Check, ChevronLeft, Code, Coins, Compass, Pen, Search } from "../components/icons";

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
        <motion.div initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.7, ease: pop }}><div style={{ filter: "drop-shadow(0 18px 24px rgba(3,40,24,.45))" }}><AppIcon size={104} /></div></motion.div>
        <motion.p initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25, duration: 0.6, ease: pop }} className="mt-6 text-[54px] font-[750] tracking-[-0.045em] text-white">Prep</motion.p>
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
        <Press tour="get-started" className="btn white" onClick={() => swap({ name: "onboard", step: "role" })}>Get started</Press>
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

const SEEKER: Step[] = ["role", "fields", "follow", "notify"];
const PRO: Step[] = ["role", "profile", "verify"];

export function Onboard({ step, gate }: { step: Step; gate?: boolean }) {
  const swap = useNav((x) => x.swap);
  const pop_ = useNav((x) => x.pop);
  const path = gate ? PRO.slice(1) : step === "profile" || step === "verify" ? PRO : SEEKER;
  const i = path.indexOf(step);
  const back = () => (i > 0 ? swap({ name: "onboard", step: path[i - 1], gate }) : gate ? pop_() : swap({ name: "welcome" }));
  return (
    <div className="absolute inset-0 flex flex-col">
      <StatusBar abs={false} />
      <div className="row px-4" style={{ height: 52, gap: 14 }}>
        <Press tour="ob-back" aria-label="Back" className="iconbtn flat" style={{ width: 40, height: 40 }} onClick={back}><ChevronLeft size={22} /></Press>
        <div className="grid grow gap-1.5 pr-2" style={{ gridTemplateColumns: `repeat(${path.length}, 1fr)` }}>
          {path.map((p, k) => (
            <div key={p} className="h-[5px] overflow-hidden rounded-full" style={{ background: "var(--fill)" }}>
              <motion.div className="h-full rounded-full" style={{ background: "var(--g)" }} initial={false} animate={{ width: k <= i ? "100%" : "0%" }} transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }} />
            </div>
          ))}
        </div>
      </div>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={step} className="flex grow flex-col" initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }} transition={spring.nav}>
          {step === "role" ? <RoleStep /> : step === "fields" ? <Fields /> : step === "follow" ? <Follow /> : step === "notify" ? <Notify /> : step === "profile" ? <ProProfile gate={gate} /> : <ProVerify gate={gate} />}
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
        <Press tour="continue" disabled={!fields.length} className="btn" onClick={() => swap({ name: "onboard", step: "follow" })}>Continue</Press>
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
                  <p className="meta">{c.roles.length} open {c.roles.length === 1 ? "role" : "roles"}</p>
                </div>
                <FollowPill id={c.id} tour={`ob-follow-${c.id}`} />
              </motion.div>
            ))}
          </div>
        </div>
      </div>
      <div className="px-5 pb-10 pt-3" style={{ borderTop: "1px solid var(--line)" }}>
        <Press tour="continue" className="btn" onClick={() => swap({ name: "onboard", step: "notify" })}>{n ? `Continue with ${n}` : "Skip for now"}</Press>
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

/* ---------------- two doors ---------------- */

function RoleStep() {
  const swap = useNav((x) => x.swap);
  const setRole = useStore((x) => x.setRole);
  const opts = [
    { id: "seeker" as const, icon: <Search size={26} />, title: "I'm looking for a job", body: "Join live sessions, ask questions, and get feedback on your resume.", next: "fields" as Step },
    { id: "pro" as const, icon: <Broadcast size={26} />, title: "I'm a professional", body: "Host live sessions for people applying to your field, and grow your following.", next: "profile" as Step },
  ];
  return (
    <>
      <Head title="How will you use Prep?" sub="You can switch later." />
      <div className="mt-6 flex flex-col gap-3 px-5">
        {opts.map((o, i) => (
          <motion.div key={o.id} {...arrive(i)}>
            <Press tour={`role-${o.id}`} className="flex w-full items-start gap-4 rounded-[24px] bg-white p-5 text-left" style={{ boxShadow: "0 0 0 1px var(--line), var(--shadow-card)" }} onClick={() => (setRole(o.id), swap({ name: "onboard", step: o.next }))}>
              <span className="grid h-12 w-12 flex-none place-items-center rounded-[16px]" style={{ background: "var(--g-tint)", color: "var(--g)" }}>{o.icon}</span>
              <span className="grow">
                <span className="block text-[19px] font-[650] tracking-[-0.01em]">{o.title}</span>
                <span className="body mt-1 block">{o.body}</span>
              </span>
            </Press>
          </motion.div>
        ))}
      </div>
    </>
  );
}

/* ---------------- professionals: where you work, then prove it ---------------- */

const DOMAINS: Record<string, string> = { stripe: "stripe.com", janestreet: "janestreet.com", figma: "figma.com", mckinsey: "mckinsey.com", ramp: "ramp.com", goldman: "gs.com", notion: "makenotion.com", airbnb: "airbnb.com" };

function ProProfile({ gate }: { gate?: boolean }) {
  const swap = useNav((x) => x.swap);
  const pro = useStore((x) => x.pro);
  const setPro = useStore((x) => x.setPro);
  const [co, setCo] = useState(pro?.companyId ?? "");
  const [title, setTitle] = useState(pro?.title ?? "");
  const list = [...COMPANIES].sort((a, b) => a.name.localeCompare(b.name));
  return (
    <>
      <Head title="Where do you work?" sub="Hosts show their employer, and we check it with your work email next." />
      <div className="relative mt-4 grow">
        <div className="scroll px-5 pb-6">
          <div className="grid grid-cols-4 gap-3">
            {list.map((c) => (
              <Press key={c.id} tour={`pro-co-${c.id}`} className="flex flex-col items-center gap-1.5 rounded-[18px] py-2.5" style={{ boxShadow: co === c.id ? "0 0 0 2px var(--ink)" : undefined, background: co === c.id ? "#fff" : undefined }} onClick={() => setCo(c.id)}>
                <Logo c={c} size={48} />
                <span className="w-full truncate px-1 text-center text-[13px] font-semibold">{c.name}</span>
              </Press>
            ))}
          </div>
          <p className="h3 mt-6">Your title</p>
          <input data-tour="pro-title" className="field mt-2" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Software Engineer" />
        </div>
      </div>
      <div className="px-5 pb-10 pt-3" style={{ borderTop: "1px solid var(--line)" }}>
        <Press tour="continue" disabled={!co || !title.trim()} className="btn" onClick={() => (setPro({ companyId: co, title: title.trim(), verified: false }), swap({ name: "onboard", step: "verify", gate }))}>Continue</Press>
      </div>
    </>
  );
}

const CODE = "482913";

function ProVerify({ gate }: { gate?: boolean }) {
  const swap = useNav((x) => x.swap);
  const reset = useNav((x) => x.reset);
  const say = useNav((x) => x.say);
  const name = useStore((x) => x.name);
  const pro = useStore((x) => x.pro);
  const setPro = useStore((x) => x.setPro);
  const co = COMPANIES.find((c) => c.id === pro?.companyId) ?? COMPANIES[0];
  const [email, setEmail] = useState(pro?.email || `${name.toLowerCase()}@${DOMAINS[co.id] ?? "company.com"}`);
  const [sent, setSent] = useState(false);
  const [code, setCode] = useState("");
  const ok = email.trim().toLowerCase().endsWith("@" + (DOMAINS[co.id] ?? ""));
  const done = () => {
    setPro({ email: email.trim(), verified: true });
    useStore.getState().setRole("pro");
    if (gate) return swap({ name: "golive" });
    useStore.getState().finishOnboarding();
    reset([{ name: "channel" }], "live");
    say(`Verified at ${co.name}`);
  };
  return (
    <>
      <Head title="Verify your work email" sub={`We'll send a code to your ${co.name} address. Viewers see a badge once you're verified.`} />
      <div className="mt-6 px-5">
        <div className="row" style={{ gap: 12 }}>
          <Logo c={co} size={44} />
          <div className="grow"><p className="h3">{pro?.title}</p><p className="meta">{co.name}</p></div>
        </div>
        <input data-tour="pro-email" className="field mt-5" type="email" value={email} onChange={(e) => (setEmail(e.target.value), setSent(false))} />
        {!ok && <p className="mt-2 text-[14px] font-medium" style={{ color: "#b42318" }}>Use your @{DOMAINS[co.id]} address.</p>}
        <AnimatePresence>
          {sent && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, ease: pop }}>
              <p className="body mt-6">Enter the 6-digit code we sent to {email}.</p>
              <input data-tour="pro-code" className="field mt-2 tnum" inputMode="numeric" maxLength={6} value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))} placeholder="000000" style={{ fontSize: 26, letterSpacing: "0.4em", fontWeight: 650, height: 60 }} />
              {code.length < 6 && (
                <Press tour="pro-autofill" className="mt-3 row rounded-[14px] px-3.5 py-2.5 text-[15px] font-semibold" style={{ background: "var(--fill)", gap: 8 }} onClick={() => setCode(CODE)}>
                  From Mail <span className="tnum tracking-[0.12em]">{CODE}</span>
                </Press>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <div className="grow" />
      <div className="px-5 pb-10">
        {!sent ? (
          <Press tour="send-code" disabled={!ok} className="btn" onClick={() => setSent(true)}>Send code</Press>
        ) : (
          <Press tour="verify" disabled={code.length < 6} className="btn" onClick={done}><Check size={20} /> Verify</Press>
        )}
      </div>
    </>
  );
}
