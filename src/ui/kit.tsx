import { AnimatePresence, animate, motion, useMotionValue, useTransform, type HTMLMotionProps } from "framer-motion";
import { forwardRef, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { asset } from "../lib/assets";
import { useStore } from "../store/useStore";
import { useNav } from "../store/nav";
import { findHost, type Company, type Host } from "../data/seed";
import { Bell, BellFill, Check, ChevronLeft, Eye, Plus, VerifiedBadge } from "../components/icons";

/* ------------------------------------------------------------------ */
/* Motion: Pick Up's grammar. Press .96 then pop back; arrivals rise.   */
/* ------------------------------------------------------------------ */

export const spring = {
  press: { type: "spring", stiffness: 700, damping: 30 },
  nav: { type: "spring", stiffness: 360, damping: 40 },
  sheet: { type: "spring", stiffness: 300, damping: 34 },
  grow: { type: "spring", stiffness: 230, damping: 30 },
  roll: { type: "spring", stiffness: 520, damping: 40 },
} as const;
export const pop = [0.34, 1.45, 0.55, 1] as const;
export const out = [0.22, 1, 0.36, 1] as const;

export const arrive = (i = 0) => ({
  initial: { opacity: 0, y: 12, scale: 0.97 },
  animate: { opacity: 1, y: 0, scale: 1 },
  transition: { duration: 0.48, ease: pop, delay: i * 0.045 },
});

type PressProps = HTMLMotionProps<"button"> & { tour?: string };
/** Every tappable. The one home for tap physics. */
export const Press = forwardRef<HTMLButtonElement, PressProps>(function Press({ tour, ...p }, ref) {
  return <motion.button ref={ref} data-tour={tour} whileTap={{ scale: 0.96 }} transition={spring.press} {...p} />;
});

type CardProps = HTMLMotionProps<"div"> & { tour?: string; onClick?: () => void };
/** A tappable card that can hold its own buttons (a button can't contain buttons). */
export function PressCard({ tour, onClick, ...p }: CardProps) {
  return (
    <motion.div
      role="button"
      tabIndex={0}
      data-tour={tour}
      whileTap={{ scale: 0.97 }}
      transition={spring.press}
      onClick={onClick}
      onKeyDown={(e) => e.key === "Enter" && e.target === e.currentTarget && onClick?.()}
      style={{ cursor: "pointer", ...(p.style as object) }}
      {...p}
    />
  );
}

/* ------------------------------------------------------------------ */
/* People and companies                                                 */
/* ------------------------------------------------------------------ */

const HAS_VIDEO = new Set(["me", "priya", "marcus", "lena", "daniel", "aisha", "rebecca", "tomas"]);
export const poster = (hostId: string) => asset(`hosts/${hostId}.jpg`);
export const clip = (hostId: string) => (HAS_VIDEO.has(hostId) ? asset(`hosts/${hostId}.mp4`) : null);

export function Face({ id, size = 40, ring }: { id: string; size?: number; ring?: boolean }) {
  return (
    <img
      className="face"
      src={asset(`hosts/${id}-face.jpg`)}
      alt=""
      width={size}
      height={size}
      style={{ width: size, height: size, boxShadow: ring ? "0 0 0 2px #fff" : undefined }}
    />
  );
}

/** A viewer: initials on grey, like a real app before anyone sets a photo. */
export function Initial({ name, size = 32, me }: { name: string; size?: number; me?: boolean }) {
  return (
    <span className="ini" style={{ width: size, height: size, fontSize: size * 0.42, background: me ? "var(--g)" : undefined, color: me ? "#fff" : undefined }}>
      {name.charAt(0).toUpperCase()}
    </span>
  );
}

/* Real company marks (public/logos, sources in CREDITS.md), each on a tile
   shaped like that company's own app icon. */
const LOGOS: Record<string, { src: string; bg: string; pad: number }> = {
  stripe: { src: "logos/stripe.svg", bg: "#635bff", pad: 0.25 },
  janestreet: { src: "logos/janestreet.svg", bg: "#fff", pad: 0.17 },
  figma: { src: "logos/figma.svg", bg: "#fff", pad: 0.22 },
  mckinsey: { src: "logos/mckinsey-white.svg", bg: "#051c2c", pad: 0.09 },
  ramp: { src: "logos/ramp.png", bg: "#e4f222", pad: 0 },
  goldman: { src: "logos/goldman.png", bg: "#fff", pad: 0 },
  notion: { src: "logos/notion.svg", bg: "#fff", pad: 0.2 },
  airbnb: { src: "logos/airbnb.svg", bg: "#ff385c", pad: 0.22 },
};

export function Logo({ c, size = 44, className = "", style }: { c: Company; size?: number; className?: string; style?: CSSProperties }) {
  const l = LOGOS[c.id];
  if (!l)
    return (
      <span className={`logo ${className}`} style={{ width: size, height: size, borderRadius: size * 0.28, background: c.tone, fontSize: size * 0.46, ...style }}>
        {c.name.charAt(0)}
      </span>
    );
  return (
    <span
      className={`logo ${className}`}
      aria-label={c.name}
      style={{ width: size, height: size, borderRadius: size * 0.26, background: l.bg, padding: size * l.pad, overflow: "hidden", boxShadow: l.bg === "#fff" ? "inset 0 0 0 1px rgba(17,17,18,.08)" : undefined, ...style }}
    >
      <img src={asset(l.src)} alt="" draggable={false} style={{ width: "100%", height: "100%", objectFit: "contain", display: "block" }} />
    </span>
  );
}

/** A company logo pinned to a photo corner: a light ring and soft shadow so it reads on any frame. */
export function LogoBadge({ c, size, className }: { c: Company; size: number; className: string }) {
  return <Logo c={c} size={size} className={`absolute ${className}`} style={{ boxShadow: "0 0 0 1.5px rgba(255,255,255,.92), 0 6px 14px -4px rgba(0,0,0,.45)" }} />;
}

export function Name({ host, size = 16, className = "" }: { host: Host; size?: number; className?: string }) {
  return (
    <span className={`inline-flex min-w-0 items-center gap-1 ${className}`}>
      <span className="clamp1">{host.name}</span>
      {host.verified && <VerifiedBadge size={size} />}
    </span>
  );
}

/** The host's picture: their live camera when there is one, otherwise a still. */
export function HostMedia({ hostId, playing = true, className = "media", still }: { hostId: string; playing?: boolean; className?: string; still?: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  const src = still ? null : clip(hostId);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (playing) v.play().catch(() => {});
    else v.pause();
  }, [playing, src]);
  if (!src) return <img className={className} src={poster(hostId)} alt="" draggable={false} />;
  return <video ref={ref} className={className} src={src} poster={poster(hostId)} muted loop playsInline autoPlay={playing} preload="metadata" />;
}

