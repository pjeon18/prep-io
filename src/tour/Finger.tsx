import { AnimatePresence, motion } from "framer-motion";
import { useTour } from "./tour";

/** The tour's finger, and its caption when the side panel is hidden (phones). */
export function Finger() {
  const f = useTour((s) => s.finger);
  const mode = useTour((s) => s.mode);
  const caption = useTour((s) => s.caption);
  return (
    <>
      <AnimatePresence>
        {mode === "watch" && f.on && (
          <motion.div
            className="finger"
            initial={{ opacity: 0, scale: 0.6, left: f.x, top: f.y }}
            animate={{ opacity: 1, left: f.x, top: f.y, scale: f.down ? 0.78 : 1 }}
            exit={{ opacity: 0, scale: 0.6 }}
            transition={{ left: { type: "spring", stiffness: 120, damping: 20 }, top: { type: "spring", stiffness: 120, damping: 20 }, scale: { duration: 0.12 } }}
          />
        )}
      </AnimatePresence>
      {mode === "watch" && caption && (
        <div className="tourcap">
          <AnimatePresence mode="wait">
            <motion.p key={caption} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>{caption}</motion.p>
          </AnimatePresence>
        </div>
      )}
    </>
  );
}
