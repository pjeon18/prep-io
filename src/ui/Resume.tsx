/* A resume, drawn as a page: name, a rule, and lines of text. Small enough to
   sit in a list row, big enough to read as "the host has your resume up". */

export function ResumeThumb({ size = 36 }: { size?: number }) {
  const w = size * 0.78;
  return (
    <span className="relative flex-none" style={{ width: w, height: size, borderRadius: 5, background: "#fff", boxShadow: "0 0 0 1px rgba(17,17,18,.1), 0 2px 6px -2px rgba(17,17,18,.2)" }}>
      <span className="absolute" style={{ left: "16%", right: "16%", top: "16%", height: size * 0.07, borderRadius: 2, background: "var(--ink)" }} />
      {[0.34, 0.47, 0.6, 0.73].map((t, i) => (
        <span key={t} className="absolute" style={{ left: "16%", right: i % 2 ? "30%" : "16%", top: `${t * 100}%`, height: size * 0.045, borderRadius: 2, background: "#d4d4d8" }} />
      ))}
    </span>
  );
}

export function ResumePage({ name, highlight }: { name: string; highlight?: number }) {
  const rows = [70, 92, 84, 58, 0, 40, 88, 76, 64, 0, 36, 80, 90];
  return (
    <div className="flex-none" style={{ width: 92, height: 120, borderRadius: 8, background: "#fff", padding: "10px 10px", boxShadow: "0 0 0 1px rgba(17,17,18,.08), 0 8px 18px -10px rgba(17,17,18,.35)" }}>
      <p className="text-[9px] font-bold leading-none" style={{ color: "var(--ink)" }}>{name}</p>
      <div className="mt-1.5" style={{ height: 1, background: "var(--line)" }} />
      <div className="mt-1.5 flex flex-col gap-[4px]">
        {rows.map((w, i) =>
          w === 0 ? <span key={i} style={{ height: 2 }} /> : (
            <span key={i} style={{ height: 3, width: `${w}%`, borderRadius: 2, background: i === highlight ? "var(--g)" : "#dcdce0", transition: "background .4s" }} />
          ),
        )}
      </div>
    </div>
  );
}