/* ------------------------------------------------------------------ */
/* Live                                                                 */
/* ------------------------------------------------------------------ */

export function Live() {
  return (
    <span className="live">
      <span className="dot" /> LIVE
    </span>
  );
}

export function Watching({ id, value }: { id?: string; value?: number }) {
  const v = useStore((s) => (id ? s.viewers[id] : 0)) ?? 0;
  return (
    <span className="count">
      <Eye size={14} /> <Roll value={value ?? v} />
    </span>
  );
}

/** Digits that roll to their new value instead of jumping. */
export function Roll({ value, className = "" }: { value: number; className?: string }) {
  const mv = useMotionValue(value);
  const shown = useTransform(mv, (v) => Math.round(v).toLocaleString());
  useEffect(() => {
    const c = animate(mv, value, spring.roll);
    return c.stop;
  }, [value, mv]);
  return <motion.span className={`tnum ${className}`}>{shown}</motion.span>;
}

/* ------------------------------------------------------------------ */
/* Actions                                                              */
/* ------------------------------------------------------------------ */

function Flip({ on, a, b }: { on: boolean; a: ReactNode; b: ReactNode }) {
  return (
    <AnimatePresence mode="popLayout" initial={false}>
      <motion.span key={on ? "on" : "off"} className="inline-flex items-center gap-1.5" initial={{ y: 14, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -14, opacity: 0 }} transition={spring.press}>
        {on ? b : a}
      </motion.span>
    </AnimatePresence>
  );
}

export function FollowPill({ id, glass, tour, wide }: { id: string; glass?: boolean; tour?: string; wide?: boolean }) {
  const on = useStore((x) => x.following.includes(id));
  const toggle = useStore((x) => x.toggleFollow);
  const cls = on ? (glass ? "pill glass" : "pill on") : glass ? "pill w" : "pill g";
  return (
    <Press tour={tour} className={`${cls} overflow-hidden`} style={wide ? { width: "100%", height: 50, fontSize: 16 } : { minWidth: 104 }} onClick={(e) => (e.stopPropagation(), toggle(id))}>
      <Flip on={on} a={<><Plus size={16} /> Follow</>} b={<><Check size={16} /> Following</>} />
    </Press>
  );
}

export function RemindButton({ id, tour }: { id: string; tour?: string }) {
  const on = useStore((x) => x.reminders.includes(id));
  const toggle = useStore((x) => x.toggleReminder);
  const say = useNav((x) => x.say);
  return (
    <Press tour={tour} className={`btn ${on ? "line" : ""} overflow-hidden`} onClick={() => (toggle(id), !on && say("We'll notify you when the room opens."))}>
      <Flip on={on} a={<><Bell size={20} /> Remind me</>} b={<><BellFill size={20} /> Reminder set</>} />
    </Press>
  );
}

