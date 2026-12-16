import { useEffect, useRef, useState } from "react";
import { animate, motion, useReducedMotion } from "framer-motion";
import { FaCheck } from "react-icons/fa";
import "./hero3d.css";

// The loader "deploys" the portfolio: the progress bar inside the illustration fills while pipeline stages turn green.
const ART = `${process.env.PUBLIC_URL}/character/lokesh-loader.webp`;
const stages = ["plan", "provision", "build", "ship", "live"];
const messages = [
  "provisioning infrastructure…",
  "building containers…",
  "running pipeline…",
  "warming up the cache…",
  "all systems operational ✓",
];

export const LOADER_DURATION_MS = 2100;

export default function Loader({ duration = LOADER_DURATION_MS }) {
  const reduce = useReducedMotion();
  const percentRef = useRef(null);
  const lineRef = useRef(null);
  const fillRef = useRef(null);
  // Only the stage index lives in React state; the per-frame numbers are written straight to the DOM.
  const [done, setDone] = useState(reduce ? stages.length : 0);

  useEffect(() => {
    if (reduce) return undefined;
    const controls = animate(0, 100, {
      duration: (duration - 250) / 1000,
      ease: [0.45, 0.05, 0.25, 1],
      onUpdate: (v) => {
        if (percentRef.current) percentRef.current.textContent = String(Math.round(v));
        if (lineRef.current) lineRef.current.style.transform = `scaleX(${v / 100})`;
        if (fillRef.current) fillRef.current.style.width = `${v}%`;
        const next = Math.min(stages.length, Math.floor((v / 100) * stages.length + 0.0001));
        setDone((prev) => (prev === next ? prev : next));
      },
    });
    return () => controls.stop();
  }, [reduce, duration]);

  // The "operational" line only appears once every stage is green.
  const message = done >= stages.length ? messages[messages.length - 1] : messages[Math.min(messages.length - 2, done)];

  return (
    <motion.div
      role="status"
      aria-live="polite"
      aria-label="Loading Lokesh Sukhwal's portfolio"
      initial={{ y: 0 }}
      exit={reduce ? { opacity: 0, transition: { duration: 0.2 } } : { y: "-100%", transition: { duration: 0.75, ease: [0.76, 0, 0.24, 1] } }}
      className="portfolio-loader loader3d fixed inset-0 z-[100] grid place-items-center overflow-hidden"
    >
      <div aria-hidden="true" className="loader-grid absolute inset-0" />

      <div className="relative flex w-[min(92vw,40rem)] flex-col items-center">
        {/* Illustration; its progress bar is live (the drawn 85% bar was removed from the image) */}
        <motion.div
          className="loader3d-art"
          initial={reduce ? false : { opacity: 0, y: 30, scale: 0.96, filter: "blur(10px)" }}
          animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
          transition={{ delay: 0.1, duration: 0.9, ease: [0.2, 0.8, 0.2, 1] }}
        >
          <img src={ART} alt="" aria-hidden="true" draggable={false} width="1589" height="990" />
          <div aria-hidden="true" className="loader3d-bar">
            <span className="loader3d-bar-track"><span ref={fillRef} className="loader3d-bar-fill" style={{ width: reduce ? "100%" : "0%" }} /></span>
            <span className="loader3d-bar-pct"><span ref={percentRef}>{reduce ? "100" : "0"}</span>%</span>
          </div>
        </motion.div>

        <motion.div
          initial={reduce ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25, duration: 0.5 }}
          className="mt-5 text-center"
        >
          <p className="font-exo2 text-3xl font-extrabold tracking-[-.03em] text-white">Lokesh<span className="hero3d-grad">.</span></p>
          <p className="mt-1 font-mono text-[10px] uppercase tracking-[.28em] text-slate-500">DevOps &amp; Cloud Engineer</p>
        </motion.div>

        {/* Pipeline */}
        <div className="loader3d-pipe mt-7 w-full max-w-[26rem]">
          <div aria-hidden="true" className="loader3d-pipe-line"><span ref={lineRef} style={{ transform: `scaleX(${reduce ? 1 : 0})` }} /></div>
          {stages.map((stage, i) => {
            const state = i < done ? "done" : i === done ? "active" : "todo";
            return (
              <div key={stage} className={`loader3d-step is-${state}`}>
                <span className="loader3d-dot">{state === "done" ? <FaCheck /> : <i />}</span>
                <span className="loader3d-label">{stage}</span>
              </div>
            );
          })}
        </div>

        <p className="mt-5 font-mono text-[11px] text-slate-400"><span className="text-emerald-300">$</span> {message}</p>
      </div>
      <span className="sr-only">Portfolio ready</span>
    </motion.div>
  );
}
