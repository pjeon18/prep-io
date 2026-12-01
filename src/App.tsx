import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useStore } from "./store/useStore";
import { useNav, type Entry, type Route, type Tab } from "./store/nav";
import { startFloor } from "./lib/sim";
import { Press, Sheet, StatusBar, Toast, spring } from "./ui/kit";
import { Broadcast, Building, Calendar, Home as HomeIcon, HomeFill } from "./components/icons";
import { DemoPanel } from "./tour/DemoPanel";
import { useTour, watch } from "./tour/tour";
import { Finger } from "./tour/Finger";
import Home from "./screens/Home";
import Schedule from "./screens/Schedule";
import { Companies, Company } from "./screens/Companies";
import Room from "./screens/Room";
import SessionPage from "./screens/Session";
import HostPage from "./screens/Host";
import GoLive from "./screens/GoLive";
import { Welcome, Onboard } from "./screens/Onboarding";
import You from "./screens/You";
import Channel from "./screens/Channel";
import Search from "./screens/Search";

// ?demo: no side panel. The phone alone, the tour runs on its own, and the caption sits under the phone.
const DEMO = new URLSearchParams(location.search).has("demo");

function DemoCaption() {
  const caption = useTour((s) => s.caption);
  const mode = useTour((s) => s.mode);
  if (mode !== "watch" || !caption) return null;
  return (
    <AnimatePresence mode="wait">
      <motion.p key={caption} className="democap" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.35 }}>{caption}</motion.p>
    </AnimatePresence>
  );
}

export default function App() {
  useEffect(() => {
    startFloor();
    if (DEMO) setTimeout(watch, 900);
  }, []);
  useEffect(() => {
    if (!useStore.getState().onboarded) useNav.getState().reset([{ name: "welcome" }]);
  }, []);
  return (
    <div className="stage">
      <div className="col">
        <Device>
          <Phone />
        </Device>
        {DEMO && <DemoCaption />}
      </div>
      {!DEMO && <DemoPanel />}
    </div>
  );
}

/** An iPhone: metal band, side buttons, bezel, island, home indicator. Scales down to fit short windows. */
function Device({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const fit = () => ref.current?.style.setProperty("--s", String(Math.min(1, (window.innerHeight - 32) / 872)));
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, []);
  return (
    <div ref={ref} className="device">
      <i className="hw l" style={{ top: 128, height: 34 }} />
      <i className="hw l" style={{ top: 190, height: 62 }} />
      <i className="hw l" style={{ top: 266, height: 62 }} />
      <i className="hw r" style={{ top: 214, height: 100 }} />
      <div className="bezel">
        <div className="screen">
          <div className="island" />
          {children}
          <HomeBar />
        </div>
      </div>
    </div>
  );
}

/** Dark on light screens, light on the camera and the welcome screen. */
function HomeBar() {
  const top = useNav((s) => s.stack[s.stack.length - 1]?.route);
  const ended = useStore((s) => s.studio?.phase === "ended");
  const light = top && (top.name === "room" || top.name === "welcome" || (top.name === "golive" && !ended));
  return <div className="homebar" style={{ background: light ? "rgba(255,255,255,.92)" : "rgba(17,17,18,.88)" }} />;
}

function Phone() {
  const stack = useNav((s) => s.stack);
  return (
    <>
      <Tabs dimmed={stack.length > 0} />
      <AnimatePresence initial={false}>
        {stack.map((e, i) => (
          <Layer key={e.key} entry={e} covered={i < stack.length - 1} />
        ))}
      </AnimatePresence>
      <Toast />
      <Finger />
    </>
  );
}

/* ---------------- the three tabs ---------------- */

const TABS: { id: Tab; label: string; icon: ReactNode; on: ReactNode }[] = [
  { id: "live", label: "Live", icon: <HomeIcon size={22} />, on: <HomeFill size={22} /> },
  { id: "schedule", label: "Schedule", icon: <Calendar size={22} />, on: <Calendar size={22} strokeWidth={2.3} /> },
  { id: "companies", label: "Companies", icon: <Building size={22} />, on: <Building size={22} strokeWidth={2.3} /> },
];