export function BellToggle({ id, tour }: { id: string; tour?: string }) {
  const on = useStore((x) => x.reminders.includes(id));
  const toggle = useStore((x) => x.toggleReminder);
  return (
    <Press tour={tour} aria-label={on ? "Reminder set" : "Remind me"} className="iconbtn flat" style={on ? { background: "var(--g-tint)", color: "var(--g)" } : undefined} onClick={(e) => (e.stopPropagation(), toggle(id))}>
      {on ? <BellFill size={20} /> : <Bell size={20} />}
    </Press>
  );
}

/* ------------------------------------------------------------------ */
/* Chrome                                                               */
/* ------------------------------------------------------------------ */

export function StatusBar({ light, abs = true }: { light?: boolean; abs?: boolean }) {
  const [t, setT] = useState(() => clockNow());
  useEffect(() => {
    const i = setInterval(() => setT(clockNow()), 10000);
    return () => clearInterval(i);
  }, []);
  return (
    <div className={`sb ${abs ? "abs" : ""}`} style={{ color: light ? "#fff" : "#000" }}>
      <span className="t tnum">{t}</span>
      <span />
      <span className="ic">
        {/* cellular */}
        <svg width="18" height="12" viewBox="0 0 18 12" fill="currentColor"><rect x="0" y="8" width="3.2" height="4" rx="1" /><rect x="4.8" y="5.5" width="3.2" height="6.5" rx="1" /><rect x="9.6" y="3" width="3.2" height="9" rx="1" /><rect x="14.4" y="0" width="3.2" height="12" rx="1" /></svg>
        {/* wifi */}
        <svg width="16" height="12" viewBox="0 0 16 12" fill="currentColor"><path d="M8 2.4c2.3 0 4.4.9 6 2.4l1.1-1.2A10.2 10.2 0 0 0 8 .8C5.3.8 2.8 1.8.9 3.6L2 4.8a8.6 8.6 0 0 1 6-2.4Z" /><path d="M8 5.6c1.4 0 2.7.5 3.7 1.4l1.1-1.2A7.1 7.1 0 0 0 8 4c-1.8 0-3.5.7-4.8 1.8l1.1 1.2c1-.9 2.3-1.4 3.7-1.4Z" /><path d="M8 8.8c.6 0 1.1.2 1.5.6L8 11.1 6.5 9.4c.4-.4.9-.6 1.5-.6Z" /></svg>
        {/* battery */}
        <svg width="27" height="13" viewBox="0 0 27 13"><rect x="0.5" y="0.5" width="23" height="12" rx="3.6" fill="none" stroke="currentColor" strokeOpacity=".4" /><rect x="2.2" y="2.2" width="17.4" height="8.6" rx="2.1" fill="currentColor" /><path d="M25 4.4v4.2a2.1 2.1 0 0 0 0-4.2Z" fill="currentColor" fillOpacity=".45" /></svg>
      </span>
    </div>
  );
}
const clockNow = () => new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }).replace(/ [AP]M/, "");

export function Back({ glass, onClick }: { glass?: boolean; onClick?: () => void }) {
  const pop = useNav((s) => s.pop);
  return (
    <Press tour="back" aria-label="Back" className={`iconbtn ${glass ? "glass" : ""}`} onClick={onClick ?? pop}>
      <ChevronLeft size={22} />
    </Press>
  );
}

/** A bottom sheet with a grabber. Drag it down to close. */
export function Sheet({ open, onClose, children, height = "78%", tour }: { open: boolean; onClose: () => void; children: ReactNode; height?: string; tour?: string }) {
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div className="scrim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
          <motion.div
            className="sheet"
            data-tour={tour}
            style={{ height }}
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={spring.sheet}
            drag="y"
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.6 }}
            onDragEnd={(_, i) => (i.offset.y > 120 || i.velocity.y > 600) && onClose()}
          >
            <div className="grab" />
            {children}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

/** Chips with one sliding selection. */
export function Chips<T extends string>({ id, value, options, onChange }: { id: string; value: T; options: { id: T; label: string }[]; onChange: (v: T) => void }) {
  return (
    <div className="hscroll">
      {options.map((o) => (
        <Press key={o.id} tour={`chip-${o.id}`} className={`chip ${value === o.id ? "sel" : ""}`} onClick={() => onChange(o.id)}>
          {value === o.id && <motion.i layoutId={`chips-${id}`} className="chip-bg" transition={spring.nav} />}
          <span>{o.label}</span>
        </Press>
      ))}
    </div>
  );
}

export function Toast() {
  const toast = useNav((s) => s.toast);
  return (
    <AnimatePresence>
      {toast && (
        <motion.div key={toast.key} className="toast" initial={{ opacity: 0, y: -16, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.42, ease: pop }}>
          <Check size={18} /> {toast.text}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export const hostOf = (hostId: string) => findHost(hostId);
