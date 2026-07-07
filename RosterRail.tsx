const ROSTER = [
  { initials: "AK", status: "active" },
  { initials: "MJ", status: "active" },
  { initials: "SP", status: "leave" },
  { initials: "RT", status: "away" },
  { initials: "DC", status: "active" },
  { initials: "NB", status: "active" },
  { initials: "LF", status: "away" },
  { initials: "QW", status: "active" },
] as const;

const STATUS_COLOR: Record<(typeof ROSTER)[number]["status"], string> = {
  active: "bg-primary",
  away: "bg-amber",
  leave: "bg-danger",
};

const STATUS_LABEL: Record<(typeof ROSTER)[number]["status"], string> = {
  active: "clocked in",
  away: "away from desk",
  leave: "on leave",
};

export default function RosterRail() {
  return (
    <div className="hidden lg:flex lg:w-[420px] flex-col justify-between bg-ink text-canvas p-10 relative overflow-hidden">
      <div>
        <p className="font-display text-2xl font-semibold tracking-tight">NexusHR</p>
        <p className="mt-2 text-sm text-canvas/60 font-body">
          One place to run attendance, leave, payroll, and project work.
        </p>
      </div>

      <div className="space-y-3" aria-hidden="true">
        <p className="text-xs uppercase tracking-widest text-canvas/40 font-mono mb-4">Live roster</p>
        {ROSTER.map((person, index) => (
          <div
            key={person.initials}
            className="flex items-center gap-3 opacity-0 animate-[fadeIn_0.4s_ease-out_forwards]"
            style={{ animationDelay: `${index * 80}ms` }}
          >
            <span className={`h-2.5 w-2.5 rounded-full ${STATUS_COLOR[person.status]} shrink-0`} />
            <span className="font-mono text-sm text-canvas/80">{person.initials}</span>
            <span className="text-xs text-canvas/40 font-body">{STATUS_LABEL[person.status]}</span>
          </div>
        ))}
      </div>

      <p className="text-xs text-canvas/30 font-body">© {new Date().getFullYear()} NexusHR. All rights reserved.</p>

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateX(-4px); }
          to { opacity: 1; transform: translateX(0); }
        }
      `}</style>
    </div>
  );
}
