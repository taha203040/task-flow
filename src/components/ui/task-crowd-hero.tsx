import { useEffect, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check, CircleDashed, Pause, Play, UserPlus, type LucideIcon } from "lucide-react";

/* Open Peeps (CC0). Download into /public/peeps for production and change ASSET. */
const ASSET = (id: string) =>
  `https://wbarljqnwyapytycfglm.supabase.co/storage/v1/object/public/canvas_assets/c5b084d7-d978-4942-8775-19c92226e9c1/${id}.svg`;

const PEEPS = [
  "381d6479-f5b5-49ca-82f3-474c87c62996",
  "9df39fca-20db-4273-bf7e-488d04a13321",
  "3c8ee64a-67b3-4a2c-84d5-c665c725e7c5",
  "3ccafa92-f479-4885-a6fb-0af92993b7f6",
  "735686b6-9bd5-4ab1-9fe6-59c50b5e2eb0",
  "3f775475-8920-4f55-b7c1-16bf192a0b1f",
  "b56ceaf5-7fb3-40a2-bb1a-d41c547c71ca",
].map(ASSET);

/* duration in seconds, delay is negative so people start spread out */
const WALKERS = [
  { peep: 1, duration: 26, delay: -3, reverse: false },
  { peep: 2, duration: 32, delay: -19, reverse: true },
  { peep: 3, duration: 29, delay: -12, reverse: false },
  { peep: 4, duration: 35, delay: -30, reverse: true },
  { peep: 5, duration: 31, delay: -24, reverse: false },
  { peep: 6, duration: 27, delay: -8, reverse: true },
];

interface Stage {
  label: string;
  detail: string;
  icon: LucideIcon;
}

const STAGES: Stage[] = [
  { label: "Assigned", detail: "Write launch brief is now yours", icon: UserPlus },
  { label: "In progress", detail: "Write launch brief, high priority", icon: CircleDashed },
  { label: "Done", detail: "Write launch brief is complete", icon: Check },
];

const CSS = `
@keyframes tch-walk { from { left: -18%; } to { left: 104%; } }
@keyframes tch-bob { 50% { transform: translateY(-5px); } }
.tch-walker { animation: tch-walk linear infinite; }
.tch-step { animation: tch-bob .7s ease-in-out infinite; }
.tch-paused .tch-walker, .tch-paused .tch-step { animation-play-state: paused; }
`;

export function TaskCrowdHero({ children }: { children: ReactNode }) {
  const reduced = useReducedMotion();
  const [paused, setPaused] = useState(false);
  const [step, setStep] = useState(0);
  const still = paused || Boolean(reduced);

  useEffect(() => {
    if (still) return;
    const id = setInterval(() => setStep((s) => (s + 1) % STAGES.length), 2600);
    return () => clearInterval(id);
  }, [still]);

  const { label, detail, icon: Icon } = STAGES[step];

  return (
    <section className="relative overflow-hidden px-4 pt-14 text-center sm:px-6 sm:pt-20">
      <style>{CSS}</style>
      <div className="mx-auto max-w-3xl">{children}</div>

      <div className={`relative mx-auto mt-10 h-80 max-w-6xl ${still ? "tch-paused" : ""}`}>
        {/* Background crowd */}
        <div aria-hidden="true" className="absolute inset-0 overflow-hidden">
          {WALKERS.map((w) => (
            <div
              key={w.peep}
              className="tch-walker absolute bottom-0 w-28 opacity-35 sm:w-36 dark:invert"
              style={{
                animationDuration: `${w.duration}s`,
                animationDelay: `${w.delay}s`,
                animationDirection: w.reverse ? "reverse" : "normal",
              }}
            >
              <div className="tch-step">
                <img src={PEEPS[w.peep]} alt="" className={`w-full ${w.reverse ? "-scale-x-100" : ""}`} />
              </div>
            </div>
          ))}
        </div>

        {/* The teammate whose task we follow */}
        <p className="sr-only">
          Example: a task is assigned to a teammate, moves to in progress, then is marked done.
        </p>
        <div aria-hidden="true" className="absolute bottom-0 left-1/2 w-44 -translate-x-1/2 sm:w-52">
          <div className="absolute bottom-full left-1/2 mb-2 w-64 -translate-x-1/2">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={label}
                initial={reduced ? false : { opacity: 0, y: 12, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25 }}
                className="flex items-center gap-3 rounded-xl border bg-card p-3 text-left shadow-lg"
              >
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-[#0f766e] text-white">
                  <Icon className="size-5" />
                </span>
                <span>
                  <span className="block text-sm font-semibold">{label}</span>
                  <span className="block text-xs text-muted-foreground">{detail}</span>
                </span>
              </motion.div>
            </AnimatePresence>
          </div>
          <img src={PEEPS[0]} alt="" className="w-full dark:invert" />
        </div>

        {!reduced && (
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            aria-label={paused ? "Play animation" : "Pause animation"}
            className="absolute bottom-3 right-0 flex size-11 items-center justify-center rounded-full border bg-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0f766e]"
          >
            {paused ? <Play className="size-4" /> : <Pause className="size-4" />}
          </button>
        )}
      </div>
    </section>
  );
}