function Tabs({ dimmed }: { dimmed: boolean }) {
  const tab = useNav((s) => s.tab);
  const setTab = useNav((s) => s.setTab);
  const push = useNav((s) => s.push);
  const [gate, setGate] = useState(false);
  const idx = TABS.findIndex((t) => t.id === tab);
  return (
    <motion.div className="layer" animate={{ x: dimmed ? "-28%" : 0 }} transition={spring.nav}>
      <StatusBar />
      <motion.div className="absolute inset-0 flex" animate={{ x: `${-idx * 100}%` }} transition={spring.nav}>
        <div className="relative h-full w-full flex-none"><Home /></div>
        <div className="relative h-full w-full flex-none"><Schedule /></div>
        <div className="relative h-full w-full flex-none"><Companies /></div>
      </motion.div>
      <div className="fade-bottom" />
      <div className="tabbar">
        <div className="pillbar">
          {TABS.map((t) => (
            <Press key={t.id} tour={`tab-${t.id}`} className={`tb ${tab === t.id ? "on" : ""}`} onClick={() => setTab(t.id)}>
              {tab === t.id && <motion.i layoutId="tabsel" className="sel" transition={spring.nav} />}
              {tab === t.id ? t.on : t.icon}
              {t.label}
            </Press>
          ))}
        </div>
        <Press tour="fab" aria-label="Go live" className="fab" onClick={() => (useStore.getState().pro?.verified ? push({ name: "golive" }) : setGate(true))}>
          <Broadcast size={26} />
        </Press>
      </div>
      <motion.div className="dim" animate={{ opacity: dimmed ? 0.1 : 0 }} transition={spring.nav} />
      <Sheet open={gate} onClose={() => setGate(false)} height="auto" tour="gate">
        <div className="px-5 pb-9 pt-3">
          <span className="grid h-12 w-12 place-items-center rounded-[16px]" style={{ background: "var(--g-tint)", color: "var(--g)" }}><Broadcast size={26} /></span>
          <h2 className="h2 mt-4">Go live as a professional</h2>
          <p className="body mt-1.5">Hosts on Prep show where they work. Add your employer and verify your work email, then you can go live.</p>
          <Press tour="gate-setup" className="btn mt-6" onClick={() => (setGate(false), push({ name: "onboard", step: "profile", gate: true }))}>Set up my professional profile</Press>
          <Press className="btn quiet mt-1" onClick={() => setGate(false)}>Not now</Press>
        </div>
      </Sheet>
    </motion.div>
  );
}

/* ---------------- pushed screens ---------------- */

const tone = (r: Route) => (r.name === "room" || r.name === "golive" ? "dark" : r.name === "welcome" ? "flare" : r.name === "onboard" || r.name === "search" ? "white" : "");

function Layer({ entry, covered }: { entry: Entry; covered: boolean }) {
  const { route, from } = entry;
  const grow = !!from;
  // a card grows into the screen from where it sat; everything else slides in from the right
  const clipFrom = from ? `inset(${from.y}px ${from.W - from.x - from.w}px ${from.H - from.y - from.h}px ${from.x}px round 24px)` : undefined;
  const sheetLike = route.name === "search" || route.name === "golive";
  const initial = grow ? { clipPath: clipFrom } : sheetLike ? { y: "100%" } : route.name === "welcome" ? { opacity: 0 } : { x: "100%" };
  const animate = grow ? { clipPath: "inset(0px 0px 0px 0px round 0px)", x: covered ? "-28%" : 0 } : { x: covered ? "-28%" : 0, y: 0, opacity: 1 };
  const exit = grow ? { clipPath: clipFrom, transition: spring.grow } : sheetLike ? { y: "100%" } : route.name === "welcome" ? { opacity: 0 } : { x: "100%" };
  return (
    <motion.div className={`layer ${tone(route)}`} style={{ zIndex: 10 }} initial={initial} animate={animate} exit={exit} transition={grow ? spring.grow : sheetLike ? spring.sheet : spring.nav}>
      <Screen route={route} />
      <motion.div className="dim" animate={{ opacity: covered ? 0.1 : 0 }} transition={spring.nav} />
    </motion.div>
  );
}

function Screen({ route }: { route: Route }) {
  switch (route.name) {
    case "welcome": return <Welcome />;
    case "onboard": return <Onboard step={route.step} gate={route.gate} />;
    case "room": return <Room id={route.id} />;
    case "session": return <SessionPage id={route.id} />;
    case "host": return <HostPage id={route.id} />;
    case "company": return <Company id={route.id} />;
    case "golive": return <GoLive />;
    case "you": return <You />;
    case "channel": return <Channel />;
    case "search": return <Search />;
  }
}
