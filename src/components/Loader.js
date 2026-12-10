import { useEffect, useRef, useState } from "react";
import { animate, motion, useReducedMotion } from "framer-motion";
import { FaCheck } from "react-icons/fa";
import { POSES } from "./Character3D";
import "./hero3d.css";

// The loader "deploys" the portfolio: stages turn green while the character rises onto his platform.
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
  // Only the stage index lives in React state; the per-frame numbers are written straight to the DOM.
  const [done, setDone] = useState(reduce ? stages.length : 0);

  useEffect(() => {
    if (reduce) return undefined;
    const controls = animate(0, 100, {
      duration: (duration - 250) / 1000,
      ease: [0.45, 0.05, 0.25, 1],
      onUpdate: (v) => {
        if (percentRef.current) percentRef.current.textContent = String(Math.round(v)).padStart(3, "0");
        if (lineRef.current) lineRef.current.style.transform = `scaleX(${v / 100})`;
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

      <div className="relative flex w-[min(90vw,26rem)] flex-col items-center">
        {/* Character on his platform */}
        <div aria-hidden="true" className="loader3d-stage">
          <div className="loader3d-pedestal">
            <span className="ped-ring ped-outer" />
            <span className="ped-ring ped-spin" />
            <span className="ped-ring ped-spin-rev" />
            <span className="ped-core" />
          </div>
          <motion.img
            src={POSES.wave.src}
            alt=""
            draggable={false}
            className="loader3d-char"
            initial={reduce ? false : { opacity: 0, y: 40, scale: 0.92, filter: "blur(10px)" }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
            transition={{ delay: 0.15, duration: 0.9, ease: [0.2, 0.8, 0.2, 1] }}
          />
          <motion.div
            className="loader3d-bubble"
            initial={reduce ? false : { opacity: 0, scale: 0.6, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ delay: 0.7, type: "spring", stiffness: 320, damping: 20 }}
          >
            Deploying my portfolio… ☕
          </motion.div>
        </div>

        <motion.div
          initial={reduce ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25, duration: 0.5 }}
          className="mt-7 text-center"
        >
          <p className="font-exo2 text-3xl font-extrabold tracking-[-.03em] text-white">Lokesh<span className="hero3d-grad">.</span></p>
          <p className="mt-1 font-mono text-[10px] uppercase tracking-[.28em] text-slate-500">DevOps &amp; Cloud Engineer</p>
        </motion.div>

        {/* Pipeline */}
        <div className="loader3d-pipe mt-8 w-full">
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

        <div className="mt-6 flex w-full items-center justify-between font-mono text-[11px]">
          <span className="text-slate-400"><span className="text-emerald-300">$</span> {message}</span>
          <span className="text-slate-300"><span ref={percentRef}>{reduce ? "100" : "000"}</span>%</span>
        </div>
      </div>
      <span className="sr-only">Portfolio ready</span>
    </motion.div>
  );
}
